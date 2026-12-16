create or replace package body AICREATE_DB_CHUNG is

    FUNCTION HocKyHienTai RETURN VARCHAR2
    IS
        vId VARCHAR2(100);
    BEGIN
        SELECT id INTO vId FROM (
            SELECT t.id
            FROM daotao_thoigiandaotao t
            WHERE t.hocky IS NOT NULL AND t.dothoc IS NULL AND t.thang IS NULL
              AND (SELECT MIN(c.ngaybatdaudothoc) FROM daotao_thoigiandaotao c
                   WHERE c.namhoc = t.namhoc AND c.hocky = t.hocky AND c.dothoc IS NOT NULL
                     AND c.ngaybatdaudothoc > DATE '2000-01-01') <= SYSDATE
            ORDER BY t.namhoc DESC, t.hocky DESC
        ) WHERE ROWNUM = 1;
        RETURN vId;
    EXCEPTION WHEN OTHERS THEN RETURN NULL;
    END;

    FUNCTION MaKy(ParamHocKy_Id IN VARCHAR2) RETURN NUMBER
    IS
        v NUMBER;
    BEGIN
        SELECT t.namhoc * 10 + t.hocky INTO v FROM daotao_thoigiandaotao t WHERE t.id = ParamHocKy_Id;
        RETURN v;
    EXCEPTION WHEN OTHERS THEN RETURN NULL;
    END;

    FUNCTION TenKy(ParamHocKy_Id IN VARCHAR2) RETURN VARCHAR2
    IS
        v VARCHAR2(100);
    BEGIN
        SELECT t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky || CASE WHEN t.dothoc IS NOT NULL THEN ',' || t.dothoc END
          INTO v FROM daotao_thoigiandaotao t WHERE t.id = ParamHocKy_Id;
        RETURN v;
    EXCEPTION WHEN OTHERS THEN RETURN NULL;
    END;

    FUNCTION HocKyTruoc(ParamHocKy_Id IN VARCHAR2) RETURN VARCHAR2
    IS
        vId VARCHAR2(100);
        vMa NUMBER := MaKy(ParamHocKy_Id);
    BEGIN
        SELECT id INTO vId FROM (
            SELECT t.id FROM daotao_thoigiandaotao t
            WHERE t.hocky IN (1, 2) AND t.dothoc IS NULL AND t.thang IS NULL
              AND t.namhoc * 10 + t.hocky < vMa
            ORDER BY t.namhoc DESC, t.hocky DESC
        ) WHERE ROWNUM = 1;
        RETURN vId;
    EXCEPTION WHEN OTHERS THEN RETURN NULL;
    END;

    FUNCTION KhoaCuaDonVi(ParamDonVi_Id IN VARCHAR2) RETURN VARCHAR2
    IS
        vId VARCHAR2(100);
    BEGIN
        SELECT id INTO vId FROM (
            SELECT c.id, LEVEL lv FROM daotao_cocautochuc c
            START WITH c.id = ParamDonVi_Id
            CONNECT BY NOCYCLE PRIOR c.daotao_cocautochuc_cha_id = c.id
        ) x WHERE EXISTS (SELECT 1 FROM daotao_cocautochuc p, daotao_cocautochuc k
                          WHERE p.id = x.id AND k.id = p.daotao_cocautochuc_cha_id AND k.ma = 'KHOA/VIEN')
          AND ROWNUM = 1;
        RETURN vId;
    EXCEPTION WHEN OTHERS THEN RETURN ParamDonVi_Id;
    END;

    PROCEDURE LayKhoi(ParamKhoi IN VARCHAR2, ParamHocKy_Id IN VARCHAR2, ParamNamHoc IN VARCHAR2, ParamDonVi_Id IN VARCHAR2,
        ParamHe_Id IN VARCHAR2, ParamTuNgay IN VARCHAR2, ParamDenNgay IN VARCHAR2, ParamThamSo IN VARCHAR2,
        ParamNguoiThucHien_Id IN VARCHAR2, ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        vHK VARCHAR2(100) := NVL(ParamHocKy_Id, HocKyHienTai);
    BEGIN
        ParamErr := NULL;
        IF ParamKhoi = 'PING' THEN
            OPEN rs FOR SELECT TO_CHAR(SYSDATE, 'dd/mm/yyyy hh24:mi:ss') AS GIO, vHK AS HOCKY_ID, TenKy(vHK) AS HOCKY,
                               (SELECT u.name FROM tbl_stu_user u WHERE u.id = ParamNguoiThucHien_Id) AS NGUOIDUNG FROM dual;
        ELSE
            ParamErr := 'Khong co khoi ' || ParamKhoi;
            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        vHK VARCHAR2(100) := HocKyHienTai;
        vMa NUMBER := MaKy(vHK);
    BEGIN
        ParamErr := NULL;
        IF ParamLoai = 'HOCKY' THEN
            -- hoc ky chinh/he da bat dau, tu 3 nam hoc truoc den hoc ky ke tiep
            OPEN rs FOR
            SELECT t.id AS ID, t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky AS TEN, t.namhoc AS NAMHOC, t.hocky AS HOCKY,
                   CASE WHEN t.id = vHK THEN 1 ELSE 0 END AS MACDINH
            FROM daotao_thoigiandaotao t
            WHERE t.hocky IS NOT NULL AND t.dothoc IS NULL AND t.thang IS NULL
              AND t.namhoc * 10 + t.hocky BETWEEN vMa - 40 AND vMa + 1
              AND EXISTS (SELECT 1 FROM daotao_thoigiandaotao c WHERE c.namhoc = t.namhoc AND c.hocky = t.hocky
                          AND c.dothoc IS NOT NULL AND c.ngaybatdaudothoc > DATE '2000-01-01')
              -- chi hien ky co du lieu that (>= 20 lop hoc phan hoac >= 20 danh sach diem), luon giu ky hien tai
              -- ParamThamSo = 'TAICHINH': chi ky co khoan phai nop (>= 100); 'TKB': chi ky co lop hoc phan
              AND (NVL(ParamThamSo, '-') <> 'TAICHINH'
                   OR (SELECT COUNT(*) FROM taichinh_phainop p JOIN daotao_thoigiandaotao k ON k.id = p.daotao_thoigiandaotao_id
                       WHERE k.namhoc = t.namhoc AND k.hocky = t.hocky AND ROWNUM <= 100) >= 100)
              AND (NVL(ParamThamSo, '-') <> 'TKB'
                   OR (SELECT COUNT(*) FROM tkb_lopmonhoc l JOIN daotao_thoigiandaotao k ON k.id = l.iddot
                       WHERE k.namhoc = t.namhoc AND k.hocky = t.hocky AND l.lopxoa = 0 AND ROWNUM <= 20) >= 20)
              AND (t.id = vHK
                   OR (SELECT COUNT(*) FROM tkb_lopmonhoc l JOIN daotao_thoigiandaotao k ON k.id = l.iddot
                       WHERE k.namhoc = t.namhoc AND k.hocky = t.hocky AND l.lopxoa = 0 AND ROWNUM <= 20) >= 20
                   OR (SELECT COUNT(*) FROM diem_danhsachhoc d JOIN daotao_thoigiandaotao k ON k.id = d.daotao_thoigiandaotao_id
                       WHERE k.namhoc = t.namhoc AND k.hocky = t.hocky AND ROWNUM <= 20) >= 20)
            ORDER BY t.namhoc DESC, t.hocky DESC;
        ELSIF ParamLoai = 'NAMHOC' THEN
            OPEN rs FOR
            SELECT TO_CHAR(n) AS ID, n || '-' || (n + 1) AS TEN, CASE WHEN n = TRUNC(vMa / 10) THEN 1 ELSE 0 END AS MACDINH
            FROM (SELECT TRUNC(vMa / 10) - LEVEL + 1 n FROM dual CONNECT BY LEVEL <= 5)
            ORDER BY n DESC;
        ELSIF ParamLoai = 'DONVI' THEN
            -- khoa/vien (con truc tiep cua nut 'Khoa/Vien' trong DAOTAO_COCAUTOCHUC)
            -- + don vi khac co quan ly chuong trinh dao tao (vd Phong QLDT&DBCL quan ly lop Bo sung kien thuc) -> dat cuoi danh sach
            OPEN rs FOR
            SELECT ID, TEN, 0 AS MACDINH FROM (
                SELECT c.id AS ID, c.ten AS TEN, 0 AS NHOM
                FROM daotao_cocautochuc c JOIN daotao_cocautochuc k ON k.id = c.daotao_cocautochuc_cha_id
                WHERE k.ma = 'KHOA/VIEN' AND NVL(c.trangthai, 1) = 1
                UNION
                SELECT c.id, c.ten, 1
                FROM daotao_cocautochuc c
                WHERE c.id IN (SELECT t.daotao_khoaquanly_id FROM daotao_tochucchuongtrinh t)
                  AND NOT EXISTS (SELECT 1 FROM daotao_cocautochuc k WHERE k.id = c.daotao_cocautochuc_cha_id AND k.ma = 'KHOA/VIEN')
            )
            ORDER BY NHOM, NLSSORT(TEN, 'NLS_SORT=VIETNAMESE');
        ELSIF ParamLoai = 'HE' THEN
            OPEN rs FOR
            SELECT h.id AS ID, h.tenhedaotao AS TEN, 0 AS MACDINH
            FROM daotao_hedaotao h
            WHERE EXISTS (SELECT 1 FROM daotao_khoadaotao k WHERE k.daotao_hedaotao_id = h.id)
            ORDER BY h.thutu, h.tenhedaotao;
        ELSE
            ParamErr := 'Khong co bo loc ' || ParamLoai;
            OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

    FUNCTION TD(s IN VARCHAR2, f IN VARCHAR2) RETURN DATE DETERMINISTIC IS
    BEGIN RETURN TO_DATE(s, f); EXCEPTION WHEN OTHERS THEN RETURN NULL; END;
    FUNCTION TN(s IN VARCHAR2) RETURN NUMBER DETERMINISTIC IS
    BEGIN RETURN TO_NUMBER(s); EXCEPTION WHEN OTHERS THEN RETURN NULL; END;

end AICREATE_DB_CHUNG;
