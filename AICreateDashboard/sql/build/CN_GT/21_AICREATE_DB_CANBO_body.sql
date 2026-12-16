create or replace package body AICREATE_DB_CANBO is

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
        IF ParamKhoi = 'BUOI_THEOTUAN' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk, v_nguoidung nd, trunc(sysdate) homnay from dual),
            -- khoang ngay hop ly cua nam hoc dang chon (01/07/N - 30/09/N+1): tuan ngoai khoang = lich bat thuong (thuong do nhap nham nam tren TKB)
            nh as (select to_date('01/07/'||c.namhoc,'dd/mm/yyyy') nh_tu, to_date('30/09/'||(c.namhoc+1),'dd/mm/yyyy') nh_den from daotao_thoigiandaotao c join p on c.id=p.hk),
            dot as (select t.id from daotao_thoigiandaotao t join daotao_thoigiandaotao c on c.namhoc=t.namhoc and c.hocky=t.hocky join p on c.id=p.hk),
            lop as (select /*+ MATERIALIZE */ l.id from tkb_lopmonhoc l where l.iddot in (select id from dot) and nvl(l.congbolich,0)=1),
            lich as (select distinct t.idlophocphan lop_id, h.id lichhoc_id, h.thu, h.giobatdau, nvl(h.sotiet, h.tietketthuc-h.tietbatdau+1) sotiet, trunc(t.ngaybatdau) bd, trunc(t.ngayketthuc) kt
                     from tkb_lichhocgiaovien g join tkb_lichhoc h on h.id=g.idlichhoc join tkb_thoigianhoc t on t.id=h.idthoigianhoc cross join p
                     where g.idgiaovien=p.nd and t.idlophocphan in (select id from lop)),
            ngay as (select (select min(bd) from lich) + level - 1 d from dual connect by level <= nvl((select max(kt) - min(bd) + 1 from lich),0)),
            buoi as (select lich.lop_id, lich.giobatdau, lich.sotiet, ngay.d from lich join ngay on ngay.d between lich.bd and lich.kt and (ngay.d - trunc(ngay.d,'IW') + 2) = lich.thu),
            cc as (select /*+ MATERIALIZE */ distinct c.diem_danhsachhoc_id lop_id, c.ngayghinhan, c.gio from qlsv_nguoihoc_chuyencan c
                   where c.diem_danhsachhoc_id in (select distinct lop_id from lich)),
            w as (
            select trunc(b.d,'IW') tu,
                   count(*) so_buoi, sum(b.sotiet) so_tiet, count(distinct b.lop_id) so_lop,
                   sum(case when b.d < p.homnay then 1 else 0 end) so_buoi_da_qua,
                   sum(case when b.d < p.homnay and exists (select 1 from cc where cc.lop_id=b.lop_id and cc.ngayghinhan=to_char(b.d,'dd/mm/yyyy') and cc.gio=b.giobatdau) then 1 else 0 end) so_buoi_da_diemdanh,
                   case when trunc(b.d,'IW') = trunc(p.homnay,'IW') then 1 else 0 end tuan_hien_tai,
                   sum(case when b.d < nh.nh_tu or b.d > nh.nh_den then 1 else 0 end) buoi_bat_thuong
            from buoi b cross join p cross join nh
            group by trunc(b.d,'IW'), p.homnay)
            -- nhan tuan co nam (dd/mm/yy) khi cac tuan trai qua 2 nam tro len
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(w.tu, case when min(extract(year from w.tu)) over () = max(extract(year from w.tu+6)) over () then 'dd/mm' else 'dd/mm/yy' end) tuan,
                   to_char(w.tu,'dd/mm/yyyy') tuan_tu_ngay, to_char(w.tu+6,'dd/mm/yyyy') tuan_den_ngay,
                   w.so_buoi, w.so_tiet, w.so_lop, w.so_buoi_da_qua, w.so_buoi_da_diemdanh, w.tuan_hien_tai, w.buoi_bat_thuong,
                   case when w.buoi_bat_thuong > 0 then 1 else 0 end bat_thuong
            from w
            order by w.tu;
        ELSIF ParamKhoi = 'CHUYENCAN_LOP' THEN
            OPEN rs FOR select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk, v_nguoidung nd, trunc(sysdate) homnay from dual),
            dot as (select t.id from daotao_thoigiandaotao t join daotao_thoigiandaotao c on c.namhoc=t.namhoc and c.hocky=t.hocky join p on c.id=p.hk),
            lop as (
              select /*+ MATERIALIZE */ l.id, nvl(l.idsttnhom, l.id) nhom from tkb_lopmonhoc l cross join p
              where l.iddot in (select id from dot) and nvl(l.congbolich,0)=1
                and (exists (select 1 from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id
                             where t.idlophocphan=l.id and g.idgiaovien=p.nd)
                  or exists (select 1 from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id
                             where t.idlophocphan=l.id and pc.idgiaovien=p.nd and not exists (select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id))
                  or (exists (select 1 from tkb_pclophocphangiaovien pc where pc.idlophocphan=l.id and pc.idgiaovien=p.nd)
                      and not exists (select 1 from tkb_thoigianhoc t where t.idlophocphan=l.id)))),
            kv as (select d.id, d.ma, nvl(d.heso1,0) comat from chung_dulieudanhmuc d join chung_tendanhmuc t on t.id=d.chung_tendanhmuc_id where t.madanhmuc='QLSV.KIEUCHUYENCAN'),
            -- SV da rut hoc phan (rut ghi o bat ky lop nao cua ky, so theo nhom LT/TH) -> khong tinh diem danh — cung quy tac trang Cong tac SV
            rut as (select /*+ MATERIALIZE */ distinct r.qlsv_nguoihoc_id sv, nvl(lr.idsttnhom, lr.id) nhom
                    from dangky_sinhvien_lophocphan_rtp r join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
                    where lr.iddot in (select id from dot)),
            cc as (select /*+ MATERIALIZE */ c.diem_danhsachhoc_id lop_id, c.qlsv_nguoihoc_id sv, c.ngayghinhan, c.gio, c.phut, kv.ma, kv.comat,
                          case when nvl(c.soluong,0) > 0 then c.soluong else nvl(c.tietketthuc - c.tietbatdau + 1, 0) end sotiet
                   from qlsv_nguoihoc_chuyencan c join kv on kv.id=c.kieuchuyencan_id join lop on lop.id=c.diem_danhsachhoc_id cross join p
                   where nvl(c.khongcotrongtkb,0)=0
                     and to_date(c.ngayghinhan,'dd/mm/yyyy') <= p.homnay
                     and not exists (select 1 from rut where rut.sv=c.qlsv_nguoihoc_id and rut.nhom=lop.nhom)),
            agg as (select lop_id, count(distinct ngayghinhan||'#'||gio||'#'||phut) so_buoi_dd, count(*) luot, sum(case when ma='C' then 1 else 0 end) luot_comat,
                           sum(case when ma='K' then 1 else 0 end) luot_vang_kp, sum(case when ma='P' then 1 else 0 end) luot_vang_cp,
                           sum(sotiet) tiet_dd, sum(case when comat=0 then sotiet else 0 end) tiet_vang, count(distinct sv) so_sv
                    from cc group by lop_id),
            -- SV vang > 20%: giong man Diem danh (PKG_CONGTHONGTINCANBO.LayDSDangKyHoc_2): % = pkg_chuyencan_thongtin.LaySoTietVangTheoLopHocPhan(SV, lop) x 100
            --   / pkg_chuyencan_thongtin.LayTongSoTietHocCuaLopHP(lop). Tu so = tiet vang cua SV o lop + cac lop cung IDSTTNHOM (khong loc ngay), mau so = tong tiet
            --   theo TKB cua RIENG lop; SV = dang ky tru rut hoc phan (danh sach cua man hinh)
            tt as (select /*+ MATERIALIZE */ a.lop_id, pkg_chuyencan_thongtin.LayTongSoTietHocCuaLopHP(a.lop_id) tong_tiet from agg a),
            nhom as (select a.lop_id, a.lop_id sib_id from agg a
                     union select a.lop_id, x.id from agg a join tkb_lopmonhoc l on l.id=a.lop_id join tkb_lopmonhoc x on x.idsttnhom=l.idsttnhom),
            dkl as (select /*+ MATERIALIZE */ o.dangky_lophocphan_id lop_id, o.qlsv_nguoihoc_id sv from dangky_sinhvien_lophocphan o
                    where o.dangky_lophocphan_id in (select lop_id from agg)
                      and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r where r.dangky_lophocphan_id=o.dangky_lophocphan_id and r.qlsv_nguoihoc_id=o.qlsv_nguoihoc_id)),
            vang as (select /*+ MATERIALIZE */ nhom.lop_id, c.qlsv_nguoihoc_id sv,
                            sum(case when nvl(c.soluong,0)=0 then nvl(c.tietketthuc,0)-nvl(c.tietbatdau,0)+1 else c.soluong end) tv
                     from qlsv_nguoihoc_chuyencan c join kv on kv.id=c.kieuchuyencan_id and kv.comat=0 join nhom on nhom.sib_id=c.diem_danhsachhoc_id
                     where nvl(c.khongcotrongtkb,0)=0 group by nhom.lop_id, c.qlsv_nguoihoc_id),
            svn as (select dkl.lop_id, dkl.sv, v.tv from dkl join vang v on v.lop_id=dkl.lop_id and v.sv=dkl.sv)
            select l.malop, l.tenlop, a.so_buoi_dd, a.luot, a.luot_comat, a.luot_vang_kp, a.luot_vang_cp,
                   round(100*(a.luot_vang_kp + a.luot_vang_cp)/nullif(a.luot,0),1) tyle_vang_luot_pct,
                   round(100*a.tiet_vang/nullif(a.tiet_dd,0),1) tyle_vang_tiet_pct,
                   (select count(*) from svn s join tt on tt.lop_id=s.lop_id where s.lop_id=a.lop_id and s.tv*100 > 20*tt.tong_tiet) sv_vang_tren20,
                   (select tt.tong_tiet from tt where tt.lop_id=a.lop_id) tong_tiet_lop, (select count(*) from dkl where dkl.lop_id=a.lop_id) siso,
                   a.so_sv so_sv_co_diemdanh
            from agg a join tkb_lopmonhoc l on l.id=a.lop_id
            order by tyle_vang_tiet_pct desc nulls last, l.malop
            ) where rownum <= 30;
        ELSIF ParamKhoi = 'COVAN_LOP' THEN
            OPEN rs FOR
            with p as (select v_nguoidung nd from dual),
            lopcv as (select c.daotao_lopquanly_id lop_id from daotao_lopquanly_covan c cross join p where c.giangvien_id = p.nd
                      union
                      select l.id from daotao_lopquanly l cross join p where l.giaovienchunhiem_id = p.nd),
            sv as (select /*+ MATERIALIZE */ s.daotao_lopquanly_id lop_id, ct.core_person_id pid, dm.ma st
                   from core_person_study_class s
                   join core_person_study ct on ct.id = s.core_person_study_id and ct.track_id = s.track_id and ct.core_person_id = s.core_person_id
                   join core_person_study_track tr on tr.id = ct.track_id and tr.core_person_id = ct.core_person_id
                   left join chung_dulieudanhmuc dm on dm.id = ct.study_status_id
                   where s.daotao_lopquanly_id in (select lop_id from lopcv)
                     and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1 and nvl(ct.is_current,0)=1 and nvl(ct.is_active,0)=1
                     and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1),
            -- ky xu ly hoc vu chinh thuc gan nhat (ke hoach KETQUACHINHTHUC = 1)
            kyxl as (select max(t.id) keep (dense_rank last order by t.namhoc, t.hocky) hk_id
                     from xlhv_kehoachxuly k join daotao_thoigiandaotao t on t.id = k.daotao_thoigiandaotao_id where k.ketquachinhthuc = '1'),
            xl as (select x.daotao_lopquanly_id lop_id, x.qlsv_nguoihoc_id pid, nvl(x.mucxuly_thaydoi_id, x.mucxuly_id) muc
                   from xlhv_ketquaxuly x join xlhv_kehoachxuly k on k.id = x.xlhv_kehoachxuly_id and k.ketquachinhthuc = '1'
                   where k.daotao_thoigiandaotao_id = (select hk_id from kyxl) and x.daotao_lopquanly_id in (select lop_id from lopcv))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ l.ma ma_lop, l.ten ten_lop,
                   count(distinct sv.pid) so_sv,
                   count(distinct case when sv.st  in ('NORMAL') then sv.pid end) so_sv_danghoc,
                   count(distinct case when sv.st  in ('REPEATE', 'RESERVE') then sv.pid end) so_sv_nghitamthoi,
                   (select pkg_chung.LayThongTinThoiGianDaoTao(hk_id) from kyxl) ky_xulyhocvu,
                   (select count(distinct pid) from xl where xl.lop_id = l.id and xl.muc like '73B87D4A%') so_sv_canhbao,
                   (select count(distinct pid) from xl where xl.lop_id = l.id and xl.muc like '3824A05E%') so_sv_buocthoihoc
            from lopcv join daotao_lopquanly l on l.id = lopcv.lop_id left join sv on sv.lop_id = l.id
            group by l.id, l.ma, l.ten
            order by l.ma;
        ELSIF ParamKhoi = 'DOILICH' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk, v_nguoidung nd from dual),
            dot as (select t.id from daotao_thoigiandaotao t join daotao_thoigiandaotao c on c.namhoc=t.namhoc and c.hocky=t.hocky join p on c.id=p.hk),
            yc as (select distinct y.tkb_lichgiang_doi_thongtin_id tt_id
                   from tkb_lichgiang_doi_yeucau y join tkb_lopmonhoc l on l.id=y.idlophocphan cross join p
                   where y.giangvien_id=p.nd and l.iddot in (select id from dot)),
            xn as (select x.sanpham_id, max(x.tinhtrang_id) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) tt
                   from tkb_lichgiang_xacnhandoilich x where x.sanpham_id in (select tt_id from yc) group by x.sanpham_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(dm.ma,'CHUAXULY') ma_tinhtrang, nvl(dm.ten,'Chưa xử lý') tinhtrang, count(*) so_yeucau
            from yc left join xn on xn.sanpham_id=yc.tt_id left join chung_dulieudanhmuc dm on dm.id=xn.tt
            group by dm.ma, dm.ten
            order by decode(nvl(dm.ma,'CHUAXULY'),'CHUAXULY',1,'DANGXEMXET',2,'DUYET',3,'KHONGDUYET',4,5);
        ELSIF ParamKhoi = 'KETQUA_HOCPHAN' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk0, v_nguoidung nd from dual),
            -- ky xem ket qua: hoc ky GAN NHAT truoc hoc ky dang chon (gom ca hoc ky he HK3) ma GV co nhom lop da co ket qua; xet toi da 3 ky lien truoc
            ky as (select /*+ MATERIALIZE */ id, namhoc, hocky, maky from (
                     select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky maky from daotao_thoigiandaotao t
                     where t.hocky in (1,2,3) and t.dothoc is null and t.thang is null
                       and t.namhoc*10+t.hocky < (select AICREATE_DB_CHUNG.MaKy(hk0) from p)
                     order by t.namhoc desc, t.hocky desc) where rownum <= 3),
            dot as (select ky.maky, t.id from daotao_thoigiandaotao t join ky on ky.namhoc=t.namhoc and ky.hocky=t.hocky),
            lop as (
              select /*+ MATERIALIZE */ dot.maky, l.id, nvl(l.idsttnhom, l.id)||'#'||l.idhocphan nhom from tkb_lopmonhoc l join dot on dot.id=l.iddot cross join p
              where nvl(l.congbolich,0)=1
                and (exists (select 1 from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id
                             where t.idlophocphan=l.id and g.idgiaovien=p.nd)
                  or exists (select 1 from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id
                             where t.idlophocphan=l.id and pc.idgiaovien=p.nd and not exists (select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id))
                  or (exists (select 1 from tkb_pclophocphangiaovien pc where pc.idlophocphan=l.id and pc.idgiaovien=p.nd)
                      and not exists (select 1 from tkb_thoigianhoc t where t.idlophocphan=l.id)))),
            -- chi sinh vien DANG KY (tru rut hoc phan) o CHINH lop cua GV
            svlop as (select /*+ MATERIALIZE */ distinct lop.maky, lop.nhom, o.qlsv_nguoihoc_id sv from dangky_sinhvien_lophocphan o join lop on lop.id=o.dangky_lophocphan_id
                      where not exists (select 1 from dangky_sinhvien_lophocphan_rtp r where r.dangky_lophocphan_id=o.dangky_lophocphan_id and r.qlsv_nguoihoc_id=o.qlsv_nguoihoc_id)),
            -- diem tong ket co the ghi o lop LT hoac lop TH cung nhom (cung IDSTTNHOM + hoc phan) -> tim TKM o moi lop cua nhom, nhung chi cua SV thuoc lop GV
            nhomlop as (select x.id, dot.maky, nvl(x.idsttnhom, x.id)||'#'||x.idhocphan nhom, x.idhocphan from tkb_lopmonhoc x join dot on dot.id=x.iddot
                        where nvl(x.idsttnhom, x.id)||'#'||x.idhocphan in (select nhom from lop)),
            d0 as (select /*+ MATERIALIZE */ nl.maky, nl.nhom, nl.idhocphan, d.qlsv_nguoihoc_id sv, d.diem, dm.ma, dm.heso1
                   from diem_nguoihoc_tongketmon d join nhomlop nl on nl.id=d.diem_danhsachhoc_id join chung_dulieudanhmuc dm on dm.id=d.diemquydoi_id
                   where exists (select 1 from svlop s where s.maky=nl.maky and s.nhom=nl.nhom and s.sv=d.qlsv_nguoihoc_id)),
            -- chi nhom lop DA CO KET QUA: so dong diem >= 50% so SV cua GV trong nhom (loai nhom con cho thi, moi co vai dong F cua SV bi cam thi)
            dk as (select maky, nhom, count(*) so_dk from svlop group by maky, nhom),
            du as (select d0.maky, d0.nhom from d0 join dk on dk.maky=d0.maky and dk.nhom=d0.nhom group by d0.maky, d0.nhom, dk.so_dk having count(*) >= 0.5*dk.so_dk),
            chon as (select max(maky) maky from du),
            d as (select d0.* from d0 join du on du.maky=d0.maky and du.nhom=d0.nhom where d0.maky=(select maky from chon)),
            -- ket qua SAU THI LAI: dat neu co dong tong ket mon nao cua hoc ky dat (gom danh sach thi lai rieng) — cung quy tac trang Ket qua hoc tap
            dbest as (select /*+ MATERIALIZE */ b.sv, b.idhocphan,
                             max(case when x.danhgia_id in ('24D0B8A9DC4047DEB4E0C9394F73A75C','6D43E59940A648D99C94D0546461EAA2','E9EDC6D76867471CB4BE2733D2D6F1A7')
                                    or (x.danhgia_id is null and x.diemquydoi_id not in ('B00FF1C1CBD844F78873592381E6E324','277CFE61A39040A08C3F098695E21BF6')) then 1 else 0 end) dat_best
                      from (select distinct sv, idhocphan from d) b
                      join diem_nguoihoc_tongketmon x on x.qlsv_nguoihoc_id=b.sv and x.daotao_hocphan_id=b.idhocphan
                      join daotao_thoigiandaotao tg on tg.id=x.daotao_thoigiandaotao_id
                      join ky on ky.namhoc=tg.namhoc and ky.hocky=tg.hocky and ky.maky=(select maky from chon)
                      group by b.sv, b.idhocphan),
            lopc as (select lop.id, lop.nhom, (select x.idhocphan from tkb_lopmonhoc x where x.id=lop.id) idhocphan from lop where lop.maky=(select maky from chon))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select pkg_chung.LayThongTinThoiGianDaoTao(ky.id) from ky where ky.maky=(select maky from chon)) hocky,
                   hp.ma mahocphan, hp.ten tenhocphan,
                   (select count(distinct lc.nhom) from lopc lc where lc.idhocphan=d.idhocphan) so_nhom_gv,
                   count(distinct d.nhom) so_nhom_lop, count(*) so_sv_co_diem, count(distinct d.sv) so_sv_khac, round(avg(d.diem),2) diem_tb_he10,
                   sum(case when d.ma in ('F','NP') then 0 else 1 end) so_dat,
                   sum(case when d.ma in ('F','NP') then 1 else 0 end) so_khong_dat,
                   round(100*sum(case when d.ma in ('F','NP') then 0 else 1 end)/count(*),1) ty_le_dat_pct,
                   round(100*sum(case when d.ma in ('A+','A','B+','B') then 1 else 0 end)/count(*),1) ty_le_ab_pct,
                   sum(greatest(case when d.ma in ('F','NP') then 0 else 1 end, nvl(b.dat_best,0))) so_dat_sau_thilai,
                   round(100*sum(greatest(case when d.ma in ('F','NP') then 0 else 1 end, nvl(b.dat_best,0)))/count(*),1) ty_le_dat_sau_thilai_pct
            from d left join daotao_hocphan hp on hp.id=d.idhocphan
            left join dbest b on b.sv=d.sv and b.idhocphan=d.idhocphan
            group by d.idhocphan, hp.ma, hp.ten
            order by ty_le_dat_pct, hp.ten;
        ELSIF ParamKhoi = 'KLGD' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk, v_nguoidung nd from dual),
            nh as (select c.namhoc from daotao_thoigiandaotao c join p on c.id=p.hk),
            -- bang tinh khoi luong con hieu luc, DA CONG BO cho giang vien (giong man Khoi luong ca nhan), thuoc nam hoc dang chon hoac nam hoc lien truoc
            kh as (select k.id, k.ten, k.daotao_thoigiandaotao_id tg, t.namhoc, t.hocky, t.dothoc
                   from klgd_kehoachchitiet k join daotao_thoigiandaotao t on t.id=k.daotao_thoigiandaotao_id
                   where nvl(k.hieuluc,0)=1 and nvl(k.hienthiconggianvien,0)=1
                     and t.namhoc in ((select namhoc from nh), (select namhoc from nh) - 1)),
            lg as (select d.id, d.klgd_kehoachchitiet_id kh_id, d.klgd_dulieu_id, d.soluong, d.giochuan, d.klgd_dulieu_id||d.klgd_kehoachchitiet_id||d.id khoa_xn
                   from klgd_dulieu_lichgiang d cross join p where d.nguoidung_id=p.nd and d.klgd_kehoachchitiet_id in (select id from kh)),
            khac as (
              select klgd_kehoachchitiet_id kh_id, 'Khác' loai, giochuan from klgd_dulieu_khac x cross join p where x.nguoidung_id=p.nd and x.klgd_kehoachchitiet_id in (select id from kh)
              union all select klgd_kehoachchitiet_id, 'Đồ án/khóa luận', giochuan from klgd_dulieu_doankhoaluan x cross join p where x.nguoidung_id=p.nd and x.klgd_kehoachchitiet_id in (select id from kh)
              union all select klgd_kehoachchitiet_id, 'Thực tập', giochuan from klgd_dulieu_tt x cross join p where x.nguoidung_id=p.nd and x.klgd_kehoachchitiet_id in (select id from kh)
              union all select klgd_kehoachchitiet_id, 'Lâm sàng', giochuan from klgd_dulieu_lamsan x cross join p where x.nguoidung_id=p.nd and x.klgd_kehoachchitiet_id in (select id from kh)
              union all select klgd_kehoachchitiet_id, 'Hội đồng', giochuan from klgd_dulieu_hoidong x cross join p where x.nguoidung_id=p.nd and x.klgd_kehoachchitiet_id in (select id from kh)
              union all select klgd_kehoachchitiet_id, 'Hợp đồng bảo vệ', giochuan from klgd_dulieu_hopdongbv x cross join p where x.nguoidung_id=p.nd and x.klgd_kehoachchitiet_id in (select id from kh)),
            xn as (select x.dulieuxacnhan, max(h.ma) keep (dense_rank last order by to_number(x.ngaytao_yyyymmddhh24missff3)) hanhdong
                   from (select cast(null as varchar2(100)) dulieuxacnhan, cast(null as varchar2(32)) loaixacnhan_id, cast(null as varchar2(32)) hanhdong_id, cast(null as varchar2(30)) ngaytao_yyyymmddhh24missff3 from dual where 1=0) x join chung_dulieudanhmuc l on l.id=x.loaixacnhan_id and l.ma='GV' join chung_dulieudanhmuc h on h.id=x.hanhdong_id
                   where x.dulieuxacnhan in (select khoa_xn from lg) group by x.dulieuxacnhan)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kh.ten bang_tinh, pkg_chung.LayThongTinThoiGianDaoTao(kh.tg) thoigian,
              nvl((select count(distinct lg.klgd_dulieu_id) from lg where lg.kh_id=kh.id),0) so_lop,
              nvl((select count(*) from lg where lg.kh_id=kh.id),0) so_buoi,
              nvl((select round(sum(nvl(lg.soluong,0)),1) from lg where lg.kh_id=kh.id),0) so_tiet,
              nvl((select round(sum(nvl(lg.giochuan,0)),2) from lg where lg.kh_id=kh.id),0) gio_chuan_giangday,
              nvl((select round(sum(nvl(k2.giochuan,0)),2) from khac k2 where k2.kh_id=kh.id),0) gio_chuan_khac,
              round(nvl((select sum(nvl(lg.giochuan,0)) from lg where lg.kh_id=kh.id),0) + nvl((select sum(nvl(k2.giochuan,0)) from khac k2 where k2.kh_id=kh.id),0),2) tong_gio_chuan,
              (select count(*) from lg join xn on xn.dulieuxacnhan=lg.khoa_xn where lg.kh_id=kh.id and xn.hanhdong='GVDONGY') buoi_gv_dongy,
              (select count(*) from lg join xn on xn.dulieuxacnhan=lg.khoa_xn where lg.kh_id=kh.id and xn.hanhdong='GVKDONGY') buoi_gv_khongdongy
            from kh
            where exists (select 1 from lg where lg.kh_id=kh.id) or exists (select 1 from khac k2 where k2.kh_id=kh.id)
            order by kh.namhoc desc, kh.hocky desc, kh.dothoc desc nulls last, kh.ten;
        ELSIF ParamKhoi = 'KPI_HOCKY' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk, v_nguoidung nd, trunc(sysdate) homnay from dual),
            -- khoang ngay hop ly cua nam hoc dang chon (01/07/N - 30/09/N+1): buoi ngoai khoang = lich bat thuong (thuong do nhap nham nam)
            nh as (select to_date('01/07/'||c.namhoc,'dd/mm/yyyy') nh_tu, to_date('30/09/'||(c.namhoc+1),'dd/mm/yyyy') nh_den from daotao_thoigiandaotao c join p on c.id=p.hk),
            ky as (select 'HIENTAI' loai, p.hk id from p union all select 'KYTRUOC', AICREATE_DB_CHUNG.HocKyTruoc(p.hk) from p),
            dot as (select ky.loai, t.id from daotao_thoigiandaotao t join daotao_thoigiandaotao c on c.namhoc=t.namhoc and c.hocky=t.hocky join ky on ky.id=c.id),
            lop0 as (
              select dot.loai, l.id, 1 co_lich from tkb_lopmonhoc l join dot on dot.id=l.iddot cross join p
              where nvl(l.congbolich,0)=1
                and exists (select 1 from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id
                            where t.idlophocphan=l.id and g.idgiaovien=p.nd)
              union all
              select dot.loai, l.id, 0 from tkb_lopmonhoc l join dot on dot.id=l.iddot cross join p
              where nvl(l.congbolich,0)=1
                and exists (select 1 from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id
                            where t.idlophocphan=l.id and pc.idgiaovien=p.nd and not exists (select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id))
              union all
              select dot.loai, l.id, 0 from tkb_lopmonhoc l join dot on dot.id=l.iddot cross join p
              where nvl(l.congbolich,0)=1
                and exists (select 1 from tkb_pclophocphangiaovien pc where pc.idlophocphan=l.id and pc.idgiaovien=p.nd)
                and not exists (select 1 from tkb_thoigianhoc t where t.idlophocphan=l.id)),
            lop as (select /*+ MATERIALIZE */ loai, id, max(co_lich) co_lich from lop0 group by loai, id),
            sv as (select lop.loai, lop.id lop_id, o.qlsv_nguoihoc_id sv from dangky_sinhvien_lophocphan o join lop on lop.id=o.dangky_lophocphan_id
                   where not exists (select 1 from dangky_sinhvien_lophocphan_rtp r where r.dangky_lophocphan_id=o.dangky_lophocphan_id and r.qlsv_nguoihoc_id=o.qlsv_nguoihoc_id)),
            lich as (select distinct lop.loai, lop.id lop_id, h.id lichhoc_id, h.thu, h.giobatdau, nvl(h.sotiet, h.tietketthuc-h.tietbatdau+1) sotiet, trunc(t.ngaybatdau) bd, trunc(t.ngayketthuc) kt
                     from lop join tkb_thoigianhoc t on t.idlophocphan=lop.id join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id cross join p
                     where g.idgiaovien=p.nd and lop.co_lich=1),
            ngay as (select (select min(bd) from lich) + level - 1 d from dual connect by level <= nvl((select max(kt) - min(bd) + 1 from lich),0)),
            buoi as (select lich.loai, lich.lop_id, lich.giobatdau, lich.sotiet, ngay.d,
                            case when lich.loai='HIENTAI' and (ngay.d < (select nh_tu from nh) or ngay.d > (select nh_den from nh)) then 1 else 0 end bat_thuong
                     from lich join ngay on ngay.d between lich.bd and lich.kt and (ngay.d - trunc(ngay.d,'IW') + 2) = lich.thu),
            cc as (select /*+ MATERIALIZE */ distinct c.diem_danhsachhoc_id lop_id, c.ngayghinhan, c.gio from qlsv_nguoihoc_chuyencan c where c.diem_danhsachhoc_id in (select id from lop where co_lich=1)),
            xn0 as (select /*+ MATERIALIZE */ lop.loai, lop.id,
                      pkg_diem_chung.LayTinhTrangXacNhanDiem('XACNHAN_HOANTHANH_NHAP', lop.id, null) t_nd,
                      pkg_diem_chung.LayTinhTrangXacNhanDiem('XACNHAN_HOANTHANH_DIEMDANH', lop.id, null) t_dd,
                      pkg_diem_chung.LayTinhTrangXacNhanDiem('XACNHAN_CONGBODIEM', lop.id, null) t_cb
                    from lop),
            xn as (select xn0.loai,
                      case when (select k.heso1 from chung_dulieudanhmuc k where k.id=xn0.t_nd)=1 then 1 else 0 end xn_nd,
                      case when (select k.heso1 from chung_dulieudanhmuc k where k.id=xn0.t_dd)=1 then 1 else 0 end xn_dd,
                      case when (select k.heso1 from chung_dulieudanhmuc k where k.id=xn0.t_cb)=1 then 1 else 0 end xn_cb,
                      case when exists (select 1 from diem_nguoihoc_tongketmon d where d.diem_danhsachhoc_id=xn0.id) then 1 else 0 end co_diem
                   from xn0),
            kq as (
              select k.loai, (select pkg_chung.LayThongTinThoiGianDaoTao(k.id) from dual) hocky,
                (select count(*) from lop where lop.loai=k.loai) so_lop,
                (select count(*) from sv where sv.loai=k.loai) tong_luot_sv,
                (select count(distinct sv.sv) from sv where sv.loai=k.loai) so_sv,
                (select count(*) from buoi where buoi.loai=k.loai) so_buoi,
                (select count(*) from buoi cross join p where buoi.loai=k.loai and buoi.d < p.homnay) so_buoi_da_qua,
                (select count(*) from buoi cross join p where buoi.loai=k.loai and buoi.d < p.homnay
                   and exists (select 1 from cc where cc.lop_id=buoi.lop_id and cc.ngayghinhan=to_char(buoi.d,'dd/mm/yyyy') and cc.gio=buoi.giobatdau)) so_buoi_da_diemdanh,
                nvl((select sum(sotiet) from buoi where buoi.loai=k.loai),0) so_tiet,
                nvl((select sum(sotiet) from buoi cross join p where buoi.loai=k.loai and buoi.d < p.homnay),0) so_tiet_da_qua,
                nvl((select sum(bat_thuong) from buoi where buoi.loai=k.loai),0) buoi_bat_thuong,
                nvl((select sum(xn_nd) from xn where xn.loai=k.loai),0) so_lop_xn_nhapdiem,
                nvl((select sum(xn_dd) from xn where xn.loai=k.loai),0) so_lop_xn_diemdanh,
                nvl((select sum(xn_cb) from xn where xn.loai=k.loai),0) so_lop_congbo,
                (select count(*) from xn where xn.loai=k.loai and (xn.co_diem=1 or xn.xn_cb=1)) so_lop_co_diem
              from ky k),
            pv as (
              select max(case when loai='HIENTAI' then hocky end) hocky, max(case when loai='KYTRUOC' then hocky end) hocky_kt,
                max(case when loai='HIENTAI' then so_lop end) so_lop, max(case when loai='KYTRUOC' then so_lop end) so_lop_kt,
                max(case when loai='HIENTAI' then tong_luot_sv end) tong_luot_sv, max(case when loai='KYTRUOC' then tong_luot_sv end) tong_luot_sv_kt,
                max(case when loai='HIENTAI' then so_sv end) so_sv, max(case when loai='KYTRUOC' then so_sv end) so_sv_kt,
                max(case when loai='HIENTAI' then so_buoi end) so_buoi, max(case when loai='KYTRUOC' then so_buoi end) so_buoi_kt,
                max(case when loai='HIENTAI' then so_buoi_da_qua end) so_buoi_da_qua, max(case when loai='KYTRUOC' then so_buoi_da_qua end) so_buoi_da_qua_kt,
                max(case when loai='HIENTAI' then so_buoi_da_diemdanh end) so_buoi_da_diemdanh, max(case when loai='KYTRUOC' then so_buoi_da_diemdanh end) so_buoi_da_diemdanh_kt,
                max(case when loai='HIENTAI' then so_tiet end) so_tiet, max(case when loai='KYTRUOC' then so_tiet end) so_tiet_kt,
                max(case when loai='HIENTAI' then so_tiet_da_qua end) so_tiet_da_qua,
                max(case when loai='HIENTAI' then buoi_bat_thuong end) buoi_bat_thuong,
                max(case when loai='HIENTAI' then so_lop_xn_nhapdiem end) so_lop_xn_nhapdiem, max(case when loai='KYTRUOC' then so_lop_xn_nhapdiem end) so_lop_xn_nhapdiem_kt,
                max(case when loai='HIENTAI' then so_lop_xn_diemdanh end) so_lop_xn_diemdanh, max(case when loai='KYTRUOC' then so_lop_xn_diemdanh end) so_lop_xn_diemdanh_kt,
                max(case when loai='HIENTAI' then so_lop_congbo end) so_lop_congbo,
                max(case when loai='HIENTAI' then so_lop_co_diem end) so_lop_co_diem
              from kq),
            -- tai khoan da tung co lop/lich/phan cong, coi thi, khoi luong giang day, lop co van chua (de hien o trang thai rieng cho can bo khong giang day)
            hd as (select
                case when exists (select 1 from tkb_lichhocgiaovien g where g.idgiaovien=p.nd) or exists (select 1 from tkb_pcthoigianhocgiaovien g where g.idgiaovien=p.nd)
                       or exists (select 1 from tkb_pclophocphangiaovien g where g.idgiaovien=p.nd) then 1 else 0 end co_lich,
                case when exists (select 1 from thi_giaovien_coithi g where g.idgiaovien=p.nd) then 1 else 0 end co_coithi,
                case when exists (select 1 from klgd_dulieu_lichgiang g where g.nguoidung_id=p.nd) then 1 else 0 end co_klgd,
                case when exists (select 1 from daotao_lopquanly_covan g where g.giangvien_id=p.nd) or exists (select 1 from daotao_lopquanly g where g.giaovienchunhiem_id=p.nd) then 1 else 0 end co_covan
              from p),
            kyco as (select distinct d.namhoc, d.hocky from (
                  select t.idlophocphan lop_id from tkb_lichhocgiaovien g join tkb_lichhoc h on h.id=g.idlichhoc join tkb_thoigianhoc t on t.id=h.idthoigianhoc cross join p where g.idgiaovien=p.nd
                  union select t.idlophocphan from tkb_pcthoigianhocgiaovien pc join tkb_thoigianhoc t on t.id=pc.idthoigianhoc cross join p where pc.idgiaovien=p.nd
                  union select pc.idlophocphan from tkb_pclophocphangiaovien pc cross join p where pc.idgiaovien=p.nd) x
                join tkb_lopmonhoc l on l.id=x.lop_id and nvl(l.congbolich,0)=1 join daotao_thoigiandaotao d on d.id=l.iddot
                where d.hocky is not null and d.namhoc*10+d.hocky <> (select AICREATE_DB_CHUNG.MaKy(hk) from p)),
            kk as (select listagg(namhoc||'_'||(namhoc+1)||'_'||hocky, ', ') within group (order by namhoc desc, hocky desc) hocky_co_lop, count(*) so_ky_co_lop from kyco)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ pv.*, hd.co_lich, hd.co_coithi, hd.co_klgd, hd.co_covan, greatest(hd.co_lich, hd.co_coithi, hd.co_klgd) co_day_baogio, kk.hocky_co_lop, kk.so_ky_co_lop,
              round(100*so_buoi_da_qua/nullif(so_buoi,0),1) tiendo_day_pct,
              round(100*so_buoi_da_diemdanh/nullif(so_buoi_da_qua,0),1) tyle_diemdanh_pct,
              round(100*so_buoi_da_diemdanh_kt/nullif(so_buoi_da_qua_kt,0),1) tyle_diemdanh_pct_kt,
              round(100*so_lop_xn_nhapdiem/nullif(so_lop,0),1) xn_nhapdiem_pct,
              round(100*so_lop_xn_diemdanh/nullif(so_lop,0),1) xn_diemdanh_pct,
              round(100*so_lop_congbo/nullif(so_lop_co_diem,0),1) congbo_pct
            from pv cross join hd cross join kk;
        ELSIF ParamKhoi = 'LICH_7NGAY' THEN
            OPEN rs FOR
            with p as (select v_nguoidung nd,
                              nvl(to_date(v_tungay,'dd/mm/yyyy'), trunc(sysdate)) tu,
                              nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)+6) den,
                              greatest(nvl(to_date(v_denngay,'dd/mm/yyyy'), trunc(sysdate)+6), nvl(to_date(v_tungay,'dd/mm/yyyy'), trunc(sysdate)) + 59) den_max from dual),
            ngay as (select p.tu + level - 1 d from p connect by level <= p.den_max - p.tu + 1),
            lich as (
              select distinct h.id lichhoc_id, t.idlophocphan lop_id, h.thu, h.tietbatdau, h.tietketthuc, h.giobatdau, h.phutbatdau, h.gioketthuc, h.phutketthuc,
                     h.idphonghoc, trunc(t.ngaybatdau) bd, trunc(t.ngayketthuc) kt
              from tkb_lichhocgiaovien g join tkb_lichhoc h on h.id=g.idlichhoc join tkb_thoigianhoc t on t.id=h.idthoigianhoc cross join p
              where g.idgiaovien=p.nd and t.ngayketthuc >= p.tu and t.ngaybatdau < p.den_max + 1),
            gd as (
              select ngay.d, to_char('Tiết '||b.tietbatdau||'-'||b.tietketthuc) tiet, b.giobatdau, b.phutbatdau, b.gioketthuc, b.phutketthuc,
                     'GIANGDAY' loai, to_char(l.malop) malop, to_char(l.tenlop) tenlop, to_char(hp.ma) mahocphan, to_char(hp.ten) tenhocphan,
                     to_char(ph.maphonghoc) phong, to_char((select h.tenhinhthuchoc from tkb_hinhthuchoc h where h.id=l.idhinhthuchoc)) hinhthuc
              from lich b join ngay on ngay.d between b.bd and b.kt and (ngay.d - trunc(ngay.d,'IW') + 2) = b.thu
                   join tkb_lopmonhoc l on l.id=b.lop_id and nvl(l.congbolich,0)=1
                   left join daotao_hocphan hp on hp.id=l.idhocphan left join tkb_phonghoc ph on ph.id=b.idphonghoc),
            ct as (
              select trunc(tk.ngaythi) d, to_char(null) tiet, tc.giobatdau, tc.phutbatdau, tc.gioketthuc, tc.phutketthuc,
                     'COITHI' loai, to_char(null) malop, to_char((select tendotthi from thi_dotthi where id=tk.iddotthi)) tenlop, to_char(dh.ma) mahocphan, to_char(dh.ten) tenhocphan,
                     to_char(tp.maphonghoc) phong, to_char('Coi thi') hinhthuc
              from thi_giaovien_coithi tgc join thi_danhsachthi td on td.id=tgc.iddanhsachthi join thi_kehoachthi tk on tk.id=td.idkehoachthi
                   join thi_cathi tc on tc.id=tk.idcathi join daotao_hocphan dh on dh.id=tk.idmonthi left join tkb_phonghoc tp on tp.id=td.idphongthi cross join p
              where tgc.idgiaovien=p.nd and tk.ngaythi >= p.tu and tk.ngaythi < p.den_max + 1),
            tat as (select u.*, row_number() over (order by u.d, u.giobatdau*60+nvl(u.phutbatdau,0), u.malop) rn from (select * from gd union all select * from ct) u),
            co7 as (select count(*) n from tat cross join p where tat.d <= p.den)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(t.d,'dd/mm/yyyy') ngay, case when t.d - trunc(t.d,'IW') + 2 = 8 then 'CN' else 'T'||(t.d - trunc(t.d,'IW') + 2) end thu, t.tiet,
                   lpad(t.giobatdau,2,'0')||':'||lpad(nvl(t.phutbatdau,0),2,'0')||'-'||lpad(t.gioketthuc,2,'0')||':'||lpad(nvl(t.phutketthuc,0),2,'0') gio,
                   t.loai, t.malop, t.tenlop, t.mahocphan, t.tenhocphan, t.phong, t.hinhthuc,
                   case when t.d <= p.den then 0 else 1 end ngoai_7ngay
            from tat t cross join p cross join co7
            where (co7.n > 0 and t.d <= p.den) or (co7.n = 0 and t.rn <= 20)
            order by t.rn;
        ELSIF ParamKhoi = 'LOP_CUATOI' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk, v_nguoidung nd, trunc(sysdate) homnay from dual),
            -- khoang ngay hop ly cua nam hoc dang chon (01/07/N - 30/09/N+1): buoi ngoai khoang = lich bat thuong (thuong do nhap nham nam tren TKB)
            nh as (select c.namhoc, to_date('01/07/'||c.namhoc,'dd/mm/yyyy') nh_tu, to_date('30/09/'||(c.namhoc+1),'dd/mm/yyyy') nh_den from daotao_thoigiandaotao c join p on c.id=p.hk),
            dot as (select t.id from daotao_thoigiandaotao t join daotao_thoigiandaotao c on c.namhoc=t.namhoc and c.hocky=t.hocky join p on c.id=p.hk),
            lop0 as (
              select l.id, 1 co_lich from tkb_lopmonhoc l cross join p
              where l.iddot in (select id from dot) and nvl(l.congbolich,0)=1
                and exists (select 1 from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id
                            where t.idlophocphan=l.id and g.idgiaovien=p.nd)
              union all
              select l.id, 0 from tkb_lopmonhoc l cross join p
              where l.iddot in (select id from dot) and nvl(l.congbolich,0)=1
                and exists (select 1 from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id
                            where t.idlophocphan=l.id and pc.idgiaovien=p.nd and not exists (select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id))
              union all
              select l.id, 0 from tkb_lopmonhoc l cross join p
              where l.iddot in (select id from dot) and nvl(l.congbolich,0)=1
                and exists (select 1 from tkb_pclophocphangiaovien pc where pc.idlophocphan=l.id and pc.idgiaovien=p.nd)
                and not exists (select 1 from tkb_thoigianhoc t where t.idlophocphan=l.id)),
            lop as (select /*+ MATERIALIZE */ id, max(co_lich) co_lich from lop0 group by id),
            lich as (select distinct lop.id lop_id, h.id lichhoc_id, h.thu, h.giobatdau, nvl(h.sotiet, h.tietketthuc-h.tietbatdau+1) sotiet, trunc(t.ngaybatdau) bd, trunc(t.ngayketthuc) kt
                     from lop join tkb_thoigianhoc t on t.idlophocphan=lop.id join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id cross join p
                     where g.idgiaovien=p.nd),
            ngay as (select (select min(bd) from lich) + level - 1 d from dual connect by level <= nvl((select max(kt) - min(bd) + 1 from lich),0)),
            buoi as (select lich.lop_id, lich.giobatdau, lich.sotiet, ngay.d, case when ngay.d < nh.nh_tu or ngay.d > nh.nh_den then 1 else 0 end bat_thuong
                     from lich join ngay on ngay.d between lich.bd and lich.kt and (ngay.d - trunc(ngay.d,'IW') + 2) = lich.thu cross join nh),
            -- moi buoi cua LOP (moi giang vien) de so voi buoi cua ban
            lichlop as (select distinct t.idlophocphan lop_id, h.id lichhoc_id, h.thu, trunc(t.ngaybatdau) bd, trunc(t.ngayketthuc) kt
                        from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id where t.idlophocphan in (select id from lop where co_lich=1)),
            ngayl as (select (select min(bd) from lichlop) + level - 1 d from dual connect by level <= nvl((select max(kt) - min(bd) + 1 from lichlop),0)),
            bl as (select lichlop.lop_id, count(*) so_buoi_lop from lichlop join ngayl on ngayl.d between lichlop.bd and lichlop.kt and (ngayl.d - trunc(ngayl.d,'IW') + 2) = lichlop.thu group by lichlop.lop_id),
            cc as (select /*+ MATERIALIZE */ distinct c.diem_danhsachhoc_id lop_id, c.ngayghinhan, c.gio from qlsv_nguoihoc_chuyencan c where c.diem_danhsachhoc_id in (select id from lop)),
            bb as (select b.lop_id, count(*) so_buoi, sum(case when b.d < (select homnay from p) then 1 else 0 end) so_buoi_da_qua,
                     sum(case when b.d < (select homnay from p) and exists (select 1 from cc where cc.lop_id=b.lop_id and cc.ngayghinhan=to_char(b.d,'dd/mm/yyyy') and cc.gio=b.giobatdau) then 1 else 0 end) so_buoi_da_diemdanh,
                     sum(b.sotiet) so_tiet, min(b.d) tu_ngay, max(b.d) den_ngay,
                     sum(b.bat_thuong) buoi_bat_thuong, min(case when b.bat_thuong=1 then b.d end) bt_tu, max(case when b.bat_thuong=1 then b.d end) bt_den,
                     nvl(min(case when b.bat_thuong=0 then b.d end), min(b.d)) tu_hl, nvl(max(case when b.bat_thuong=0 then b.d end), max(b.d)) den_hl
                   from buoi b group by b.lop_id),
            xn as (select /*+ MATERIALIZE */ lop.id,
                     pkg_diem_chung.LayTinhTrangXacNhanDiem('XACNHAN_HOANTHANH_DIEMDANH', lop.id, null) t_dd,
                     pkg_diem_chung.LayTinhTrangXacNhanDiem('XACNHAN_HOANTHANH_NHAP', lop.id, null) t_nd,
                     pkg_diem_chung.LayTinhTrangXacNhanDiem('XACNHAN_CONGBODIEM', lop.id, null) t_cb
                   from lop)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ l.malop, l.tenlop, hp.ma mahocphan, (select h.tenhinhthuchoc from tkb_hinhthuchoc h where h.id=l.idhinhthuchoc) hinhthuc, nvl(l.lopchinh,0) lopchinh,
              (select count(1) from dangky_sinhvien_lophocphan o where o.dangky_lophocphan_id=l.id
                 and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r where r.dangky_lophocphan_id=o.dangky_lophocphan_id and r.qlsv_nguoihoc_id=o.qlsv_nguoihoc_id)) siso,
              (select count(1) from dangky_sinhvien_lophocphan_rtp r where r.dangky_lophocphan_id=l.id) so_rut,
              l.sosinhvien siso_kehoach,
              to_char(bb.tu_ngay,'dd/mm/yyyy') tu_ngay, to_char(bb.den_ngay,'dd/mm/yyyy') den_ngay,
              case when bb.tu_ngay is not null then to_char(bb.tu_ngay, case when extract(year from bb.tu_ngay)=extract(year from bb.den_ngay) then 'dd/mm' else 'dd/mm/yyyy' end)||' – '||to_char(bb.den_ngay,'dd/mm/yyyy') end lich_day,
              nvl(bb.so_buoi,0) so_buoi, nvl(bl.so_buoi_lop,0) so_buoi_lop, nvl(bb.so_buoi_da_qua,0) so_buoi_da_qua, nvl(bb.so_buoi_da_diemdanh,0) so_buoi_da_diemdanh, nvl(bb.so_tiet,0) so_tiet,
              round(100*bb.so_buoi_da_qua/nullif(bb.so_buoi,0)) tiendo_pct,
              case when bb.so_buoi is null then 'Không có lịch' when bb.tu_hl > p.homnay then 'Chưa bắt đầu' when bb.den_hl < p.homnay then 'Đã kết thúc' else 'Đang dạy' end trangthai_day,
              nvl(bb.buoi_bat_thuong,0) buoi_bat_thuong,
              case when bb.buoi_bat_thuong > 0 then bb.buoi_bat_thuong||' buổi ngày '||to_char(bb.bt_tu,'dd/mm/yyyy')||case when bb.bt_den > bb.bt_tu then ' – '||to_char(bb.bt_den,'dd/mm/yyyy') end
                   ||' nằm ngoài năm học '||nh.namhoc||'-'||(nh.namhoc+1)||' — có thể nhập nhầm năm trên thời khóa biểu; trạng thái tính theo các buổi còn lại' end canhbao_lich,
              kdd.ten xn_diemdanh, case when kdd.heso1=1 then 1 else 0 end xn_diemdanh_xong,
              knd.ten xn_nhapdiem, case when knd.heso1=1 then 1 else 0 end xn_nhapdiem_xong,
              kcb.ten congbo_diem, case when kcb.heso1=1 then 1 else 0 end congbo_xong,
              (select count(*) from diem_nguoihoc_tongketmon d where d.diem_danhsachhoc_id=l.id) so_sv_co_diem
            from lop join tkb_lopmonhoc l on l.id=lop.id join xn on xn.id=lop.id
              left join daotao_hocphan hp on hp.id=l.idhocphan left join bb on bb.lop_id=l.id left join bl on bl.lop_id=l.id
              left join chung_dulieudanhmuc kdd on kdd.id=xn.t_dd left join chung_dulieudanhmuc knd on knd.id=xn.t_nd left join chung_dulieudanhmuc kcb on kcb.id=xn.t_cb
              cross join p cross join nh
            order by case when bb.den_hl >= p.homnay then 0 else 1 end, bb.tu_hl, l.tenlop;
        ELSIF ParamKhoi = 'PHODIEM' THEN
            OPEN rs FOR
            with p as (select nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai) hk0, v_nguoidung nd from dual),
            -- ky xem ket qua: hoc ky GAN NHAT truoc hoc ky dang chon (gom ca hoc ky he HK3) ma GV co nhom lop da co ket qua; xet toi da 3 ky lien truoc
            ky as (select /*+ MATERIALIZE */ id, namhoc, hocky, maky from (
                     select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky maky from daotao_thoigiandaotao t
                     where t.hocky in (1,2,3) and t.dothoc is null and t.thang is null
                       and t.namhoc*10+t.hocky < (select AICREATE_DB_CHUNG.MaKy(hk0) from p)
                     order by t.namhoc desc, t.hocky desc) where rownum <= 3),
            dot as (select ky.maky, t.id from daotao_thoigiandaotao t join ky on ky.namhoc=t.namhoc and ky.hocky=t.hocky),
            lop as (
              select /*+ MATERIALIZE */ dot.maky, l.id, nvl(l.idsttnhom, l.id)||'#'||l.idhocphan nhom from tkb_lopmonhoc l join dot on dot.id=l.iddot cross join p
              where nvl(l.congbolich,0)=1
                and (exists (select 1 from tkb_thoigianhoc t join tkb_lichhoc h on h.idthoigianhoc=t.id join tkb_lichhocgiaovien g on g.idlichhoc=h.id
                             where t.idlophocphan=l.id and g.idgiaovien=p.nd)
                  or exists (select 1 from tkb_thoigianhoc t join tkb_pcthoigianhocgiaovien pc on pc.idthoigianhoc=t.id
                             where t.idlophocphan=l.id and pc.idgiaovien=p.nd and not exists (select 1 from tkb_lichhoc h where h.idthoigianhoc=t.id))
                  or (exists (select 1 from tkb_pclophocphangiaovien pc where pc.idlophocphan=l.id and pc.idgiaovien=p.nd)
                      and not exists (select 1 from tkb_thoigianhoc t where t.idlophocphan=l.id)))),
            -- chi sinh vien DANG KY (tru rut hoc phan) o CHINH lop cua GV
            svlop as (select /*+ MATERIALIZE */ distinct lop.maky, lop.nhom, o.qlsv_nguoihoc_id sv from dangky_sinhvien_lophocphan o join lop on lop.id=o.dangky_lophocphan_id
                      where not exists (select 1 from dangky_sinhvien_lophocphan_rtp r where r.dangky_lophocphan_id=o.dangky_lophocphan_id and r.qlsv_nguoihoc_id=o.qlsv_nguoihoc_id)),
            -- diem tong ket co the ghi o lop LT hoac lop TH cung nhom (cung IDSTTNHOM + hoc phan) -> tim TKM o moi lop cua nhom, nhung chi cua SV thuoc lop GV
            nhomlop as (select x.id, dot.maky, nvl(x.idsttnhom, x.id)||'#'||x.idhocphan nhom, x.idhocphan from tkb_lopmonhoc x join dot on dot.id=x.iddot
                        where nvl(x.idsttnhom, x.id)||'#'||x.idhocphan in (select nhom from lop)),
            d0 as (select /*+ MATERIALIZE */ nl.maky, nl.nhom, nl.idhocphan, d.qlsv_nguoihoc_id sv, d.diem, dm.ma, dm.heso1
                   from diem_nguoihoc_tongketmon d join nhomlop nl on nl.id=d.diem_danhsachhoc_id join chung_dulieudanhmuc dm on dm.id=d.diemquydoi_id
                   where exists (select 1 from svlop s where s.maky=nl.maky and s.nhom=nl.nhom and s.sv=d.qlsv_nguoihoc_id)),
            -- chi nhom lop DA CO KET QUA: so dong diem >= 50% so SV cua GV trong nhom (loai nhom con cho thi, moi co vai dong F cua SV bi cam thi)
            dk as (select maky, nhom, count(*) so_dk from svlop group by maky, nhom),
            du as (select d0.maky, d0.nhom from d0 join dk on dk.maky=d0.maky and dk.nhom=d0.nhom group by d0.maky, d0.nhom, dk.so_dk having count(*) >= 0.5*dk.so_dk),
            chon as (select max(maky) maky from du),
            d as (select d0.* from d0 join du on du.maky=d0.maky and du.nhom=d0.nhom where d0.maky=(select maky from chon)),
            -- ket qua SAU THI LAI: dat neu co dong tong ket mon nao cua hoc ky dat (gom danh sach thi lai rieng) — cung quy tac trang Ket qua hoc tap
            dbest as (select /*+ MATERIALIZE */ b.sv, b.idhocphan,
                             max(case when x.danhgia_id in ('24D0B8A9DC4047DEB4E0C9394F73A75C','6D43E59940A648D99C94D0546461EAA2','E9EDC6D76867471CB4BE2733D2D6F1A7')
                                    or (x.danhgia_id is null and x.diemquydoi_id not in ('B00FF1C1CBD844F78873592381E6E324','277CFE61A39040A08C3F098695E21BF6')) then 1 else 0 end) dat_best
                      from (select distinct sv, idhocphan from d) b
                      join diem_nguoihoc_tongketmon x on x.qlsv_nguoihoc_id=b.sv and x.daotao_hocphan_id=b.idhocphan
                      join daotao_thoigiandaotao tg on tg.id=x.daotao_thoigiandaotao_id
                      join ky on ky.namhoc=tg.namhoc and ky.hocky=tg.hocky and ky.maky=(select maky from chon)
                      group by b.sv, b.idhocphan),
            tong as (select count(*) t, count(distinct d.nhom) so_nhom, count(distinct d.sv) so_sv,
                            sum(case when d.ma in ('F','NP') then 0 else 1 end) dat_lan1,
                            sum(greatest(case when d.ma in ('F','NP') then 0 else 1 end, nvl(b.dat_best,0))) dat_sau
                     from d left join dbest b on b.sv=d.sv and b.idhocphan=d.idhocphan),
            -- 12/12: thong ke diem tong ket he 10 lan 1 (bo P/NP): TB, phuong sai / do lech chuan MAU (n-1), trung vi, tu phan vi, do lech phan bo (skewness)
            st0 as (select d.diem x from d where d.ma not in ('P','NP') and d.diem is not null),
            st as (select count(*) n, avg(x) tb, var_samp(x) ps, stddev_samp(x) dlc, median(x) tv,
                          percentile_cont(0.25) within group (order by x) q1, percentile_cont(0.75) within group (order by x) q3,
                          min(x) mn, max(x) mx, stddev_pop(x) dlc_pop from st0),
            sk as (select case when st.n > 2 and st.dlc_pop > 0 then avg(power((st0.x - st.tb) / st.dlc_pop, 3)) end lech from st0 cross join st group by st.n, st.dlc_pop)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select pkg_chung.LayThongTinThoiGianDaoTao(ky.id) from ky where ky.maky=(select maky from chon)) hocky,
                   (select case when hocky=3 then 1 else 0 end from ky where ky.maky=(select maky from chon)) la_hoc_ky_he,
                   d.ma diem_chu, count(*) so_luot,
                   round(100*count(*)/nullif((select t from tong),0),1) ty_le_pct, round(avg(d.diem),2) diem_tb_he10,
                   count(distinct d.nhom) so_nhom_lop, (select t from tong) tong_luot, (select so_sv from tong) tong_sv, (select so_nhom from tong) tong_nhom_lop,
                   (select count(distinct nhom) from lop where lop.maky=(select maky from chon)) so_nhom_gv,
                   (select count(*) from lop where lop.maky=(select maky from chon)) so_lop_gv,
                   (select dat_lan1 from tong) tong_dat_lan1, (select round(100*dat_lan1/nullif(t,0),1) from tong) ty_le_dat_lan1_pct,
                   (select dat_sau from tong) tong_dat_sau_thilai, (select round(100*dat_sau/nullif(t,0),1) from tong) ty_le_dat_sau_thilai_pct,
                   min(d.diem) diem_min_he10, max(d.diem) diem_max_he10,
                   (select n from st) tk_n, (select round(tb,3) from st) tk_tb, (select round(ps,3) from st) tk_phuongsai,
                   (select round(dlc,3) from st) tk_dolechchuan, (select round(tv,2) from st) tk_trungvi,
                   (select round(q1,2) from st) tk_q1, (select round(q3,2) from st) tk_q3, (select mn from st) tk_min, (select mx from st) tk_max,
                   (select round(lech,3) from sk) tk_dolechphanbo
            from d
            group by d.ma
            order by case when d.ma in ('P','NP') then 99 else min(d.heso1) end, d.ma;
        ELSE
            ParamErr := 'Khong co khoi CANBO.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc CANBO.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_CANBO;
