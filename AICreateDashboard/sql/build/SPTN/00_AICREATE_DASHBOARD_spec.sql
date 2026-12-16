create or replace package AICREATE_DASHBOARD is
    TYPE RefCur IS REF CURSOR;
    -- [2026-12-11] Dashboard tong quan theo vai tro cho cong can bo (/qtdh). CHI DOC (SELECT).
    -- API: xulyhocvuapi XLHV_AICreate_Dashboard_MH (LayKhoi = DSA4CikuKAPP, LayBoLoc = DSA4Ay4NLiIP).
    -- ParamKhoi = '<MANG>.<KHOI>' (vd 'TAICHINH.KPI') -> goi dong AICREATE_DB_<MANG>.LayKhoi
    --   (moi mang 1 package rieng, loi 1 mang khong lam hong mang khac).
    -- Quyen: nguoi thuc hien phai co vai tro ParamVaiTro_Id (CORE_PERSON_ROLE dang hieu luc),
    --   hoac vai tro Dashboard (ApisDashboard) / Quan tri he thong (ApisCMS).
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
    );
    -- ParamLoai: HOCKY | NAMHOC | DONVI | HE ... (chung) hoac '<MANG>.<LOAI>' (rieng tung mang)
    PROCEDURE LayBoLoc
    (
        ParamVaiTro_Id          IN VARCHAR2,
        ParamLoai               IN VARCHAR2,
        ParamThamSo             IN VARCHAR2,
        ParamNguoiThucHien_Id   IN VARCHAR2,
        ParamErr                OUT VARCHAR2,
        rs                      OUT RefCur
    );
    FUNCTION CoQuyen(ParamVaiTro_Id IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2) RETURN NUMBER;
end AICREATE_DASHBOARD;
