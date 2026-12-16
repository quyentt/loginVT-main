create or replace package body AICREATE_DB_CTSV is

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
        v_nam       NUMBER;                                      -- hoc ky cua khoi chuyen can (bien bind cho result_cache)
        v_ky        NUMBER;
        v_den       VARCHAR2(8) := to_char(sysdate, 'yyyymmdd'); -- diem danh den hom nay
    BEGIN
        ParamErr := NULL;
        IF substr(ParamKhoi, 1, 3) = 'CC_' THEN
            BEGIN
                select t.namhoc, t.hocky into v_nam, v_ky from daotao_thoigiandaotao t
                where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai);
            EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
            END;
        END IF;
        IF ParamKhoi = 'CC_KPI' THEN
            OPEN rs FOR
            with hk as (
              select t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            -- b: tong hop diem danh theo (SV, nhom lop HP, CTDT) cua hoc ky — CUNG MOT CAU (tung ky tu) cho CC_KPI/LOPHP/SV/THEOKHOA
            -- result_cache: cac khoi tai cung luc chi tinh 1 lan (khoa = v_nam/v_ky/v_den); tu het han khi bang nguon thay doi
            b as (
              select /*+ result_cache parallel(4) */ c.qlsv_nguoihoc_id sv, nvl(l.idsttnhom, l.id) nhom, c.daotao_tochucchuongtrinh_id ct_id,
                     count(*) luot,
                     sum(case when nvl(kv.heso1, 0) = 0 then 1 else 0 end) luot_vang,
                     sum(case when kv.ma = 'P' then 1 else 0 end) luot_vang_cp,
                     sum(decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong)) tiet,
                     sum(case when nvl(kv.heso1, 0) = 0 then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang,
                     sum(case when kv.ma = 'P' then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang_cp
              from qlsv_nguoihoc_chuyencan c
              join tkb_lopmonhoc l on l.id = c.diem_danhsachhoc_id
              join daotao_thoigiandaotao t on t.id = l.iddot and t.namhoc = v_nam and t.hocky = v_ky
              join chung_dulieudanhmuc kv on kv.id = c.kieuchuyencan_id
              where nvl(c.khongcotrongtkb, 0) = 0
                and substr(c.ngayghinhan, 7, 4) || substr(c.ngayghinhan, 4, 2) || substr(c.ngayghinhan, 1, 2) <= v_den
                and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r join tkb_lopmonhoc l2 on l2.id = r.dangky_lophocphan_id
                                where r.qlsv_nguoihoc_id = c.qlsv_nguoihoc_id and nvl(l2.idsttnhom, l2.id) = nvl(l.idsttnhom, l.id))
              group by c.qlsv_nguoihoc_id, nvl(l.idsttnhom, l.id), c.daotao_tochucchuongtrinh_id),
            dh as (
              select /*+ materialize */ distinct st.core_person_id id
              from core_person_study st join chung_dulieudanhmuc tt on tt.id = st.study_status_id
              where st.is_current = 1 and st.is_active = 1 and tt.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')),
            p as (
              select b.sv, b.nhom lhp, sum(b.luot) luot, sum(b.luot_vang) luot_vang, sum(b.luot_vang_cp) luot_vang_cp,
                     sum(b.tiet) tiet, sum(b.tiet_vang) tiet_vang
              from b
              left join daotao_tochucchuongtrinh ct on ct.id = b.ct_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              group by b.sv, b.nhom)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ hk.namhoc || '_' || (hk.namhoc + 1) || '_' || hk.hocky hocky,
                   count(distinct lhp) so_nhom_lop_hp,
                   count(distinct sv) so_sv,
                   count(distinct case when dh.id is not null then sv end) so_sv_danghoc,
                   sum(luot) luot_diemdanh,
                   sum(luot) - sum(luot_vang) luot_comat,
                   sum(luot_vang) luot_vang,
                   sum(luot_vang) - sum(luot_vang_cp) luot_vang_kp,
                   sum(luot_vang_cp) luot_vang_cp,
                   round(100 * sum(luot_vang) / nullif(sum(luot), 0), 1) tyle_vang_luot,
                   round(100 * (sum(luot_vang) - sum(luot_vang_cp)) / nullif(sum(luot), 0), 1) tyle_vang_kp_luot,
                   round(sum(tiet)) tong_tiet, round(sum(tiet_vang)) tiet_vang,
                   round(100 * sum(tiet_vang) / nullif(sum(tiet), 0), 1) tyle_vang_tiet,
                   count(distinct case when tiet >= 6 and tiet_vang > 0.2 * tiet then sv end) sv_vang_tren20,
                   sum(case when tiet >= 6 and tiet_vang > 0.2 * tiet then 1 else 0 end) luot_lophp_vang_tren20,
                   count(distinct case when tiet >= 6 and tiet_vang > 0.2 * tiet and dh.id is not null then sv end) sv_vang_tren20_danghoc,
                   round(100 * count(distinct case when tiet >= 6 and tiet_vang > 0.2 * tiet and dh.id is not null then sv end)
                         / nullif(count(distinct case when dh.id is not null then sv end), 0), 1) pct_sv_vang_tren20
            from p cross join hk left join dh on dh.id = p.sv
            group by hk.namhoc, hk.hocky;
        ELSIF ParamKhoi = 'CC_LOPHP_CANHBAO' THEN
            OPEN rs FOR
            with hk as (
              select t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            lop as (
              select /*+ materialize */ l.id, nvl(l.idsttnhom, l.id) nhom, l.malop, l.tenhocphan
              from tkb_lopmonhoc l join daotao_thoigiandaotao t on t.id = l.iddot
              join hk on hk.namhoc = t.namhoc and hk.hocky = t.hocky),
            -- b: tong hop diem danh theo (SV, nhom lop HP, CTDT) cua hoc ky — CUNG MOT CAU (tung ky tu) cho CC_KPI/LOPHP/SV/THEOKHOA
            -- result_cache: cac khoi tai cung luc chi tinh 1 lan (khoa = v_nam/v_ky/v_den); tu het han khi bang nguon thay doi
            b as (
              select /*+ result_cache parallel(4) */ c.qlsv_nguoihoc_id sv, nvl(l.idsttnhom, l.id) nhom, c.daotao_tochucchuongtrinh_id ct_id,
                     count(*) luot,
                     sum(case when nvl(kv.heso1, 0) = 0 then 1 else 0 end) luot_vang,
                     sum(case when kv.ma = 'P' then 1 else 0 end) luot_vang_cp,
                     sum(decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong)) tiet,
                     sum(case when nvl(kv.heso1, 0) = 0 then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang,
                     sum(case when kv.ma = 'P' then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang_cp
              from qlsv_nguoihoc_chuyencan c
              join tkb_lopmonhoc l on l.id = c.diem_danhsachhoc_id
              join daotao_thoigiandaotao t on t.id = l.iddot and t.namhoc = v_nam and t.hocky = v_ky
              join chung_dulieudanhmuc kv on kv.id = c.kieuchuyencan_id
              where nvl(c.khongcotrongtkb, 0) = 0
                and substr(c.ngayghinhan, 7, 4) || substr(c.ngayghinhan, 4, 2) || substr(c.ngayghinhan, 1, 2) <= v_den
                and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r join tkb_lopmonhoc l2 on l2.id = r.dangky_lophocphan_id
                                where r.qlsv_nguoihoc_id = c.qlsv_nguoihoc_id and nvl(l2.idsttnhom, l2.id) = nvl(l.idsttnhom, l.id))
              group by c.qlsv_nguoihoc_id, nvl(l.idsttnhom, l.id), c.daotao_tochucchuongtrinh_id),
            p as (
              select b.nhom, b.sv, max(ct.daotao_khoaquanly_id) kql, sum(b.luot) luot, sum(b.luot_vang) luot_vang,
                     sum(b.tiet) tiet, sum(b.tiet_vang) tiet_vang
              from b
              left join daotao_tochucchuongtrinh ct on ct.id = b.ct_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              group by b.nhom, b.sv),
            n as (
              select p.nhom, count(*) so_sv, sum(p.luot) luot, sum(p.luot_vang) luot_vang,
                     round(100 * sum(p.tiet_vang) / nullif(sum(p.tiet), 0), 1) tyle_vang_tiet,
                     sum(case when p.tiet >= 6 and p.tiet_vang > 0.2 * p.tiet then 1 else 0 end) sv_vang_tren20,
                     stats_mode(p.kql) kql
              from p group by p.nhom having count(*) >= 10),
            r as (
              select * from (select n.* from n order by n.tyle_vang_tiet desc, n.sv_vang_tren20 desc, n.nhom)
              where rownum <= 20)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '_' || (namhoc + 1) || '_' || hocky from hk) hocky,
                   lb.ma_lop, lb.ten_hoc_phan, lb.so_lop_ghep, o.name donvi_sv, r.so_sv,
                   r.luot luot_diemdanh, r.luot_vang,
                   r.tyle_vang_tiet, r.sv_vang_tren20,
                   round(100 * r.sv_vang_tren20 / r.so_sv, 1) pct_sv_vang_tren20
            from r
            left join (select nhom, min(malop) ma_lop, min(tenhocphan) ten_hoc_phan, count(*) so_lop_ghep from lop group by nhom) lb on lb.nhom = r.nhom
            left join core_org_unit o on o.id = r.kql
            order by r.tyle_vang_tiet desc, r.sv_vang_tren20 desc, r.nhom;
        ELSIF ParamKhoi = 'CC_SV_VANGNHIEU' THEN
            OPEN rs FOR
            with hk as (
              select t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            -- b: tong hop diem danh theo (SV, nhom lop HP, CTDT) cua hoc ky — CUNG MOT CAU (tung ky tu) cho CC_KPI/LOPHP/SV/THEOKHOA
            -- result_cache: cac khoi tai cung luc chi tinh 1 lan (khoa = v_nam/v_ky/v_den); tu het han khi bang nguon thay doi
            b as (
              select /*+ result_cache parallel(4) */ c.qlsv_nguoihoc_id sv, nvl(l.idsttnhom, l.id) nhom, c.daotao_tochucchuongtrinh_id ct_id,
                     count(*) luot,
                     sum(case when nvl(kv.heso1, 0) = 0 then 1 else 0 end) luot_vang,
                     sum(case when kv.ma = 'P' then 1 else 0 end) luot_vang_cp,
                     sum(decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong)) tiet,
                     sum(case when nvl(kv.heso1, 0) = 0 then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang,
                     sum(case when kv.ma = 'P' then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang_cp
              from qlsv_nguoihoc_chuyencan c
              join tkb_lopmonhoc l on l.id = c.diem_danhsachhoc_id
              join daotao_thoigiandaotao t on t.id = l.iddot and t.namhoc = v_nam and t.hocky = v_ky
              join chung_dulieudanhmuc kv on kv.id = c.kieuchuyencan_id
              where nvl(c.khongcotrongtkb, 0) = 0
                and substr(c.ngayghinhan, 7, 4) || substr(c.ngayghinhan, 4, 2) || substr(c.ngayghinhan, 1, 2) <= v_den
                and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r join tkb_lopmonhoc l2 on l2.id = r.dangky_lophocphan_id
                                where r.qlsv_nguoihoc_id = c.qlsv_nguoihoc_id and nvl(l2.idsttnhom, l2.id) = nvl(l.idsttnhom, l.id))
              group by c.qlsv_nguoihoc_id, nvl(l.idsttnhom, l.id), c.daotao_tochucchuongtrinh_id),
            dh as (
              select /*+ materialize */ distinct st.core_person_id id
              from core_person_study st join chung_dulieudanhmuc tt on tt.id = st.study_status_id
              where st.is_current = 1 and st.is_active = 1 and tt.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')),
            p as (
              select b.sv, b.nhom lhp, max(b.ct_id) ct_id, sum(b.tiet_vang_cp) tiet_vang_cp, sum(b.tiet) tiet, sum(b.tiet_vang) tiet_vang
              from b group by b.sv, b.nhom),
            s as (
              select p.sv, max(p.ct_id) ct_id, count(*) so_lop,
                     sum(case when p.tiet >= 6 and p.tiet_vang > 0.2 * p.tiet then 1 else 0 end) so_lop_tren20,
                     sum(p.tiet) tiet, sum(p.tiet_vang) tiet_vang, sum(p.tiet_vang_cp) tiet_vang_cp
              from p join dh on dh.id = p.sv
              group by p.sv
              having sum(case when p.tiet >= 6 and p.tiet_vang > 0.2 * p.tiet then 1 else 0 end) > 0),
            r as (
              select s.*, ct.daotao_khoaquanly_id kql
              from s
              left join daotao_tochucchuongtrinh ct on ct.id = s.ct_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            r30 as (
              select * from (select r.* from r order by r.so_lop_tren20 desc, r.tiet_vang desc, r.sv) where rownum <= 30)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '_' || (namhoc + 1) || '_' || hocky from hk) hocky,
                   cp.current_employee_code ma_sv,
                   trim(cp.last_name || ' ' || cp.middle_name || ' ' || cp.first_name) ho_ten,
                   (select max(l.ma) from core_person_study_class sc join daotao_lopquanly l on l.id = sc.daotao_lopquanly_id
                     where sc.core_person_id = r.sv and sc.is_current = 1 and sc.is_active = 1) lop_ql,
                   o.name donvi,
                   r.so_lop so_lop_hp, r.so_lop_tren20 so_lop_vang_tren20,
                   round(r.tiet_vang - r.tiet_vang_cp) tiet_vang_kp, round(r.tiet_vang_cp) tiet_vang_cp,
                   round(r.tiet) tiet_da_diemdanh,
                   round(100 * r.tiet_vang / nullif(r.tiet, 0), 1) tyle_vang_tiet,
                   (select count(*) from r) tong_sv_canh_bao
            from r30 r
            join core_person cp on cp.id = r.sv
            left join core_org_unit o on o.id = r.kql
            order by r.so_lop_tren20 desc, r.tiet_vang desc, r.sv;
        ELSIF ParamKhoi = 'CC_THEOKHOA' THEN
            OPEN rs FOR
            with hk as (
              select t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            -- b: tong hop diem danh theo (SV, nhom lop HP, CTDT) cua hoc ky — CUNG MOT CAU (tung ky tu) cho CC_KPI/LOPHP/SV/THEOKHOA
            -- result_cache: cac khoi tai cung luc chi tinh 1 lan (khoa = v_nam/v_ky/v_den); tu het han khi bang nguon thay doi
            b as (
              select /*+ result_cache parallel(4) */ c.qlsv_nguoihoc_id sv, nvl(l.idsttnhom, l.id) nhom, c.daotao_tochucchuongtrinh_id ct_id,
                     count(*) luot,
                     sum(case when nvl(kv.heso1, 0) = 0 then 1 else 0 end) luot_vang,
                     sum(case when kv.ma = 'P' then 1 else 0 end) luot_vang_cp,
                     sum(decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong)) tiet,
                     sum(case when nvl(kv.heso1, 0) = 0 then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang,
                     sum(case when kv.ma = 'P' then decode(nvl(c.soluong, 0), 0, nvl(c.tietketthuc, 0) - nvl(c.tietbatdau, 0) + 1, c.soluong) else 0 end) tiet_vang_cp
              from qlsv_nguoihoc_chuyencan c
              join tkb_lopmonhoc l on l.id = c.diem_danhsachhoc_id
              join daotao_thoigiandaotao t on t.id = l.iddot and t.namhoc = v_nam and t.hocky = v_ky
              join chung_dulieudanhmuc kv on kv.id = c.kieuchuyencan_id
              where nvl(c.khongcotrongtkb, 0) = 0
                and substr(c.ngayghinhan, 7, 4) || substr(c.ngayghinhan, 4, 2) || substr(c.ngayghinhan, 1, 2) <= v_den
                and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r join tkb_lopmonhoc l2 on l2.id = r.dangky_lophocphan_id
                                where r.qlsv_nguoihoc_id = c.qlsv_nguoihoc_id and nvl(l2.idsttnhom, l2.id) = nvl(l.idsttnhom, l.id))
              group by c.qlsv_nguoihoc_id, nvl(l.idsttnhom, l.id), c.daotao_tochucchuongtrinh_id),
            dh as (
              select /*+ materialize */ distinct st.core_person_id id
              from core_person_study st join chung_dulieudanhmuc tt on tt.id = st.study_status_id
              where st.is_current = 1 and st.is_active = 1 and tt.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')),
            p as (
              select /*+ materialize */ b.sv, b.nhom lhp, max(b.ct_id) ct_id, sum(b.luot) luot, sum(b.luot_vang) luot_vang,
                     sum(b.luot_vang_cp) luot_vang_cp, sum(b.tiet) tiet, sum(b.tiet_vang) tiet_vang
              from b group by b.sv, b.nhom),
            q as (
              select p.*, ct.daotao_khoaquanly_id kql,
                     case when dh.id is not null then 1 else 0 end danghoc,
                     case when p.tiet >= 6 and p.tiet_vang > 0.2 * p.tiet then 1 else 0 end tren20
              from p
              left join dh on dh.id = p.sv
              left join daotao_tochucchuongtrinh ct on ct.id = p.ct_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            s as (
              select sv.sv, ct.daotao_khoaquanly_id kql, sv.tiet, sv.tiet_vang
              from (select p.sv, max(p.ct_id) ct_id, sum(p.tiet) tiet, sum(p.tiet_vang) tiet_vang
                    from p join dh on dh.id = p.sv group by p.sv) sv
              left join daotao_tochucchuongtrinh ct on ct.id = sv.ct_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where sv.tiet >= 30
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            gs as (
              select grouping(s.kql) la_tong, s.kql,
                     count(*) sv_dh_30tiet,
                     sum(case when s.tiet_vang >= 0.5 * s.tiet then 1 else 0 end) sv_vang_tu_50,
                     sum(case when s.tiet_vang >= 0.8 * s.tiet then 1 else 0 end) sv_vang_tu_80
              from s group by grouping sets ((s.kql), ())),
            gk as (
              select grouping(q.kql) la_tong, q.kql,
                     count(distinct q.lhp) so_nhom_lop_hp,
                     count(distinct q.sv) so_sv,
                     count(distinct case when q.danghoc = 1 then q.sv end) so_sv_danghoc,
                     sum(q.luot) luot_diemdanh,
                     sum(q.luot_vang) luot_vang,
                     sum(q.luot_vang_cp) luot_vang_cp,
                     sum(q.tiet) tiet, sum(q.tiet_vang) tiet_vang,
                     count(distinct case when q.tren20 = 1 then q.sv end) sv_vang_tren20,
                     sum(q.tren20) luot_lophp_vang_tren20,
                     count(distinct case when q.tren20 = 1 and q.danghoc = 1 then q.sv end) sv_vang_tren20_danghoc
              from q group by grouping sets ((q.kql), ())),
            kq as (
              select (select namhoc || '_' || (namhoc + 1) || '_' || hocky from hk) hocky,
                     gk.la_tong, gk.kql donvi_id,
                     case when gk.la_tong = 1 then 'Tổng phạm vi đang chọn' else nvl(o.name, '(Không xác định)') end donvi,
                     gk.so_nhom_lop_hp, gk.so_sv, gk.so_sv_danghoc,
                     gk.luot_diemdanh, gk.luot_diemdanh - gk.luot_vang luot_comat, gk.luot_vang,
                     gk.luot_vang - gk.luot_vang_cp luot_vang_kp, gk.luot_vang_cp,
                     round(100 * gk.luot_vang / nullif(gk.luot_diemdanh, 0), 1) tyle_vang_luot,
                     round(100 * (gk.luot_vang - gk.luot_vang_cp) / nullif(gk.luot_diemdanh, 0), 1) tyle_vang_kp_luot,
                     round(gk.tiet) tong_tiet, round(gk.tiet_vang) tiet_vang,
                     round(100 * gk.tiet_vang / nullif(gk.tiet, 0), 1) tyle_vang_tiet,
                     gk.sv_vang_tren20, gk.luot_lophp_vang_tren20, gk.sv_vang_tren20_danghoc,
                     round(100 * gk.sv_vang_tren20_danghoc / nullif(gk.so_sv_danghoc, 0), 1) pct_sv_vang_tren20,
                     nvl(gs.sv_dh_30tiet, 0) sv_dh_30tiet, nvl(gs.sv_vang_tu_50, 0) sv_vang_tu_50, nvl(gs.sv_vang_tu_80, 0) sv_vang_tu_80,
                     round(100 * gs.sv_vang_tu_50 / nullif(gs.sv_dh_30tiet, 0), 1) pct_sv_vang_tu_50
              from gk
              left join gs on gs.la_tong = gk.la_tong and nvl(gs.kql, '-') = nvl(gk.kql, '-')
              left join core_org_unit o on o.id = gk.kql)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
              select kq.* from kq
              union all
              select (select namhoc || '_' || (namhoc + 1) || '_' || hocky from hk), 1, null, 'Tổng phạm vi đang chọn',
                     0, 0, 0, 0, 0, 0, 0, 0, null, null, 0, 0, null, 0, 0, 0, null, 0, 0, 0, null
              from dual where not exists (select 1 from kq))
            order by la_tong desc, tyle_vang_tiet desc nulls last, so_sv desc;
        ELSIF ParamKhoi = 'CC_THEOTUAN' THEN
            OPEN rs FOR
            with hk as (
              select t.namhoc, t.hocky from daotao_thoigiandaotao t
              where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            g0 as (
              select /*+ materialize parallel(4) */ c.ngayghinhan, c.daotao_tochucchuongtrinh_id ct_id, count(*) luot,   -- KHONG result_cache: thu 12-12 ra sai (thieu tuan) khi doc lai tu cache
                     sum(case when nvl(kv.heso1, 0) = 0 then 1 else 0 end) vang,
                     sum(case when kv.ma = 'P' then 1 else 0 end) vang_cp
              from qlsv_nguoihoc_chuyencan c
              join tkb_lopmonhoc l on l.id = c.diem_danhsachhoc_id
              join daotao_thoigiandaotao t on t.id = l.iddot and t.namhoc = v_nam and t.hocky = v_ky
              join chung_dulieudanhmuc kv on kv.id = c.kieuchuyencan_id
              where nvl(c.khongcotrongtkb, 0) = 0
                and substr(c.ngayghinhan, 7, 4) || substr(c.ngayghinhan, 4, 2) || substr(c.ngayghinhan, 1, 2) <= v_den
                and not exists (select 1 from dangky_sinhvien_lophocphan_rtp r join tkb_lopmonhoc l2 on l2.id = r.dangky_lophocphan_id
                                where r.qlsv_nguoihoc_id = c.qlsv_nguoihoc_id and nvl(l2.idsttnhom, l2.id) = nvl(l.idsttnhom, l.id))
              group by c.ngayghinhan, c.daotao_tochucchuongtrinh_id),
            d as (
              select trunc(AICREATE_DB_CHUNG.TD(g0.ngayghinhan, 'dd/mm/yyyy'), 'IW') tuan, g0.luot, g0.vang, g0.vang_cp
              from g0
              left join daotao_tochucchuongtrinh ct on ct.id = g0.ct_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            w as (
              select d.tuan, sum(d.luot) luot, sum(d.vang) vang, sum(d.vang_cp) vang_cp
              from d
              where d.tuan is not null and d.tuan < trunc(sysdate, 'IW')
              group by d.tuan),
            w2 as (
              select w.*, max(w.luot) over () luot_max from w)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '_' || (namhoc + 1) || '_' || hocky from hk) hocky,
                   to_char(w2.tuan, 'dd/mm/yyyy') tuan_bat_dau,
                   w2.luot luot_diemdanh,
                   w2.vang luot_vang,
                   w2.vang - w2.vang_cp vang_kp, w2.vang_cp,
                   round(100 * w2.vang / w2.luot, 1) tyle_vang,
                   round(100 * (w2.vang - w2.vang_cp) / w2.luot, 1) tyle_vang_kp,
                   round(100 * w2.luot / w2.luot_max, 1) pct_luot_so_tuan_max,
                   case when w2.luot < 0.3 * w2.luot_max then 1 else 0 end it_du_lieu
            from w2
            where w2.luot >= greatest(20, 0.02 * w2.luot_max)
            order by w2.tuan;
        ELSIF ParamKhoi = 'DRL_KPI' THEN
            OPEN rs FOR
            with hkc as (
              select t.id, t.namhoc, t.hocky, count(*) n
              from drl_tonghopketqua s join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              where t.hocky in (1,2)
              group by t.id, t.namhoc, t.hocky),
            chon as (
              select t.namhoc, t.hocky, t.namhoc * 10 + t.hocky ma
              from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            ky as (
              select * from (
                select h.id, h.namhoc, h.hocky from hkc h, chon
                where h.namhoc * 10 + h.hocky <= chon.ma
                order by case when h.n >= 0.3 * (select max(n) from hkc) then 0 else 1 end, h.namhoc desc, h.hocky desc)
              where rownum = 1),
            truoc as (
              select * from (
                select h.id, h.namhoc, h.hocky from hkc h cross join ky
                where h.namhoc * 10 + h.hocky < ky.namhoc * 10 + ky.hocky
                  and h.n >= 0.3 * (select max(n) from hkc)
                order by h.namhoc desc, h.hocky desc)
              where rownum = 1),
            dangcham as (
              select c.namhoc, c.hocky, h.id
              from chon c cross join ky
              left join hkc h on h.namhoc = c.namhoc and h.hocky = c.hocky
              where c.hocky in (1,2) and c.ma > ky.namhoc * 10 + ky.hocky),
            ag as (
              select s.daotao_thoigiandaotao_id tg, count(*) so_sv, round(avg(s.diem), 1) diem_tb,
                     round(avg(case when s.diem > 0 then s.diem end), 1) diem_tb_khac0,
                     sum(case when x.ma = 'XS' then 1 else 0 end) xs,
                     sum(case when x.ma = 'G' then 1 else 0 end) tot,
                     sum(case when x.ma = 'K' then 1 else 0 end) kha,
                     sum(case when x.ma in ('TB','RLTBK') then 1 else 0 end) tb,
                     sum(case when x.ma = 'Y' then 1 else 0 end) yeu,
                     sum(case when x.ma = 'RLKe' then 1 else 0 end) kem,
                     sum(case when nvl(s.diem, 0) = 0 then 1 else 0 end) diem0,
                     sum(case when s.diem = 80 then 1 else 0 end) diem80,
                     sum(case when tt.ma in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI','REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then 1 else 0 end) sv_da_nghi,
                     sum(case when tt.ma in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI','REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') and x.ma in ('Y','RLKe') then 1 else 0 end) yk_da_nghi
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              left join chung_dulieudanhmuc x on x.id = s.xeploai_id
              left join chung_dulieudanhmuc tt on tt.id = s.qlsv_trangthainguoihoc_id
              where s.daotao_thoigiandaotao_id in (select id from ky union all select id from truoc union all select id from dangcham)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              group by s.daotao_thoigiandaotao_id),
            md as (
              select max(diem) keep (dense_rank last order by c, diem) diem_mode, max(c) c_mode from (
                select s.diem, count(*) c
                from drl_tonghopketqua s
                join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
                join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
                where s.daotao_thoigiandaotao_id = (select id from ky)
                  and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                  and (v_he is null or kh.daotao_hedaotao_id = v_he)
                group by s.diem)),
            ngay as (
              select max(d) keep (dense_rank last order by c) ngay_nhap from (
                select substr(t.ngaycapnhatcuoi, 1, 8) d, count(*) c
                from drl_tonghopketqua_tieuchi t
                where t.daotao_thoigiandaotao_id = (select id from ky)
                  and t.diem = (select diem_mode from md)
                group by substr(t.ngaycapnhatcuoi, 1, 8)))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ k.id hocky_id, k.namhoc || '_' || (k.namhoc + 1) || '_' || k.hocky hocky,
                   nvl(a.so_sv, 0) so_sv, a.diem_tb, a.diem_tb_khac0,
                   nvl(a.xs, 0) xs, nvl(a.tot, 0) tot, nvl(a.kha, 0) kha, nvl(a.tb, 0) tb, nvl(a.yeu, 0) yeu, nvl(a.kem, 0) kem,
                   nvl(a.diem0, 0) diem0, nvl(a.diem80, 0) diem80,
                   nvl(a.xs, 0) + nvl(a.tot, 0) tot_tro_len, nvl(a.yeu, 0) + nvl(a.kem, 0) yeu_kem,
                   round(100 * (a.xs + a.tot) / nullif(a.so_sv, 0), 1) pct_tot_tro_len,
                   round(100 * (a.yeu + a.kem) / nullif(a.so_sv, 0), 1) pct_yeu_kem,
                   round(100 * a.diem80 / nullif(a.so_sv, 0), 1) pct_diem80,
                   nvl(a.sv_da_nghi, 0) sv_da_nghi, nvl(a.yk_da_nghi, 0) trongdo_yeukem_da_nghi,
                   round(100 * (a.yeu + a.kem - a.yk_da_nghi) / nullif(a.so_sv - a.sv_da_nghi, 0), 1) pct_yeu_kem_con_hoc,
                   m.diem_mode diem_pho_bien, nvl(m.c_mode, 0) sv_diem_pho_bien,
                   round(100 * m.c_mode / nullif(a.so_sv, 0), 1) pct_diem_pho_bien,
                   case when m.c_mode > 0.5 * a.so_sv then 1 else 0 end canh_bao_nhap_dong_loat,
                   case when m.c_mode > 0.5 * a.so_sv and g.ngay_nhap is not null
                        then substr(g.ngay_nhap, 7, 2) || '/' || substr(g.ngay_nhap, 5, 2) || '/' || substr(g.ngay_nhap, 1, 4) end ngay_nhap_dong_loat,
                   t.namhoc || '_' || (t.namhoc + 1) || '_' || t.hocky hocky_truoc,
                   b.so_sv so_sv_truoc, b.diem_tb diem_tb_truoc,
                   round(100 * (b.xs + b.tot) / nullif(b.so_sv, 0), 1) pct_tot_tro_len_truoc,
                   round(100 * (b.yeu + b.kem) / nullif(b.so_sv, 0), 1) pct_yeu_kem_truoc,
                   round(100 * (b.yeu + b.kem - b.yk_da_nghi) / nullif(b.so_sv - b.sv_da_nghi, 0), 1) pct_yeu_kem_con_hoc_truoc,
                   case when d.namhoc is not null then d.namhoc || '_' || (d.namhoc + 1) || '_' || d.hocky end hocky_dang_cham,
                   case when d.namhoc is not null then nvl(c.so_sv, 0) end so_sv_dang_cham
            from ky k
            left join ag a on a.tg = k.id
            left join md m on 1 = 1
            left join ngay g on 1 = 1
            left join truoc t on 1 = 1
            left join ag b on b.tg = t.id
            left join dangcham d on 1 = 1
            left join ag c on c.tg = d.id;
        ELSIF ParamKhoi = 'DRL_LOP_CANHBAO' THEN
            OPEN rs FOR
            with hkc as (
              select t.id, t.namhoc, t.hocky, count(*) n
              from drl_tonghopketqua s join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              where t.hocky in (1,2)
              group by t.id, t.namhoc, t.hocky),
            chon as (
              select t.namhoc * 10 + t.hocky ma
              from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            ky as (
              select * from (
                select h.id, h.namhoc, h.hocky from hkc h, chon
                where h.namhoc * 10 + h.hocky <= chon.ma
                order by case when h.n >= 0.3 * (select max(n) from hkc) then 0 else 1 end, h.namhoc desc, h.hocky desc)
              where rownum = 1),
            dl as (
              select s.daotao_lopquanly_id lop_id, ct.daotao_khoaquanly_id kql, s.diem, x.ma xl,
                     case when tt.ma in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI','REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then 1 else 0 end da_nghi
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              left join chung_dulieudanhmuc x on x.id = s.xeploai_id
              left join chung_dulieudanhmuc tt on tt.id = s.qlsv_trangthainguoihoc_id
              where s.daotao_thoigiandaotao_id = (select id from ky)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            lp as (
              select dl.lop_id, max(dl.kql) kql, count(*) so_sv, round(avg(dl.diem), 1) diem_tb,
                     sum(case when dl.xl in ('Y','RLKe') then 1 else 0 end) yeu_kem,
                     sum(case when nvl(dl.diem, 0) = 0 then 1 else 0 end) diem0,
                     sum(case when dl.xl in ('Y','RLKe') and dl.da_nghi = 1 then 1 else 0 end) yk_da_nghi,
                     sum(case when dl.xl in ('XS','G') then 1 else 0 end) tot_tro_len
              from dl where dl.lop_id is not null
              group by dl.lop_id
              having count(*) >= 15
                 and (sum(case when dl.xl in ('Y','RLKe') then 1 else 0 end) > 0 or avg(dl.diem) < 70))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ * from (
              select (select namhoc || '_' || (namhoc + 1) || '_' || hocky from ky) hocky,
                     l.ma ma_lop, o.name donvi, lp.so_sv, lp.diem_tb,
                     lp.yeu_kem, lp.diem0 trongdo_0diem, lp.yk_da_nghi trongdo_da_nghi,
                     round(100 * lp.yeu_kem / lp.so_sv, 1) pct_yeu_kem,
                     round(100 * lp.tot_tro_len / lp.so_sv, 1) pct_tot_tro_len,
                     count(*) over () tong_lop
              from lp
              left join daotao_lopquanly l on l.id = lp.lop_id
              left join core_org_unit o on o.id = lp.kql
              order by round(100 * lp.yeu_kem / lp.so_sv, 1) desc, lp.diem_tb asc, l.ma)
            where rownum <= 20;
        ELSIF ParamKhoi = 'DRL_NAMHOC' THEN
            OPEN rs FOR
            with chon as (
              select t.namhoc from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            nam as (
              select * from (
                select n.id, n.namhoc
                from daotao_thoigiandaotao_namhoc n, chon
                where n.id in (select s.daotao_thoigiandaotao_id from drl_tonghopketqua s)
                  and n.namhoc <= chon.namhoc
                order by n.namhoc desc)
              where rownum = 1),
            xl as (
              select d.id, d.ma, d.ten,
                     decode(d.ma, 'XS', 1, 'G', 2, 'K', 3, 'RLTBK', 4, 'TB', 5, 'Y', 6, 'RLKe', 7, 9) thutu
              from chung_dulieudanhmuc d join chung_tendanhmuc t on t.id = d.chung_tendanhmuc_id
              where t.madanhmuc = 'DRL.XEPLOAI'),
            dl as (
              select s.qlsv_nguoihoc_id sv, s.xeploai_id, s.diem
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where s.daotao_thoigiandaotao_id = (select id from nam)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            hk as (
              select s.qlsv_nguoihoc_id sv, count(*) so_ky,
                     sum(case when nvl(s.diem, 0) = 0 then 1 else 0 end) ky_diem0,
                     max(tt.ma) keep (dense_rank last order by t.hocky) tt
              from drl_tonghopketqua s
              join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              left join chung_dulieudanhmuc tt on tt.id = s.qlsv_trangthainguoihoc_id
              where t.hocky in (1,2) and t.namhoc = (select namhoc from nam)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              group by s.qlsv_nguoihoc_id),
            thieu as (
              select count(*) so_sv_hocky,
                     count(case when y.sv is null then 1 end) khong_nam,
                     count(case when y.sv is null and hk.ky_diem0 = hk.so_ky then 1 end) khong_nam_diem0,
                     count(case when y.sv is null and hk.ky_diem0 < hk.so_ky and hk.tt  in ('GRADUATE') then 1 end) khong_nam_totnghiep,
                     count(case when y.sv is null and hk.ky_diem0 < hk.so_ky and nvl(hk.tt, '-')  not in ('GRADUATE') then 1 end) khong_nam_khac
              from hk left join (select distinct sv from dl) y on y.sv = hk.sv)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '-' || (namhoc + 1) from nam) namhoc,
                   xl.ma xeploai_ma, xl.ten xeploai, xl.thutu,
                   count(dl.xeploai_id) so_sv,
                   round(100 * count(dl.xeploai_id) / nullif(sum(count(dl.xeploai_id)) over (), 0), 1) tyle,
                   round(avg(dl.diem), 1) diem_tb_nhom,
                   sum(count(dl.xeploai_id)) over () tong_sv,
                   round(sum(sum(dl.diem)) over () / nullif(sum(count(dl.xeploai_id)) over (), 0), 1) diem_tb_chung,
                   max(th.so_sv_hocky) so_sv_hocky, max(th.khong_nam) khong_nam,
                   max(th.khong_nam_totnghiep) khong_nam_totnghiep, max(th.khong_nam_diem0) khong_nam_diem0,
                   max(th.khong_nam_khac) khong_nam_khac
            from xl join dl on dl.xeploai_id = xl.id
            cross join thieu th
            group by xl.ma, xl.ten, xl.thutu
            order by xl.thutu;
        ELSIF ParamKhoi = 'DRL_THEOKHOA' THEN
            OPEN rs FOR
            with hkc as (
              select t.id, t.namhoc, t.hocky, count(*) n
              from drl_tonghopketqua s join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              where t.hocky in (1,2)
              group by t.id, t.namhoc, t.hocky),
            chon as (
              select t.namhoc * 10 + t.hocky ma
              from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            ky as (
              select * from (
                select h.id, h.namhoc, h.hocky from hkc h, chon
                where h.namhoc * 10 + h.hocky <= chon.ma
                order by case when h.n >= 0.3 * (select max(n) from hkc) then 0 else 1 end, h.namhoc desc, h.hocky desc)
              where rownum = 1),
            dl as (
              select ct.daotao_khoaquanly_id kql, s.diem, x.ma xl
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              left join chung_dulieudanhmuc x on x.id = s.xeploai_id
              where s.daotao_thoigiandaotao_id = (select id from ky)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            md as (
              select max(diem) keep (dense_rank last order by c, diem) diem_mode, max(c) c_mode, sum(c) tong
              from (select dl.diem, count(*) c from dl group by dl.diem))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '_' || (namhoc + 1) || '_' || hocky from ky) hocky,
                   dl.kql donvi_id, nvl(o.name, '(Chưa gán khoa)') donvi,
                   count(*) so_sv, round(avg(dl.diem), 1) diem_tb,
                   sum(case when dl.xl = 'XS' then 1 else 0 end) xs,
                   sum(case when dl.xl = 'G' then 1 else 0 end) tot,
                   sum(case when dl.xl = 'K' then 1 else 0 end) kha,
                   sum(case when dl.xl in ('TB','RLTBK') then 1 else 0 end) tb,
                   sum(case when dl.xl = 'Y' then 1 else 0 end) yeu,
                   sum(case when dl.xl = 'RLKe' then 1 else 0 end) kem,
                   sum(case when nvl(dl.diem, 0) = 0 then 1 else 0 end) diem0,
                   round(100 * sum(case when dl.xl in ('XS','G') then 1 else 0 end) / count(*), 1) pct_tot_tro_len,
                   round(100 * sum(case when dl.xl in ('Y','RLKe') then 1 else 0 end) / count(*), 1) pct_yeu_kem,
                   max(md.diem_mode) diem_pho_bien,
                   round(100 * sum(case when dl.diem = md.diem_mode then 1 else 0 end) / count(*), 1) pct_diem_pho_bien,
                   max(case when md.c_mode > 0.5 * md.tong then 1 else 0 end) canh_bao_nhap_dong_loat
            from dl cross join md left join core_org_unit o on o.id = dl.kql
            group by dl.kql, o.name
            order by diem_tb desc, so_sv desc;
        ELSIF ParamKhoi = 'DRL_TIENDO' THEN
            OPEN rs FOR
            with hkc as (
              select /*+ materialize */ t.id, t.namhoc, t.hocky, count(*) n
              from drl_tonghopketqua s join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              where t.hocky in (1,2)
              group by t.id, t.namhoc, t.hocky),
            chon as (
              select t.namhoc, t.hocky, t.namhoc * 10 + t.hocky ma
              from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            ky as (
              select /*+ materialize */ * from (
                select h.id, h.namhoc, h.hocky,
                       case h.hocky when 1 then AICREATE_DB_CHUNG.TD('01/08/' || h.namhoc, 'dd/mm/yyyy')
                                    else to_date('01/01/' || (h.namhoc + 1), 'dd/mm/yyyy') end bd
                from hkc h, chon
                where h.namhoc * 10 + h.hocky <= chon.ma
                order by case when h.n >= 0.3 * (select max(n) from hkc) then 0 else 1 end, h.namhoc desc, h.hocky desc)
              where rownum = 1),
            dc as (
              select /*+ materialize */ c.namhoc, c.hocky,
                     case c.hocky when 1 then to_date('01/08/' || c.namhoc, 'dd/mm/yyyy')
                                  else to_date('01/01/' || (c.namhoc + 1), 'dd/mm/yyyy') end bd
              from chon c cross join ky
              where c.hocky in (1,2) and c.ma > ky.namhoc * 10 + ky.hocky),
            co as (
              select /*+ materialize */ distinct s.qlsv_nguoihoc_id id
              from drl_tonghopketqua s join ky on s.daotao_thoigiandaotao_id = ky.id),
            co_dc as (
              select /*+ materialize */ distinct s.qlsv_nguoihoc_id id
              from drl_tonghopketqua s
              join hkc h on h.id = s.daotao_thoigiandaotao_id
              join dc on dc.namhoc = h.namhoc and dc.hocky = h.hocky),
            nbg_dc as (
              select count(*) n
              from drl_tonghopketqua s
              join hkc h on h.id = s.daotao_thoigiandaotao_id
              join dc on dc.namhoc = h.namhoc and dc.hocky = h.hocky
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            he_drl as (
              select /*+ materialize */ distinct kh.daotao_hedaotao_id he_id
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id),
            sv as (   -- khoa = khoa quan ly chuong trinh dao tao (cung trang Nguoi hoc / He thong); CTDT trong -> khoa tren hoc trinh
              select /*+ materialize */ st.core_person_id id, max(nvl(ct.daotao_khoaquanly_id, st.daotao_khoaquanly_id)) kql, min(kh.namnhaphoc) nnh
              from core_person_study st
              join daotao_khoadaotao kh on kh.id = st.daotao_khoadaotao_id
              join chung_dulieudanhmuc tt on tt.id = st.study_status_id
              left join daotao_tochucchuongtrinh ct on ct.id = st.daotao_tochucchuongtrinh_id
              where st.is_current = 1 and st.is_active = 1 and tt.ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL')
                and kh.daotao_hedaotao_id in (select he_id from he_drl)
                and (v_donvi is null or nvl(ct.daotao_khoaquanly_id, st.daotao_khoaquanly_id) = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              group by st.core_person_id),
            ql as (
              select /*+ materialize */ n.qlsv_nguoihoc_id id,
                     max(to_date(q.ngayquyetdinh, 'dd/mm/yyyy')) ngay
              from qlsv_quyetdinh_nguoihoc n
              join qlsv_quyetdinh q on q.id = n.qlsv_quyetdinh_id
              join chung_dulieudanhmuc d on d.id = q.loaiquyetdinh_id
              where d.ma in ('QLSV.QD.QUAYTROLAIHOCTAP', 'QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG')
              group by n.qlsv_nguoihoc_id),
            x as (
              select sv.kql,
                     case when sv.nnh <= ky.namhoc and co.id is null and ql.ngay >= ky.bd then 1 else 0 end ql_ky,
                     case when sv.nnh <= ky.namhoc and not (co.id is null and nvl(ql.ngay, date '1900-01-01') >= ky.bd) then 1 else 0 end phai_ky,
                     case when sv.nnh <= ky.namhoc and co.id is not null then 1 else 0 end co_ky,
                     case when dc.namhoc is not null and sv.nnh <= dc.namhoc and co_dc.id is null and ql.ngay >= dc.bd then 1 else 0 end ql_dc,
                     case when dc.namhoc is not null and sv.nnh <= dc.namhoc and not (co_dc.id is null and nvl(ql.ngay, date '1900-01-01') >= dc.bd) then 1 else 0 end phai_dc,
                     case when dc.namhoc is not null and sv.nnh <= dc.namhoc and co_dc.id is not null then 1 else 0 end co_dc
              from sv cross join ky
              left join dc on 1 = 1
              left join co on co.id = sv.id
              left join co_dc on co_dc.id = sv.id
              left join ql on ql.id = sv.id),
            g as (
              select grouping(x.kql) la_tong, x.kql,
                     sum(x.phai_ky) phai, sum(x.co_ky) da, sum(x.ql_ky) mql,
                     sum(x.phai_dc) phai_dc, sum(x.co_dc) da_dc, sum(x.ql_dc) mql_dc
              from x
              group by grouping sets ((x.kql), ())),
            g2 as (
              select g.*,
                     (select count(*) from dc) co_ky_dc,
                     max(case when g.la_tong = 1 and (select count(*) from dc) > 0 and g.phai_dc > 0 and g.da_dc >= 0.05 * g.phai_dc then 1 else 0 end) over () ht_dc
              from g),
            g3 as (
              select g2.*,
                     case when ht_dc = 1 then phai_dc else phai end phai_ht,
                     case when ht_dc = 1 then da_dc else da end da_ht,
                     case when ht_dc = 1 then mql_dc else mql end mql_ht
              from g2)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when g3.ht_dc = 1 then (select namhoc || '_' || (namhoc + 1) || '_' || hocky from dc)
                        else (select namhoc || '_' || (namhoc + 1) || '_' || hocky from ky) end hocky,
                   case when g3.ht_dc = 1 then 'Đang chấm' else 'Đã chấm' end trang_thai_ky,
                   g3.la_tong, g3.kql donvi_id,
                   case when g3.la_tong = 1 then 'Tổng phạm vi đang chọn' else nvl(o.name, '(Chưa gán khoa)') end donvi,
                   g3.phai_ht phai_danh_gia, g3.da_ht da_co_drl, g3.phai_ht - g3.da_ht chua_co_drl, g3.mql_ht moi_quay_lai,
                   case when g3.phai_ht = 0 then null when g3.phai_ht - g3.da_ht <= 0 then 100
                        else least(99.9, round(100 * g3.da_ht / g3.phai_ht, 1)) end pct_hoan_thanh,
                   round(100 * g3.da_ht / nullif(g3.phai_ht, 0), 2) pct_hoan_thanh_2,
                   (select namhoc || '_' || (namhoc + 1) || '_' || hocky from ky) hocky_da_cham,
                   (select namhoc || '_' || (namhoc + 1) || '_' || hocky from dc) hocky_dang_cham,
                   case when g3.co_ky_dc > 0 then g3.phai_dc end phai_danh_gia_dc,
                   case when g3.co_ky_dc > 0 then g3.da_dc end da_co_drl_dc,
                   case when g3.co_ky_dc = 0 or g3.phai_dc = 0 then null
                        else round(100 * g3.da_dc / g3.phai_dc, 1) end pct_dang_cham,
                   case when g3.co_ky_dc > 0 and g3.la_tong = 1 then (select n from nbg_dc) end so_ban_ghi_dc
            from g3 left join core_org_unit o on o.id = g3.kql
            where g3.la_tong = 1 or g3.phai_ht > 0 or (g3.co_ky_dc > 0 and g3.phai_dc > 0)
            order by g3.la_tong desc, pct_hoan_thanh asc nulls last, chua_co_drl desc, donvi;
        ELSIF ParamKhoi = 'DRL_XEPLOAI' THEN
            OPEN rs FOR
            with hkc as (
              select t.id, t.namhoc, t.hocky, count(*) n
              from drl_tonghopketqua s join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              where t.hocky in (1,2)
              group by t.id, t.namhoc, t.hocky),
            chon as (
              select t.namhoc * 10 + t.hocky ma
              from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            ky as (
              select * from (
                select h.id, h.namhoc, h.hocky from hkc h, chon
                where h.namhoc * 10 + h.hocky <= chon.ma
                order by case when h.n >= 0.3 * (select max(n) from hkc) then 0 else 1 end, h.namhoc desc, h.hocky desc)
              where rownum = 1),
            xl as (
              select d.id, d.ma, d.ten,
                     decode(d.ma, 'XS', 1, 'G', 2, 'K', 3, 'RLTBK', 4, 'TB', 5, 'Y', 6, 'RLKe', 7, 9) thutu
              from chung_dulieudanhmuc d join chung_tendanhmuc t on t.id = d.chung_tendanhmuc_id
              where t.madanhmuc = 'DRL.XEPLOAI'),
            dl as (
              select s.xeploai_id, s.diem
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where s.daotao_thoigiandaotao_id = (select id from ky)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)),
            md as (
              select max(diem) keep (dense_rank last order by c, diem) diem_mode, max(c) c_mode, sum(c) tong
              from (select dl.diem, count(*) c from dl group by dl.diem))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '_' || (namhoc + 1) || '_' || hocky from ky) hocky,
                   xl.ma xeploai_ma, xl.ten xeploai, xl.thutu,
                   count(dl.xeploai_id) so_sv,
                   round(100 * count(dl.xeploai_id) / nullif(sum(count(dl.xeploai_id)) over (), 0), 1) tyle,
                   sum(case when nvl(dl.diem, 0) = 0 and dl.xeploai_id is not null then 1 else 0 end) trongdo_0diem,
                   round(avg(dl.diem), 1) diem_tb_nhom,
                   max(md.diem_mode) diem_pho_bien,
                   max(round(100 * md.c_mode / nullif(md.tong, 0), 1)) pct_diem_pho_bien,
                   max(case when md.c_mode > 0.5 * md.tong then 1 else 0 end) canh_bao_nhap_dong_loat
            from xl join dl on dl.xeploai_id = xl.id
            cross join md
            group by xl.ma, xl.ten, xl.thutu
            order by xl.thutu;
        ELSIF ParamKhoi = 'DRL_XUHUONG' THEN
            OPEN rs FOR
            with hkc as (
              select t.id, t.namhoc, t.hocky, count(*) n
              from drl_tonghopketqua s join daotao_thoigiandaotao t on t.id = s.daotao_thoigiandaotao_id
              where t.hocky in (1,2)
              group by t.id, t.namhoc, t.hocky),
            chon as (
              select t.namhoc * 10 + t.hocky ma
              from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            ds as (
              select h.id, h.namhoc, h.hocky from hkc h, chon
              where h.n >= 0.15 * (select max(n) from hkc)
                and h.namhoc * 10 + h.hocky <= chon.ma),
            ag as (
              select s.daotao_thoigiandaotao_id tg, count(*) so_sv, round(avg(s.diem), 1) diem_tb,
                     round(avg(case when s.diem > 0 then s.diem end), 1) diem_tb_khac0,
                     sum(case when x.ma = 'XS' then 1 else 0 end) xs,
                     sum(case when x.ma = 'G' then 1 else 0 end) tot,
                     sum(case when x.ma = 'K' then 1 else 0 end) kha,
                     sum(case when x.ma in ('TB','RLTBK') then 1 else 0 end) tb,
                     sum(case when x.ma = 'Y' then 1 else 0 end) yeu,
                     sum(case when x.ma = 'RLKe' then 1 else 0 end) kem,
                     sum(case when nvl(s.diem, 0) = 0 then 1 else 0 end) diem0,
                     sum(case when s.diem = 80 then 1 else 0 end) diem80
              from drl_tonghopketqua s
              join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
              join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              left join chung_dulieudanhmuc x on x.id = s.xeploai_id
              where s.daotao_thoigiandaotao_id in (select id from ds)
                and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              group by s.daotao_thoigiandaotao_id),
            md as (
              select tg, max(diem) keep (dense_rank last order by c, diem) diem_mode, max(c) c_mode from (
                select s.daotao_thoigiandaotao_id tg, s.diem, count(*) c
                from drl_tonghopketqua s
                join daotao_tochucchuongtrinh ct on ct.id = s.daotao_tochucchuongtrinh_id
                join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
                where s.daotao_thoigiandaotao_id in (select id from ds)
                  and (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                  and (v_he is null or kh.daotao_hedaotao_id = v_he)
                group by s.daotao_thoigiandaotao_id, s.diem)
              group by tg)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ c.namhoc || '_' || (c.namhoc + 1) || '_' || c.hocky hocky,
                   a.so_sv, a.diem_tb, a.diem_tb_khac0,
                   a.xs, a.tot, a.kha, a.tb, a.yeu, a.kem, a.diem0, a.diem80,
                   round(100 * (a.xs + a.tot) / nullif(a.so_sv, 0), 1) pct_tot_tro_len,
                   round(100 * (a.yeu + a.kem) / nullif(a.so_sv, 0), 1) pct_yeu_kem,
                   round(100 * a.diem80 / nullif(a.so_sv, 0), 1) pct_diem80,
                   m.diem_mode diem_pho_bien,
                   round(100 * m.c_mode / nullif(a.so_sv, 0), 1) pct_diem_pho_bien,
                   case when m.c_mode > 0.5 * a.so_sv then 1 else 0 end canh_bao_nhap_dong_loat
            from ds c join ag a on a.tg = c.id
            left join md m on m.tg = c.id
            order by c.namhoc, c.hocky;
        ELSIF ParamKhoi = 'KS_TIENDO' THEN
            OPEN rs FOR
            with nh as (
              select t.namhoc from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            chon as (
              select k.id, k.tenkehoach,
                     AICREATE_DB_CHUNG.TD(k.ngaybatdau, 'dd/mm/yyyy') bd,
                     AICREATE_DB_CHUNG.TD(k.ngayketthuc, 'dd/mm/yyyy') kt
              from ks_kehoachkhaosat k, nh
              where k.namhoc = nh.namhoc || '_' || (nh.namhoc + 1)),
            dt as (
              select /*+ materialize */ st.core_person_id id, max(nvl(ct.daotao_khoaquanly_id, st.daotao_khoaquanly_id)) kql   -- khoa quan ly CTDT
              from core_person_study st
              join daotao_khoadaotao khd on khd.id = st.daotao_khoadaotao_id
              left join daotao_tochucchuongtrinh ct on ct.id = st.daotao_tochucchuongtrinh_id
              where st.is_current = 1 and st.is_active = 1
                and (v_he is null or khd.daotao_hedaotao_id = v_he)
              group by st.core_person_id),
            x as (
              select x.ks_kehoachkhaosat_id kh_id, x.ks_doituongthamgiakhaosat_id nguoi,
                     case when nvl(x.trangthai, 0) + nvl(x.tinhtrang, 0) = 2 then 1 else 0 end da_ks
              from ks_doituong_thamgia_duoc_ks x
              join chon on chon.id = x.ks_kehoachkhaosat_id
              left join dt on dt.id = x.ks_doituongthamgiakhaosat_id
              where nvl(x.hieuluc, 1) = 1
                and (v_donvi is null or dt.kql = v_donvi)
                and (v_he is null or dt.id is not null))
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '-' || (namhoc + 1) from nh) nam_hoc,
                   c.tenkehoach ten_kehoach, to_char(c.bd, 'dd/mm/yyyy') ngay_bat_dau, to_char(c.kt, 'dd/mm/yyyy') ngay_ket_thuc,
                   case when c.kt >= trunc(sysdate) then 'Đang mở' else 'Đã kết thúc' end tinh_trang,
                   count(*) luot_phai_ks, sum(x.da_ks) luot_da_ks, count(*) - sum(x.da_ks) luot_chua_ks,
                   round(100 * sum(x.da_ks) / count(*), 1) pct_hoan_thanh,
                   count(distinct x.nguoi) so_nguoi_duoc_moi,
                   count(distinct case when x.da_ks = 1 then x.nguoi end) so_nguoi_da_tham_gia
            from chon c join x on x.kh_id = c.id
            group by c.id, c.tenkehoach, c.bd, c.kt
            order by luot_phai_ks desc;
        ELSIF ParamKhoi = 'QD_BIENDONG' THEN
            OPEN rs FOR
            with nh as (
              select t.namhoc from daotao_thoigiandaotao t where t.id = nvl(v_hocky, AICREATE_DB_CHUNG.HocKyHienTai)),
            kt as (
              select AICREATE_DB_CHUNG.TD('01/08/' || namhoc, 'dd/mm/yyyy') tu,
                     least(to_date('31/07/' || (namhoc + 1), 'dd/mm/yyyy'), trunc(sysdate)) den,
                     -- cong nhan tot nghiep: nam hoc dang dien ra -> den hom nay; nam da qua -> ca nam (theo nam hoc cua dot xet)
                     case when to_date('31/07/' || (namhoc + 1), 'dd/mm/yyyy') >= trunc(sysdate) then trunc(sysdate) else date '9999-12-31' end den_tn,
                     namhoc
              from nh),
            loai as (
              select d.id, d.ma, d.ten
              from chung_dulieudanhmuc d
              where d.ma in ('QLSV.QD.THOIHOC', 'QLSV.QD.BUOCTHOIHOC', 'QLSV.QD.NGHIHOCTAMTHOI', 'QLSV.QD.QUAYTROLAIHOCTAP', 'QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG',
                             'QLSV.QD.CHUYENTRUONGDI', 'QLSV.QD.CHUYENTRUONGDEN', 'QLSV.QD.CHUYEN.KHOA.NGANH.LOP', 'QLSV.QD.CHUYENLOP',
                             'QLSV.QD.KYLUAT', 'QLSV.QD.KHENTHUONG', 'QLSV.QD.CONGNHANTOTNGHIEP')),
            qd as (
              select q.id, q.loaiquyetdinh_id,
                     to_date(q.ngayquyetdinh, 'dd/mm/yyyy') ngay,
                     -- nam hoc tot nghiep = nam hoc cua hoc ky (dot xet) gan voi QD; khong co -> 01/09-31/08 (cung trang Tot nghiep / Nguoi hoc)
                     nvl(tg.namhoc, extract(year from add_months(AICREATE_DB_CHUNG.TD(q.ngayquyetdinh, 'dd/mm/yyyy'), -8))) nam_tn,
                     case when regexp_like(q.soquyetdinh, '/\s*Q') then 0 else 1 end de_xuat
              from qlsv_quyetdinh q
              left join daotao_thoigiandaotao tg on tg.id = q.daotao_thoigiandaotao_id
              where q.loaiquyetdinh_id in (select id from loai)),
            ds as (
              select * from (
              select loai.ma, loai.ten, qd.de_xuat, qd.id qd_id, n.qlsv_nguoihoc_id sv,
                     case when loai.ma = 'QLSV.QD.CONGNHANTOTNGHIEP' then
                               case when qd.nam_tn = kt.namhoc and qd.ngay <= kt.den_tn then 1
                                    when qd.nam_tn = kt.namhoc - 1 and qd.ngay <= add_months(kt.den_tn, -12) then 2 end
                          when qd.ngay between kt.tu and kt.den then 1
                          when qd.ngay between add_months(kt.tu, -12) and add_months(kt.den, -12) then 2 end ky
              from qd cross join kt
              join loai on loai.id = qd.loaiquyetdinh_id
              join qlsv_quyetdinh_nguoihoc n on n.qlsv_quyetdinh_id = qd.id
              left join daotao_tochucchuongtrinh ct on ct.id = n.daotao_tochucchuongtrinh_id
              left join daotao_khoadaotao kh on kh.id = ct.daotao_khoadaotao_id
              where (v_donvi is null or ct.daotao_khoaquanly_id = v_donvi)
                and (v_he is null or kh.daotao_hedaotao_id = v_he)
              ) where ky is not null)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select namhoc || '-' || (namhoc + 1) from kt) nam_hoc,
                   (select to_char(tu, 'dd/mm/yyyy') || ' - ' || to_char(den, 'dd/mm/yyyy') from kt) khoang_thoigian,
                   (select to_char(add_months(tu, -12), 'dd/mm/yyyy') || ' - ' || to_char(add_months(den, -12), 'dd/mm/yyyy') from kt) khoang_cungky,
                   ds.ma || case when ds.de_xuat = 1 then '.DEXUAT' end loai_ma,
                   upper(substr(replace(ds.ten, 'Quyết định ', ''), 1, 1)) || substr(replace(ds.ten, 'Quyết định ', ''), 2)
                     || case when ds.de_xuat = 1 then ' — đề xuất, chưa có số quyết định' end loai_quyetdinh,
                   ds.de_xuat,
                   count(distinct case when ds.ky = 1 then ds.qd_id end) so_qd,
                   count(distinct case when ds.ky = 1 then ds.sv end) so_sv,
                   count(distinct case when ds.ky = 2 then ds.qd_id end) so_qd_cungky,
                   count(distinct case when ds.ky = 2 then ds.sv end) so_sv_cungky_namtruoc,
                   count(distinct case when ds.ky = 1 then ds.sv end) - count(distinct case when ds.ky = 2 then ds.sv end) chenh_lech,
                   decode(ds.ma, 'QLSV.QD.THOIHOC', 1, 'QLSV.QD.BUOCTHOIHOC', 2, 'QLSV.QD.NGHIHOCTAMTHOI', 3,
                          'QLSV.QD.QUAYTROLAIHOCTAP', 4, 'QLSV.QD.QUAYTROLAIHOCTAP.TAMNGUNG', 4, 'QLSV.QD.CHUYENTRUONGDI', 5, 'QLSV.QD.CHUYENTRUONGDEN', 6,
                          'QLSV.QD.CHUYEN.KHOA.NGANH.LOP', 7, 'QLSV.QD.CHUYENLOP', 7, 'QLSV.QD.KYLUAT', 8, 'QLSV.QD.KHENTHUONG', 9,
                          'QLSV.QD.CONGNHANTOTNGHIEP', 10, 20) * 10 + ds.de_xuat thutu
            from ds
            group by ds.ma, ds.ten, ds.de_xuat
            order by thutu;
        ELSE
            ParamErr := 'Khong co khoi CTSV.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc CTSV.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_CTSV;
