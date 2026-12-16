create or replace package body AICREATE_DB_KHAOTHI is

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
        IF ParamKhoi = 'DIEMCHU' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), sv as (
              select s.idsinhvien, s.idmonthi, s.lanthi, s.idloptinchi
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and d.ngaythi < trunc(sysdate) and s.lanthi = 1
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), kq as (
              select sv.*,
                     (select max(dmc.ma) keep (dense_rank last order by dnt.ngaycapnhatcuoi)
                        from diem_nguoihoc_tongketmon dnt join chung_dulieudanhmuc dmc on dmc.id = dnt.diemquydoi_id
                       where dnt.qlsv_nguoihoc_id = sv.idsinhvien and dnt.daotao_hocphan_id = sv.idmonthi and dnt.lanthi = sv.lanthi
                         and (dnt.diem_danhsachhoc_id = sv.idloptinchi
                              or exists (select 1 from tkb_lopmonhoc a join tkb_lopmonhoc b on b.idsttnhom = a.idsttnhom and a.idsttnhom is not null
                                          where a.id = dnt.diem_danhsachhoc_id and b.id = sv.idloptinchi))) diem_chu
              from sv
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(diem_chu, 'Chưa có') diem_chu,
                   count(*) so_luot,
                   case when diem_chu is null then null
                        else round(100 * count(*) / sum(case when diem_chu is not null then count(*) end) over (), 1) end pt_tren_luot_co_diem,
                   round(100 * ratio_to_report(count(*)) over (), 1) pt_tren_luot_dathi,
                   decode(diem_chu, 'A+', 1, 'A', 2, 'B+', 3, 'B', 4, 'C+', 5, 'C', 6, 'D+', 7, 'D', 8, 'F', 9, 'P', 10, 11) thu_tu
            from kq
            group by diem_chu
            order by thu_tu;
        ELSIF ParamKhoi = 'DIEUKIEN_DUTHI' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), lop as (
              select l.id from tkb_lopmonhoc l
              join daotao_thoigiandaotao g on g.id = l.iddot
              where g.namhoc * 10 + g.hocky = (select ma from hk) and l.lopchinh = 1
                and exists (select 1 from thi_danhsachsinhvien s where s.idloptinchi = l.id)
            ), dk as (
              select dk.dangky_lophocphan_id lhp, dk.qlsv_nguoihoc_id sv
              from dangky_sinhvien_lophocphan dk
              join lop on lop.id = dk.dangky_lophocphan_id
              join daotao_tochucchuongtrinh ct on ct.id = dk.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kdt on kdt.id = ct.daotao_khoadaotao_id
              where not exists (select 1 from dangky_sinhvien_lophocphan_rtp r
                                where r.qlsv_nguoihoc_id = dk.qlsv_nguoihoc_id and r.dangky_lophocphan_id = dk.dangky_lophocphan_id)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kdt.daotao_hedaotao_id = v_he)
            ), xn as (
              select sv, lhp, tinhtrang_id from (
                select substr(x.sanpham_id, 1, 32) sv, substr(x.sanpham_id, 33, 32) lhp, x.tinhtrang_id,
                       row_number() over (partition by substr(x.sanpham_id, 1, 64) order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_xacnhantruocthi x
                where substr(x.sanpham_id, 33, 32) in (select id from lop)
              ) where rn = 1
            ), kq as (
              select dk.sv, dk.lhp,
                     case when xn.tinhtrang_id is not null and nvl(d.thongtin6, '0') <> '1' then d.ma end ma_khongdk,
                     case when xn.tinhtrang_id is not null and nvl(d.thongtin6, '0') <> '1' then d.ten end ten_khongdk,
                     case when exists (select 1 from thi_danhsachsinhvien s where s.idloptinchi = dk.lhp and s.idsinhvien = dk.sv) then 1 else 0 end co_dst
              from dk
              left join xn on xn.sv = dk.sv and xn.lhp = dk.lhp
              left join chung_dulieudanhmuc d on d.id = xn.tinhtrang_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when ma_khongdk is not null then 'KHONGDU_' || ma_khongdk
                        when co_dst = 1 then 'DUDK_DAXEP' else 'DUDK_CHUAXEP' end ma_nhom,
                   case when ma_khongdk is not null then 'Không đủ ĐK: ' || ten_khongdk
                        when co_dst = 1 then 'Đủ ĐK, đã có tên trong DS thi'
                        else 'Đủ ĐK, chưa có tên trong DS thi' end ten_nhom,
                   count(*) so_luot, count(distinct sv) so_sv, count(distinct lhp) so_lop,
                   round(100 * ratio_to_report(count(*)) over (), 2) ty_le_pt,
                   sum(co_dst) so_luot_co_ten_dst
            from kq
            group by case when ma_khongdk is not null then 'KHONGDU_' || ma_khongdk when co_dst = 1 then 'DUDK_DAXEP' else 'DUDK_CHUAXEP' end,
                     case when ma_khongdk is not null then 'Không đủ ĐK: ' || ten_khongdk when co_dst = 1 then 'Đủ ĐK, đã có tên trong DS thi' else 'Đủ ĐK, chưa có tên trong DS thi' end
            order by so_luot desc;
        ELSIF ParamKhoi = 'DIEUKIEN_KHOA' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), lop as (
              select l.id from tkb_lopmonhoc l
              join daotao_thoigiandaotao g on g.id = l.iddot
              where g.namhoc * 10 + g.hocky = (select ma from hk) and l.lopchinh = 1
                and exists (select 1 from thi_danhsachsinhvien s where s.idloptinchi = l.id)
            ), dk as (
              select dk.dangky_lophocphan_id lhp, dk.qlsv_nguoihoc_id sv, ct.daotao_khoaquanly_id khoa_id
              from dangky_sinhvien_lophocphan dk
              join lop on lop.id = dk.dangky_lophocphan_id
              join daotao_tochucchuongtrinh ct on ct.id = dk.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kdt on kdt.id = ct.daotao_khoadaotao_id
              where not exists (select 1 from dangky_sinhvien_lophocphan_rtp r
                                where r.qlsv_nguoihoc_id = dk.qlsv_nguoihoc_id and r.dangky_lophocphan_id = dk.dangky_lophocphan_id)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kdt.daotao_hedaotao_id = v_he)
            ), xn as (
              select sv, lhp, tinhtrang_id from (
                select substr(x.sanpham_id, 1, 32) sv, substr(x.sanpham_id, 33, 32) lhp, x.tinhtrang_id,
                       row_number() over (partition by substr(x.sanpham_id, 1, 64) order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_xacnhantruocthi x
                where substr(x.sanpham_id, 33, 32) in (select id from lop)
              ) where rn = 1
            ), kq as (
              select dk.sv, dk.khoa_id,
                     case when xn.tinhtrang_id is not null and nvl(d.thongtin6, '0') <> '1' then d.ma end ma_khongdk
              from dk
              left join xn on xn.sv = dk.sv and xn.lhp = dk.lhp
              left join chung_dulieudanhmuc d on d.id = xn.tinhtrang_id
            ), tot as (   -- tong toan pham vi (SV hoc 2 chuong trinh o 2 khoa chi dem 1 lan)
              select count(*) so_luot, count(ma_khongdk) so_luot_khongdu, count(distinct sv) so_sv,
                     count(distinct case when ma_khongdk is not null then sv end) so_sv_cam
              from kq
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(o.name, '(Chưa gán khoa)') khoa_quanly_sv,
                   count(*) so_luot_dangky,
                   count(ma_khongdk) so_luot_khongdu_dk,
                   round(100 * count(ma_khongdk) / count(*), 2) pt_khongdu_dk,
                   count(case when ma_khongdk = 'DIEUKIENDIEM' then 1 end) dieukien_diem,
                   count(case when ma_khongdk = 'NGHIVUOTQUYDINH' then 1 end) nghi_vuot_quydinh,
                   count(case when ma_khongdk = 'DIEMLIET' then 1 end) diem_liet,
                   count(distinct sv) so_sv_dangky,
                   count(distinct case when ma_khongdk is not null then sv end) so_sv_bi_cam_thi,
                   max(tot.so_luot) tong_luot_dangky, max(tot.so_luot_khongdu) tong_luot_khongdu_dk,
                   round(100 * max(tot.so_luot_khongdu) / nullif(max(tot.so_luot), 0), 2) tong_pt_khongdu_dk,
                   max(tot.so_sv) tong_sv_dangky, max(tot.so_sv_cam) tong_sv_bi_cam_thi
            from kq cross join tot left join core_org_unit o on o.id = kq.khoa_id
            group by o.name
            order by pt_khongdu_dk desc, so_luot_dangky desc;
        ELSIF ParamKhoi = 'DOTTHI_TIENDO' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), dst as (
              select t.id dot_id, t.tendotthi, t.lanthi, t.ngaybatdau, t.idhedaotao, d.id dst_id, d.ngaythi
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
                and exists (select 1 from thi_danhsachsinhvien s0 where s0.iddanhsachthi = d.id)
            ), sv as (
              select s.iddanhsachthi, count(*) luot, count(s.diembandau) codiem
              from thi_danhsachsinhvien s where s.iddanhsachthi in (select dst_id from dst) group by s.iddanhsachthi
            ), xn as (
              select dulieuxacnhan dst_id, hanhdong_id from (
                select x.dulieuxacnhan, x.hanhdong_id,
                       row_number() over (partition by x.dulieuxacnhan order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from diem_xacnhan x
                where x.loaixacnhan_id = (select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                                          and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN'))
                  and x.dulieuxacnhan in (select dst_id from dst)
              ) where rn = 1
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ dst.tendotthi ten_dotthi,
                   case when dst.lanthi >= 1 then 'Thi lại' else 'Thi lần 1' end loai_dot,
                   (select h.tenhedaotao from daotao_hedaotao h where h.id = dst.idhedaotao) he_dao_tao,
                   to_char(min(trunc(dst.ngaythi)), 'dd/mm/yyyy') tu_ngay,
                   to_char(max(trunc(dst.ngaythi)), 'dd/mm/yyyy') den_ngay,
                   count(*) so_phongthi,
                   sum(sv.luot) so_luot_duthi,
                   count(case when trunc(dst.ngaythi) < trunc(sysdate) then 1 end) so_phong_dathi,
                   sum(case when trunc(dst.ngaythi) < trunc(sysdate) then sv.luot end) so_luot_dathi,
                   sum(sv.codiem) so_luot_codiem,
                   round(100 * sum(sv.codiem) / nullif(sum(case when trunc(dst.ngaythi) < trunc(sysdate) then sv.luot end), 0), 1) pt_codiem_tren_dathi,
                   count(case when h.heso1 = 1 then 1 end) so_phong_xacnhan_xong,
                   round(100 * count(case when h.heso1 = 1 then 1 end) / nullif(count(case when trunc(dst.ngaythi) < trunc(sysdate) then 1 end), 0), 1) pt_phong_xacnhan,
                   case when max(trunc(dst.ngaythi)) < trunc(sysdate) then 'Đã thi xong'
                        when min(trunc(dst.ngaythi)) > trunc(sysdate) then 'Sắp thi'
                        else 'Đang thi' end trang_thai
            from dst
            join sv on sv.iddanhsachthi = dst.dst_id
            left join xn on xn.dst_id = dst.dst_id
            left join chung_dulieudanhmuc h on h.id = xn.hanhdong_id
            group by dst.dot_id, dst.tendotthi, dst.lanthi, dst.idhedaotao, dst.ngaybatdau
            order by min(trunc(dst.ngaythi)), dst.tendotthi;
        ELSIF ParamKhoi = 'DST_CHUA_XACNHAN' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), dst as (
              select d.id dst_id, d.madanhsachthi, trunc(d.ngaythi) ngay, d.idmonthi, hp.thuocbomon_id khoa_id, t.tendotthi
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and d.ngaythi < trunc(sysdate)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), xn as (
              select dulieuxacnhan dst_id, hanhdong_id from (
                select x.dulieuxacnhan, x.hanhdong_id,
                       row_number() over (partition by x.dulieuxacnhan order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from diem_xacnhan x
                where x.loaixacnhan_id = (select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                                          and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN'))
                  and x.dulieuxacnhan in (select dst_id from dst)
              ) where rn = 1
            ), kq as (
              select dst.*, h.ma xn_ma, h.heso1,
                     (select count(*) from thi_danhsachsinhvien s where s.iddanhsachthi = dst.dst_id) so_sv,
                     (select count(s.diembandau) from thi_danhsachsinhvien s where s.iddanhsachthi = dst.dst_id) so_codiem,
                     (select count(*) from thi_danhsachsinhvien s
                       where s.iddanhsachthi = dst.dst_id and s.diembandau is null
                         and (select max(dm.ma) keep (dense_rank last order by v.ngaytao_yyyymmddhh24missff3)
                                from qlthi_xacnhansauthi v join chung_dulieudanhmuc dm on dm.id = v.tinhtrang_id
                               where v.sanpham_id = s.idsinhvien || s.iddanhsachthi) in ('V', 'VP', 'DC')) so_vang_khongdiem
              from dst left join xn on xn.dst_id = dst.dst_id left join chung_dulieudanhmuc h on h.id = xn.hanhdong_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
              select to_char(kq.ngay, 'dd/mm/yyyy') ngay_thi,
                     trunc(sysdate) - kq.ngay so_ngay_tu_khi_thi,
                     hp.ma ma_hocphan, hp.ten ten_hocphan, o.name khoa_quanly_hp,
                     kq.madanhsachthi ma_dst, kq.tendotthi ten_dotthi,
                     kq.so_sv, kq.so_codiem, kq.so_vang_khongdiem,
                     case when kq.xn_ma = 'MOKHOA_NHAPDIEM_THI' then 'Đã mở khóa, chưa xác nhận lại'
                          when kq.so_codiem = 0 then 'Chưa nhập điểm'
                          when kq.so_codiem + kq.so_vang_khongdiem >= kq.so_sv then 'Đủ điểm, chưa bấm xác nhận'
                          else 'Đang nhập điểm' end tinh_trang
              from kq
              join daotao_hocphan hp on hp.id = kq.idmonthi
              left join core_org_unit o on o.id = kq.khoa_id
              where nvl(kq.heso1, 0) <> 1 and kq.so_sv > 0
              order by kq.ngay, hp.ma, kq.madanhsachthi
            ) where rownum <= 50;
        ELSIF ParamKhoi = 'HP_DIEMTHAP' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), x as (
              select d.idmonthi, hp.thuocbomon_id khoa_id, d.id dst_id, s.diembandau
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and s.lanthi = 1 and s.diembandau is not null
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
              select hp.ma ma_hocphan, hp.ten ten_hocphan, o.name khoa_quanly_hp,
                     count(distinct x.dst_id) so_phongthi,
                     count(*) so_luot_codiem,
                     round(avg(x.diembandau), 2) diem_tb_thi,
                     count(case when x.diembandau < 4 then 1 end) so_luot_duoi_4,
                     round(100 * count(case when x.diembandau < 4 then 1 end) / count(*), 1) pt_duoi_4,
                     round(100 * count(case when x.diembandau >= 8 then 1 end) / count(*), 1) pt_tu_8
              from x join daotao_hocphan hp on hp.id = x.idmonthi left join core_org_unit o on o.id = x.khoa_id
              group by hp.ma, hp.ten, o.name
              having count(*) >= 50
              order by pt_duoi_4 desc, so_luot_codiem desc
            ) where rownum <= 15;
        ELSIF ParamKhoi = 'KHOA_KETQUA' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), hkt as (   -- ky so sanh: HK chinh (1,2) lien truoc; HK3 (he) so voi HK3 nam truoc; ky phai co >= 50 danh sach thi
              select max(g2.namhoc * 10 + g2.hocky) ma
              from daotao_thoigiandaotao g2, hk
              where g2.dothoc is null and g2.thang is null and g2.namhoc * 10 + g2.hocky < hk.ma
                and ((mod(hk.ma, 10) = 3 and g2.hocky = 3) or (mod(hk.ma, 10) <> 3 and g2.hocky in (1, 2)))
                and (select count(*) from thi_dotthi t join daotao_thoigiandaotao g3 on g3.id = t.iddot join thi_danhsachthi d on d.iddotthi = t.id
                     where g3.namhoc = g2.namhoc and g3.hocky = g2.hocky) >= 50
            ), x as (
              select case when g.namhoc * 10 + g.hocky = (select ma from hk) then 'HT' else 'KT' end ky,
                     hp.thuocbomon_id khoa_id, d.idmonthi, s.diembandau
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              where g.namhoc * 10 + g.hocky in (select ma from hk union all select ma from hkt)
                and s.lanthi = 1 and s.diembandau is not null
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ o.id khoa_id, nvl(o.name, '(Chưa gán khoa)') khoa_quanly_hp,
                   count(distinct case when ky = 'HT' then idmonthi end) so_hocphan,
                   count(case when ky = 'HT' then 1 end) so_luot_codiem,
                   round(avg(case when ky = 'HT' then diembandau end), 2) diem_tb_thi,
                   round(100 * count(case when ky = 'HT' and diembandau < 4 then 1 end) / nullif(count(case when ky = 'HT' then 1 end), 0), 1) pt_duoi_4,
                   round(100 * count(case when ky = 'HT' and diembandau >= 8 then 1 end) / nullif(count(case when ky = 'HT' then 1 end), 0), 1) pt_tu_8,
                   round(avg(case when ky = 'KT' then diembandau end), 2) diem_tb_thi_ky_truoc,
                   round(100 * count(case when ky = 'KT' and diembandau < 4 then 1 end) / nullif(count(case when ky = 'KT' then 1 end), 0), 1) pt_duoi_4_ky_truoc
            from x left join core_org_unit o on o.id = x.khoa_id
            group by o.id, o.name
            having count(case when ky = 'HT' then 1 end) > 0
            order by pt_duoi_4 desc;
        ELSIF ParamKhoi = 'KIEMSOAT_LICHTHI' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), d as (
              select d.id dst, d.idphongthi phong, trunc(d.ngaythi) ngay, d.idmonthi, hp.thuocbomon_id khoa_id,
                     c.giobatdau * 60 + nvl(c.phutbatdau, 0) bd, c.gioketthuc * 60 + nvl(c.phutketthuc, 0) kt,
                     (select count(*) from thi_danhsachsinhvien s where s.iddanhsachthi = d.id) nsv
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              left join thi_cathi c on c.id = d.idcathi
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and (v_he is null or t.idhedaotao = v_he)
            ), df as (
              select * from d where (v_donvi is null or d.khoa_id = v_donvi)
            ), sv as (
              select s.idsinhvien, s.iddanhsachthi dst, d.ngay, d.bd, d.kt
              from thi_danhsachsinhvien s join d on d.dst = s.iddanhsachthi
            ), trung as ( 
              select a.ngay, a.idsinhvien
              from sv a join sv b on b.idsinhvien = a.idsinhvien and b.ngay = a.ngay and b.dst > a.dst and a.bd < b.kt and b.bd < a.kt
              where (v_donvi is null or exists (select 1 from df where df.dst in (a.dst, b.dst)))
            ), phong as (
              select a.dst, a.ngay, a.nsv, sum(b.nsv) tong_sv, count(*) so_dst, max(p.succhuathi) succhua
              from df a
              join d b on b.phong = a.phong and b.ngay = a.ngay and a.bd < b.kt and b.bd < a.kt
              left join tkb_phonghoc p on p.id = a.phong
              where a.nsv > 0
              group by a.dst, a.ngay, a.nsv
            ), cb as (
              select sanpham_id, tinhtrang_id from (
                select c.sanpham_id, c.tinhtrang_id, row_number() over (partition by c.sanpham_id order by c.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_congbolichthi c where c.sanpham_id in (select dst from df)
              ) where rn = 1
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ u.*, (select count(*) from df where df.nsv > 0 and df.ngay >= trunc(sysdate)) so_phong_sap_thi_tong
            from (
              select 1 stt, 'Sinh viên bị trùng giờ thi (cặp lịch)' chi_tieu,
                     count(case when ngay >= trunc(sysdate) then 1 end) sap_thi, count(case when ngay < trunc(sysdate) then 1 end) da_thi,
                     count(distinct case when ngay >= trunc(sysdate) then idsinhvien end) so_sv_sap_thi from trung
              union all
              select 2, 'Phòng thi vượt sức chứa thi của phòng',
                     count(case when ngay >= trunc(sysdate) and tong_sv > succhua and succhua > 0 then 1 end),
                     count(case when ngay < trunc(sysdate) and tong_sv > succhua and succhua > 0 then 1 end),
                     sum(case when ngay >= trunc(sysdate) and tong_sv > succhua and succhua > 0 then tong_sv - succhua end) from phong
              union all
              select 3, 'Phòng thi ghép chung phòng vật lý cùng giờ',
                     count(case when ngay >= trunc(sysdate) and so_dst > 1 then 1 end), count(case when ngay < trunc(sysdate) and so_dst > 1 then 1 end), null from phong
              union all
              select 4, 'Phòng thi trong 7 ngày tới chưa công bố lịch cho SV',
                     count(case when df.ngay between trunc(sysdate) and trunc(sysdate) + 7 and nvl(dm.ma, '-') <> 'CONGBOLICHTHICHITIET' then 1 end), null,
                     sum(case when df.ngay between trunc(sysdate) and trunc(sysdate) + 7 and nvl(dm.ma, '-') <> 'CONGBOLICHTHICHITIET' then df.nsv end)
              from df left join cb on cb.sanpham_id = df.dst left join chung_dulieudanhmuc dm on dm.id = cb.tinhtrang_id
              where df.nsv > 0
              union all
              select 5, 'Phòng thi chưa có SV (DST rỗng)', count(case when ngay >= trunc(sysdate) then 1 end), count(case when ngay < trunc(sysdate) then 1 end), null from df where nsv = 0
              union all
              select 6, 'Phòng thi chưa gán phòng hoặc ca thi', count(case when ngay >= trunc(sysdate) then 1 end), count(case when ngay < trunc(sysdate) then 1 end), null
              from df where nsv > 0 and (phong is null or bd is null)
            ) u
            where exists (select 1 from df where df.nsv > 0)   -- ky / pham vi khong co phong thi -> rong (hien thong bao)
            order by u.stt;
        ELSIF ParamKhoi = 'KPI_CHATLUONG' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), hkt as (   -- ky so sanh: HK chinh (1,2) lien truoc; HK3 (he) so voi HK3 nam truoc; ky phai co >= 50 danh sach thi
              select max(g2.namhoc * 10 + g2.hocky) ma
              from daotao_thoigiandaotao g2, hk
              where g2.dothoc is null and g2.thang is null and g2.namhoc * 10 + g2.hocky < hk.ma
                and ((mod(hk.ma, 10) = 3 and g2.hocky = 3) or (mod(hk.ma, 10) <> 3 and g2.hocky in (1, 2)))
                and (select count(*) from thi_dotthi t join daotao_thoigiandaotao g3 on g3.id = t.iddot join thi_danhsachthi d on d.iddotthi = t.id
                     where g3.namhoc = g2.namhoc and g3.hocky = g2.hocky) >= 50
            ), xong as (   -- ky da thi xong: khong con phong thi tu hom nay va da co hoc ky sau bat dau thi
              select case when not exists (select 1 from thi_dotthi t join daotao_thoigiandaotao g on g.id = t.iddot
                                           join thi_danhsachthi d on d.iddotthi = t.id
                                           where g.namhoc * 10 + g.hocky = hk.ma and d.ngaythi >= trunc(sysdate))
                           and hk.ma < (select ma from hkmd) then 1 else 0 end ky_da_xong
              from hk
            ), x as (
              select case when g.namhoc * 10 + g.hocky = (select ma from hk) then 'HT' else 'KT' end ky,
                     d.id dst_id, trunc(d.ngaythi) ngay, hp.thuocbomon_id khoa_hp, ct.daotao_khoaquanly_id khoa_sv,
                     s.idsinhvien, s.lanthi, s.diembandau
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              left join daotao_tochucchuongtrinh ct on ct.id = s.idtochucchuongtrinh
              where g.namhoc * 10 + g.hocky in (select ma from hk union all select ma from hkt)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi or ct.daotao_khoaquanly_id = v_donvi)
            ), xnd as (
              select z.dulieuxacnhan dst_id from (
                select v.dulieuxacnhan, v.hanhdong_id,
                       row_number() over (partition by v.dulieuxacnhan order by v.ngaytao_yyyymmddhh24missff3 desc) rn
                from diem_xacnhan v
                where v.loaixacnhan_id = (select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                                          and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN'))
                  and v.dulieuxacnhan in (select dst_id from x where ngay < trunc(sysdate))
              ) z join chung_dulieudanhmuc h on h.id = z.hanhdong_id
              where z.rn = 1 and h.heso1 = 1
            ), st as (
              select sanpham_id, tinhtrang_id from (
                select v.sanpham_id, v.tinhtrang_id,
                       row_number() over (partition by v.sanpham_id order by v.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_xacnhansauthi v
                where substr(v.sanpham_id, 33, 32) in (select dst_id from xnd)
              ) where rn = 1
            ), kq as (
              select x.*,
                     case when v_donvi is null or x.khoa_hp = v_donvi then 1 else 0 end f_hp,
                     case when v_donvi is null or x.khoa_sv = v_donvi then 1 else 0 end f_sv,
                     case when xnd.dst_id is not null then 1 else 0 end chot, dm.ma tt
              from x
              left join xnd on xnd.dst_id = x.dst_id
              left join st on st.sanpham_id = x.idsinhvien || x.dst_id
              left join chung_dulieudanhmuc dm on dm.id = st.tinhtrang_id
            ), pkd as (
              select p.id, p.idsinhvien, case when g.namhoc * 10 + g.hocky = (select ma from hk) then 'HT' else 'KT' end ky
              from thi_danhsachsinhvien_phuckhao p
              join thi_danhsachthi d on d.id = p.iddanhsachthi
              join thi_dotthi t on t.id = d.iddotthi
              join daotao_thoigiandaotao g on g.id = t.iddot
              join daotao_hocphan hp on hp.id = d.idmonthi
              where g.namhoc * 10 + g.hocky in (select ma from hk union all select ma from hkt)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), pks as (   -- trang thai don = lan duyet gan nhat (THI_PHUCKHAO_XACNHAN)
              select sanpham_id, tinhtrang_id from (
                select x.sanpham_id, x.tinhtrang_id, row_number() over (partition by x.sanpham_id order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from thi_phuckhao_xacnhan x where x.sanpham_id in (select id from pkd)
              ) where rn = 1
            ), pk as (
              select count(case when pkd.ky = 'HT' then 1 end) so_don,
                     count(distinct case when pkd.ky = 'HT' then pkd.idsinhvien end) so_sv_don,
                     count(case when pkd.ky = 'HT' and dm.ma = 'DUYET' then 1 end) so_don_duyet,
                     count(case when pkd.ky = 'HT' and dm.ma = 'KHONGDUYET_HUYTAICHINH' then 1 end) so_don_huy_chuanopphi,
                     count(case when pkd.ky = 'KT' then 1 end) so_don_kt,
                     count(case when pkd.ky = 'KT' and dm.ma = 'DUYET' then 1 end) so_don_duyet_kt
              from pkd left join pks on pks.sanpham_id = pkd.id left join chung_dulieudanhmuc dm on dm.id = pks.tinhtrang_id
            ), a as (
              select count(case when ky = 'HT' and f_hp = 1 and lanthi = 1 and diembandau is not null then 1 end) so_luot_lan1_codiem,
                     round(avg(case when ky = 'HT' and f_hp = 1 and lanthi = 1 then diembandau end), 2) diem_tb_lan1,
                     round(100 * count(case when ky = 'HT' and f_hp = 1 and lanthi = 1 and diembandau < 4 then 1 end)
                           / nullif(count(case when ky = 'HT' and f_hp = 1 and lanthi = 1 and diembandau is not null then 1 end), 0), 1) pt_duoi_4,
                     round(100 * count(case when ky = 'HT' and f_hp = 1 and lanthi = 1 and diembandau >= 8 then 1 end)
                           / nullif(count(case when ky = 'HT' and f_hp = 1 and lanthi = 1 and diembandau is not null then 1 end), 0), 1) pt_tu_8,
                     count(case when ky = 'HT' and f_sv = 1 and chot = 1 then 1 end) so_luot_phong_dachot,
                     count(case when ky = 'HT' and f_sv = 1 and chot = 1 and tt in ('V', 'VP') then 1 end) so_luot_vang,
                     count(distinct case when ky = 'HT' and f_sv = 1 and chot = 1 and tt in ('V', 'VP') then idsinhvien end) so_sv_vang,
                     count(case when ky = 'HT' and f_sv = 1 and chot = 1 and tt in ('DC', 'CC', 'KT') then 1 end) so_luot_vipham,
                     round(100 * count(case when ky = 'HT' and f_sv = 1 and chot = 1 and tt in ('V', 'VP') then 1 end)
                           / nullif(count(case when ky = 'HT' and f_sv = 1 and chot = 1 then 1 end), 0), 2) pt_vang,
                     round(avg(case when ky = 'KT' and f_hp = 1 and lanthi = 1 then diembandau end), 2) diem_tb_lan1_kt,
                     round(100 * count(case when ky = 'KT' and f_hp = 1 and lanthi = 1 and diembandau < 4 then 1 end)
                           / nullif(count(case when ky = 'KT' and f_hp = 1 and lanthi = 1 and diembandau is not null then 1 end), 0), 1) pt_duoi_4_kt,
                     round(100 * count(case when ky = 'KT' and f_hp = 1 and lanthi = 1 and diembandau >= 8 then 1 end)
                           / nullif(count(case when ky = 'KT' and f_hp = 1 and lanthi = 1 and diembandau is not null then 1 end), 0), 1) pt_tu_8_kt,
                     round(100 * count(case when ky = 'KT' and f_sv = 1 and chot = 1 and tt in ('V', 'VP') then 1 end)
                           / nullif(count(case when ky = 'KT' and f_sv = 1 and chot = 1 then 1 end), 0), 2) pt_vang_kt
              from kq
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ hk.ten hoc_ky,
                   (select trunc(hkt.ma / 10) || '_' || (trunc(hkt.ma / 10) + 1) || '_' || mod(hkt.ma, 10) from hkt where hkt.ma is not null) hoc_ky_truoc,
                   xong.ky_da_xong,
                   a.*,
                   pk.so_don so_don_phuckhao, pk.so_sv_don so_sv_phuckhao,
                   pk.so_don_duyet so_don_pk_duyet, pk.so_don_huy_chuanopphi so_don_pk_huy_chuanopphi,
                   -- so don phu thuoc tien do (dot sau chua thi / chua het han phuc khao): chi so voi ky truoc khi ky dang xem da thi xong
                   case when xong.ky_da_xong = 1 then nullif(pk.so_don_duyet_kt, 0) end so_don_pk_duyet_kt,
                   nullif(pk.so_don_kt, 0) so_don_phuckhao_caky_truoc,
                   nullif(pk.so_don_duyet_kt, 0) so_don_pk_duyet_caky_truoc
            from hk cross join a cross join pk cross join xong
            where exists (select 1 from x where x.ky = 'HT');
        ELSIF ParamKhoi = 'KPI_HOCKY' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), hkt as (   -- ky so sanh: HK chinh (1,2) lien truoc; HK3 (he) so voi HK3 nam truoc; ky phai co >= 50 danh sach thi
              select max(g2.namhoc * 10 + g2.hocky) ma
              from daotao_thoigiandaotao g2, hk
              where g2.dothoc is null and g2.thang is null and g2.namhoc * 10 + g2.hocky < hk.ma
                and ((mod(hk.ma, 10) = 3 and g2.hocky = 3) or (mod(hk.ma, 10) <> 3 and g2.hocky in (1, 2)))
                and (select count(*) from thi_dotthi t join daotao_thoigiandaotao g3 on g3.id = t.iddot join thi_danhsachthi d on d.iddotthi = t.id
                     where g3.namhoc = g2.namhoc and g3.hocky = g2.hocky) >= 50
            ), xong as (   -- ky da thi xong: khong con phong thi tu hom nay va da co hoc ky sau bat dau thi
              select case when not exists (select 1 from thi_dotthi t join daotao_thoigiandaotao g on g.id = t.iddot
                                           join thi_danhsachthi d on d.iddotthi = t.id
                                           where g.namhoc * 10 + g.hocky = hk.ma and d.ngaythi >= trunc(sysdate))
                           and hk.ma < (select ma from hkmd) then 1 else 0 end ky_da_xong
              from hk
            ), x as (
              select case when g.namhoc * 10 + g.hocky = (select ma from hk) then 'HT' else 'KT' end ky,
                     t.id dot_id, d.id dst_id, d.idmonthi, trunc(d.ngaythi) ngay, s.idsinhvien, s.lanthi, s.diembandau
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              where g.namhoc * 10 + g.hocky in (select ma from hk union all select ma from hkt)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), dsx as (
              select dst_id, max(ngay) ngay from x where ky = 'HT' and ngay < trunc(sysdate) group by dst_id
            ), xn as (
              select z.dulieuxacnhan dst_id from (
                select v.dulieuxacnhan, v.hanhdong_id,
                       row_number() over (partition by v.dulieuxacnhan order by v.ngaytao_yyyymmddhh24missff3 desc) rn
                from diem_xacnhan v
                where v.loaixacnhan_id = (select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                                          and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN'))
                  and v.dulieuxacnhan in (select dst_id from dsx)
              ) z join chung_dulieudanhmuc h on h.id = z.hanhdong_id
              where z.rn = 1 and h.heso1 = 1
            ), ph as (
              select count(*) so_phong_dathi, count(xn.dst_id) so_phong_xacnhan,
                     count(case when dsx.ngay < trunc(sysdate) - 14 then 1 end) so_phong_tren_14_ngay,
                     count(case when xn.dst_id is not null and dsx.ngay < trunc(sysdate) - 14 then 1 end) so_phong_xn_tren_14_ngay,
                     count(case when xn.dst_id is null and dsx.ngay < trunc(sysdate) - 14 then 1 end) so_phong_chua_xn_qua_14_ngay
              from dsx left join xn on xn.dst_id = dsx.dst_id
            ), a as (
              select count(distinct case when ky = 'HT' then dot_id end) so_dotthi,
                     count(distinct case when ky = 'HT' then idmonthi end) so_hocphan_thi,
                     count(distinct case when ky = 'HT' then dst_id end) so_phongthi,
                     count(distinct case when ky = 'HT' then ngay end) so_ngaythi,
                     count(case when ky = 'HT' then 1 end) so_luot_duthi,
                     count(distinct case when ky = 'HT' then idsinhvien end) so_sv_duthi,
                     count(case when ky = 'HT' and lanthi >= 2 then 1 end) so_luot_thilai,
                     count(case when ky = 'HT' and ngay < trunc(sysdate) then 1 end) so_luot_dathi,
                     count(case when ky = 'HT' and ngay < trunc(sysdate) and diembandau is not null then 1 end) so_luot_codiem,
                     count(distinct case when ky = 'KT' then idmonthi end) so_hocphan_thi_kt,
                     count(distinct case when ky = 'KT' then dst_id end) so_phongthi_kt,
                     count(case when ky = 'KT' then 1 end) so_luot_duthi_kt,
                     count(distinct case when ky = 'KT' then idsinhvien end) so_sv_duthi_kt,
                     count(case when ky = 'KT' and lanthi >= 2 then 1 end) so_luot_thilai_kt
              from x
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ hk.ten hoc_ky,
                   (select trunc(hkt.ma / 10) || '_' || (trunc(hkt.ma / 10) + 1) || '_' || mod(hkt.ma, 10) from hkt where hkt.ma is not null) hoc_ky_truoc,
                   xong.ky_da_xong,
                   a.so_dotthi, a.so_hocphan_thi, a.so_phongthi, a.so_ngaythi, a.so_luot_duthi, a.so_sv_duthi, a.so_luot_thilai,
                   a.so_luot_dathi, a.so_luot_codiem,
                   round(100 * a.so_luot_codiem / nullif(a.so_luot_dathi, 0), 1) pt_luot_codiem,
                   ph.so_phong_dathi, ph.so_phong_xacnhan,
                   round(100 * ph.so_phong_xacnhan / nullif(ph.so_phong_dathi, 0), 1) pt_phong_xacnhan,
                   ph.so_phong_dathi - ph.so_phong_xacnhan so_phong_chua_xacnhan,
                   ph.so_phong_tren_14_ngay, ph.so_phong_xn_tren_14_ngay,
                   round(100 * ph.so_phong_xn_tren_14_ngay / nullif(ph.so_phong_tren_14_ngay, 0), 1) pt_xn_phong_tren_14_ngay,
                   ph.so_phong_chua_xn_qua_14_ngay,
                   -- so luot / phong / thi lai phu thuoc tien do: chi so voi ky truoc khi ky dang xem da thi xong
                   case when xong.ky_da_xong = 1 then nullif(a.so_hocphan_thi_kt, 0) end so_hocphan_thi_kt,
                   case when xong.ky_da_xong = 1 then nullif(a.so_phongthi_kt, 0) end so_phongthi_kt,
                   case when xong.ky_da_xong = 1 then nullif(a.so_luot_duthi_kt, 0) end so_luot_duthi_kt,
                   case when xong.ky_da_xong = 1 then nullif(a.so_sv_duthi_kt, 0) end so_sv_duthi_kt,
                   case when xong.ky_da_xong = 1 then nullif(a.so_luot_thilai_kt, 0) end so_luot_thilai_kt,
                   nullif(a.so_phongthi_kt, 0) so_phongthi_caky_truoc,
                   nullif(a.so_luot_duthi_kt, 0) so_luot_duthi_caky_truoc,
                   nullif(a.so_luot_thilai_kt, 0) so_luot_thilai_caky_truoc
            from hk cross join a cross join ph cross join xong
            where a.so_phongthi > 0;
        ELSIF ParamKhoi = 'LICHTHI_NGAY' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), pr as (
              select case when (select ma from hk) = (select ma from hkmd) then 1 else 0 end hientai,
                     nvl(to_date(v_tungay, 'dd/mm/yyyy'), trunc(sysdate) - 7)  tu,
                     nvl(to_date(v_denngay, 'dd/mm/yyyy'), trunc(sysdate) + 21) den
              from dual
            ), dst as (
              select d.id dst_id, trunc(d.ngaythi) ngay, d.idcathi, d.idmonthi, d.idphongthi
              from thi_danhsachthi d
              join thi_dotthi t on t.id = d.iddotthi
              join daotao_thoigiandaotao g on g.id = t.iddot
              join daotao_hocphan hp on hp.id = d.idmonthi
              cross join pr
              where ((pr.hientai = 1 and d.ngaythi >= pr.tu and d.ngaythi < pr.den + 1)
                     or (pr.hientai = 0 and g.namhoc * 10 + g.hocky = (select ma from hk)))
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), sv as (
              select s.iddanhsachthi, count(*) luot, count(s.diembandau) codiem
              from thi_danhsachsinhvien s where s.iddanhsachthi in (select dst_id from dst) group by s.iddanhsachthi
            ), cb as (
              select sanpham_id, tinhtrang_id from (
                select c.sanpham_id, c.tinhtrang_id, row_number() over (partition by c.sanpham_id order by c.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_congbolichthi c where c.sanpham_id in (select dst_id from dst)
              ) where rn = 1
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(dst.ngay, 'dd/mm/yyyy') ngay_thi,
                   decode(to_char(dst.ngay, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN'), 'SUN','CN','MON','T2','TUE','T3','WED','T4','THU','T5','FRI','T6','SAT','T7') thu,
                   case when dst.ngay < trunc(sysdate) then 'Đã thi' when dst.ngay = trunc(sysdate) then 'Hôm nay' else 'Sắp thi' end trang_thai,
                   count(distinct dst.idcathi) so_ca,
                   count(*) so_phongthi,
                   count(distinct dst.idphongthi) so_phong_su_dung,
                   count(distinct dst.idmonthi) so_hocphan,
                   sum(sv.luot) so_luot_sv,
                   count(case when dm.ma = 'CONGBOLICHTHICHITIET' then 1 end) so_phong_da_congbo,
                   count(*) - count(case when dm.ma = 'CONGBOLICHTHICHITIET' then 1 end) so_phong_chua_congbo,
                   sum(sv.codiem) so_luot_codiem,
                   max(pr.hientai) hientai
            from dst
            join sv on sv.iddanhsachthi = dst.dst_id
            cross join pr
            left join cb on cb.sanpham_id = dst.dst_id
            left join chung_dulieudanhmuc dm on dm.id = cb.tinhtrang_id
            group by dst.ngay
            order by dst.ngay;
        ELSIF ParamKhoi = 'NHAPDIEM_KHOA' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), dst as (
              select d.id dst_id, trunc(d.ngaythi) ngay, hp.thuocbomon_id khoa_id
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and d.ngaythi < trunc(sysdate)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), sv as (
              select s.iddanhsachthi, count(*) luot, count(s.diembandau) codiem
              from thi_danhsachsinhvien s where s.iddanhsachthi in (select dst_id from dst) group by s.iddanhsachthi
            ), lx as (
              select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                 and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN')
            ), xn as (
              select x.dulieuxacnhan dst_id,
                     max(h.heso1) keep (dense_rank last order by x.ngaytao_yyyymmddhh24missff3) heso1,
                     min(case when h.heso1 = 1 then to_date(substr(x.ngaytao_yyyymmddhh24missff3, 1, 8), 'yyyymmdd') end) ngay_xn
              from diem_xacnhan x left join chung_dulieudanhmuc h on h.id = x.hanhdong_id
              where x.loaixacnhan_id = (select id from lx) and x.dulieuxacnhan in (select dst_id from dst)
              group by x.dulieuxacnhan
            ), vg as (   -- SV chua co diem nhung da ghi vang / dinh chi (lan xac nhan sau thi gan nhat), chi xet phong chua xac nhan da co diem
              select s.iddanhsachthi, count(*) so_vang
              from thi_danhsachsinhvien s
              where s.iddanhsachthi in (select iddanhsachthi from sv where codiem > 0)
                and s.iddanhsachthi not in (select dst_id from xn where heso1 = 1)
                and s.diembandau is null
                and (select max(dm.ma) keep (dense_rank last order by v.ngaytao_yyyymmddhh24missff3)
                       from qlthi_xacnhansauthi v join chung_dulieudanhmuc dm on dm.id = v.tinhtrang_id
                      where v.sanpham_id = s.idsinhvien || s.iddanhsachthi) in ('V', 'VP', 'DC')
              group by s.iddanhsachthi
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ o.id khoa_id, nvl(o.name, '(Chưa gán khoa)') khoa,
                   count(*) so_phong_dathi,
                   count(case when h.heso1 = 1 then 1 end) so_phong_xacnhan,
                   round(100 * count(case when h.heso1 = 1 then 1 end) / count(*), 1) pt_phong_xacnhan,
                   count(case when nvl(h.heso1, 0) <> 1 then 1 end) so_phong_chua_xacnhan,
                   count(case when nvl(h.heso1, 0) <> 1 and sv.codiem = 0 then 1 end) so_phong_chua_co_diem,
                   count(case when nvl(h.heso1, 0) <> 1 and sv.codiem > 0 and sv.codiem + nvl(vg.so_vang, 0) < sv.luot then 1 end) so_phong_dang_nhap,
                   count(case when nvl(h.heso1, 0) <> 1 and sv.codiem > 0 and sv.codiem + nvl(vg.so_vang, 0) >= sv.luot then 1 end) so_phong_du_diem_chua_xn,
                   count(case when nvl(h.heso1, 0) <> 1 and dst.ngay < trunc(sysdate) - 14 then 1 end) so_phong_chua_xn_qua_14_ngay,
                   count(case when dst.ngay < trunc(sysdate) - 14 then 1 end) so_phong_thi_tren_14_ngay,
                   round(100 * count(case when dst.ngay < trunc(sysdate) - 14 and h.heso1 = 1 then 1 end)
                         / nullif(count(case when dst.ngay < trunc(sysdate) - 14 then 1 end), 0), 1) pt_xacnhan_phong_tren_14_ngay,
                   median(case when h.heso1 = 1 then h.ngay_xn - dst.ngay end) so_ngay_chot_trung_vi,
                   sum(sv.luot) so_luot_dathi,
                   sum(sv.codiem) so_luot_codiem,
                   round(100 * sum(sv.codiem) / nullif(sum(sv.luot), 0), 1) pt_luot_codiem
            from dst
            join sv on sv.iddanhsachthi = dst.dst_id
            left join xn h on h.dst_id = dst.dst_id
            left join vg on vg.iddanhsachthi = dst.dst_id
            left join core_org_unit o on o.id = dst.khoa_id
            group by o.id, o.name
            order by so_phong_chua_xn_qua_14_ngay desc, pt_xacnhan_phong_tren_14_ngay nulls last, pt_phong_xacnhan, so_phong_dathi desc;
        ELSIF ParamKhoi = 'PHODIEM' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), hkt as (   -- ky so sanh: HK chinh (1,2) lien truoc; HK3 (he) so voi HK3 nam truoc; ky phai co >= 50 danh sach thi
              select max(g2.namhoc * 10 + g2.hocky) ma
              from daotao_thoigiandaotao g2, hk
              where g2.dothoc is null and g2.thang is null and g2.namhoc * 10 + g2.hocky < hk.ma
                and ((mod(hk.ma, 10) = 3 and g2.hocky = 3) or (mod(hk.ma, 10) <> 3 and g2.hocky in (1, 2)))
                and (select count(*) from thi_dotthi t join daotao_thoigiandaotao g3 on g3.id = t.iddot join thi_danhsachthi d on d.iddotthi = t.id
                     where g3.namhoc = g2.namhoc and g3.hocky = g2.hocky) >= 50
            ), x as (
              select case when g.namhoc * 10 + g.hocky = (select ma from hk) then 'HT' else 'KT' end ky,
                     case when s.diembandau >= 10 then 9 else floor(s.diembandau) end bin
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              where g.namhoc * 10 + g.hocky in (select ma from hk union all select ma from hkt)
                and s.lanthi = 1 and s.diembandau is not null
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), b as (select level - 1 bin from dual connect by level <= 10)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when b.bin = 9 then '9 - 10' else b.bin || ' - <' || (b.bin + 1) end khoang_diem,
                   count(case when x.ky = 'HT' then 1 end) so_luot_ky_nay,
                   round(100 * count(case when x.ky = 'HT' then 1 end) / nullif(sum(count(case when x.ky = 'HT' then 1 end)) over (), 0), 1) pt_ky_nay,
                   count(case when x.ky = 'KT' then 1 end) so_luot_ky_truoc,
                   round(100 * count(case when x.ky = 'KT' then 1 end) / nullif(sum(count(case when x.ky = 'KT' then 1 end)) over (), 0), 1) pt_ky_truoc,
                   (select ten from (select g.namhoc || '_' || (g.namhoc + 1) || '_' || g.hocky ten from daotao_thoigiandaotao g, hk where g.namhoc * 10 + g.hocky = hk.ma and g.dothoc is null and g.thang is null) where rownum = 1) hoc_ky,
                   (select trunc(hkt.ma / 10) || '_' || (trunc(hkt.ma / 10) + 1) || '_' || mod(hkt.ma, 10) from hkt where hkt.ma is not null) hoc_ky_truoc
            from b left join x on x.bin = b.bin
            group by b.bin
            having (select count(*) from x where x.ky = 'HT') > 0
            order by b.bin;
        ELSIF ParamKhoi = 'PHUCKHAO' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), pk as (
              select p.id, p.idsinhvien, p.idmonthi, p.diembandau diem_goc
              from thi_danhsachsinhvien_phuckhao p
              join thi_danhsachthi d on d.id = p.iddanhsachthi
              join thi_dotthi t on t.id = d.iddotthi
              join daotao_thoigiandaotao g on g.id = t.iddot
              join daotao_hocphan hp on hp.id = d.idmonthi
              where g.namhoc * 10 + g.hocky = (select ma from hk)
                and (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi)
            ), st as (
              select sanpham_id, tinhtrang_id from (
                select x.sanpham_id, x.tinhtrang_id, row_number() over (partition by x.sanpham_id order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from thi_phuckhao_xacnhan x where x.sanpham_id in (select id from pk)
              ) where rn = 1
            ), kq as (
              select thi_danhsachthi_tuibai_id pk_id, diem from (
                select k.thi_danhsachthi_tuibai_id, k.diem, row_number() over (partition by k.thi_danhsachthi_tuibai_id order by k.ngaycapnhatcuoi desc nulls last, k.ngaytao desc) rn
                from thi_phuckhao_ketqua k where k.thi_danhsachthi_tuibai_id in (select id from pk)
              ) where rn = 1
            ), x as (
              select pk.*, dm.ma tt, kq.diem diem_pk from pk
              left join st on st.sanpham_id = pk.id
              left join chung_dulieudanhmuc dm on dm.id = st.tinhtrang_id
              left join kq on kq.pk_id = pk.id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
              select 1 buoc, 'Đơn phúc khảo đã đăng ký' ten_buoc, count(*) so_don, count(distinct idsinhvien) so_sv from x
              union all select 2, 'Được duyệt chấm phúc khảo', count(*), count(distinct idsinhvien) from x where tt = 'DUYET'
              union all select 3, 'Hủy do chưa nộp phí phúc khảo', count(*), count(distinct idsinhvien) from x where tt = 'KHONGDUYET_HUYTAICHINH'
              union all select 4, 'Không duyệt (lý do khác)', count(*), count(distinct idsinhvien) from x where tt = 'KHONGDUYET'
              union all select 5, 'Chờ nộp phí / đang xem xét', count(*), count(distinct idsinhvien) from x
                        where tt is null or tt in ('DANGXEMXET', 'KHOIPHUC_TINHPHI', 'KHONGDUYET_KHONGHUYTAICHINH')
              union all select 6, 'Đã có kết quả chấm phúc khảo', count(*), count(distinct idsinhvien) from x where tt = 'DUYET' and diem_pk is not null
              union all select 7, 'Điểm tăng sau phúc khảo', count(*), count(distinct idsinhvien) from x where tt = 'DUYET' and diem_pk > diem_goc
              union all select 8, 'Điểm giảm sau phúc khảo', count(*), count(distinct idsinhvien) from x where tt = 'DUYET' and diem_pk < diem_goc
              union all select 9, 'Giữ nguyên điểm', count(*), count(distinct idsinhvien) from x where tt = 'DUYET' and diem_pk = diem_goc
            ) where (select count(*) from pk) > 0
            order by 1;
        ELSIF ParamKhoi = 'THILAI_PHEU' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), hkd as (
              select g.id from daotao_thoigiandaotao g where g.namhoc * 10 + g.hocky = (select ma from hk)
            ), ctf as (
              select ct.id from daotao_tochucchuongtrinh ct join daotao_khoadaotao kdt on kdt.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi) and (v_he is null or kdt.daotao_hedaotao_id = v_he)
            ), dien as (
              select dnt.qlsv_nguoihoc_id sv, dnt.daotao_hocphan_id hp
              from diem_nguoihoc_tongketmon dnt
              join chung_dulieudanhmuc dg on dg.id = dnt.danhgia_id and dg.ma = 'THILAI'
              where dnt.daotao_thoigiandaotao_id in (select id from hkd) and dnt.lanthi = 1
                and (v_donvi is null and v_he is null or dnt.luu_daotao_chuongtrinh_id in (select id from ctf))
              union
              select q.qlsv_nguoihoc_id, q.daotao_hocphan_id
              from qlhltl_nguoihoc q
              join chung_dulieudanhmuc dg on dg.id = q.danhgia_id and dg.ma = 'THILAI'
              where q.daotao_thoigiandaotao_id in (select id from hkd)
                and (v_donvi is null and v_he is null or q.daotao_tochucchuongtrinh_id in (select id from ctf))
            ), dk as (
              select r.qlsv_nguoihoc_id sv, r.daotao_hocphan_id hp from dangky_thi_hocphan_ketqua r
              where r.daotao_thoigiandaotao_id in (select id from hkd)
                and (v_donvi is null and v_he is null or r.daotao_tochucchuongtrinh_id in (select id from ctf))
            ), tl as (
              select s.idsinhvien, s.idmonthi, s.lanthi, s.lanhoc, s.diembandau
              from thi_dotthi t join thi_danhsachthi d on d.iddotthi = t.id join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              where t.iddot in (select id from hkd) and s.lanthi >= 2
                and (v_donvi is null and v_he is null or s.idtochucchuongtrinh in (select id from ctf))
            ), tlkq as (
              select tl.*, (select /*+ no_unnest */ max(dg.ma) keep (dense_rank last order by dnt.ngaycapnhatcuoi)
                              from diem_nguoihoc_tongketmon dnt join chung_dulieudanhmuc dg on dg.id = dnt.danhgia_id
                             where dnt.qlsv_nguoihoc_id = tl.idsinhvien and dnt.daotao_hocphan_id = tl.idmonthi
                               and dnt.lanthi = tl.lanthi and dnt.lanhoc = tl.lanhoc) dg
              from tl
            ), st as (
              select 1 buoc, 'Thuộc diện thi lại' ten_buoc, count(*) so_luot, count(distinct sv) so_sv from dien
              union all select 2, 'Đã đăng ký thi lại', count(*), count(distinct sv) from dk
              union all select 3, 'Đã xếp lịch thi lại', count(*), count(distinct idsinhvien) from tlkq
              union all select 4, 'Đã có điểm thi lại', count(diembandau), count(distinct case when diembandau is not null then idsinhvien end) from tlkq
              union all select 5, 'Đạt sau thi lại', count(case when dg = 'DAT' then 1 end), count(distinct case when dg = 'DAT' then idsinhvien end) from tlkq
              union all select 6, 'Không đạt, phải học lại', count(case when dg = 'HOCLAI' then 1 end), count(distinct case when dg = 'HOCLAI' then idsinhvien end) from tlkq
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ st.buoc, st.ten_buoc, st.so_luot, st.so_sv,
                   round(100 * st.so_luot / nullif(max(case when st.buoc = 1 then st.so_luot end) over (), 0), 1) pt_tren_dien_thilai
            from st
            where (select count(*) from dien) + (select count(*) from dk) + (select count(*) from tlkq) > 0
              -- chi ky co du lieu thi theo DST (>= 50 DST); vd 2025_2026_1 thi lai tren he cu -> rong, khong ve pheu sai
              and (select count(*) from thi_dotthi t join daotao_thoigiandaotao g on g.id = t.iddot join thi_danhsachthi d on d.iddotthi = t.id
                   where g.namhoc * 10 + g.hocky = (select ma from hk)) >= 50
            order by st.buoc;
        ELSIF ParamKhoi = 'VANGTHI_KHOA' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), hk as (
              select ma, trunc(ma / 10) || '_' || (trunc(ma / 10) + 1) || '_' || mod(ma, 10) ten
              from (select coalesce((select g.namhoc * 10 + g.hocky from daotao_thoigiandaotao g where g.id = v_hocky),
                                    (select ma from hkmd)) ma from dual)
            ), dst as (
              select d.id from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              where g.namhoc * 10 + g.hocky = (select ma from hk) and d.ngaythi < trunc(sysdate)
                and (v_he is null or t.idhedaotao = v_he)
            ), dstxn as (
              select dulieuxacnhan dst_id from (
                select x.dulieuxacnhan, x.hanhdong_id,
                       row_number() over (partition by x.dulieuxacnhan order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from diem_xacnhan x
                where x.loaixacnhan_id = (select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                                          and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN'))
                  and x.dulieuxacnhan in (select id from dst)
              ) z join chung_dulieudanhmuc h on h.id = z.hanhdong_id
              where z.rn = 1 and h.heso1 = 1
            ), sv as (
              select s.idsinhvien, s.iddanhsachthi, s.lanthi, ct.daotao_khoaquanly_id khoa_id
              from thi_danhsachsinhvien s
              join dstxn on dstxn.dst_id = s.iddanhsachthi
              join daotao_tochucchuongtrinh ct on ct.id = s.idtochucchuongtrinh
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
            ), st as (
              select sanpham_id, tinhtrang_id from (
                select x.sanpham_id, x.tinhtrang_id, row_number() over (partition by x.sanpham_id order by x.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_xacnhansauthi x
                where substr(x.sanpham_id, 33, 32) in (select dst_id from dstxn)
              ) where rn = 1
            ), kq as (
              select sv.*, dm.ma tt from sv left join st on st.sanpham_id = sv.idsinhvien || sv.iddanhsachthi
              left join chung_dulieudanhmuc dm on dm.id = st.tinhtrang_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(o.name, '(Chưa gán khoa)') khoa_quanly_sv,
                   count(*) so_luot_dathi_dachot,
                   count(case when tt = 'V' then 1 end) vang_khong_phep,
                   count(case when tt = 'VP' then 1 end) vang_co_phep,
                   count(case when tt in ('V', 'VP') then 1 end) so_luot_vang,
                   count(case when tt = 'DC' then 1 end) dinh_chi_thi,
                   count(case when tt in ('CC', 'KT') then 1 end) canh_cao_khien_trach,
                   round(100 * count(case when tt in ('V', 'VP') then 1 end) / count(*), 2) pt_vang_thi,
                   count(distinct case when tt in ('V', 'VP') then idsinhvien end) so_sv_vang
            from kq left join core_org_unit o on o.id = kq.khoa_id
            group by o.name
            order by pt_vang_thi desc, so_luot_dathi_dachot desc;
        ELSIF ParamKhoi = 'XUHUONG_HK' THEN
            OPEN rs FOR
            with hkmd as (   -- hoc ky mac dinh: hoc ky lon nhat co dot thi da bat dau (hoc ky co >= 50 danh sach thi)
              select max(g0.namhoc * 10 + g0.hocky) ma
              from thi_dotthi t0 join daotao_thoigiandaotao g0 on g0.id = t0.iddot
              where t0.ngaybatdau <= sysdate
                and (select count(*) from thi_dotthi t2 join daotao_thoigiandaotao g2 on g2.id = t2.iddot
                     join thi_danhsachthi d2 on d2.iddotthi = t2.id where g2.namhoc = g0.namhoc and g2.hocky = g0.hocky) >= 50
            ), x as (
              select g.namhoc * 10 + g.hocky ma, d.id dst_id, s.idsinhvien, s.lanthi, s.diembandau, trunc(d.ngaythi) ngay,
                     case when v_donvi is null or hp.thuocbomon_id = v_donvi then 1 else 0 end f_hp,
                     case when v_donvi is null or ct.daotao_khoaquanly_id = v_donvi then 1 else 0 end f_sv
              from thi_dotthi t
              join daotao_thoigiandaotao g on g.id = t.iddot
              join thi_danhsachthi d on d.iddotthi = t.id
              join daotao_hocphan hp on hp.id = d.idmonthi
              join thi_danhsachsinhvien s on s.iddanhsachthi = d.id
              left join daotao_tochucchuongtrinh ct on ct.id = s.idtochucchuongtrinh
              where (v_he is null or t.idhedaotao = v_he)
                and (v_donvi is null or hp.thuocbomon_id = v_donvi or ct.daotao_khoaquanly_id = v_donvi)
            ), xnd as (
              select z.dulieuxacnhan dst_id from (
                select v.dulieuxacnhan, v.hanhdong_id,
                       row_number() over (partition by v.dulieuxacnhan order by v.ngaytao_yyyymmddhh24missff3 desc) rn
                from diem_xacnhan v
                where v.loaixacnhan_id = (select o.id from chung_dulieudanhmuc o where o.ma = 'XACNHAN_HOANTHANH_DIEMTHI'
                                          and o.chung_tendanhmuc_id = (select id from chung_tendanhmuc where madanhmuc = 'DIEM.LOAIXACNHAN'))
                  and v.dulieuxacnhan in (select dst_id from x)
              ) z join chung_dulieudanhmuc h on h.id = z.hanhdong_id
              where z.rn = 1 and h.heso1 = 1
            ), st as (
              select sanpham_id, tinhtrang_id from (
                select v.sanpham_id, v.tinhtrang_id, row_number() over (partition by v.sanpham_id order by v.ngaytao_yyyymmddhh24missff3 desc) rn
                from qlthi_xacnhansauthi v
                where substr(v.sanpham_id, 33, 32) in (select dst_id from xnd)
              ) where rn = 1
            ), pk as (
              select g.namhoc * 10 + g.hocky ma, count(*) so_don from thi_danhsachsinhvien_phuckhao p
              join thi_danhsachthi d on d.id = p.iddanhsachthi join thi_dotthi t on t.id = d.iddotthi
              join daotao_thoigiandaotao g on g.id = t.iddot
              join daotao_hocphan hp on hp.id = d.idmonthi
              where (v_he is null or t.idhedaotao = v_he) and (v_donvi is null or hp.thuocbomon_id = v_donvi)
              group by g.namhoc * 10 + g.hocky
            ), agg as (
              select x.ma,
                     count(distinct case when f_hp = 1 then x.dst_id end) so_phongthi,
                     count(case when f_hp = 1 then 1 end) so_luot_duthi,
                     count(distinct case when f_hp = 1 then x.idsinhvien end) so_sv,
                     count(case when f_hp = 1 and x.lanthi >= 2 then 1 end) so_luot_thilai,
                     count(case when f_hp = 1 and x.lanthi = 1 and x.diembandau is not null then 1 end) so_luot_lan1_codiem,
                     round(avg(case when f_hp = 1 and x.lanthi = 1 then x.diembandau end), 2) diem_tb_thi_lan1,
                     round(100 * count(case when f_hp = 1 and x.lanthi = 1 and x.diembandau < 4 then 1 end)
                           / nullif(count(case when f_hp = 1 and x.lanthi = 1 and x.diembandau is not null then 1 end), 0), 1) pt_duoi_4_lan1,
                     round(100 * count(case when f_hp = 1 and x.lanthi = 1 and x.diembandau >= 8 then 1 end)
                           / nullif(count(case when f_hp = 1 and x.lanthi = 1 and x.diembandau is not null then 1 end), 0), 1) pt_tu_8_lan1,
                     count(case when f_sv = 1 and xnd.dst_id is not null and dm.ma in ('V', 'VP') then 1 end) so_luot_vang,
                     count(case when f_sv = 1 and xnd.dst_id is not null then 1 end) so_luot_phong_dachot,
                     round(100 * count(case when f_sv = 1 and xnd.dst_id is not null and dm.ma in ('V', 'VP') then 1 end)
                           / nullif(count(case when f_sv = 1 and xnd.dst_id is not null then 1 end), 0), 2) pt_vang_phong_dachot
              from x
              left join xnd on xnd.dst_id = x.dst_id
              left join st on st.sanpham_id = x.idsinhvien || x.dst_id
              left join chung_dulieudanhmuc dm on dm.id = st.tinhtrang_id
              group by x.ma
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ trunc(agg.ma / 10) || '_' || (trunc(agg.ma / 10) + 1) || '_' || mod(agg.ma, 10) hoc_ky,
                   agg.so_phongthi, agg.so_luot_duthi, agg.so_sv, agg.so_luot_thilai, agg.so_luot_lan1_codiem,
                   agg.diem_tb_thi_lan1, agg.pt_duoi_4_lan1, agg.pt_tu_8_lan1,
                   agg.so_luot_vang, agg.so_luot_phong_dachot, agg.pt_vang_phong_dachot,
                   nvl(pk.so_don, 0) so_don_phuckhao,
                   -- so dot thi lai (dot co >= 50 luot) da to chuc trong ky — toan truong
                   (select count(*) from thi_dotthi t3 join daotao_thoigiandaotao g3 on g3.id = t3.iddot
                     where g3.namhoc * 10 + g3.hocky = agg.ma and t3.lanthi >= 1
                       and (select count(*) from thi_danhsachthi d3 join thi_danhsachsinhvien s3 on s3.iddanhsachthi = d3.id where d3.iddotthi = t3.id) >= 50) so_dot_thilai,
                   -- ky da thi xong: khong con phong thi tu hom nay va da co hoc ky sau bat dau thi
                   case when agg.ma < (select ma from hkmd)
                         and not exists (select 1 from thi_dotthi t4 join daotao_thoigiandaotao g4 on g4.id = t4.iddot join thi_danhsachthi d4 on d4.iddotthi = t4.id
                                         where g4.namhoc * 10 + g4.hocky = agg.ma and d4.ngaythi >= trunc(sysdate)) then 1 else 0 end ky_da_xong
            from agg
            left join pk on pk.ma = agg.ma
            where agg.so_luot_duthi > 0
              and agg.ma in (select g.namhoc * 10 + g.hocky from thi_dotthi t join daotao_thoigiandaotao g on g.id = t.iddot
                             join thi_danhsachthi d on d.iddotthi = t.id group by g.namhoc * 10 + g.hocky having count(*) >= 50)
            order by agg.ma;
        ELSE
            ParamErr := 'Khong co khoi KHAOTHI.' || ParamKhoi;
            OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID FROM dual WHERE 1 = 0;
    END;

    PROCEDURE LayBoLoc(ParamLoai IN VARCHAR2, ParamThamSo IN VARCHAR2, ParamNguoiThucHien_Id IN VARCHAR2,
        ParamErr OUT VARCHAR2, rs OUT SYS_REFCURSOR)
    IS
        -- [SUA TAY sau gen_pkg.py — sinh lai thi chay research/khaothi/them_boloc.py]
        -- 'HOCKY': chi cac hoc ky co >= 50 danh sach thi (du lieu thi theo DST, tu HK2 2025-2026).
        -- MACDINH = hoc ky lon nhat co dot thi da bat dau (cung quy tac CTE hkmd trong cac khoi).
        vMa NUMBER;
    BEGIN
        ParamErr := NULL;
        IF ParamLoai = 'HOCKY' THEN
            SELECT MAX(g0.namhoc * 10 + g0.hocky) INTO vMa
            FROM thi_dotthi t0 JOIN daotao_thoigiandaotao g0 ON g0.id = t0.iddot
            WHERE t0.ngaybatdau <= SYSDATE
              AND (SELECT COUNT(*) FROM thi_dotthi t2 JOIN daotao_thoigiandaotao g2 ON g2.id = t2.iddot
                   JOIN thi_danhsachthi d2 ON d2.iddotthi = t2.id WHERE g2.namhoc = g0.namhoc AND g2.hocky = g0.hocky) >= 50;
            OPEN rs FOR
            SELECT t.id AS ID,
                   t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky
                     || CASE WHEN EXISTS (SELECT 1 FROM thi_dotthi d JOIN daotao_thoigiandaotao g ON g.id = d.iddot
                                          JOIN thi_danhsachthi s ON s.iddotthi = d.id
                                          WHERE g.namhoc = t.namhoc AND g.hocky = t.hocky AND s.ngaythi >= TRUNC(SYSDATE))
                             THEN ' (đang thi)' END AS TEN,
                   t.namhoc AS NAMHOC, t.hocky AS HOCKY,
                   CASE WHEN t.namhoc * 10 + t.hocky = vMa THEN 1 ELSE 0 END AS MACDINH
            FROM daotao_thoigiandaotao t
            WHERE t.hocky IS NOT NULL AND t.dothoc IS NULL AND t.thang IS NULL
              AND (SELECT COUNT(*) FROM thi_dotthi d JOIN daotao_thoigiandaotao g ON g.id = d.iddot
                   JOIN thi_danhsachthi s ON s.iddotthi = d.id WHERE g.namhoc = t.namhoc AND g.hocky = t.hocky) >= 50
            ORDER BY t.namhoc DESC, t.hocky DESC;
        ELSE
            ParamErr := 'Khong co bo loc KHAOTHI.' || ParamLoai;
            OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        ParamErr := SUBSTR(SQLERRM, 1, 3000);
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_KHAOTHI;
