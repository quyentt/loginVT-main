create or replace package body AICREATE_DB_DAOTAO is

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
        IF ParamKhoi = 'CANHBAO_LOP' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot0 as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            dot as (select id from dot0 where exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot0))),
            lop as (
              select /*+ MATERIALIZE */ l.id, l.malop, l.tenlop, l.lopxoa, l.lopchinh, l.idhocphan, l.idsttnhom, l.sosinhvien, l.idhinhthuchoc, l.idtochucchuongtrinh, h.thuocbomon_id khoa_id,
                case when l.lopxoa=1 or regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ') then 1 else 0 end huy
              from tkb_lopmonhoc l join daotao_hocphan h on h.id=l.idhocphan cross join p
              where l.iddot in (select id from dot)
                and (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            eff as (
              select d.dangky_lophocphan_id lop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id=d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=lop.idsttnhom)
              group by d.dangky_lophocphan_id),
            ss as (select lop.*, nvl(eff.sosv,0) sosv from lop left join eff on eff.lop=lop.id),
            lich as (select /*+ MATERIALIZE */ distinct t.idlophocphan lop from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id where t.idlophocphan in (select id from lop)),
            gv as (select /*+ MATERIALIZE */ distinct lop from (
                     select t.idlophocphan lop from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id join nhansu_hosocanbo_v2 n on n.id=g.idgiaovien
                      where t.idlophocphan in (select id from lop)
                     union all
                     select t.idlophocphan from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id join nhansu_hosocanbo_v2 n on n.id=pc.idgiaovien
                      where t.idlophocphan in (select id from lop) and not exists(select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id)
                     union all
                     select x1.idlophocphan from tkb_pclophocphangiaovien x1 join nhansu_hosocanbo_v2 n on n.id=x1.idgiaovien where x1.idlophocphan in (select id from lop))),
            cb as (
              select ss.*, (select h.mahinhthuchoc from tkb_hinhthuchoc h where h.id=ss.idhinhthuchoc) ma_ht
              from ss),
            cb2 as (
              select cb.*, case when cb.id in (select lop from lich) then 1 else 0 end co_lich,
                case when cb.huy=1 and cb.sosv>0 then 1
                     when cb.huy=0 and cb.sosv>0 and cb.id in (select lop from lich) and cb.id not in (select lop from gv) then 2
                     when cb.huy=0 and cb.sosv=0 and nvl(cb.ma_ht,'-') not like '%OUT%' and (cb.lopchinh=1 or cb.id in (select lop from lich)) then 3
                     when cb.huy=0 and cb.lopchinh=1 and cb.sosv between 1 and 14 and cb.sosinhvien>=15 and nvl(cb.ma_ht,'-') not like '%OUT%' then 4 end muc
              from cb
              where nvl(cb.ma_ht,'-') not like 'KLTN%' and nvl(cb.ma_ht,'-') not like 'DATN%'),
            ds as (
              select cb2.id, cb2.muc, case cb2.muc when 1 then 'Lớp đã hủy nhưng còn SV đăng ký' when 2 then 'Có SV, có lịch học nhưng chưa phân giảng viên'
                   when 3 then case when cb2.co_lich=1 then 'Không có SV, đã xếp lịch, chưa hủy lớp' else 'Lớp chính không có SV, chưa hủy lớp' end
                   else 'Lớp chính dưới 15 SV (sĩ số kế hoạch từ 15)' end loai_canhbao,
                cb2.malop, cb2.tenlop, (select c.ten from daotao_cocautochuc c where c.id=cb2.khoa_id) khoa_quanly_hp,
                (select h.tenhinhthuchoc from tkb_hinhthuchoc h where h.id=cb2.idhinhthuchoc) hinhthuc, cb2.sosinhvien siso_dukien, cb2.sosv so_sv_dangky
              from cb2 where cb2.muc is not null
              order by cb2.muc, case when cb2.muc=2 then -cb2.sosv else cb2.sosv end, cb2.tenlop)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ x.muc, x.loai_canhbao, x.malop, x.tenlop, x.khoa_quanly_hp, x.hinhthuc, x.siso_dukien, x.so_sv_dangky,
              pkg_dangkyhoc_chung.LayGiangVienTheoLopHocPhan(x.id) giangvien
            from (select ds.* from ds where rownum <= 200) x;
        ELSIF ParamKhoi = 'DANGKY_MO' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            hk as (select case when p.p_hocky is null then
                      (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                        where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                        order by t.namhoc desc, t.hocky desc) where rownum=1)
                    else p.p_hocky end id from p),
            sem as (select c.namhoc, c.hocky from daotao_thoigiandaotao c where c.id=(select id from hk)),
            dot as (select t.id from daotao_thoigiandaotao t join sem on sem.namhoc=t.namhoc and sem.hocky=t.hocky),
            kh0 as (select to_date(k.ngaybatdau,'dd/mm/yyyy') bd, to_date(k.ngayketthuc,'dd/mm/yyyy') kt
                   from dangky_kehoachdangky k where k.daotao_thoigiandaotao_id in (select id from dot) and nvl(k.hieuluc,1)=1
                     and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and regexp_like(k.ngayketthuc,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$')),
            kh as (select (select min(bd) from kh0 where bd >= (select max(kt) from kh0) - 180) bd, (select max(kt) from kh0) kt,
                          (select count(*) from kh0 where kt >= (select max(kt) from kh0) - 180) so_kehoach from dual),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            sv as (select /*+ MATERIALIZE */ ct.core_person_id sv
              from core_person_study_class s
              join core_person_study ct on ct.id=s.core_person_study_id and ct.track_id=s.track_id and ct.core_person_id=s.core_person_id
              join core_person_study_track tr on tr.id=ct.track_id and tr.core_person_id=ct.core_person_id and tr.daotao_hedaotao_id=ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id=ct.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id cross join p cross join sem
              where nvl(to_number(regexp_substr(kd.namnhaphoc,'^[0-9]+')),0) <= sem.namhoc
                and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1 and nvl(ct.is_current,0)=1 and nvl(ct.is_active,0)=1
                and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1
                and ct.study_status_id in (select m.id from chung_dulieudanhmuc m where m.ma in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL'))
                and (p.p_donvi is null or t.daotao_khoaquanly_id=p.p_donvi) and (p.p_he is null or ct.daotao_hedaotao_id=p.p_he)
              group by ct.core_person_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            d0 as (select /*+ MATERIALIZE */ d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp, d.daotao_tochucchuongtrinh_id ctid,
                     case when regexp_like(d.ngaytao_yyyymmddhh24missff3,'^[0-9]{8}') then to_date(substr(d.ngaytao_yyyymmddhh24missff3,1,8),'yyyymmdd') end ngay
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)),
            dloc as (select d0.* from d0 left join ct on ct.id=d0.ctid cross join p
                     where (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)),
            dsv as (select sv, min(ngay) ngay_dau from d0 group by sv),
            a as (select count(*) sv_danghoc, count(dsv.sv) sv_da_dk,
                    count(case when dsv.ngay_dau >= trunc(sysdate) - 6 then 1 end) sv_moi_7ngay from sv left join dsv on dsv.sv=sv.sv),
            b as (select count(distinct sv) sv_dk_tong, count(distinct sv||'#'||hp) luot_hp from dloc),
            dd as (select min(ngay) ngay_dau from d0),
            kq as (select kh.*, least(nvl(dd.ngay_dau, kh.bd), nvl(kh.bd, dd.ngay_dau)) bd_tt, dd.ngay_dau from kh cross join dd)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from sem) hocky_dangky,
              (select case when hocky=3 then 1 else 0 end from sem) la_hocky_he,
              to_char(kq.bd_tt,'dd/mm/yyyy') ngaybatdau, to_char(kq.bd,'dd/mm/yyyy') ngaybatdau_kehoach, to_char(kq.ngay_dau,'dd/mm/yyyy') ngay_dk_dau,
              to_char(kq.kt,'dd/mm/yyyy') ngayketthuc, kq.so_kehoach,
              greatest(0, kq.kt - trunc(sysdate) + 1) so_ngay_con,
              case when kq.kt is null then 'Chưa có kế hoạch' when trunc(sysdate) > kq.kt then 'Đã kết thúc' when trunc(sysdate) < kq.bd_tt then 'Chưa mở' else 'Đang mở' end trang_thai,
              case when kq.kt < trunc(sysdate) then 1 else 0 end ky_da_ket_thuc,
              a.sv_danghoc, a.sv_da_dk, a.sv_danghoc - a.sv_da_dk sv_chua_dk, round(100*a.sv_da_dk/nullif(a.sv_danghoc,0),1) tyle_pct, a.sv_moi_7ngay,
              b.sv_dk_tong, b.luot_hp, round(b.luot_hp/nullif(b.sv_dk_tong,0),2) hp_binhquan_sv
            from kq cross join a cross join b
            where exists (select 1 from sem) and (exists (select 1 from d0) or kq.kt >= trunc(sysdate))
              and (a.sv_danghoc > 0 or b.sv_dk_tong > 0);
        ELSIF ParamKhoi = 'DANGKY_THEOKHOA_SV' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he, kd.id khoa_dt from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (
              select /*+ MATERIALIZE */ d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp, d.daotao_tochucchuongtrinh_id ctid, max(d.dangky_kehoachdangky_id) kh, ct.khoa, max(ct.khoa_dt) khoa_dt
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              left join ct on ct.id=d.daotao_tochucchuongtrinh_id cross join p
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)
              group by d.qlsv_nguoihoc_id, d.daotao_hocphan_id, d.daotao_tochucchuongtrinh_id, ct.khoa),
            hpct as (select daotao_tochucchuongtrinh_id ctid, daotao_hocphan_id hp, max(hoctrinhapdunghoctap) tc from daotao_hocphan_chuongtrinh group by daotao_tochucchuongtrinh_id, daotao_hocphan_id),
            tc as (select dk.*, nvl(hpct.tc, nvl(h.hoctrinh,0)) sotc from dk left join hpct on hpct.ctid=dk.ctid and hpct.hp=dk.hp left join daotao_hocphan h on h.id=dk.hp),
            kv as (select c.id from daotao_cocautochuc c join daotao_cocautochuc k on k.id=c.daotao_cocautochuc_cha_id where k.ma='KHOA/VIEN'),
            rr as (select r.qlsv_nguoihoc_id sv, r.daotao_hocphan_id hp, case when ct.khoa in (select id from kv) then ct.khoa else '#KHAC' end dv
                   from dangky_sinhvien_lophocphan_rtp r left join ct on ct.id=r.daotao_tochucchuongtrinh_id cross join p
                   where r.daotao_thoigiandaotao_id in (select id from dot) and (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)),
            tc2 as (select tc.*, case when tc.khoa in (select id from kv) then tc.khoa else '#KHAC' end dv from tc),
            g as (select dv, count(distinct sv) so_sv_dangky, count(*) luot_hocphan, sum(sotc) tong_tinchi from tc2 group by dv)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from cur) hoc_ky, case when g.dv='#KHAC' then null else g.dv end donvi_id,
              case when g.dv='#KHAC' then 'Đơn vị khác (không thuộc khoa/viện)' else c.ten end khoa_quanly_sv,
              g.so_sv_dangky, g.luot_hocphan, g.tong_tinchi, round(g.tong_tinchi/nullif(g.so_sv_dangky,0),2) tc_binhquan_sv,
              (select count(distinct rr.sv||'#'||rr.hp) from rr where rr.dv=g.dv) luot_rut_hp
            from g left join daotao_cocautochuc c on c.id=g.dv
            order by case when g.dv='#KHAC' then 1 else 0 end, g.so_sv_dangky desc;
        ELSIF ParamKhoi = 'DANGKY_THEONGAY' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he, cast(v_tungay as varchar2(10)) p_tungay, cast(v_denngay as varchar2(10)) p_denngay from dual),
            hk as (select case when p.p_hocky is null then
                      (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                        where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                        order by t.namhoc desc, t.hocky desc) where rownum=1)
                    else p.p_hocky end id from p),
            sem as (select c.namhoc, c.hocky from daotao_thoigiandaotao c where c.id=(select id from hk)),
            dot as (select t.id from daotao_thoigiandaotao t join sem on sem.namhoc=t.namhoc and sem.hocky=t.hocky),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (
              select /*+ MATERIALIZE */ to_date(substr(d.ngaytao_yyyymmddhh24missff3,1,8),'yyyymmdd') ngay, d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              left join ct on ct.id=d.daotao_tochucchuongtrinh_id cross join p
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and regexp_like(d.ngaytao_yyyymmddhh24missff3,'^[0-9]{8}')
                and (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)),
            dau as (select sv, min(ngay) ngay_dau from dk group by sv),
            ng as (select ngay, count(distinct sv||'#'||hp) luot_hocphan, count(distinct sv) so_sv from dk group by ngay),
            moi as (select ngay_dau ngay, count(*) sv_moi from dau group by ngay_dau)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from sem) hocky_dangky, to_char(ng.ngay,'dd/mm/yyyy') ngay, ng.luot_hocphan, ng.so_sv, nvl(moi.sv_moi,0) sv_dangky_lan_dau,
              sum(nvl(moi.sv_moi,0)) over (order by ng.ngay) sv_luy_ke
            from ng left join moi on moi.ngay=ng.ngay cross join p
            where (p.p_tungay is null or ng.ngay>=to_date(p.p_tungay,'dd/mm/yyyy')) and (p.p_denngay is null or ng.ngay<=to_date(p.p_denngay,'dd/mm/yyyy'))
            order by ng.ngay;
        ELSIF ParamKhoi = 'HINHTHUCHOC' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot0 as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            dot as (select id from dot0 where exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot0))),
            lop as (
              select /*+ MATERIALIZE */ l.id, l.malop, l.tenlop, l.lopxoa, l.lopchinh, l.idhocphan, l.idsttnhom, l.sosinhvien, l.idhinhthuchoc, l.idtochucchuongtrinh, h.thuocbomon_id khoa_id,
                case when l.lopxoa=1 or regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ') then 1 else 0 end huy
              from tkb_lopmonhoc l join daotao_hocphan h on h.id=l.idhocphan cross join p
              where l.iddot in (select id from dot)
                and (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            eff as (
              select d.dangky_lophocphan_id lop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id=d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=lop.idsttnhom)
              group by d.dangky_lophocphan_id),
            ss as (select lop.*, nvl(eff.sosv,0) sosv from lop left join eff on eff.lop=lop.id where lop.huy=0)
            , ht as (select ss.*, (select h.mahinhthuchoc from tkb_hinhthuchoc h where h.id=ss.idhinhthuchoc) ma from ss)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from cur) hoc_ky, nhom, count(*) so_lop, sum(sosv) luot_sv, round(100*ratio_to_report(count(*)) over (),1) tyle_lop_pct from (
             select ht.*, case
               when ma like 'KLTN%' or ma like 'DATN%' or ma like 'ĐAMH%' then 'Đồ án môn học, KLTN, ĐATN'
               when ma like 'ELN%' or ma like 'OL%' then 'E-learning / Online'
               when ma like '%OUT%' then 'Thực hành/thực tập ngoài trường'
               when ma like 'TH%' then 'Thực hành tại trường'
               when ma like 'LT%' or ma='TL' then 'Lý thuyết'
               else 'Khác' end nhom from ht)
            group by nhom order by so_lop desc;
        ELSIF ParamKhoi = 'HOCPHAN_KINCHO' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            hk as (select case when p.p_hocky is null then
                      (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                        where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                        order by t.namhoc desc, t.hocky desc) where rownum=1)
                    else p.p_hocky end id from p),
            sem as (select c.namhoc, c.hocky from daotao_thoigiandaotao c where c.id=(select id from hk)),
            dot as (select t.id from daotao_thoigiandaotao t join sem on sem.namhoc=t.namhoc and sem.hocky=t.hocky),
            lop as (
              select /*+ MATERIALIZE */ l.id, l.idhocphan, l.idsttnhom, nvl(l.sosinhvien,0) sosinhvien, h.thuocbomon_id khoa_id
              from tkb_lopmonhoc l join daotao_hocphan h on h.id=l.idhocphan
              left join tkb_hinhthuchoc ht on ht.id=l.idhinhthuchoc cross join p
              where l.iddot in (select id from dot) and l.lopxoa=0 and l.lopchinh=1
                and not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and nvl(ht.mahinhthuchoc,'-') not like 'KLTN%' and nvl(ht.mahinhthuchoc,'-') not like 'DATN%' and nvl(ht.mahinhthuchoc,'-') not like '%OUT%'
                and (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            eff as (
              select d.dangky_lophocphan_id lop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id=d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=lop.idsttnhom)
              group by d.dangky_lophocphan_id),
            hp as (select lop.idhocphan, max(lop.khoa_id) khoa_id, count(*) so_lop, sum(lop.sosinhvien) siso_dukien, sum(nvl(eff.sosv,0)) sv_dangky,
                     sum(case when lop.sosinhvien > 0 and nvl(eff.sosv,0) < lop.sosinhvien then 1 else 0 end) lop_con_cho,
                     sum(greatest(lop.sosinhvien - nvl(eff.sosv,0),0)) cho_con_lai
                   from lop left join eff on eff.lop=lop.id group by lop.idhocphan)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
             select (select namhoc||'_'||(namhoc+1)||'_'||hocky from sem) hocky_dangky, h.ma ma_hp, h.ten ten_hp, c.ten khoa_quanly_hp,
               hp.so_lop, hp.siso_dukien, hp.sv_dangky, round(100*hp.sv_dangky/nullif(hp.siso_dukien,0),1) tyle_lapday_pct, hp.lop_con_cho, hp.cho_con_lai
             from hp join daotao_hocphan h on h.id=hp.idhocphan left join daotao_cocautochuc c on c.id=hp.khoa_id
             where hp.siso_dukien >= 30 and hp.sv_dangky >= 0.95*hp.siso_dukien
             order by hp.cho_con_lai, hp.sv_dangky desc)
            where rownum <= 30;
        ELSIF ParamKhoi = 'KPI_DANGKY' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            prv as (
              select namhoc, hocky from (
                select k.namhoc, k.hocky from tkb_lopmonhoc l join daotao_thoigiandaotao k on k.id=l.iddot cross join cur
                where l.lopxoa=0 and (k.namhoc*10+k.hocky) < (cur.namhoc*10+cur.hocky) and ((cur.hocky=3 and k.hocky=3) or (cur.hocky<>3 and k.hocky<>3))
                group by k.namhoc, k.hocky having count(*)>=100 order by k.namhoc desc, k.hocky desc) where rownum=1),
            ky as (select 'HIENTAI' loai, namhoc, hocky from cur union all select 'KYTRUOC', namhoc, hocky from prv),
            dot as (select ky.loai, t.id from daotao_thoigiandaotao t join ky on ky.namhoc=t.namhoc and ky.hocky=t.hocky),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom, r.daotao_thoigiandaotao_id dot_id, r.daotao_tochucchuongtrinh_id ctid, r.daotao_hocphan_id hp,
                      case when trim(r.ghichu) is null then 1 else 0 end khong_lydo
                    from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (
              select /*+ MATERIALIZE */ dot.loai, d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp, d.daotao_tochucchuongtrinh_id ctid
              from dangky_sinhvien_lophocphan d join dot on dot.id=d.daotao_thoigiandaotao_id
              join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              left join ct on ct.id=d.daotao_tochucchuongtrinh_id cross join p
              where (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)
              group by dot.loai, d.qlsv_nguoihoc_id, d.daotao_hocphan_id, d.daotao_tochucchuongtrinh_id),
            hpct as (select daotao_tochucchuongtrinh_id ctid, daotao_hocphan_id hp, max(hoctrinhapdunghoctap) tc from daotao_hocphan_chuongtrinh group by daotao_tochucchuongtrinh_id, daotao_hocphan_id),
            tc as (select dk.loai, dk.sv, dk.hp, dk.ctid, nvl(hpct.tc, nvl(h.hoctrinh,0)) sotc
                   from dk left join hpct on hpct.ctid=dk.ctid and hpct.hp=dk.hp left join daotao_hocphan h on h.id=dk.hp),
            rr as (select dot.loai, count(distinct rut.sv||'#'||rut.hp) luot_rut, count(distinct rut.sv) sv_rut,
                     round(100*sum(rut.khong_lydo)/nullif(count(*),0),1) tyle_khong_lydo from rut join dot on dot.id=rut.dot_id left join ct on ct.id=rut.ctid cross join p
                   where (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he) group by dot.loai),
            agg as (select loai, count(distinct sv) so_sv_dangky, count(*) so_luot_hocphan, sum(sotc) tong_tinchi, round(sum(sotc)/nullif(count(distinct sv),0),2) tc_binhquan_sv,
                     round(count(*)/nullif(count(distinct sv),0),2) hp_binhquan_sv, count(distinct ctid) so_ctdt_co_sv from tc group by loai),
            kq as (select a.*, (select namhoc||'_'||(namhoc+1)||'_'||hocky from ky where ky.loai=a.loai) hocky, nvl(rr.luot_rut,0) luot_rut_hp, nvl(rr.sv_rut,0) sv_rut_hp, rr.tyle_khong_lydo
                   from agg a left join rr on rr.loai=a.loai)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */
              max(case when loai='HIENTAI' then hocky end) hoc_ky,
              max(case when loai='KYTRUOC' then hocky end) hoc_ky_truoc,
              max(case when loai='HIENTAI' then so_sv_dangky end) so_sv_dangky,
              max(case when loai='KYTRUOC' then so_sv_dangky end) so_sv_dangky_kt,
              max(case when loai='HIENTAI' then so_luot_hocphan end) so_luot_hocphan,
              max(case when loai='KYTRUOC' then so_luot_hocphan end) so_luot_hocphan_kt,
              max(case when loai='HIENTAI' then tong_tinchi end) tong_tinchi,
              max(case when loai='KYTRUOC' then tong_tinchi end) tong_tinchi_kt,
              max(case when loai='HIENTAI' then tc_binhquan_sv end) tc_binhquan_sv,
              max(case when loai='KYTRUOC' then tc_binhquan_sv end) tc_binhquan_sv_kt,
              max(case when loai='HIENTAI' then hp_binhquan_sv end) hp_binhquan_sv,
              max(case when loai='HIENTAI' then so_ctdt_co_sv end) so_ctdt_co_sv,
              max(case when loai='HIENTAI' then luot_rut_hp end) luot_rut_hp,
              max(case when loai='KYTRUOC' then luot_rut_hp end) luot_rut_hp_kt,
              max(case when loai='HIENTAI' then sv_rut_hp end) sv_rut_hp,
              max(case when loai='KYTRUOC' then sv_rut_hp end) sv_rut_hp_kt,
              max(case when loai='HIENTAI' then tyle_khong_lydo end) tyle_rut_khong_lydo_pct
            from kq
            having max(case when loai='HIENTAI' then 1 end) = 1;
        ELSIF ParamKhoi = 'KPI_LOP' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            prv as (
              select namhoc, hocky from (
                select k.namhoc, k.hocky from tkb_lopmonhoc l join daotao_thoigiandaotao k on k.id=l.iddot cross join cur
                where l.lopxoa=0 and (k.namhoc*10+k.hocky) < (cur.namhoc*10+cur.hocky) and ((cur.hocky=3 and k.hocky=3) or (cur.hocky<>3 and k.hocky<>3))
                group by k.namhoc, k.hocky having count(*)>=100 order by k.namhoc desc, k.hocky desc) where rownum=1),
            ky as (select 'HIENTAI' loai, namhoc, hocky from cur union all select 'KYTRUOC', namhoc, hocky from prv),
            dot as (select ky.loai, t.id from daotao_thoigiandaotao t join ky on ky.namhoc=t.namhoc and ky.hocky=t.hocky),
            lop as (
              select /*+ MATERIALIZE */ dot.loai, l.id, l.lopxoa, l.lopchinh, l.idhocphan, l.idsttnhom, l.sosinhvien,
                case when l.lopxoa=1 or regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ') then 1 else 0 end huy,
                case when ht.mahinhthuchoc like 'KLTN%' or ht.mahinhthuchoc like 'DATN%' or ht.mahinhthuchoc like '%OUT%' then 1 else 0 end dacthu
              from tkb_lopmonhoc l join dot on dot.id=l.iddot join daotao_hocphan h on h.id=l.idhocphan
              left join tkb_hinhthuchoc ht on ht.id=l.idhinhthuchoc cross join p
              where (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))
            ),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            eff as (
              select d.dangky_lophocphan_id lop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id=d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=lop.idsttnhom)
              group by d.dangky_lophocphan_id),
            lich as (select /*+ MATERIALIZE */ distinct t.idlophocphan lop from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id where t.idlophocphan in (select id from lop)),
            gv as (select /*+ MATERIALIZE */ lop, gv from (
              select t.idlophocphan lop, g.idgiaovien gv from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id join nhansu_hosocanbo_v2 n on n.id=g.idgiaovien
               where t.idlophocphan in (select id from lop where huy=0)
              union
              select t.idlophocphan, pc.idgiaovien from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id join nhansu_hosocanbo_v2 n on n.id=pc.idgiaovien
               where t.idlophocphan in (select id from lop where huy=0) and not exists(select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id)
              union
              select x1.idlophocphan, x1.idgiaovien from tkb_pclophocphangiaovien x1 join nhansu_hosocanbo_v2 n on n.id=x1.idgiaovien
               where x1.idlophocphan in (select id from lop where huy=0))),
            ss as (select lop.*, nvl(eff.sosv,0) sosv,
                     case when exists(select 1 from lich where lich.lop=lop.id) then 1 else 0 end co_lich,
                     case when exists(select 1 from gv where gv.lop=lop.id) then 1 else 0 end co_gv from lop left join eff on eff.lop=lop.id),
            agg as (
              select ss.loai,
                sum(case when lopxoa=0 then 1 else 0 end) so_lop_tren_hethong,
                sum(case when huy=0 then 1 else 0 end) so_lop_mo,
                sum(case when huy=1 then 1 else 0 end) so_lop_huy,
                sum(case when huy=0 and lopchinh=1 then 1 else 0 end) so_lop_chinh,
                count(distinct case when huy=0 then idhocphan end) so_hocphan_mo,
                sum(case when huy=0 and sosv>0 then 1 else 0 end) so_lop_co_sv,
                sum(case when huy=0 then sosv else 0 end) tong_luot_sv_lop,
                round(sum(case when huy=0 and lopchinh=1 then sosv else 0 end)/nullif(sum(case when huy=0 and lopchinh=1 and sosv>0 then 1 else 0 end),0),1) siso_tb_lopchinh,
                round(100*sum(case when huy=0 then sosv else 0 end)/nullif(sum(case when huy=0 then sosinhvien else 0 end),0),1) tyle_lapday_pct,
                sum(case when huy=0 and lopchinh=1 and dacthu=0 and sosv<15 then 1 else 0 end) lop_nho_duoi15sv,
                sum(case when huy=0 and lopchinh=1 and dacthu=0 and sosv between 1 and 14 and sosinhvien>=15 then 1 else 0 end) lop_it_sv_so_kehoach,
                sum(case when huy=0 and dacthu=0 and sosv=0 and (lopchinh=1 or co_lich=1) then 1 else 0 end) lop_chua_co_sv,
                sum(case when huy=0 and sosinhvien>0 and sosv>=sosinhvien then 1 else 0 end) lop_da_day,
                sum(case when huy=0 and co_lich=1 and co_gv=0 and sosv>0 then 1 else 0 end) lop_co_lich_chua_gv,
                sum(case when huy=1 and sosv>0 then 1 else 0 end) lop_huy_con_sv
              from ss group by ss.loai),
            kq as (
              select a.*, (select namhoc||'_'||(namhoc+1)||'_'||hocky from ky where ky.loai=a.loai) hocky,
                (select count(distinct gv.gv) from gv join lop on lop.id=gv.lop where lop.loai=a.loai) so_gv_dung_lop
              from agg a)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */
              max(case when loai='HIENTAI' then hocky end) hoc_ky,
              max(case when loai='KYTRUOC' then hocky end) hoc_ky_truoc,
              max(case when loai='HIENTAI' then so_lop_mo end) so_lop_mo,
              max(case when loai='KYTRUOC' then so_lop_mo end) so_lop_mo_kt,
              max(case when loai='HIENTAI' then so_lop_huy end) so_lop_huy,
              max(case when loai='KYTRUOC' then so_lop_huy end) so_lop_huy_kt,
              max(case when loai='HIENTAI' then so_lop_tren_hethong end) so_lop_tren_hethong,
              max(case when loai='HIENTAI' then so_lop_chinh end) so_lop_chinh,
              max(case when loai='HIENTAI' then so_hocphan_mo end) so_hocphan_mo,
              max(case when loai='KYTRUOC' then so_hocphan_mo end) so_hocphan_mo_kt,
              max(case when loai='HIENTAI' then so_lop_co_sv end) so_lop_co_sv,
              max(case when loai='HIENTAI' then tong_luot_sv_lop end) tong_luot_sv_lop,
              max(case when loai='KYTRUOC' then tong_luot_sv_lop end) tong_luot_sv_lop_kt,
              max(case when loai='HIENTAI' then siso_tb_lopchinh end) siso_tb_lopchinh,
              max(case when loai='KYTRUOC' then siso_tb_lopchinh end) siso_tb_lopchinh_kt,
              max(case when loai='HIENTAI' then tyle_lapday_pct end) tyle_lapday_pct,
              max(case when loai='HIENTAI' then lop_nho_duoi15sv end) lop_nho_duoi15sv,
              max(case when loai='KYTRUOC' then lop_nho_duoi15sv end) lop_nho_duoi15sv_kt,
              max(case when loai='HIENTAI' then lop_it_sv_so_kehoach end) lop_it_sv_so_kehoach,
              max(case when loai='HIENTAI' then lop_chua_co_sv end) lop_chua_co_sv,
              max(case when loai='HIENTAI' then lop_da_day end) lop_da_day,
              max(case when loai='HIENTAI' then lop_co_lich_chua_gv end) lop_co_lich_chua_gv,
              max(case when loai='HIENTAI' then lop_huy_con_sv end) lop_huy_con_sv,
              max(case when loai='HIENTAI' then so_gv_dung_lop end) so_gv_dung_lop,
              max(case when loai='KYTRUOC' then so_gv_dung_lop end) so_gv_dung_lop_kt,
              max(case when loai='HIENTAI' then round(100*so_lop_huy/nullif(so_lop_mo+so_lop_huy,0),1) end) tyle_huy_pct
            from kq
            having max(case when loai='HIENTAI' then 1 end) = 1
               and exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot where loai='HIENTAI'));
        ELSIF ParamKhoi = 'LOP_THEOKHOA' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot0 as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            dot as (select id from dot0 where exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot0))),
            lop as (
              select /*+ MATERIALIZE */ l.id, l.malop, l.tenlop, l.lopxoa, l.lopchinh, l.idhocphan, l.idsttnhom, l.sosinhvien, l.idhinhthuchoc, l.idtochucchuongtrinh, h.thuocbomon_id khoa_id,
                case when l.lopxoa=1 or regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ') then 1 else 0 end huy,
                (select ht.mahinhthuchoc from tkb_hinhthuchoc ht where ht.id=l.idhinhthuchoc) ma_ht
              from tkb_lopmonhoc l join daotao_hocphan h on h.id=l.idhocphan cross join p
              where l.iddot in (select id from dot)
                and (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            eff as (
              select d.dangky_lophocphan_id lop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id=d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=lop.idsttnhom)
              group by d.dangky_lophocphan_id),
            ss as (select lop.*, nvl(eff.sosv,0) sosv from lop left join eff on eff.lop=lop.id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from cur) hoc_ky, c.id donvi_id, c.ma donvi_ma, nvl(c.ten,'(Chưa gán khoa)') donvi_ten,
              sum(case when huy=0 then 1 else 0 end) so_lop_mo,
              sum(case when huy=0 and lopchinh=1 then 1 else 0 end) so_lop_chinh,
              sum(case when huy=1 then 1 else 0 end) so_lop_huy,
              count(distinct case when huy=0 then idhocphan end) so_hocphan,
              sum(case when huy=0 then sosv else 0 end) luot_sv,
              round(sum(case when huy=0 and lopchinh=1 then sosv else 0 end)/nullif(sum(case when huy=0 and lopchinh=1 and sosv>0 then 1 else 0 end),0),1) siso_tb_lopchinh,
              round(100*sum(case when huy=0 then sosv else 0 end)/nullif(sum(case when huy=0 then sosinhvien else 0 end),0),1) tyle_lapday_pct,
              sum(case when huy=0 and lopchinh=1 and sosv<15 and not (nvl(ma_ht,'-') like 'KLTN%' or nvl(ma_ht,'-') like 'DATN%' or nvl(ma_ht,'-') like '%OUT%') then 1 else 0 end) lop_nho_duoi15sv,
              sum(case when huy=0 and lopchinh=1 and sosv between 1 and 14 and sosinhvien>=15 and not (nvl(ma_ht,'-') like 'KLTN%' or nvl(ma_ht,'-') like 'DATN%' or nvl(ma_ht,'-') like '%OUT%') then 1 else 0 end) lop_it_sv_so_kehoach
            from ss left join daotao_cocautochuc c on c.id=ss.khoa_id
            group by c.id, c.ma, c.ten
            order by so_lop_mo desc;
        ELSIF ParamKhoi = 'PHANBO_SISO' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot0 as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            dot as (select id from dot0 where exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot0))),
            lop as (
              select /*+ MATERIALIZE */ l.id, l.malop, l.tenlop, l.lopxoa, l.lopchinh, l.idhocphan, l.idsttnhom, l.sosinhvien, l.idhinhthuchoc, l.idtochucchuongtrinh, h.thuocbomon_id khoa_id,
                case when l.lopxoa=1 or regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ') then 1 else 0 end huy
              from tkb_lopmonhoc l join daotao_hocphan h on h.id=l.idhocphan cross join p
              where l.iddot in (select id from dot)
                and (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            eff as (
              select d.dangky_lophocphan_id lop, count(*) sosv
              from dangky_sinhvien_lophocphan d join lop on lop.id=d.dangky_lophocphan_id
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=lop.idsttnhom)
              group by d.dangky_lophocphan_id),
            ss as (select lop.*, nvl(eff.sosv,0) sosv from lop left join eff on eff.lop=lop.id where lop.huy=0)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from cur) hoc_ky, nhom_siso, thutu, count(*) so_lop, sum(case when lopchinh=1 then 1 else 0 end) so_lop_chinh, sum(sosv) luot_sv from (
             select ss.*, case when sosv=0 then '0 SV' when sosv<15 then '1-14' when sosv<30 then '15-29' when sosv<50 then '30-49' when sosv<80 then '50-79' when sosv<120 then '80-119' else '>=120' end nhom_siso,
               case when sosv=0 then 1 when sosv<15 then 2 when sosv<30 then 3 when sosv<50 then 4 when sosv<80 then 5 when sosv<120 then 6 else 7 end thutu from ss)
            group by nhom_siso, thutu order by thutu;
        ELSIF ParamKhoi = 'PHANBO_TINCHI_SV' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (
              select /*+ MATERIALIZE */ d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp, d.daotao_tochucchuongtrinh_id ctid, max(d.dangky_kehoachdangky_id) kh
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              left join ct on ct.id=d.daotao_tochucchuongtrinh_id cross join p
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)
              group by d.qlsv_nguoihoc_id, d.daotao_hocphan_id, d.daotao_tochucchuongtrinh_id),
            hpct as (select daotao_tochucchuongtrinh_id ctid, daotao_hocphan_id hp, max(hoctrinhapdunghoctap) tc from daotao_hocphan_chuongtrinh group by daotao_tochucchuongtrinh_id, daotao_hocphan_id),
            sv as (select dk.sv, sum(nvl(hpct.tc, nvl(h.hoctrinh,0))) tc, max(k.sotinchitoithieu) tc_min, max(k.sotinchitoida) tc_max
                   from dk left join hpct on hpct.ctid=dk.ctid and hpct.hp=dk.hp left join daotao_hocphan h on h.id=dk.hp left join dangky_kehoachdangky k on k.id=dk.kh group by dk.sv)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from cur) hoc_ky, khoang_tc, thutu, count(*) so_sv, round(100*ratio_to_report(count(*)) over (),1) tyle_pct,
              sum(case when tc < tc_min then 1 else 0 end) duoi_toithieu_kehoach, sum(case when tc > tc_max then 1 else 0 end) vuot_toida_kehoach
            from (select sv.*, case when tc<10 then '01-09 TC' when tc<13 then '10-12 TC' when tc<16 then '13-15 TC' when tc<19 then '16-18 TC' when tc<22 then '19-21 TC' when tc<25 then '22-24 TC' else '>=25 TC' end khoang_tc,
                    case when tc<10 then 1 when tc<13 then 2 when tc<16 then 3 when tc<19 then 4 when tc<22 then 5 when tc<25 then 6 else 7 end thutu from sv)
            group by khoang_tc, thutu order by thutu;
        ELSIF ParamKhoi = 'PHONGHOC_TOANHA' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot0 as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            dot as (select id from dot0 where exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot0))),
            lh as (
              select h.idphonghoc, h.sotiet, t.idlophocphan,
                greatest(0, floor((t.ngayketthuc - (t.ngaybatdau + h.thu - 2))/7) + 1) so_lan
              from tkb_lichhoc h join tkb_thoigianhoc t on t.id=h.idthoigianhoc
              join tkb_lopmonhoc l on l.id=t.idlophocphan and l.lopxoa=0 join daotao_hocphan hp on hp.id=l.idhocphan cross join p
              where l.iddot in (select id from dot) and not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (p.p_donvi is null or hp.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=hp.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            ph as (select p.id, p.idtoanha, p.succhuahoc from tkb_phonghoc p where nvl(p.khongsudung,0)=0)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when x.chua_xep=1 then '(Buổi học chưa xếp phòng)' else nvl(to_char(x.tentoanha),'(Phòng chưa gán tòa nhà)') end toa_nha,
              case when x.chua_xep=1 then null else (select count(*) from ph where nvl(ph.idtoanha,'-')=nvl(x.toanha_id,'-')) end so_phong_hoatdong,
              x.so_phong_co_lich, x.so_buoi_hocky, x.so_tiet_hocky, x.so_lop,
              case when x.chua_xep=1 then null else round(x.so_buoi_hocky/nullif(x.so_phong_co_lich,0),1) end buoi_tb_moi_phong
            from (
              select t.id toanha_id, t.tentoanha, case when lh.idphonghoc is null then 1 else 0 end chua_xep,
                count(distinct lh.idphonghoc) so_phong_co_lich,
                sum(lh.so_lan) so_buoi_hocky, sum(lh.so_lan*lh.sotiet) so_tiet_hocky, count(distinct lh.idlophocphan) so_lop
              from lh left join tkb_phonghoc p on p.id=lh.idphonghoc left join tkb_toanha t on t.id=p.idtoanha
              group by t.id, t.tentoanha, case when lh.idphonghoc is null then 1 else 0 end) x
            order by x.chua_xep, x.so_buoi_hocky desc;
        ELSIF ParamKhoi = 'TIENDO_DANGKY' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            hk as (select case when p.p_hocky is null then
                      (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                        where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                        order by t.namhoc desc, t.hocky desc) where rownum=1)
                    else p.p_hocky end id from p),
            sem as (select c.namhoc, c.hocky from daotao_thoigiandaotao c where c.id=(select id from hk)),
            dot as (select t.id from daotao_thoigiandaotao t join sem on sem.namhoc=t.namhoc and sem.hocky=t.hocky),
            kh0 as (select to_date(k.ngaybatdau,'dd/mm/yyyy') bd, to_date(k.ngayketthuc,'dd/mm/yyyy') kt
                   from dangky_kehoachdangky k where k.daotao_thoigiandaotao_id in (select id from dot) and nvl(k.hieuluc,1)=1
                     and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and regexp_like(k.ngayketthuc,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$')),
            kh as (select (select min(bd) from kh0 where bd >= (select max(kt) from kh0) - 180) bd, (select max(kt) from kh0) kt from dual),
            sv as (select /*+ MATERIALIZE */ ct.core_person_id sv, max(ct.daotao_khoadaotao_id) kd_id
              from core_person_study_class s
              join core_person_study ct on ct.id=s.core_person_study_id and ct.track_id=s.track_id and ct.core_person_id=s.core_person_id
              join core_person_study_track tr on tr.id=ct.track_id and tr.core_person_id=ct.core_person_id and tr.daotao_hedaotao_id=ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id=ct.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id cross join p cross join sem
              where nvl(to_number(regexp_substr(kd.namnhaphoc,'^[0-9]+')),0) <= sem.namhoc
                and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1 and nvl(ct.is_current,0)=1 and nvl(ct.is_active,0)=1
                and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1
                and ct.study_status_id in (select m.id from chung_dulieudanhmuc m where m.ma in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL'))
                and (p.p_donvi is null or t.daotao_khoaquanly_id=p.p_donvi) and (p.p_he is null or ct.daotao_hedaotao_id=p.p_he)
              group by ct.core_person_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (select /*+ MATERIALIZE */ distinct d.qlsv_nguoihoc_id sv
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)),
            k1 as (select sv.kd_id, count(*) n, count(dk.sv) da from sv left join dk on dk.sv=sv.sv group by sv.kd_id),
            kq as (select case when k1.n >= 100 then kd.tenkhoa else 'Các khóa khác (dưới 100 SV/khóa)' end khoa_hoc,
                     case when k1.n >= 100 then nvl(to_number(regexp_substr(kd.namnhaphoc,'^[0-9]+')),1) else 0 end thutu, sum(k1.n) sv_danghoc, sum(k1.da) sv_da_dk
                   from k1 join daotao_khoadaotao kd on kd.id=k1.kd_id
                   group by case when k1.n >= 100 then kd.tenkhoa else 'Các khóa khác (dưới 100 SV/khóa)' end, case when k1.n >= 100 then nvl(to_number(regexp_substr(kd.namnhaphoc,'^[0-9]+')),1) else 0 end)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from sem) hocky_dangky, kq.khoa_hoc,
              (select case when hocky=3 then 1 else 0 end from sem) la_hocky_he, case when kh.kt < trunc(sysdate) then 1 else 0 end ky_da_ket_thuc,
              to_char(kh.bd,'dd/mm/yyyy') ngaybatdau, to_char(kh.kt,'dd/mm/yyyy') ngayketthuc, greatest(0, kh.kt - trunc(sysdate) + 1) so_ngay_con,
              kq.sv_danghoc, kq.sv_da_dk, kq.sv_danghoc - kq.sv_da_dk sv_chua_dk, round(100*kq.sv_da_dk/nullif(kq.sv_danghoc,0),1) tyle_pct
            from kq cross join kh
            where (exists (select 1 from dk) or kh.kt >= trunc(sysdate))
            order by case when kq.thutu=0 then 1 else 0 end, kq.thutu desc;
        ELSIF ParamKhoi = 'TIENDO_DANGKY_KHOA' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            hk as (select case when p.p_hocky is null then
                      (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                        where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                        order by t.namhoc desc, t.hocky desc) where rownum=1)
                    else p.p_hocky end id from p),
            sem as (select c.namhoc, c.hocky from daotao_thoigiandaotao c where c.id=(select id from hk)),
            dot as (select t.id from daotao_thoigiandaotao t join sem on sem.namhoc=t.namhoc and sem.hocky=t.hocky),
            kh0 as (select to_date(k.ngaybatdau,'dd/mm/yyyy') bd, to_date(k.ngayketthuc,'dd/mm/yyyy') kt
                   from dangky_kehoachdangky k where k.daotao_thoigiandaotao_id in (select id from dot) and nvl(k.hieuluc,1)=1
                     and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and regexp_like(k.ngayketthuc,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$')),
            kh as (select (select min(bd) from kh0 where bd >= (select max(kt) from kh0) - 180) bd, (select max(kt) from kh0) kt from dual),
            sv as (select /*+ MATERIALIZE */ ct.core_person_id sv, max(t.daotao_khoaquanly_id) khoa_id
              from core_person_study_class s
              join core_person_study ct on ct.id=s.core_person_study_id and ct.track_id=s.track_id and ct.core_person_id=s.core_person_id
              join core_person_study_track tr on tr.id=ct.track_id and tr.core_person_id=ct.core_person_id and tr.daotao_hedaotao_id=ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id=ct.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id cross join p cross join sem
              where nvl(to_number(regexp_substr(kd.namnhaphoc,'^[0-9]+')),0) <= sem.namhoc
                and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1 and nvl(ct.is_current,0)=1 and nvl(ct.is_active,0)=1
                and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1
                and ct.study_status_id in (select m.id from chung_dulieudanhmuc m where m.ma in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL'))
                and (p.p_donvi is null or t.daotao_khoaquanly_id=p.p_donvi) and (p.p_he is null or ct.daotao_hedaotao_id=p.p_he)
              group by ct.core_person_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (select /*+ MATERIALIZE */ distinct d.qlsv_nguoihoc_id sv
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)),
            kv as (select c.id from daotao_cocautochuc c join daotao_cocautochuc k on k.id=c.daotao_cocautochuc_cha_id where k.ma='KHOA/VIEN'),
            kq as (select sv.khoa_id, case when sv.khoa_id in (select id from kv) then 1 else 0 end la_khoa, count(*) sv_danghoc, count(dk.sv) sv_da_dk
                   from sv left join dk on dk.sv=sv.sv group by sv.khoa_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc||'_'||(namhoc+1)||'_'||hocky from sem) hocky_dangky, kq.khoa_id donvi_id, c.ma donvi_ma, c.ten donvi_ten,
              (select case when hocky=3 then 1 else 0 end from sem) la_hocky_he, case when kh.kt < trunc(sysdate) then 1 else 0 end ky_da_ket_thuc,
              to_char(kh.kt,'dd/mm/yyyy') ngayketthuc, greatest(0, kh.kt - trunc(sysdate) + 1) so_ngay_con,
              kq.sv_danghoc, kq.sv_da_dk, kq.sv_danghoc - kq.sv_da_dk sv_chua_dk, round(100*kq.sv_da_dk/nullif(kq.sv_danghoc,0),1) tyle_pct,
              (select nvl(sum(x.sv_danghoc),0) from kq x where x.la_khoa=0) sv_ngoai_khoa
            from kq join daotao_cocautochuc c on c.id=kq.khoa_id cross join kh
            where kq.la_khoa=1 and (exists (select 1 from dk) or kh.kt >= trunc(sysdate))
            order by tyle_pct, kq.sv_danghoc desc;
        ELSIF ParamKhoi = 'TKB_THEOTUAN' THEN
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            cur as (
              select c.namhoc, c.hocky from daotao_thoigiandaotao c
              where c.id = (select nvl(p.p_hocky, AICREATE_DB_CHUNG.HocKyHienTai) from p)
            ),
            dot0 as (select t.id from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky),
            dot as (select id from dot0 where exists (select 1 from dangky_sinhvien_lophocphan d where d.daotao_thoigiandaotao_id in (select id from dot0))),
            lh as (
              select /*+ MATERIALIZE */ h.id, h.thu, h.sotiet, h.idphonghoc, t.ngaybatdau, t.ngayketthuc, t.idlophocphan
              from tkb_lichhoc h join tkb_thoigianhoc t on t.id=h.idthoigianhoc
              join tkb_lopmonhoc l on l.id=t.idlophocphan and l.lopxoa=0 join daotao_hocphan hp on hp.id=l.idhocphan cross join p
              where l.iddot in (select id from dot)
                and not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
                and (p.p_donvi is null or hp.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=hp.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id where ct.id=l.idtochucchuongtrinh and kd.daotao_hedaotao_id=p.p_he))),
            -- dai tuan: tu tuan p2 ngay bat dau; ket thuc = muon hon giua tuan p98 ngay ket thuc va tuan cuoi (trong khung nam hoc, den 30/09 nam sau)
            -- con >= 3 buoi -> khong mat tuan hien tai / tuan cuoi ky co hoc that, nhung bo ngay nhap lech nam va tuan le te
            pham0 as (select trunc(percentile_cont(0.02) within group (order by ngaybatdau),'IW') bd, trunc(percentile_cont(0.98) within group (order by ngayketthuc),'IW') kt98,
                             trunc(max(ngayketthuc),'IW') kmax0 from lh),
            pham as (select pham0.bd, pham0.kt98, least(trunc(to_date('30/09/' || (cur.namhoc + 1), 'dd/mm/yyyy'),'IW'), pham0.kmax0) kmax from pham0 cross join cur),
            tuan as (select pham.bd + 7*(level-1) w from pham where pham.bd is not null connect by level <= (greatest(pham.kmax, pham.kt98)-pham.bd)/7 + 1),
            tong as (select sum(greatest(0, floor((lh.ngayketthuc - (lh.ngaybatdau + lh.thu - 2))/7) + 1)) so_buoi_hocky from lh),
            g as (select tuan.w, count(lh.id) so_buoi, count(distinct lh.idlophocphan) so_lop, nvl(sum(lh.sotiet),0) so_tiet, count(distinct lh.idphonghoc) so_phong
                  from tuan left join lh on tuan.w + (lh.thu-2) between lh.ngaybatdau and lh.ngayketthuc group by tuan.w),
            kt as (select greatest(pham.kt98, nvl((select max(g.w) from g where g.so_buoi >= 3), pham.kt98)) kt from pham)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(g.w,'dd/mm/yyyy') tuan_bat_dau, to_char(g.w,'IW') tuan_iso, g.so_buoi, g.so_lop, g.so_tiet, g.so_phong,
              case when trunc(sysdate,'IW')=g.w then 1 else 0 end tuan_hien_tai,
              tong.so_buoi_hocky, tong.so_buoi_hocky - sum(g.so_buoi) over () so_buoi_ngoai_dai
            from g cross join tong cross join kt
            where g.w <= kt.kt
            order by g.w;
        ELSIF ParamKhoi = 'XUHUONG_HOCKY' THEN
            OPEN rs FOR
            with p as (select cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he from dual),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            kyds as (select t.namhoc, t.hocky from tkb_lopmonhoc l join daotao_thoigiandaotao t on t.id=l.iddot where l.lopxoa=0 group by t.namhoc, t.hocky having count(*)>=100),
            sem as (select t.id, t.namhoc, t.hocky from daotao_thoigiandaotao t join kyds on kyds.namhoc=t.namhoc and kyds.hocky=t.hocky where t.id in (select distinct iddot from tkb_lopmonhoc)),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom, r.daotao_thoigiandaotao_id dot_id, r.daotao_tochucchuongtrinh_id ctid, r.daotao_hocphan_id hp
                    from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id where r.daotao_thoigiandaotao_id in (select id from sem)),
            dk as (
              select sem.namhoc, sem.hocky, d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp, d.daotao_tochucchuongtrinh_id ctid
              from dangky_sinhvien_lophocphan d join sem on sem.id=d.daotao_thoigiandaotao_id
              join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              left join ct on ct.id=d.daotao_tochucchuongtrinh_id cross join p
              where (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)
              group by sem.namhoc, sem.hocky, d.qlsv_nguoihoc_id, d.daotao_hocphan_id, d.daotao_tochucchuongtrinh_id),
            hpct as (select daotao_tochucchuongtrinh_id ctid, daotao_hocphan_id hp, max(hoctrinhapdunghoctap) tc from daotao_hocphan_chuongtrinh group by daotao_tochucchuongtrinh_id, daotao_hocphan_id),
            tc as (select dk.namhoc, dk.hocky, dk.sv, nvl(hpct.tc, nvl(h.hoctrinh,0)) sotc from dk left join hpct on hpct.ctid=dk.ctid and hpct.hp=dk.hp left join daotao_hocphan h on h.id=dk.hp),
            dka as (select namhoc, hocky, count(distinct sv) so_sv, count(*) luot_hp, sum(sotc) tong_tc from tc group by namhoc, hocky),
            lopa as (select namhoc, hocky, sum(1-huy) lop_mo, sum(huy) lop_huy from (
                       select sem.namhoc, sem.hocky, case when l.lopxoa=1 or regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ') then 1 else 0 end huy
                       from tkb_lopmonhoc l join sem on sem.id=l.iddot join daotao_hocphan h on h.id=l.idhocphan cross join p
                       where (p.p_donvi is null or h.thuocbomon_id=p.p_donvi or exists(select 1 from daotao_cocautochuc c where c.id=h.thuocbomon_id and c.daotao_cocautochuc_cha_id=p.p_donvi))
                         and (p.p_he is null or exists(select 1 from daotao_tochucchuongtrinh ct2 join daotao_khoadaotao kd2 on kd2.id=ct2.daotao_khoadaotao_id where ct2.id=l.idtochucchuongtrinh and kd2.daotao_hedaotao_id=p.p_he))) group by namhoc, hocky),
            rta as (select sem.namhoc, sem.hocky, count(distinct rut.sv||'#'||rut.hp) luot_rut from rut join sem on sem.id=rut.dot_id left join ct on ct.id=rut.ctid cross join p
                    where (p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he) group by sem.namhoc, sem.hocky),
            mo as (select t.namhoc, t.hocky from daotao_thoigiandaotao t
                   where t.id = (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t2 on t2.id=k.daotao_thoigiandaotao_id
                                   where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                                   order by t2.namhoc desc, t2.hocky desc) where rownum=1)
                     and exists (select 1 from dangky_kehoachdangky k join daotao_thoigiandaotao t3 on t3.id=k.daotao_thoigiandaotao_id
                                 where t3.namhoc=t.namhoc and t3.hocky=t.hocky and nvl(k.hieuluc,1)=1
                                   and regexp_like(k.ngayketthuc,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngayketthuc,'dd/mm/yyyy') >= trunc(sysdate)))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kyds.namhoc||'_'||(kyds.namhoc+1)||'_'||kyds.hocky hocky,
              kyds.namhoc||'_'||(kyds.namhoc+1)||'_'||kyds.hocky
                ||case when mo.namhoc is not null and kyds.hocky=3 then ' (hè, đang đăng ký)' when mo.namhoc is not null then ' (đang đăng ký)' when kyds.hocky=3 then ' (hè)' end hoc_ky_nhan,
              case when mo.namhoc is not null then 1 else 0 end dang_dangky, nvl(lopa.lop_mo,0) lop_mo, nvl(lopa.lop_huy,0) lop_huy, nvl(dka.so_sv,0) so_sv_dangky, nvl(dka.luot_hp,0) luot_hocphan, nvl(dka.tong_tc,0) tong_tinchi,
              round(dka.tong_tc/nullif(dka.so_sv,0),2) tc_binhquan_sv, nvl(rta.luot_rut,0) luot_rut_hp
            from kyds left join lopa on lopa.namhoc=kyds.namhoc and lopa.hocky=kyds.hocky left join dka on dka.namhoc=kyds.namhoc and dka.hocky=kyds.hocky left join rta on rta.namhoc=kyds.namhoc and rta.hocky=kyds.hocky
              left join mo on mo.namhoc=kyds.namhoc and mo.hocky=kyds.hocky
            order by kyds.namhoc, kyds.hocky;
        ELSIF ParamKhoi IN ('TINCHI_CHITIET', 'DS_SV_TINCHI', 'DS_SV_CHUA_DK') THEN
            -- [2026-12-19] so tin chi dang ky hieu luc cua tung SV trong hoc ky (cung cach tinh PHANBO_TINCHI_SV, tru rut hoc phan)
            -- TINCHI_CHITIET: so SV theo TUNG muc tin chi; DS_SV_TINCHI: danh sach SV (giao dien loc khoang tu-den, xuat Excel)
            -- DS_SV_CHUA_DK: SV dang hoc (tai thoi diem xem, nhu o "SV dang hoc chua dang ky") khong co dang ky hieu luc nao
            -- Hoc ky: chon cu the -> ky do; "Tu dong" -> ky co dot dang ky moi nhat da bat dau (giong muc Dot dang ky hoc)
            -- ParamThamSo DOT=<id dot hoc> -> chi tinh dang ky cua dot do (bo trong = moi dot trong hoc ky)
            OPEN rs FOR
            with p as (select cast(v_hocky as varchar2(100)) p_hocky, cast(v_donvi as varchar2(100)) p_donvi, cast(v_he as varchar2(100)) p_he, cast(ParamKhoi as varchar2(30)) p_khoi,
                         cast(regexp_substr(';' || v_thamso || ';', ';DOT=([0-9A-Za-z]+);', 1, 1, null, 1) as varchar2(100)) p_dot from dual),
            hk as (select case when p.p_hocky is null then
                      (select tg from (select k.daotao_thoigiandaotao_id tg from dangky_kehoachdangky k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                        where nvl(k.hieuluc,1)=1 and regexp_like(k.ngaybatdau,'^[0-9]{2}/[0-9]{2}/[0-9]{4}$') and to_date(k.ngaybatdau,'dd/mm/yyyy') <= sysdate
                        order by t.namhoc desc, t.hocky desc) where rownum=1)
                    else p.p_hocky end id from p),
            cur as (select c.namhoc, c.hocky from daotao_thoigiandaotao c where c.id=(select id from hk)),
            dot as (select t.id, t.dothoc from daotao_thoigiandaotao t join cur on cur.namhoc=t.namhoc and cur.hocky=t.hocky cross join p
                    where p.p_dot is null or t.id = p.p_dot),
            nhan as (select (select namhoc||'_'||(namhoc+1)||'_'||hocky from cur)
                       || case when (select p_dot from p) is not null then ',' || (select max(dothoc) from dot) end hoc_ky from dual),
            ct as (select ct.id, ct.daotao_khoaquanly_id khoa, kd.daotao_hedaotao_id he from daotao_tochucchuongtrinh ct join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id),
            rut as (select /*+ MATERIALIZE */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where r.daotao_thoigiandaotao_id in (select id from dot)),
            dk as (
              select /*+ MATERIALIZE */ d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp, d.daotao_tochucchuongtrinh_id ctid, max(d.dangky_kehoachdangky_id) kh
              from dangky_sinhvien_lophocphan d join tkb_lopmonhoc l on l.id=d.dangky_lophocphan_id and l.lopxoa=0
              left join ct on ct.id=d.daotao_tochucchuongtrinh_id cross join p
              where d.daotao_thoigiandaotao_id in (select id from dot)
                and (p.p_khoi = 'DS_SV_CHUA_DK' or ((p.p_donvi is null or ct.khoa=p.p_donvi) and (p.p_he is null or ct.he=p.p_he)))
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.lop=d.dangky_lophocphan_id)
                and not exists (select 1 from rut where rut.sv=d.qlsv_nguoihoc_id and rut.nhom=l.idsttnhom)
              group by d.qlsv_nguoihoc_id, d.daotao_hocphan_id, d.daotao_tochucchuongtrinh_id),
            hpct as (select daotao_tochucchuongtrinh_id ctid, daotao_hocphan_id hp, max(hoctrinhapdunghoctap) tc from daotao_hocphan_chuongtrinh group by daotao_tochucchuongtrinh_id, daotao_hocphan_id),
            sv as (select /*+ MATERIALIZE */ dk.sv, sum(nvl(hpct.tc, nvl(h.hoctrinh,0))) tc, count(distinct dk.hp) so_hp, max(dk.ctid) ctid,
                     max(k.sotinchitoithieu) tc_min, max(k.sotinchitoida) tc_max
                   from dk left join hpct on hpct.ctid=dk.ctid and hpct.hp=dk.hp left join daotao_hocphan h on h.id=dk.hp left join dangky_kehoachdangky k on k.id=dk.kh group by dk.sv),
            tg as (select /*+ MATERIALIZE */ sv.tc, count(*) so_sv, sum(case when sv.tc < sv.tc_min then 1 else 0 end) duoi_toithieu, sum(case when sv.tc > sv.tc_max then 1 else 0 end) vuot_toida from sv group by sv.tc),
            -- SV dang hoc (cung dieu kien o muc DANGKY_MO), chi tinh khi lay DS_SV_CHUA_DK
            dh as (select /*+ MATERIALIZE */ ct.core_person_id sv, max(ct.daotao_tochucchuongtrinh_id) ctid, max(kd.tenkhoa) khoa_hoc
              from core_person_study_class s
              join core_person_study ct on ct.id=s.core_person_study_id and ct.track_id=s.track_id and ct.core_person_id=s.core_person_id
              join core_person_study_track tr on tr.id=ct.track_id and tr.core_person_id=ct.core_person_id and tr.daotao_hedaotao_id=ct.daotao_hedaotao_id
              join daotao_tochucchuongtrinh t on t.id=ct.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kd on kd.id=ct.daotao_khoadaotao_id cross join p cross join cur
              where p.p_khoi = 'DS_SV_CHUA_DK'
                and nvl(to_number(regexp_substr(kd.namnhaphoc,'^[0-9]+')),0) <= cur.namhoc
                and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1 and nvl(ct.is_current,0)=1 and nvl(ct.is_active,0)=1
                and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1
                and ct.study_status_id in (select m.id from chung_dulieudanhmuc m where m.ma in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL'))
                and (p.p_donvi is null or t.daotao_khoaquanly_id=p.p_donvi) and (p.p_he is null or ct.daotao_hedaotao_id=p.p_he)
              group by ct.core_person_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ x.* from (
              select 1 nhom_kq, (select hoc_ky from nhan) hoc_ky, tg.tc so_tc, tg.tc||' TC' muc_tc, tg.so_sv, round(100*ratio_to_report(tg.so_sv) over (),1) tyle_pct,
                     sum(tg.so_sv) over (order by tg.tc) luyke_sv, tg.duoi_toithieu duoi_toithieu_kehoach, tg.vuot_toida vuot_toida_kehoach,
                     cast(null as varchar2(100)) ma_sv, cast(null as varchar2(300)) ho_ten, cast(null as varchar2(100)) lop_ql, cast(null as varchar2(300)) khoa_hoc, cast(null as varchar2(500)) khoa_ql, cast(null as varchar2(500)) chuongtrinh,
                     to_number(null) so_hp, to_number(null) tc_toithieu, to_number(null) tc_toida, cast(null as varchar2(100)) so_voi_kehoach
              from tg where (select p_khoi from p) = 'TINCHI_CHITIET'
              union all
              select 2, (select hoc_ky from nhan), sv.tc, sv.tc||' TC', to_number(null), to_number(null), to_number(null), to_number(null), to_number(null),
                     cp.current_employee_code, trim(cp.last_name || ' ' || cp.middle_name || ' ' || cp.first_name),
                     (select max(l.ma) from core_person_study_class sc join daotao_lopquanly l on l.id = sc.daotao_lopquanly_id where sc.core_person_id = sv.sv and sc.is_current = 1 and sc.is_active = 1),
                     cast(null as varchar2(300)), o.name, c2.machuongtrinh || ' - ' || c2.tenchuongtrinh,
                     sv.so_hp, sv.tc_min, sv.tc_max,
                     case when sv.tc < sv.tc_min then 'Dưới tối thiểu' when sv.tc > sv.tc_max then 'Vượt tối đa' when coalesce(sv.tc_min, sv.tc_max) is not null then 'Trong khoảng' end
              from sv join core_person cp on cp.id = sv.sv
              left join daotao_tochucchuongtrinh c2 on c2.id = sv.ctid left join core_org_unit o on o.id = c2.daotao_khoaquanly_id
              where (select p_khoi from p) = 'DS_SV_TINCHI'
              union all
              select 3, (select hoc_ky from nhan), 0, cast(null as varchar2(30)), to_number(null), to_number(null), to_number(null), to_number(null), to_number(null),
                     cp.current_employee_code, trim(cp.last_name || ' ' || cp.middle_name || ' ' || cp.first_name),
                     (select max(l.ma) from core_person_study_class sc join daotao_lopquanly l on l.id = sc.daotao_lopquanly_id where sc.core_person_id = dh.sv and sc.is_current = 1 and sc.is_active = 1),
                     dh.khoa_hoc, o.name, c2.machuongtrinh || ' - ' || c2.tenchuongtrinh,
                     to_number(null), to_number(null), to_number(null), cast(null as varchar2(100))
              from dh join core_person cp on cp.id = dh.sv
              left join daotao_tochucchuongtrinh c2 on c2.id = dh.ctid left join core_org_unit o on o.id = c2.daotao_khoaquanly_id
              where (select p_khoi from p) = 'DS_SV_CHUA_DK' and not exists (select 1 from dk where dk.sv = dh.sv)) x
            order by x.so_tc, x.khoa_ql, x.lop_ql, x.ma_sv;
        ELSE
            ParamErr := 'Khong co khoi DAOTAO.' || ParamKhoi;
            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        -- [SUA TAY sau gen_pkg.py — sinh lai thi chay research/daotao/build/them_boloc.py]
        -- 'HOCKY': chi hoc ky co dang ky hoc tren cau truc moi (co dot hoc >= 500 dong DANGKY_SINHVIEN_LOPHOCPHAN; tu 2025_2026_2).
        -- MACDINH = 0 het: trang khai bao all:'Tu dong...' -> mac dinh gui NULL -> khoi lop/TKB lay hoc ky dang hoc
        -- (HocKyHienTai), khoi dot dang ky lay hoc ky moi nhat co ke hoach dang ky da bat dau. Chon 1 ky cu the -> moi khoi dung ky do.
        vHK  VARCHAR2(100) := AICREATE_DB_CHUNG.HocKyHienTai;
        vMoId VARCHAR2(100);
        vMoMa NUMBER;
    BEGIN
        ParamErr := NULL;
        IF ParamLoai = 'HOCKY' THEN
            BEGIN
                SELECT tg INTO vMoId FROM (
                    SELECT k.daotao_thoigiandaotao_id tg FROM dangky_kehoachdangky k JOIN daotao_thoigiandaotao t ON t.id = k.daotao_thoigiandaotao_id
                    WHERE NVL(k.hieuluc, 1) = 1 AND REGEXP_LIKE(k.ngaybatdau, '^[0-9]{2}/[0-9]{2}/[0-9]{4}$')
                      AND TO_DATE(k.ngaybatdau, 'dd/mm/yyyy') <= SYSDATE
                    ORDER BY t.namhoc DESC, t.hocky DESC) WHERE ROWNUM = 1;
                SELECT MAX(t.namhoc * 10 + t.hocky) INTO vMoMa FROM daotao_thoigiandaotao t
                WHERE t.id = vMoId
                  AND EXISTS (SELECT 1 FROM dangky_kehoachdangky k JOIN daotao_thoigiandaotao t3 ON t3.id = k.daotao_thoigiandaotao_id
                              WHERE t3.namhoc = t.namhoc AND t3.hocky = t.hocky AND NVL(k.hieuluc, 1) = 1
                                AND REGEXP_LIKE(k.ngayketthuc, '^[0-9]{2}/[0-9]{2}/[0-9]{4}$')
                                AND TO_DATE(k.ngayketthuc, 'dd/mm/yyyy') >= TRUNC(SYSDATE));
            EXCEPTION WHEN NO_DATA_FOUND THEN vMoMa := NULL;
            END;
            OPEN rs FOR
            SELECT t.id AS ID,
                   t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky
                     || CASE WHEN t.namhoc * 10 + t.hocky = vMoMa THEN ' (đang đăng ký)'
                             WHEN t.id = vHK THEN ' (đang học)'
                             WHEN t.hocky = 3 THEN ' (hè)' END AS TEN,
                   t.namhoc AS NAMHOC, t.hocky AS HOCKY, 0 AS MACDINH
            FROM daotao_thoigiandaotao t
            WHERE t.hocky IS NOT NULL AND t.dothoc IS NULL AND t.thang IS NULL
              AND EXISTS (SELECT 1 FROM daotao_thoigiandaotao k WHERE k.namhoc = t.namhoc AND k.hocky = t.hocky
                          AND (SELECT COUNT(*) FROM dangky_sinhvien_lophocphan d WHERE d.daotao_thoigiandaotao_id = k.id AND ROWNUM <= 500) >= 500)
            ORDER BY t.namhoc DESC, t.hocky DESC;
        ELSIF ParamLoai = 'DOT' THEN
            -- [2026-12-19] dot hoc cua hoc ky dang chon (ParamThamSo HOCKY=<id>; trong = ky co dot dang ky moi nhat da bat dau), chi dot co dang ky
            vMoId := REGEXP_SUBSTR(';' || ParamThamSo || ';', ';HOCKY=([0-9A-Za-z]+);', 1, 1, NULL, 1);
            IF vMoId IS NULL THEN
                BEGIN
                    SELECT tg INTO vMoId FROM (
                        SELECT k.daotao_thoigiandaotao_id tg FROM dangky_kehoachdangky k JOIN daotao_thoigiandaotao t ON t.id = k.daotao_thoigiandaotao_id
                        WHERE NVL(k.hieuluc, 1) = 1 AND REGEXP_LIKE(k.ngaybatdau, '^[0-9]{2}/[0-9]{2}/[0-9]{4}$')
                          AND TO_DATE(k.ngaybatdau, 'dd/mm/yyyy') <= SYSDATE
                        ORDER BY t.namhoc DESC, t.hocky DESC) WHERE ROWNUM = 1;
                EXCEPTION WHEN NO_DATA_FOUND THEN vMoId := NULL;
                END;
            END IF;
            OPEN rs FOR
            SELECT t.id AS ID,
                   t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky || ',' || t.dothoc
                     || CASE WHEN t.ngaybatdaudothoc IS NOT NULL THEN ' (từ ' || TO_CHAR(t.ngaybatdaudothoc, 'dd/mm/yyyy') || ')' END AS TEN,
                   0 AS MACDINH
            FROM daotao_thoigiandaotao t
            JOIN daotao_thoigiandaotao c ON c.id = vMoId AND c.namhoc = t.namhoc AND c.hocky = t.hocky
            WHERE t.dothoc IS NOT NULL
              AND EXISTS (SELECT 1 FROM dangky_sinhvien_lophocphan d WHERE d.daotao_thoigiandaotao_id = t.id)
            ORDER BY t.dothoc;
        ELSE
            ParamErr := 'Khong co bo loc DAOTAO.' || ParamLoai;
            OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_DAOTAO;
