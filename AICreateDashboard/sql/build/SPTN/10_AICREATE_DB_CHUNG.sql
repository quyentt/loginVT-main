create or replace package AICREATE_DB_CHUNG is
    -- [2026-12-11] Dashboard tong quan - ham dung chung + bo loc. CHI DOC.
    -- Hoc ky = dong DAOTAO_THOIGIANDAOTAO co HOCKY, khong co DOTHOC/THANG; cac dot cung NAMHOC+HOCKY thuoc hoc ky do.
    FUNCTION HocKyHienTai RETURN VARCHAR2;                       -- hoc ky moi nhat da bat dau (dot som nhat <= hom nay)
    FUNCTION HocKyTruoc(ParamHocKy_Id IN VARCHAR2) RETURN VARCHAR2;  -- hoc ky chinh (1/2) lien truoc
    FUNCTION MaKy(ParamHocKy_Id IN VARCHAR2) RETURN NUMBER;      -- NAMHOC*10+HOCKY (de so sanh/noi)
    FUNCTION TenKy(ParamHocKy_Id IN VARCHAR2) RETURN VARCHAR2;   -- 2026_2027_1
    FUNCTION KhoaCuaDonVi(ParamDonVi_Id IN VARCHAR2) RETURN VARCHAR2; -- don vi (bo mon) -> khoa/vien cap tren (DAOTAO_COCAUTOCHUC)
    FUNCTION TD(s IN VARCHAR2, f IN VARCHAR2) RETURN DATE DETERMINISTIC;   -- to_date tra NULL khi sai dinh dang (thay cu phap 19c)
    FUNCTION TN(s IN VARCHAR2) RETURN NUMBER DETERMINISTIC;                 -- to_number tra NULL khi sai
    PROCEDURE LayKhoi(ParamKhoi IN VARCHAR2, ParamHocKy_Id IN VARCHAR2, ParamNamHoc IN VARCHAR2, ParamDonVi_Id IN VARCHAR2,
        ParamHe_Id IN VARCHAR2, ParamTuNgay IN VARCHAR2, ParamDenNgay IN VARCHAR2, ParamThamSo IN VARCHAR2,
        ParamNguoiThucHien_Id IN VARCHAR2, ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR);
    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR);
end AICREATE_DB_CHUNG;
