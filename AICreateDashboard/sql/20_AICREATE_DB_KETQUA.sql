create or replace package AICREATE_DB_KETQUA is
    -- [2026-12-11] Dashboard tong quan - mang KETQUA. CHI DOC (SELECT). Goi qua AICREATE_DASHBOARD.LayKhoi('KETQUA.<KHOI>').
    -- Khoi: DAT_THEO_KHOA_GD, HP_TRUOT_CAO, KPI_HOCKY, LOP_CHUA_HOANTHANH, PHODIEM_CHU, THEO_KHOA, TICHLUY_THEO_KHOAHOC, TIENDO_NHAPDIEM, TIENDO_THEO_KHOA, XEPLOAI_HOCKY, XEPLOAI_TICHLUY, XLHV_KPI, XLHV_THEO_KHOA, XLHV_XUHUONG, XUHUONG_DAT_HP
    PROCEDURE LayKhoi(ParamKhoi IN VARCHAR2, ParamHocKy_Id IN VARCHAR2, ParamNamHoc IN VARCHAR2, ParamDonVi_Id IN VARCHAR2,
        ParamHe_Id IN VARCHAR2, ParamTuNgay IN VARCHAR2, ParamDenNgay IN VARCHAR2, ParamThamSo IN VARCHAR2,
        ParamNguoiThucHien_Id IN VARCHAR2, ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR);
    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR);
    -- [SUA TAY sau gen_pkg.py — research/ketqua/build/them_boloc.py] chon hoc ky cho cac khoi (chi doc)
    -- % cap SV - hoc phan (lop hoc phan con hieu luc co SV) cua hoc ky p_mk = NAMHOC*10+HOCKY da co diem tong ket hoc phan; NULL = ky khong co du lieu lop HP
    FUNCTION PhuDiemKy(p_mk IN NUMBER) RETURN NUMBER RESULT_CACHE;
    -- % SV co diem hoc phan trong ky da duoc tong hop diem TB hoc ky (DIEM_TONGHOPKETQUA)
    FUNCTION PhuTongHopKy(p_mk IN NUMBER) RETURN NUMBER RESULT_CACHE;
    -- hoc ky cho khoi KET QUA: ky chon; NULL = ky chinh moi nhat (trong 4 ky chinh da bat dau gan nhat) da du diem (PhuDiemKy >= 90)
    FUNCTION MaKyKetQua(p_hocky IN VARCHAR2) RETURN NUMBER;
    -- hoc ky cho khoi TIEN DO NHAP DIEM: ky chon; NULL = ky chinh cu hon (trong 2 ky gan nhat) neu chua du diem, khong thi ky moi nhat
    FUNCTION MaKyTienDo(p_hocky IN VARCHAR2) RETURN NUMBER;
end AICREATE_DB_KETQUA;
