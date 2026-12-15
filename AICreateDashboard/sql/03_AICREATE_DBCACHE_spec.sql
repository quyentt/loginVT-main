create or replace package AICREATE_DBCACHE is
    TYPE RefCur IS REF CURSOR;
    -- [2026-12-15] Lop luu san so lieu dashboard (vung du lieu rieng + co che lam tuoi).
    -- Bang: AICREATE_DB_CACHE (dau muc), AICREATE_DB_CACHE_COT (cot), AICREATE_DB_CACHE_DONG (o gia tri).
    -- Doc: tra dung cot / kieu nhu khoi goc + cot AIDB_TINHLUC ('dd/mm/yyyy hh24:mi', aidb.js tach ra de hien "So lieu tinh luc").
    -- Chua co so lieu -> tinh 1 lan (moi khoa chi 1 phien tinh cung luc, phien khac tra "dang tinh" ngay, khong cho).
    -- ParamThamSo co 'AIDB_LAMTUOI=1' (nut Lam moi) -> tinh lai neu lan tinh truoc da qua 5 phut.
    -- Job AICREATE_DB_LAMTUOI goi LamTuoiTatCa (04:00, 12:00, 19:00): tinh lai cac khoa co nguoi xem trong 7 ngay.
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
    );
    -- Job: tinh lai cac khoa duoc xem trong ParamSoNgay ngay, dung khi qua ParamToiDaPhut phut; xoa khoa bo khong ai xem > 14 ngay
    PROCEDURE LamTuoiTatCa(ParamSoNgay IN NUMBER DEFAULT 7, ParamToiDaPhut IN NUMBER DEFAULT 120);
    -- Tinh lai 1 khoa (dung tay khi can)
    PROCEDURE LamTuoiKhoa(ParamKhoa IN VARCHAR2, ParamErr OUT VARCHAR2);
end AICREATE_DBCACHE;
