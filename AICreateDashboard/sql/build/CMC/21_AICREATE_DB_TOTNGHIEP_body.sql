create or replace package body AICREATE_DB_TOTNGHIEP is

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
        IF ParamKhoi = 'CANHBAO_DULIEU' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.tn_kehoach_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            cn as (
              select /*+ materialize */ c.id cn_id, c.qlsv_nguoihoc_id sv, nvl(c.xeploai_thaydoi_id, c.xeploai_id) xl_id,
                     c.xeploai_thaydoi_id
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
            ),
            vb as (
              select v.* from tn_ketqua_congnhan_vanbang v join cn on cn.cn_id = v.nguondulieu_id
            ),
            qd_moi as (   -- QĐ công nhận TN ra từ khi xét TN trên phần mềm (từ 07/2026)
              select n.qlsv_nguoihoc_id sv, q.soquyetdinh
              from qlsv_quyetdinh q
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              join qlsv_quyetdinh_nguoihoc n on n.qlsv_quyetdinh_id = q.id
              left join daotao_thoigiandaotao tg on tg.id = q.daotao_thoigiandaotao_id
              left join daotao_lopquanly d on d.id = n.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = n.daotao_tochucchuongtrinh_id
              where q.ngaytao >= '20260701'
                -- nam hoc tot nghiep = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 theo ngay ky
                and (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9
                         and nvl(tg.namhoc, extract(year from add_months(AICREATE_DB_CHUNG.TD(q.ngayquyetdinh, 'dd/mm/yyyy'), -8))) = AICREATE_DB_CHUNG.TN(substr(v_namhoc, 1, 4))))
                and (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
            )
            select 1 thu_tu, 'Tiến độ' nhom,
                   'SV đủ điều kiện nhưng chưa chuyển kết quả công nhận' noi_dung,
                   (select count(distinct kq.sv) from kq where not exists (select 1 from cn c where c.sv = kq.sv)) so_luong
            from dual
            union all
            select 2, 'Tiến độ', 'SV trong phạm vi xét nhưng chưa có kết quả xét',
                   (select count(distinct pv.sv) from pv
                     where not exists (select 1 from tn_ketqua r where r.tn_kehoach_id = pv.tn_kehoach_id and r.qlsv_nguoihoc_id = pv.sv)
                       and not exists (select 1 from tn_ketqua_loi l where l.tn_kehoach_id = pv.tn_kehoach_id and l.qlsv_nguoihoc_id = pv.sv))
            from dual
            union all
            select 3, 'Văn bằng', 'SV đã công nhận nhưng hồ sơ văn bằng chưa ghi số quyết định',
                   (select count(distinct cn.sv) from cn where not exists (select 1 from vb where vb.nguondulieu_id = cn.cn_id and vb.soquyetdinh is not null))
            from dual
            union all
            select 4, 'Văn bằng', 'SV có QĐ công nhận TN (từ 07/2026) nhưng hồ sơ văn bằng chưa có số QĐ/số hiệu bằng',
                   (select count(distinct q.sv) from qd_moi q
                     where not exists (select 1 from tn_ketqua_congnhan_vanbang v where v.qlsv_nguoihoc_id = q.sv and v.soquyetdinh is not null and v.sohieubang is not null))
            from dual
            union all
            select 5, 'Quyết định', 'SV trong QĐ công nhận TN (từ 07/2026) không có kết quả xét TN trên phần mềm',
                   (select count(distinct q.sv) from qd_moi q
                     where not exists (select 1 from tn_ketqua_congnhan c
                                       join tn_kehoach k on k.id = c.tn_kehoach_id
                                       join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
                                       where c.qlsv_nguoihoc_id = q.sv))
            from dual
            union all
            select 6, 'Văn bằng', 'Văn bằng có xếp loại bằng chữ khác xếp loại đã duyệt (sau hạ bậc)',
                   (select count(*) from vb join chung_dulieudanhmuc x on x.id = vb.xeploai_id where nvl(vb.qlsv_nguoihoc_xeploai, '#') <> x.ten)
            from dual
            union all
            select 7, 'Văn bằng', 'Số hiệu bằng bị trùng',
                   (select count(*) from (select sohieubang from vb where sohieubang is not null group by sohieubang having count(*) > 1))
            from dual
            union all
            select 8, 'Văn bằng', 'Số vào sổ cấp bằng bị trùng',
                   (select count(*) from (select sovaosocapbang from vb where sovaosocapbang is not null group by sovaosocapbang having count(*) > 1))
            from dual
            union all
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ 9, 'Thông tin', 'SV bị hạ bậc xếp loại tốt nghiệp',
                   (select count(*) from cn where cn.xeploai_thaydoi_id is not null)
            from dual
            order by 1;
        ELSIF ParamKhoi = 'DOT_XET' THEN
            OPEN rs FOR
            with kh as (
              select k.id, k.ten, k.ngaybatdau, k.ngayketthuc, k.ngaytao,
                     t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky || case when t.dothoc > 0 then ',' || t.dothoc end hoc_ky
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv, p.daotao_tochucchuongtrinh_id ct
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.tn_kehoach_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            loi as (
              select /*+ materialize */ distinct l.tn_kehoach_id, l.qlsv_nguoihoc_id sv
              from tn_ketqua_loi l
              join pv on pv.tn_kehoach_id = l.tn_kehoach_id and pv.sv = l.qlsv_nguoihoc_id
            ),
            cn as (
              select c.id cn_id, kq.tn_kehoach_id, kq.sv
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
            ),
            qd as (   -- quyet dinh loai "Cong nhan tot nghiep" (QLSV_QUYETDINH) co ten SV da cong nhan, cung CTDT voi pham vi xet
              select /*+ materialize */ distinct n.qlsv_nguoihoc_id sv, q.soquyetdinh
              from qlsv_quyetdinh_nguoihoc n
              join qlsv_quyetdinh q on q.id = n.qlsv_quyetdinh_id
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              where n.qlsv_nguoihoc_id in (select sv from cn)
                and (n.daotao_tochucchuongtrinh_id is null
                     or exists (select 1 from pv where pv.sv = n.qlsv_nguoihoc_id and nvl(pv.ct, n.daotao_tochucchuongtrinh_id) = n.daotao_tochucchuongtrinh_id))
            ),
            cnqd as (
              select distinct cn.tn_kehoach_id, cn.sv, qd.soquyetdinh
              from cn join qd on qd.sv = cn.sv
            ),
            vb as (   -- ho so van bang da ghi so quyet dinh
              select cn.tn_kehoach_id, v.qlsv_nguoihoc_id sv
              from tn_ketqua_congnhan_vanbang v
              join cn on cn.cn_id = v.nguondulieu_id
              where v.soquyetdinh is not null
            ),
            agg as (
              select kh.id,
                     (select count(distinct sv) from pv where pv.tn_kehoach_id = kh.id) sv_xet,
                     (select count(distinct sv) from kq where kq.tn_kehoach_id = kh.id) sv_dat,
                     (select count(distinct sv) from loi where loi.tn_kehoach_id = kh.id) sv_loi,
                     (select count(distinct sv) from cn where cn.tn_kehoach_id = kh.id) sv_cn,
                     (select count(distinct sv) from cnqd where cnqd.tn_kehoach_id = kh.id) sv_qd,
                     (select count(distinct sv) from vb where vb.tn_kehoach_id = kh.id) sv_vb_qd,
                     (select listagg(soquyetdinh, ', ') within group (order by soquyetdinh)
                        from (select distinct tn_kehoach_id, soquyetdinh from cnqd) x where x.tn_kehoach_id = kh.id) so_qd
              from kh
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kh.hoc_ky,
                   regexp_replace(kh.ten, '^[0-9]{4}_[0-9]{4}_[0-9](,[0-9]+)?_', '') ten_dot_xet,
                   kh.ngaybatdau || case when kh.ngayketthuc is not null then ' – ' || kh.ngayketthuc end thoi_gian,
                   a.sv_xet,
                   a.sv_dat sv_du_dk,
                   a.sv_xet - a.sv_dat sv_chua_du_dk,
                   round(100 * a.sv_dat / nullif(a.sv_xet, 0), 1) ty_le_dat_pct,
                   a.sv_cn sv_da_cong_nhan,
                   a.sv_qd sv_co_qd,
                   a.so_qd so_quyet_dinh,
                   a.sv_qd - least(a.sv_qd, a.sv_vb_qd) sv_vb_chua_ghi_qd,
                   case when a.sv_dat = 0 and a.sv_loi = 0 then 'Chưa có kết quả xét'
                        when a.sv_dat = 0 then 'Không có SV đủ điều kiện'
                        when a.sv_cn < a.sv_dat then 'Chờ công nhận kết quả'
                        when a.sv_qd < a.sv_cn then 'Chờ quyết định công nhận'
                        when a.sv_vb_qd < a.sv_qd then 'Đã có QĐ, văn bằng chưa ghi số QĐ'
                        else 'Đã có quyết định' end trang_thai
            from kh
            join agg a on a.id = kh.id
            where a.sv_xet > 0
            order by kh.ngaytao desc;
        ELSIF ParamKhoi = 'KETQUA_KHOAHOC' THEN
            OPEN rs FOR
            with qd0 as (   -- QD cong nhan TN som nhat co tren he thong (30/12/2022): khoa nao den han TN truoc moc nay thi thieu SV da TN o he thong cu
              select min(to_date(q.ngayquyetdinh, 'dd/mm/yyyy')) ngay
              from qlsv_quyetdinh q
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
            ),
            st as (
              select s.core_person_id, s.daotao_khoadaotao_id, tt.ma tt_ma
              from core_person_study s
              join chung_dulieudanhmuc tt on tt.id = s.study_status_id
              join daotao_khoadaotao f on f.id = s.daotao_khoadaotao_id
              left join daotao_tochucchuongtrinh e on e.id = s.daotao_tochucchuongtrinh_id
              where s.is_current = 1 and s.is_active = 1
                and (v_donvi is null or nvl(e.daotao_khoaquanly_id, s.daotao_khoaquanly_id) = v_donvi)   -- khoa quan ly CTDT
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            g as (
              select st.daotao_khoadaotao_id,
                     count(distinct st.core_person_id) tong_sv,
                     count(distinct case when tt_ma  in ('GRADUATE') then core_person_id end) da_tot_nghiep,
                     count(distinct case when tt_ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then core_person_id end) dang_hoc,
                     count(distinct case when tt_ma  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then core_person_id end) nghi_tam_thoi,
                     count(distinct case when tt_ma in ('DROPOUT', 'XOATEN', 'FORCEDROPOUT', '__KHONG_CO_CHUYENTRUONGDI') then core_person_id end) thoi_hoc_chuyen_di
              from st
              group by st.daotao_khoadaotao_id
              having count(distinct case when tt_ma  in ('GRADUATE') then core_person_id end) > 0
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ f.tenkhoa khoa_hoc,
                   f.namnhaphoc nam_nhap_hoc,
                   g.tong_sv,
                   g.da_tot_nghiep,
                   g.dang_hoc dang_hoc_chua_tot_nghiep,
                   g.nghi_tam_thoi,
                   g.thoi_hoc_chuyen_di,
                   round(100 * g.da_tot_nghiep / nullif(g.tong_sv, 0), 1) ty_le_tot_nghiep_pct,
                   round(100 * g.da_tot_nghiep / nullif(g.tong_sv - g.thoi_hoc_chuyen_di, 0), 1) ty_le_tn_tren_sv_theo_hoc_pct
            from g
            join daotao_khoadaotao f on f.id = g.daotao_khoadaotao_id
            where regexp_like(f.namnhaphoc, '^[0-9]{4}$')
              and add_months(to_date('01/09/' || f.namnhaphoc, 'dd/mm/yyyy'),
                             12 * nvl((select min(e.thoigiandaotao) from daotao_tochucchuongtrinh e where e.daotao_khoadaotao_id = f.id and e.thoigiandaotao > 0), 4))
                  >= (select ngay from qd0)
            order by f.namnhaphoc, f.tenkhoa;
        ELSIF ParamKhoi = 'KPI_QUYETDINH' THEN
            OPEN rs FOR
            with qd as (   -- nam hoc tot nghiep = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 theo ngay ky
              select q.id, q.soquyetdinh, AICREATE_DB_CHUNG.TD(q.ngayquyetdinh, 'dd/mm/yyyy') ngay, q.ngaytao,
                     nvl(tg.namhoc, extract(year from add_months(to_date(q.ngayquyetdinh, 'dd/mm/yyyy'), -8))) nam_tn
              from qlsv_quyetdinh q
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              left join daotao_thoigiandaotao tg on tg.id = q.daotao_thoigiandaotao_id
            ),
            sv as (
              select /*+ materialize */ qd.id qd_id, qd.soquyetdinh, qd.ngay, qd.ngaytao, n.qlsv_nguoihoc_id sv,
                     case when v_namhoc is null then 1
                          when regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9
                               and qd.nam_tn = to_number(substr(v_namhoc, 1, 4)) then 1
                          else 0 end trong_nam
              from qd
              join qlsv_quyetdinh_nguoihoc n on n.qlsv_quyetdinh_id = qd.id
              left join daotao_lopquanly d on d.id = n.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = n.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            moc as (   -- nam hoc day du dau tien co QD tren he thong (QD som nhat 30/12/2022 nam giua nam hoc 2022_2023 -> tu 2023_2024)
              select case when min(ngay) < to_date('01/11/' || extract(year from add_months(min(ngay), -8)), 'dd/mm/yyyy')
                          then extract(year from add_months(min(ngay), -8))
                          else extract(year from add_months(min(ngay), -8)) + 1 end nam_dau
              from qd
            ),
            xet as (   -- SV co ket qua cong nhan cua dot "Xet tot nghiep tong the" tren phan mem
              select /*+ materialize */ distinct c.qlsv_nguoihoc_id sv
              from tn_ketqua_congnhan c
              join tn_kehoach k on k.id = c.tn_kehoach_id
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
            ),
            vb as (
              select distinct v.soquyetdinh, v.qlsv_nguoihoc_id
              from tn_ketqua_congnhan_vanbang v
              where v.soquyetdinh is not null and v.sohieubang is not null and v.sovaosocapbang is not null
            ),
            x as (
              select sv.*, case when vb.qlsv_nguoihoc_id is not null then 1 else 0 end co_so_hieu,
                     case when xet.sv is not null then 1 else 0 end co_xet
              from sv
              left join vb on vb.soquyetdinh = sv.soquyetdinh and vb.qlsv_nguoihoc_id = sv.sv
              left join xet on xet.sv = sv.sv
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9
                             and to_number(substr(v_namhoc, 1, 4)) = extract(year from add_months(sysdate, -8)) then 1 else 0 end nam_dang_dien_ra,
                   case when regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9
                             and to_number(substr(v_namhoc, 1, 4)) < max(m.nam_dau) then 1 else 0 end nam_thieu_du_lieu,
                   count(distinct case when trong_nam = 1 then sv end) sv_tn_nam,
                   count(distinct case when trong_nam = 1 then qd_id end) so_qd_nam,
                   count(distinct case when trong_nam = 1 and ngaytao >= '20260701' then sv end) sv_tn_nam_qd_moi,
                   count(distinct case when trong_nam = 1 and ngaytao >= '20260701' and co_xet = 1 then sv end) sv_tn_nam_phan_mem,
                   count(distinct case when trong_nam = 1 and ngaytao >= '20260701' and co_xet = 0 then sv end) sv_qd_moi_khong_xet,
                   count(distinct case when trong_nam = 1 and ngaytao <  '20260701' then sv end) sv_tn_nam_chuyen_doi,
                   count(distinct case when trong_nam = 1 and co_so_hieu = 1 then sv end) sv_da_cap_so_hieu,
                   count(distinct case when trong_nam = 1 and ngaytao >= '20260701' and co_so_hieu = 0 then sv end) sv_qd_moi_chua_so_hieu,
                   to_char(max(case when trong_nam = 1 then ngay end), 'dd/mm/yyyy') ngay_qd_gan_nhat,
                   count(distinct sv) tong_sv_tn,
                   count(distinct qd_id) tong_qd,
                   to_char(min(ngay), 'dd/mm/yyyy') ngay_qd_dau_tien
            from x cross join moc m;
        ELSIF ParamKhoi = 'KPI_TONGQUAN' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pvr as (   -- dong pham vi xet (kem han TN theo CTDT: 01/09 nam nhap hoc + thoi gian dao tao)
              select /*+ materialize */ p.tn_kehoach_id, p.qlsv_nguoihoc_id sv, p.daotao_tochucchuongtrinh_id ct,
                     case when e.thoigiandaotao > 0 and regexp_like(f.namnhaphoc, '^[0-9]{4}$')
                          then add_months(to_date('01/09/' || f.namnhaphoc, 'dd/mm/yyyy'), round(e.thoigiandaotao * 12)) end han_tn
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            pv as (
              select /*+ materialize */ distinct tn_kehoach_id, sv from pvr
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            cn as (
              select /*+ materialize */ c.id cn_id, c.qlsv_nguoihoc_id sv, kq.kq_id, xl.ma xl_ma
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
              left join chung_dulieudanhmuc xl on xl.id = nvl(c.xeploai_thaydoi_id, c.xeploai_id)
            ),
            qd as (   -- SV du DK co ten trong quyet dinh loai "Cong nhan tot nghiep" (QLSV_QUYETDINH), cung CTDT voi pham vi xet
              select /*+ materialize */ distinct n.qlsv_nguoihoc_id sv
              from qlsv_quyetdinh_nguoihoc n
              join qlsv_quyetdinh q on q.id = n.qlsv_quyetdinh_id
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              where n.qlsv_nguoihoc_id in (select sv from kq)
                and (n.daotao_tochucchuongtrinh_id is null
                     or exists (select 1 from pvr where pvr.sv = n.qlsv_nguoihoc_id and nvl(pvr.ct, n.daotao_tochucchuongtrinh_id) = n.daotao_tochucchuongtrinh_id))
            ),
            vb as (
              select distinct v.qlsv_nguoihoc_id sv
              from tn_ketqua_congnhan_vanbang v
              join cn on cn.cn_id = v.nguondulieu_id
              where v.soquyetdinh is not null
            ),
            gpa as (
              select ct.tn_ketqua_id, max(to_number(ct.giatritukhoa)) g
              from tn_ketqua_chitiet ct
              join cn on cn.kq_id = ct.tn_ketqua_id
              where ct.tukhoa = '#DIEMTRUNGBINHCHUNGTOANKHOAHE4#'
              group by ct.tn_ketqua_id
            ),
            chua as (   -- SV duoc xet nhung chua dat dot nao, kem han TN som nhat theo CTDT
              select /*+ materialize */ sv, min(han_tn) han_tn
              from pvr
              where sv not in (select sv from kq)
              group by sv
            ),
            loi as (   -- lan xet khong dat gan nhat cua SV chua dat
              select /*+ materialize */ sv, tpl, val from (
                select l.qlsv_nguoihoc_id sv,
                       regexp_replace(l.xaudieukien, '\s+', ' ') tpl,
                       regexp_replace(l.xaudieukien_ketqua, '\s+', ' ') val,
                       row_number() over (partition by l.qlsv_nguoihoc_id order by l.ngaytao desc, l.id desc) rn
                from tn_ketqua_loi l
                join pv on pv.tn_kehoach_id = l.tn_kehoach_id and pv.sv = l.qlsv_nguoihoc_id
                where l.qlsv_nguoihoc_id in (select sv from chua)
              ) where rn = 1
            ),
            n as (select level n from dual connect by level <= 12),
            tp as (   -- vi tri + nguong dieu kien hoan thanh CTDT trong bieu thuc dieu kien
              select /*+ materialize */ t.tpl, n.n,
                regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 2) op,
                AICREATE_DB_CHUNG.TN(regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 3)) nguong
              from (select distinct tpl from loi) t join n on n.n <= regexp_count(t.tpl, '#[A-Z0-9_]+#')
              where upper(regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 1)) = 'HOANTHANHCHUONGTRINH'
            ),
            ctdt as (
              select loi.sv, tp.op, tp.nguong,
                AICREATE_DB_CHUNG.TN(regexp_substr(loi.val, '(-?[0-9]*\.?[0-9]+)\s*(>=|<=|<>|=|>|<)', 1, tp.n, null, 1)) gia_tri
              from loi join tp on tp.tpl = loi.tpl
            ),
            s as (
              select (select count(distinct tn_kehoach_id) from pv) so_dot_xet,
                     (select count(*) from pv) luot_xet,
                     (select count(distinct sv) from pv) sv_duoc_xet,
                     (select count(distinct sv) from kq) sv_du_dk,
                     (select count(distinct sv) from cn) sv_cong_nhan,
                     (select count(distinct kq.sv) from kq where kq.sv in (select sv from qd)) sv_co_qd,
                     (select count(distinct cn.sv) from cn where cn.sv in (select sv from qd) and cn.sv not in (select sv from vb)) sv_qd_vb_chua_ghi,
                     (select count(distinct sv) from cn where xl_ma in ('LXS', 'LG')) sv_gioi_xs,
                     (select round(avg(g), 2) from gpa) gpa_tb,
                     (select count(*) from chua where han_tn > sysdate) sv_chua_den_han,
                     (select count(distinct sv) from ctdt
                       where (op = '=' and gia_tri <> nguong) or (op = '>=' and gia_tri < nguong) or (op = '<=' and gia_tri > nguong)
                          or (op = '>' and gia_tri <= nguong) or (op = '<' and gia_tri >= nguong) or (op = '<>' and gia_tri = nguong)) sv_chua_xong_ctdt
              from dual
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when v_namhoc is null then 'Tất cả các năm'
                        when regexp_like(v_namhoc, '^[0-9]{4}') then substr(v_namhoc, 1, 4) || '-' || (AICREATE_DB_CHUNG.TN(substr(v_namhoc, 1, 4)) + 1)
                        else (select max(h.namhoc || '-' || (h.namhoc + 1)) from daotao_thoigiandaotao h where h.id = v_namhoc) end nam_hoc,
                   case when regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9
                             and to_number(substr(v_namhoc, 1, 4)) = extract(year from add_months(sysdate, -8)) then 1 else 0 end nam_dang_dien_ra,
                   so_dot_xet,
                   luot_xet,
                   sv_duoc_xet,
                   sv_du_dk,
                   sv_duoc_xet - sv_du_dk sv_chua_du_dk,
                   round(100 * sv_du_dk / nullif(sv_duoc_xet, 0), 1) ty_le_du_dk_pct,
                   sv_chua_den_han,
                   sv_chua_xong_ctdt,
                   sv_cong_nhan,
                   sv_du_dk - sv_cong_nhan sv_cho_cong_nhan,
                   sv_co_qd,
                   sv_du_dk - sv_co_qd sv_cho_qd,
                   sv_qd_vb_chua_ghi,
                   sv_gioi_xs,
                   round(100 * sv_gioi_xs / nullif(sv_cong_nhan, 0), 1) ty_le_gioi_xs_pct,
                   gpa_tb gpa_tb_he4
            from s;
        ELSIF ParamKhoi = 'LOAIXET_DIEUKIEN' THEN
            OPEN rs FOR
            with kh as (
              select k.id, k.phanloai_id
              from tn_kehoach k
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct kh.phanloai_id, p.tn_kehoach_id, p.qlsv_nguoihoc_id sv
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ pv.phanloai_id, r.id kq_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            loi as (
              select /*+ materialize */ distinct pv.phanloai_id, l.qlsv_nguoihoc_id sv
              from tn_ketqua_loi l
              join pv on pv.tn_kehoach_id = l.tn_kehoach_id and pv.sv = l.qlsv_nguoihoc_id
            ),
            cn as (
              select kq.phanloai_id, c.qlsv_nguoihoc_id sv
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
            ),
            a as (select phanloai_id, count(distinct tn_kehoach_id) so_dot, count(distinct sv) sv_xet from pv group by phanloai_id),
            b as (select phanloai_id, count(distinct sv) sv_dat from kq group by phanloai_id),
            c as (select phanloai_id, count(distinct sv) sv_cn from cn group by phanloai_id),
            l2 as (select phanloai_id, count(distinct sv) sv_loi from loi
                   where not exists (select 1 from kq where kq.phanloai_id = loi.phanloai_id and kq.sv = loi.sv)
                   group by phanloai_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ pl.ma ma_loai_xet,
                   trim(pl.ten) loai_xet,
                   a.so_dot,
                   a.sv_xet,
                   nvl(b.sv_dat, 0) sv_du_dk,
                   nvl(l2.sv_loi, 0) sv_khong_du_dk,
                   a.sv_xet - nvl(b.sv_dat, 0) - nvl(l2.sv_loi, 0) sv_chua_co_ket_qua,
                   round(100 * nvl(b.sv_dat, 0) / nullif(nvl(b.sv_dat, 0) + nvl(l2.sv_loi, 0), 0), 1) ty_le_dat_tren_da_xet_pct,
                   nvl(c.sv_cn, 0) sv_da_cong_nhan
            from a
            join chung_dulieudanhmuc pl on pl.id = a.phanloai_id
            left join b on b.phanloai_id = a.phanloai_id
            left join c on c.phanloai_id = a.phanloai_id
            left join l2 on l2.phanloai_id = a.phanloai_id
            order by decode(pl.ma, 'XETTOTNGHIEP', 1, 'XETLAMDOAN_KHOALUAN_TN', 2, 'XETTHUCTAPTOTNGHIEP', 3,
                            'XETHOCPHAN_TUCHON_TN', 4, 'XETHOCPHAN_TUCHON_TN_DK', 5, 'XET_CC_NGOAINGU', 6,
                            'XET_CC_TINHOC', 7, 'XET_CC_GDTC', 8, 'XET_CC_QPAN', 9, 99);
        ELSIF ParamKhoi = 'LYDO_CHUADAT' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            loi as (
              select /*+ materialize */ sv, tpl, val from (
                select l.qlsv_nguoihoc_id sv,
                       regexp_replace(l.xaudieukien, '\s+', ' ') tpl,
                       regexp_replace(l.xaudieukien_ketqua, '\s+', ' ') val,
                       row_number() over (partition by l.qlsv_nguoihoc_id order by l.ngaytao desc, l.id desc) rn
                from tn_ketqua_loi l
                join pv on pv.tn_kehoach_id = l.tn_kehoach_id and pv.sv = l.qlsv_nguoihoc_id
                where not exists (select 1 from kq where kq.sv = l.qlsv_nguoihoc_id)
              ) where rn = 1
            ),
            n as (select level n from dual connect by level <= 12),
            tp as (
              select /*+ materialize */ t.tpl, n.n,
                regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 1) tukhoa,
                regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 2) op,
                to_number(regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 3)) nguong
              from (select distinct tpl from loi) t join n on n.n <= regexp_count(t.tpl, '#[A-Z0-9_]+#')
            ),
            x as (
              select /*+ materialize */ loi.sv, tp.tukhoa, tp.op, tp.nguong,
                AICREATE_DB_CHUNG.TN(regexp_substr(loi.val, '(-?[0-9]*\.?[0-9]+)\s*(>=|<=|<>|=|>|<)', 1, tp.n, null, 1)) gia_tri
              from loi join tp on tp.tpl = loi.tpl
            ),
            fail as (
              select sv, tukhoa, nguong from x
              where (op = '=' and gia_tri <> nguong) or (op = '>=' and gia_tri < nguong) or (op = '<=' and gia_tri > nguong)
                 or (op = '>' and gia_tri <= nguong) or (op = '<' and gia_tri >= nguong) or (op = '<>' and gia_tri = nguong)
            ),
            tong as (select count(*) n from loi)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ f.tukhoa ma_tieu_chi,
                   case f.tukhoa
                     when 'HOANTHANHCHUONGTRINH' then 'Chưa hoàn thành chương trình đào tạo'
                     when 'DIEMTRUNGBINHCHUNGTOANKHOAHE4' then 'Điểm TB tích lũy toàn khóa dưới ' || replace(to_char(max(f.nguong), 'FM0.0'), '.', ',')
                     when 'HOANTHANHCHUNGCHI_NGOAINGU' then 'Chưa có chứng chỉ ngoại ngữ'
                     when 'HOANTHANHCHUNGCHI_GDTC' then 'Chưa hoàn thành Giáo dục thể chất'
                     when 'HOANTHANHCHUNGCHI_QPAN' then 'Chưa hoàn thành Giáo dục quốc phòng - an ninh'
                     when 'HOANTHANHCHUNGCHI_TINHOC' then 'Chưa có chứng chỉ tin học'
                     else nvl((select max(t.tentukhoa) from tn_xetduyet_tukhoa t where t.tukhoa = '#' || f.tukhoa || '#'), f.tukhoa)
                   end tieu_chi_chua_dat,
                   count(distinct f.sv) so_sv,
                   round(100 * count(distinct f.sv) / nullif(max(tong.n), 0), 1) pct_tren_sv_chua_dat,
                   max(tong.n) tong_sv_chua_dat
            from fail f cross join tong
            group by f.tukhoa
            order by so_sv desc;
        ELSIF ParamKhoi = 'PHEU_QUYTRINH' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv, p.daotao_tochucchuongtrinh_id ct
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            cn as (
              select /*+ materialize */ c.id cn_id, c.qlsv_nguoihoc_id sv
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
            ),
            xn as (
              select cn.sv
              from cn
              where (select max(d.ma) keep (dense_rank last order by AICREATE_DB_CHUNG.TN(x.ngaytao_yyyymmddhh24missff3))
                     from tn_xacnhanketqua x join chung_dulieudanhmuc d on d.id = x.tinhtrang_id
                     where x.sanpham_id = cn.cn_id) = 'DAOTAO.DONGY'
            ),
            qd as (   -- SV da cong nhan co ten trong quyet dinh loai "Cong nhan tot nghiep" (QLSV_QUYETDINH), cung CTDT voi pham vi xet
              select /*+ materialize */ distinct n.qlsv_nguoihoc_id sv
              from qlsv_quyetdinh_nguoihoc n
              join qlsv_quyetdinh q on q.id = n.qlsv_quyetdinh_id
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              where n.qlsv_nguoihoc_id in (select sv from cn)
                and (n.daotao_tochucchuongtrinh_id is null
                     or exists (select 1 from pv where pv.sv = n.qlsv_nguoihoc_id and nvl(pv.ct, n.daotao_tochucchuongtrinh_id) = n.daotao_tochucchuongtrinh_id))
            ),
            vb as (
              select v.qlsv_nguoihoc_id sv, v.soquyetdinh, v.sohieubang, v.sovaosocapbang
              from tn_ketqua_congnhan_vanbang v
              join cn on cn.cn_id = v.nguondulieu_id
            )
            select 1 thu_tu, 'SV được đưa vào xét tốt nghiệp' buoc, count(distinct sv) so_sv from pv
            union all select 2, 'Đủ điều kiện tốt nghiệp', count(distinct sv) from kq
            union all select 3, 'Đã chuyển kết quả công nhận', count(distinct sv) from cn
            union all select 4, 'Phòng Đào tạo xác nhận đồng ý', count(distinct sv) from xn
            union all select 5, 'Có quyết định công nhận tốt nghiệp', count(distinct sv) from cn where sv in (select sv from qd)
            union all select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ 6, 'Đã cấp số hiệu bằng và số vào sổ', count(distinct case when sohieubang is not null and sovaosocapbang is not null then sv end) from vb where sv in (select sv from qd)
            order by 1;
        ELSIF ParamKhoi = 'QUAHAN_CHUATN' THEN
            OPEN rs FOR
            with st as (
              select /*+ materialize */ s.core_person_id sv, s.daotao_tochucchuongtrinh_id ct,
                     nvl(e.daotao_khoaquanly_id, s.daotao_khoaquanly_id) khoa_id,
                     months_between(sysdate, add_months(to_date('01/09/' || f.namnhaphoc, 'dd/mm/yyyy'), e.thoigiandaotao * 12)) thang_qua_han
              from core_person_study s
              join chung_dulieudanhmuc tt on tt.id = s.study_status_id and tt.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
              join daotao_tochucchuongtrinh e on e.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where s.is_current = 1 and s.is_active = 1
                and e.thoigiandaotao > 0 and regexp_like(f.namnhaphoc, '^[0-9]{4}$')
                and add_months(AICREATE_DB_CHUNG.TD('01/09/' || f.namnhaphoc, 'dd/mm/yyyy'), e.thoigiandaotao * 12) <= sysdate
                and (v_donvi is null or nvl(e.daotao_khoaquanly_id, s.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kh as (
              select k.id from tn_kehoach k join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
            ),
            pv as (   -- da duoc dua vao xet: con trong pham vi, hoac co ket qua khong dat (ke ca da bi go khoi pham vi sau khi xet)
              select /*+ materialize */ distinct sv from (
                select p.qlsv_nguoihoc_id sv from tn_kehoach_phamvi p join kh on kh.id = p.tn_kehoach_id
                union all
                select l.qlsv_nguoihoc_id from tn_ketqua_loi l join kh on kh.id = l.tn_kehoach_id
              ) where sv in (select sv from st)
            ),
            dat as (
              select /*+ materialize */ distinct r.qlsv_nguoihoc_id sv from tn_ketqua r join kh on kh.id = r.tn_kehoach_id
              where r.qlsv_nguoihoc_id in (select sv from st)
            ),
            x as (
              select st.khoa_id, st.sv, st.thang_qua_han,
                     case when dat.sv is not null then 'DAT' when pv.sv is not null then 'TRUOT' else 'CHUAXET' end tt
              from st left join pv on pv.sv = st.sv left join dat on dat.sv = st.sv
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when grouping(x.khoa_id) = 1 then case when v_donvi is null then 'Toàn trường' else 'Tổng cộng' end
                        else nvl((select ten from daotao_cocautochuc where id = x.khoa_id), 'Chưa xác định khoa') end khoa,
                   count(distinct sv) so_sv_qua_han,
                   count(distinct case when tt = 'CHUAXET' then sv end) chua_tung_xet_tn,
                   count(distinct case when tt = 'TRUOT' then sv end) da_xet_chua_dat,
                   count(distinct case when tt = 'DAT' then sv end) du_dk_chua_tot_nghiep,
                   count(distinct case when thang_qua_han >= 12 then sv end) qua_han_tren_1_nam
            from x
            group by rollup(x.khoa_id)
            order by grouping(x.khoa_id), so_sv_qua_han desc;
        ELSIF ParamKhoi = 'QUYETDINH' THEN
            OPEN rs FOR
            with qd as (
              select q.id, q.soquyetdinh, q.ngayquyetdinh, to_date(q.ngayquyetdinh, 'dd/mm/yyyy') ngay, q.ngaytao
              from qlsv_quyetdinh q
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              left join daotao_thoigiandaotao tg on tg.id = q.daotao_thoigiandaotao_id
              where (v_tungay is null or to_date(q.ngayquyetdinh, 'dd/mm/yyyy') >= to_date(v_tungay, 'dd/mm/yyyy'))
                and (v_denngay is null or to_date(q.ngayquyetdinh, 'dd/mm/yyyy') <= to_date(v_denngay, 'dd/mm/yyyy'))
                -- nam hoc tot nghiep = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 theo ngay ky
                and (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9
                         and nvl(tg.namhoc, extract(year from add_months(to_date(q.ngayquyetdinh, 'dd/mm/yyyy'), -8))) = to_number(substr(v_namhoc, 1, 4))))
            ),
            sv as (
              select qd.id qd_id, n.qlsv_nguoihoc_id, nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) khoa_id
              from qd
              join qlsv_quyetdinh_nguoihoc n on n.qlsv_quyetdinh_id = qd.id
              left join daotao_lopquanly d on d.id = n.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = n.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            vb as (
              select v.soquyetdinh, v.qlsv_nguoihoc_id, v.sohieubang
              from tn_ketqua_congnhan_vanbang v
              where v.soquyetdinh is not null
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ qd.soquyetdinh so_quyet_dinh,
                   qd.ngayquyetdinh ngay_quyet_dinh,
                   count(distinct sv.qlsv_nguoihoc_id) so_sv,
                   count(distinct sv.khoa_id) so_khoa,
                   count(distinct vb.qlsv_nguoihoc_id) so_sv_co_so_hieu_bang,
                   min(vb.sohieubang) so_hieu_tu,
                   max(vb.sohieubang) so_hieu_den,
                   case when qd.ngaytao < '20260701' then 'Chuyển đổi từ dữ liệu cũ' else 'Xét tốt nghiệp trên phần mềm' end nguon_du_lieu
            from qd
            join sv on sv.qd_id = qd.id
            left join vb on vb.soquyetdinh = qd.soquyetdinh and vb.qlsv_nguoihoc_id = sv.qlsv_nguoihoc_id
            group by qd.id, qd.soquyetdinh, qd.ngayquyetdinh, qd.ngay, qd.ngaytao
            order by qd.ngay desc, qd.soquyetdinh desc;
        ELSIF ParamKhoi = 'THEO_KHOA' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv,
                     nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) khoa_id
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv, pv.khoa_id
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            cn as (
              select /*+ materialize */ c.qlsv_nguoihoc_id sv, kq.khoa_id, kq.kq_id, xl.ma xl_ma
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
              left join chung_dulieudanhmuc xl on xl.id = nvl(c.xeploai_thaydoi_id, c.xeploai_id)
            ),
            gpa as (
              select ct.tn_ketqua_id, max(to_number(ct.giatritukhoa)) g
              from tn_ketqua_chitiet ct
              join cn on cn.kq_id = ct.tn_ketqua_id
              where ct.tukhoa = '#DIEMTRUNGBINHCHUNGTOANKHOAHE4#'
              group by ct.tn_ketqua_id
            ),
            a as (
              select khoa_id, count(distinct sv) sv_xet from pv group by khoa_id
            ),
            b as (
              select khoa_id, count(distinct sv) sv_dat from kq group by khoa_id
            ),
            c2 as (
              select cn.khoa_id, count(distinct cn.sv) sv_cn,
                     count(distinct case when cn.xl_ma in ('LXS', 'LG') then cn.sv end) sv_gioi_xs,
                     round(avg(gpa.g), 2) gpa_tb
              from cn left join gpa on gpa.tn_ketqua_id = cn.kq_id
              group by cn.khoa_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ a.khoa_id,
                   (select ten from daotao_cocautochuc where id = a.khoa_id) khoa,
                   a.sv_xet,
                   nvl(b.sv_dat, 0) sv_du_dk,
                   a.sv_xet - nvl(b.sv_dat, 0) sv_chua_du_dk,
                   round(100 * nvl(b.sv_dat, 0) / nullif(a.sv_xet, 0), 1) ty_le_dat_pct,
                   nvl(c2.sv_cn, 0) sv_da_cong_nhan,
                   nvl(c2.sv_gioi_xs, 0) sv_gioi_xuat_sac,
                   round(100 * nvl(c2.sv_gioi_xs, 0) / nullif(c2.sv_cn, 0), 1) ty_le_gioi_xs_pct,
                   c2.gpa_tb gpa_tb_he4
            from a
            left join b on b.khoa_id = a.khoa_id
            left join c2 on c2.khoa_id = a.khoa_id
            order by a.sv_xet desc;
        ELSIF ParamKhoi = 'THEO_NGANH' THEN
            OPEN rs FOR select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv,
                     trim(e.tenchuongtrinh) ct_ten
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv, pv.ct_ten
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            cn as (
              select /*+ materialize */ c.qlsv_nguoihoc_id sv, kq.ct_ten, kq.kq_id, xl.ma xl_ma
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
              left join chung_dulieudanhmuc xl on xl.id = nvl(c.xeploai_thaydoi_id, c.xeploai_id)
            ),
            gpa as (
              select ct.tn_ketqua_id, max(AICREATE_DB_CHUNG.TN(ct.giatritukhoa)) g
              from tn_ketqua_chitiet ct
              join cn on cn.kq_id = ct.tn_ketqua_id
              where ct.tukhoa = '#DIEMTRUNGBINHCHUNGTOANKHOAHE4#'
              group by ct.tn_ketqua_id
            ),
            a as (
              select ct_ten, count(distinct sv) sv_xet from pv group by ct_ten
            ),
            b as (
              select ct_ten, count(distinct sv) sv_dat from kq group by ct_ten
            ),
            c2 as (
              select cn.ct_ten, count(distinct cn.sv) sv_cn,
                     count(distinct case when cn.xl_ma in ('LXS', 'LG') then cn.sv end) sv_gioi_xs,
                     round(avg(gpa.g), 2) gpa_tb
              from cn left join gpa on gpa.tn_ketqua_id = cn.kq_id
              group by cn.ct_ten
            )
            select a.ct_ten chuong_trinh,
                   a.sv_xet,
                   nvl(b.sv_dat, 0) sv_du_dk,
                   a.sv_xet - nvl(b.sv_dat, 0) sv_chua_du_dk,
                   round(100 * nvl(b.sv_dat, 0) / nullif(a.sv_xet, 0), 1) ty_le_dat_pct,
                   nvl(c2.sv_cn, 0) sv_da_cong_nhan,
                   nvl(c2.sv_gioi_xs, 0) sv_gioi_xuat_sac,
                   round(100 * nvl(c2.sv_gioi_xs, 0) / nullif(c2.sv_cn, 0), 1) ty_le_gioi_xs_pct,
                   c2.gpa_tb gpa_tb_he4
            from a
            left join b on b.ct_ten = a.ct_ten
            left join c2 on c2.ct_ten = a.ct_ten
            order by a.sv_xet desc
            ) where rownum <= 20;
        ELSIF ParamKhoi = 'TONDONG_KHOA' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv,
                     nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) khoa_id
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            loi as (
              select /*+ materialize */ sv, khoa_id, tpl, val from (
                select l.qlsv_nguoihoc_id sv, pv.khoa_id,
                       regexp_replace(l.xaudieukien, '\s+', ' ') tpl,
                       regexp_replace(l.xaudieukien_ketqua, '\s+', ' ') val,
                       row_number() over (partition by l.qlsv_nguoihoc_id order by l.ngaytao desc, l.id desc) rn
                from tn_ketqua_loi l
                join pv on pv.tn_kehoach_id = l.tn_kehoach_id and pv.sv = l.qlsv_nguoihoc_id
                where not exists (select 1 from kq where kq.sv = l.qlsv_nguoihoc_id)
                  and not exists (select 1 from tn_ketqua r2 where r2.phanloai_id = l.phanloai_id and r2.qlsv_nguoihoc_id = l.qlsv_nguoihoc_id)
                  and exists (select 1 from core_person_study s join chung_dulieudanhmuc st on st.id = s.study_status_id and st.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
                              where s.core_person_id = l.qlsv_nguoihoc_id and s.daotao_tochucchuongtrinh_id = l.daotao_tochucchuongtrinh_id
                                and s.is_current = 1 and s.is_active = 1)
              ) where rn = 1
            ),
            n as (select level n from dual connect by level <= 12),
            tp as (
              select /*+ materialize */ t.tpl, n.n,
                regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 1) tukhoa,
                regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 2) op,
                AICREATE_DB_CHUNG.TN(regexp_substr(t.tpl, '#([A-Z0-9_]+)#\s*(>=|<=|<>|=|>|<)\s*(-?[0-9]*\.?[0-9]+)', 1, n.n, 'i', 3)) nguong
              from (select distinct tpl from loi) t join n on n.n <= regexp_count(t.tpl, '#[A-Z0-9_]+#')
            ),
            x as (
              select /*+ materialize */ loi.sv, loi.khoa_id, tp.tukhoa, tp.op, tp.nguong,
                AICREATE_DB_CHUNG.TN(regexp_substr(loi.val, '(-?[0-9]*\.?[0-9]+)\s*(>=|<=|<>|=|>|<)', 1, tp.n, null, 1)) gia_tri
              from loi join tp on tp.tpl = loi.tpl
            ),
            fail as (
              select sv, khoa_id, tukhoa, nguong from x
              where (op = '=' and gia_tri <> nguong) or (op = '>=' and gia_tri < nguong) or (op = '<=' and gia_tri > nguong)
                 or (op = '>' and gia_tri <= nguong) or (op = '<' and gia_tri >= nguong) or (op = '<>' and gia_tri = nguong)
            ),
            sv as (
              select loi.sv, loi.khoa_id,
                     max(case when f.tukhoa = 'HOANTHANHCHUONGTRINH' then 1 else 0 end) thieu_ctdt,
                     max(case when f.tukhoa = 'DIEMTRUNGBINHCHUNGTOANKHOAHE4' then 1 else 0 end) gpa_thap,
                     max(case when f.tukhoa = 'HOANTHANHCHUNGCHI_NGOAINGU' then 1 else 0 end) thieu_nn,
                     max(case when f.tukhoa = 'HOANTHANHCHUNGCHI_TINHOC' then 1 else 0 end) thieu_th,
                     max(case when f.tukhoa = 'HOANTHANHCHUNGCHI_GDTC' then 1 else 0 end) thieu_gdtc,
                     max(case when f.tukhoa = 'HOANTHANHCHUNGCHI_QPAN' then 1 else 0 end) thieu_qpan
              from loi left join fail f on f.sv = loi.sv
              group by loi.sv, loi.khoa_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when grouping(sv.khoa_id) = 1 then case when v_donvi is null then 'Toàn trường' else 'Tổng cộng' end
                        else nvl((select ten from daotao_cocautochuc where id = sv.khoa_id), 'Chưa xác định khoa') end khoa,
                   count(*) so_sv_ton_dong,
                   sum(thieu_ctdt) chua_hoan_thanh_ctdt,
                   sum(gpa_thap) gpa_duoi_nguong,
                   sum(thieu_nn) thieu_cc_ngoai_ngu,
                   sum(thieu_th) thieu_cc_tin_hoc,
                   sum(thieu_gdtc) thieu_gdtc,
                   sum(thieu_qpan) thieu_gdqp_an,
                   sum(case when thieu_ctdt = 0 and gpa_thap = 0 and (thieu_nn + thieu_th + thieu_gdtc + thieu_qpan) > 0 then 1 else 0 end) chi_thieu_chung_chi
            from sv
            group by rollup(sv.khoa_id)
            order by grouping(sv.khoa_id), so_sv_ton_dong desc;
        ELSIF ParamKhoi = 'XEPLOAI' THEN
            OPEN rs FOR
            with kh as (
              select k.id
              from tn_kehoach k
              join chung_dulieudanhmuc pl on pl.id = k.phanloai_id and pl.ma = 'XETTOTNGHIEP'
              join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id
              where (v_namhoc is null
                     or (regexp_like(v_namhoc, '^[0-9]{4}') and length(v_namhoc) <= 9 and to_char(t.namhoc) = substr(v_namhoc, 1, 4))
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_namhoc and h.namhoc = t.namhoc))
                and (v_hocky is null
                     or exists (select 1 from daotao_thoigiandaotao h where h.id = v_hocky and h.namhoc = t.namhoc
                                and (h.hocky is null or h.hocky = t.hocky) and (h.dothoc is null or h.dothoc = t.dothoc)))
            ),
            pv as (
              select /*+ materialize */ distinct p.tn_kehoach_id, p.qlsv_nguoihoc_id sv
              from tn_kehoach_phamvi p
              join kh on kh.id = p.tn_kehoach_id
              left join daotao_lopquanly d on d.id = p.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = p.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            ),
            kq as (
              select /*+ materialize */ r.id kq_id, r.qlsv_nguoihoc_id sv
              from tn_ketqua r
              join pv on pv.tn_kehoach_id = r.tn_kehoach_id and pv.sv = r.qlsv_nguoihoc_id
            ),
            cn as (
              select /*+ materialize */ c.id cn_id, c.qlsv_nguoihoc_id sv, kq.kq_id, nvl(c.xeploai_thaydoi_id, c.xeploai_id) xl_id,
                     case when c.xeploai_thaydoi_id is not null then 1 else 0 end ha_bac
              from tn_ketqua_congnhan c
              join kq on kq.kq_id = c.nguondulieu_id
            ),
            gpa as (
              select ct.tn_ketqua_id, max(AICREATE_DB_CHUNG.TN(ct.giatritukhoa)) g
              from tn_ketqua_chitiet ct
              join cn on cn.kq_id = ct.tn_ketqua_id
              where ct.tukhoa = '#DIEMTRUNGBINHCHUNGTOANKHOAHE4#'
              group by ct.tn_ketqua_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ xl.ma ma_xep_loai,
                   xl.ten xep_loai,
                   count(*) so_sv,
                   round(100 * ratio_to_report(count(*)) over (), 1) ty_le_pct,
                   round(avg(gpa.g), 2) gpa_tb,
                   min(gpa.g) gpa_min,
                   max(gpa.g) gpa_max,
                   sum(cn.ha_bac) so_sv_ha_bac
            from cn
            left join chung_dulieudanhmuc xl on xl.id = cn.xl_id
            left join gpa on gpa.tn_ketqua_id = cn.kq_id
            group by xl.ma, xl.ten, xl.heso1
            order by xl.heso1;
        ELSIF ParamKhoi = 'XUHUONG_KHOA' THEN
            OPEN rs FOR
            with qd_all as (   -- nam_tn = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 theo ngay ky
              select q.id, to_date(q.ngayquyetdinh, 'dd/mm/yyyy') ngay, nvl(tg.namhoc, extract(year from add_months(to_date(q.ngayquyetdinh, 'dd/mm/yyyy'), -8))) nam_tn
              from qlsv_quyetdinh q
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              left join daotao_thoigiandaotao tg on tg.id = q.daotao_thoigiandaotao_id
            ),
            moc as (
              select case when min(ngay) < to_date('01/11/' || extract(year from add_months(min(ngay), -8)), 'dd/mm/yyyy')
                          then extract(year from add_months(min(ngay), -8))
                          else extract(year from add_months(min(ngay), -8)) + 1 end nam_dau
              from qd_all
            ),
            sv as (
              select qd_all.nam_tn nam,
                     n.qlsv_nguoihoc_id,
                     nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) khoa_id
              from qd_all
              join qlsv_quyetdinh_nguoihoc n on n.qlsv_quyetdinh_id = qd_all.id
              left join daotao_lopquanly d on d.id = n.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = n.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_tungay is null or qd_all.ngay >= to_date(v_tungay, 'dd/mm/yyyy'))
                and (v_denngay is null or qd_all.ngay <= to_date(v_denngay, 'dd/mm/yyyy'))
                and (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ sv.nam || '_' || (sv.nam + 1) nam_hoc,
                   nvl((select ten from daotao_cocautochuc where id = sv.khoa_id), 'Chưa xác định khoa') khoa,
                   count(distinct sv.qlsv_nguoihoc_id) so_sv_tot_nghiep
            from sv cross join moc
            where sv.nam >= moc.nam_dau or v_tungay is not null
            group by sv.nam, sv.khoa_id
            order by sv.nam, so_sv_tot_nghiep desc;
        ELSIF ParamKhoi = 'XUHUONG_NAMHOC' THEN
            OPEN rs FOR
            with qd_all as (   -- nam_tn = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 theo ngay ky
              select q.id, q.ngayquyetdinh, to_date(q.ngayquyetdinh, 'dd/mm/yyyy') ngay, nvl(tg.namhoc, extract(year from add_months(to_date(q.ngayquyetdinh, 'dd/mm/yyyy'), -8))) nam_tn
              from qlsv_quyetdinh q
              join chung_dulieudanhmuc l on l.id = q.loaiquyetdinh_id and l.ma = 'QLSV.QD.CONGNHANTOTNGHIEP'
              left join daotao_thoigiandaotao tg on tg.id = q.daotao_thoigiandaotao_id
            ),
            moc as (   -- nam hoc day du dau tien: QD som nhat 30/12/2022 nam giua nam hoc 2022_2023 -> bat dau tu 2023_2024
              select case when min(ngay) < to_date('01/11/' || extract(year from add_months(min(ngay), -8)), 'dd/mm/yyyy')
                          then extract(year from add_months(min(ngay), -8))
                          else extract(year from add_months(min(ngay), -8)) + 1 end nam_dau,
                     extract(year from add_months(sysdate, -8)) nam_hien_tai
              from qd_all
            ),
            qd as (
              select qd_all.id, qd_all.ngay, qd_all.nam_tn
              from qd_all
              where (v_tungay is null or qd_all.ngay >= to_date(v_tungay, 'dd/mm/yyyy'))
                and (v_denngay is null or qd_all.ngay <= to_date(v_denngay, 'dd/mm/yyyy'))
            ),
            sv as (
              select qd.id qd_id, qd.nam_tn nam, n.qlsv_nguoihoc_id
              from qd
              join qlsv_quyetdinh_nguoihoc n on n.qlsv_quyetdinh_id = qd.id
              left join daotao_lopquanly d on d.id = n.daotao_lopquanly_id
              left join daotao_tochucchuongtrinh e on e.id = n.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao f on f.id = e.daotao_khoadaotao_id
              where (v_donvi is null or nvl(e.daotao_khoaquanly_id, d.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or f.daotao_hedaotao_id = v_he)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ sv.nam || '_' || (sv.nam + 1) nam_hoc,
                   count(distinct sv.qd_id) so_quyet_dinh,
                   count(distinct sv.qlsv_nguoihoc_id) so_sv_tot_nghiep,
                   case when sv.nam = max(moc.nam_hien_tai) then 'Năm học đang diễn ra'
                        when sv.nam < max(moc.nam_dau) then 'Dữ liệu chuyển đổi không đủ năm'
                        else 'Đủ năm' end ghi_chu
            from sv cross join moc
            where sv.nam >= moc.nam_dau or v_tungay is not null
            group by sv.nam
            order by sv.nam;
        ELSE
            ParamErr := 'Khong co khoi TOTNGHIEP.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc TOTNGHIEP.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_TOTNGHIEP;
