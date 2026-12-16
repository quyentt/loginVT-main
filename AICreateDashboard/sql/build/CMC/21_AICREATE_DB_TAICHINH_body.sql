create or replace package body AICREATE_DB_TAICHINH is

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
        IF ParamKhoi = 'CONGNO_HIENTAI' THEN
            OPEN rs FOR
            with
            k0 as (
              select namhoc, hocky, namhoc * 10 + hocky curk from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'
                order by t.ngaybatdaudothoc desc)
              where rownum = 1),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            x as (
              select cn.id, cn.con,
                     case when o.namhoc is null or o.hocky is null or o.namhoc * 10 + o.hocky <= (select curk from k0) then 1 else 0 end den_han
              from cn left join tgo o on o.id = cn.tg
              where cn.con > 0),
            du as (
              select cr0.id, greatest(cr0.cr - nvl(t.pn, 0), 0) du
              from cr0 left join (select id, kt, sum(v) pn from pn group by id, kt) t on t.id = cr0.id and t.kt = cr0.kt),
            dut as (select sum(du) tong_du, count(distinct case when du > 0 then id end) sv_du from du),
            ks as (select to_char(min(t.ngaybatdaudothoc), 'dd/mm/yyyy') d from daotao_thoigiandaotao t
                   where t.hocky is not null and t.ngaybatdaudothoc > sysdate)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ max(k0.namhoc || '_' || (k0.namhoc + 1) || '_' || k0.hocky) hoc_ky_hien_tai,
                   sum(x.con) tong_cong_no,
                   count(distinct x.id) so_sv_no,
                   sum(case when x.den_han = 1 then x.con end) no_den_han,
                   count(distinct case when x.den_han = 1 then x.id end) so_sv_no_den_han,
                   sum(case when x.den_han = 0 then x.con end) no_ky_sau_da_bao_phi,
                   count(distinct case when x.den_han = 0 then x.id end) so_sv_no_ky_sau,
                   max(dut.tong_du) tong_nop_thua,
                   max(dut.sv_du) so_sv_nop_thua,
                   max(ks.d) ky_sau_bat_dau
            from x cross join k0 cross join dut cross join ks;
        ELSIF ParamKhoi = 'CONGNO_THEO_KY' THEN
            OPEN rs FOR
            with
            k0 as (
              select namhoc, hocky, namhoc * 10 + hocky curk from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'
                order by t.ngaybatdaudothoc desc)
              where rownum = 1),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            x as (
              select case when o.namhoc is null then 9 when o.hocky is null then 8 else 0 end loai,
                     case when o.hocky is not null then o.namhoc end namhoc, o.hocky, cn.id, cn.tg, cn.con
              from cn left join tgo o on o.id = cn.tg
              where cn.con > 0),
            th as (
              select min(substr(p.ngaytao, 1, 6)) a, max(substr(p.ngaytao, 1, 6)) b
              from taichinh_phainop p
              where nvl(p.khonghachtoan, 0) = 0
                and (p.qlsv_nguoihoc_id, p.daotao_thoigiandaotao_id) in (select id, tg from x where loai = 8))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ decode(loai, 9, 'Khác/không rõ kỳ', 8, 'Khoản theo tháng (KTX, điện, gửi xe)',
                          namhoc || '_' || (namhoc + 1) || '_' || hocky) hoc_ky,
                   case when loai > 0 or namhoc * 10 + hocky <= (select curk from k0) then 'Đến hạn' else 'Báo phí trước' end trang_thai,
                   count(distinct id) so_sv_no,
                   sum(con) cong_no,
                   case when loai = 8 then (select 'Phí lập từ tháng ' || substr(a, 5, 2) || '/' || substr(a, 1, 4)
                                                   || ' đến tháng ' || substr(b, 5, 2) || '/' || substr(b, 1, 4) from th) end ghi_chu
            from x
            group by loai, namhoc, hocky
            order by loai, namhoc, hocky;
        ELSIF ParamKhoi = 'CONGNO_TRANGTHAI' THEN
            OPEN rs FOR
            with
            k0 as (
              select namhoc, hocky, namhoc * 10 + hocky curk from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'
                order by t.ngaybatdaudothoc desc)
              where rownum = 1),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            x as (
              select cn.id,
                     sum(case when o.namhoc is null or o.hocky is null or o.namhoc * 10 + o.hocky <= (select curk from k0) then cn.con else 0 end) den_han,
                     sum(case when o.hocky is not null and o.namhoc * 10 + o.hocky > (select curk from k0) then cn.con else 0 end) ky_sau
              from cn left join tgo o on o.id = cn.tg
              where cn.con > 0
              group by cn.id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(trim(st.ten), 'Chưa xác định') trang_thai_hoc,
                   count(case when x.den_han > 0 then 1 end) so_sv_no_den_han,
                   sum(x.den_han) no_den_han,
                   count(case when x.ky_sau > 0 then 1 end) so_sv_no_ky_sau,
                   sum(x.ky_sau) no_ky_sau_da_bao_phi
            from x join sv on sv.id = x.id
            left join chung_dulieudanhmuc st on st.id = sv.st_id
            group by trim(st.ten)
            order by no_den_han desc;
        ELSIF ParamKhoi = 'KENH_THU' THEN
            OPEN rs FOR
            with
            k0 as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'
                order by t.ngaybatdaudothoc desc)
              where rownum = 1),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            svf as (select /*+ materialize */ id from sv where v_donvi is not null or v_he is not null),
            r as (select nvl(to_date(v_denngay, 'dd/mm/yyyy'), trunc(sysdate)) den,
                         nvl(to_date(v_tungay, 'dd/mm/yyyy'), (select to_date('0107' || namhoc, 'ddmmyyyy') from k0)) tu from dual),
            -- kenh gan theo CHUNG TU: chung tu co dong do tai khoan cong thanh toan lap -> moi dong cua chung tu thuoc kenh do
            -- (dong 'chen bu thu cong' la phan tach cua giao dich BIDV truc tuyen). Giu dong bo voi TUYENSINH.KENH_THU
            ct_ol as (
              select /*+ materialize */ d.chungtu_id, max(u.name) kenh_ct
              from taichinh_danop d join tbl_stu_user u on u.id = d.nguoitao_id
              where u.name in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK') and d.chungtu_id is not null and nvl(d.khonghachtoan, 0) = 0
              group by d.chungtu_id),
            d as (
              select case when (d.chungtu_id is null and d.hinhthucthu_id is null and d.kenhthu is null and nvl(u.name, '-') not in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK')) then 'Kết chuyển tiền thừa kỳ trước (không có chứng từ)'
                        when coalesce(ct_ol.kenh_ct, u.name) = 'BIDV_ONLINE' then 'BIDV (trực tuyến / tại quầy BIDV)'
                        when coalesce(ct_ol.kenh_ct, u.name) = 'VCB_ONLINE' then 'Vietcombank trực tuyến'
                        when coalesce(ct_ol.kenh_ct, u.name) = 'VIETTINBANK' or d.kenhthu = 'VIETTINBANK' then 'VietinBank trực tuyến'
                        when d.kenhthu = 'CHEN_BU_THUCONG' then 'Bù trừ thủ công'
                        when h.ma = 'TM' then 'Tiền mặt tại quầy'
                        else 'Chuyển khoản do kế toán ghi nhận' end kenh,
                     d.sotien, nvl(d.chungtu_id, 'GD' || d.qlsv_nguoihoc_id || d.ngaytao) phieu_id, d.qlsv_nguoihoc_id
              from taichinh_danop d
              left join tbl_stu_user u on u.id = d.nguoitao_id
              left join ct_ol on ct_ol.chungtu_id = d.chungtu_id
              left join chung_dulieudanhmuc h on h.id = d.hinhthucthu_id
              left join svf on svf.id = d.qlsv_nguoihoc_id
              cross join r
              where nvl(d.khonghachtoan, 0) = 0
                and d.ngaytao >= to_char(r.tu, 'yyyymmdd') and d.ngaytao < to_char(r.den + 1, 'yyyymmdd')
                and ((v_donvi is null and v_he is null) or svf.id is not null)),
            -- ket chuyen tien thua khong phai tien nop moi: khong dua vao co cau (tong = tong cot Tien thu theo thang), tra rieng cot TIEN_KET_CHUYEN
            kc as (select nvl(sum(sotien), 0) tien, count(distinct qlsv_nguoihoc_id) so_sv from d where kenh like 'Kết chuyển%')
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kenh kenh_thu,
                   sum(sotien) tien_thu,
                   count(distinct phieu_id) so_phieu_thu,
                   count(distinct qlsv_nguoihoc_id) so_sv,
                   round(100 * ratio_to_report(sum(sotien)) over (), 1) ty_trong_pct,
                   (select to_char(tu, 'dd/mm/yyyy') from r) tu_ngay,
                   (select to_char(den, 'dd/mm/yyyy') from r) den_ngay,
                   (select tien from kc) tien_ket_chuyen,
                   (select so_sv from kc) so_sv_ket_chuyen
            from d
            where kenh not like 'Kết chuyển%'
            group by kenh
            order by tien_thu desc;
        ELSIF ParamKhoi = 'KHOANTHU' THEN
            OPEN rs FOR
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)),
            cnk as (select id, kt, sum(con) con from cn where tg in (select id from tg) group by id, kt),
            a as (
              select g.kt, sum(g.pn) pn, sum(g.mi) mi, sum(g.dn) dn, sum(g.rut) rut
              from gd g join sv on sv.id = g.id group by g.kt),
            b as (select kt, sum(con) con, count(distinct case when con > 0 then id end) sv_no from cnk group by kt)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ky from nhan) hoc_ky, nvl(trim(t.ten), 'Khác') khoan_thu,
                   a.pn phai_thu, a.mi mien_giam, a.dn da_thu, a.rut da_hoan_tra,
                   nvl(b.con, 0) con_no, nvl(b.sv_no, 0) so_sv_no,
                   round(100 * (a.pn - a.mi - nvl(b.con, 0)) / nullif(a.pn - a.mi, 0), 1) ty_le_hoan_thanh_pct
            from a
            left join b on b.kt = a.kt
            left join taichinh_cackhoanthu t on t.id = a.kt
            where a.pn <> 0 or a.dn <> 0
            order by a.pn desc nulls last, a.dn desc;
        ELSIF ParamKhoi = 'KPI_HOCKY' THEN
            OPEN rs FOR
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)),
            cnk as (select id, kt, sum(con) con from cn where tg in (select id from tg) group by id, kt),
            s as (
              select g.id, sum(g.pn) pn, sum(g.mi) mi, sum(g.dn) dn, sum(g.rut) rut
              from gd g join sv on sv.id = g.id group by g.id),
            c as (select id, sum(con) con from cnk group by id),
            dl as (
              select case when bd is null or bd < d1
                          then 'Học kỳ bắt đầu trước khi trường thu học phí trên hệ thống mới (từ '
                               || to_char(d1, 'mm/yyyy') || '): chỉ gồm các khoản phát sinh sau chuyển đổi, không phải toàn bộ học phí của kỳ.' end ghi_chu
              from (select (select min(t.ngaybatdaudothoc) from daotao_thoigiandaotao t where t.id in (select id from tg)) bd,
                           (select to_date(substr(min(ngaytao), 1, 8), 'yyyymmdd') from taichinh_danop) d1 from dual)),
            ts as (
              select count(distinct a.qlsv_nguoihoc_id) so, sum(a.sotienphainop - a.sotiengachno) no
              from taichinh_tonghop_gachno a
              where v_donvi is null and v_he is null
                and a.taichinh_tonghop_no_chung_id is not null and a.sotienphainop - a.sotiengachno > 0
                and a.daotao_thoigiandaotao_id in (select id from tg)
                and exists (select 1 from core_person_intake i where i.core_person_id = a.qlsv_nguoihoc_id)
                and not exists (select 1 from core_person_study x where x.core_person_id = a.qlsv_nguoihoc_id))
            -- nhan/dl/ts luon 1 dong -> khoi luon tra 1 dong co HOC_KY ke ca khi pham vi khong co SV phai nop
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ max(nhan.ky) hoc_ky,
                   count(case when s.pn > 0 then 1 end) so_sv_phai_nop,
                   sum(s.pn) phai_thu,
                   sum(s.mi) mien_giam,
                   sum(s.dn) da_thu,
                   sum(s.rut) da_hoan_tra,
                   nvl(sum(c.con), 0) con_no,
                   sum(s.pn) - sum(s.mi) - nvl(sum(c.con), 0) da_gach_no_ky,
                   (sum(s.dn) - sum(s.rut)) - (sum(s.pn) - sum(s.mi) - nvl(sum(c.con), 0)) thua_hoac_bu_cheo_ky,
                   count(case when c.con > 0 then 1 end) so_sv_con_no,
                   count(case when s.pn > 0 then 1 end) - count(case when c.con > 0 then 1 end) so_sv_hoan_thanh,
                   round(100 * (sum(s.dn) - sum(s.rut)) / nullif(sum(s.pn) - sum(s.mi), 0), 1) ty_le_thu_pct,
                   round(100 * (sum(s.pn) - sum(s.mi) - nvl(sum(c.con), 0)) / nullif(sum(s.pn) - sum(s.mi), 0), 2) ty_le_hoan_thanh_pct,
                   max(dl.ghi_chu) ghi_chu_du_lieu,
                   max(ts.so) so_ts_chua_nhap_hoc_no,
                   max(ts.no) no_ts_chua_nhap_hoc
            from nhan cross join dl cross join ts left join s on 1 = 1 left join c on c.id = s.id;
        ELSIF ParamKhoi = 'MIENGIAM' THEN
            OPEN rs FOR
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            y as (
              select case when m.phantrammien >= 100 then 1
                          when m.phantrammien >= 50 then 2
                          when m.phantrammien > 0 then 3
                          when m.taichinh_ketqua_mien_id is not null then 4
                          when lower(m.noidung) like '%học bổng%' then 5
                          when lower(m.noidung) like '%ký túc%' then 6
                          else 7 end tt,
                     m.qlsv_nguoihoc_id id, m.sotien, m.phantrammien pt
              from taichinh_mien m
              join sv on sv.id = m.qlsv_nguoihoc_id
              where m.daotao_thoigiandaotao_id in (select id from tg)),
            g as (
              select tt, count(distinct id) so_sv, sum(sotien) so_tien, min(pt) pmin, max(pt) pmax
              from y group by tt)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ky from nhan) hoc_ky,
                   case tt when 1 then 'Miễn 100%'
                           when 2 then 'Giảm ' || case when pmin = pmax then pmin || '%' else pmin || '–' || pmax || '%' end
                           when 3 then 'Giảm ' || case when pmin = pmax then pmin || '%' else pmin || '–' || pmax || '%' end
                           when 4 then 'Chế độ miễn giảm (không ghi mức %)'
                           when 5 then 'Học bổng theo quyết định'
                           when 6 then 'Miễn giảm tiền ký túc xá'
                           else 'Miễn giảm khác' end || ' · ' || so_sv || ' SV' nhom_mien_giam,
                   so_sv, so_tien,
                   pmin muc_giam_thap_nhat_pct, pmax muc_giam_cao_nhat_pct,
                   round(100 * ratio_to_report(so_tien) over (), 1) ty_trong_pct
            from g order by tt;
        ELSIF ParamKhoi = 'PHANBO_MUCNO' THEN
            OPEN rs FOR
            with
            k0 as (
              select namhoc, hocky, namhoc * 10 + hocky curk from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'
                order by t.ngaybatdaudothoc desc)
              where rownum = 1),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            x as (
              select cn.id, sum(cn.con) con
              from cn left join tgo o on o.id = cn.tg
              where cn.con > 0 and (o.namhoc is null or o.hocky is null or o.namhoc * 10 + o.hocky <= (select curk from k0))
              group by cn.id),
            y as (
              select case when con < 1000000 then 1 when con < 3000000 then 2 when con < 5000000 then 3
                          when con < 10000000 then 4 when con < 20000000 then 5 else 6 end nhom, con from x),
            m as (
              select 1 nhom, 'Dưới 1 triệu' muc from dual union all select 2, '1 – dưới 3 triệu' from dual
              union all select 3, '3 – dưới 5 triệu' from dual union all select 4, '5 – dưới 10 triệu' from dual
              union all select 5, '10 – dưới 20 triệu' from dual union all select 6, 'Từ 20 triệu' from dual)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ m.muc muc_no, count(y.con) so_sv, nvl(sum(y.con), 0) tong_no
            from m left join y on y.nhom = m.nhom
            group by m.nhom, m.muc
            order by m.nhom;
        ELSIF ParamKhoi = 'THEO_HE' THEN
            OPEN rs FOR
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)),
            cnk as (select id, kt, sum(con) con from cn where tg in (select id from tg) group by id, kt),
            s as (
              select g.id, sum(g.pn) pn, sum(g.mi) mi, sum(g.dn) dn, sum(g.rut) rut
              from gd g join sv on sv.id = g.id group by g.id),
            c as (select id, sum(con) con from cnk group by id),
            a as (
              select case when sv.st_hl = 0 then '#HUY' else sv.he_id end dim,
                     count(case when s.pn > 0 then 1 end) so_sv_phai_nop,
                     sum(s.pn) pn, sum(s.mi) mi, sum(s.dn) dn, sum(s.rut) rut,
                     nvl(sum(c.con), 0) con,
                     count(case when c.con > 0 then 1 end) so_sv_no
              from s join sv on sv.id = s.id left join c on c.id = s.id
              group by case when sv.st_hl = 0 then '#HUY' else sv.he_id end)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ky from nhan) hoc_ky,
                   case when a.dim = '#HUY' then 'Hồ sơ học đã hủy (không còn hiệu lực)' else nvl(he.tenhedaotao, 'Chưa xác định') end he_dao_tao, he.mahedaotao ma_he,
                   a.so_sv_phai_nop, a.pn phai_thu, a.mi mien_giam, a.dn da_thu, a.rut da_hoan_tra,
                   a.con con_no, a.so_sv_no,
                   round(100 * (a.pn - a.mi - a.con) / nullif(a.pn - a.mi, 0), 1) ty_le_hoan_thanh_pct
            from a
            left join daotao_hedaotao he on he.id = a.dim

            order by case when a.dim = '#HUY' then 1 else 0 end, phai_thu desc nulls last;
        ELSIF ParamKhoi = 'THEO_KHOA' THEN
            OPEN rs FOR
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)),
            cnk as (select id, kt, sum(con) con from cn where tg in (select id from tg) group by id, kt),
            s as (
              select g.id, sum(g.pn) pn, sum(g.mi) mi, sum(g.dn) dn, sum(g.rut) rut
              from gd g join sv on sv.id = g.id group by g.id),
            c as (select id, sum(con) con from cnk group by id),
            a as (
              select case when sv.st_hl = 0 then '#HUY' else sv.khoa_id end dim,
                     count(case when s.pn > 0 then 1 end) so_sv_phai_nop,
                     sum(s.pn) pn, sum(s.mi) mi, sum(s.dn) dn, sum(s.rut) rut,
                     nvl(sum(c.con), 0) con,
                     count(case when c.con > 0 then 1 end) so_sv_no
              from s join sv on sv.id = s.id left join c on c.id = s.id
              group by case when sv.st_hl = 0 then '#HUY' else sv.khoa_id end)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ky from nhan) hoc_ky,
                   case when a.dim = '#HUY' then 'Hồ sơ học đã hủy (không còn hiệu lực)' else nvl(u.name, 'Chưa xác định khoa') end khoa, u.code ma_khoa,
                   a.so_sv_phai_nop, a.pn phai_thu, a.mi mien_giam, a.dn da_thu, a.rut da_hoan_tra,
                   a.con con_no, a.so_sv_no,
                   round(100 * (a.pn - a.mi - a.con) / nullif(a.pn - a.mi, 0), 1) ty_le_hoan_thanh_pct
            from a
            left join core_org_unit u on u.id = a.dim

            order by case when a.dim = '#HUY' then 1 else 0 end, phai_thu desc nulls last;
        ELSIF ParamKhoi = 'THEO_KHOAHOC' THEN
            OPEN rs FOR
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)),
            cnk as (select id, kt, sum(con) con from cn where tg in (select id from tg) group by id, kt),
            s as (
              select g.id, sum(g.pn) pn, sum(g.mi) mi, sum(g.dn) dn, sum(g.rut) rut
              from gd g join sv on sv.id = g.id group by g.id),
            c as (select id, sum(con) con from cnk group by id),
            a as (
              select case when sv.st_hl = 0 then '#HUY' else sv.khoahoc_id end dim,
                     count(case when s.pn > 0 then 1 end) so_sv_phai_nop,
                     sum(s.pn) pn, sum(s.mi) mi, sum(s.dn) dn, sum(s.rut) rut,
                     nvl(sum(c.con), 0) con,
                     count(case when c.con > 0 then 1 end) so_sv_no
              from s join sv on sv.id = s.id left join c on c.id = s.id
              group by case when sv.st_hl = 0 then '#HUY' else sv.khoahoc_id end)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ky from nhan) hoc_ky,
                   case when a.dim = '#HUY' then 'Hồ sơ học đã hủy (không còn hiệu lực)' else nvl(kh.tenkhoa, 'Chưa xác định') end khoa_hoc, kh.makhoa ma_khoa_hoc, kh.namnhaphoc nam_nhap_hoc,
                   a.so_sv_phai_nop, a.pn phai_thu, a.mi mien_giam, a.dn da_thu, a.rut da_hoan_tra,
                   a.con con_no, a.so_sv_no,
                   round(100 * (a.pn - a.mi - a.con) / nullif(a.pn - a.mi, 0), 1) ty_le_hoan_thanh_pct
            from a
            left join daotao_khoadaotao kh on kh.id = a.dim

            order by case when a.dim = '#HUY' then 1 else 0 end, kh.namnhaphoc desc nulls last, kh.makhoa;
        ELSIF ParamKhoi = 'THEO_LOP' THEN
            OPEN rs FOR
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            with
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and ((v_hocky is not null and t.id = v_hocky)
                    or (v_hocky is null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'))
                order by t.ngaybatdaudothoc desc nulls last)
              where rownum = 1),
            tg as (
              select t.id from daotao_thoigiandaotao t
              where (v_namhoc is not null and v_hocky is null and t.namhoc = to_number(v_namhoc))
                 or ((v_namhoc is null or v_hocky is not null)
                     and exists (select 1 from k where k.namhoc = t.namhoc and k.hocky = t.hocky))),
            nhan as (
              select case when v_namhoc is not null and v_hocky is null
                          then v_namhoc || '_' || (to_number(v_namhoc) + 1)
                          else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) end ky from dual),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)),
            cnk as (select id, kt, sum(con) con from cn where tg in (select id from tg) group by id, kt),
            s as (
              select g.id, sum(g.pn) pn, sum(g.mi) mi, sum(g.dn) dn, sum(g.rut) rut
              from gd g join sv on sv.id = g.id group by g.id),
            c as (select id, sum(con) con from cnk group by id),
            a as (
              select case when sv.st_hl = 0 then '#HUY' else sv.lop_id end dim,
                     count(case when s.pn > 0 then 1 end) so_sv_phai_nop,
                     sum(s.pn) pn, sum(s.mi) mi, sum(s.dn) dn, sum(s.rut) rut,
                     nvl(sum(c.con), 0) con,
                     count(case when c.con > 0 then 1 end) so_sv_no
              from s join sv on sv.id = s.id left join c on c.id = s.id
              group by case when sv.st_hl = 0 then '#HUY' else sv.lop_id end)
            select case when a.dim = '#HUY' then 'Hồ sơ học đã hủy (không còn hiệu lực)' else nvl(l.ten, 'Chưa xếp lớp') end lop, u.name khoa,
                   a.so_sv_phai_nop, a.pn phai_thu, a.mi mien_giam, a.dn da_thu, a.rut da_hoan_tra,
                   a.con con_no, a.so_sv_no,
                   round(100 * (a.pn - a.mi - a.con) / nullif(a.pn - a.mi, 0), 1) ty_le_hoan_thanh_pct
            from a
            left join daotao_lopquanly l on l.id = a.dim left join core_org_unit u on u.id = l.daotao_khoaquanly_id

            order by a.con desc, a.pn desc nulls last
            ) where rownum <= 50;
        ELSIF ParamKhoi = 'THU_THEO_NGAY' THEN
            OPEN rs FOR
            with
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            svf as (select /*+ materialize */ id from sv where v_donvi is not null or v_he is not null),
            r as (select nvl(to_date(v_denngay, 'dd/mm/yyyy'), trunc(sysdate)) den,
                         nvl(to_date(v_tungay, 'dd/mm/yyyy'), nvl(to_date(v_denngay, 'dd/mm/yyyy'), trunc(sysdate)) - 29) tu from dual),
            d as (
              select substr(d.ngaytao, 1, 8) ng, d.sotien, nvl(d.chungtu_id, 'GD' || d.qlsv_nguoihoc_id || d.ngaytao) phieu_id, d.qlsv_nguoihoc_id
              from taichinh_danop d
              left join tbl_stu_user u on u.id = d.nguoitao_id
              left join svf on svf.id = d.qlsv_nguoihoc_id
              cross join r
              where nvl(d.khonghachtoan, 0) = 0
                and d.ngaytao >= to_char(r.tu, 'yyyymmdd') and d.ngaytao < to_char(r.den + 1, 'yyyymmdd')
                and not (d.chungtu_id is null and d.hinhthucthu_id is null and d.kenhthu is null and nvl(u.name, '-') not in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK'))
                and ((v_donvi is null and v_he is null) or svf.id is not null)),
            n as (select to_char(r.tu + level - 1, 'yyyymmdd') ng from r connect by level <= r.den - r.tu + 1)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(to_date(n.ng, 'yyyymmdd'), 'dd/mm/yyyy') ngay,
                   nvl(sum(d.sotien), 0) tien_thu,
                   count(distinct d.phieu_id) so_phieu_thu,
                   count(distinct d.qlsv_nguoihoc_id) so_sv_nop
            from n left join d on d.ng = n.ng
            group by n.ng
            order by n.ng;
        ELSIF ParamKhoi = 'THU_THEO_THANG' THEN
            OPEN rs FOR
            with
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            svf as (select /*+ materialize */ id from sv where v_donvi is not null or v_he is not null),
            r as (select nvl(to_date(v_denngay, 'dd/mm/yyyy'), trunc(sysdate)) den,
                         nvl(to_date(v_tungay, 'dd/mm/yyyy'),
                             greatest(add_months(trunc(nvl(to_date(v_denngay, 'dd/mm/yyyy'), trunc(sysdate)), 'mm'), -11),
                                      (select trunc(to_date(substr(min(ngaytao), 1, 8), 'yyyymmdd'), 'mm') from taichinh_danop))) tu from dual),
            ct_ol as (
              select /*+ materialize */ d.chungtu_id, max(u.name) kenh_ct
              from taichinh_danop d join tbl_stu_user u on u.id = d.nguoitao_id
              where u.name in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK') and d.chungtu_id is not null and nvl(d.khonghachtoan, 0) = 0
              group by d.chungtu_id),
            d as (
              select substr(d.ngaytao, 1, 6) th, d.sotien, nvl(d.chungtu_id, 'GD' || d.qlsv_nguoihoc_id || d.ngaytao) phieu_id, d.qlsv_nguoihoc_id,
                     case when coalesce(ct_ol.kenh_ct, u.name) in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK') then d.sotien else 0 end tien_ol,
                     case when (d.chungtu_id is null and d.hinhthucthu_id is null and d.kenhthu is null and nvl(u.name, '-') not in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK')) then 1 else 0 end kc
              from taichinh_danop d
              left join tbl_stu_user u on u.id = d.nguoitao_id
              left join ct_ol on ct_ol.chungtu_id = d.chungtu_id
              left join svf on svf.id = d.qlsv_nguoihoc_id
              cross join r
              where nvl(d.khonghachtoan, 0) = 0
                and d.ngaytao >= to_char(r.tu, 'yyyymmdd') and d.ngaytao < to_char(r.den + 1, 'yyyymmdd')
                and ((v_donvi is null and v_he is null) or svf.id is not null)),
            h as (
              select substr(t.ngaytao, 1, 6) th, sum(t.sotien) hoan
              from taichinh_rut t
              left join svf on svf.id = t.qlsv_nguoihoc_id
              cross join r
              where nvl(t.khonghachtoan, 0) = 0
                and t.ngaytao >= to_char(r.tu, 'yyyymmdd') and t.ngaytao < to_char(r.den + 1, 'yyyymmdd')
                and ((v_donvi is null and v_he is null) or svf.id is not null)
              group by substr(t.ngaytao, 1, 6)),
            m as (
              select to_char(add_months(trunc(r.tu, 'mm'), level - 1), 'yyyymm') th from r
              connect by level <= months_between(trunc(r.den, 'mm'), trunc(r.tu, 'mm')) + 1)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(to_date(m.th, 'yyyymm'), 'mm/yyyy') thang,
                   nvl(sum(case when d.kc = 0 then d.sotien end), 0) tien_thu,
                   nvl(sum(case when d.kc = 0 then d.tien_ol end), 0) tien_thu_truc_tuyen,
                   count(distinct case when d.kc = 0 then d.phieu_id end) so_phieu_thu,
                   count(distinct case when d.kc = 0 then d.qlsv_nguoihoc_id end) so_sv_nop,
                   nvl(sum(case when d.kc = 1 then d.sotien end), 0) tien_ket_chuyen,
                   nvl(max(h.hoan), 0) tien_hoan_tra
            from m left join d on d.th = m.th left join h on h.th = m.th
            group by m.th
            order by m.th;
        ELSIF ParamKhoi = 'TIENDO_THU_KY' THEN
            OPEN rs FOR
            with
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            k as (
              select namhoc, hocky from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null
                  and exists (select 1 from taichinh_phainop p
                              where p.daotao_thoigiandaotao_id = t.id and nvl(p.khonghachtoan, 0) = 0
                                and p.qlsv_nguoihoc_id in (select id from sv))
                order by t.namhoc desc, t.hocky desc)
              where rownum = 1),
            tg as (select t.id from daotao_thoigiandaotao t join k on k.namhoc = t.namhoc and k.hocky = t.hocky),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            muc as (
              select sum(pn) pn, sum(mi) mi from pmi where tg in (select id from tg)),
            no as (
              select sum(con) con, count(distinct case when con > 0 then id end) sv_no from cn where tg in (select id from tg)),
            d as (
              select trunc(to_date(substr(ngaytao, 1, 8), 'yyyymmdd'), 'iw') tuan, sotien thu, 0 hoan, qlsv_nguoihoc_id id
              from taichinh_danop
              where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
                and qlsv_nguoihoc_id in (select id from sv)
              union all
              select trunc(to_date(substr(ngaytao, 1, 8), 'yyyymmdd'), 'iw'), 0, sotien, null
              from taichinh_rut
              where nvl(khonghachtoan, 0) = 0 and daotao_thoigiandaotao_id in (select id from tg)
                and qlsv_nguoihoc_id in (select id from sv)),
            w as (select tuan, sum(thu) thu, sum(hoan) hoan, count(distinct id) sv from d group by tuan)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '_' || (namhoc + 1) || '_' || hocky from k) hoc_ky,
                   to_char(w.tuan, 'dd/mm/yyyy') tuan_tu_ngay,
                   w.thu tien_thu_trong_tuan,
                   w.hoan hoan_tra_trong_tuan,
                   w.sv so_sv_nop_trong_tuan,
                   sum(w.thu - w.hoan) over (order by w.tuan) luy_ke_thu_rong,
                   muc.pn phai_thu, muc.mi mien_giam, muc.pn - muc.mi phai_thu_sau_mien,
                   round(100 * sum(w.thu - w.hoan) over (order by w.tuan) / nullif(muc.pn - muc.mi, 0), 1) tien_do_pct,
                   nvl(no.con, 0) con_no_ky, nvl(no.sv_no, 0) so_sv_con_no
            from w cross join muc cross join no
            order by w.tuan;
        ELSIF ParamKhoi = 'TOP_SV_NO' THEN
            OPEN rs FOR
            with
            k0 as (
              select namhoc, hocky, namhoc * 10 + hocky curk from (
                select t.namhoc, t.hocky from daotao_thoigiandaotao t
                where t.hocky is not null and t.ngaybatdaudothoc <= sysdate and t.ngaybatdaudothoc > date '2000-01-01'
                order by t.ngaybatdaudothoc desc)
              where rownum = 1),
            sv as (
              select id, khoa_id, he_id, khoahoc_id, lop_id, st_id, st_hl from (
                select cs.core_person_id id, cs.daotao_hedaotao_id he_id, cs.daotao_khoadaotao_id khoahoc_id, cs.study_status_id st_id,
                       c.daotao_lopquanly_id lop_id,
                       coalesce(t2.daotao_khoaquanly_id, l.daotao_khoaquanly_id, e.daotao_khoaquanly_id, cs.daotao_khoaquanly_id) khoa_id, nvl(cs.is_active, 0) st_hl,
                       row_number() over (partition by cs.core_person_id
                                          order by cs.is_current desc, cs.is_active desc, cs.ngaytao) rn
                from core_person_study cs
                left join core_person_study_class c on c.core_person_study_id = cs.id and c.is_current = 1 and c.is_active = 1
                left join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                left join daotao_tochucchuongtrinh e on e.id = l.daotao_tochucchuongtrinh_id
                left join daotao_tochucchuongtrinh t2 on t2.id = cs.daotao_tochucchuongtrinh_id)
              where rn = 1
                and (v_donvi is null or khoa_id = v_donvi)
                and (v_he is null or he_id = v_he)),
            tgo as (
              select id, namhoc, hocky, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pmi as (
              select id, kt, tg, sum(pn) pn, sum(mi) mi from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, daotao_thoigiandaotao_id tg, sotien pn, 0 mi
                from taichinh_phainop where nvl(khonghachtoan, 0) = 0
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, daotao_thoigiandaotao_id, 0, sotien from taichinh_mien)
              where id in (select id from sv)
              group by id, kt, tg),
            pn as (select id, kt, tg, pn - mi v from pmi where pn > mi),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut
                where nvl(khonghachtoan, 0) = 0 and qlsv_nguoihoc_id in (select id from sv)
                union all
                select id, kt, mi - pn from pmi where mi > pn)
              group by id, kt),
            cn as (
              select x.id, x.kt, x.tg, x.v, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr, 0), 0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord, 0), pn.tg rows unbounded preceding) cum
                from pn
                left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                left join tgo o on o.id = pn.tg) x),
            x as (
              select cn.id, sum(cn.con) con, count(distinct case when o.hocky is not null then o.namhoc * 10 + o.hocky else 0 end) so_ky
              from cn left join tgo o on o.id = cn.tg
              where cn.con > 0 and (o.namhoc is null or o.hocky is null or o.namhoc * 10 + o.hocky <= (select curk from k0))
              group by cn.id),
            t as (select * from (select x.* from x order by x.con desc) where rownum <= 30),
            lnop as (select qlsv_nguoihoc_id id, max(ngaytao) ng from taichinh_danop
                     where qlsv_nguoihoc_id in (select id from t) group by qlsv_nguoihoc_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ p.current_employee_code ma_sv,
                   trim(p.last_name || ' ' || p.middle_name || ' ' || p.first_name) ho_ten,
                   l.ten lop, u.name khoa, trim(st.ten) trang_thai_hoc,
                   t.con no_den_han, t.so_ky so_ky_con_no,
                   to_char(to_date(substr(lnop.ng, 1, 8), 'yyyymmdd'), 'dd/mm/yyyy') lan_nop_gan_nhat
            from t
            join core_person p on p.id = t.id
            join sv on sv.id = t.id
            left join daotao_lopquanly l on l.id = sv.lop_id
            left join core_org_unit u on u.id = sv.khoa_id
            left join chung_dulieudanhmuc st on st.id = sv.st_id
            left join lnop on lnop.id = t.id
            order by t.con desc;
        ELSE
            ParamErr := 'Khong co khoi TAICHINH.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc TAICHINH.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_TAICHINH;
