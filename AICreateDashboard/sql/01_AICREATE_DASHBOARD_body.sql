create or replace package body AICREATE_DASHBOARD is

    FUNCTION CoQuyen(ParamVaiTro_Id IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2) RETURN NUMBER
    IS
        vDem NUMBER := 0;
    BEGIN
        IF ParamNguoiThucHien_Id IS NULL THEN RETURN 0; END IF;
        SELECT COUNT(*) INTO vDem
        FROM core_person_role pr
        JOIN chung_vaitro r ON r.id = pr.role_id
        WHERE pr.person_id = ParamNguoiThucHien_Id
          AND pr.is_active = 1
          AND (pr.role_id = ParamVaiTro_Id OR r.mavaitro IN ('ApisDashboard', 'ApisCMS'))
          AND (pr.effective_from IS NULL OR TRUNC(SYSDATE) >= TO_DATE(pr.effective_from, 'dd/mm/yyyy'))
          AND (pr.effective_to IS NULL OR TRUNC(SYSDATE) <= TO_DATE(pr.effective_to, 'dd/mm/yyyy'))
          AND ROWNUM = 1;
        RETURN vDem;
    EXCEPTION WHEN OTHERS THEN
        RETURN 0;
    END;

    -- Mang du lieu cua 1 vai tro (khop ROLE trong aidb-boot.js). Vai tro khong co trong danh sach -> NULL.
    FUNCTION MangCuaVaiTro(ParamMa IN VARCHAR2) RETURN VARCHAR2
    IS
    BEGIN
        RETURN CASE
            WHEN ParamMa IN ('ApisCMS', 'ApisSMS', 'ApisTinTuc', 'Apisphanquyen', 'PQDL') THEN 'HETHONG'
            WHEN ParamMa IN ('ApisSinhVien', 'QLSV', 'DSNHTT', 'THTTQSNH', 'QDNH') THEN 'NGUOIHOC'
            WHEN ParamMa IN ('ApisKeHoachChuongTrinh', 'ApisDangKyHoc', 'TCKQDK') THEN 'DAOTAO'
            WHEN ParamMa IN ('ApisQuanLyDiem', 'TKTDND', 'ApisXuLyHocVu') THEN 'KETQUA'
            WHEN ParamMa IN ('ApisThiPhach', 'ApisHocLaiThiLai', 'ApisQuanLyThiTracNghiem') THEN 'KHAOTHI'
            WHEN ParamMa IN ('ApisTaiChinh', 'TKTCCNTH') THEN 'TAICHINH'
            WHEN ParamMa IN ('ApisRenLuyen', 'ApisHocBong', 'ApisChuyenCan', 'ApisKyTucXa', 'KHAOSAT') THEN 'CTSV'
            WHEN ParamMa IN ('ApisQuanLyTuyenSinh', 'ApisNhapHoc', 'TKNH', 'KHTS') THEN 'TUYENSINH'
            WHEN ParamMa IN ('ApisNhanSu', 'NS2026', 'KCCTCNS', 'ApisTKGG') THEN 'NHANSU'
            WHEN ParamMa IN ('ApisTotNghiep', 'ApisNCKH', 'ApisLuanVanLuanAn') THEN 'TOTNGHIEP'
            WHEN ParamMa IN ('ApisCongCanBo') THEN 'CANBO'
            ELSE NULL END;
    END;

    -- Quyen xem 1 khoi: nguoi dung co vai tro dang xem VA khoi thuoc mang cua vai tro do;
    -- hoac nguoi dung co vai tro Dashboard (ban giam hieu) / Quan tri he thong -> xem moi mang.
    FUNCTION CoQuyenMang(ParamVaiTro_Id IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2, ParamMang IN VARCHAR2) RETURN NUMBER
    IS
        vDem NUMBER := 0;
        vMa  VARCHAR2(200);
        vDung NUMBER := 0;
    BEGIN
        IF ParamNguoiThucHien_Id IS NULL OR ParamMang IS NULL THEN RETURN 0; END IF;
        BEGIN
            SELECT r.mavaitro INTO vMa FROM chung_vaitro r WHERE r.id = ParamVaiTro_Id AND ROWNUM = 1;
        EXCEPTION WHEN NO_DATA_FOUND THEN vMa := NULL;
        END;
        IF NVL(MangCuaVaiTro(vMa), '#') = ParamMang THEN vDung := 1; END IF;
        SELECT COUNT(*) INTO vDem
        FROM core_person_role pr
        JOIN chung_vaitro r ON r.id = pr.role_id
        WHERE pr.person_id = ParamNguoiThucHien_Id
          AND pr.is_active = 1
          AND ((pr.role_id = ParamVaiTro_Id AND vDung = 1)
               OR r.mavaitro IN ('ApisDashboard', 'ApisCMS'))
          AND (pr.effective_from IS NULL OR TRUNC(SYSDATE) >= TO_DATE(pr.effective_from, 'dd/mm/yyyy'))
          AND (pr.effective_to IS NULL OR TRUNC(SYSDATE) <= TO_DATE(pr.effective_to, 'dd/mm/yyyy'))
          AND ROWNUM = 1;
        RETURN vDem;
    EXCEPTION WHEN OTHERS THEN
        RETURN 0;
    END;

    PROCEDURE MoRong(rs OUT RefCur)
    IS
    BEGIN
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    FUNCTION TenMang(ParamMa IN VARCHAR2) RETURN VARCHAR2
    IS
        vMang VARCHAR2(100);
    BEGIN
        IF ParamMa IS NULL OR INSTR(ParamMa, '.') = 0 THEN RETURN NULL; END IF;
        vMang := UPPER(SUBSTR(ParamMa, 1, INSTR(ParamMa, '.') - 1));
        IF NOT REGEXP_LIKE(vMang, '^[A-Z]{2,12}$') THEN RETURN NULL; END IF;
        RETURN vMang;
    END;

    PROCEDURE LayKhoi
    (
        ParamVaiTro_Id          IN VARCHAR2,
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
        vMang   VARCHAR2(100);
        vKhoi   VARCHAR2(200);
        vSql    VARCHAR2(1000);
        vLoi    VARCHAR2(4000);
        vCur    SYS_REFCURSOR;
    BEGIN
        ParamErr := NULL;
        IF CoQuyen(ParamVaiTro_Id, ParamNguoiThucHien_Id) = 0 THEN
            ParamErr := 'Ban khong co quyen xem trang tong quan nay';
            MoRong(rs); RETURN;
        END IF;
        vMang := TenMang(ParamKhoi);
        IF vMang IS NULL THEN
            ParamErr := 'Ma khoi khong hop le: ' || SUBSTR(ParamKhoi, 1, 100);
            MoRong(rs); RETURN;
        END IF;
        IF CoQuyenMang(ParamVaiTro_Id, ParamNguoiThucHien_Id, vMang) = 0 THEN
            ParamErr := 'Ban khong co quyen xem so lieu mang ' || vMang || ' voi vai tro nay';
            MoRong(rs); RETURN;
        END IF;
        vKhoi := UPPER(SUBSTR(ParamKhoi, INSTR(ParamKhoi, '.') + 1, 150));
        -- [2026-12-15] doc tu vung luu san (AICREATE_DBCACHE): moi khoi + bo loc chi tinh 1 lan, lam tuoi theo job /
        -- nut Lam moi. Package cache chua co (DB chua cai) -> tinh truc tiep nhu cu.
        BEGIN
            EXECUTE IMMEDIATE 'BEGIN AICREATE_DBCACHE.Lay(:1,:2,:3,:4,:5,:6,:7,:8,:9,:10,:11,:12); END;'
                USING IN vMang, IN vKhoi, IN ParamHocKy_Id, IN ParamNamHoc, IN ParamDonVi_Id, IN ParamHe_Id,
                      IN ParamTuNgay, IN ParamDenNgay, IN ParamThamSo, IN ParamNguoiThucHien_Id, OUT vLoi, OUT vCur;
            ParamErr := vLoi;
            rs := vCur;
            RETURN;
        EXCEPTION WHEN OTHERS THEN
            IF SQLCODE NOT IN (-6550, -4068, -4061, -4065, -6508) THEN
                ParamErr := SUBSTR(SQLERRM, 1, 3000);
                MoRong(rs); RETURN;
            END IF;
        END;
        vSql := 'BEGIN AICREATE_DB_' || vMang || '.LayKhoi(:1,:2,:3,:4,:5,:6,:7,:8,:9,:10,:11); END;';
        FOR vLan IN 1 .. 2 LOOP
            BEGIN
                EXECUTE IMMEDIATE vSql
                    USING IN vKhoi, IN ParamHocKy_Id, IN ParamNamHoc, IN ParamDonVi_Id, IN ParamHe_Id,
                          IN ParamTuNgay, IN ParamDenNgay, IN ParamThamSo, IN ParamNguoiThucHien_Id,
                          OUT vLoi, OUT vCur;
                ParamErr := vLoi;
                rs := vCur;
                RETURN;
            EXCEPTION WHEN OTHERS THEN
                -- ORA-04068/04061: package vua bien dich lai -> thu lai 1 lan
                IF vLan = 1 AND SQLCODE IN (-4068, -4061, -4065, -6508) THEN NULL;
                ELSE
                    ParamErr := vMang || '.' || vKhoi || ': ' || SUBSTR(SQLERRM, 1, 3000);
                    MoRong(rs); RETURN;
                END IF;
            END;
        END LOOP;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        MoRong(rs);
    END;

    PROCEDURE LayBoLoc
    (
        ParamVaiTro_Id          IN VARCHAR2,
        ParamLoai               IN VARCHAR2,
        ParamThamSo             IN VARCHAR2,
        ParamNguoiThucHien_Id   IN VARCHAR2,
        ParamErr                OUT VARCHAR2,
        rs                      OUT RefCur
    )
    IS
        vMang   VARCHAR2(100);
        vLoai   VARCHAR2(200);
        vSql    VARCHAR2(1000);
        vLoi    VARCHAR2(4000);
        vCur    SYS_REFCURSOR;
    BEGIN
        ParamErr := NULL;
        IF CoQuyen(ParamVaiTro_Id, ParamNguoiThucHien_Id) = 0 THEN
            ParamErr := 'Ban khong co quyen xem trang tong quan nay';
            MoRong(rs); RETURN;
        END IF;
        vMang := NVL(TenMang(ParamLoai), 'CHUNG');
        vLoai := UPPER(CASE WHEN INSTR(ParamLoai, '.') > 0 THEN SUBSTR(ParamLoai, INSTR(ParamLoai, '.') + 1, 150) ELSE SUBSTR(ParamLoai, 1, 150) END);
        vSql := 'BEGIN AICREATE_DB_' || vMang || '.LayBoLoc(:1,:2,:3,:4,:5); END;';
        EXECUTE IMMEDIATE vSql USING IN vLoai, IN ParamThamSo, IN ParamNguoiThucHien_Id, OUT vLoi, OUT vCur;
        ParamErr := vLoi;
        rs := vCur;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        MoRong(rs);
    END;

end AICREATE_DASHBOARD;
