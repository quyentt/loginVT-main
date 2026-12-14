create or replace package body AICREATE_DB_NHANSU is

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
        IF ParamKhoi = 'COCAU_DONVI' THEN
            OPEN rs FOR
            with dv as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            td as (
              select p.person_id, min(p.capdo) capdo
              from (
                select ar.person_id, case dm.ma when 'PROFESSOR' then 1 when 'ASSOCIATE_PROFESSOR' then 2 end capdo
                from person_academic_rank ar join chung_dulieudanhmuc dm on dm.id = ar.academic_rank_code
                where ar.is_active = 1 and ar.is_current = 1
                union all
                select pe.person_id, case dm.ma when 'TIEN_SI' then 3 when 'THAC_SI' then 4
                                                when 'CHUYENKHOA_CAPI' then 5 when 'DUOC_SI_CHUYENKHOA2' then 5 else 6 end
                from person_education pe join chung_dulieudanhmuc dm on dm.id = pe.degree_code
                where pe.is_active = 1
              ) p
              where p.capdo is not null
              group by p.person_id
            ),
            cb as (
              select a.id, a.daotao_cocautochuc_id dv_id,
                     case qh.qhld when 'OFFICIAL' then 'CH' when 'VISITING_LECTURER' then 'TG' end loai,
                     nvl(td.capdo, 9) capdo
              from nhansu_hosocanbo_v2 a
              left join chung_dulieudanhmuc tt on tt.id = a.tinhtrangnhansu_id
              left join qh on qh.person_id = a.id
              left join td on td.person_id = a.id
              where nvl(a.hieuluc, 1) = 1
                and a.maso is not null and a.maso <> '01'
                and nvl(tt.ma, 'NS.TTNS.DLV') = 'NS.TTNS.DLV'
                and (v_donvi is null or a.daotao_cocautochuc_id in (select id from dv))
            )
            , x as (
              select case when k.ma = 'KHOA/VIEN' then c.id else nvl(k.id, 'KHAC') end nhom_id,
                     case when k.ma = 'KHOA/VIEN' then c.ten
                          when k.id is not null then k.ten || ' (' || count(distinct c.id) over (partition by k.id) || ' đơn vị)'
                          else '(Chưa gán / đơn vị khác)' end donvi,
                     case when k.ma = 'KHOA/VIEN' then 1 else 2 end nhom,
                     cb.loai, cb.capdo
              from cb
              left join daotao_cocautochuc c on c.id = cb.dv_id
              left join daotao_cocautochuc k on k.id = c.daotao_cocautochuc_cha_id
            )
            select donvi, case nhom when 1 then 'Khoa/Viện' else 'Phòng ban – trung tâm' end nhom,
                   sum(case when loai = 'CH' then 1 else 0 end) gv_cohuu,
                   sum(case when loai = 'TG' then 1 else 0 end) gv_thinhgiang,
                   sum(case when loai is null then 1 else 0 end) canbo_khac,
                   count(*) tong,
                   sum(case when loai = 'CH' and capdo <= 3 then 1 else 0 end) ts_tro_len_cohuu
            from x
            group by nhom_id, donvi, nhom
            order by tong desc, donvi;
        ELSIF ParamKhoi = 'DOINGU_KHOA' THEN
            OPEN rs FOR
            with dv as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            td as (
              select p.person_id, min(p.capdo) capdo
              from (
                select ar.person_id, case dm.ma when 'PROFESSOR' then 1 when 'ASSOCIATE_PROFESSOR' then 2 end capdo
                from person_academic_rank ar join chung_dulieudanhmuc dm on dm.id = ar.academic_rank_code
                where ar.is_active = 1 and ar.is_current = 1
                union all
                select pe.person_id, case dm.ma when 'TIEN_SI' then 3 when 'THAC_SI' then 4
                                                when 'CHUYENKHOA_CAPI' then 5 when 'DUOC_SI_CHUYENKHOA2' then 5 else 6 end
                from person_education pe join chung_dulieudanhmuc dm on dm.id = pe.degree_code
                where pe.is_active = 1
              ) p
              where p.capdo is not null
              group by p.person_id
            ),
            -- 2 hoc ky gan nhat: hoc ky hien tai + hoc ky chinh lien truoc (khong phu thuoc bo loc hoc ky)
            ky2 as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id in (AICREATE_DB_CHUNG.HocKyHienTai, AICREATE_DB_CHUNG.HocKyTruoc(AICREATE_DB_CHUNG.HocKyHienTai))
            ),
            dot2 as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join ky2 on ky2.namhoc = t.namhoc and ky2.hocky = t.hocky),
            lop2 as (
              select /*+ materialize */ l.id from tkb_lopmonhoc l
              where l.iddot in (select id from dot2) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            day2 as (  -- GV co ten tren lich hoc / phan cong cua lop (nhu PKG_DANGKYHOC_CHUNG.LayGiangVienIdTheoLopHocPhan)
              select /*+ materialize */ g.idgiaovien id from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
              join tkb_lichhocgiaovien g on g.idlichhoc = tl.id where tt.idlophocphan in (select id from lop2)
              union
              select p.idgiaovien from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lop2)
              union
              select p.idgiaovien from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lop2) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            ),
            cb as (
              select a.id, a.daotao_cocautochuc_id dv_id,
                     case qh.qhld when 'OFFICIAL' then 'CH' when 'VISITING_LECTURER' then 'TG' end loai,
                     case when a.id in (select id from day2 where id is not null) then 1 else 0 end co_lich,
                     nvl(td.capdo, 9) capdo
              from nhansu_hosocanbo_v2 a
              left join chung_dulieudanhmuc tt on tt.id = a.tinhtrangnhansu_id
              left join qh on qh.person_id = a.id
              left join td on td.person_id = a.id
              where nvl(a.hieuluc, 1) = 1
                and a.maso is not null and a.maso <> '01'
                and nvl(tt.ma, 'NS.TTNS.DLV') = 'NS.TTNS.DLV'
                and (v_donvi is null or a.daotao_cocautochuc_id in (select id from dv))
            ),
            sv as (  -- SV dang hoc: cung dinh nghia quan so voi trang Nguoi hoc (nganh chinh, lop hien hanh)
              select t.daotao_khoaquanly_id dv_id, count(distinct ct.core_person_id) sv_danghoc
              from core_person_study_class s
              join core_person_study ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
              join core_person_study_track tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id = ct.daotao_tochucchuongtrinh_id
              join chung_dulieudanhmuc dm on dm.id = ct.study_status_id and dm.ma = 'DANGHOC'
              where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                and (v_donvi is null or t.daotao_khoaquanly_id in (select id from dv))
              group by t.daotao_khoaquanly_id
            ),
            gv as (
              select dv_id, sum(case when loai = 'CH' then 1 else 0 end) gv_cohuu,
                     sum(case when loai = 'TG' then 1 else 0 end) gv_thinhgiang,
                     sum(case when loai = 'CH' and capdo <= 3 then 1 else 0 end) ts_tro_len_cohuu,
                     sum(case when loai = 'CH' and co_lich = 1 then 1 else 0 end) gv_cohuu_co_lich_2hk,
                     count(*) tong_canbo
              from cb group by dv_id
            )
            select c.id donvi_id, c.ten donvi,
                   nvl(sv.sv_danghoc, 0) sv_danghoc,
                   nvl(gv.gv_cohuu, 0) gv_cohuu, nvl(gv.gv_cohuu_co_lich_2hk, 0) gv_cohuu_co_lich_2hk, nvl(gv.gv_thinhgiang, 0) gv_thinhgiang,
                   nvl(gv.ts_tro_len_cohuu, 0) ts_tro_len_cohuu,
                   round(100 * gv.ts_tro_len_cohuu / nullif(gv.gv_cohuu, 0), 1) tyle_ts_cohuu_pct,
                   round(sv.sv_danghoc / nullif(gv.gv_cohuu, 0), 1) sv_tren_gv_cohuu,
                   round(sv.sv_danghoc / nullif(gv.gv_cohuu_co_lich_2hk, 0), 1) sv_tren_gv_cohuu_co_lich,
                   round(sv.sv_danghoc / nullif(gv.gv_cohuu + gv.gv_thinhgiang, 0), 1) sv_tren_gv_tatca
            from daotao_cocautochuc c
            join daotao_cocautochuc k on k.id = c.daotao_cocautochuc_cha_id and k.ma = 'KHOA/VIEN'
            left join sv on sv.dv_id = c.id
            left join gv on gv.dv_id = c.id
            where (v_donvi is null or c.id in (select id from dv))
              and (nvl(sv.sv_danghoc, 0) > 0 or nvl(gv.gv_cohuu, 0) + nvl(gv.gv_thinhgiang, 0) > 0)
            order by sv_danghoc desc, donvi;
        ELSIF ParamKhoi = 'GD_DOILICH' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            lop as (
              select /*+ materialize */ l.id, h.thuocbomon_id dv_id
              from tkb_lopmonhoc l join daotao_hocphan h on h.id = l.idhocphan
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            xn as (  -- trang thai moi nhat cua moi yeu cau (nhu PKG_LICHGIANG_DOILICH.LayDSLichGiang_Doi_PhamVi_XL)
              select x.sanpham_id, max(d.ma) keep (dense_rank last order by to_number(x.ngaytao_yyyymmddhh24missff3)) tt
              from tkb_lichgiang_xacnhandoilich x join chung_dulieudanhmuc d on d.id = x.tinhtrang_id
              group by x.sanpham_id
            ),
            yc as (  -- 1 dong = 1 buoi xin doi (nghi day / day bu / doi phong, gio); so tiet = tiet ket thuc - tiet bat dau + 1
              select /*+ materialize */ lop.dv_id, y.tkb_lichgiang_doi_thongtin_id ttin, y.giangvien_id, nvl(xn.tt, 'CHO') tt,
                     greatest(nvl(to_number(y.tietketthuc default null on conversion error) - to_number(y.tietbatdau default null on conversion error) + 1, 0), 0) sotiet
              from tkb_lichgiang_doi_yeucau y
              join lop on lop.id = y.idlophocphan
              left join xn on xn.sanpham_id = y.tkb_lichgiang_doi_thongtin_id
            ),
            lich as (
              select lop.dv_id,
                     sum(case when x.ngay_dau > x.kt then 0 else floor((x.kt - x.ngay_dau) / 7) + 1 end) so_buoi,
                     sum(case when x.ngay_dau > x.kt then 0 else (floor((x.kt - x.ngay_dau) / 7) + 1) * nvl(x.sotiet, 0) end) so_tiet
              from (
                select tt.idlophocphan idlop, trunc(tt.ngayketthuc) kt, tl.sotiet,
                       trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau, 'IW')) + 7, 7) ngay_dau
                from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
                where tt.idlophocphan in (select id from lop)
              ) x join lop on lop.id = x.idlop
              group by lop.dv_id
            ),
            a as (
              select dv_id, count(distinct ttin) so_yeucau, count(*) so_buoi_yeucau,
                     sum(case when tt = 'DUYET' then 1 else 0 end) buoi_da_duyet,
                     sum(case when tt = 'KHONGDUYET' then 1 else 0 end) buoi_khong_duyet,
                     sum(case when tt not in ('DUYET', 'KHONGDUYET') then 1 else 0 end) buoi_cho_xu_ly,
                     count(distinct giangvien_id) so_gv_co_yeucau,
                     sum(sotiet) so_tiet_yeucau,
                     sum(case when tt = 'DUYET' then sotiet else 0 end) tiet_da_duyet,
                     sum(case when tt = 'KHONGDUYET' then sotiet else 0 end) tiet_khong_duyet,
                     sum(case when tt not in ('DUYET', 'KHONGDUYET') then sotiet else 0 end) tiet_cho_xu_ly
              from yc group by rollup(dv_id)
            )
            select case when a.dv_id is null then 1 else 0 end thutu, a.dv_id donvi_id,
                   case when a.dv_id is null then 'Tổng theo bộ lọc' else nvl(c.ten, '(Chưa gán đơn vị)') end donvi,
                   a.so_yeucau, a.so_buoi_yeucau, a.buoi_da_duyet, a.buoi_khong_duyet, a.buoi_cho_xu_ly, a.so_gv_co_yeucau,
                   nvl(case when a.dv_id is null then (select sum(so_buoi) from lich) else l.so_buoi end, 0) tong_buoi_tkb,
                   round(100 * a.buoi_da_duyet / nullif(case when a.dv_id is null then (select sum(so_buoi) from lich) else l.so_buoi end, 0), 1) tyle_buoi_doi_lich_pct,
                   a.so_tiet_yeucau, a.tiet_da_duyet, a.tiet_khong_duyet, a.tiet_cho_xu_ly,
                   nvl(case when a.dv_id is null then (select sum(so_tiet) from lich) else l.so_tiet end, 0) tong_tiet_tkb,
                   round(100 * a.tiet_da_duyet / nullif(case when a.dv_id is null then (select sum(so_tiet) from lich) else l.so_tiet end, 0), 1) tyle_tiet_doi_lich_pct
            from a left join daotao_cocautochuc c on c.id = a.dv_id left join lich l on l.dv_id = a.dv_id
            where a.so_buoi_yeucau > 0
            order by thutu, a.so_tiet_yeucau desc, a.so_buoi_yeucau desc;
        ELSIF ParamKhoi = 'GIANGDAY_KHOA' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            lop as (
              select /*+ materialize */ l.id, l.malop, l.tenlop, l.idhocphan, l.idsttnhom, h.thuocbomon_id dv_id
              from tkb_lopmonhoc l join daotao_hocphan h on h.id = l.idhocphan
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            rut as (  -- rut hoc phan (RTP) trong hoc ky
              select /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
              from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id = r.dangky_lophocphan_id
              where r.daotao_thoigiandaotao_id in (select id from dot)
            ),
            ss as (  -- si so = SV dang ky tru SV da rut hoc phan (cung dinh nghia trang Dao tao)
              select /*+ materialize */ d.dangky_lophocphan_id idlop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id = d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv = d.qlsv_nguoihoc_id and rut.lop = d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv = d.qlsv_nguoihoc_id and rut.nhom = lop.idsttnhom)
              group by d.dangky_lophocphan_id
            ),
            lich as (
              select /*+ materialize */ x.*,
                     case when x.ngay_dau > x.ngayketthuc then 0 else floor((x.ngayketthuc - x.ngay_dau) / 7) + 1 end so_buoi
              from (
                select tl.id idlich, tt.idlophocphan idlop, tl.sotiet, trunc(tt.ngaybatdau) ngaybatdau, trunc(tt.ngayketthuc) ngayketthuc,
                       trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau, 'IW')) + 7, 7) ngay_dau
                from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
                where tt.idlophocphan in (select id from lop)
              ) x
            )
            , gvlich as (select /*+ materialize */ distinct lich.idlop, g.idgiaovien from lich join tkb_lichhocgiaovien g on g.idlichhoc = lich.idlich),
            gvpc as (  -- nhu PKG_DANGKYHOC_CHUNG.LayGiangVienIdTheoLopHocPhan: phan cong cap lop + phan cong khoang thoi gian chua co lich
              select /*+ materialize */ p.idlophocphan idlop, p.idgiaovien from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lop)
              union
              select tt.idlophocphan, p.idgiaovien from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lop) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            ),
            gvall as (select /*+ materialize */ idlop, idgiaovien from gvlich union select idlop, idgiaovien from gvpc),
            theohp as (
              select lop.dv_id, count(*) so_lop, count(lt.idlop) so_lop_co_tkb,
                     sum(case when ga.idlop is null then 1 else 0 end) so_lop_chua_co_gv,
                     sum(nvl(ss.sosv, 0)) tong_luot_sv
              from lop
              left join ss on ss.idlop = lop.id
              left join (select distinct idlop from lich) lt on lt.idlop = lop.id
              left join (select distinct idlop from gvall) ga on ga.idlop = lop.id
              group by lop.dv_id
            ),
            buoi as (select lop.dv_id, sum(lich.so_buoi) so_buoi, sum(lich.so_buoi * lich.sotiet) so_tiet
                     from lich join lop on lop.id = lich.idlop group by lop.dv_id),
            gvhp as (select lop.dv_id, count(distinct ga.idgiaovien) so_gv_day from gvall ga join lop on lop.id = ga.idlop group by lop.dv_id),
            lopall as (  -- moi lop cua hoc ky (khong theo khoa quan ly HP) de biet GV cua khoa co lich o dau
              select /*+ materialize */ l.id from tkb_lopmonhoc l
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            gvsem as (  -- moi GV co lich/phan cong trong hoc ky
              select /*+ materialize */ g.idgiaovien from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
              join tkb_lichhocgiaovien g on g.idlichhoc = tl.id where tt.idlophocphan in (select id from lopall)
              union
              select p.idgiaovien from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lopall)
              union
              select p.idgiaovien from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lopall) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            ),
            gvdv as (  -- GV co QHLD (co huu / thinh giang) cua khoa theo ho so, va so nguoi co lich trong hoc ky
              select h.daotao_cocautochuc_id dv_id,
                     count(case when gs.idgiaovien is not null then 1 end) gv_co_lich,
                     count(*) gv_tong
              from nhansu_hosocanbo_v2 h
              join qh on qh.person_id = h.id and qh.qhld in ('OFFICIAL', 'VISITING_LECTURER')
              left join (select distinct idgiaovien from gvsem) gs on gs.idgiaovien = h.id
              left join chung_dulieudanhmuc tt on tt.id = h.tinhtrangnhansu_id
              where nvl(h.hieuluc, 1) = 1 and h.maso is not null and h.maso <> '01' and nvl(tt.ma, 'NS.TTNS.DLV') = 'NS.TTNS.DLV'
              group by h.daotao_cocautochuc_id
            )
            select c.id donvi_id, c.ten donvi, t.so_lop, t.so_lop_co_tkb, t.so_lop_chua_co_gv,
                   nvl(b.so_buoi, 0) so_buoi_tkb, nvl(b.so_tiet, 0) so_tiet_tkb, t.tong_luot_sv,
                   nvl(gh.so_gv_day, 0) so_gv_day,
                   nvl(g.gv_co_lich, 0) gv_khoa_co_lich, nvl(g.gv_tong, 0) gv_khoa,
                   round(100 * g.gv_co_lich / nullif(g.gv_tong, 0), 1) tyle_gv_co_lich_pct
            from theohp t
            join daotao_cocautochuc c on c.id = t.dv_id
            left join buoi b on b.dv_id = t.dv_id
            left join gvhp gh on gh.dv_id = t.dv_id
            left join gvdv g on g.dv_id = t.dv_id
            order by t.so_lop desc;
        ELSIF ParamKhoi = 'KL_KHOA' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            kh as (  -- ke hoach chi tiet KLGD con hieu luc thuoc ke hoach tong hop cua hoc ky
              select k.id, k.ten, k.hienthiconggianvien from klgd_kehoachchitiet k
              join klgd_tonghopkhoiluong th on th.id = k.klgd_tonghopkhoiluong_id and nvl(th.hieuluc, 1) = 1
              where nvl(k.hieuluc, 1) = 1 and th.daotao_thoigiandaotao_id in (select id from dot)
            ),
            lg as (  -- 1 dong = 1 buoi giang x 1 GV (nguon cua PKG_KLGV_V2_BAOCAO.LayDSTHTheoGiangVienTheoKH); loc khoa theo ho so GV
              select /*+ materialize */ d.id, d.klgd_kehoachchitiet_id, d.klgd_dulieu_id, d.nguoidung_id, d.giochuan, d.soluong, d.soluongthucte, d.err,
                     to_date(d.ngay default null on conversion error, 'dd/mm/yyyy') ngay_d,
                     h.daotao_cocautochuc_id dv_id
              from klgd_dulieu_lichgiang d
              left join nhansu_hosocanbo_v2 h on h.id = d.nguoidung_id
              where d.klgd_kehoachchitiet_id in (select id from kh)
                and (v_donvi is null or h.daotao_cocautochuc_id in (select id from dvx))
            ),
            lop as (  -- lop hoc phan cua hoc ky (de lay khoang ngay hoc ky theo TKB)
              select /*+ materialize */ l.id from tkb_lopmonhoc l
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            hkn as (  -- khoang ngay hoc ky theo TKB (phan vi 1% / 99%, bo ngay nhap nham nam)
              select /*+ materialize */ percentile_disc(0.01) within group (order by trunc(tt.ngaybatdau)) bd,
                     percentile_disc(0.99) within group (order by trunc(tt.ngayketthuc)) kt
              from tkb_thoigianhoc tt where tt.idlophocphan in (select id from lop)
            ),
            pv as (  -- pham vi da tong hop: ten ke hoach co du lieu + khoang ngay buoi giang (cung cach tinh voi KPI_KHOILUONG)
              select (select listagg(k.ten, '; ') within group (order by k.ten) from kh k
                      where exists (select 1 from lg where lg.klgd_kehoachchitiet_id = k.id))
                     || ' · buổi ' || to_char(n.tu, 'dd/mm/yyyy') || ' – ' || to_char(n.den, 'dd/mm/yyyy') pham_vi
              from (select min(lg.ngay_d) tu, max(lg.ngay_d) den from lg cross join hkn
                    where lg.ngay_d between hkn.bd - 14 and hkn.kt + 14) n
            )
            , gv as (select dv_id, nguoidung_id, sum(nvl(giochuan, 0)) gc, sum(nvl(soluong, 0)) tiet, count(distinct klgd_dulieu_id) so_lop
                        from lg group by dv_id, nguoidung_id)
            select gv.dv_id donvi_id, nvl(c.ten, '(Chưa gán đơn vị)') donvi,
                   count(*) so_gv,
                   sum(so_lop) so_luot_lop,
                   round(sum(gc), 1) tong_gio_chuan,
                   round(sum(tiet), 1) tong_tiet_tkb,
                   round(avg(gc), 1) gio_chuan_tb_gv,
                   round(max(gc), 1) gio_chuan_max_gv,
                   max(pv.pham_vi) pham_vi_tong_hop
            from gv left join daotao_cocautochuc c on c.id = gv.dv_id
            cross join pv
            group by gv.dv_id, c.ten
            order by tong_gio_chuan desc;
        ELSIF ParamKhoi = 'KL_PHANBO' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            kh as (  -- ke hoach chi tiet KLGD con hieu luc thuoc ke hoach tong hop cua hoc ky
              select k.id, k.ten, k.hienthiconggianvien from klgd_kehoachchitiet k
              join klgd_tonghopkhoiluong th on th.id = k.klgd_tonghopkhoiluong_id and nvl(th.hieuluc, 1) = 1
              where nvl(k.hieuluc, 1) = 1 and th.daotao_thoigiandaotao_id in (select id from dot)
            ),
            lg as (  -- 1 dong = 1 buoi giang x 1 GV (nguon cua PKG_KLGV_V2_BAOCAO.LayDSTHTheoGiangVienTheoKH); loc khoa theo ho so GV
              select /*+ materialize */ d.id, d.klgd_kehoachchitiet_id, d.klgd_dulieu_id, d.nguoidung_id, d.giochuan, d.soluong, d.soluongthucte, d.err,
                     to_date(d.ngay default null on conversion error, 'dd/mm/yyyy') ngay_d,
                     h.daotao_cocautochuc_id dv_id
              from klgd_dulieu_lichgiang d
              left join nhansu_hosocanbo_v2 h on h.id = d.nguoidung_id
              where d.klgd_kehoachchitiet_id in (select id from kh)
                and (v_donvi is null or h.daotao_cocautochuc_id in (select id from dvx))
            ),
            lop as (  -- lop hoc phan cua hoc ky (de lay khoang ngay hoc ky theo TKB)
              select /*+ materialize */ l.id from tkb_lopmonhoc l
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            hkn as (  -- khoang ngay hoc ky theo TKB (phan vi 1% / 99%, bo ngay nhap nham nam)
              select /*+ materialize */ percentile_disc(0.01) within group (order by trunc(tt.ngaybatdau)) bd,
                     percentile_disc(0.99) within group (order by trunc(tt.ngayketthuc)) kt
              from tkb_thoigianhoc tt where tt.idlophocphan in (select id from lop)
            ),
            pv as (  -- pham vi da tong hop: ten ke hoach co du lieu + khoang ngay buoi giang (cung cach tinh voi KPI_KHOILUONG)
              select (select listagg(k.ten, '; ') within group (order by k.ten) from kh k
                      where exists (select 1 from lg where lg.klgd_kehoachchitiet_id = k.id))
                     || ' · buổi ' || to_char(n.tu, 'dd/mm/yyyy') || ' – ' || to_char(n.den, 'dd/mm/yyyy') pham_vi
              from (select min(lg.ngay_d) tu, max(lg.ngay_d) den from lg cross join hkn
                    where lg.ngay_d between hkn.bd - 14 and hkn.kt + 14) n
            )
            , gv as (select lg.nguoidung_id, max(qh.qhld) qhld, sum(nvl(lg.giochuan, 0)) gc
                        from lg left join qh on qh.person_id = lg.nguoidung_id group by lg.nguoidung_id),
            muc as (
              select 1 thutu, 'Dưới 50' muc, 0 tu, 50 den from dual union all
              select 2, '50 – <100', 50, 100 from dual union all
              select 3, '100 – <150', 100, 150 from dual union all
              select 4, '150 – <200', 150, 200 from dual union all
              select 5, '200 – <300', 200, 300 from dual union all
              select 6, 'Từ 300', 300, 1e9 from dual
            )
            select m.muc muc_gio_chuan, m.thutu,
                   count(gv.nguoidung_id) so_gv,
                   sum(case when gv.qhld = 'OFFICIAL' then 1 else 0 end) so_gv_cohuu,
                   sum(case when gv.qhld = 'VISITING_LECTURER' then 1 else 0 end) so_gv_thinhgiang,
                   sum(case when gv.nguoidung_id is not null and nvl(gv.qhld, 'X') not in ('OFFICIAL', 'VISITING_LECTURER') then 1 else 0 end) so_gv_khac,
                   round(nvl(sum(gv.gc), 0), 1) tong_gio_chuan,
                   max(pv.pham_vi) pham_vi_tong_hop
            from muc m left join gv on gv.gc >= m.tu and gv.gc < m.den
            cross join pv
            where exists (select 1 from gv)
            group by m.muc, m.thutu
            order by m.thutu;
        ELSIF ParamKhoi = 'KL_TOP_GV' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            kh as (  -- ke hoach chi tiet KLGD con hieu luc thuoc ke hoach tong hop cua hoc ky
              select k.id, k.ten, k.hienthiconggianvien from klgd_kehoachchitiet k
              join klgd_tonghopkhoiluong th on th.id = k.klgd_tonghopkhoiluong_id and nvl(th.hieuluc, 1) = 1
              where nvl(k.hieuluc, 1) = 1 and th.daotao_thoigiandaotao_id in (select id from dot)
            ),
            lg as (  -- 1 dong = 1 buoi giang x 1 GV (nguon cua PKG_KLGV_V2_BAOCAO.LayDSTHTheoGiangVienTheoKH); loc khoa theo ho so GV
              select /*+ materialize */ d.id, d.klgd_kehoachchitiet_id, d.klgd_dulieu_id, d.nguoidung_id, d.giochuan, d.soluong, d.soluongthucte, d.err,
                     to_date(d.ngay default null on conversion error, 'dd/mm/yyyy') ngay_d,
                     h.daotao_cocautochuc_id dv_id
              from klgd_dulieu_lichgiang d
              left join nhansu_hosocanbo_v2 h on h.id = d.nguoidung_id
              where d.klgd_kehoachchitiet_id in (select id from kh)
                and (v_donvi is null or h.daotao_cocautochuc_id in (select id from dvx))
            ),
            lop as (  -- lop hoc phan cua hoc ky (de lay khoang ngay hoc ky theo TKB)
              select /*+ materialize */ l.id from tkb_lopmonhoc l
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            hkn as (  -- khoang ngay hoc ky theo TKB (phan vi 1% / 99%, bo ngay nhap nham nam)
              select /*+ materialize */ percentile_disc(0.01) within group (order by trunc(tt.ngaybatdau)) bd,
                     percentile_disc(0.99) within group (order by trunc(tt.ngayketthuc)) kt
              from tkb_thoigianhoc tt where tt.idlophocphan in (select id from lop)
            ),
            pv as (  -- pham vi da tong hop: ten ke hoach co du lieu + khoang ngay buoi giang (cung cach tinh voi KPI_KHOILUONG)
              select (select listagg(k.ten, '; ') within group (order by k.ten) from kh k
                      where exists (select 1 from lg where lg.klgd_kehoachchitiet_id = k.id))
                     || ' · buổi ' || to_char(n.tu, 'dd/mm/yyyy') || ' – ' || to_char(n.den, 'dd/mm/yyyy') pham_vi
              from (select min(lg.ngay_d) tu, max(lg.ngay_d) den from lg cross join hkn
                    where lg.ngay_d between hkn.bd - 14 and hkn.kt + 14) n
            )
            , gv as (select nguoidung_id, max(dv_id) dv_id, sum(nvl(giochuan, 0)) gc, sum(nvl(soluong, 0)) tiet,
                               count(distinct klgd_dulieu_id) so_lop, count(*) so_buoi
                        from lg group by nguoidung_id)
            select * from (
              select h.maso, trim(h.hodem || ' ' || h.ten) ho_ten, nvl(c.ten, '(Chưa gán đơn vị)') donvi,
                     case qh.qhld when 'OFFICIAL' then 'Cơ hữu' when 'VISITING_LECTURER' then 'Thỉnh giảng' else 'Chưa khai QHLĐ' end loai_gv,
                     gv.so_lop, gv.so_buoi, round(gv.tiet, 1) tiet_tkb, round(gv.gc, 1) gio_chuan,
                     round(gv.gc / nullif(gv.tiet, 0), 2) he_so_bq,
                     rank() over (order by gv.gc desc) hang,
                     pv.pham_vi pham_vi_tong_hop
              from gv cross join pv
              left join nhansu_hosocanbo_v2 h on h.id = gv.nguoidung_id
              left join daotao_cocautochuc c on c.id = gv.dv_id
              left join qh on qh.person_id = gv.nguoidung_id
            ) where hang <= 15
            order by hang, ho_ten;
        ELSIF ParamKhoi = 'KL_XACNHAN' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            kh as (  -- moi ke hoach chi tiet KLGD hieu luc cua cac hoc ky den hoc ky dang chon
              select /*+ materialize */ k.id, k.ten, nvl(k.hienthiconggianvien, 0) hien, d.namhoc * 10 + d.hocky maky,
                     d.namhoc || '_' || (d.namhoc + 1) || '_' || d.hocky hocky
              from klgd_kehoachchitiet k
              join klgd_tonghopkhoiluong th on th.id = k.klgd_tonghopkhoiluong_id and nvl(th.hieuluc, 1) = 1
              join daotao_thoigiandaotao d on d.id = th.daotao_thoigiandaotao_id
              where nvl(k.hieuluc, 1) = 1
                and d.namhoc * 10 + d.hocky <= (select namhoc * 10 + hocky from kyx)
            ),
            lg as (
              select /*+ materialize */ d.id, d.klgd_kehoachchitiet_id kh_id, d.klgd_dulieu_id, d.nguoidung_id
              from klgd_dulieu_lichgiang d
              left join nhansu_hosocanbo_v2 h on h.id = d.nguoidung_id
              where d.klgd_kehoachchitiet_id in (select id from kh)
                and (v_donvi is null or h.daotao_cocautochuc_id in (select id from dvx))
            ),
            xn as (  -- hanh dong moi nhat cua moi khoa xac nhan (nhu PKG_KLGV_V2_XACNHAN / LayIdKLGD_PhanLoai_KQ_XacNhan)
              select /*+ materialize */ l.ma loai, x.dulieuxacnhan,
                     max(h.ma) keep (dense_rank last order by to_number(x.ngaytao_yyyymmddhh24missff3 default null on conversion error)) hanhdong
              from klgd_phanloai_kq_xacnhan x
              join chung_dulieudanhmuc l on l.id = x.loaixacnhan_id
              join chung_dulieudanhmuc h on h.id = x.hanhdong_id
              where substr(x.dulieuxacnhan, 33, 32) in (select id from kh)
              group by l.ma, x.dulieuxacnhan
            ),
            lop as (
              select l.kh_id, count(*) tong_lop,
                     sum(case when xd.hanhdong = 'DAOTAODONGY' then 1 else 0 end) lop_da_cong_bo
              from (select distinct kh_id, klgd_dulieu_id from lg) l
              left join xn xd on xd.loai = 'DAOTAO' and xd.dulieuxacnhan = l.klgd_dulieu_id || l.kh_id
              group by l.kh_id
            ),
            gvx as (
              select lg.kh_id, lg.nguoidung_id, count(*) so_buoi,
                     sum(case when xg.hanhdong = 'GVDONGY' then 1 else 0 end) buoi_dongy,
                     sum(case when xg.hanhdong = 'GVKDONGY' then 1 else 0 end) buoi_khong_dongy
              from lg left join xn xg on xg.loai = 'GV' and xg.dulieuxacnhan = lg.klgd_dulieu_id || lg.kh_id || lg.id
              group by lg.kh_id, lg.nguoidung_id
            ),
            g as (
              select kh_id, count(*) tong_gv, sum(so_buoi) tong_buoi_gv, sum(buoi_dongy) buoi_dong_y, sum(buoi_khong_dongy) buoi_khong_dong_y,
                     sum(case when buoi_dongy = so_buoi then 1 else 0 end) gv_xac_nhan_het,
                     sum(case when buoi_khong_dongy > 0 then 1 else 0 end) gv_co_khieu_nai
              from gvx group by kh_id
            )
            select kh.ten ke_hoach, kh.hocky,
                   case when kh.hien = 1 then 'Đã mở cho GV' else 'Chưa mở cho GV' end trang_thai,
                   lop.tong_lop, lop.lop_da_cong_bo, g.tong_gv, g.tong_buoi_gv, g.buoi_dong_y, g.buoi_khong_dong_y,
                   g.gv_xac_nhan_het, g.gv_co_khieu_nai,
                   round(100 * g.buoi_dong_y / nullif(g.tong_buoi_gv, 0), 1) tyle_buoi_dong_y_pct,
                   round(100 * lop.lop_da_cong_bo / nullif(lop.tong_lop, 0), 1) tyle_lop_cong_bo_pct
            from kh join lop on lop.kh_id = kh.id join g on g.kh_id = kh.id
            order by kh.maky desc, kh.ten;
        ELSIF ParamKhoi = 'KPI_DOINGU' THEN
            OPEN rs FOR
            with dv as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            td as (
              select p.person_id, min(p.capdo) capdo
              from (
                select ar.person_id, case dm.ma when 'PROFESSOR' then 1 when 'ASSOCIATE_PROFESSOR' then 2 end capdo
                from person_academic_rank ar join chung_dulieudanhmuc dm on dm.id = ar.academic_rank_code
                where ar.is_active = 1 and ar.is_current = 1
                union all
                select pe.person_id, case dm.ma when 'TIEN_SI' then 3 when 'THAC_SI' then 4
                                                when 'CHUYENKHOA_CAPI' then 5 when 'DUOC_SI_CHUYENKHOA2' then 5 else 6 end
                from person_education pe join chung_dulieudanhmuc dm on dm.id = pe.degree_code
                where pe.is_active = 1
              ) p
              where p.capdo is not null
              group by p.person_id
            ),
            -- 2 hoc ky gan nhat: hoc ky hien tai + hoc ky chinh lien truoc (khong phu thuoc bo loc hoc ky)
            ky2 as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id in (AICREATE_DB_CHUNG.HocKyHienTai, AICREATE_DB_CHUNG.HocKyTruoc(AICREATE_DB_CHUNG.HocKyHienTai))
            ),
            dot2 as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join ky2 on ky2.namhoc = t.namhoc and ky2.hocky = t.hocky),
            lop2 as (
              select /*+ materialize */ l.id from tkb_lopmonhoc l
              where l.iddot in (select id from dot2) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            day2 as (  -- GV co ten tren lich hoc / phan cong cua lop (nhu PKG_DANGKYHOC_CHUNG.LayGiangVienIdTheoLopHocPhan)
              select /*+ materialize */ g.idgiaovien id from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
              join tkb_lichhocgiaovien g on g.idlichhoc = tl.id where tt.idlophocphan in (select id from lop2)
              union
              select p.idgiaovien from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lop2)
              union
              select p.idgiaovien from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lop2) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            ),
            cb as (
              select a.id,
                     case qh.qhld when 'OFFICIAL' then 'CH' when 'VISITING_LECTURER' then 'TG' end loai,
                     case when upper(a.maso) like 'TG%' or upper(a.maso) like 'CTG%' then 1 else 0 end ma_tg,
                     case when a.id in (select id from day2 where id is not null) then 1 else 0 end co_lich,
                     nvl(td.capdo, 9) capdo
              from nhansu_hosocanbo_v2 a
              left join chung_dulieudanhmuc tt on tt.id = a.tinhtrangnhansu_id
              left join qh on qh.person_id = a.id
              left join td on td.person_id = a.id
              where nvl(a.hieuluc, 1) = 1
                and a.maso is not null and a.maso <> '01'
                and nvl(tt.ma, 'NS.TTNS.DLV') = 'NS.TTNS.DLV'
                and (v_donvi is null or a.daotao_cocautochuc_id in (select id from dv))
            ),
            sv as (  -- SV dang hoc: cung dinh nghia quan so voi trang Nguoi hoc (nganh chinh, lop hien hanh)
              select count(distinct ct.core_person_id) sv_danghoc
              from core_person_study_class s
              join core_person_study ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
              join core_person_study_track tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id = ct.daotao_tochucchuongtrinh_id
              join chung_dulieudanhmuc dm on dm.id = ct.study_status_id and dm.ma = 'DANGHOC'
              where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1
                and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1
                and (v_donvi is null or t.daotao_khoaquanly_id in (select id from dv))
            ),
            t as (
              select count(*) tong_canbo,
                     sum(case when loai = 'CH' then 1 else 0 end) gv_cohuu,
                     sum(case when loai = 'TG' then 1 else 0 end) gv_thinhgiang,
                     sum(case when loai is null then 1 else 0 end) canbo_khac,
                     sum(case when loai is null and ma_tg = 1 then 1 else 0 end) gv_ma_tg_chua_khai_qhld,
                     sum(case when loai = 'CH' and co_lich = 1 then 1 else 0 end) gv_cohuu_co_lich_2hk,
                     sum(case when loai = 'TG' and co_lich = 1 then 1 else 0 end) gv_thinhgiang_co_lich_2hk,
                     sum(case when loai is null and co_lich = 1 then 1 else 0 end) canbo_khac_co_lich_2hk,
                     sum(case when loai = 'CH' and capdo = 1 then 1 else 0 end) gs_cohuu,
                     sum(case when loai = 'CH' and capdo = 2 then 1 else 0 end) pgs_cohuu,
                     sum(case when loai = 'CH' and capdo = 3 then 1 else 0 end) ts_cohuu,
                     sum(case when loai = 'CH' and capdo <= 3 then 1 else 0 end) ts_tro_len_cohuu,
                     sum(case when loai = 'CH' and capdo <= 3 and co_lich = 1 then 1 else 0 end) ts_tro_len_cohuu_co_lich,
                     sum(case when loai = 'CH' and capdo = 4 then 1 else 0 end) ths_cohuu,
                     sum(case when loai = 'TG' and capdo <= 3 then 1 else 0 end) ts_tro_len_thinhgiang
              from cb
            )
            select t.tong_canbo, t.gv_cohuu, t.gv_thinhgiang, t.gv_cohuu + t.gv_thinhgiang tong_gv, t.canbo_khac,
                   t.tong_canbo - t.gv_thinhgiang canbo_khong_tinh_thinhgiang,
                   t.gv_ma_tg_chua_khai_qhld,
                   (select listagg(namhoc || '_' || (namhoc + 1) || '_' || hocky, ', ') within group (order by namhoc, hocky) from ky2) hk_gan_nhat,
                   t.gv_cohuu_co_lich_2hk, t.gv_thinhgiang_co_lich_2hk, t.canbo_khac_co_lich_2hk,
                   round(100 * t.gv_cohuu_co_lich_2hk / nullif(t.gv_cohuu, 0), 1) tyle_cohuu_co_lich_pct,
                   t.gs_cohuu, t.pgs_cohuu, t.ts_cohuu, t.ts_tro_len_cohuu, t.ts_tro_len_cohuu_co_lich, t.ths_cohuu, t.ts_tro_len_thinhgiang,
                   round(100 * t.ts_tro_len_cohuu / nullif(t.gv_cohuu, 0), 1) tyle_ts_tro_len_cohuu,
                   round(100 * t.ts_tro_len_cohuu_co_lich / nullif(t.gv_cohuu_co_lich_2hk, 0), 1) tyle_ts_cohuu_co_lich_pct,
                   round(100 * t.gv_cohuu / nullif(t.gv_cohuu + t.gv_thinhgiang, 0), 1) tyle_cohuu_pct,
                   sv.sv_danghoc,
                   round(sv.sv_danghoc / nullif(t.gv_cohuu, 0), 1) sv_tren_gv_cohuu,
                   round(sv.sv_danghoc / nullif(t.gv_cohuu_co_lich_2hk, 0), 1) sv_tren_gv_cohuu_co_lich,
                   round(sv.sv_danghoc / nullif(t.gv_cohuu + t.gv_thinhgiang, 0), 1) sv_tren_gv_tatca
            from t cross join sv;
        ELSIF ParamKhoi = 'KPI_GIANGDAY' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            kyt as (  -- ky so sanh: HK1/HK2 -> hoc ky chinh lien truoc; HK3 (he) -> HK3 nam truoc (khong so he voi ky chinh)
              select /*+ materialize */ kyx.namhoc - 1 namhoc, 3 hocky from kyx where kyx.hocky = 3
              union all
              select t.namhoc, t.hocky from daotao_thoigiandaotao t cross join kyx
              where kyx.hocky <> 3 and t.id = (select AICREATE_DB_CHUNG.HocKyTruoc(id) from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dott as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyt on kyt.namhoc = t.namhoc and kyt.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            lop as (
              select /*+ materialize */ l.id, l.idsttnhom
              from tkb_lopmonhoc l join daotao_hocphan h on h.id = l.idhocphan
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            rut as (  -- rut hoc phan (RTP) trong hoc ky
              select /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
              from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id = r.dangky_lophocphan_id
              where r.daotao_thoigiandaotao_id in (select id from dot)
            ),
            ss as (  -- si so = SV dang ky tru SV da rut hoc phan (cung dinh nghia trang Dao tao)
              select /*+ materialize */ d.dangky_lophocphan_id idlop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id = d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv = d.qlsv_nguoihoc_id and rut.lop = d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv = d.qlsv_nguoihoc_id and rut.nhom = lop.idsttnhom)
              group by d.dangky_lophocphan_id
            ),
            lich as (
              select /*+ materialize */ x.*,
                     case when x.ngay_dau > x.ngayketthuc then 0 else floor((x.ngayketthuc - x.ngay_dau) / 7) + 1 end so_buoi,
                     case when x.ngay_dau > least(x.ngayketthuc, trunc(sysdate)) then 0
                          else floor((least(x.ngayketthuc, trunc(sysdate)) - x.ngay_dau) / 7) + 1 end so_buoi_dadien_ra
              from (
                select tl.id idlich, tt.idlophocphan idlop, tl.sotiet, trunc(tt.ngayketthuc) ngayketthuc,
                       trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau, 'IW')) + 7, 7) ngay_dau
                from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
                where tt.idlophocphan in (select id from lop)
              ) x
            ),
            lichgv as (select /*+ materialize */ lich.idlich, lich.idlop, lich.so_buoi, lich.sotiet, g.idgiaovien
                       from lich join tkb_lichhocgiaovien g on g.idlichhoc = lich.idlich),
            gvpc as (  -- nhu PKG_DANGKYHOC_CHUNG.LayGiangVienIdTheoLopHocPhan: phan cong cap lop + phan cong khoang thoi gian chua co lich
              select p.idlophocphan idlop, p.idgiaovien from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lop)
              union
              select tt.idlophocphan, p.idgiaovien from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lop) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            ),
            gvall as (select /*+ materialize */ idlop, idgiaovien from lichgv union select idlop, idgiaovien from gvpc),
            gvds as (select g.idgiaovien, max(qh.qhld) qhld from gvall g left join qh on qh.person_id = g.idgiaovien group by g.idgiaovien),
            tietgv as (select sum(l.so_buoi * l.sotiet) tiet,
                              sum(case when qh.qhld = 'OFFICIAL' then l.so_buoi * l.sotiet else 0 end) tiet_ch,
                              sum(case when qh.qhld = 'VISITING_LECTURER' then l.so_buoi * l.sotiet else 0 end) tiet_tg
                       from lichgv l left join qh on qh.person_id = l.idgiaovien),
            lopt as (
              select /*+ materialize */ l.id
              from tkb_lopmonhoc l join daotao_hocphan h on h.id = l.idhocphan
              where l.iddot in (select id from dott) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            gvt as (
              select g.idgiaovien from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
              join tkb_lichhocgiaovien g on g.idlichhoc = tl.id where tt.idlophocphan in (select id from lopt)
              union
              select p.idgiaovien from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lopt)
              union
              select p.idgiaovien from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lopt) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            )
            select (select namhoc || '_' || (namhoc + 1) || '_' || hocky from kyx) hocky,
                   (select namhoc || '_' || (namhoc + 1) || '_' || hocky from kyt) hocky_truoc,
                   (select count(*) from lop) so_lop_hp,
                   -- ky so sanh: bo trong neu du lieu TKB ky do chua day du (< 30% so lop ky nay, vd HK1 2025_2026 chi co 54 lop)
                   case when (select count(*) from lopt) >= 0.3 * (select count(*) from lop) then (select count(*) from lopt) end so_lop_hp_truoc,
                   (select count(*) from ss where sosv > 0) so_lop_co_sv,
                   (select sum(sosv) from ss) tong_luot_sv,
                   (select count(distinct idlop) from lich) so_lop_co_tkb,
                   (select count(*) from lop where id not in (select idlop from gvall)) so_lop_chua_co_gv,
                   (select count(*) from ss where sosv > 0 and idlop not in (select idlop from gvall)) so_lop_co_sv_chua_co_gv,
                   (select count(*) from gvds) so_gv_giangday,
                   case when (select count(*) from lopt) >= 0.3 * (select count(*) from lop) then (select count(*) from gvt) end so_gv_giangday_truoc,
                   (select count(*) from gvds where qhld = 'OFFICIAL') so_gv_cohuu_giangday,
                   (select count(*) from gvds where qhld = 'VISITING_LECTURER') so_gv_thinhgiang_giangday,
                   (select count(*) from gvds where qhld is null or qhld not in ('OFFICIAL', 'VISITING_LECTURER')) so_gv_chua_co_qhld,
                   (select sum(so_buoi) from lich) tong_buoi_tkb,
                   (select sum(so_buoi * sotiet) from lich) tong_tiet_tkb,
                   (select sum(so_buoi_dadien_ra) from lich) buoi_da_dien_ra,
                   round(100 * (select sum(so_buoi_dadien_ra) from lich) / nullif((select sum(so_buoi) from lich), 0), 1) tiendo_giangday_pct,
                   round(100 * (select tiet_tg from tietgv) / nullif((select tiet from tietgv), 0), 1) tyle_tiet_thinhgiang_pct,
                   round(100 * (select tiet_ch from tietgv) / nullif((select tiet from tietgv), 0), 1) tyle_tiet_cohuu_pct
            from dual;
        ELSIF ParamKhoi = 'KPI_KHOILUONG' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            kh as (  -- ke hoach chi tiet KLGD con hieu luc thuoc ke hoach tong hop cua hoc ky
              select k.id, k.ten, k.hienthiconggianvien from klgd_kehoachchitiet k
              join klgd_tonghopkhoiluong th on th.id = k.klgd_tonghopkhoiluong_id and nvl(th.hieuluc, 1) = 1
              where nvl(k.hieuluc, 1) = 1 and th.daotao_thoigiandaotao_id in (select id from dot)
            ),
            lg as (  -- 1 dong = 1 buoi giang x 1 GV (nguon cua PKG_KLGV_V2_BAOCAO.LayDSTHTheoGiangVienTheoKH); loc khoa theo ho so GV
              select /*+ materialize */ d.id, d.klgd_kehoachchitiet_id, d.klgd_dulieu_id, d.nguoidung_id, d.giochuan, d.soluong, d.soluongthucte, d.err,
                     to_date(d.ngay default null on conversion error, 'dd/mm/yyyy') ngay_d,
                     h.daotao_cocautochuc_id dv_id
              from klgd_dulieu_lichgiang d
              left join nhansu_hosocanbo_v2 h on h.id = d.nguoidung_id
              where d.klgd_kehoachchitiet_id in (select id from kh)
                and (v_donvi is null or h.daotao_cocautochuc_id in (select id from dvx))
            ),
            lop as (  -- lop hoc phan cua hoc ky (cung dieu kien voi muc Giang day)
              select /*+ materialize */ l.id
              from tkb_lopmonhoc l
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
            ),
            hkn as (  -- khoang ngay hoc ky theo TKB (bo ngay nhap nham nam: lay phan vi 1% / 99%)
              select /*+ materialize */ percentile_disc(0.01) within group (order by trunc(tt.ngaybatdau)) bd,
                     percentile_disc(0.99) within group (order by trunc(tt.ngayketthuc)) kt
              from tkb_thoigianhoc tt where tt.idlophocphan in (select id from lop)
            ),
            tkb as (  -- tiet TKB x GV cua ca hoc ky (GV thuoc pham vi loc) -> biet ke hoach KLGD da tong hop duoc bao nhieu % hoc ky
              select /*+ materialize */ sum(case when x.ngay_dau > x.kt then 0 else (floor((x.kt - x.ngay_dau) / 7) + 1) * x.sotiet end) tiet
              from (
                select tl.sotiet, trunc(tt.ngayketthuc) kt,
                       trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau, 'IW')) + 7, 7) ngay_dau
                from tkb_thoigianhoc tt
                join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
                join tkb_lichhocgiaovien g on g.idlichhoc = tl.id
                left join nhansu_hosocanbo_v2 h on h.id = g.idgiaovien
                where tt.idlophocphan in (select id from lop)
                  and (v_donvi is null or h.daotao_cocautochuc_id in (select id from dvx))
              ) x
            ),
            lgn as (  -- ngay buoi giang trong khoang hoc ky (bo dong nhap nham nam)
              select lg.ngay_d from lg cross join hkn
              where lg.ngay_d between hkn.bd - 14 and hkn.kt + 14
            ),
            khd as (select k.id, k.ten, case when exists (select 1 from lg where lg.klgd_kehoachchitiet_id = k.id) then 1 else 0 end co from kh k)
            , gv as (select lg.nguoidung_id, max(qh.qhld) qhld, sum(nvl(lg.giochuan, 0)) gc
                        from lg left join qh on qh.person_id = lg.nguoidung_id group by lg.nguoidung_id)
            select (select namhoc || '_' || (namhoc + 1) || '_' || hocky from kyx) hocky,
                   (select listagg(ten, '; ') within group (order by ten) from kh) ke_hoach,
                   (select count(*) from kh) so_ke_hoach,
                   (select count(*) from khd where co = 1) so_ke_hoach_co_du_lieu,
                   (select listagg(ten, '; ') within group (order by ten) from khd where co = 1) ke_hoach_co_du_lieu,
                   (select listagg(ten, '; ') within group (order by ten) from khd where co = 0) ke_hoach_chua_co_du_lieu,
                   (select to_char(min(ngay_d), 'dd/mm/yyyy') from lgn) tong_hop_tu_ngay,
                   (select to_char(max(ngay_d), 'dd/mm/yyyy') from lgn) tong_hop_den_ngay,
                   (select tiet from tkb) tiet_tkb_gv_ca_hocky,
                   round(100 * (select sum(nvl(soluong, 0)) from lg) / nullif((select tiet from tkb), 0), 1) tyle_da_tong_hop_pct,
                   case when (select count(*) from lg) = 0 then 0
                        when (select count(*) from khd where co = 0) = 0
                         and (select max(ngay_d) from lgn) >= (select kt from hkn) - 7 then 1 else 0 end du_hoc_ky,
                   (select max(nvl(hienthiconggianvien, 0)) from kh) da_mo_cho_gv,
                   case when (select count(*) from kh) = 0 then 'Học kỳ chưa có kế hoạch khối lượng giảng dạy'
                        when (select count(*) from lg) = 0 then 'Kế hoạch khối lượng chưa tổng hợp dữ liệu'
                        when (select max(nvl(hienthiconggianvien, 0)) from kh) = 1 then 'Đã mở cho giảng viên xác nhận'
                        else 'Đang tổng hợp, chưa mở cho giảng viên' end trang_thai,
                   (select count(*) from gv) so_gv,
                   (select count(*) from gv where qhld = 'OFFICIAL') so_gv_cohuu,
                   (select count(*) from gv where qhld = 'VISITING_LECTURER') so_gv_thinhgiang,
                   (select count(distinct klgd_dulieu_id) from lg) so_lop,
                   (select count(*) from lg) so_buoi_gv,
                   (select round(sum(nvl(giochuan, 0)), 1) from lg) tong_gio_chuan,
                   (select round(sum(gc), 1) from gv where qhld = 'OFFICIAL') gio_chuan_cohuu,
                   (select round(sum(gc), 1) from gv where qhld = 'VISITING_LECTURER') gio_chuan_thinhgiang,
                   (select round(sum(nvl(soluong, 0)), 1) from lg) tong_tiet_theo_tkb,
                   (select round(sum(nvl(soluongthucte, 0)), 1) from lg) tong_tiet_thuc_te,
                   (select round(avg(gc), 1) from gv) gio_chuan_tb_gv,
                   (select round(avg(gc), 1) from gv where qhld = 'OFFICIAL') gio_chuan_tb_gv_cohuu,
                   (select round(max(gc), 1) from gv) gio_chuan_max_gv,
                   (select count(*) from lg where giochuan is null or err is not null) buoi_can_ra_soat,
                   (select count(*) from lg where giochuan is null and err is null) buoi_chua_co_gio_chuan,
                   (select count(*) from lg where err is not null) buoi_loi_cong_thuc
            from dual;
        ELSIF ParamKhoi = 'LICH_TUAN' THEN
            OPEN rs FOR
            with ng as (select trunc(nvl(to_date(v_tungay default null on conversion error, 'dd/mm/yyyy'), sysdate), 'IW') tuan_bd from dual),
            ngay as (select ng.tuan_bd + level - 1 d from ng connect by level <= 7),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            b as (
              select ngay.d, tl.id idlich, tl.idphonghoc,
                     case when tl.tietbatdau <= nvl(hx.tiethocsang, 6) then 'S'
                          when tl.tietbatdau <= nvl(hx.tiethocsang, 6) + nvl(hx.tiethocchieu, 6) then 'C' else 'T' end buoi
              from ngay
              join tkb_thoigianhoc tt on ngay.d between trunc(tt.ngaybatdau) and trunc(tt.ngayketthuc)
              join tkb_lichhoc tl on tl.idthoigianhoc = tt.id and tl.thu = (ngay.d - trunc(ngay.d, 'IW')) + 2
              join tkb_lopmonhoc l on l.id = tt.idlophocphan and nvl(l.lopxoa, 0) = 0
                   and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
              join daotao_hocphan h on h.id = l.idhocphan
              left join tkb_hinhthucxep hx on hx.id = tl.idhinhthucxep
              where (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            gvn as (select b.d, count(distinct g.idgiaovien) so_gv from b join tkb_lichhocgiaovien g on g.idlichhoc = b.idlich group by b.d)
            select case (ngay.d - trunc(ngay.d, 'IW')) when 6 then 'CN' else 'T' || ((ngay.d - trunc(ngay.d, 'IW')) + 2) end
                     || ' ' || to_char(ngay.d, 'dd/mm') || case when ngay.d = trunc(sysdate) then ' (hôm nay)' end ngay_hien_thi,
                   to_char(ngay.d, 'dd/mm/yyyy') ngay,
                   case when ngay.d = trunc(sysdate) then 1 else 0 end la_hom_nay,
                   count(b.idlich) so_buoi,
                   sum(case when b.buoi = 'S' then 1 else 0 end) buoi_sang,
                   sum(case when b.buoi = 'C' then 1 else 0 end) buoi_chieu,
                   sum(case when b.buoi = 'T' then 1 else 0 end) buoi_toi,
                   count(distinct b.idphonghoc) so_phong,
                   max(nvl(gvn.so_gv, 0)) so_gv
            from ngay left join b on b.d = ngay.d left join gvn on gvn.d = ngay.d
            group by ngay.d order by ngay.d;
        ELSIF ParamKhoi = 'LOP_CHUA_GV' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            lop as (
              select /*+ materialize */ l.id, l.malop, l.tenlop, l.idhocphan, l.idsttnhom, h.thuocbomon_id dv_id
              from tkb_lopmonhoc l join daotao_hocphan h on h.id = l.idhocphan
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            rut as (  -- rut hoc phan (RTP) trong hoc ky
              select /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
              from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id = r.dangky_lophocphan_id
              where r.daotao_thoigiandaotao_id in (select id from dot)
            ),
            ss as (  -- si so = SV dang ky tru SV da rut hoc phan (cung dinh nghia trang Dao tao)
              select /*+ materialize */ d.dangky_lophocphan_id idlop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id = d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv = d.qlsv_nguoihoc_id and rut.lop = d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv = d.qlsv_nguoihoc_id and rut.nhom = lop.idsttnhom)
              group by d.dangky_lophocphan_id
            ),
            lich as (
              select /*+ materialize */ x.*,
                     case when x.ngay_dau > x.ngayketthuc then 0 else floor((x.ngayketthuc - x.ngay_dau) / 7) + 1 end so_buoi
              from (
                select tl.id idlich, tt.idlophocphan idlop, tl.sotiet, trunc(tt.ngaybatdau) ngaybatdau, trunc(tt.ngayketthuc) ngayketthuc,
                       trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau, 'IW')) + 7, 7) ngay_dau
                from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
                where tt.idlophocphan in (select id from lop)
              ) x
            )
            , gvlich as (select distinct lich.idlop from lich join tkb_lichhocgiaovien g on g.idlichhoc = lich.idlich),
            gvpc as (  -- nhu PKG_DANGKYHOC_CHUNG.LayGiangVienIdTheoLopHocPhan: phan cong cap lop + phan cong khoang thoi gian chua co lich
              select p.idlophocphan idlop from tkb_pclophocphangiaovien p where p.idlophocphan in (select id from lop)
              union
              select tt.idlophocphan from tkb_thoigianhoc tt join tkb_pcthoigianhocgiaovien p on p.idthoigianhoc = tt.id
              where tt.idlophocphan in (select id from lop) and not exists (select 1 from tkb_lichhoc tl where tl.idthoigianhoc = tt.id)
            ),
            tg as (select idlop, min(ngaybatdau) ngay_bd, max(ngayketthuc) ngay_kt, sum(so_buoi) so_buoi from lich group by idlop)
            select * from (
              select lop.malop, hp.ma ma_hp, hp.ten ten_hp, c.ten donvi_quanly,
                     nvl(ss.sosv, 0) si_so,
                     case when tg.idlop is not null then 1 else 0 end co_tkb,
                     to_char(tg.ngay_bd, 'dd/mm/yyyy') ngay_bd, to_char(tg.ngay_kt, 'dd/mm/yyyy') ngay_kt, nvl(tg.so_buoi, 0) so_buoi,
                     case when tg.ngay_bd is null then 'Chưa xếp TKB'
                          when tg.ngay_bd > trunc(sysdate) then 'Chưa bắt đầu'
                          when tg.ngay_kt < trunc(sysdate) then 'Đã kết thúc' else 'Đang học' end tinh_trang,
                     count(*) over () tong_so_lop, sum(nvl(ss.sosv, 0)) over () tong_luot_sv,
                     sum(case when tg.idlop is null then 1 else 0 end) over () tong_lop_chua_tkb
              from lop
              join daotao_hocphan hp on hp.id = lop.idhocphan
              left join daotao_cocautochuc c on c.id = lop.dv_id
              left join tg on tg.idlop = lop.id
              left join ss on ss.idlop = lop.id
              where lop.id not in (select idlop from gvlich) and lop.id not in (select idlop from gvpc)
                and nvl(ss.sosv, 0) > 0
              order by si_so desc, co_tkb desc, lop.malop
            ) where rownum <= 50;
        ELSIF ParamKhoi = 'TRINHDO' THEN
            OPEN rs FOR
            with dv as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            qh as (
              select e.person_id, max(d.ma) qhld
              from core_employment e join chung_dulieudanhmuc d on d.id = e.employment_type_code
              where e.is_active = 1
                and (e.effective_from is null or to_date(e.effective_from default null on conversion error, 'dd/mm/yyyy') <= trunc(sysdate))
                and (e.effective_to is null or to_date(e.effective_to default null on conversion error, 'dd/mm/yyyy') >= trunc(sysdate))
              group by e.person_id
            ),
            td as (
              select p.person_id, min(p.capdo) capdo
              from (
                select ar.person_id, case dm.ma when 'PROFESSOR' then 1 when 'ASSOCIATE_PROFESSOR' then 2 end capdo
                from person_academic_rank ar join chung_dulieudanhmuc dm on dm.id = ar.academic_rank_code
                where ar.is_active = 1 and ar.is_current = 1
                union all
                select pe.person_id, case dm.ma when 'TIEN_SI' then 3 when 'THAC_SI' then 4
                                                when 'CHUYENKHOA_CAPI' then 5 when 'DUOC_SI_CHUYENKHOA2' then 5 else 6 end
                from person_education pe join chung_dulieudanhmuc dm on dm.id = pe.degree_code
                where pe.is_active = 1
              ) p
              where p.capdo is not null
              group by p.person_id
            ),
            cb as (
              select a.id,
                     case qh.qhld when 'OFFICIAL' then 'CH' when 'VISITING_LECTURER' then 'TG' end loai,
                     nvl(td.capdo, 9) capdo
              from nhansu_hosocanbo_v2 a
              left join chung_dulieudanhmuc tt on tt.id = a.tinhtrangnhansu_id
              left join qh on qh.person_id = a.id
              left join td on td.person_id = a.id
              where nvl(a.hieuluc, 1) = 1
                and a.maso is not null and a.maso <> '01'
                and nvl(tt.ma, 'NS.TTNS.DLV') = 'NS.TTNS.DLV'
                and (v_donvi is null or a.daotao_cocautochuc_id in (select id from dv))
            )
            select case capdo when 1 then 'Giáo sư' when 2 then 'Phó giáo sư' when 3 then 'Tiến sĩ' when 4 then 'Thạc sĩ'
                              when 5 then 'Chuyên khoa' when 6 then 'Đại học' else 'Chưa cập nhật' end trinhdo,
                   capdo,
                   sum(case when loai = 'CH' then 1 else 0 end) gv_cohuu,
                   sum(case when loai = 'TG' then 1 else 0 end) gv_thinhgiang,
                   count(*) tong_gv
            from cb
            where loai is not null
            group by capdo
            order by capdo;
        ELSIF ParamKhoi = 'XUHUONG_TUAN' THEN
            OPEN rs FOR
            with hk as (select /*+ materialize */ nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) id from dual),
            kyx as (
              select /*+ materialize */ t.namhoc, t.hocky from daotao_thoigiandaotao t where t.id = (select id from hk)
            ),
            dot as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join kyx on kyx.namhoc = t.namhoc and kyx.hocky = t.hocky),
            dvx as (
              select c.id from daotao_cocautochuc c
              start with c.id = v_donvi connect by prior c.id = c.daotao_cocautochuc_cha_id
            ),
            lop as (
              select /*+ materialize */ l.id, l.malop, l.tenlop, l.idhocphan, l.sothuctedangkyhoc, h.thuocbomon_id dv_id
              from tkb_lopmonhoc l join daotao_hocphan h on h.id = l.idhocphan
              where l.iddot in (select id from dot) and nvl(l.lopxoa, 0) = 0
                and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (v_donvi is null or h.thuocbomon_id in (select id from dvx))
            ),
            lich as (
              select /*+ materialize */ x.*,
                     case when x.ngay_dau > x.ngayketthuc then 0 else floor((x.ngayketthuc - x.ngay_dau) / 7) + 1 end so_buoi
              from (
                select tl.id idlich, tt.idlophocphan idlop, tl.sotiet, trunc(tt.ngaybatdau) ngaybatdau, trunc(tt.ngayketthuc) ngayketthuc,
                       trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau, 'IW')) + 7, 7) ngay_dau
                from tkb_thoigianhoc tt join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
                where tt.idlophocphan in (select id from lop)
              ) x
            )
            , k as (select level - 1 k from dual connect by level <= 60),
            buoi as (
              select lich.idlich, lich.sotiet, lich.ngay_dau + 7 * k.k ngay
              from lich join k on k.k < lich.so_buoi
            ),
            gvb as (
              select trunc(b.ngay, 'IW') tuan, count(distinct g.idgiaovien) so_gv
              from buoi b join tkb_lichhocgiaovien g on g.idlichhoc = b.idlich
              group by trunc(b.ngay, 'IW')
            )
            select to_char(w.tuan, 'dd/mm') || '–' || to_char(w.tuan + 6, 'dd/mm') tuan,
                   to_char(w.tuan, 'dd/mm/yyyy') tuan_bat_dau,
                   'Tuần ' || to_char(w.tuan, 'IW') tuan_iso,
                   w.so_buoi, w.so_tiet, nvl(gvb.so_gv, 0) so_gv,
                   case when w.tuan = trunc(sysdate, 'IW') then 1 else 0 end la_tuan_nay
            from (select trunc(ngay, 'IW') tuan, count(*) so_buoi, sum(sotiet) so_tiet from buoi group by trunc(ngay, 'IW') having count(*) >= 3) w
            left join gvb on gvb.tuan = w.tuan
            order by w.tuan;
        ELSE
            ParamErr := 'Khong co khoi NHANSU.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc NHANSU.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_NHANSU;
