create or replace package body AICREATE_DB_HETHONG is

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
        IF ParamKhoi = 'CANHBAO_DANGNHAP_SAI' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            fl as (
              select /*+ materialize */ upper(trim(l.nguoidung_id)) tk_go, l.thoigian, l.diachimaytramtruycap ip
              from chung_luucachoatdongvaohethong l, k
              where l.hoatdong = 'LOGINPASSFAIL' and l.thoigian >= k.tu and l.thoigian < k.den),
            tkg as (select distinct tk_go from fl),
            em as (select upper(trim(u.email)) em, min(u.id) id from tbl_stu_user u where u.email is not null group by upper(trim(u.email))),
            nm as (select upper(trim(u.name)) nm, min(u.id) id from tbl_stu_user u group by upper(trim(u.name))),
            mp as (
              select tkg.tk_go, nvl(nvl(n1.id, n2.id), em.id) user_id
              from tkg
              left join nm n1 on n1.nm = tkg.tk_go
              left join nm n2 on n1.id is null and n2.nm = regexp_replace(tkg.tk_go, '@EAUT\.EDU\.VN$', '')
              left join em on em.em = tkg.tk_go),
            g as (
              select mp.user_id, count(*) so_lan_sai, count(distinct fl.ip) so_ip, max(fl.thoigian) lan_sai_cuoi
              from fl join mp on mp.tk_go = fl.tk_go
              where mp.user_id is not null
              group by mp.user_id
              having count(*) >= 5),
            dvx as (
              select g.user_id,
                     (select max(c.daotao_khoaquanly_id) from core_person_study s join daotao_tochucchuongtrinh c on c.id = s.daotao_tochucchuongtrinh_id
                       where s.core_person_id = g.user_id and s.is_current = 1) khoa_sv,
                     (select max(h.daotao_cocautochuc_id) from nhansu_hosocanbo_v2 h where h.id = g.user_id) dv_cb
              from g),
            tp as ( select * from (
              select g.*, dvx.khoa_sv, dvx.dv_cb
              from g join dvx on dvx.user_id = g.user_id
              where (v_donvi is null or dvx.khoa_sv = v_donvi or dvx.dv_cb = v_donvi)
              order by g.so_lan_sai desc, g.lan_sai_cuoi desc
            ) where rownum <= 20),
            r as (
              select tp.*, u.name ten_tk, u.fullname ho_ten,
                     (select max(s.thoigian) from chung_luucachoatdongvaohethong s
                       where s.nguoidung_id = tp.user_id and s.hoatdong = 'LOGINSUCESS') lan_tc_cuoi,
                     (select count(*) from nhansu_hosocanbo_v2 h where h.id = tp.user_id and rownum = 1) la_cb,
                     (select count(*) from dual where exists (select 1 from core_person_study s where s.core_person_id = tp.user_id)
                                                   or exists (select 1 from qlsv_nguoihoc q where q.id = tp.user_id)) la_sv
              from tp join tbl_stu_user u on u.id = tp.user_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ r.ten_tk tai_khoan, nvl(r.ho_ten, '-') ho_ten,
                   case when r.dv_cb is not null or r.la_cb = 1 then 'Cán bộ'
                        when r.khoa_sv is not null or r.la_sv = 1 then 'Sinh viên'
                        when regexp_like(r.ten_tk, '^[0-9]+G$') then 'Phụ huynh'
                        else 'Tài khoản hệ thống' end loai_tai_khoan,
                   nvl(c.ten, '-') don_vi,
                   r.so_lan_sai, r.so_ip,
                   to_char(to_date(r.lan_sai_cuoi,'yyyymmddhh24miss'),'dd/mm/yyyy hh24:mi') lan_sai_cuoi,
                   case when r.lan_tc_cuoi is null then 'Chưa từng'
                        else to_char(to_date(r.lan_tc_cuoi,'yyyymmddhh24miss'),'dd/mm/yyyy hh24:mi') end lan_dang_nhap_tc_cuoi,
                   case when r.lan_tc_cuoi is null or r.lan_tc_cuoi < r.lan_sai_cuoi then 'Chưa vào lại được'
                        else 'Đã đăng nhập lại' end tinh_trang
            from r left join daotao_cocautochuc c on c.id = nvl(r.khoa_sv, r.dv_cb)
            order by r.so_lan_sai desc, r.lan_sai_cuoi desc;
        ELSIF ParamKhoi = 'CB_THEODONVI' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            cb as (
              select h.id, h.daotao_cocautochuc_id dv_id
              from nhansu_hosocanbo_v2 h
              where nvl(h.hieuluc,1) = 1
                and exists (select 1 from tbl_stu_user u where u.id = h.id and u.trangthai = 1)
                and (v_donvi is null or h.daotao_cocautochuc_id = v_donvi)),
            dn as (select /*+ materialize */ distinct case when l.hoatdong = 'LOGINSUCESS' then l.nguoidung_id end id from chung_luucachoatdongvaohethong l, k
                   where case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu and case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.den),
            dd as (select /*+ materialize */ distinct c.nguoitao_id id from qlsv_nguoihoc_chuyencan_lichsu c, k
                   where c.ngaytao >= k.tu and c.ngaytao < k.den and nvl2(c.err, 1, 0) = 0),
            nd as (  -- chi thao tac nhap/sua/xoa that (bang con ghi nhieu dong vet tinh diem)
                   select /*+ materialize */ distinct case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.nguoitao_id end id from nhan_diem_nguoihoc_lichsu n, k
                   where case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu and case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end < k.den),
            xn as (  -- xac nhan hoan thanh / mo khoa (khong tinh cong bo diem: 02/12/2026 co dot ghi hang loat)
                   select /*+ materialize */ distinct x.nguoitao_id id from diem_xacnhan x, k
                   where x.ngaytao >= k.tu and x.ngaytao < k.den
                     and x.hanhdong_id in (select d.id from chung_dulieudanhmuc d where d.ma like 'HOANTHANH%' or d.ma like 'MOKHOA%')),
            kh as (  -- dang ky hoc ho, xem thong bao (de tong khop o "Can bo co hoat dong" va bang theo doi tuong)
                   select /*+ materialize */ x.nguoithuchien_id id from dangky_tructiep_lichsu1 x, k where x.ngaytao >= k.tu and x.ngaytao < k.den
                   union select v.nguoitao_id from tintuc_bangtin_luotxem v, k where v.ngaytao >= k.tu and v.ngaytao < k.den),
            ngu as (  -- ho so chua tung co dau vet nao tren he thong (moi thoi diem): dang nhap web, diem danh, nhap diem, xac nhan diem,
                      -- dang ky hoc ho, mo thong bao. Do bang index NGUOIDUNG_ID / NGUOITAO_ID / NGUOITHUCHIEN_ID (khong doc bang).
              select /*+ materialize */ cb.id from cb
              where not exists (select 1 from chung_luucachoatdongvaohethong l where l.nguoidung_id = cb.id)
                and not exists (select 1 from qlsv_nguoihoc_chuyencan_lichsu c where c.nguoitao_id = cb.id)
                and not exists (select 1 from nhan_diem_nguoihoc_lichsu n where n.nguoitao_id = cb.id)
                and not exists (select 1 from diem_xacnhan x where x.nguoitao_id = cb.id)
                and not exists (select 1 from dangky_tructiep_lichsu1 d where d.nguoithuchien_id = cb.id)
                and not exists (select 1 from tintuc_bangtin_luotxem v where v.nguoitao_id = cb.id)),
            x as (
              select cb.dv_id, nvl2(dn.id,1,0) co_dn, nvl2(dd.id,1,0) co_dd, nvl2(nd.id,1,0) co_nd, nvl2(xn.id,1,0) co_xn,
                     nvl2(ngu.id,1,0) chua_tung_hd,
                     case when dn.id is not null or dd.id is not null or nd.id is not null or xn.id is not null or kh.id is not null then 1 else 0 end co_hd
              from cb left join dn on dn.id = cb.id left join dd on dd.id = cb.id left join nd on nd.id = cb.id
                      left join xn on xn.id = cb.id left join kh on kh.id = cb.id left join ngu on ngu.id = cb.id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ x.dv_id, nvl(c.ten, '(Chưa gán đơn vị)') ten_don_vi,
                   count(*) cb_co_tai_khoan, sum(x.co_hd) cb_hoat_dong,
                   round(100 * sum(x.co_hd) / count(*), 1) tyle_hoat_dong,
                   sum(x.co_dn) cb_dang_nhap_web, sum(x.co_dd) cb_diem_danh, sum(x.co_nd) cb_nhap_diem, sum(x.co_xn) cb_xac_nhan_diem,
                   sum(x.chua_tung_hd) cb_chua_tung_hoat_dong
            from x left join daotao_cocautochuc c on c.id = x.dv_id
            group by x.dv_id, c.ten
            order by 4 desc, 3 desc;
        ELSIF ParamKhoi = 'DANGNHAP_THEOGIO' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den, d_den - d_tu + 1 so_ngay from ts),
            gio as (select level - 1 gio from dual connect by level <= 24),
            dv as (
              -- nguoi thuoc khoa/don vi (rong khi khong loc): SV theo khoa cua CTDT (= quan so), can bo theo don vi. Materialize + hash join de ke hoach on dinh voi bind (tranh NL lap lai view).
              select /*+ materialize */ id from (
                select s.core_person_id id from core_person_study s join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                 where v_donvi is not null and s.is_current = 1 and nvl(s.is_active,1) = 1 and t.daotao_khoaquanly_id = v_donvi
                union
                select h.id from nhansu_hosocanbo_v2 h where v_donvi is not null and h.daotao_cocautochuc_id = v_donvi)),
            lg as (
              select to_number(substr(l.thoigian,9,2)) gio, l.nguoidung_id
              from chung_luucachoatdongvaohethong l, k
              where v_donvi is null and l.hoatdong = 'LOGINSUCESS' and l.thoigian >= k.tu and l.thoigian < k.den
              union all
              select /*+ leading(d) use_hash(l) */ to_number(substr(l.thoigian,9,2)), l.nguoidung_id
              from dv d join chung_luucachoatdongvaohethong l on l.nguoidung_id = d.id
              where l.hoatdong = 'LOGINSUCESS' and l.thoigian >= (select tu from k) and l.thoigian < (select den from k))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ lpad(gio.gio,2,'0') || 'h' khung_gio,
                   count(lg.gio) luot_dang_nhap,
                   round(count(lg.gio) / max(k.so_ngay), 1) tb_moi_ngay,
                   count(distinct lg.nguoidung_id) nguoi_dung
            from gio cross join k left join lg on lg.gio = gio.gio
            group by gio.gio
            order by gio.gio;
        ELSIF ParamKhoi = 'DANGNHAP_THEONGAY' THEN
            OPEN rs FOR
            with ts as (
              select greatest(nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29),
                              nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 91) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            ngay as (select ts.d_tu + level - 1 ngay from ts connect by level <= ts.d_den - ts.d_tu + 1),
            dv as (
              -- nguoi thuoc khoa/don vi (rong khi khong loc): SV theo khoa cua CTDT (= quan so), can bo theo don vi. Materialize + hash join de ke hoach on dinh voi bind (tranh NL lap lai view).
              select /*+ materialize */ id from (
                select s.core_person_id id from core_person_study s join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                 where v_donvi is not null and s.is_current = 1 and nvl(s.is_active,1) = 1 and t.daotao_khoaquanly_id = v_donvi
                union
                select h.id from nhansu_hosocanbo_v2 h where v_donvi is not null and h.daotao_cocautochuc_id = v_donvi)),
            nm as (
              select /*+ materialize */ nm from (
                select upper(u.name) nm from tbl_stu_user u where u.id in (select id from dv)
                union
                select upper(u.name) || '@EAUT.EDU.VN' from tbl_stu_user u where u.id in (select id from dv))),
            lg as (
              select l.hoatdong, l.nguoidung_id, substr(l.thoigian,1,8) ng
              from chung_luucachoatdongvaohethong l, k
              where v_donvi is null and l.thoigian >= k.tu and l.thoigian < k.den
              union all
              select /*+ leading(d) use_hash(l) */ l.hoatdong, l.nguoidung_id, substr(l.thoigian,1,8)
              from dv d join chung_luucachoatdongvaohethong l on l.nguoidung_id = d.id
              where l.hoatdong = 'LOGINSUCESS' and l.thoigian >= (select tu from k) and l.thoigian < (select den from k)
              union all
              select /*+ leading(n) use_hash(l) */ l.hoatdong, l.nguoidung_id, substr(l.thoigian,1,8)
              from nm n join chung_luucachoatdongvaohethong l on upper(trim(l.nguoidung_id)) = n.nm
              where l.hoatdong = 'LOGINPASSFAIL' and l.thoigian >= (select tu from k) and l.thoigian < (select den from k))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(ngay.ngay,'dd/mm') ngay,
                   to_char(ngay.ngay,'dd/mm/yyyy') ngay_day_du,
                   decode(ngay.ngay - trunc(ngay.ngay,'IW'), 0,'Thứ 2',1,'Thứ 3',2,'Thứ 4',3,'Thứ 5',4,'Thứ 6',5,'Thứ 7','Chủ nhật') thu,
                   count(case when lg.hoatdong = 'LOGINSUCESS' then 1 end) luot_thanh_cong,
                   count(case when lg.hoatdong = 'LOGINPASSFAIL' then 1 end) luot_that_bai,
                   count(distinct case when lg.hoatdong = 'LOGINSUCESS' then lg.nguoidung_id end) nguoi_dung
            from ngay left join lg on lg.ng = to_char(ngay.ngay,'yyyymmdd')
            group by ngay.ngay
            order by ngay.ngay;
        ELSIF ParamKhoi = 'DANGNHAP_THEOTHANG' THEN
            OPEN rs FOR
            with k0 as (
              -- 12 thang gan nhat; nhat ky dang nhap van hanh that tu 03/2026 (truoc do chi co du lieu thu nghiem)
              select greatest(add_months(trunc(sysdate,'MM'), -11), date '2026-03-01') th_dau from dual),
            k as (select to_char(th_dau,'yyyymmdd') tu, th_dau from k0),
            thang as (select add_months(k.th_dau, level - 1) th from k connect by level <= months_between(trunc(sysdate,'MM'), k.th_dau) + 1),
            dv as (
              -- nguoi thuoc khoa/don vi (rong khi khong loc): SV theo khoa cua CTDT (= quan so), can bo theo don vi. Materialize + hash join de ke hoach on dinh voi bind (tranh NL lap lai view).
              select /*+ materialize */ id from (
                select s.core_person_id id from core_person_study s join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                 where v_donvi is not null and s.is_current = 1 and nvl(s.is_active,1) = 1 and t.daotao_khoaquanly_id = v_donvi
                union
                select h.id from nhansu_hosocanbo_v2 h where v_donvi is not null and h.daotao_cocautochuc_id = v_donvi)),
            nm as (
              select /*+ materialize */ nm from (
                select upper(u.name) nm from tbl_stu_user u where u.id in (select id from dv)
                union
                select upper(u.name) || '@EAUT.EDU.VN' from tbl_stu_user u where u.id in (select id from dv))),
            lg as (
              select l.hoatdong, l.nguoidung_id, substr(l.thoigian,1,6) th
              from chung_luucachoatdongvaohethong l, k
              where v_donvi is null and l.thoigian >= k.tu
              union all
              select /*+ leading(d) use_hash(l) */ l.hoatdong, l.nguoidung_id, substr(l.thoigian,1,6)
              from dv d join chung_luucachoatdongvaohethong l on l.nguoidung_id = d.id
              where l.hoatdong = 'LOGINSUCESS' and l.thoigian >= (select tu from k)
              union all
              select /*+ leading(n) use_hash(l) */ l.hoatdong, l.nguoidung_id, substr(l.thoigian,1,6)
              from nm n join chung_luucachoatdongvaohethong l on upper(trim(l.nguoidung_id)) = n.nm
              where l.hoatdong = 'LOGINPASSFAIL' and l.thoigian >= (select tu from k))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(thang.th,'mm/yyyy') thang,
                   count(case when lg.hoatdong = 'LOGINSUCESS' then 1 end) luot_thanh_cong,
                   count(case when lg.hoatdong = 'LOGINPASSFAIL' then 1 end) luot_that_bai,
                   count(distinct case when lg.hoatdong = 'LOGINSUCESS' then lg.nguoidung_id end) nguoi_dung_trong_thang,
                   round(100 * count(case when lg.hoatdong = 'LOGINPASSFAIL' then 1 end) / nullif(count(lg.hoatdong), 0), 1) tyle_that_bai
            from thang left join lg on lg.th = to_char(thang.th,'yyyymm')
            group by thang.th
            order by thang.th;
        ELSIF ParamKhoi = 'GIAODICH_SO' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den,
                         to_char(d_tu - (d_den - d_tu + 1),'yyyymmdd') tu_truoc from ts),
            -- moi bang nhat ky chi doc 1 lan cho ca ky nay + ky truoc (dem co dieu kien), thay vi 3 cau con / bang (12-12: 4,2 s -> ~1,5 s)
            hdx as (select /*+ materialize */ d.id from chung_dulieudanhmuc d where d.ma like 'HOANTHANH%'),
            dn as (
              select /*+ materialize */ count(case when case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu then 1 end) a,
                     count(distinct case when case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu then case when l.hoatdong = 'LOGINSUCESS' then l.nguoidung_id end end) b,
                     count(case when case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.tu then 1 end) c
              from chung_luucachoatdongvaohethong l, k
              where case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu_truoc and case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.den),
            dk as (
              select /*+ materialize index(x AICREATE_IX_DKLS1_NGAY_NTH) */ count(case when x.ngaytao >= k.tu then 1 end) a,
                     count(distinct case when x.ngaytao >= k.tu then x.qlsv_nguoihoc_id end) b,
                     count(case when x.ngaytao < k.tu then 1 end) c
              from dangky_tructiep_lichsu1 x, k
              where x.ngaytao >= k.tu_truoc and x.ngaytao < k.den and nvl2(x.err, 1, 0) = 0 and x.nguoithuchien_id = x.qlsv_nguoihoc_id),
            dd as (
              select /*+ materialize */ count(case when c.ngaytao >= k.tu then 1 end) a,
                     count(distinct case when c.ngaytao >= k.tu then c.nguoitao_id end) b,
                     count(case when c.ngaytao < k.tu then 1 end) c
              from qlsv_nguoihoc_chuyencan_lichsu c, k
              where c.ngaytao >= k.tu_truoc and c.ngaytao < k.den and nvl2(c.err, 1, 0) = 0),
            nd as (
              -- chi dong thao tac that cua nguoi dung: bang NHAN_DIEM_NGUOIHOC_LICHSU con ghi kem nhieu dong vet tinh diem (Nhan_..., Tinh_Diem_...)
              select /*+ materialize */ count(case when case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu then 1 end) a,
                     count(distinct case when case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu then case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.nguoitao_id end end) b,
                     count(case when case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end < k.tu then 1 end) c
              from nhan_diem_nguoihoc_lichsu n, k
              where case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu_truoc and case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end < k.den),
            xn as (
              select /*+ materialize index(x IDX_3389) */ count(case when x.ngaytao >= k.tu then 1 end) a,
                     count(distinct case when x.ngaytao >= k.tu then x.nguoitao_id end) b,
                     count(case when x.ngaytao < k.tu then 1 end) c
              from diem_xacnhan x, k
              where x.ngaytao >= k.tu_truoc and x.ngaytao < k.den and x.hanhdong_id in (select id from hdx)),
            tt0 as (
              -- MASINHVIEN co 3 dang: Id nguoi (32), ma SV (8, tbl_stu_user.NAME), CCCD tan SV (12, PERSON_IDENTIFIER) -> quy ve Id nguoi de dem nguoi
              select t.ngaythanhtoandonhang ngaytao,
                     case when length(t.masinhvien) = 32 then t.masinhvien
                          when length(t.masinhvien) = 12 then (select max(p.person_id) from person_identifier p where p.identifier_no = t.masinhvien)
                          else (select max(u.id) from tbl_stu_user u where upper(trim(u.name)) = upper(trim(t.masinhvien))) end pid
              from thanhtoan_donhang t, k
              where t.tinhtranggachno = 1 and t.ngaythanhtoandonhang >= k.tu_truoc and t.ngaythanhtoandonhang < k.den),
            tt as (
              select /*+ materialize */ count(case when tt0.ngaytao >= k.tu then 1 end) a,
                     count(distinct case when tt0.ngaytao >= k.tu then tt0.pid end) b,
                     count(case when tt0.ngaytao < k.tu then 1 end) c
              from tt0, k),
            xem as (
              select /*+ materialize */ count(case when v.ngaytao >= k.tu then 1 end) a,
                     count(distinct case when v.ngaytao >= k.tu then v.nguoitao_id end) b,
                     count(case when v.ngaytao < k.tu then 1 end) c
              from tintuc_bangtin_luotxem v, k
              where v.ngaytao >= k.tu_truoc and v.ngaytao < k.den),
            g as (
              select 1 thu_tu, 'Đăng nhập hệ thống qua trang web' hoat_dong, 'Cổng cán bộ / Cổng SV cũ' phan_he, a so_luot, b so_nguoi, c so_luot_ky_truoc from dn
              union all select 2, 'SV tự đăng ký / hủy / đổi lớp học phần (thành công)', 'Đăng ký học', a, b, c from dk
              union all select 3, 'Điểm danh trực tuyến (lượt ghi nhận chuyên cần thành công)', 'Chuyên cần', a, b, c from dd
              union all select 4, 'Nhập / sửa / xóa điểm thành phần (lượt theo sinh viên)', 'Quản lý điểm', a, b, c from nd
              union all select 5, 'Xác nhận hoàn thành nhập điểm / điểm danh / điểm thi', 'Quản lý điểm', a, b, c from xn
              union all select 6, 'Thanh toán học phí trực tuyến thành công', 'Tài chính', a, b, c from tt
              union all select 7, 'Lượt mở xem chi tiết thông báo của trường', 'Tin tức - Thông báo', a, b, c from xem)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ g.thu_tu, g.hoat_dong, g.phan_he, g.so_luot, g.so_nguoi, g.so_luot_ky_truoc,
                   round(100 * (g.so_luot - g.so_luot_ky_truoc) / nullif(g.so_luot_ky_truoc, 0), 1) tang_giam_pct
            from g
            order by g.thu_tu;
        ELSIF ParamKhoi = 'GV_DUNGLOP' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     least(nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            lich as (  -- buoi giang theo TKB (quy uoc giong mang NHANSU / TKB_ENGINE.LAYNGAYTHEOTHUTRONGKHOANG); bo lop da xoa / lop co chu HUY
              select /*+ materialize */ tl.id idlich,
                     trunc(tt.ngaybatdau) + mod((tl.thu - 2) - (trunc(tt.ngaybatdau) - trunc(tt.ngaybatdau,'IW')) + 7, 7) ngay_dau,
                     trunc(tt.ngayketthuc) ngayketthuc
              from tkb_thoigianhoc tt
              join tkb_lichhoc tl on tl.idthoigianhoc = tt.id
              join tkb_lopmonhoc l on l.id = tt.idlophocphan and nvl(l.lopxoa,0) = 0
                   and not regexp_like(upper(l.tenlop || ' ' || l.malop), '(^|[^[:alpha:]])(HUY|HỦY|HUỶ)([^[:alpha:]]|$)'),
                   ts
              where trunc(tt.ngaybatdau) <= ts.d_den and trunc(tt.ngayketthuc) >= ts.d_tu),
            gv as (  -- giang vien co it nhat 1 buoi day theo TKB trong ky (tinh den hom nay)
              select /*+ materialize */ distinct g.idgiaovien id
              from lich join tkb_lichhocgiaovien g on g.idlichhoc = lich.idlich, ts
              where lich.ngay_dau + 7 * ceil(greatest(ts.d_tu - lich.ngay_dau, 0) / 7) <= least(lich.ngayketthuc, ts.d_den)),
            cb as (
              select h.id, h.daotao_cocautochuc_id dv_id
              from nhansu_hosocanbo_v2 h join gv on gv.id = h.id
              where (v_donvi is null or h.daotao_cocautochuc_id = v_donvi)),
            dd as (select /*+ materialize */ distinct c.nguoitao_id id from qlsv_nguoihoc_chuyencan_lichsu c, k
                   where c.ngaytao >= k.tu and c.ngaytao < k.den and nvl2(c.err, 1, 0) = 0),
            nd as (select /*+ materialize */ distinct case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.nguoitao_id end id from nhan_diem_nguoihoc_lichsu n, k
                   where case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu and case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end < k.den),
            xn as (select /*+ materialize */ distinct x.nguoitao_id id from diem_xacnhan x, k
                   where x.ngaytao >= k.tu and x.ngaytao < k.den
                     and x.hanhdong_id in (select d.id from chung_dulieudanhmuc d where d.ma like 'HOANTHANH%' or d.ma like 'MOKHOA%')),
            dn as (select /*+ materialize */ distinct case when l.hoatdong = 'LOGINSUCESS' then l.nguoidung_id end id from chung_luucachoatdongvaohethong l, k
                   where case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu and case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.den),
            x as (
              select cb.dv_id, nvl2(dd.id,1,0) co_dd, nvl2(nd.id,1,0) co_nd, nvl2(xn.id,1,0) co_xn,
                     case when dd.id is not null or nd.id is not null or xn.id is not null or dn.id is not null then 1 else 0 end co_hd
              from cb left join dd on dd.id = cb.id left join nd on nd.id = cb.id
                      left join xn on xn.id = cb.id left join dn on dn.id = cb.id),
            r as (
              select grouping(x.dv_id) la_tong, x.dv_id,
                     count(*) gv_co_buoi_day, sum(x.co_dd) gv_diem_danh, sum(x.co_nd) gv_nhap_diem, sum(x.co_xn) gv_xac_nhan_diem,
                     sum(x.co_hd) gv_co_hoat_dong
              from x
              group by grouping sets ((), (x.dv_id)))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ r.la_tong, r.dv_id,
                   case when r.la_tong = 1 then case when v_donvi is null then 'Toàn trường' else 'Tổng đơn vị đang chọn' end
                        else nvl(c.ten, '(Chưa gán đơn vị)') end ten_don_vi,
                   r.gv_co_buoi_day, r.gv_diem_danh,
                   round(100 * r.gv_diem_danh / nullif(r.gv_co_buoi_day, 0), 1) tyle_diem_danh,
                   r.gv_nhap_diem, r.gv_xac_nhan_diem, r.gv_co_hoat_dong,
                   round(100 * r.gv_co_hoat_dong / nullif(r.gv_co_buoi_day, 0), 1) tyle_su_dung,
                   r.gv_co_buoi_day - r.gv_co_hoat_dong gv_chua_hoat_dong
            from r left join daotao_cocautochuc c on c.id = r.dv_id
            order by r.la_tong desc, r.gv_co_buoi_day desc, 3;
        ELSIF ParamKhoi = 'KPI_DANGNHAP' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (
              select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den,
                     to_char(d_tu - (d_den - d_tu + 1),'yyyymmdd') tu_truoc,
                     to_char(d_den - 6,'yyyymmdd') tu_7, to_char(d_den,'yyyymmdd') ngay_cuoi,
                     d_den - d_tu + 1 so_ngay, to_char(d_den,'dd/mm/yyyy') den_ngay
              from ts),
            dv as (
              -- nguoi thuoc khoa/don vi (rong khi khong loc): SV theo khoa cua CTDT (= quan so), can bo theo don vi. Materialize + hash join de ke hoach on dinh voi bind (tranh NL lap lai view).
              select /*+ materialize */ id from (
                select s.core_person_id id from core_person_study s join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                 where v_donvi is not null and s.is_current = 1 and nvl(s.is_active,1) = 1 and t.daotao_khoaquanly_id = v_donvi
                union
                select h.id from nhansu_hosocanbo_v2 h where v_donvi is not null and h.daotao_cocautochuc_id = v_donvi)),
            nm as (
              select /*+ materialize */ nm from (
                select upper(u.name) nm from tbl_stu_user u where u.id in (select id from dv)
                union
                select upper(u.name) || '@EAUT.EDU.VN' from tbl_stu_user u where u.id in (select id from dv))),
            lg as (
              select l.hoatdong, l.nguoidung_id, l.thoigian
              from chung_luucachoatdongvaohethong l, k
              where v_donvi is null and l.thoigian >= k.tu_truoc and l.thoigian < k.den
              union all
              select /*+ leading(d) use_hash(l) */ l.hoatdong, l.nguoidung_id, l.thoigian
              from dv d join chung_luucachoatdongvaohethong l on l.nguoidung_id = d.id
              where l.hoatdong = 'LOGINSUCESS' and l.thoigian >= (select tu_truoc from k) and l.thoigian < (select den from k)
              union all
              select /*+ leading(n) use_hash(l) */ l.hoatdong, l.nguoidung_id, l.thoigian
              from nm n join chung_luucachoatdongvaohethong l on upper(trim(l.nguoidung_id)) = n.nm
              where l.hoatdong = 'LOGINPASSFAIL' and l.thoigian >= (select tu_truoc from k) and l.thoigian < (select den from k))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ max(k.so_ngay) so_ngay, max(k.den_ngay) ngay_cuoi,
              count(case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian >= k.tu then 1 end) luot_dang_nhap,
              count(case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian <  k.tu then 1 end) luot_dang_nhap_ky_truoc,
              count(distinct case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian >= k.tu then lg.nguoidung_id end) nguoi_dung_dang_nhap,
              count(distinct case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian <  k.tu then lg.nguoidung_id end) nguoi_dung_ky_truoc,
              count(distinct case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian >= k.tu_7 then lg.nguoidung_id end) nguoi_dung_7_ngay,
              count(case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian >= k.ngay_cuoi then 1 end) luot_ngay_cuoi,
              count(distinct case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian >= k.ngay_cuoi then lg.nguoidung_id end) nguoi_dung_ngay_cuoi,
              round(count(case when lg.hoatdong = 'LOGINSUCESS' and lg.thoigian >= k.tu then 1 end) / max(k.so_ngay), 0) tb_luot_moi_ngay,
              count(case when lg.hoatdong = 'LOGINPASSFAIL' and lg.thoigian >= k.tu then 1 end) luot_that_bai,
              round(100 * count(case when lg.hoatdong = 'LOGINPASSFAIL' and lg.thoigian >= k.tu then 1 end)
                    / nullif(count(case when lg.thoigian >= k.tu then 1 end), 0), 1) tyle_that_bai,
              round(100 * count(case when lg.hoatdong = 'LOGINPASSFAIL' and lg.thoigian < k.tu then 1 end)
                    / nullif(count(case when lg.thoigian < k.tu then 1 end), 0), 1) tyle_that_bai_ky_truoc
            from lg cross join k;
        ELSIF ParamKhoi = 'KPI_SUDUNG' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (
              select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den,
                     to_char(d_tu - (d_den - d_tu + 1),'yyyymmdd') tu_truoc, d_den - d_tu + 1 so_ngay,
                     to_char(d_tu,'dd/mm/yyyy') tu_ngay, to_char(d_den,'dd/mm/yyyy') den_ngay
              from ts),
            sv as (
              -- SV dang hoc theo quan so chinh thuc (= mang NGUOIHOC / PKG_HOSOHOCVIEN_QUANSO): lop + track IS_PRIMARY, khoa = khoa cua CTDT
              select /*+ materialize */ distinct ct.core_person_id id
              from core_person_study_class s
              join core_person_study ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
              join core_person_study_track tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id = ct.daotao_tochucchuongtrinh_id
              join chung_dulieudanhmuc dm on dm.id = ct.study_status_id
              where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1 and dm.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
                and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or ct.daotao_hedaotao_id = v_he)),
            cb as (
              select h.id
              from nhansu_hosocanbo_v2 h
              where nvl(h.hieuluc,1) = 1
                and exists (select 1 from tbl_stu_user u where u.id = h.id and u.trangthai = 1)
                and (v_donvi is null or h.daotao_cocautochuc_id = v_donvi)),
            t0 as (
              -- don thanh toan da gach no ky nay + ky truoc; MASINHVIEN co 3 dang: Id nguoi (32), ma SV (8, tbl_stu_user.NAME), CCCD tan SV (12, PERSON_IDENTIFIER)
              select /*+ materialize */ t.ngaythanhtoandonhang, t.sotiendathanhtoan,
                     case when length(t.masinhvien) = 32 then t.masinhvien
                          when length(t.masinhvien) = 12 then (select max(p.person_id) from person_identifier p where p.identifier_no = t.masinhvien)
                          else (select max(u.id) from tbl_stu_user u where upper(trim(u.name)) = upper(trim(t.masinhvien))) end pid
              from thanhtoan_donhang t, k
              where t.tinhtranggachno = 1 and t.ngaythanhtoandonhang >= k.tu_truoc and t.ngaythanhtoandonhang < k.den),
            dn  as (select /*+ materialize */ distinct case when l.hoatdong = 'LOGINSUCESS' then l.nguoidung_id end id from chung_luucachoatdongvaohethong l, k
                    where case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu and case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.den),
            dk  as (select /*+ materialize index(x AICREATE_IX_DKLS1_NGAY_NTH) */ distinct x.nguoithuchien_id id from dangky_tructiep_lichsu1 x, k
                    where x.ngaytao >= k.tu and x.ngaytao < k.den),
            tt  as (select /*+ materialize */ distinct t0.pid id from t0, k where t0.ngaythanhtoandonhang >= k.tu and t0.pid is not null),
            xem as (select /*+ materialize */ distinct v.nguoitao_id id from tintuc_bangtin_luotxem v, k
                    where v.ngaytao >= k.tu and v.ngaytao < k.den),
            dd  as (select /*+ materialize */ distinct c.nguoitao_id id from qlsv_nguoihoc_chuyencan_lichsu c, k
                    where c.ngaytao >= k.tu and c.ngaytao < k.den and nvl2(c.err, 1, 0) = 0),
            nd  as (  -- chi thao tac nhap/sua/xoa that (bang con ghi nhieu dong vet tinh diem)
                    select /*+ materialize */ distinct case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.nguoitao_id end id from nhan_diem_nguoihoc_lichsu n, k
                    where case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu and case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end < k.den),
            xn  as (  -- xac nhan hoan thanh / mo khoa (khong tinh cong bo diem: 02/12/2026 co dot ghi hang loat 141.867 dong)
                    select /*+ materialize */ distinct x.nguoitao_id id from diem_xacnhan x, k
                    where x.ngaytao >= k.tu and x.ngaytao < k.den
                      and x.hanhdong_id in (select d.id from chung_dulieudanhmuc d where d.ma like 'HOANTHANH%' or d.ma like 'MOKHOA%')),
            app as (select distinct f.user_id id from user_fcm f),
            s as (
              select count(*) sv_dang_hoc,
                     count(case when dn.id is not null or dk.id is not null or tt.id is not null or xem.id is not null then 1 end) sv_co_su_dung,
                     count(dn.id) sv_dang_nhap_web, count(dk.id) sv_tu_dang_ky_hoc, count(tt.id) sv_thanh_toan_online,
                     count(xem.id) sv_xem_thong_bao, count(app.id) sv_co_app
              from sv left join dn on dn.id = sv.id left join dk on dk.id = sv.id
                      left join tt on tt.id = sv.id left join xem on xem.id = sv.id left join app on app.id = sv.id),
            c as (
              select count(*) cb_co_tai_khoan,
                     count(case when dn.id is not null or dd.id is not null or nd.id is not null or xn.id is not null
                                  or dk.id is not null or xem.id is not null then 1 end) cb_hoat_dong,
                     count(dn.id) cb_dang_nhap_web, count(dd.id) cb_diem_danh, count(nd.id) cb_nhap_diem, count(xn.id) cb_xac_nhan_diem
              from cb left join dn on dn.id = cb.id left join dd on dd.id = cb.id left join nd on nd.id = cb.id
                      left join xn on xn.id = cb.id left join dk on dk.id = cb.id left join xem on xem.id = cb.id),
            t1 as (
              -- loc khoa: nguoi nop co qua trinh hoc hien hanh thuoc CTDT cua khoa
              select t0.* from t0
              where v_donvi is null
                 or exists (select 1 from core_person_study s join daotao_tochucchuongtrinh c on c.id = s.daotao_tochucchuongtrinh_id
                            where s.core_person_id = t0.pid and s.is_current = 1 and nvl(s.is_active,1) = 1 and c.daotao_khoaquanly_id = v_donvi)),
            p as (
              select count(case when t.ngaythanhtoandonhang >= k.tu then 1 end) gd_thanh_toan,
                     nvl(sum(case when t.ngaythanhtoandonhang >= k.tu then t.sotiendathanhtoan end), 0) tien_thanh_toan,
                     count(distinct case when t.ngaythanhtoandonhang >= k.tu then t.pid end) sv_nop_online,
                     count(case when t.ngaythanhtoandonhang < k.tu then 1 end) gd_thanh_toan_ky_truoc,
                     nvl(sum(case when t.ngaythanhtoandonhang < k.tu then t.sotiendathanhtoan end), 0) tien_thanh_toan_ky_truoc
              from t1 t cross join k)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ k.so_ngay, k.tu_ngay, k.den_ngay,
                   s.sv_dang_hoc, s.sv_co_su_dung,
                   round(100 * s.sv_co_su_dung / nullif(s.sv_dang_hoc, 0), 1) tyle_sv_su_dung,
                   s.sv_dang_hoc - s.sv_co_su_dung sv_chua_su_dung,
                   s.sv_dang_nhap_web, s.sv_tu_dang_ky_hoc, s.sv_thanh_toan_online, s.sv_xem_thong_bao, s.sv_co_app,
                   round(100 * s.sv_tu_dang_ky_hoc / nullif(s.sv_dang_hoc, 0), 1) tyle_sv_tu_dang_ky,
                   c.cb_co_tai_khoan, c.cb_hoat_dong,
                   round(100 * c.cb_hoat_dong / nullif(c.cb_co_tai_khoan, 0), 1) tyle_cb_hoat_dong,
                   c.cb_dang_nhap_web, c.cb_diem_danh, c.cb_nhap_diem, c.cb_xac_nhan_diem,
                   p.gd_thanh_toan, p.tien_thanh_toan, p.sv_nop_online, p.gd_thanh_toan_ky_truoc, p.tien_thanh_toan_ky_truoc
            from k cross join s cross join c cross join p;
        ELSIF ParamKhoi = 'PHANQUYEN_TONGQUAN' THEN
            OPEN rs FOR
            with vt as (
              select r.id, r.mavaitro
              from chung_vaitro r
              where r.trangthai = '1'
                and r.mavaitro not in ('CSV', 'ApisCongSinhVien', 'ApisCongCanBo', 'ApisCongCanBo(admin)')),
            cb as (
              select h.id
              from nhansu_hosocanbo_v2 h
              where nvl(h.hieuluc,1) = 1
                and exists (select 1 from tbl_stu_user u where u.id = h.id and u.trangthai = 1)
                and (v_donvi is null or h.daotao_cocautochuc_id = v_donvi)),
            pr as (
              select pr.role_id, pr.person_id
              from core_person_role pr join vt on vt.id = pr.role_id
              where pr.is_active = 1
                and exists (select 1 from tbl_stu_user u where u.id = pr.person_id and u.trangthai = 1)  -- chi nguoi co tai khoan dang mo
                and (pr.effective_from is null or to_date(pr.effective_from,'dd/mm/yyyy') <= trunc(sysdate))
                and (pr.effective_to   is null or to_date(pr.effective_to,'dd/mm/yyyy')   >= trunc(sysdate))
                and (v_donvi is null or pr.person_id in (select id from cb))),
            cn as (
              select count(distinct p.function_id) so_cn
              from core_role_permission rp
                   join core_permission p on p.id = rp.permission_id and nvl(p.is_active,1) = 1
                   join chung_chucnang f on f.id = p.function_id and f.hieuluc = 1
                   join vt on vt.id = rp.role_id
              where nvl(rp.is_active,1) = 1)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select count(*) from vt) so_vai_tro_nghiep_vu,
                   (select count(distinct role_id) from pr) so_vai_tro_dang_gan,
                   (select count(*) from vt) - (select count(distinct role_id) from (
                      select pr2.role_id from core_person_role pr2 join vt on vt.id = pr2.role_id where pr2.is_active = 1)) so_vai_tro_chua_gan,
                   (select count(*) from pr) luot_gan_vai_tro,
                   (select count(*) from cb) cb_co_tai_khoan,
                   (select count(*) from cb where cb.id in (select person_id from pr)) cb_co_vai_tro_nghiep_vu,
                   (select count(distinct person_id) from pr) nguoi_co_vai_tro_nghiep_vu,
                   round(100 * (select count(*) from cb where cb.id in (select person_id from pr)) / nullif((select count(*) from cb), 0), 1) tyle_cb_co_vai_tro,
                   (select so_cn from cn) so_chuc_nang_duoc_gan,
                   (select count(*) from chung_chucnang f where f.hieuluc = 1) so_chuc_nang_hieu_luc
            from dual;
        ELSIF ParamKhoi = 'PHANQUYEN_VAITRO' THEN
            OPEN rs FOR select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            with pr as (
              select pr.role_id, pr.person_id
              from core_person_role pr
              where pr.is_active = 1
                and exists (select 1 from tbl_stu_user u where u.id = pr.person_id and u.trangthai = 1)  -- chi nguoi co tai khoan dang mo
                and (pr.effective_from is null or to_date(pr.effective_from,'dd/mm/yyyy') <= trunc(sysdate))
                and (pr.effective_to   is null or to_date(pr.effective_to,'dd/mm/yyyy')   >= trunc(sysdate))
                and (v_donvi is null or exists (select 1 from nhansu_hosocanbo_v2 h where h.id = pr.person_id
                                                 and h.daotao_cocautochuc_id = v_donvi))),
            cn as (
              select rp.role_id, count(distinct p.function_id) so_cn
              from core_role_permission rp
                   join core_permission p on p.id = rp.permission_id and nvl(p.is_active,1) = 1
                   join chung_chucnang f on f.id = p.function_id and f.hieuluc = 1
              where nvl(rp.is_active,1) = 1
              group by rp.role_id)
            select r.mavaitro ma_vai_tro, r.tenvaitro ten_vai_tro,
                   count(distinct pr.person_id) so_nguoi_dung,
                   nvl(max(cn.so_cn), 0) so_chuc_nang
            from pr join chung_vaitro r on r.id = pr.role_id
                 left join cn on cn.role_id = r.id
            where r.trangthai = '1'
              and r.mavaitro not in ('CSV', 'ApisCongSinhVien', 'ApisCongCanBo', 'ApisCongCanBo(admin)')
            group by r.mavaitro, r.tenvaitro
            order by 3 desc, 4 desc
            ) where rownum <= 20;
        ELSIF ParamKhoi = 'SV_THEOKHOA' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            sv as (
              -- SV dang hoc theo quan so chinh thuc (= mang NGUOIHOC / PKG_HOSOHOCVIEN_QUANSO): lop + track IS_PRIMARY, khoa = khoa cua CTDT
              select /*+ materialize */ distinct ct.core_person_id id, t.daotao_khoaquanly_id khoa_id
              from core_person_study_class s
              join core_person_study ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
              join core_person_study_track tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id = ct.daotao_tochucchuongtrinh_id
              join chung_dulieudanhmuc dm on dm.id = ct.study_status_id
              where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1 and dm.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
                and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or ct.daotao_hedaotao_id = v_he)),
            dn  as (select /*+ materialize */ distinct case when l.hoatdong = 'LOGINSUCESS' then l.nguoidung_id end id from chung_luucachoatdongvaohethong l, k
                    where case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu and case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.den),
            dk  as (select /*+ materialize */ distinct x.nguoithuchien_id id from dangky_tructiep_lichsu1 x, k
                    where x.ngaytao >= k.tu and x.ngaytao < k.den),
            tt  as (  -- MASINHVIEN co 3 dang: Id nguoi (32), ma SV (8, tbl_stu_user.NAME), CCCD tan SV (12, PERSON_IDENTIFIER)
                    select /*+ materialize */ distinct
                           case when length(t.masinhvien) = 32 then t.masinhvien
                                when length(t.masinhvien) = 12 then (select max(p.person_id) from person_identifier p where p.identifier_no = t.masinhvien)
                                else (select max(u.id) from tbl_stu_user u where upper(trim(u.name)) = upper(trim(t.masinhvien))) end id
                    from thanhtoan_donhang t, k
                    where t.tinhtranggachno = 1 and t.ngaythanhtoandonhang >= k.tu and t.ngaythanhtoandonhang < k.den),
            xem as (select /*+ materialize */ distinct v.nguoitao_id id from tintuc_bangtin_luotxem v, k
                    where v.ngaytao >= k.tu and v.ngaytao < k.den),
            x as (
              select sv.khoa_id,
                     case when dn.id is not null or dk.id is not null or tt.id is not null or xem.id is not null then 1 else 0 end co_dung,
                     nvl2(dn.id,1,0) co_dn, nvl2(dk.id,1,0) co_dk, nvl2(tt.id,1,0) co_tt, nvl2(xem.id,1,0) co_xem
              from sv left join dn on dn.id = sv.id left join dk on dk.id = sv.id
                      left join tt on tt.id = sv.id left join xem on xem.id = sv.id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ x.khoa_id, nvl(c.ten, '(Chưa gán khoa)') ten_khoa,
                   count(*) sv_dang_hoc, sum(x.co_dung) sv_co_su_dung,
                   count(*) - sum(x.co_dung) sv_chua_su_dung,
                   round(100 * sum(x.co_dung) / count(*), 1) tyle_su_dung,
                   sum(x.co_dn) sv_dang_nhap_web, sum(x.co_dk) sv_dang_ky_hoc, sum(x.co_tt) sv_thanh_toan_online, sum(x.co_xem) sv_xem_thong_bao
            from x left join daotao_cocautochuc c on c.id = x.khoa_id
            group by x.khoa_id, c.ten
            order by 3 desc;
        ELSIF ParamKhoi = 'TAIKHOAN_THEOLOAI' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            hd as (
              -- co hoat dong co ghi vet trong ky (cung nguon voi o "SV co su dung" / "Can bo co hoat dong"); moi nguon lay distinct truoc roi gop
              select /*+ materialize */ distinct id from (
                select distinct case when l.hoatdong = 'LOGINSUCESS' then l.nguoidung_id end id from chung_luucachoatdongvaohethong l, k where case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end >= k.tu and case when l.hoatdong = 'LOGINSUCESS' then l.thoigian end < k.den
                union all select /*+ index(x AICREATE_IX_DKLS1_NGAY_NTH) */ distinct x.nguoithuchien_id from dangky_tructiep_lichsu1 x, k where x.ngaytao >= k.tu and x.ngaytao < k.den
                union all select distinct case when length(t.masinhvien) = 32 then t.masinhvien
                                  when length(t.masinhvien) = 12 then (select max(p.person_id) from person_identifier p where p.identifier_no = t.masinhvien)
                                  else (select max(u.id) from tbl_stu_user u where upper(trim(u.name)) = upper(trim(t.masinhvien))) end
                      from thanhtoan_donhang t, k where t.tinhtranggachno = 1 and t.ngaythanhtoandonhang >= k.tu and t.ngaythanhtoandonhang < k.den
                union all select distinct v.nguoitao_id from tintuc_bangtin_luotxem v, k where v.ngaytao >= k.tu and v.ngaytao < k.den
                union all select distinct c.nguoitao_id from qlsv_nguoihoc_chuyencan_lichsu c, k where c.ngaytao >= k.tu and c.ngaytao < k.den and nvl2(c.err, 1, 0) = 0
                union all select distinct x.nguoitao_id from diem_xacnhan x, k where x.ngaytao >= k.tu and x.ngaytao < k.den
                        and x.hanhdong_id in (select d.id from chung_dulieudanhmuc d where d.ma like 'HOANTHANH%' or d.ma like 'MOKHOA%')
                union all select distinct case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.nguoitao_id end from nhan_diem_nguoihoc_lichsu n, k where case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end >= k.tu and case when n.ghichu in ('Nhap_Diem_NguoiHoc_ThanhPhan','Sua_Diem_NguoiHoc_ThanhPhan','Xoa_Diem_NguoiHoc_ThanhPhan') then n.ngaytao end < k.den)),
            svq as (
              -- SV dang hoc theo quan so chinh thuc (= mang NGUOIHOC): lop + track IS_PRIMARY, khoa = khoa cua CTDT
              select /*+ materialize */ distinct ct.core_person_id id, t.daotao_khoaquanly_id khoa_id
              from core_person_study_class s
              join core_person_study ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
              join core_person_study_track tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id and tr.daotao_hedaotao_id = ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id = ct.daotao_tochucchuongtrinh_id
              join chung_dulieudanhmuc dm on dm.id = ct.study_status_id
              where nvl(s.is_current,0) = 1 and nvl(s.is_active,0) = 1 and nvl(ct.is_current,0) = 1 and nvl(ct.is_active,0) = 1
                and nvl(tr.is_current,0) = 1 and nvl(tr.is_active,0) = 1 and nvl(tr.is_primary,0) = 1 and dm.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')),
            svdh as (select /*+ materialize */ distinct id from svq),
            svk as (
              select /*+ materialize */ id from (
                select s.core_person_id id from core_person_study s
                union select q.id from qlsv_nguoihoc q
                union select p.id from core_person p where p.initial_context_code = 'STUDENT')),
            cbs as (select /*+ materialize */ distinct h.id from nhansu_hosocanbo_v2 h),
            dv as (
              -- loc khoa: SV dang hoc theo khoa quan so; SV khac theo khoa CTDT cua qua trinh hoc hien hanh; can bo theo don vi cong tac
              select /*+ materialize */ id from (
                select q.id from svq q where v_donvi is not null and q.khoa_id = v_donvi
                union
                select s.core_person_id from core_person_study s join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                 where v_donvi is not null and s.is_current = 1 and nvl(s.is_active,1) = 1 and t.daotao_khoaquanly_id = v_donvi
                   and not exists (select 1 from svdh d where d.id = s.core_person_id)
                union
                select h.id from nhansu_hosocanbo_v2 h where v_donvi is not null and h.daotao_cocautochuc_id = v_donvi)),
            nguon as (
              select u.id, u.name, u.trangthai from tbl_stu_user u where v_donvi is null
              union all
              select /*+ leading(d) use_hash(u) */ u.id, u.name, u.trangthai from dv d join tbl_stu_user u on u.id = d.id),
            u as (
              select /*+ leading(n) use_hash(cbs svdh svk) */ n.id, n.trangthai,
                     case when cbs.id is not null then 'CANBO'
                          when svdh.id is not null then 'SV_DANGHOC'
                          when svk.id is not null then 'SV_KHAC'
                          when regexp_like(n.name, '^[0-9]+G$') then 'PHUHUYNH'
                          else 'KHAC' end loai
              from nguon n left join cbs on cbs.id = n.id left join svdh on svdh.id = n.id left join svk on svk.id = n.id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4')  leading(u) use_hash(f hd) */ u.loai ma_loai,
                   decode(u.loai, 'SV_DANGHOC', 'Sinh viên đang học', 'SV_KHAC', 'Sinh viên đã tốt nghiệp / thôi học / bảo lưu / chưa xếp lớp',
                                  'PHUHUYNH', 'Phụ huynh (tài khoản gia đình SV)', 'CANBO', 'Cán bộ, giảng viên',
                                  'Tài khoản hệ thống (ngân hàng, khách)') loai_tai_khoan,
                   count(*) tong_tk,
                   sum(case when u.trangthai = 1 then 1 else 0 end) tk_dang_mo,
                   count(hd.id) tk_hoat_dong,
                   round(100 * count(hd.id) / count(*), 1) tyle_hoat_dong,
                   count(f.user_id) tk_co_app,
                   round(100 * count(f.user_id) / count(*), 1) tyle_co_app
            from u left join (select distinct user_id from user_fcm) f on f.user_id = u.id
                   left join hd on hd.id = u.id
            group by u.loai
            order by decode(u.loai, 'SV_DANGHOC', 1, 'CANBO', 2, 'SV_KHAC', 3, 'PHUHUYNH', 4, 5);
        ELSIF ParamKhoi = 'THANHTOAN_THEOKENH' THEN
            OPEN rs FOR
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den,
                         to_char(d_tu - (d_den - d_tu + 1),'yyyymmdd') tu_truoc from ts),
            t0 as (
              -- MASINHVIEN co 3 dang: Id nguoi (32), ma SV (8, tbl_stu_user.NAME), CCCD tan SV (12, PERSON_IDENTIFIER)
              select /*+ materialize */ t.nganhang_id, t.madonhang_gui_nganhang mdh, t.sotiendathanhtoan, t.ngaythanhtoandonhang,
                     case when length(t.masinhvien) = 32 then t.masinhvien
                          when length(t.masinhvien) = 12 then (select max(p.person_id) from person_identifier p where p.identifier_no = t.masinhvien)
                          else (select max(u.id) from tbl_stu_user u where upper(trim(u.name)) = upper(trim(t.masinhvien))) end pid
              from thanhtoan_donhang t, k
              where t.tinhtranggachno = 1 and t.ngaythanhtoandonhang >= k.tu_truoc and t.ngaythanhtoandonhang < k.den),
            g as (
              -- ngan hang that = tai khoan gach no trong nhat ky THANHTOAN_LICHSU_GACHNO
              -- (ma NGANHANG_ID 'VNPAY' tren don: 04-09/2026 thuc chat la BIDV, 12/2026 la VietinBank)
              select /*+ materialize */ x.madonhang_gui_nganhang mdh, max(x.username) un
              from thanhtoan_lichsu_gachno x
              where x.err is null and x.madonhang_gui_nganhang in (select mdh from t0)
              group by x.madonhang_gui_nganhang),
            t as (
              select t0.*, coalesce(g.un, d.ma) kenh
              from t0 left join g on g.mdh = t0.mdh left join chung_dulieudanhmuc d on d.id = t0.nganhang_id
              where (v_donvi is null
                     or exists (select 1 from core_person_study s join daotao_tochucchuongtrinh c on c.id = s.daotao_tochucchuongtrinh_id
                                where s.core_person_id = t0.pid and s.is_current = 1 and nvl(s.is_active,1) = 1 and c.daotao_khoaquanly_id = v_donvi))
                and (v_he is null
                     or exists (select 1 from core_person_study s where s.core_person_id = t0.pid and s.is_current = 1 and s.daotao_hedaotao_id = v_he)))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(t.kenh, '(Khác)') ma_kenh,
                   decode(t.kenh, 'VCB_ONLINE', 'Vietcombank (QR / chuyển khoản)', 'BIDV_ONLINE', 'BIDV (QR / chuyển khoản)',
                                  'VIETTINBANK', 'VietinBank', 'SHB', 'SHB', 'VNPAY', 'Cổng VNPAY (chưa rõ ngân hàng)', '(Khác)') ten_kenh,
                   count(case when t.ngaythanhtoandonhang >= k.tu then 1 end) so_giao_dich,
                   count(distinct case when t.ngaythanhtoandonhang >= k.tu then t.pid end) so_sinh_vien,
                   nvl(sum(case when t.ngaythanhtoandonhang >= k.tu then t.sotiendathanhtoan end), 0) tong_tien,
                   count(case when t.ngaythanhtoandonhang < k.tu then 1 end) so_giao_dich_ky_truoc,
                   nvl(sum(case when t.ngaythanhtoandonhang < k.tu then t.sotiendathanhtoan end), 0) tong_tien_ky_truoc
            from t cross join k
            group by t.kenh
            having count(case when t.ngaythanhtoandonhang >= k.tu then 1 end) > 0
            order by 5 desc;
        ELSIF ParamKhoi = 'THANHTOAN_THEONGAY' THEN
            OPEN rs FOR
            with ts as (
              select greatest(nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29),
                              nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 91) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            ngay as (select ts.d_tu + level - 1 ngay from ts connect by level <= ts.d_den - ts.d_tu + 1),
            t0 as (
              -- MASINHVIEN co 3 dang: Id nguoi (32), ma SV (8, tbl_stu_user.NAME), CCCD tan SV (12, PERSON_IDENTIFIER)
              select /*+ materialize */ substr(t.ngaythanhtoandonhang,1,8) ng, t.sotiendathanhtoan, t.nganhang_id, t.madonhang_gui_nganhang mdh,
                     case when length(t.masinhvien) = 32 then t.masinhvien
                          when length(t.masinhvien) = 12 then (select max(p.person_id) from person_identifier p where p.identifier_no = t.masinhvien)
                          else (select max(u.id) from tbl_stu_user u where upper(trim(u.name)) = upper(trim(t.masinhvien))) end pid
              from thanhtoan_donhang t, k
              where t.tinhtranggachno = 1 and t.ngaythanhtoandonhang >= k.tu and t.ngaythanhtoandonhang < k.den),
            g as (
              -- ngan hang that = tai khoan gach no trong nhat ky (ma 'VNPAY' tren don 04-09/2026 la BIDV, 12/2026 la VietinBank)
              select /*+ materialize */ x.madonhang_gui_nganhang mdh, max(x.username) un
              from thanhtoan_lichsu_gachno x
              where x.err is null and x.madonhang_gui_nganhang in (select mdh from t0)
              group by x.madonhang_gui_nganhang),
            t as (
              select t0.ng, t0.sotiendathanhtoan, t0.pid, coalesce(g.un, d.ma) kenh
              from t0 left join g on g.mdh = t0.mdh left join chung_dulieudanhmuc d on d.id = t0.nganhang_id
              where v_donvi is null
                 or exists (select 1 from core_person_study s join daotao_tochucchuongtrinh c on c.id = s.daotao_tochucchuongtrinh_id
                            where s.core_person_id = t0.pid and s.is_current = 1 and nvl(s.is_active,1) = 1 and c.daotao_khoaquanly_id = v_donvi))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(ngay.ngay,'dd/mm') ngay,
                   to_char(ngay.ngay,'dd/mm/yyyy') ngay_day_du,
                   count(t.ng) so_giao_dich,
                   count(distinct t.pid) so_sinh_vien,
                   nvl(sum(t.sotiendathanhtoan), 0) tong_tien,
                   nvl(sum(case when t.kenh = 'VCB_ONLINE' then t.sotiendathanhtoan end), 0) tien_vcb,
                   nvl(sum(case when t.kenh = 'BIDV_ONLINE' then t.sotiendathanhtoan end), 0) tien_bidv,
                   nvl(sum(case when t.kenh = 'VIETTINBANK' then t.sotiendathanhtoan end), 0) tien_vtb,
                   nvl(sum(case when t.ng is not null and nvl(t.kenh, '-') not in ('VCB_ONLINE', 'BIDV_ONLINE', 'VIETTINBANK') then t.sotiendathanhtoan end), 0) tien_khac
            from ngay left join t on t.ng = to_char(ngay.ngay,'yyyymmdd')
            group by ngay.ngay
            order by ngay.ngay;
        ELSIF ParamKhoi = 'THONGBAO_LUOTXEM' THEN
            OPEN rs FOR select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            with ts as (
              select nvl(to_date(v_tungay,'dd/mm/yyyy'), nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) - 29) d_tu,
                     nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)) d_den
              from dual),
            k as (select to_char(d_tu,'yyyymmdd') tu, to_char(d_den+1,'yyyymmdd') den from ts),
            dv as (
              select /*+ materialize */ id from (
                select s.core_person_id id from core_person_study s join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                 where v_donvi is not null and s.is_current = 1 and nvl(s.is_active,1) = 1 and t.daotao_khoaquanly_id = v_donvi
                union
                select h.id from nhansu_hosocanbo_v2 h where v_donvi is not null and h.daotao_cocautochuc_id = v_donvi)),
            v as (
              select v.tintuc_bangtin_id, v.nguoitao_id, v.ngaytao from tintuc_bangtin_luotxem v where v_donvi is null
              union all
              select /*+ leading(d) use_hash(v) */ v.tintuc_bangtin_id, v.nguoitao_id, v.ngaytao
              from dv d join tintuc_bangtin_luotxem v on v.nguoitao_id = d.id),
            x as (
              select v.tintuc_bangtin_id id, count(*) luot_xem, count(distinct v.nguoitao_id) nguoi_xem,
                     count(case when v.ngaytao >= k.tu and v.ngaytao < k.den then 1 end) luot_xem_trong_ky
              from v cross join k group by v.tintuc_bangtin_id)
            select b.tieude tieu_de,
                   substr(b.ngaytao,7,2) || '/' || substr(b.ngaytao,5,2) || '/' || substr(b.ngaytao,1,4) ngay_dang,
                   nvl(c.ten, '(Không ghi đơn vị)') don_vi_dang,
                   nvl(x.luot_xem, 0) luot_xem, nvl(x.nguoi_xem, 0) nguoi_xem, nvl(x.luot_xem_trong_ky, 0) luot_xem_trong_ky,
                   case when b.tinquantrong = 1 then 'Quan trọng' end muc_do
            from tintuc_bangtin b
                 left join x on x.id = b.id
                 left join daotao_cocautochuc c on c.id = b.daotao_cocautochuc_id
            where nvl(b.hieuluc,1) = 1
            order by b.ngaytao desc
            ) where rownum <= 15;
        ELSE
            ParamErr := 'Khong co khoi HETHONG.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc HETHONG.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_HETHONG;
