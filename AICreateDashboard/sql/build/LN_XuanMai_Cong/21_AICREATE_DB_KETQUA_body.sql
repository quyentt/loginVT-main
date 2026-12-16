create or replace package body AICREATE_DB_KETQUA is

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
        IF ParamKhoi = 'DAT_THEO_KHOA_GD' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            , cap as (
             select d.daotao_hocphan_id hp_id, d.qlsv_nguoihoc_id sv,
              max(case when d.danhgia_id in ('24D0B8A9DC4047DEB4E0C9394F73A75C','6D43E59940A648D99C94D0546461EAA2','E9EDC6D76867471CB4BE2733D2D6F1A7')
                        or (d.danhgia_id is null and d.diemquydoi_id not in ('B00FF1C1CBD844F78873592381E6E324','277CFE61A39040A08C3F098695E21BF6')) then 1 else 0 end) dat,
              max(d.diem) diem,
              max(case when d.diemquydoi_id in ('C4250B33D1A546518DD332D984DA27EC','277CFE61A39040A08C3F098695E21BF6') then 1 else 0 end) la_pnp   -- P / NP
             from diem_nguoihoc_tongketmon d
             join daotao_thoigiandaotao tg on tg.id=d.daotao_thoigiandaotao_id
             join kq on kq.namhoc=tg.namhoc and kq.hocky=tg.hocky
             left join daotao_tochucchuongtrinh ct on ct.id=d.luu_daotao_chuongtrinh_id
             left join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where (v_he is null or kdt.daotao_hedaotao_id=v_he)
             group by d.daotao_hocphan_id, d.qlsv_nguoihoc_id)
            -- bo hoc phan dieu kien (>= 50% cap SV-HP cua hoc phan trong ky cham P/NP: GDQP-AN, GDTC, SHCD...) — giong diem TB va khoi xu huong
            , cap2 as (select c.*, avg(c.la_pnp) over (partition by c.hp_id) hp_pnp from cap c)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ bm.id khoa_id, bm.ma khoa_ma, nvl(bm.ten,'(Chưa gán khoa)') khoa_phu_trach, (select ten from kq) ky,
             (select chua_du_diem from kq) chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem,
             count(distinct case when c.hp_pnp<0.5 then c.hp_id end) so_hoc_phan,
             sum(case when c.hp_pnp<0.5 then 1 else 0 end) luot_hoc, sum(case when c.hp_pnp<0.5 then c.dat end) luot_dat,
             round(100*avg(case when c.hp_pnp<0.5 then c.dat end),1) pct_dat,
             round(100*avg(case when c.hp_pnp<0.5 then case when c.dat=0 and nvl(c.diem,0)=0 then 1 else 0 end end),1) pct_diem_0,
             round(avg(case when c.hp_pnp<0.5 then c.diem end),2) diem_tb_he10,
             sum(case when c.hp_pnp>=0.5 then 1 else 0 end) luot_hp_dieukien_khong_tinh
            from cap2 c join daotao_hocphan hp on hp.id=c.hp_id
            left join daotao_cocautochuc bm on bm.id=hp.thuocbomon_id
            where (v_donvi is null or hp.thuocbomon_id=v_donvi)
            group by bm.id, bm.ma, bm.ten
            having sum(case when c.hp_pnp<0.5 then 1 else 0 end)>0
            order by pct_dat;
        ELSIF ParamKhoi = 'HP_TRUOT_CAO' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            , cap as (
             select d.daotao_hocphan_id hp_id, d.qlsv_nguoihoc_id sv,
              max(case when d.danhgia_id in ('24D0B8A9DC4047DEB4E0C9394F73A75C','6D43E59940A648D99C94D0546461EAA2','E9EDC6D76867471CB4BE2733D2D6F1A7')
                        or (d.danhgia_id is null and d.diemquydoi_id not in ('B00FF1C1CBD844F78873592381E6E324','277CFE61A39040A08C3F098695E21BF6')) then 1 else 0 end) dat,
              max(d.diem) diem
             from diem_nguoihoc_tongketmon d
             join daotao_thoigiandaotao tg on tg.id=d.daotao_thoigiandaotao_id
             join kq on kq.namhoc=tg.namhoc and kq.hocky=tg.hocky
             left join daotao_tochucchuongtrinh ct on ct.id=d.luu_daotao_chuongtrinh_id
             left join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where (v_he is null or kdt.daotao_hedaotao_id=v_he)
             group by d.daotao_hocphan_id, d.qlsv_nguoihoc_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
             select hp.ma hoc_phan_ma, hp.ten hoc_phan, hp.hoctrinh so_tc, bm.ma khoa_phu_trach_ma, bm.ten khoa_phu_trach, (select ten from kq) ky, (select chua_du_diem from kq) chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem,
              count(*) so_sv, sum(c.dat) so_dat, count(*)-sum(c.dat) so_khong_dat,
              sum(case when c.dat=0 and nvl(c.diem,0)=0 then 1 else 0 end) so_diem_0,
              round(100*(count(*)-sum(c.dat))/count(*),1) pct_khong_dat, round(avg(c.diem),2) diem_tb_he10
             from cap c join daotao_hocphan hp on hp.id=c.hp_id
             left join daotao_cocautochuc bm on bm.id=hp.thuocbomon_id
             where (v_donvi is null or hp.thuocbomon_id=v_donvi)
             group by hp.id, hp.ma, hp.ten, hp.hoctrinh, bm.ma, bm.ten
             having count(*)>=50
             order by pct_khong_dat desc, so_sv desc)
            where rownum<=15;
        ELSIF ParamKhoi = 'KPI_HOCKY' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem (>= 90% cap SV-HP co diem TK) — AICREATE_DB_KETQUA.MaKyKetQua
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ x.*, AICREATE_DB_KETQUA.PhuTongHopKy(x.mk) pct_tonghop
             from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) x where rownum=1),
            -- chi so sanh khi ky dang xem da du diem VA ky truoc >= 90% SV co diem HP da duoc tong hop diem TB (2024_2025_2 chi 64,6%)
            ss as (select /*+ materialize */ case when nvl((select pct_phu_diem from kq),100)<90 then 1 else 0 end chua_du_diem,
               case when nvl((select pct_phu_diem from kq),100)>=90 and (select pct_tonghop from kt)>=90 then 1 else 0 end co_so_sanh,
               case when v_donvi is not null and not exists (select 1 from daotao_tochucchuongtrinh c where c.daotao_khoaquanly_id=v_donvi) then 1 else 0 end khoa_khong_sv
             from dual)
            , g0 as (select /*+ materialize */ g.daotao_thoigiandaotao_id, g.qlsv_nguoihoc_id, g.daotao_chuongtrinh_id, g.diemtrungbinh, g.tongsotinchi, g.sotcdat
             from diem_tonghopketqua g
             where g.daotao_thoigiandaotao_id in (select id from kq union all select id from kt)
               and g.phamvitonghopdiem_id in ('E87BA8D5F84647F7B25EFE6E1B43A285')      -- HOCKY
               and g.loaidiemtrungbinh_id='25A26CBDDAAA4939BE2E6B6F3926C822'      -- TRUNGBINHCHUNG
               and g.thangdiem_id in ('71B09AA51BE1448D84330F8948BCC694')              -- thang 4
               and g.thuoctinhlantinh=0 and g.tongsotinchi>0)
            , cts as (select /*+ materialize */ ct.id from daotao_tochucchuongtrinh ct join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi) and (v_he is null or kdt.daotao_hedaotao_id=v_he))
            , tgs as (select /*+ materialize */ tg.id, case when tg.namhoc*10+tg.hocky=(select mk from kq) then 'KQ' else 'KT' end loai
             from daotao_thoigiandaotao tg where tg.namhoc*10+tg.hocky in ((select mk from kq),(select mk from kt)))
            , phu as (
             select count(distinct case when tgs.loai='KQ' then d.qlsv_nguoihoc_id end) sv_kq,
                    count(distinct case when tgs.loai='KT' then d.qlsv_nguoihoc_id end) sv_kt
             from diem_nguoihoc_tongketmon d
             join tgs on tgs.id=d.daotao_thoigiandaotao_id
             where d.luu_daotao_chuongtrinh_id in (select id from cts)),
             dl as (
             select case when g.daotao_thoigiandaotao_id=(select id from kq) then 'KQ' else 'KT' end loai, g.qlsv_nguoihoc_id, g.diemtrungbinh dtb, g.tongsotinchi tc, g.sotcdat tcdat
             from g0 g
             where g.daotao_chuongtrinh_id in (select id from cts)),
            r as (
            select count(distinct case when loai='KQ' then qlsv_nguoihoc_id end) so_sv,
             count(distinct case when loai='KT' then qlsv_nguoihoc_id end) so_sv_truoc,
             round(avg(case when loai='KQ' then dtb end),2) gpa_tb,
             round(avg(case when loai='KT' then dtb end),2) gpa_tb_truoc,
             round(100*avg(case when loai='KQ' then case when dtb>=3.2 then 1 else 0 end end),1) pct_gioi_tro_len,
             round(100*avg(case when loai='KT' then case when dtb>=3.2 then 1 else 0 end end),1) pct_gioi_tro_len_truoc,
             round(100*avg(case when loai='KQ' then case when dtb>=2.5 then 1 else 0 end end),1) pct_kha_tro_len,
             round(100*avg(case when loai='KT' then case when dtb>=2.5 then 1 else 0 end end),1) pct_kha_tro_len_truoc,
             round(100*avg(case when loai='KQ' then case when dtb<2.0 then 1 else 0 end end),1) pct_yeu_kem,
             round(100*avg(case when loai='KT' then case when dtb<2.0 then 1 else 0 end end),1) pct_yeu_kem_truoc,
             sum(case when loai='KQ' then tc end) tc_hoc, sum(case when loai='KQ' then tcdat end) tc_dat,
             round(100*sum(case when loai='KQ' then tcdat end)/nullif(sum(case when loai='KQ' then tc end),0),1) pct_tc_dat,
             round(100*sum(case when loai='KT' then tcdat end)/nullif(sum(case when loai='KT' then tc end),0),1) pct_tc_dat_truoc,
             count(case when loai='KQ' then 1 end) so_dong,
             count(case when loai='KQ' and dtb>=3.2 then 1 end) so_gioi_tro_len,
             count(case when loai='KQ' and dtb>=2.5 then 1 end) so_kha_tro_len,
             count(case when loai='KQ' and dtb<2.0 then 1 end) so_yeu_kem,
             count(case when loai='KQ' and dtb<1.0 then 1 end) so_kem,
             count(case when loai='KQ' and dtb=0 then 1 end) so_diem_tb_0
            from dl)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ten from kq) ky, (select ten from kt) ky_truoc,
             ss.chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem, ss.co_so_sanh, (select pct_tonghop from kt) kt_pct_tonghop,
             nullif(r.so_sv,0) so_sv, case when ss.co_so_sanh=1 then nullif(r.so_sv_truoc,0) end so_sv_truoc,
             r.gpa_tb, case when ss.co_so_sanh=1 then r.gpa_tb_truoc end gpa_tb_truoc,
             r.pct_gioi_tro_len, case when ss.co_so_sanh=1 then r.pct_gioi_tro_len_truoc end pct_gioi_tro_len_truoc,
             r.pct_kha_tro_len, case when ss.co_so_sanh=1 then r.pct_kha_tro_len_truoc end pct_kha_tro_len_truoc,
             r.pct_yeu_kem, case when ss.co_so_sanh=1 then r.pct_yeu_kem_truoc end pct_yeu_kem_truoc,
             r.tc_hoc, r.tc_dat, r.pct_tc_dat, case when ss.co_so_sanh=1 then r.pct_tc_dat_truoc end pct_tc_dat_truoc,
             r.so_dong, case when r.so_sv>0 then r.so_gioi_tro_len end so_gioi_tro_len, case when r.so_sv>0 then r.so_kha_tro_len end so_kha_tro_len,
             case when r.so_sv>0 then r.so_yeu_kem end so_yeu_kem, case when r.so_sv>0 then r.so_kem end so_kem, case when r.so_sv>0 then r.so_diem_tb_0 end so_diem_tb_0,
             (select sv_kq from phu) so_sv_co_diem_hp,
             case when r.so_sv=0 then
               case when ss.khoa_khong_sv=1 then 'Khoa không quản lý sinh viên — xem các khối theo khoa phụ trách học phần'
                    else 'Không có sinh viên có kết quả học kỳ trong phạm vi đang chọn' end end ghi_chu_rong
            from r cross join ss;
        ELSIF ParamKhoi = 'LOP_CHUA_HOANTHANH' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky tien do: ky chon; Tu dong (NULL) = AICREATE_DB_KETQUA.MaKyTienDo — ky chinh cu hon con dang nhap diem (chua du 90%),
            -- da du thi ky moi nhat (tu 28/12/2026 van theo doi 2026_2027_1 cho den khi du diem, khong nhay sang 2026_2027_2 vua bat dau)
            ht as (select /*+ materialize */ k.* from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyTienDo(v_hocky) from dual))
            -- lop mo (khong tinh lop huy, cung trang Dao tao) co SV hieu luc (khong tinh SV da rut hoc phan)
            , lop0 as (
             select /*+ materialize */ l.id, l.malop, l.tenlop, l.idhocphan hp_id, hp.ma hp_ma, hp.ten hp_ten, hp.thuocbomon_id khoa_id, l.sothuctedangkyhoc so_dk, l.idsttnhom nhom
             from tkb_lopmonhoc l
             join daotao_thoigiandaotao t on t.id=l.iddot
             join ht on ht.namhoc=t.namhoc and ht.hocky=t.hocky
             left join daotao_hocphan hp on hp.id=l.idhocphan
             where nvl(l.lopxoa,0)=0
               and not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
               and (v_donvi is null or hp.thuocbomon_id=v_donvi)),
            tgs as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join ht on ht.namhoc=t.namhoc and ht.hocky=t.hocky),
            -- SV da rut hoc phan (theo lop hoac cung nhom LT/TH) — cung quy tac trang Dao tao / man nhap diem
            rut as (select /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
             from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
             where r.daotao_thoigiandaotao_id in (select id from tgs)),
            -- SV hieu luc cua lop: trong danh sach diem hoac co dang ky, tru SV da rut -> lop co SV = so lop co SV cua trang Dao tao
            svl as (select /*+ materialize */ distinct x.sv, x.lop from (
               select n.qlsv_nguoihoc_id sv, n.diem_danhsachhoc_id lop from diem_danhsachhoc_nguoihoc n where n.diem_danhsachhoc_id in (select id from lop0)
               union all
               select d.qlsv_nguoihoc_id, d.dangky_lophocphan_id from dangky_sinhvien_lophocphan d
                where d.daotao_thoigiandaotao_id in (select id from tgs) and d.dangky_lophocphan_id in (select id from lop0)) x
             join lop0 on lop0.id=x.lop
             where not exists (select 1 from rut where rut.sv=x.sv and rut.lop=x.lop)
               and not exists (select 1 from rut where rut.sv=x.sv and rut.nhom=lop0.nhom)),
            lop as (select lop0.*, case when exists (select 1 from diem_danhsachhoc_nguoihoc n where n.diem_danhsachhoc_id=lop0.id) then 1 else 0 end co_dsd
             from lop0 where exists (select 1 from svl where svl.lop=lop0.id)),
            xn as (select x.dulieuxacnhan id, max(h.heso1) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) hs,
               max(h.ma) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) hd
             from diem_xacnhan x join chung_dulieudanhmuc h on h.id=x.hanhdong_id
             where x.loaixacnhan_id in ('F066C63E7AEB45EA949783C1DB25D2C0') and x.dulieuxacnhan in (select id from lop) group by x.dulieuxacnhan),
            lc as (select lop.*, xn.hd from lop left join xn on xn.id=lop.id where nvl(xn.hs,0)<>1),
            tkp as (select distinct d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp_id
             from diem_nguoihoc_tongketmon d
             where d.daotao_thoigiandaotao_id in (select id from tgs)
               and d.daotao_hocphan_id in (select hp_id from lc)),
            sv as (select svl.lop id, count(distinct svl.sv) so_sv, count(distinct tkp.sv) so_sv_tk   -- si so hieu luc (khong tinh SV da rut)
             from svl join lc on lc.id=svl.lop
             left join tkp on tkp.sv=svl.sv and tkp.hp_id=lc.hp_id
             group by svl.lop)
            , kt as (select t.idlophocphan id, max(t.ngayketthuc) nkt from tkb_thoigianhoc t where t.idlophocphan in (select id from lc) group by t.idlophocphan),
            -- giang vien: phan cong lop HP + giang vien tren lich hoc (nhu pkg_diem_chung)
            gvlop as (select g.idlophocphan lop, g.idgiaovien gv from tkb_pclophocphangiaovien g where g.idlophocphan in (select id from lc)
             union select tt.idlophocphan, lg.idgiaovien from tkb_thoigianhoc tt join tkb_lichhoc lh on lh.idthoigianhoc=tt.id join tkb_lichhocgiaovien lg on lg.idlichhoc=lh.id
             where tt.idlophocphan in (select id from lc))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
             select lc.malop ma_lop, lc.tenlop ten_lop, lc.hp_ma hoc_phan_ma, lc.hp_ten hoc_phan, k.ma khoa_ma, k.ten khoa_phu_trach, (select ten from ht) ky,
              (select listagg(nvl(trim(h.hodem||' '||h.ten), u.fullname), ', ') within group (order by h.ten) from gvlop g join tbl_stu_user u on u.id=g.gv left join nhansu_hosocanbo_v2 h on h.id=g.gv where g.lop=lc.id) giang_vien,
              nvl(sv.so_sv, lc.so_dk) so_sv, nvl(sv.so_sv_tk,0) so_sv_co_diem_tk,
              round(100*nvl(sv.so_sv_tk,0)/nullif(nvl(sv.so_sv, lc.so_dk),0),1) pct_co_diem_tk,
              to_char(kt.nkt,'dd/mm/yyyy') ngay_ket_thuc_hoc,
              case when kt.nkt is null then 'Không có lịch học' when kt.nkt < trunc(sysdate) then 'Đã kết thúc học' else 'Đang học' end tinh_trang_lich,
              case when lc.co_dsd=0 then 'Chưa có danh sách điểm' when lc.hd='MOKHOA_NHAPDIEM' then 'Đã mở khóa lại' else 'Chưa xác nhận' end trang_thai,
              count(*) over () tong_lop_chua
             from lc left join sv on sv.id=lc.id left join kt on kt.id=lc.id
             left join daotao_cocautochuc k on k.id=lc.khoa_id
             -- lop da het lich (cham nop diem) len truoc, lop con hoc (chua den luc nop) xuong cuoi; trong nhom: dong SV truoc
             order by case when kt.nkt >= trunc(sysdate) then 1 else 0 end, nvl(sv.so_sv, lc.so_dk) desc nulls last, lc.malop)
            where rownum<=500;
        ELSIF ParamKhoi = 'PHODIEM_CHU' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            -- loc khoa: theo khoa quan ly SV (CTDT cua dong diem); khoa khong quan ly SV nao (vd Khoa Co ban) -> theo hoc phan khoa phu trach
            , che as (select /*+ materialize */ case when v_donvi is null then 'TT'
               when exists (select 1 from daotao_tochucchuongtrinh c where c.daotao_khoaquanly_id=v_donvi) then 'SV' else 'HP' end loc from dual)
            , x as (
             select diemquydoi_id, count(*) n from (
             -- moi lan thi tinh 1 luot; bo ban ghi trung y het (2025_2026_1 co ~44.800 dong nhan doi khi chuyen du lieu)
             select distinct d.qlsv_nguoihoc_id, d.daotao_hocphan_id, d.diem_danhsachhoc_id, d.lanhoc, d.lanthi, d.diemquydoi_id
             from diem_nguoihoc_tongketmon d
             join daotao_thoigiandaotao tg on tg.id=d.daotao_thoigiandaotao_id
             left join daotao_tochucchuongtrinh ct on ct.id=d.luu_daotao_chuongtrinh_id
             left join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             cross join che
             where tg.namhoc=(select namhoc from kq) and tg.hocky=(select hocky from kq)
               and d.daotao_hocphan_id is not null
               and (che.loc='TT' or (che.loc='SV' and ct.daotao_khoaquanly_id=v_donvi)
                    or (che.loc='HP' and d.daotao_hocphan_id in (select hp.id from daotao_hocphan hp where hp.thuocbomon_id=v_donvi)))
               and (v_he is null or kdt.daotao_hedaotao_id=v_he))
             group by diemquydoi_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ dm.ma diem_chu, (select ten from kq) ky, (select chua_du_diem from kq) chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem,
             (select loc from che) loc_theo, x.n so_luot, round(100*x.n/sum(x.n) over (),1) ty_le
            from x join chung_dulieudanhmuc dm on dm.id=x.diemquydoi_id
            order by case when dm.ma in ('P','NP') then 99 else dm.heso1 end;
        ELSIF ParamKhoi = 'THEO_KHOA' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            , g0 as (select /*+ materialize */ g.qlsv_nguoihoc_id, g.daotao_chuongtrinh_id, g.diemtrungbinh, g.tongsotinchi, g.sotcdat
             from diem_tonghopketqua g
             where g.daotao_thoigiandaotao_id=(select id from kq)
               and g.phamvitonghopdiem_id in ('E87BA8D5F84647F7B25EFE6E1B43A285')      -- HOCKY
               and g.loaidiemtrungbinh_id='25A26CBDDAAA4939BE2E6B6F3926C822'      -- TRUNGBINHCHUNG
               and g.thangdiem_id in ('71B09AA51BE1448D84330F8948BCC694')              -- thang 4
               and g.thuoctinhlantinh=0 and g.tongsotinchi>0)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ k.id khoa_id, k.ma khoa_ma, k.ten khoa, (select ten from kq) ky, (select chua_du_diem from kq) chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem,
             count(distinct g.qlsv_nguoihoc_id) so_sv,
             round(avg(g.diemtrungbinh),2) gpa_tb,
             sum(case when g.diemtrungbinh>=3.2 then 1 else 0 end) so_gioi_tro_len,
             round(100*avg(case when g.diemtrungbinh>=3.2 then 1 else 0 end),1) pct_gioi_tro_len,
             sum(case when g.diemtrungbinh>=2.5 and g.diemtrungbinh<3.2 then 1 else 0 end) so_kha,
             sum(case when g.diemtrungbinh>=2.0 and g.diemtrungbinh<2.5 then 1 else 0 end) so_tb,
             sum(case when g.diemtrungbinh<2.0 then 1 else 0 end) so_yeu_kem,
             round(100*avg(case when g.diemtrungbinh<2.0 then 1 else 0 end),1) pct_yeu_kem,
             round(100*sum(g.sotcdat)/nullif(sum(g.tongsotinchi),0),1) pct_tc_dat
            from g0 g
            join daotao_tochucchuongtrinh ct on ct.id=g.daotao_chuongtrinh_id
            join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
            join daotao_cocautochuc k on k.id=ct.daotao_khoaquanly_id
            where (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi)
              and (v_he is null or kdt.daotao_hedaotao_id=v_he)
            group by k.id, k.ma, k.ten
            order by case when count(distinct g.qlsv_nguoihoc_id)<20 then 1 else 0 end, gpa_tb desc;
        ELSIF ParamKhoi = 'TICHLUY_THEO_KHOAHOC' THEN
            OPEN rs FOR
            with sv as (   -- SV dang hoc theo quan so chinh thuc (track chinh + lop hien hanh, cung trang Nguoi hoc)
             select s.core_person_id sv, s.daotao_tochucchuongtrinh_id ct_id, s.daotao_khoadaotao_id kdt_id
             from core_person_study_class c
             join core_person_study s on s.id=c.core_person_study_id and s.track_id=c.track_id and s.core_person_id=c.core_person_id
             join core_person_study_track tr on tr.id=s.track_id and tr.core_person_id=s.core_person_id and tr.daotao_hedaotao_id=s.daotao_hedaotao_id
             join daotao_tochucchuongtrinh ct on ct.id=s.daotao_tochucchuongtrinh_id
             where nvl(c.is_current,0)=1 and nvl(c.is_active,0)=1 and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1
               and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1
               and s.study_status_id in (select id from chung_dulieudanhmuc where ma in ('NORMAL'))  -- Dang hoc
               and (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi)
               and (v_he is null or s.daotao_hedaotao_id=v_he)),
            -- chi dong tich luy da co tin chi dat (75 dong SOTCDAT=0, diem NULL bi bo) — cung dieu kien khoi XEPLOAI_TICHLUY
            tk as (
             select g.qlsv_nguoihoc_id sv, g.daotao_chuongtrinh_id ct_id, g.diemtrungbinh gpa_tl, g.sotcdat tc_tl
             from diem_tonghopketqua g
             where g.phamvitonghopdiem_id in ('5C73B7F4BB134CE185A893C383F76094')   -- TOANKHOA
               and g.loaidiemtrungbinh_id='A38BF9717ADC4FA897A67DC1181A1D8F'   -- TRUNGBINHTICHLUY
               and g.thangdiem_id in ('71B09AA51BE1448D84330F8948BCC694') and g.thuoctinhlantinh=0 and g.sotcdat>0),
            j as (select /*+ materialize */ sv.sv, sv.kdt_id, tk.sv tk_sv, tk.gpa_tl, tk.tc_tl from sv left join tk on tk.sv=sv.sv and tk.ct_id=sv.ct_id),
            -- tong toan pham vi dem SV khac nhau (2 hoc vien hoc dong thoi thac si va Bo sung kien thuc -> tinh o 2 khoa hoc)
            tong as (select count(distinct sv) tong_sv_dang_hoc, count(distinct tk_sv) tong_sv_co_kq,
               count(distinct case when gpa_tl<2.0 then sv end) tong_sv_gpa_tl_duoi_2 from j)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kdt.tenkhoa khoa_hoc, kdt.namnhaphoc nam_nhap_hoc, h.tenhedaotao he,
             count(distinct j.sv) so_sv_dang_hoc, count(distinct j.tk_sv) so_sv_co_kq,
             -- khoa moi (vd K17 dang hoc ky dau) chi vai chuc SV co ket qua tich luy -> khong hien trung binh de tranh hieu nham
             case when count(j.tk_sv) >= 0.5*count(*) then round(avg(j.gpa_tl),2) end gpa_tich_luy_tb,
             case when count(j.tk_sv) >= 0.5*count(*) then round(avg(j.tc_tl),1) end tc_tich_luy_tb,
             case when count(j.tk_sv) >= 0.5*count(*) then round(100*avg(case when j.tk_sv is not null then case when j.gpa_tl<2.0 then 1 else 0 end end),1) end pct_gpa_tl_duoi_2,
             count(distinct case when j.gpa_tl<2.0 then j.sv end) so_sv_gpa_tl_duoi_2,
             case when count(j.tk_sv) < 0.5*count(*) then 'Chưa đủ kết quả tích lũy (' || count(distinct j.tk_sv) || '/' || count(distinct j.sv) || ' SV có điểm)' end ghi_chu,
             max(tong.tong_sv_dang_hoc) tong_sv_dang_hoc, max(tong.tong_sv_co_kq) tong_sv_co_kq, max(tong.tong_sv_gpa_tl_duoi_2) tong_sv_gpa_tl_duoi_2
            from j
            join daotao_khoadaotao kdt on kdt.id=j.kdt_id
            left join daotao_hedaotao h on h.id=kdt.daotao_hedaotao_id
            cross join tong
            group by kdt.tenkhoa, kdt.namnhaphoc, h.tenhedaotao, h.thutu
            order by h.thutu nulls last, kdt.namnhaphoc desc;
        ELSIF ParamKhoi = 'TIENDO_NHAPDIEM' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky tien do: ky chon; Tu dong (NULL) = AICREATE_DB_KETQUA.MaKyTienDo — ky chinh cu hon con dang nhap diem (chua du 90%),
            -- da du thi ky moi nhat (tu 28/12/2026 van theo doi 2026_2027_1 cho den khi du diem, khong nhay sang 2026_2027_2 vua bat dau)
            ht as (select /*+ materialize */ k.* from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyTienDo(v_hocky) from dual))
            -- lop mo (khong tinh lop huy, cung trang Dao tao) co SV hieu luc (khong tinh SV da rut hoc phan); lop chua co danh sach diem = chua xac nhan
            , lop0 as (
             select /*+ materialize */ l.id, l.idhocphan hp_id, hp.thuocbomon_id khoa_id, l.idsttnhom nhom
             from tkb_lopmonhoc l
             join daotao_thoigiandaotao t on t.id=l.iddot
             join ht on ht.namhoc=t.namhoc and ht.hocky=t.hocky
             left join daotao_hocphan hp on hp.id=l.idhocphan
             where nvl(l.lopxoa,0)=0
               and not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
               and (v_donvi is null or hp.thuocbomon_id=v_donvi)),
            tgs as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join ht on ht.namhoc=t.namhoc and ht.hocky=t.hocky),
            -- SV da rut hoc phan (theo lop hoac cung nhom LT/TH) — cung quy tac trang Dao tao / man nhap diem
            rut as (select /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
             from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
             where r.daotao_thoigiandaotao_id in (select id from tgs)),
            -- SV hieu luc cua lop: trong danh sach diem hoac co dang ky, tru SV da rut -> lop co SV = so lop co SV cua trang Dao tao
            svl as (select /*+ materialize */ distinct x.sv, x.lop from (
               select n.qlsv_nguoihoc_id sv, n.diem_danhsachhoc_id lop from diem_danhsachhoc_nguoihoc n where n.diem_danhsachhoc_id in (select id from lop0)
               union all
               select d.qlsv_nguoihoc_id, d.dangky_lophocphan_id from dangky_sinhvien_lophocphan d
                where d.daotao_thoigiandaotao_id in (select id from tgs) and d.dangky_lophocphan_id in (select id from lop0)) x
             join lop0 on lop0.id=x.lop
             where not exists (select 1 from rut where rut.sv=x.sv and rut.lop=x.lop)
               and not exists (select 1 from rut where rut.sv=x.sv and rut.nhom=lop0.nhom)),
            lop as (select lop0.*, case when exists (select 1 from diem_danhsachhoc_nguoihoc n where n.diem_danhsachhoc_id=lop0.id) then 1 else 0 end co_dsd
             from lop0 where exists (select 1 from svl where svl.lop=lop0.id)),
            xn as (select x.dulieuxacnhan id, max(h.heso1) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) hs
             from diem_xacnhan x join chung_dulieudanhmuc h on h.id=x.hanhdong_id
             where x.loaixacnhan_id in ('F066C63E7AEB45EA949783C1DB25D2C0')   -- XACNHAN_HOANTHANH_NHAP (GV hoan thanh nhap diem)
               and x.dulieuxacnhan in (select id from lop) group by x.dulieuxacnhan),
            cb as (select x.dulieuxacnhan id, max(h.heso1) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) hs
             from diem_xacnhan x join chung_dulieudanhmuc h on h.id=x.hanhdong_id
             where x.loaixacnhan_id in ('E844E53116B84088AB393AAFCD884CB4')   -- XACNHAN_CONGBODIEM
               and x.dulieuxacnhan in (select id from lop) group by x.dulieuxacnhan),
            dk as (select distinct svl.sv, lop.hp_id from svl join lop on lop.id=svl.lop),   -- luot SV - hoc phan hieu luc (= trang Dao tao)
            tk as (select /*+ materialize */ distinct d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp_id from diem_nguoihoc_tongketmon d
             where d.daotao_thoigiandaotao_id in (select id from tgs)),
            l1 as (select max(ht.ten) ky, count(*) tong_lop, sum(case when xn.hs=1 then 1 else 0 end) lop_hoanthanh_nhapdiem,
               sum(case when cb.hs=1 then 1 else 0 end) lop_da_congbo, sum(case when lop.co_dsd=0 then 1 else 0 end) lop_chua_co_dsd
             from lop cross join ht left join xn on xn.id=lop.id left join cb on cb.id=lop.id),
            l2 as (select count(*) luot_dangky, count(tk.sv) luot_co_diem_tk from dk left join tk on tk.sv=dk.sv and tk.hp_id=dk.hp_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ l1.ky, l1.tong_lop, l1.lop_hoanthanh_nhapdiem, l1.tong_lop-l1.lop_hoanthanh_nhapdiem lop_chua_hoanthanh,
             round(100*l1.lop_hoanthanh_nhapdiem/nullif(l1.tong_lop,0),1) pct_lop_hoanthanh,
             l1.lop_da_congbo, round(100*l1.lop_da_congbo/nullif(l1.tong_lop,0),1) pct_lop_congbo, l1.lop_chua_co_dsd,
             l2.luot_dangky, l2.luot_co_diem_tk, round(100*l2.luot_co_diem_tk/nullif(l2.luot_dangky,0),1) pct_luot_co_diem_tk
            from l1 cross join l2
            where l1.tong_lop>0;
        ELSIF ParamKhoi = 'TIENDO_THEO_KHOA' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky tien do: ky chon; Tu dong (NULL) = AICREATE_DB_KETQUA.MaKyTienDo — ky chinh cu hon con dang nhap diem (chua du 90%),
            -- da du thi ky moi nhat (tu 28/12/2026 van theo doi 2026_2027_1 cho den khi du diem, khong nhay sang 2026_2027_2 vua bat dau)
            ht as (select /*+ materialize */ k.* from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyTienDo(v_hocky) from dual))
            -- lop mo (khong tinh lop huy, cung trang Dao tao) co SV hieu luc (khong tinh SV da rut hoc phan); lop chua co danh sach diem = chua xac nhan
            , lop0 as (
             select /*+ materialize */ l.id, l.idhocphan hp_id, hp.thuocbomon_id khoa_id, l.idsttnhom nhom
             from tkb_lopmonhoc l
             join daotao_thoigiandaotao t on t.id=l.iddot
             join ht on ht.namhoc=t.namhoc and ht.hocky=t.hocky
             left join daotao_hocphan hp on hp.id=l.idhocphan
             where nvl(l.lopxoa,0)=0
               and not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')
               and (v_donvi is null or hp.thuocbomon_id=v_donvi)),
            tgs as (select /*+ materialize */ t.id from daotao_thoigiandaotao t join ht on ht.namhoc=t.namhoc and ht.hocky=t.hocky),
            -- SV da rut hoc phan (theo lop hoac cung nhom LT/TH) — cung quy tac trang Dao tao / man nhap diem
            rut as (select /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
             from dangky_sinhvien_lophocphan_rtp r left join tkb_lopmonhoc lr on lr.id=r.dangky_lophocphan_id
             where r.daotao_thoigiandaotao_id in (select id from tgs)),
            -- SV hieu luc cua lop: trong danh sach diem hoac co dang ky, tru SV da rut -> lop co SV = so lop co SV cua trang Dao tao
            svl as (select /*+ materialize */ distinct x.sv, x.lop from (
               select n.qlsv_nguoihoc_id sv, n.diem_danhsachhoc_id lop from diem_danhsachhoc_nguoihoc n where n.diem_danhsachhoc_id in (select id from lop0)
               union all
               select d.qlsv_nguoihoc_id, d.dangky_lophocphan_id from dangky_sinhvien_lophocphan d
                where d.daotao_thoigiandaotao_id in (select id from tgs) and d.dangky_lophocphan_id in (select id from lop0)) x
             join lop0 on lop0.id=x.lop
             where not exists (select 1 from rut where rut.sv=x.sv and rut.lop=x.lop)
               and not exists (select 1 from rut where rut.sv=x.sv and rut.nhom=lop0.nhom)),
            lop as (select lop0.*, case when exists (select 1 from diem_danhsachhoc_nguoihoc n where n.diem_danhsachhoc_id=lop0.id) then 1 else 0 end co_dsd
             from lop0 where exists (select 1 from svl where svl.lop=lop0.id)),
            xn as (select x.dulieuxacnhan id, max(h.heso1) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) hs
             from diem_xacnhan x join chung_dulieudanhmuc h on h.id=x.hanhdong_id
             where x.loaixacnhan_id in ('F066C63E7AEB45EA949783C1DB25D2C0')   -- XACNHAN_HOANTHANH_NHAP (GV hoan thanh nhap diem)
               and x.dulieuxacnhan in (select id from lop) group by x.dulieuxacnhan),
            cb as (select x.dulieuxacnhan id, max(h.heso1) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) hs
             from diem_xacnhan x join chung_dulieudanhmuc h on h.id=x.hanhdong_id
             where x.loaixacnhan_id in ('E844E53116B84088AB393AAFCD884CB4')   -- XACNHAN_CONGBODIEM
               and x.dulieuxacnhan in (select id from lop) group by x.dulieuxacnhan),
            dk as (select distinct svl.sv, lop.hp_id from svl join lop on lop.id=svl.lop),   -- luot SV - hoc phan hieu luc (= trang Dao tao)
            tk as (select /*+ materialize */ distinct d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp_id from diem_nguoihoc_tongketmon d
             where d.daotao_thoigiandaotao_id in (select id from tgs)),
            l1 as (select lop.khoa_id, count(*) tong_lop, sum(case when xn.hs=1 then 1 else 0 end) lop_hoanthanh,
               sum(case when cb.hs=1 then 1 else 0 end) lop_congbo
             from lop left join xn on xn.id=lop.id left join cb on cb.id=lop.id group by lop.khoa_id),
            hpk as (select hp.id hp_id, hp.thuocbomon_id khoa_id from daotao_hocphan hp),
            l2 as (select hpk.khoa_id, count(*) luot_dangky, count(tk.sv) luot_co_diem_tk
             from dk left join tk on tk.sv=dk.sv and tk.hp_id=dk.hp_id left join hpk on hpk.hp_id=dk.hp_id group by hpk.khoa_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ k.id khoa_id, k.ma khoa_ma, nvl(k.ten,'(Chưa gán khoa)') khoa_phu_trach, (select ten from ht) ky,
             l1.tong_lop, l1.lop_hoanthanh lop_hoanthanh_nhapdiem, l1.tong_lop-l1.lop_hoanthanh lop_chua_hoanthanh,
             round(100*l1.lop_hoanthanh/nullif(l1.tong_lop,0),1) pct_lop_hoanthanh,
             l1.lop_congbo lop_da_congbo,
             l2.luot_dangky, l2.luot_co_diem_tk, round(100*l2.luot_co_diem_tk/nullif(l2.luot_dangky,0),1) pct_luot_co_diem_tk
            from l1 left join l2 on nvl(l2.khoa_id,'-')=nvl(l1.khoa_id,'-') left join daotao_cocautochuc k on k.id=l1.khoa_id
            order by pct_lop_hoanthanh, l1.tong_lop desc;
        ELSIF ParamKhoi = 'XEPLOAI_HOCKY' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ x.*, AICREATE_DB_KETQUA.PhuTongHopKy(x.mk) pct_tonghop
             from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) x where rownum=1),
            -- cung quy tac so sanh voi KPI_HOCKY: ky dang xem du diem va ky truoc >= 90% SV co diem HP duoc tong hop
            ss as (select /*+ materialize */ case when nvl((select pct_phu_diem from kq),100)<90 then 1 else 0 end chua_du_diem,
               case when nvl((select pct_phu_diem from kq),100)>=90 and (select pct_tonghop from kt)>=90 then 1 else 0 end co_so_sanh from dual)
            , g0 as (select /*+ materialize */ g.daotao_thoigiandaotao_id, g.qlsv_nguoihoc_id, g.daotao_chuongtrinh_id, g.diemtrungbinh, g.tongsotinchi, g.sotcdat
             from diem_tonghopketqua g
             where g.daotao_thoigiandaotao_id in (select id from kq union all select id from kt)
               and g.phamvitonghopdiem_id in ('E87BA8D5F84647F7B25EFE6E1B43A285')      -- HOCKY
               and g.loaidiemtrungbinh_id='25A26CBDDAAA4939BE2E6B6F3926C822'      -- TRUNGBINHCHUNG
               and g.thangdiem_id in ('71B09AA51BE1448D84330F8948BCC694')              -- thang 4
               and g.thuoctinhlantinh=0 and g.tongsotinchi>0)
            , dl as (
             select case when g.daotao_thoigiandaotao_id=(select id from kq) then 'KQ' else 'KT' end loai,
              case when g.diemtrungbinh>=3.6 then 1 when g.diemtrungbinh>=3.2 then 2 when g.diemtrungbinh>=2.5 then 3
                   when g.diemtrungbinh>=2.0 then 4 when g.diemtrungbinh>=1.0 then 5 else 6 end tt
             from g0 g
             join daotao_tochucchuongtrinh ct on ct.id=g.daotao_chuongtrinh_id
             join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi)
               and (v_he is null or kdt.daotao_hedaotao_id=v_he)),
            nh as (select 1 tt, 'Xuất sắc' xep_loai, '3,60 – 4,00' khoang from dual union all select 2,'Giỏi','3,20 – 3,59' from dual union all
                   select 3,'Khá','2,50 – 3,19' from dual union all select 4,'Trung bình','2,00 – 2,49' from dual union all
                   select 5,'Yếu','1,00 – 1,99' from dual union all select 6,'Kém','dưới 1,00' from dual),
            x as (select nh.tt, nh.xep_loai, nh.khoang, count(case when dl.loai='KQ' then 1 end) so_sv, count(case when dl.loai='KT' then 1 end) so_sv_kt
             from nh left join dl on dl.tt=nh.tt group by nh.tt, nh.xep_loai, nh.khoang),
            y as (select x.*, sum(x.so_sv) over () tong_sv, sum(x.so_sv_kt) over () tong_sv_kt from x)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ y.tt, y.xep_loai, y.khoang, (select ten from kq) ky, (select ten from kt) ky_truoc,
             ss.chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem, ss.co_so_sanh, (select pct_tonghop from kt) kt_pct_tonghop,
             y.so_sv, y.tong_sv, round(100*y.so_sv/nullif(y.tong_sv,0),1) ty_le,
             case when ss.co_so_sanh=1 and y.tong_sv_kt>0 then y.so_sv_kt end so_sv_ky_truoc,
             case when ss.co_so_sanh=1 and y.tong_sv_kt>0 then y.tong_sv_kt end tong_sv_ky_truoc,
             case when ss.co_so_sanh=1 and y.tong_sv_kt>0 then round(100*y.so_sv_kt/y.tong_sv_kt,1) end ty_le_ky_truoc
            from y cross join ss
            where y.tong_sv>0     -- pham vi khong co SV co ket qua -> rong (trang hien chu giai thich)
            order by y.tt;
        ELSIF ParamKhoi = 'XEPLOAI_TICHLUY' THEN
            OPEN rs FOR
            with sv as (   -- SV dang hoc theo quan so chinh thuc (track chinh + lop hien hanh, cung trang Nguoi hoc)
             select s.core_person_id sv, s.daotao_tochucchuongtrinh_id ct_id
             from core_person_study_class c
             join core_person_study s on s.id=c.core_person_study_id and s.track_id=c.track_id and s.core_person_id=c.core_person_id
             join core_person_study_track tr on tr.id=s.track_id and tr.core_person_id=s.core_person_id and tr.daotao_hedaotao_id=s.daotao_hedaotao_id
             join daotao_tochucchuongtrinh ct on ct.id=s.daotao_tochucchuongtrinh_id
             where nvl(c.is_current,0)=1 and nvl(c.is_active,0)=1 and nvl(s.is_current,0)=1 and nvl(s.is_active,0)=1
               and nvl(tr.is_current,0)=1 and nvl(tr.is_active,0)=1 and nvl(tr.is_primary,0)=1
               and s.study_status_id in (select id from chung_dulieudanhmuc where ma in ('NORMAL'))  -- Dang hoc
               and (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi)
               and (v_he is null or s.daotao_hedaotao_id=v_he)),
            dl as (
             select g.qlsv_nguoihoc_id sv, case when g.diemtrungbinh>=3.6 then 1 when g.diemtrungbinh>=3.2 then 2 when g.diemtrungbinh>=2.5 then 3
                         when g.diemtrungbinh>=2.0 then 4 when g.diemtrungbinh>=1.0 then 5 else 6 end tt
             from sv join diem_tonghopketqua g on g.qlsv_nguoihoc_id=sv.sv and g.daotao_chuongtrinh_id=sv.ct_id
             where g.phamvitonghopdiem_id in ('5C73B7F4BB134CE185A893C383F76094') and g.loaidiemtrungbinh_id='A38BF9717ADC4FA897A67DC1181A1D8F'
               and g.thangdiem_id in ('71B09AA51BE1448D84330F8948BCC694') and g.thuoctinhlantinh=0 and g.sotcdat>0),
            nh as (select 1 tt, 'Xuất sắc' xep_loai, '3,60 – 4,00' khoang from dual union all select 2,'Giỏi','3,20 – 3,59' from dual union all
                   select 3,'Khá','2,50 – 3,19' from dual union all select 4,'Trung bình','2,00 – 2,49' from dual union all
                   select 5,'Yếu','1,00 – 1,99' from dual union all select 6,'Kém','dưới 1,00' from dual)
            -- moi dong = 1 SV x CTDT hien hanh (2 hoc vien thac si + Bo sung kien thuc tinh 2 lan); tong SV dem khac nhau
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nh.tt, nh.xep_loai, nh.khoang, count(dl.tt) so_sv, round(100*count(dl.tt)/nullif(sum(count(dl.tt)) over (),0),1) ty_le,
             (select count(distinct sv) from sv) tong_sv_dang_hoc, (select count(distinct sv) from dl) tong_sv_co_kq
            from nh left join dl on dl.tt=nh.tt group by nh.tt, nh.xep_loai, nh.khoang
            having (select count(*) from dl)>0     -- pham vi khong co SV dang hoc co tich luy -> rong
            order by nh.tt;
        ELSIF ParamKhoi = 'XLHV_KPI' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            -- KETQUACHINHTHUC cua ke hoach (man Ke hoach xu ly, o "Dung lam"): 1 = Ket qua chinh; 0 = Khong dung lam ket qua chinh (truong da loai);
            -- -1 / NULL = chua chon -> "chua chot". Giong PKG_XULYHOCVU_BAOCAO: nhom '1' va nhom '0' tach rieng.
            , x as (
             select case when t.namhoc*10+t.hocky=(select mk from kq) then 'KQ' else 'KT' end loai,
              case when kh.ketquachinhthuc=1 then 'CHINH' when kh.ketquachinhthuc=0 then 'KHONGDUNG' else 'CHUACHOT' end tt,
              k.qlsv_nguoihoc_id sv, nvl(k.mucxuly_thaydoi_id, k.mucxuly_id) muc,
              (select max(case when s.study_status_id in (select id from chung_dulieudanhmuc where ma in ('NORMAL')) then 1 else 0 end) from core_person_study s
                where s.core_person_id=k.qlsv_nguoihoc_id and s.is_current=1 and s.is_active=1) dang_hoc
             from xlhv_ketquaxuly k
             join xlhv_kehoachxuly kh on kh.id=k.xlhv_kehoachxuly_id
             join daotao_thoigiandaotao t on t.id=kh.daotao_thoigiandaotao_id
             left join daotao_tochucchuongtrinh ct on ct.id=k.daotao_tochucchuongtrinh_id
             left join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where k.loaixuly_id='C13C253DFAC2413FB426B4A93A71F59F'   -- XULYHOCVU
               and t.namhoc*10+t.hocky in ((select mk from kq),(select mk from kt))
               and (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi)
               and (v_he is null or kdt.daotao_hedaotao_id=v_he)),
            a as (
            select count(case when loai='KQ' then 1 end) dong_kq, count(case when loai='KT' and tt='CHINH' then 1 end) dong_kt_chinh,
             count(distinct case when loai='KQ' and tt='CHINH' and muc='73B87D4A6A9F4D4388AE45E6E9A68742' then sv end) canh_bao_hoc_tap,
             count(distinct case when loai='KT' and tt='CHINH' and muc='73B87D4A6A9F4D4388AE45E6E9A68742' then sv end) canh_bao_hoc_tap_truoc,
             count(distinct case when loai='KQ' and tt='CHINH' and muc='3824A05E14D34267B362131646ACC249' then sv end) buoc_thoi_hoc,
             count(distinct case when loai='KT' and tt='CHINH' and muc='3824A05E14D34267B362131646ACC249' then sv end) buoc_thoi_hoc_truoc,
             count(distinct case when loai='KQ' and tt='CHINH' and muc='3824A05E14D34267B362131646ACC249' and dang_hoc=1 then sv end) bth_con_dang_hoc,
             count(distinct case when loai='KQ' and tt='CHUACHOT' and muc in ('73B87D4A6A9F4D4388AE45E6E9A68742','3824A05E14D34267B362131646ACC249') then sv end) sv_chua_chot,
             count(distinct case when loai='KQ' and tt='CHUACHOT' and muc='73B87D4A6A9F4D4388AE45E6E9A68742' then sv end) canh_bao_chua_chot,
             count(distinct case when loai='KQ' and tt='CHUACHOT' and muc='3824A05E14D34267B362131646ACC249' then sv end) buoc_thoi_hoc_chua_chot,
             count(distinct case when loai='KQ' and tt='KHONGDUNG' and muc in ('73B87D4A6A9F4D4388AE45E6E9A68742','3824A05E14D34267B362131646ACC249') then sv end) sv_khong_dung,
             count(distinct case when loai='KQ' and tt='CHINH' and muc in ('73B87D4A6A9F4D4388AE45E6E9A68742','3824A05E14D34267B362131646ACC249') then sv end) so_sv_xlhv_chinh_thuc
            from x)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select ten from kq) ky, (select ten from kt) ky_truoc, (select chua_du_diem from kq) chua_du_diem, (select pct_phu_diem from kq) pct_phu_diem,
             a.canh_bao_hoc_tap, case when a.dong_kt_chinh>0 then a.canh_bao_hoc_tap_truoc end canh_bao_hoc_tap_truoc,
             a.buoc_thoi_hoc, case when a.dong_kt_chinh>0 then a.buoc_thoi_hoc_truoc end buoc_thoi_hoc_truoc,
             a.bth_con_dang_hoc, a.sv_chua_chot, a.canh_bao_chua_chot, a.buoc_thoi_hoc_chua_chot, a.sv_khong_dung, a.so_sv_xlhv_chinh_thuc
            -- hoc ky chua co ke hoach xet xu ly hoc vu (hoac chua co SV trong pham vi) -> rong
            from a
            where a.dong_kq>0;
        ELSIF ParamKhoi = 'XLHV_THEO_KHOA' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            , g0 as (select /*+ materialize */ g.qlsv_nguoihoc_id, g.daotao_chuongtrinh_id, g.diemtrungbinh, g.tongsotinchi, g.sotcdat
             from diem_tonghopketqua g
             where g.daotao_thoigiandaotao_id=(select id from kq)
               and g.phamvitonghopdiem_id in ('E87BA8D5F84647F7B25EFE6E1B43A285')      -- HOCKY
               and g.loaidiemtrungbinh_id='25A26CBDDAAA4939BE2E6B6F3926C822'      -- TRUNGBINHCHUNG
               and g.thangdiem_id in ('71B09AA51BE1448D84330F8948BCC694')              -- thang 4
               and g.thuoctinhlantinh=0 and g.tongsotinchi>0)
            , x as (
             select ct.daotao_khoaquanly_id khoa_id, k.qlsv_nguoihoc_id sv,
              -- KETQUACHINHTHUC: 1 = Ket qua chinh; 0 = Khong dung lam ket qua chinh (bo); -1 / NULL = chua chon ("chua chot")
              case when kh.ketquachinhthuc=1 then 'CHINH' when kh.ketquachinhthuc=0 then 'KHONGDUNG' else 'CHUACHOT' end tt, nvl(k.mucxuly_thaydoi_id, k.mucxuly_id) muc
             from xlhv_ketquaxuly k
             join xlhv_kehoachxuly kh on kh.id=k.xlhv_kehoachxuly_id
             join daotao_tochucchuongtrinh ct on ct.id=k.daotao_tochucchuongtrinh_id
             join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where kh.daotao_thoigiandaotao_id=(select id from kq) and k.loaixuly_id='C13C253DFAC2413FB426B4A93A71F59F'
               and (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi) and (v_he is null or kdt.daotao_hedaotao_id=v_he)),
            m as (
             select ct.daotao_khoaquanly_id khoa_id, count(distinct g.qlsv_nguoihoc_id) so_sv_co_kq
             from g0 g
             join daotao_tochucchuongtrinh ct on ct.id=g.daotao_chuongtrinh_id
             join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi) and (v_he is null or kdt.daotao_hedaotao_id=v_he)
             group by ct.daotao_khoaquanly_id),
            a as (select khoa_id,
              count(distinct case when tt='CHINH' and muc='73B87D4A6A9F4D4388AE45E6E9A68742' then sv end) cb,
              count(distinct case when tt='CHINH' and muc='3824A05E14D34267B362131646ACC249' then sv end) bth,
              count(distinct case when tt='CHUACHOT' and muc in ('73B87D4A6A9F4D4388AE45E6E9A68742','3824A05E14D34267B362131646ACC249') then sv end) chua_chot
             from x group by khoa_id)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ k.id khoa_id, k.ma khoa_ma, k.ten khoa, (select ten from kq) ky, (select chua_du_diem from kq) chua_du_diem, nvl(m.so_sv_co_kq,0) so_sv_co_kq,
             nvl(a.cb,0) canh_bao_hoc_tap, nvl(a.bth,0) buoc_thoi_hoc, nvl(a.chua_chot,0) sv_xlhv_chua_chot,
             round(100*(nvl(a.cb,0)+nvl(a.bth,0))/nullif(m.so_sv_co_kq,0),1) pct_xlhv_tren_sv_co_kq
            from (select khoa_id from a union select khoa_id from m) u
            left join a on a.khoa_id=u.khoa_id left join m on m.khoa_id=u.khoa_id
            left join daotao_cocautochuc k on k.id=u.khoa_id
            where exists (select 1 from x where x.tt in ('CHINH','CHUACHOT'))   -- hoc ky chua xet xu ly hoc vu -> rong
            order by nvl(a.cb,0)+nvl(a.bth,0) desc;
        ELSIF ParamKhoi = 'XLHV_XUHUONG' THEN
            OPEN rs FOR
            with dl as (
             -- KETQUACHINHTHUC: 1 = Ket qua chinh; 0 = Khong dung lam ket qua chinh (truong da loai, khong ve); -1 / NULL = chua chon ("chua chot")
             select t.namhoc, t.hocky,
              case when kh.ketquachinhthuc=1 then 'CHINH' when kh.ketquachinhthuc=0 then 'KHONGDUNG' else 'CHUACHOT' end tt,
              k.qlsv_nguoihoc_id sv, nvl(k.mucxuly_thaydoi_id, k.mucxuly_id) muc
             from xlhv_ketquaxuly k
             join xlhv_kehoachxuly kh on kh.id=k.xlhv_kehoachxuly_id
             join daotao_thoigiandaotao t on t.id=kh.daotao_thoigiandaotao_id
             left join daotao_tochucchuongtrinh ct on ct.id=k.daotao_tochucchuongtrinh_id
             left join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id
             where k.loaixuly_id='C13C253DFAC2413FB426B4A93A71F59F'
               and (v_donvi is null or ct.daotao_khoaquanly_id=v_donvi)
               and (v_he is null or kdt.daotao_hedaotao_id=v_he)),
            -- SV hien con dang hoc (cung dieu kien cot BTH_CON_DANG_HOC cua XLHV_KPI)
            dh as (select /*+ materialize */ distinct s.core_person_id id from core_person_study s
             where s.study_status_id in (select id from chung_dulieudanhmuc where ma in ('NORMAL')) and s.is_current=1 and s.is_active=1
               and s.core_person_id in (select sv from dl))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ namhoc||'_'||(namhoc+1)||'_'||hocky ky,
             count(distinct case when tt='CHINH' and muc='73B87D4A6A9F4D4388AE45E6E9A68742' then sv end) canh_bao_hoc_tap,
             count(distinct case when tt='CHINH' and muc='3824A05E14D34267B362131646ACC249' then sv end) buoc_thoi_hoc,
             count(distinct case when tt='CHINH' and muc='3824A05E14D34267B362131646ACC249' and dh.id is not null then sv end) bth_con_dang_hoc,
             count(distinct case when tt='CHUACHOT' and muc='73B87D4A6A9F4D4388AE45E6E9A68742' then sv end) canh_bao_chua_chot,
             count(distinct case when tt='CHUACHOT' and muc='3824A05E14D34267B362131646ACC249' then sv end) buoc_thoi_hoc_chua_chot,
             count(distinct case when tt='KHONGDUNG' and muc in ('73B87D4A6A9F4D4388AE45E6E9A68742','3824A05E14D34267B362131646ACC249') then sv end) sv_ke_hoach_khong_dung
            from dl left join dh on dh.id=dl.sv group by namhoc, hocky
            having count(case when tt in ('CHINH','CHUACHOT') then 1 end)>0
            order by namhoc, hocky;
        ELSIF ParamKhoi = 'XUHUONG_DAT_HP' THEN
            OPEN rs FOR
            with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select /*+ materialize */ k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(v_hocky) from dual)),
            kt as (select /*+ materialize */ * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            , ds as (select /*+ materialize */ x.*, AICREATE_DB_KETQUA.PhuDiemKy(x.mk) pct_phu_diem
             from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk <= kq.mk order by k.mk desc) x where rownum<=6),
            tgs as (select /*+ materialize */ tg.id, ds.mk from daotao_thoigiandaotao tg join ds on ds.namhoc=tg.namhoc and ds.hocky=tg.hocky),
            -- loc khoa: theo khoa quan ly SV (CTDT luu tren dong diem); khoa khong quan ly SV nao (vd Khoa Co ban) -> theo hoc phan khoa phu trach
            che as (select /*+ materialize */ case when v_donvi is null then 'TT'
               when exists (select 1 from daotao_tochucchuongtrinh c where c.daotao_khoaquanly_id=v_donvi) then 'SV' else 'HP' end loc from dual),
            cts as (select /*+ materialize */ ct.id from daotao_tochucchuongtrinh ct join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id cross join che
             where (che.loc<>'SV' or ct.daotao_khoaquanly_id=v_donvi) and (v_he is null or kdt.daotao_hedaotao_id=v_he)),
            hps as (select /*+ materialize */ hp.id from daotao_hocphan hp cross join che where che.loc='HP' and hp.thuocbomon_id=v_donvi),
            cap as (
             select /*+ materialize */ tgs.mk, d.qlsv_nguoihoc_id, d.daotao_hocphan_id,
              max(case when d.danhgia_id in ('24D0B8A9DC4047DEB4E0C9394F73A75C','6D43E59940A648D99C94D0546461EAA2','E9EDC6D76867471CB4BE2733D2D6F1A7')
                        or (d.danhgia_id is null and d.diemquydoi_id not in ('B00FF1C1CBD844F78873592381E6E324','277CFE61A39040A08C3F098695E21BF6')) then 1 else 0 end) dat,
              max(d.diem) diem,
              max(case when d.diemquydoi_id in ('251B85860EA64D329FCD06F41397C8E2','9C88BA8E21774359B22D2F46BE933652') then 1 else 0 end) diem_a,
              max(case when d.diemquydoi_id in ('C4250B33D1A546518DD332D984DA27EC','277CFE61A39040A08C3F098695E21BF6') then 1 else 0 end) la_pnp   -- P / NP
             from diem_nguoihoc_tongketmon d
             join tgs on tgs.id=d.daotao_thoigiandaotao_id
             where d.luu_daotao_chuongtrinh_id in (select id from cts)
               and ((select loc from che)<>'HP' or d.daotao_hocphan_id in (select id from hps))
             group by tgs.mk, d.qlsv_nguoihoc_id, d.daotao_hocphan_id),
            -- hoc phan dieu kien (>= 50% cap SV-HP trong ky cham P/NP: GDQP-AN, GDTC, SHCD) khong tinh vao ty le dat / diem TB (giong diem TB hoc ky)
            h as (select mk, daotao_hocphan_id, count(*) n, sum(dat) ndat, avg(la_pnp) pnp, sum(diem) sdiem, count(diem) cdiem, sum(diem_a) na,
               sum(case when dat=0 and nvl(diem,0)=0 then 1 else 0 end) n0
             from cap group by mk, daotao_hocphan_id),
            s as (select mk, count(distinct qlsv_nguoihoc_id) so_sv from cap group by mk),
            t as (select mk, sum(case when pnp<0.5 then n end) luot, sum(case when pnp<0.5 then ndat end) ndat, sum(case when pnp<0.5 then sdiem end) sdiem,
               sum(case when pnp<0.5 then cdiem end) cdiem, sum(case when pnp<0.5 then na end) na, sum(case when pnp<0.5 then n0 end) n0,
               nvl(sum(case when pnp>=0.5 then n end),0) luot_dk from h group by mk)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ ds.ten ky, ds.ten || case when ds.pct_phu_diem<90 then ' (chưa đủ điểm)' end ky_nhan,
             case when ds.pct_phu_diem<90 then 1 else 0 end chua_du_diem, ds.pct_phu_diem, (select loc from che) loc_theo,
             s.so_sv, t.luot luot_hoc_phan, t.ndat luot_dat, round(100*t.ndat/t.luot,1) pct_dat,
             round(t.sdiem/nullif(t.cdiem,0),2) diem_tb_he10, round(100*t.na/t.luot,1) pct_diem_a, round(100*t.n0/t.luot,1) pct_diem_0,
             t.luot_dk luot_hp_dieukien_khong_tinh
            from t join s on s.mk=t.mk join ds on ds.mk=t.mk
            where t.luot>0
            order by ds.mk;
        ELSE
            ParamErr := 'Khong co khoi KETQUA.' || ParamKhoi;
            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        -- [SUA TAY sau gen_pkg.py — sinh lai thi chay research/ketqua/build/them_boloc.py]
        -- 'HOCKY': hoc ky chinh (1,2) tu 2025_2026_1 (DIEM_TONGHOPKETQUA du SV tu ky nay) den hoc ky dang dien ra.
        -- MACDINH = 0 het: trang khai bao all:'Tu dong' -> mac dinh gui NULL -> khoi ket qua lay MaKyKetQua (ky moi nhat da du diem),
        -- khoi tien do nhap diem lay MaKyTienDo. Ten ky ghi them '(dang dien ra)' / '(chua du diem)' (PhuDiemKy < 90).
        vMa NUMBER := AICREATE_DB_CHUNG.MaKy(AICREATE_DB_CHUNG.HocKyHienTai);
    BEGIN
        ParamErr := NULL;
        IF ParamLoai = 'HOCKY' THEN
            OPEN rs FOR
            SELECT x.id AS ID,
                   x.ten || CASE WHEN x.mk = vMa AND x.pct < 90 THEN ' (đang diễn ra, chưa đủ điểm)'
                                 WHEN x.mk = vMa THEN ' (đang diễn ra)'
                                 WHEN x.pct < 90 THEN ' (chưa đủ điểm)' END AS TEN,
                   x.namhoc AS NAMHOC, x.hocky AS HOCKY, 0 AS MACDINH, x.pct AS PCT_CO_DIEM_TK
            FROM (SELECT t.id, t.namhoc, t.hocky, t.namhoc * 10 + t.hocky mk, t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky ten,
                         AICREATE_DB_KETQUA.PhuDiemKy(t.namhoc * 10 + t.hocky) pct
                  FROM daotao_thoigiandaotao t
                  WHERE t.hocky IN (1, 2) AND t.dothoc IS NULL AND t.thang IS NULL
                    AND t.namhoc * 10 + t.hocky BETWEEN 20251 AND vMa) x
            ORDER BY x.mk DESC;
        ELSE
            ParamErr := 'Khong co bo loc KETQUA.' || ParamLoai;
            OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

    -- ===== [SUA TAY — them_boloc.py] ham chon hoc ky (chi SELECT) =====
    FUNCTION PhuDiemKy(p_mk IN NUMBER) RETURN NUMBER RESULT_CACHE
    IS
        -- cung cong thuc khoi TIENDO_NHAPDIEM (PCT_LUOT_CO_DIEM_TK): cap SV - hoc phan trong danh sach diem cua lop HP con hieu luc
        -- da co dong DIEM_NGUOIHOC_TONGKETMON trong ky. 2025_2026_2 = 98,1; 2026_2027_1 (dang nhap diem 11/12/2026) = 44,0.
        v NUMBER;
    BEGIN
        -- (12/2026) bo lop huy va SV da rut hoc phan; tinh ca SV dang ky lop chua co danh sach diem (giong khoi TIENDO_NHAPDIEM)
        WITH tg AS (SELECT t.id FROM daotao_thoigiandaotao t WHERE t.namhoc * 10 + t.hocky = p_mk),
        lop0 AS (SELECT /*+ materialize */ l.id, l.idhocphan hp, l.idsttnhom nhom FROM tkb_lopmonhoc l
               WHERE l.iddot IN (SELECT id FROM tg) AND NVL(l.lopxoa, 0) = 0
                 AND not regexp_like(upper(l.tenlop||' '||l.malop), '(^|[^[:alpha:]])(HỦY|HUỶ|HUY)([^[:alpha:]]|$)|LỚP XÓA|LỚP XOÁ')),
        rut AS (SELECT /*+ materialize */ r.qlsv_nguoihoc_id sv, r.dangky_lophocphan_id lop, lr.idsttnhom nhom
               FROM dangky_sinhvien_lophocphan_rtp r LEFT JOIN tkb_lopmonhoc lr ON lr.id = r.dangky_lophocphan_id
               WHERE r.daotao_thoigiandaotao_id IN (SELECT id FROM tg)),
        svl AS (SELECT /*+ materialize */ DISTINCT x.sv, x.lop FROM (
                 SELECT n.qlsv_nguoihoc_id sv, n.diem_danhsachhoc_id lop FROM diem_danhsachhoc_nguoihoc n WHERE n.diem_danhsachhoc_id IN (SELECT id FROM lop0)
                 UNION ALL
                 SELECT d.qlsv_nguoihoc_id, d.dangky_lophocphan_id FROM dangky_sinhvien_lophocphan d
                  WHERE d.daotao_thoigiandaotao_id IN (SELECT id FROM tg) AND d.dangky_lophocphan_id IN (SELECT id FROM lop0)) x
               JOIN lop0 ON lop0.id = x.lop
               WHERE NOT EXISTS (SELECT 1 FROM rut WHERE rut.sv = x.sv AND rut.lop = x.lop)
                 AND NOT EXISTS (SELECT 1 FROM rut WHERE rut.sv = x.sv AND rut.nhom = lop0.nhom)),
        dk AS (SELECT DISTINCT svl.sv, lop0.hp FROM svl JOIN lop0 ON lop0.id = svl.lop),
        -- materialize: khong cho Oracle day dieu kien vao tk (lap 100 nghin lan do chi muc, 2-3 s) -> doc 1 lan roi noi bam (12-12: ~3,5 s -> ~1,3 s)
        tk AS (SELECT /*+ materialize */ DISTINCT d.qlsv_nguoihoc_id sv, d.daotao_hocphan_id hp
               FROM diem_nguoihoc_tongketmon d WHERE d.daotao_thoigiandaotao_id IN (SELECT id FROM tg))
        SELECT CASE WHEN COUNT(*) > 0 THEN ROUND(100 * COUNT(tk.sv) / COUNT(*), 1) END INTO v
        FROM dk LEFT JOIN tk ON tk.sv = dk.sv AND tk.hp = dk.hp;
        RETURN v;
    EXCEPTION WHEN OTHERS THEN RETURN NULL;
    END;

    FUNCTION PhuTongHopKy(p_mk IN NUMBER) RETURN NUMBER RESULT_CACHE
    IS
        -- SV co diem TB hoc ky (pham vi HOCKY, TB chung, thang 4) / SV co diem tong ket hoc phan trong ky.
        -- 2024_2025_2 = 64,6 (ham tong hop bo SV da tot nghiep / thoi hoc) -> khong dung lam ky so sanh.
        v NUMBER;
    BEGIN
        SELECT ROUND(100 *
                 (SELECT COUNT(DISTINCT g.qlsv_nguoihoc_id) FROM diem_tonghopketqua g
                  WHERE g.daotao_thoigiandaotao_id IN (SELECT t.id FROM daotao_thoigiandaotao t
                        WHERE t.namhoc * 10 + t.hocky = p_mk AND t.dothoc IS NULL AND t.thang IS NULL)
                    AND g.phamvitonghopdiem_id  in ('E87BA8D5F84647F7B25EFE6E1B43A285')
                    AND g.loaidiemtrungbinh_id = '25A26CBDDAAA4939BE2E6B6F3926C822'
                    AND g.thangdiem_id  in ('71B09AA51BE1448D84330F8948BCC694')
                    AND g.thuoctinhlantinh = 0 AND g.tongsotinchi > 0)
               / NULLIF((SELECT COUNT(DISTINCT d.qlsv_nguoihoc_id) FROM diem_nguoihoc_tongketmon d
                         WHERE d.daotao_thoigiandaotao_id IN (SELECT t.id FROM daotao_thoigiandaotao t WHERE t.namhoc * 10 + t.hocky = p_mk)), 0), 1)
        INTO v FROM dual;
        RETURN v;
    EXCEPTION WHEN OTHERS THEN RETURN NULL;
    END;

    FUNCTION MaKyKetQua(p_hocky IN VARCHAR2) RETURN NUMBER
    IS
        v NUMBER; vBest NUMBER; vBestPct NUMBER := -1; p NUMBER;
    BEGIN
        IF p_hocky IS NOT NULL THEN
            SELECT MAX(t.namhoc * 10 + t.hocky) INTO v FROM daotao_thoigiandaotao t WHERE t.id = p_hocky;
            IF v IS NOT NULL THEN RETURN v; END IF;
        END IF;
        -- 4 hoc ky chinh da bat dau gan nhat: lay ky moi nhat da du diem (sau 28/12/2026: 2026_2027_2 0%, 2026_2027_1 chua du
        -- -> van 2025_2026_2); khong ky nao du -> ky co % cao nhat
        FOR r IN (SELECT mk FROM (
                    SELECT t.namhoc * 10 + t.hocky mk FROM daotao_thoigiandaotao t
                    WHERE t.hocky IN (1, 2) AND t.dothoc IS NULL AND t.thang IS NULL
                      AND (SELECT MIN(c.ngaybatdaudothoc) FROM daotao_thoigiandaotao c
                           WHERE c.namhoc = t.namhoc AND c.hocky = t.hocky AND c.dothoc IS NOT NULL
                             AND c.ngaybatdaudothoc > DATE '2000-01-01') <= SYSDATE
                    ORDER BY 1 DESC) WHERE ROWNUM <= 4) LOOP
            p := NVL(PhuDiemKy(r.mk), 100);
            IF p >= 90 THEN RETURN r.mk; END IF;
            IF p > vBestPct THEN vBestPct := p; vBest := r.mk; END IF;
        END LOOP;
        RETURN vBest;
    END;

    FUNCTION MaKyTienDo(p_hocky IN VARCHAR2) RETURN NUMBER
    IS
        v NUMBER; m1 NUMBER; m2 NUMBER;
    BEGIN
        IF p_hocky IS NOT NULL THEN
            SELECT MAX(t.namhoc * 10 + t.hocky) INTO v FROM daotao_thoigiandaotao t WHERE t.id = p_hocky;
            IF v IS NOT NULL THEN RETURN v; END IF;
        END IF;
        -- ky cu hon con dang nhap diem (chua du) -> van theo doi ky do; da du -> chuyen sang ky moi nhat
        FOR r IN (SELECT mk FROM (
                    SELECT t.namhoc * 10 + t.hocky mk FROM daotao_thoigiandaotao t
                    WHERE t.hocky IN (1, 2) AND t.dothoc IS NULL AND t.thang IS NULL
                      AND (SELECT MIN(c.ngaybatdaudothoc) FROM daotao_thoigiandaotao c
                           WHERE c.namhoc = t.namhoc AND c.hocky = t.hocky AND c.dothoc IS NOT NULL
                             AND c.ngaybatdaudothoc > DATE '2000-01-01') <= SYSDATE
                    ORDER BY 1 DESC) WHERE ROWNUM <= 2) LOOP
            IF m1 IS NULL THEN m1 := r.mk; ELSE m2 := r.mk; END IF;
        END LOOP;
        IF m2 IS NOT NULL AND NVL(PhuDiemKy(m2), 100) < 90 THEN RETURN m2; END IF;
        RETURN m1;
    END;

end AICREATE_DB_KETQUA;
