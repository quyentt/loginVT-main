create or replace package body AICREATE_DB_NGUOIHOC is

    PROCEDURE LayKhoi(ParamKhoi IN VARCHAR2, ParamHocKy_Id IN VARCHAR2, ParamNamHoc IN VARCHAR2, ParamDonVi_Id IN VARCHAR2,
        ParamHe_Id IN VARCHAR2, ParamTuNgay IN VARCHAR2, ParamDenNgay IN VARCHAR2, ParamThamSo IN VARCHAR2,
        ParamNguoiThucHien_Id IN VARCHAR2, ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        v_hocky     VARCHAR2(100) := ParamHocKy_Id;
        v_namhoc    VARCHAR2(100) := ParamNamHoc;
        v_donvi     VARCHAR2(100) := ParamDonVi_Id;
        v_he        VARCHAR2(100) := ParamHe_Id;
        v_tungay    VARCHAR2(100) := ParamTuNgay;
        v_denngay   VARCHAR2(100) := ParamDenNgay;
        v_nguoidung VARCHAR2(100) := ParamNguoiThucHien_Id;
        v_thamso    VARCHAR2(4000) := ParamThamSo;
    BEGIN
        ParamErr := NULL;
        IF ParamKhoi = 'BIENDONG_NAMHOC' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nh as (select nvl(to_number(v_namhoc), case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end) nam,
                            case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end nam_ht
                       from dual),
            nam as (select nh.nam - level + 1 nam from nh connect by level <= 7),
            qd as (
              -- nam hoc 01/08-31/07 theo ngay ky; RIENG cong nhan tot nghiep: nam hoc cua hoc ky (dot xet) gan voi QD
              -- (khong co hoc ky -> 01/09-31/08 theo ngay ky), cung cong thuc voi trang Tot nghiep (QD ky cuoi thang 8 thuoc nam hoc vua ket thuc)
              select decode(lq.ma,'QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG','QLSV.QD.QUAYTROLAIHOCTAP',lq.ma) loai, n.qlsv_nguoihoc_id pid,
                     case when lq.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
                          then nvl(tg.namhoc, extract(year from add_months(to_date(q.ngayquyetdinh,'dd/mm/yyyy'), -8)))
                          when extract(month from to_date(q.ngayquyetdinh,'dd/mm/yyyy')) >= 8 then extract(year from to_date(q.ngayquyetdinh,'dd/mm/yyyy'))
                          else extract(year from to_date(q.ngayquyetdinh,'dd/mm/yyyy')) - 1 end nam
                from QLSV_QUYETDINH q
                join CHUNG_DULIEUDANHMUC lq on lq.id = q.loaiquyetdinh_id
                join QLSV_QUYETDINH_NGUOIHOC n on n.qlsv_quyetdinh_id = q.id
                left join DAOTAO_THOIGIANDAOTAO tg on tg.id = q.daotao_thoigiandaotao_id
                left join (select distinct pid from base) bp on bp.pid = n.qlsv_nguoihoc_id
               where (v_donvi is null and v_he is null or bp.pid is not null)
                 and lq.ma in ('QLSV.QD.CONGNHANTOTNGHIEP','QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.NGHIHOCTAMTHOI',
                               'QLSV.QD.QUAYTROLAIHOCTAP','QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG','QLSV.QD.CHUYENTRUONGDI')
            ),
            nhap as (select kd.namnhaphoc nam, count(distinct b.pid) so from base b join DAOTAO_KHOADAOTAO kd on kd.id = b.kd_id group by kd.namnhaphoc),
            qd_nam as (
              select nam,
                     count(distinct case when loai = 'QLSV.QD.CONGNHANTOTNGHIEP' then pid end) tot_nghiep,
                     count(distinct case when loai = 'QLSV.QD.THOIHOC' then pid end) thoi_hoc,
                     count(distinct case when loai = 'QLSV.QD.BUOCTHOIHOC' then pid end) buoc_thoi_hoc,
                     count(distinct case when loai = 'QLSV.QD.CHUYENTRUONGDI' then pid end) chuyen_truong_di,
                     count(distinct case when loai in ('QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.CHUYENTRUONGDI') then pid end) roi_hoc,
                     count(distinct case when loai = 'QLSV.QD.NGHIHOCTAMTHOI' then pid end) nghi_tam_thoi,
                     count(distinct case when loai = 'QLSV.QD.QUAYTROLAIHOCTAP' then pid end) quay_lai
                from qd group by nam
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            select n.nam || '-' || (n.nam + 1) || case when n.nam = nh.nam_ht then ' (đến ' || to_char(sysdate, 'dd/mm') || ')' end nam_hoc,
                   n.nam,
                   nvl(nhap.so, 0) nhap_hoc_moi,
                   nvl(q.tot_nghiep, 0) tot_nghiep,
                   nvl(q.roi_hoc, 0) roi_hoc,
                   nvl(q.thoi_hoc, 0) thoi_hoc, nvl(q.buoc_thoi_hoc, 0) buoc_thoi_hoc, nvl(q.chuyen_truong_di, 0) chuyen_truong_di,
                   nvl(q.nghi_tam_thoi, 0) nghi_tam_thoi, nvl(q.quay_lai, 0) quay_lai,
                   case when n.nam = nh.nam_ht then 1 else 0 end la_nam_dang_dien_ra,
                   sum(nvl(nhap.so, 0) + nvl(q.tot_nghiep, 0) + nvl(q.roi_hoc, 0) + nvl(q.nghi_tam_thoi, 0) + nvl(q.quay_lai, 0)) over () tong_bien_dong
              from nam n
              cross join nh
              left join nhap on nhap.nam = n.nam
              left join qd_nam q on q.nam = n.nam
             -- tu nam hoc 2022-2023: truoc do he thong chua co SV K1-K8 (QD tot nghiep dau tien 30/12/2022) nen so tot nghiep / roi hoc khong day du
             where n.nam >= 2022
            ) where tong_bien_dong > 0
             order by nam;
        ELSIF ParamKhoi = 'BIENDONG_THANG' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            -- thang cuoi = thang hien tai (hoac v_denngay); chon nam hoc da qua -> den thang 07 cua nam hoc do (12 thang = ca nam hoc)
            , den as (
              select least(trunc(nvl(to_date(v_denngay, 'dd/mm/yyyy'), sysdate), 'MM'),
                           case when v_namhoc is not null then to_date('01/07/' || (to_number(v_namhoc) + 1), 'dd/mm/yyyy') else date '9999-12-01' end) thang
                from dual
            ),
            thang as (select add_months(den.thang, 1 - level) thang from den connect by level <= 12),
            qd as (
              select decode(lq.ma,'QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG','QLSV.QD.QUAYTROLAIHOCTAP',lq.ma) loai, n.qlsv_nguoihoc_id pid, trunc(to_date(q.ngayquyetdinh, 'dd/mm/yyyy'), 'MM') thang
                from QLSV_QUYETDINH q
                join CHUNG_DULIEUDANHMUC lq on lq.id = q.loaiquyetdinh_id
                     and lq.ma in ('QLSV.QD.CONGNHANTOTNGHIEP','QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.NGHIHOCTAMTHOI','QLSV.QD.QUAYTROLAIHOCTAP','QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG','QLSV.QD.CHUYENTRUONGDI','QLSV.QD.CHUYENTRUONGDEN')
                join QLSV_QUYETDINH_NGUOIHOC n on n.qlsv_quyetdinh_id = q.id
                left join (select distinct pid from base) bp on bp.pid = n.qlsv_nguoihoc_id
               where (v_donvi is null and v_he is null or bp.pid is not null)
                 and to_date(q.ngayquyetdinh, 'dd/mm/yyyy') >= (select add_months(thang, -11) from den)
                 and to_date(q.ngayquyetdinh, 'dd/mm/yyyy') < (select add_months(thang, 1) from den)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(t.thang, 'mm/yyyy') thang, to_char(t.thang, 'yyyymm') ma_thang,
                   count(distinct case when qd.loai = 'QLSV.QD.CONGNHANTOTNGHIEP' then qd.pid end) tot_nghiep,
                   count(distinct case when qd.loai in ('QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.CHUYENTRUONGDI') then qd.pid end) roi_hoc,
                   count(distinct case when qd.loai = 'QLSV.QD.THOIHOC' then qd.pid end) thoi_hoc,
                   count(distinct case when qd.loai = 'QLSV.QD.BUOCTHOIHOC' then qd.pid end) buoc_thoi_hoc,
                   count(distinct case when qd.loai = 'QLSV.QD.CHUYENTRUONGDI' then qd.pid end) chuyen_truong_di,
                   count(distinct case when qd.loai = 'QLSV.QD.NGHIHOCTAMTHOI' then qd.pid end) nghi_tam_thoi,
                   count(distinct case when qd.loai = 'QLSV.QD.QUAYTROLAIHOCTAP' then qd.pid end) quay_lai,
                   count(distinct case when qd.loai = 'QLSV.QD.CHUYENTRUONGDEN' then qd.pid end) chuyen_truong_den
              from thang t
              left join qd on qd.thang = t.thang
             group by t.thang
             order by t.thang;
        ELSIF ParamKhoi = 'CANHBAO_NGHITAMTHOI' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nt as (
              select n.qlsv_nguoihoc_id pid, max(to_date(q.ngayquyetdinh,'dd/mm/yyyy')) ngay_qd
                from QLSV_QUYETDINH q
                join CHUNG_DULIEUDANHMUC lq on lq.id = q.loaiquyetdinh_id and lq.ma = 'QLSV.QD.NGHIHOCTAMTHOI'
                join QLSV_QUYETDINH_NGUOIHOC n on n.qlsv_quyetdinh_id = q.id
               group by n.qlsv_nguoihoc_id
            ),
            sv as (
              select distinct b.pid,
                     case when nt.ngay_qd is null then 5
                          when months_between(sysdate, nt.ngay_qd) < 6 then 1
                          when months_between(sysdate, nt.ngay_qd) < 12 then 2
                          when months_between(sysdate, nt.ngay_qd) < 24 then 3
                          else 4 end nhom
                from base b left join nt on nt.pid = b.pid
               where b.st  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC')
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            select g.nhom thu_tu,
                   decode(g.nhom, 1, 'Dưới 6 tháng', 2, '6 - 12 tháng', 3, '12 - 24 tháng', 4, 'Trên 24 tháng', 'Không tìm thấy QĐ nghỉ') thoi_gian_nghi,
                   count(sv.pid) so_sv,
                   round(100 * count(sv.pid) / nullif(sum(count(sv.pid)) over (), 0), 1) ty_le_pct,
                   sum(count(sv.pid)) over () tong_sv,
                   decode(g.nhom, 1, 'binh_thuong', 2, 'theo_doi', 3, 'canh_bao', 4, 'canh_bao', 'kiem_tra_du_lieu') muc_do
              from (select level nhom from dual connect by level <= 5) g
              left join sv on sv.nhom = g.nhom
             group by g.nhom
            ) where tong_sv > 0
             order by thu_tu;
        ELSIF ParamKhoi = 'CANHBAO_ROI_KHOA' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nh as (select nvl(to_number(v_namhoc), case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end) nam from dual),
            sv as (select distinct b.pid, b.kql_id, b.st, kd.namnhaphoc nnh from base b join DAOTAO_KHOADAOTAO kd on kd.id = b.kd_id),
            qd as (
              select n.qlsv_nguoihoc_id pid,
                     max(case when lq.ma <> 'QLSV.QD.CONGNHANTOTNGHIEP' and q.ngay between to_date('01/08/' || (nh.nam - 1), 'dd/mm/yyyy') and to_date('31/07/' || nh.nam, 'dd/mm/yyyy') then 1 else 0 end) roi_nt,
                     max(case when lq.ma = 'QLSV.QD.BUOCTHOIHOC' and q.ngay between to_date('01/08/' || (nh.nam - 1), 'dd/mm/yyyy') and to_date('31/07/' || nh.nam, 'dd/mm/yyyy') then 1 else 0 end) bth_nt,
                     max(case when lq.ma <> 'QLSV.QD.CONGNHANTOTNGHIEP' and q.ngay between to_date('01/08/' || nh.nam, 'dd/mm/yyyy') and to_date('31/07/' || (nh.nam + 1), 'dd/mm/yyyy') then 1 else 0 end) roi_nn,
                     max(q.ngay) ngay_ra
                from (select id, loaiquyetdinh_id, to_date(ngayquyetdinh, 'dd/mm/yyyy') ngay from QLSV_QUYETDINH) q
                join CHUNG_DULIEUDANHMUC lq on lq.id = q.loaiquyetdinh_id
                     and lq.ma in ('QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.CHUYENTRUONGDI','QLSV.QD.CONGNHANTOTNGHIEP')
                join QLSV_QUYETDINH_NGUOIHOC n on n.qlsv_quyetdinh_id = q.id
                cross join nh
               group by n.qlsv_nguoihoc_id
            ),
            x as (
              select sv.pid, sv.kql_id, sv.st, nvl(qd.roi_nt, 0) roi_nt, nvl(qd.bth_nt, 0) bth_nt, nvl(qd.roi_nn, 0) roi_nn,
                     -- si so dau nam hoc truoc (01/08/N-1): khoa nhap hoc <= N-1 va chua tot nghiep / roi hoc truoc ngay do
                     case when sv.nnh <= nh.nam - 1
                           and not (sv.st in ('GRADUATE','DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI')
                                    and nvl(qd.ngay_ra, date '1900-01-01') < to_date('01/08/' || (nh.nam - 1), 'dd/mm/yyyy'))
                          then 1 else 0 end dau_nt
                from sv cross join nh left join qd on qd.pid = sv.pid
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ o.id donvi_id, o.code ma_donvi, o.name ten_donvi,
                   case when o.code = 'PQLDTDBCL' then 'Phòng QLĐT và ĐBCL' else regexp_replace(o.name, '^Khoa ', '') end ten_ngan,
                   count(distinct case when x.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then x.pid end) dang_hoc,
                   count(distinct case when x.dau_nt = 1 then x.pid end) si_so_dau_nam_truoc,
                   count(distinct case when x.roi_nt = 1 then x.pid end) roi_nam_truoc,
                   count(distinct case when x.bth_nt = 1 then x.pid end) buoc_thoi_hoc_nam_truoc,
                   count(distinct case when x.roi_nn = 1 then x.pid end) roi_nam_nay,
                   -- mau so = 0 (khoa chua co nguoi hoc o nam truoc) -> NULL, khong hien 0%
                   round(100 * count(distinct case when x.roi_nt = 1 then x.pid end) / nullif(count(distinct case when x.dau_nt = 1 then x.pid end), 0), 1) ty_le_roi_nam_truoc_pct,
                   round(100 * count(distinct case when x.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then x.pid end) / nullif(count(distinct x.pid), 0), 1) ty_le_roi_luy_ke_pct,
                   count(distinct x.pid) tong_hoso,
                   max(nh.nam - 1) || '-' || max(nh.nam) nam_hoc_truoc,
                   max(nh.nam) || '-' || max(nh.nam + 1) nam_hoc
              from x
              cross join nh
              left join CORE_ORG_UNIT o on o.id = x.kql_id
             group by o.id, o.code, o.name
            having count(distinct x.pid) >= 30 or v_donvi is not null
             order by 10 desc nulls last, 7 desc;
        ELSIF ParamKhoi = 'COCAU_TRANGTHAI' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , tt as (select a.ma, trim(a.ten) ten from CHUNG_DULIEUDANHMUC a join CHUNG_TENDANHMUC t on t.id = a.chung_tendanhmuc_id where trim(t.madanhmuc) = 'QLSV.TRANGTHAI')
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(b.st, 'KHONGXACDINH') ma, nvl(tt.ten, 'Không xác định') trang_thai, count(distinct b.pid) so_nguoi_hoc,
                   round(100 * count(distinct b.pid) / nullif(sum(count(distinct b.pid)) over (), 0), 1) ty_le_pct
              from base b
              left join tt on tt.ma = b.st
             group by b.st, tt.ten
             order by 3 desc;
        ELSIF ParamKhoi = 'DANGHOC_NGANH' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ ng.id nganh_id, ng.ma ma_nganh,
                   ng.ten || case when ng.ma like '8%' then ' (Thạc sĩ)' when ng.ma not like '7%' then ' (không phải ngành)' end ten_nganh,
                   -- nganh dao tao = ma 7xxxxxx (dai hoc) / 8xxxxxx (thac si); 'Bo sung kien thuc' (BSKT) la chuong trinh, khong tinh la nganh
                   case when ng.ma like '7%' or ng.ma like '8%' then 1 else 0 end la_nganh,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) dang_hoc,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') and kd.namnhaphoc = (select max(namnhaphoc) from DAOTAO_KHOADAOTAO where daotao_hedaotao_id = kd.daotao_hedaotao_id) then b.pid end) dang_hoc_khoa_moi_nhat,
                   count(distinct case when b.st  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then b.pid end) nghi_tam_thoi,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.lop_id end) so_lop,
                   round(100 * count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) / nullif(sum(count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end)) over (), 0), 1) ty_trong_pct
              from base b
              join DAOTAO_KHOADAOTAO kd on kd.id = b.kd_id
              left join CHUNG_DULIEUDANHMUC ng on ng.id = b.nganh_id
             group by ng.id, ng.ma, ng.ten
            having count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) > 0
             order by 4 desc, 5 desc;
        ELSIF ParamKhoi = 'DANTOC' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , dh as (select /*+ MATERIALIZE */ distinct b.pid from base b where b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')),
            d1 as (  -- K9-K16: bang tam ho so trung tuyen
              select /*+ MATERIALIZE */ maso, max(trim(dantoc)) dt from (select cast(null as varchar2(50)) maso, cast(null as varchar2(200)) dantoc, cast(null as varchar2(200)) hk_tinh from dual where 1=0) where trim(dantoc) is not null group by maso
            ),
            d2 as (  -- K17: ly lich nguoi hoc (PERSON_PROFILE.ETHNICITY_ID -> danh muc NS.DATO)
              select /*+ MATERIALIZE */ p.person_id, max(trim(d.ten)) dt
                from PERSON_PROFILE p join CHUNG_DULIEUDANHMUC d on d.id = p.ethnicity_id
               where nvl(p.is_active,1) = 1 and trim(d.ten) is not null group by p.person_id
            ),
            sv as (
              select dh.pid, coalesce(d1.dt, d2.dt) dt0
                from dh join CORE_PERSON p on p.id = dh.pid
                left join d1 on d1.maso = p.current_employee_code
                left join d2 on d2.person_id = dh.pid
            ),
            chuan as (
              select pid,
                     case when dt0 is null then 'Chưa có dữ liệu'
                          when upper(dt0) in ('HMÔNG','H''MÔNG','MÔNG') then 'Mông'
                          when upper(dt0) like 'THÁI%' then 'Thái'
                          when upper(dt0) like 'DAO%' then 'Dao'
                          when upper(dt0) in ('SÁN CHỈ','CAO LAN','SÁN CHAY') then 'Sán Chay'
                          when upper(dt0) in ('JA RAI','GIA-RAI','GIA RAI') then 'Gia Rai'
                          when upper(dt0) in ('KHƠMÚ','KHƠ MÚ') then 'Khơ Mú'
                          when upper(dt0) in ('LA-CHÍ','LA CHI','LA CHÍ') then 'La Chí'
                          else initcap(dt0) end dt
                from sv
            ),
            g as (select dt, count(*) so_sv,
                         row_number() over (order by case when dt in ('Kinh') then 0 when dt = 'Chưa có dữ liệu' then 2 else 1 end, count(*) desc) rn
                    from chuan group by dt)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when dt in ('Kinh','Chưa có dữ liệu') then dt when rn <= 9 then dt else 'Dân tộc thiểu số khác' end dan_toc,
                   case when dt = 'Kinh' then 'KINH' when dt = 'Chưa có dữ liệu' then 'CHUA_CO' else 'DTTS' end nhom,
                   sum(so_sv) dang_hoc,
                   count(*) so_dan_toc,
                   round(100 * sum(so_sv) / nullif(sum(sum(so_sv)) over (), 0), 1) ty_le_pct,
                   sum(sum(case when dt not in ('Kinh','Chưa có dữ liệu') then so_sv else 0 end)) over () tong_dtts,
                   round(100 * sum(sum(case when dt not in ('Kinh','Chưa có dữ liệu') then so_sv else 0 end)) over () / nullif(sum(sum(so_sv)) over (), 0), 1) ty_le_dtts_pct,
                   sum(sum(case when dt = 'Kinh' then so_sv else 0 end)) over () so_kinh,
                   round(100 * sum(sum(case when dt = 'Kinh' then so_sv else 0 end)) over () / nullif(sum(sum(so_sv)) over (), 0), 1) ty_le_kinh_pct,
                   sum(sum(so_sv)) over () tong_dang_hoc,
                   min(case when dt = 'Chưa có dữ liệu' then 999 when dt = 'Kinh' or rn <= 9 then rn else 99 end) thu_tu
              from g
             group by case when dt in ('Kinh','Chưa có dữ liệu') then dt when rn <= 9 then dt else 'Dân tộc thiểu số khác' end,
                      case when dt = 'Kinh' then 'KINH' when dt = 'Chưa có dữ liệu' then 'CHUA_CO' else 'DTTS' end
             order by thu_tu;
        ELSIF ParamKhoi = 'GIOITINH' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when upper(trim(gt.ten)) = 'NAM' then 'Nam' when upper(trim(gt.ten)) in ('NỮ','NU') then 'Nữ' else 'Chưa xác định' end gioi_tinh,
                   count(distinct b.pid) dang_hoc,
                   round(100 * count(distinct b.pid) / nullif(sum(count(distinct b.pid)) over (), 0), 1) ty_le_pct
              from base b
              join CORE_PERSON p on p.id = b.pid
              left join CHUNG_DULIEUDANHMUC gt on gt.id = p.gender_id
             where b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
             group by case when upper(trim(gt.ten)) = 'NAM' then 'Nam' when upper(trim(gt.ten)) in ('NỮ','NU') then 'Nữ' else 'Chưa xác định' end
             order by 2 desc;
        ELSIF ParamKhoi = 'KPI_BIENDONG' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nh as (select nvl(to_number(v_namhoc), case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end) nam from dual),
            ky as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), to_date('01/08/' || nh.nam, 'dd/mm/yyyy')) tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), least(trunc(sysdate), to_date('31/07/' || (nh.nam + 1), 'dd/mm/yyyy'))) den
                from nh
            ),
            qd as (
              select decode(lq.ma,'QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG','QLSV.QD.QUAYTROLAIHOCTAP',lq.ma) loai, n.qlsv_nguoihoc_id pid, to_date(q.ngayquyetdinh,'dd/mm/yyyy') ngay,
                     -- nam hoc tot nghiep = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 (cung trang Tot nghiep)
                     nvl(tg.namhoc, extract(year from add_months(to_date(q.ngayquyetdinh,'dd/mm/yyyy'), -8))) nam_tn
                from QLSV_QUYETDINH q
                join CHUNG_DULIEUDANHMUC lq on lq.id = q.loaiquyetdinh_id
                join QLSV_QUYETDINH_NGUOIHOC n on n.qlsv_quyetdinh_id = q.id
                left join DAOTAO_THOIGIANDAOTAO tg on tg.id = q.daotao_thoigiandaotao_id
                left join (select distinct pid from base) bp on bp.pid = n.qlsv_nguoihoc_id
               where (v_donvi is null and v_he is null or bp.pid is not null)
                 and lq.ma in ('QLSV.QD.CONGNHANTOTNGHIEP','QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.NGHIHOCTAMTHOI',
                               'QLSV.QD.QUAYTROLAIHOCTAP','QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG','QLSV.QD.CHUYENTRUONGDI','QLSV.QD.CHUYENTRUONGDEN')
            ),
            -- tot nghiep (khi khong nhap khoang ngay): theo nam hoc tot nghiep; nam dang dien ra -> den hom nay, nam da qua -> ca nam
            ktn as (
              select case when nh.nam >= (case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end)
                          then trunc(sysdate) else date '9999-12-31' end den
                from nh
            ),
            x as (
              select qd.loai, qd.pid, qd.ngay, ky.den,
                     case when qd.loai = 'QLSV.QD.CONGNHANTOTNGHIEP' and v_tungay is null and v_denngay is null then
                               case when qd.nam_tn = nh.nam and qd.ngay <= ktn.den then 1
                                    when qd.nam_tn = nh.nam - 1 and qd.ngay <= add_months(ktn.den, -12) then 2 end
                          when qd.ngay between ky.tu and ky.den then 1
                          when qd.ngay between add_months(ky.tu, -12) and add_months(ky.den, -12) then 2 end k
                from qd cross join ky cross join nh cross join ktn
            ),
            a as (
              select count(distinct case when k = 1 and loai = 'QLSV.QD.CONGNHANTOTNGHIEP' then pid end) tn_ky_nay,
                     count(distinct case when k = 2 and loai = 'QLSV.QD.CONGNHANTOTNGHIEP' then pid end) tn_cung_ky,
                     count(distinct case when k = 1 and loai = 'QLSV.QD.THOIHOC' then pid end) thoi_ky_nay,
                     count(distinct case when k = 2 and loai = 'QLSV.QD.THOIHOC' then pid end) thoi_cung_ky,
                     count(distinct case when k = 1 and loai = 'QLSV.QD.BUOCTHOIHOC' then pid end) bth_ky_nay,
                     count(distinct case when k = 2 and loai = 'QLSV.QD.BUOCTHOIHOC' then pid end) bth_cung_ky,
                     count(distinct case when k = 1 and loai = 'QLSV.QD.NGHIHOCTAMTHOI' then pid end) nghi_ky_nay,
                     count(distinct case when k = 2 and loai = 'QLSV.QD.NGHIHOCTAMTHOI' then pid end) nghi_cung_ky,
                     count(distinct case when k = 1 and loai = 'QLSV.QD.QUAYTROLAIHOCTAP' then pid end) quaylai_ky_nay,
                     count(distinct case when k = 2 and loai = 'QLSV.QD.QUAYTROLAIHOCTAP' then pid end) quaylai_cung_ky,
                     count(distinct case when k = 1 and loai = 'QLSV.QD.CHUYENTRUONGDI' then pid end) chuyendi_ky_nay,
                     count(distinct case when k = 2 and loai = 'QLSV.QD.CHUYENTRUONGDI' then pid end) chuyendi_cung_ky,
                     count(distinct case when k = 1 and loai = 'QLSV.QD.CHUYENTRUONGDEN' then pid end) chuyenden_ky_nay,
                     count(distinct case when k = 1 and loai in ('QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.CHUYENTRUONGDI') then pid end) roi_ky_nay,
                     count(distinct case when k = 2 and loai in ('QLSV.QD.THOIHOC','QLSV.QD.BUOCTHOIHOC','QLSV.QD.CHUYENTRUONGDI') then pid end) roi_cung_ky,
                     to_char(max(case when loai = 'QLSV.QD.BUOCTHOIHOC' and ngay <= den then ngay end), 'dd/mm/yyyy') ngay_qd_bth_gan_nhat
                from x
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ a.tn_ky_nay, a.tn_cung_ky, a.thoi_ky_nay, a.thoi_cung_ky, a.bth_ky_nay, a.bth_cung_ky,
                   case when a.bth_ky_nay > 0 then a.bth_cung_ky end bth_cung_ky_ss,
                   a.nghi_ky_nay, a.nghi_cung_ky, a.quaylai_ky_nay, a.quaylai_cung_ky, a.chuyendi_ky_nay, a.chuyendi_cung_ky,
                   a.chuyenden_ky_nay, a.roi_ky_nay, a.roi_cung_ky, a.ngay_qd_bth_gan_nhat,
                   to_char(ky.tu, 'dd/mm/yyyy') || ' - ' || to_char(ky.den, 'dd/mm/yyyy') khoang_thoi_gian,
                   to_char(add_months(ky.tu, -12), 'dd/mm/yyyy') || ' - ' || to_char(add_months(ky.den, -12), 'dd/mm/yyyy') khoang_cung_ky,
                   -- tot nghiep tinh theo nam hoc cua dot xet (khi khong nhap khoang ngay)
                   case when v_tungay is null and v_denngay is null then nh.nam || '-' || (nh.nam + 1) end nam_hoc_tn
              from a cross join ky cross join nh;
        ELSIF ParamKhoi = 'KPI_QUYMO' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nh as (select nvl(to_number(v_namhoc), case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end) nam from dual),
            hs as (
              select /*+ MATERIALIZE */ b.pid, b.st, b.he_id, b.lop_id, b.nganh_id, kd.namnhaphoc nnh, kd.makhoa
                from base b join DAOTAO_KHOADAOTAO kd on kd.id = b.kd_id
            ),
            -- he co nguoi nhap hoc ca nam truoc: chi so sanh nhap hoc moi tren cac he nay (ThS K5 tro ve truoc, BSKT chua co tren he thong)
            he_ss as (select distinct hs.he_id from hs cross join nh where hs.nnh = nh.nam - 1),
            nhap_he as (
              select case h.mahedaotao when 'DHCQ' then 'ĐH' when 'ThSCQ' then 'ThS' else min(hs.makhoa) end ten_he,
                     count(distinct hs.pid) so, case when max(s.he_id) is not null then 1 else 0 end so_sanh_duoc
                from hs cross join nh
                join DAOTAO_HEDAOTAO h on h.id = hs.he_id
                left join he_ss s on s.he_id = hs.he_id
               where hs.nnh = nh.nam
               group by h.mahedaotao
            ),
            ag as (
              select count(distinct hs.pid) tong_hoso,
                     count(distinct case when hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then hs.pid end) dang_hoc,
                     count(distinct case when hs.st  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then hs.pid end) nghi_tam_thoi,
                     count(distinct case when hs.st  in ('GRADUATE') then hs.pid end) tot_nghiep_luyke,
                     count(distinct case when hs.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT') then hs.pid end) thoi_hoc_luyke,
                     count(distinct case when hs.st  in ('DROPOUT', 'XOATEN') then hs.pid end) thoi_hoc_tu_nguyen_luyke,
                     count(distinct case when hs.st  in ('FORCEDROPOUT') then hs.pid end) buoc_thoi_hoc_luyke,
                     count(distinct case when hs.st  in ('__KHONG_CO_CHUYENTRUONGDI') then hs.pid end) chuyen_truong_di,
                     count(distinct case when hs.nnh = nh.nam then hs.pid end) nhap_hoc_moi_namnay,
                     -- so sanh cung loai: nhap hoc moi cua cac he co nhap hoc ca nam truoc (khong co he nao -> lay tat ca)
                     case when count(distinct s.he_id) > 0 then count(distinct case when hs.nnh = nh.nam and s.he_id is not null then hs.pid end)
                          else count(distinct case when hs.nnh = nh.nam then hs.pid end) end nhap_hoc_moi_ss,
                     count(distinct case when hs.nnh = nh.nam - 1 then hs.pid end) nhap_hoc_moi_namtruoc,
                     count(distinct case when hs.nnh = nh.nam and hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then hs.pid end) nhap_hoc_moi_con_hoc,
                     count(distinct case when hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then hs.lop_id end) so_lop_dang_hoc,
                     -- nganh = ma nganh dao tao (7xxxxxx dai hoc, 8xxxxxx thac si); 'Bo sung kien thuc' (BSKT) khong phai nganh
                     count(distinct case when hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') and (ng.ma like '7%' or ng.ma like '8%') then hs.nganh_id end) so_nganh_dang_hoc,
                     count(distinct case when hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') and ng.ma like '7%' then hs.nganh_id end) so_nganh_dai_hoc,
                     count(distinct case when hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') and ng.ma like '8%' then hs.nganh_id end) so_nganh_thac_si,
                     round(100 * count(distinct case when hs.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then hs.pid end) / nullif(count(distinct hs.pid), 0), 1) ty_le_dang_hoc_pct,
                     max(nh.nam) || '-' || (max(nh.nam) + 1) nam_hoc,
                     (max(nh.nam) - 1) || '-' || max(nh.nam) nam_hoc_truoc,
                     to_char(sysdate, 'dd/mm/yyyy') ngay_so_lieu
                from hs
                cross join nh
                left join he_ss s on s.he_id = hs.he_id
                left join CHUNG_DULIEUDANHMUC ng on ng.id = hs.nganh_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ ag.*,
                   round(100 * (ag.nhap_hoc_moi_ss - ag.nhap_hoc_moi_namtruoc) / nullif(ag.nhap_hoc_moi_namtruoc, 0), 1) nhap_hoc_thay_doi_pct,
                   (select listagg(ten_he || ' ' || to_char(so, 'FM999G999G990', 'NLS_NUMERIC_CHARACTERS='',.'''), ' · ') within group (order by so desc) from nhap_he) nhap_hoc_theo_he,
                   (select listagg(ten_he || ' ' || to_char(so, 'FM999G999G990', 'NLS_NUMERIC_CHARACTERS='',.'''), ' · ') within group (order by so desc) from nhap_he where so_sanh_duoc = 0) nhap_hoc_he_moi
              from ag;
        ELSIF ParamKhoi = 'MATRAN_KHOA_NAMTHU' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nh as (select case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end nam from dual),
            sv as (
              select b.pid, b.kql_id, nh.nam - kd.namnhaphoc + 1 nam_thu,
                     -- so nam da hoc tu 01/08 nam nhap hoc den hom nay tru thoi gian dao tao chuan cua CTDT (CT nhap '35' = 3,5 nam); CT chua khai thoi gian -> NULL, khong tinh vuot
                     months_between(trunc(sysdate), to_date('01/08/' || kd.namnhaphoc, 'dd/mm/yyyy')) / 12
                       - case when t.thoigiandaotao > 10 then t.thoigiandaotao / 10 else t.thoigiandaotao end so_nam_vuot
                from base b
                join DAOTAO_KHOADAOTAO kd on kd.id = b.kd_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = b.ct_id
                cross join nh
               where b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ o.id donvi_id, o.code ma_donvi, o.name ten_donvi, case when o.code = 'PQLDTDBCL' then 'Phòng QLĐT và ĐBCL' else regexp_replace(o.name, '^Khoa ', '') end ten_ngan,
                   count(distinct case when sv.nam_thu <= 1 then sv.pid end) nam_1,
                   count(distinct case when sv.nam_thu = 2 then sv.pid end) nam_2,
                   count(distinct case when sv.nam_thu = 3 then sv.pid end) nam_3,
                   count(distinct case when sv.nam_thu = 4 then sv.pid end) nam_4,
                   count(distinct case when sv.nam_thu >= 5 then sv.pid end) nam_5_tro_len,
                   count(distinct sv.pid) tong_dang_hoc,
                   count(distinct case when sv.so_nam_vuot > 0 then sv.pid end) vuot_thoi_gian_chuan,
                   count(distinct case when sv.so_nam_vuot > 1 then sv.pid end) vuot_tren_1_nam,
                   count(distinct case when sv.so_nam_vuot > 2 then sv.pid end) vuot_tren_2_nam,
                   round(100 * count(distinct case when sv.so_nam_vuot > 0 then sv.pid end) / nullif(count(distinct sv.pid), 0), 1) ty_le_vuot_pct,
                   round(100 * count(distinct case when sv.so_nam_vuot > 1 then sv.pid end) / nullif(count(distinct sv.pid), 0), 1) ty_le_vuot_tren_1_nam_pct
              from sv
              left join CORE_ORG_UNIT o on o.id = sv.kql_id
             group by o.id, o.code, o.name
             order by 10 desc;
        ELSIF ParamKhoi = 'QD_GANDAY' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , nh as (select nvl(to_number(v_namhoc), case when extract(month from sysdate) >= 8 then extract(year from sysdate) else extract(year from sysdate) - 1 end) nam from dual),
            ky as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), to_date('01/08/' || nh.nam, 'dd/mm/yyyy')) tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), to_date('31/07/' || (nh.nam + 1), 'dd/mm/yyyy')) den
                from nh
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
              select q.id quyetdinh_id, trim(q.soquyetdinh) so_quyet_dinh, q.ngayquyetdinh ngay_quyet_dinh,
                     trim(lq.ten) loai_quyet_dinh, count(distinct n.qlsv_nguoihoc_id) so_nguoi_hoc,
                     substr(replace(replace(trim(q.nguyennhan_lydo), chr(13), ' '), chr(10), ' '), 1, 300) ly_do,
                     case when length(trim(q.nguyennhan_lydo)) > 110
                          then substr(replace(replace(trim(q.nguyennhan_lydo), chr(13), ' '), chr(10), ' '), 1, 107) || '…'
                          else replace(replace(trim(q.nguyennhan_lydo), chr(13), ' '), chr(10), ' ') end ly_do_ngan
                from QLSV_QUYETDINH q
                cross join ky
                -- bo QD cong nhan diem tu co so dao tao khac (1-2 SV/QD, khong phai bien dong nguoi hoc)
                join CHUNG_DULIEUDANHMUC lq on lq.id = q.loaiquyetdinh_id and lq.ma not like 'QLSV.QD.CONGNHANDIEM%'
                join QLSV_QUYETDINH_NGUOIHOC n on n.qlsv_quyetdinh_id = q.id
                left join (select distinct pid from base) bp on bp.pid = n.qlsv_nguoihoc_id
               where (v_donvi is null and v_he is null or bp.pid is not null)
                 and to_date(q.ngayquyetdinh,'dd/mm/yyyy') between ky.tu and ky.den
               group by q.id, q.soquyetdinh, q.ngayquyetdinh, lq.ten, q.nguyennhan_lydo, q.ngaytao
               order by to_date(q.ngayquyetdinh,'dd/mm/yyyy') desc, q.ngaytao desc
            ) where rownum <= 20;
        ELSIF ParamKhoi = 'QUYMO_HE' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ h.id he_id, h.mahedaotao ma_he, h.tenhedaotao ten_he,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) dang_hoc,
                   count(distinct case when b.st  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then b.pid end) nghi_tam_thoi,
                   count(distinct case when b.st  in ('GRADUATE') then b.pid end) tot_nghiep,
                   count(distinct case when b.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then b.pid end) thoi_hoc_chuyen_di,
                   count(distinct b.pid) tong_hoso,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.kd_id end) so_khoa_dang_hoc
              from base b
              join DAOTAO_HEDAOTAO h on h.id = b.he_id
             group by h.id, h.mahedaotao, h.tenhedaotao
             order by 4 desc;
        ELSIF ParamKhoi = 'QUYMO_KHOA' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ o.id donvi_id, o.code ma_donvi, o.name ten_donvi, case when o.code = 'PQLDTDBCL' then 'Phòng QLĐT và ĐBCL' else regexp_replace(o.name, '^Khoa ', '') end ten_ngan,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) dang_hoc,
                   round(100 * count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) / nullif(sum(count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end)) over (), 0), 1) ty_trong_pct,
                   count(distinct case when b.st  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then b.pid end) nghi_tam_thoi,
                   count(distinct case when b.st  in ('GRADUATE') then b.pid end) tot_nghiep,
                   count(distinct case when b.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then b.pid end) thoi_hoc_chuyen_di,
                   count(distinct b.pid) tong_hoso,
                   round(100 * count(distinct case when b.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then b.pid end) / nullif(count(distinct b.pid), 0), 1) ty_le_roi_pct,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.lop_id end) so_lop,
                   round(count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) / nullif(count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.lop_id end), 0), 1) si_so_tb_lop
              from base b
              left join CORE_ORG_UNIT o on o.id = b.kql_id
             group by o.id, o.code, o.name
             order by 5 desc;
        ELSIF ParamKhoi = 'QUYMO_KHOAHOC' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kd.id khoa_id, kd.makhoa ma_khoa, kd.tenkhoa ten_khoa, kd.namnhaphoc nam_nhap_hoc, h.mahedaotao ma_he,
                   case when kd.makhoa like 'DHK%' then 'ĐH K' || substr(kd.makhoa, 4)
                        when kd.makhoa like 'ThSK%' then 'ThS K' || substr(kd.makhoa, 5)
                        else kd.makhoa end || ' (' || kd.namnhaphoc || ')' nhan,
                   -- nhan kem ty le (bieu do thanh chong khong hien tipCols trong tooltip): TN = tot nghiep / quy mo khoa, roi = (thoi hoc + buoc thoi hoc + chuyen di) / quy mo khoa
                   case when kd.makhoa like 'DHK%' then 'ĐH K' || substr(kd.makhoa, 4)
                        when kd.makhoa like 'ThSK%' then 'ThS K' || substr(kd.makhoa, 5)
                        else kd.makhoa end || ' (' || kd.namnhaphoc || ')'
                     || case when count(distinct case when b.st  in ('GRADUATE') then b.pid end) > 0
                             then ' · TN ' || to_char(round(100 * count(distinct case when b.st  in ('GRADUATE') then b.pid end) / nullif(count(distinct b.pid), 0))) || '%' end
                     || ' · rời ' || case when 100 * count(distinct case when b.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then b.pid end) / nullif(count(distinct b.pid), 0) between 0.0001 and 0.9999 then '<1'
                                          else to_char(round(100 * count(distinct case when b.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then b.pid end) / nullif(count(distinct b.pid), 0))) end || '%' nhan_ty_le,
                   count(distinct b.pid) quy_mo_khoa,
                   count(distinct case when b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then b.pid end) dang_hoc,
                   count(distinct case when b.st  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then b.pid end) nghi_tam_thoi,
                   count(distinct case when b.st  in ('GRADUATE') then b.pid end) tot_nghiep,
                   count(distinct case when b.st  in ('DROPOUT', 'XOATEN') then b.pid end) thoi_hoc,
                   count(distinct case when b.st  in ('FORCEDROPOUT') then b.pid end) buoc_thoi_hoc,
                   count(distinct case when b.st  in ('__KHONG_CO_CHUYENTRUONGDI') then b.pid end) chuyen_truong_di,
                   round(100 * count(distinct case when b.st  in ('GRADUATE') then b.pid end) / nullif(count(distinct b.pid), 0), 1) ty_le_tot_nghiep_pct,
                   round(100 * count(distinct case when b.st in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI') then b.pid end) / nullif(count(distinct b.pid), 0), 1) ty_le_roi_pct
              from base b
              join DAOTAO_KHOADAOTAO kd on kd.id = b.kd_id
              left join DAOTAO_HEDAOTAO h on h.id = kd.daotao_hedaotao_id
             group by kd.id, kd.makhoa, kd.tenkhoa, kd.namnhaphoc, h.mahedaotao
             order by kd.namnhaphoc desc, case h.mahedaotao when 'DHCQ' then 1 when 'ThSCQ' then 2 else 3 end, kd.makhoa;
        ELSIF ParamKhoi = 'TINHTHANH' THEN
            OPEN rs FOR
            with base as (
              select ct.core_person_id pid, dm.ma st, ct.daotao_hedaotao_id he_id, ct.daotao_khoadaotao_id kd_id,
                     ct.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id kql_id, s.daotao_lopquanly_id lop_id, t.daotao_n_cn_id nganh_id
                from CORE_PERSON_STUDY_CLASS s
                join CORE_PERSON_STUDY ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                join CORE_PERSON_STUDY_TRACK tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
                join DAOTAO_TOCHUCCHUONGTRINH t on t.id = ct.daotao_tochucchuongtrinh_id
                left join CHUNG_DULIEUDANHMUC dm on dm.id = ct.study_status_id
               where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                 and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                 and (v_he is null or ct.daotao_hedaotao_id = v_he)
            )
            , dh as (select /*+ MATERIALIZE */ distinct b.pid from base b where b.st  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')),
            hk as (
              select /*+ MATERIALIZE */ maso, max(case trim(hk_tinh) when 'Hoà Bình' then 'Hòa Bình' when 'Hà Tây' then 'Hà Nội' else trim(hk_tinh) end) tinh
                from (select cast(null as varchar2(50)) maso, cast(null as varchar2(200)) dantoc, cast(null as varchar2(200)) hk_tinh from dual where 1=0) where trim(hk_tinh) is not null group by maso
            ),
            dmt as (
              select /*+ MATERIALIZE */ d.ma, max(case regexp_replace(trim(d.ten), '^(Tỉnh|Thành phố|TP\.?)\s+', '') when 'Hoà Bình' then 'Hòa Bình' when 'Thừa Thiên - Huế' then 'Thừa Thiên Huế'
                                else regexp_replace(trim(d.ten), '^(Tỉnh|Thành phố|TP\.?)\s+', '') end) ten
                from CHUNG_DULIEUDANHMUC d join CHUNG_TENDANHMUC t on t.id = d.chung_tendanhmuc_id
               where t.madanhmuc = 'CHUN.DMTT' and length(d.ma) = 2 group by d.ma
            ),
            pi as (
              select /*+ MATERIALIZE */ person_id, max(substr(identifier_no, 2, 2)) ma_tinh
                from PERSON_IDENTIFIER
               where nvl(is_primary,0) = 1 and nvl(is_active,1) = 1 and length(identifier_no) = 12 and translate(identifier_no, 'x0123456789', 'x') is null
               group by person_id
            ),
            sv as (
              select dh.pid, coalesce(hk.tinh, dmt.ten) tinh, case when hk.tinh is not null then 1 when dmt.ten is not null then 2 else 0 end nguon
                from dh
                join CORE_PERSON p on p.id = dh.pid
                left join hk on hk.maso = p.current_employee_code
                left join pi on pi.person_id = dh.pid
                left join dmt on dmt.ma = pi.ma_tinh
            ),
            g as (select nvl(tinh, 'Chưa có dữ liệu') tinh, count(*) so_sv, sum(case when nguon = 2 then 1 else 0 end) so_sv_theo_cccd,
                         row_number() over (order by case when tinh is null then 1 else 0 end, count(*) desc) rn
                    from sv group by tinh)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when tinh = 'Chưa có dữ liệu' then tinh when rn <= 15 then tinh else 'Tỉnh/thành khác' end tinh_thanh,
                   sum(so_sv) dang_hoc,
                   round(100 * sum(so_sv) / nullif(sum(sum(so_sv)) over (), 0), 1) ty_le_pct,
                   sum(so_sv_theo_cccd) trong_do_theo_cccd,
                   count(*) so_tinh,
                   sum(sum(so_sv_theo_cccd)) over () tong_theo_cccd,
                   min(case when tinh = 'Chưa có dữ liệu' then 999 when rn <= 15 then rn else 99 end) thu_tu
              from g
             group by case when tinh = 'Chưa có dữ liệu' then tinh when rn <= 15 then tinh else 'Tỉnh/thành khác' end
             order by thu_tu;
        ELSE
            ParamErr := 'Khong co khoi NGUOIHOC.' || ParamKhoi;
            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
    BEGIN
        ParamErr := 'Khong co bo loc NGUOIHOC.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_NGUOIHOC;
