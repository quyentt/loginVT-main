create or replace package body AICREATE_DBCACHE is
    -- --cho-phep-dong: package nay CHI ghi vao 3 bang rieng AICREATE_DB_CACHE, AICREATE_DB_CACHE_COT, AICREATE_DB_CACHE_DONG

    C_LAMTUOI   CONSTANT VARCHAR2(30) := 'AIDB_LAMTUOI=1';
    C_CHAN_PHUT CONSTANT NUMBER := 5;          -- nut Lam moi: khong tinh lai neu lan truoc chua qua 5 phut

    -- bo co Lam moi khoi chuoi tham so (khong tinh vao khoa)
    FUNCTION BoCo(p IN VARCHAR2) RETURN VARCHAR2
    IS
        v VARCHAR2(4000);
    BEGIN
        v := REPLACE(';' || p || ';', ';' || C_LAMTUOI || ';', ';');
        v := REGEXP_REPLACE(v, ';{2,}', ';');
        RETURN TRIM(BOTH ';' FROM v);
    END;

    FUNCTION TaoKhoa(pMang VARCHAR2, pKhoi VARCHAR2, pHk VARCHAR2, pNam VARCHAR2, pDv VARCHAR2, pHe VARCHAR2,
                     pTu VARCHAR2, pDen VARCHAR2, pTs VARCHAR2, pNd VARCHAR2) RETURN VARCHAR2
    IS
        s VARCHAR2(32767);
    BEGIN
        s := pMang || '.' || pKhoi || CHR(1) || pHk || CHR(1) || pNam || CHR(1) || pDv || CHR(1) || pHe || CHR(1)
             || pTu || CHR(1) || pDen || CHR(1) || pTs || CHR(1) || pNd;
        RETURN RAWTOHEX(DBMS_CRYPTO.HASH(UTL_RAW.CAST_TO_RAW(s), DBMS_CRYPTO.HASH_SH1));
    END;

    -- moi khoa 1 khoa DBMS_LOCK (1 phien tinh cung luc)
    FUNCTION SoKhoaLock(pKhoa VARCHAR2) RETURN INTEGER
    IS
    BEGIN
        RETURN 730000000 + MOD(TO_NUMBER(SUBSTR(pKhoa, 1, 7), 'XXXXXXX'), 100000000);
    END;

    FUNCTION GiuLock(pKhoa VARCHAR2, pCho NUMBER) RETURN BOOLEAN
    IS
    BEGIN
        RETURN DBMS_LOCK.REQUEST(SoKhoaLock(pKhoa), DBMS_LOCK.X_MODE, pCho, FALSE) IN (0, 4);
    END;

    PROCEDURE NhaLock(pKhoa VARCHAR2)
    IS
        n INTEGER;
    BEGIN
        n := DBMS_LOCK.RELEASE(SoKhoaLock(pKhoa));
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    PROCEDURE GhiDoc(pKhoa VARCHAR2)
    IS
        PRAGMA AUTONOMOUS_TRANSACTION;
    BEGIN
        UPDATE AICREATE_DB_CACHE SET LUOT_DOC = NVL(LUOT_DOC, 0) + 1, DOC_CUOI = SYSDATE
        WHERE KHOA = pKhoa AND (DOC_CUOI IS NULL OR DOC_CUOI < SYSDATE - 1/24);
        COMMIT;
    EXCEPTION WHEN OTHERS THEN ROLLBACK;
    END;

    PROCEDURE MoRong(rs OUT RefCur)
    IS
    BEGIN
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    -- tra so lieu da luu, dung ten cot + kieu nhu khoi goc
    PROCEDURE Doc(pKhoa VARCHAR2, rs OUT RefCur)
    IS
        vSql  VARCHAR2(32767);
        vLuc  VARCHAR2(30);
        vCo   NUMBER := 0;
    BEGIN
        SELECT TO_CHAR(TINH_LUC, 'dd/mm/yyyy hh24:mi') INTO vLuc FROM AICREATE_DB_CACHE WHERE KHOA = pKhoa;
        FOR c IN (SELECT COT, TEN, KIEU FROM AICREATE_DB_CACHE_COT WHERE KHOA = pKhoa ORDER BY COT) LOOP
            vCo := 1;
            vSql := vSql || 'MAX(CASE WHEN COT = ' || c.COT || ' THEN '
                    || CASE c.KIEU WHEN 'N' THEN 'GTSO' WHEN 'D' THEN 'GTNGAY' ELSE 'GT' END
                    || ' END) AS "' || REPLACE(c.TEN, '"', '') || '", ';
        END LOOP;
        IF vCo = 0 THEN MoRong(rs); RETURN; END IF;
        vSql := 'SELECT ' || vSql || '''' || vLuc || ''' AS AIDB_TINHLUC FROM AICREATE_DB_CACHE_DONG WHERE KHOA = :1 GROUP BY DONG ORDER BY DONG';
        OPEN rs FOR vSql USING pKhoa;
    END;

    -- tinh 1 khoa va luu (giao dich rieng: nguoi khac van doc ban cu den khi COMMIT)
    PROCEDURE TinhVaLuu(pKhoa VARCHAR2, pMang VARCHAR2, pKhoi VARCHAR2, pHk VARCHAR2, pNam VARCHAR2, pDv VARCHAR2,
                        pHe VARCHAR2, pTu VARCHAR2, pDen VARCHAR2, pTs VARCHAR2, pNd VARCHAR2, pLoi OUT VARCHAR2)
    IS
        PRAGMA AUTONOMOUS_TRANSACTION;
        TYPE tN IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
        TYPE tD IS TABLE OF DATE INDEX BY PLS_INTEGER;
        TYPE tS IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
        TYPE tK IS TABLE OF VARCHAR2(1) INDEX BY PLS_INTEGER;
        aDong tN; aCot tN; aSo tN; aNgay tD; aGt tS;
        vKieu tK; vGoc tN;
        vCur  SYS_REFCURSOR;
        vC    INTEGER;
        vN    INTEGER;
        vDesc DBMS_SQL.DESC_TAB2;
        vLoi  VARCHAR2(4000);
        vSql  VARCHAR2(1000);
        vNum  NUMBER; vDate DATE; vTs TIMESTAMP; vStr VARCHAR2(4000); vClob CLOB;
        vDong NUMBER := 0;
        vT0   NUMBER := DBMS_UTILITY.GET_TIME;
        k     PLS_INTEGER := 0;
        PROCEDURE Day IS
        BEGIN
            IF k = 0 THEN RETURN; END IF;
            FORALL i IN 1 .. k
                INSERT INTO AICREATE_DB_CACHE_DONG (KHOA, DONG, COT, GTSO, GTNGAY, GT)
                VALUES (pKhoa, aDong(i), aCot(i), aSo(i), aNgay(i), aGt(i));
            aDong.DELETE; aCot.DELETE; aSo.DELETE; aNgay.DELETE; aGt.DELETE; k := 0;
        END;
        PROCEDURE Them(pCot NUMBER, pSo NUMBER, pNgay DATE, pGt VARCHAR2) IS
        BEGIN
            IF pSo IS NULL AND pNgay IS NULL AND pGt IS NULL THEN RETURN; END IF;
            k := k + 1; aDong(k) := vDong; aCot(k) := pCot; aSo(k) := pSo; aNgay(k) := pNgay; aGt(k) := pGt;
            IF k >= 2000 THEN Day; END IF;
        END;
    BEGIN
        pLoi := NULL;
        -- dau muc (tao neu chua co) de ghi loi / tham so
        MERGE INTO AICREATE_DB_CACHE t
        USING (SELECT pKhoa KHOA FROM dual) s ON (t.KHOA = s.KHOA)
        WHEN NOT MATCHED THEN INSERT (KHOA, MANG, KHOI, HOCKY_ID, NAMHOC, DONVI_ID, HE_ID, TUNGAY, DENNGAY, THAMSO, NGUOIDUNG_ID, TRANGTHAI, DOC_CUOI, LUOT_DOC)
            VALUES (pKhoa, pMang, pKhoi, pHk, pNam, SUBSTR(pDv, 1, 4000), SUBSTR(pHe, 1, 4000), pTu, pDen, SUBSTR(pTs, 1, 4000), pNd, 'MOI', SYSDATE, 1);
        -- dau "dang tinh": phien bi ngat giua chung (khoi loi nang) thi dau nay con lai -> job bo qua 12 gio
        UPDATE AICREATE_DB_CACHE SET LOI = UNISTR('L\1EA7n t\00EDnh tr\01B0\1EDBc b\1ECB ng\1EAFt gi\1EEFa ch\1EEBng') /* Lần tính trước bị ngắt giữa chừng */, LOI_LUC = SYSDATE WHERE KHOA = pKhoa;
        COMMIT;

        vSql := 'BEGIN AICREATE_DB_' || pMang || '.LayKhoi(:1,:2,:3,:4,:5,:6,:7,:8,:9,:10,:11); END;';
        FOR vLan IN 1 .. 2 LOOP
            BEGIN
                EXECUTE IMMEDIATE vSql
                    USING IN pKhoi, IN pHk, IN pNam, IN pDv, IN pHe, IN pTu, IN pDen, IN pTs, IN pNd, OUT vLoi, OUT vCur;
                EXIT;
            EXCEPTION WHEN OTHERS THEN
                IF vLan = 1 AND SQLCODE IN (-4068, -4061, -4065, -6508) THEN NULL; ELSE RAISE; END IF;
            END;
        END LOOP;
        IF vLoi IS NOT NULL THEN
            IF vCur%ISOPEN THEN CLOSE vCur; END IF;
            pLoi := vLoi;
            UPDATE AICREATE_DB_CACHE SET LOI = SUBSTR(vLoi, 1, 4000), LOI_LUC = SYSDATE WHERE KHOA = pKhoa;
            COMMIT;
            RETURN;
        END IF;

        vC := DBMS_SQL.TO_CURSOR_NUMBER(vCur);
        DBMS_SQL.DESCRIBE_COLUMNS2(vC, vN, vDesc);
        DELETE FROM AICREATE_DB_CACHE_DONG WHERE KHOA = pKhoa;
        DELETE FROM AICREATE_DB_CACHE_COT WHERE KHOA = pKhoa;
        FOR i IN 1 .. vN LOOP
            vGoc(i) := vDesc(i).col_type;
            vKieu(i) := CASE WHEN vDesc(i).col_type IN (2, 100, 101) THEN 'N'
                             WHEN vDesc(i).col_type IN (12, 180) THEN 'D' ELSE 'S' END;
            IF vDesc(i).col_type IN (2, 100, 101) THEN DBMS_SQL.DEFINE_COLUMN(vC, i, vNum);
            ELSIF vDesc(i).col_type = 12 THEN DBMS_SQL.DEFINE_COLUMN(vC, i, vDate);
            ELSIF vDesc(i).col_type = 180 THEN DBMS_SQL.DEFINE_COLUMN(vC, i, vTs);
            ELSIF vDesc(i).col_type = 112 THEN DBMS_SQL.DEFINE_COLUMN(vC, i, vClob);
            ELSE DBMS_SQL.DEFINE_COLUMN(vC, i, vStr, 4000);
            END IF;
            INSERT INTO AICREATE_DB_CACHE_COT (KHOA, COT, TEN, KIEU)
            VALUES (pKhoa, i, SUBSTR(vDesc(i).col_name, 1, 30), vKieu(i));
        END LOOP;
        WHILE DBMS_SQL.FETCH_ROWS(vC) > 0 LOOP
            vDong := vDong + 1;
            FOR i IN 1 .. vN LOOP
                IF vGoc(i) IN (2, 100, 101) THEN DBMS_SQL.COLUMN_VALUE(vC, i, vNum); Them(i, vNum, NULL, NULL);
                ELSIF vGoc(i) = 12 THEN DBMS_SQL.COLUMN_VALUE(vC, i, vDate); Them(i, NULL, vDate, NULL);
                ELSIF vGoc(i) = 180 THEN DBMS_SQL.COLUMN_VALUE(vC, i, vTs); Them(i, NULL, CAST(vTs AS DATE), NULL);
                ELSIF vGoc(i) = 112 THEN DBMS_SQL.COLUMN_VALUE(vC, i, vClob); Them(i, NULL, NULL, DBMS_LOB.SUBSTR(vClob, 4000, 1));
                ELSE DBMS_SQL.COLUMN_VALUE(vC, i, vStr); Them(i, NULL, NULL, vStr);
                END IF;
            END LOOP;
        END LOOP;
        Day;
        DBMS_SQL.CLOSE_CURSOR(vC);
        UPDATE AICREATE_DB_CACHE
           SET TRANGTHAI = 'XONG', TINH_LUC = SYSDATE, TINH_GIAY = ROUND((DBMS_UTILITY.GET_TIME - vT0) / 100, 1),
               SO_DONG = vDong, SO_COT = vN, LOI = NULL, LOI_LUC = NULL
         WHERE KHOA = pKhoa;
        COMMIT;
    EXCEPTION WHEN OTHERS THEN
        pLoi := pMang || '.' || pKhoi || ': ' || SUBSTR(SQLERRM, 1, 3000);
        ROLLBACK;
        BEGIN IF vC IS NOT NULL AND DBMS_SQL.IS_OPEN(vC) THEN DBMS_SQL.CLOSE_CURSOR(vC); END IF; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN IF vCur%ISOPEN THEN CLOSE vCur; END IF; EXCEPTION WHEN OTHERS THEN NULL; END;
        UPDATE AICREATE_DB_CACHE SET LOI = SUBSTR(pLoi, 1, 4000), LOI_LUC = SYSDATE WHERE KHOA = pKhoa;
        COMMIT;
    END;

    PROCEDURE Lay
    (
        ParamMang               IN VARCHAR2,
        ParamKhoi               IN VARCHAR2,
        ParamHocKy_Id           IN VARCHAR2,
        ParamNamHoc             IN VARCHAR2,
        ParamDonVi_Id           IN VARCHAR2,
        ParamHe_Id              IN VARCHAR2,
        ParamTuNgay             IN VARCHAR2,
        ParamDenNgay            IN VARCHAR2,
        ParamThamSo             IN VARCHAR2,
        ParamNguoiThucHien_Id   IN VARCHAR2,
        ParamErr                OUT VARCHAR2,
        rs                      OUT RefCur
    )
    IS
        vTs      VARCHAR2(4000) := BoCo(ParamThamSo);
        vLamTuoi BOOLEAN := INSTR(';' || ParamThamSo || ';', ';' || C_LAMTUOI || ';') > 0;
        vNd      VARCHAR2(100) := CASE WHEN ParamMang = 'CANBO' THEN ParamNguoiThucHien_Id END;   -- chi CANBO la so lieu ca nhan
        vKhoa    VARCHAR2(40);
        vTT      VARCHAR2(20);
        vLuc     DATE;
        vLoi     VARCHAR2(4000);
    BEGIN
        ParamErr := NULL;
        vKhoa := TaoKhoa(ParamMang, ParamKhoi, ParamHocKy_Id, ParamNamHoc, ParamDonVi_Id, ParamHe_Id, ParamTuNgay, ParamDenNgay, vTs, vNd);
        BEGIN
            SELECT TRANGTHAI, TINH_LUC, CASE WHEN LOI_LUC > SYSDATE - C_CHAN_PHUT / 1440 THEN LOI END
              INTO vTT, vLuc, vLoi FROM AICREATE_DB_CACHE WHERE KHOA = vKhoa;
        EXCEPTION WHEN NO_DATA_FOUND THEN vTT := NULL;
        END;
        -- chua co so lieu va vua tinh loi < 5 phut -> bao loi, khong tinh lai lien tuc
        IF NVL(vTT, '#') <> 'XONG' AND vLoi IS NOT NULL AND NOT vLamTuoi THEN
            ParamErr := vLoi; MoRong(rs); RETURN;
        END IF;
        vLoi := NULL;
        -- da co so lieu va khong bam Lam moi (hoac vua tinh < 5 phut) -> doc luon
        IF vTT = 'XONG' AND (NOT vLamTuoi OR vLuc > SYSDATE - C_CHAN_PHUT / 1440) THEN
            GhiDoc(vKhoa); Doc(vKhoa, rs); RETURN;
        END IF;
        -- can tinh: chi 1 phien / khoa; phien khac khong cho
        IF NOT GiuLock(vKhoa, 0) THEN
            IF vTT = 'XONG' THEN GhiDoc(vKhoa); Doc(vKhoa, rs); RETURN; END IF;
            ParamErr := UNISTR('S\1ED1 li\1EC7u m\1EE5c n\00E0y \0111ang \0111\01B0\1EE3c t\00EDnh, vui l\00F2ng b\1EA5m L\00E0m m\1EDBi sau \00EDt ph\00FAt.') /* Số liệu mục này đang được tính, vui lòng bấm Làm mới sau ít phút. */;
            MoRong(rs); RETURN;
        END IF;
        BEGIN
            -- co the phien khac vua tinh xong trong luc minh xin khoa
            BEGIN
                SELECT TRANGTHAI, TINH_LUC INTO vTT, vLuc FROM AICREATE_DB_CACHE WHERE KHOA = vKhoa;
            EXCEPTION WHEN NO_DATA_FOUND THEN vTT := NULL;
            END;
            IF NOT (NVL(vTT, '#') = 'XONG' AND NVL(vLuc, SYSDATE - 1) > SYSDATE - C_CHAN_PHUT / 1440) THEN
                TinhVaLuu(vKhoa, ParamMang, ParamKhoi, ParamHocKy_Id, ParamNamHoc, ParamDonVi_Id, ParamHe_Id,
                          ParamTuNgay, ParamDenNgay, vTs, vNd, vLoi);
            END IF;
            NhaLock(vKhoa);
        EXCEPTION WHEN OTHERS THEN
            NhaLock(vKhoa); RAISE;
        END;
        BEGIN
            SELECT TRANGTHAI INTO vTT FROM AICREATE_DB_CACHE WHERE KHOA = vKhoa;
        EXCEPTION WHEN NO_DATA_FOUND THEN vTT := NULL;
        END;
        IF vTT = 'XONG' THEN Doc(vKhoa, rs);      -- tinh loi nhung con ban cu -> tra ban cu
        ELSE ParamErr := vLoi; MoRong(rs);
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        MoRong(rs);
    END;

    PROCEDURE LamTuoiKhoa(ParamKhoa IN VARCHAR2, ParamErr OUT VARCHAR2)
    IS
        r AICREATE_DB_CACHE%ROWTYPE;
    BEGIN
        ParamErr := NULL;
        SELECT * INTO r FROM AICREATE_DB_CACHE WHERE KHOA = ParamKhoa;
        IF NOT GiuLock(r.KHOA, 0) THEN ParamErr := 'Dang co phien khac tinh khoa nay'; RETURN; END IF;
        TinhVaLuu(r.KHOA, r.MANG, r.KHOI, r.HOCKY_ID, r.NAMHOC, r.DONVI_ID, r.HE_ID, r.TUNGAY, r.DENNGAY, r.THAMSO, r.NGUOIDUNG_ID, ParamErr);
        NhaLock(r.KHOA);
    EXCEPTION WHEN OTHERS THEN
        NhaLock(ParamKhoa);
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
    END;

    PROCEDURE LamTuoiTatCa(ParamSoNgay IN NUMBER DEFAULT 7, ParamToiDaPhut IN NUMBER DEFAULT 120)
    IS
        vHet DATE := SYSDATE + NVL(ParamToiDaPhut, 120) / 1440;
        vLoi VARCHAR2(4000);
    BEGIN
        -- don khoa bo: khong ai xem qua 14 ngay
        FOR d IN (SELECT KHOA FROM AICREATE_DB_CACHE WHERE NVL(DOC_CUOI, TAO_LUC) < SYSDATE - 14) LOOP
            DELETE FROM AICREATE_DB_CACHE_DONG WHERE KHOA = d.KHOA;
            DELETE FROM AICREATE_DB_CACHE_COT WHERE KHOA = d.KHOA;
            DELETE FROM AICREATE_DB_CACHE WHERE KHOA = d.KHOA;
            COMMIT;
        END LOOP;
        -- tinh lai: khoa xem nhieu truoc; tung khoa mot (1 phien) de khong don tai
        FOR r IN (SELECT KHOA FROM AICREATE_DB_CACHE
                  WHERE NVL(DOC_CUOI, TAO_LUC) >= SYSDATE - NVL(ParamSoNgay, 7)
                    AND (TINH_LUC IS NULL OR TINH_LUC < SYSDATE - 30 / 1440)
                    AND (LOI_LUC IS NULL OR LOI_LUC < SYSDATE - 0.5)
                  ORDER BY LUOT_DOC DESC NULLS LAST, NVL(TINH_GIAY, 0)) LOOP
            EXIT WHEN SYSDATE > vHet;
            LamTuoiKhoa(r.KHOA, vLoi);
        END LOOP;
    END;

end AICREATE_DBCACHE;
