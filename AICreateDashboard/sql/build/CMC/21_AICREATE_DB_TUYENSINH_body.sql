create or replace package body AICREATE_DB_TUYENSINH is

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
        IF ParamKhoi = 'CANHBAO' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            kt as (  -- khoan phi nhap hoc co dinh cua ke hoach (LPNH, LPSK, DPSV...; khong tinh hoc phi tinh tu dong)
              select distinct c.taichinh_cackhoanthu_id id
                from nhaphoc_cauhinh_tc c join taichinh_cackhoanthu k on k.id = c.taichinh_cackhoanthu_id
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1 and nvl(k.tinhphitudong,0) = 0
            ),
            ktnh as (  -- moi khoan thu thuoc cau hinh nhap hoc (ca hoc phi)
              select distinct c.taichinh_cackhoanthu_id id from nhaphoc_cauhinh_tc c
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1
            ),
            kynh as (  -- hoc ky nhap hoc (nam hoc + hoc ky cua ke hoach tuyen sinh), moi dot
              select tg.id from daotao_thoigiandaotao tg
               where (to_char(tg.namhoc), to_char(tg.hocky)) in (select kh.nam_hoc, kh.hoc_ky from kh)
            ),
            bb as (  -- loai ho so giay bat buoc cua ke hoach
              select distinct q.loaihoso_id from nhaphoc_quydinhhoso q join chung_dulieudanhmuc tc on tc.id = q.tinhchathoso_id
               where q.nhaphoc_kehoachnhaphoc_id in (select id from kh) and tc.ma = 'BB'
            ),
            pay as (
              select d.qlsv_nguoihoc_id pid, d.sotien, d.taichinh_cackhoanthu_id kt_id, d.daotao_thoigiandaotao_id tg_id, d.ngaytao,
                     d.nguoitao_id, d.hinhthucthu_id, d.kenhthu, d.chungtu_id
                from taichinh_danop d
               where d.sotien > 0 and nvl(d.khonghachtoan,0) = 0 and d.qlsv_nguoihoc_id in (select core_person_id from i)
              union all
              select r.qlsv_nguoihoc_id, r.sotien, r.taichinh_cackhoanthu_id, r.daotao_thoigiandaotao_id, r.ngaytao,
                     r.nguoitao_id, r.hinhthucthu_id, r.kenhthu, r.chungtu_id
                from taichinh_danop_rieng r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            nop as (  -- nguoi da nop le phi nhap hoc (khoan kt)
              select distinct pid from pay where kt_id in (select id from kt)
            ),
            nh as (select distinct core_person_id pid, daotao_khoadaotao_id kid, nhaphoc_coso_id from i where da_nh = 1),
            hsdu as (
              select h.qlsv_nguoihoc_id pid from nhaphoc_hoso h
               where h.qlsv_nguoihoc_id in (select pid from nh) and h.soluong > 0 and h.loaihoso_id in (select loaihoso_id from bb)
               group by h.qlsv_nguoihoc_id having count(distinct h.loaihoso_id) = (select count(*) from bb)
            ),
            lop as (
              select nh.pid, count(distinct c.daotao_lopquanly_id) so_lop, max(l.daotao_cosodaotao_id) coso_lop
                from nh join core_person_study_class c on c.core_person_id = nh.pid and nvl(c.is_active,1) = 1 and nvl(c.is_current,1) = 1
                join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                join daotao_tochucchuongtrinh t on t.id = l.daotao_tochucchuongtrinh_id and t.daotao_khoadaotao_id = nh.kid
               group by nh.pid
            ),
            lopk as (  -- lop quan ly cua khoa nhap hoc: si so hien hanh so voi so luong ke hoach
              select l.id, l.soluongkehoach,
                     (select count(distinct c.core_person_id) from core_person_study_class c
                       where c.daotao_lopquanly_id = l.id and nvl(c.is_active,1) = 1 and nvl(c.is_current,1) = 1) si_so
                from daotao_lopquanly l join daotao_tochucchuongtrinh t on t.id = l.daotao_tochucchuongtrinh_id
               where t.daotao_khoadaotao_id in (select distinct daotao_khoadaotao_id from i)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            ik as (select core_person_id from core_person_intake
                    where nhaphoc_kehoach_id in (select id from kh) and nvl(is_active,1) = 1 and core_person_id is not null),
            tt_nguon as (  -- ho so trung tuyen (con hieu luc) chua gan ban ghi nhap hoc
              select distinct n.id, n.core_person_id from ts_hoso_nguon n
                join ts_hoso_nguyenvong nv on nv.ts_hoso_nguon_id = n.id
                join ts_kehoach_dau_ra dr on dr.id = nv.ts_kehoach_dau_ra_id
                join daotao_tochucchuongtrinh t on t.id = dr.daotao_tochucchuongtrinh_id
               where n.ts_kehoach_tuyensinh_id in (select ts_id from kh)
                 and n.ketqua_code = 'TRUNGTUYEN' and nvl(n.is_active,1) = 1 and n.core_person_intake_id is null
                 and (v_he is null or dr.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            huy as (  -- nguoi huy sau nhap hoc: tien da nop / da hoan (moi khoan) theo tung nguoi
              select h.core_person_id pid,
                     nvl((select sum(d.sotien) from taichinh_danop d where d.qlsv_nguoihoc_id = h.core_person_id and d.sotien > 0 and nvl(d.khonghachtoan,0) = 0), 0)
                   + nvl((select sum(d.sotien) from taichinh_danop_rieng d where d.qlsv_nguoihoc_id = h.core_person_id and d.sotien > 0 and nvl(d.khonghachtoan,0) = 0), 0) nop,
                     nvl((select sum(r.sotien) from taichinh_rut r where r.qlsv_nguoihoc_id = h.core_person_id and r.sotien > 0 and nvl(r.khonghachtoan,0) = 0), 0) rut
                from i h where h.huy_nh = 1
            ),
            nh_hoan as (  -- SV dang hoc co phieu hoan le phi nhap hoc (khoan kt): tong hoan so voi tong da nop
              select r.qlsv_nguoihoc_id pid, sum(r.sotien) rut,
                     (select sum(p.sotien) from pay p where p.pid = r.qlsv_nguoihoc_id and p.kt_id in (select id from kt)) nop
                from taichinh_rut r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.taichinh_cackhoanthu_id in (select id from kt)
                 and r.qlsv_nguoihoc_id in (select pid from nh)
               group by r.qlsv_nguoihoc_id
            ),
            cb as (
              select 1 thu_tu, 'Trúng tuyển nhưng chưa chuyển sang nhập học' muc,
                     (select count(distinct t.core_person_id) from tt_nguon t where not exists (select 1 from ik where ik.core_person_id = t.core_person_id)) so_luong,
                     'cao' muc_do, 'Có kết quả trúng tuyển nhưng chưa có bản ghi nhập học' ghi_chu from dual
              union all select 2, 'Đã nộp lệ phí nhập học nhưng chưa nhập học',
                     (select count(*) from nop where not exists (select 1 from i where i.core_person_id = nop.pid and (i.da_nh = 1 or i.huy_nh = 1))),
                     'cao', 'Chưa tạo hồ sơ người học dù đã nộp lệ phí: kiểm tra phân lớp tự động. Không tính người đã hủy sau nhập học (xem 2 dòng "Hủy sau nhập học")' from dual
              union all select 3, 'Hủy sau nhập học: đã nộp tiền nhưng chưa được hoàn',
                     (select count(*) from huy where nop - rut > 0), 'cao', 'Dòng học đã hết hiệu lực nhưng chưa có phiếu hoàn: hoàn tiền hoặc ghi nhận giữ lại' from dual
              union all select 4, 'Đã nhập học nhưng chưa ghi nhận nộp lệ phí nhập học',
                     (select count(*) from nh where not exists (select 1 from nop where nop.pid = nh.pid)), 'trung bình', 'Miễn phí hoặc thu ngoài hệ thống' from dual
              union all select 5, 'SV đang học nhưng đã được hoàn toàn bộ lệ phí nhập học',
                     (select count(*) from nh_hoan where rut >= nvl(nop,0)), 'trung bình', 'Dòng học vẫn hiệu lực dù phiếu hoàn bằng toàn bộ lệ phí đã nộp: xác nhận SV còn học hay cần hủy. Không tính SV nộp trùng được hoàn phần thừa' from dual
              union all select 6, 'Đã tạo hồ sơ SV rồi bị hủy (dòng học hết hiệu lực)',
                     (select count(distinct core_person_id) from i where huy_nh = 1), 'trung bình', 'Rút hồ sơ / hủy nhập học sau khi cấp mã' from dual
              union all select 7, 'Hủy sau nhập học: đã được hoàn tiền',
                     (select count(*) from huy where rut > 0), 'thông tin', 'Người hủy có phiếu rút / hoàn tiền' from dual
              union all select 8, 'Tân SV được hoàn học phí',
                     (select count(distinct r.qlsv_nguoihoc_id) from taichinh_rut r join taichinh_cackhoanthu k on k.id = r.taichinh_cackhoanthu_id
                       where nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i) and nvl(k.tinhphitudong,0) = 1), 'thông tin', 'Theo phiếu rút / hoàn tiền (gồm cả người đã hủy)' from dual
              union all select 9, 'Đã nhập học nhưng thiếu hồ sơ giấy bắt buộc',
                     (select count(*) from nh where not exists (select 1 from hsdu where hsdu.pid = nh.pid)), 'trung bình', 'Thiếu ít nhất 1 loại hồ sơ "Bắt buộc"' from dual
              union all select 10, 'Đã nhập học nhưng chưa xác định cơ sở đào tạo',
                     (select count(*) from nh left join lop on lop.pid = nh.pid where lop.coso_lop is null and nh.nhaphoc_coso_id is null), 'thấp', 'Lớp không gắn cơ sở và hồ sơ nhập học chưa chọn cơ sở' from dual
              union all select 11, 'SV có từ 2 lớp quản lý hiện hành trở lên', (select count(*) from lop where so_lop > 1), 'trung bình', 'Cần rà soát lớp' from dual
              union all select 12, 'Lớp quản lý khóa mới vượt sĩ số kế hoạch', (select count(*) from lopk where soluongkehoach > 0 and si_so > soluongkehoach), 'thấp', 'Sĩ số hiện hành lớn hơn số lượng kế hoạch của lớp' from dual
              union all select 13, 'Lớp quản lý khóa mới chưa có SV', (select count(*) from lopk where si_so = 0), 'thấp', 'Lớp đã mở nhưng chưa có SV' from dual
              union all select 14, 'Hồ sơ trúng tuyển bị trùng (thí sinh đã có bản ghi nhập học khác)',
                     (select count(*) from tt_nguon t where exists (select 1 from ik where ik.core_person_id = t.core_person_id)), 'thấp', 'Chất lượng dữ liệu: nên vô hiệu hồ sơ trúng tuyển trùng' from dual
              union all select 15, 'Đã cấp mã SV nhưng chưa nhập học (chưa nộp phí, chưa vào lớp)',
                     (select count(distinct x.core_person_id) from i x join core_person p on p.id = x.core_person_id
                       where x.da_nh = 0 and x.huy_nh = 0 and p.current_employee_code is not null
                         and not exists (select 1 from core_person_study s where s.core_person_id = x.core_person_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1)),
                     'trung bình', 'Đã sinh mã SV và có tài khoản đăng nhập; cần xác nhận thí sinh còn nhập học hay bỏ' from dual
              union all select 16, 'Thí sinh trúng tuyển hiện là SV khóa cũ',
                     (select count(distinct x.core_person_id) from i x
                       where x.da_nh = 0 and exists (select 1 from core_person_study s where s.core_person_id = x.core_person_id
                                          and s.daotao_khoadaotao_id <> x.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1)),
                     'thông tin', 'Đã có hồ sơ người học ở khóa trước (thi lại / đổi ngành)' from dual
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ thu_tu, muc, so_luong, muc_do, ghi_chu from cb
             where exists (select 1 from i)
             order by thu_tu;
        ELSIF ParamKhoi = 'COCAU' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            lop as (  -- co so cua lop quan ly hien hanh thuoc khoa cua intake
              select x.core_person_id, max(l.daotao_cosodaotao_id) coso_lop
                from i x
                join core_person_study_class c on c.core_person_id = x.core_person_id and nvl(c.is_active,1) = 1 and nvl(c.is_current,1) = 1
                join daotao_lopquanly l on l.id = c.daotao_lopquanly_id
                join daotao_tochucchuongtrinh t on t.id = l.daotao_tochucchuongtrinh_id and t.daotao_khoadaotao_id = x.daotao_khoadaotao_id
               where x.da_nh = 1
               group by x.core_person_id
            ),
            cs as (
              select x.core_person_id, nvl(lop.coso_lop, x.nhaphoc_coso_id) coso_id
                from (select core_person_id, max(nhaphoc_coso_id) nhaphoc_coso_id from i where da_nh = 1 group by core_person_id) x
                left join lop on lop.core_person_id = x.core_person_id
            ),
            gt as (
              select x.core_person_id, max(x.da_nh) da_nh, max(p.gender_id) gender_id
                from i x left join core_person p on p.id = x.core_person_id group by x.core_person_id
            )
            select 'COSO' chieu, nvl(co.ten, 'Chưa xác định cơ sở') nhom, to_number(null) trung_tuyen, count(*) da_nhap_hoc
              from cs left join daotao_cosodaotao co on co.id = cs.coso_id
             group by nvl(co.ten, 'Chưa xác định cơ sở')
            union all
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ 'GIOITINH', nvl(d.ten, 'Chưa khai báo'), count(*), sum(gt.da_nh)
              from gt left join chung_dulieudanhmuc d on d.id = gt.gender_id
             group by nvl(d.ten, 'Chưa khai báo')
             order by 1, 4 desc;
        ELSIF ParamKhoi = 'HOSO_GIAY' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            qd as (
              select q.loaihoso_id, min(q.thutu) thutu, max(tc.ma) tinhchat_ma, max(tc.ten) tinhchat
                from nhaphoc_quydinhhoso q left join chung_dulieudanhmuc tc on tc.id = q.tinhchathoso_id
               where q.nhaphoc_kehoachnhaphoc_id in (select id from kh)
               group by q.loaihoso_id
            ),
            nh as (select distinct core_person_id from i where da_nh = 1),
            hs as (
              select distinct h.loaihoso_id, h.qlsv_nguoihoc_id pid from nhaphoc_hoso h
               where h.qlsv_nguoihoc_id in (select core_person_id from nh) and h.soluong > 0
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ qd.thutu, d.ten loai_ho_so,
                   case when qd.tinhchat_ma = 'BB' then 'Bắt buộc' else 'Tự chọn' end tinhchat,
                   nvl(trim(regexp_substr(d.ten, '^[^(:]+')), d.ten) nhan,
                   (select count(*) from nh) so_sv_nhap_hoc,
                   count(distinct hs.pid) da_nop,
                   (select count(*) from nh) - count(distinct hs.pid) chua_nop,
                   round(100 * count(distinct hs.pid) / nullif((select count(*) from nh),0), 1) ty_le_pct
              from qd left join chung_dulieudanhmuc d on d.id = qd.loaihoso_id
              left join hs on hs.loaihoso_id = qd.loaihoso_id
             where exists (select 1 from i)  -- khoa khong co CTDT trong ke hoach: 0 dong
             group by qd.thutu, d.ten, qd.tinhchat_ma
             order by case qd.tinhchat_ma when 'BB' then 0 else 1 end, qd.thutu;
        ELSIF ParamKhoi = 'KENH_THU' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            pay as (
              select d.qlsv_nguoihoc_id pid, d.sotien, d.taichinh_cackhoanthu_id kt_id, d.daotao_thoigiandaotao_id tg_id, d.ngaytao,
                     d.nguoitao_id, d.hinhthucthu_id, d.kenhthu, d.chungtu_id
                from taichinh_danop d
               where d.sotien > 0 and nvl(d.khonghachtoan,0) = 0 and d.qlsv_nguoihoc_id in (select core_person_id from i)
              union all
              select r.qlsv_nguoihoc_id, r.sotien, r.taichinh_cackhoanthu_id, r.daotao_thoigiandaotao_id, r.ngaytao,
                     r.nguoitao_id, r.hinhthucthu_id, r.kenhthu, r.chungtu_id
                from taichinh_danop_rieng r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            ct_ol as (  -- kenh gan theo CHUNG TU: chung tu co dong do tai khoan cong thanh toan lap -> moi dong cua chung tu thuoc kenh do
              select /*+ materialize */ d.chungtu_id, max(u.name) kenh_ct
                from taichinh_danop d join tbl_stu_user u on u.id = d.nguoitao_id
               where u.name in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK') and nvl(d.khonghachtoan,0) = 0
                 and d.chungtu_id in (select chungtu_id from pay where chungtu_id is not null)
               group by d.chungtu_id
            ),
            p as (  -- phan loai kenh thu: GIU DONG BO voi AICREATE_DB_TAICHINH.KENH_THU (cung bieu thuc CASE)
              select p.sotien, p.chungtu_id, p.pid,
                     case when (p.chungtu_id is null and p.hinhthucthu_id is null and p.kenhthu is null and nvl(u.name, '-') not in ('BIDV_ONLINE', 'VCB_ONLINE', 'VIETTINBANK')) then 'Kết chuyển tiền thừa kỳ trước (không có chứng từ)'
                          when coalesce(ct_ol.kenh_ct, u.name) = 'BIDV_ONLINE' then 'BIDV (trực tuyến / tại quầy BIDV)'
                          when coalesce(ct_ol.kenh_ct, u.name) = 'VCB_ONLINE' then 'Vietcombank trực tuyến'
                          when coalesce(ct_ol.kenh_ct, u.name) = 'VIETTINBANK' or p.kenhthu = 'VIETTINBANK' then 'VietinBank trực tuyến'
                          when p.kenhthu = 'CHEN_BU_THUCONG' then 'Bù trừ thủ công'
                          when h.ma = 'TM' then 'Tiền mặt tại quầy'
                          else 'Chuyển khoản do kế toán ghi nhận' end kenh
                from pay p
                left join tbl_stu_user u on u.id = p.nguoitao_id
                left join ct_ol on ct_ol.chungtu_id = p.chungtu_id
                left join chung_dulieudanhmuc h on h.id = p.hinhthucthu_id
            ),
            kc as (select nvl(sum(sotien), 0) tien, count(distinct pid) so_sv from p where kenh like 'Kết chuyển%')
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ kenh kenh_thu,
                   sum(sotien) tien_thu,
                   count(distinct chungtu_id) so_phieu_thu,
                   count(distinct pid) so_sv,
                   round(100 * ratio_to_report(sum(sotien)) over (), 1) ty_trong_pct,
                   (select tien from kc) tien_ket_chuyen,
                   (select so_sv from kc) so_sv_ket_chuyen
              from p
             where kenh not like 'Kết chuyển%'
             group by kenh
             order by tien_thu desc;
        ELSIF ParamKhoi = 'KPI' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            kt as (  -- khoan phi nhap hoc co dinh cua ke hoach (LPNH, LPSK, DPSV...; khong tinh hoc phi tinh tu dong)
              select distinct c.taichinh_cackhoanthu_id id
                from nhaphoc_cauhinh_tc c join taichinh_cackhoanthu k on k.id = c.taichinh_cackhoanthu_id
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1 and nvl(k.tinhphitudong,0) = 0
            ),
            ktnh as (  -- moi khoan thu thuoc cau hinh nhap hoc (ca hoc phi)
              select distinct c.taichinh_cackhoanthu_id id from nhaphoc_cauhinh_tc c
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1
            ),
            kynh as (  -- hoc ky nhap hoc (nam hoc + hoc ky cua ke hoach tuyen sinh), moi dot
              select tg.id from daotao_thoigiandaotao tg
               where (to_char(tg.namhoc), to_char(tg.hocky)) in (select kh.nam_hoc, kh.hoc_ky from kh)
            ),
            bb as (  -- loai ho so giay bat buoc cua ke hoach
              select distinct q.loaihoso_id from nhaphoc_quydinhhoso q join chung_dulieudanhmuc tc on tc.id = q.tinhchathoso_id
               where q.nhaphoc_kehoachnhaphoc_id in (select id from kh) and tc.ma = 'BB'
            ),
            pay as (
              select d.qlsv_nguoihoc_id pid, d.sotien, d.taichinh_cackhoanthu_id kt_id, d.daotao_thoigiandaotao_id tg_id, d.ngaytao,
                     d.nguoitao_id, d.hinhthucthu_id, d.kenhthu, d.chungtu_id
                from taichinh_danop d
               where d.sotien > 0 and nvl(d.khonghachtoan,0) = 0 and d.qlsv_nguoihoc_id in (select core_person_id from i)
              union all
              select r.qlsv_nguoihoc_id, r.sotien, r.taichinh_cackhoanthu_id, r.daotao_thoigiandaotao_id, r.ngaytao,
                     r.nguoitao_id, r.hinhthucthu_id, r.kenhthu, r.chungtu_id
                from taichinh_danop_rieng r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            khoa_nay as (select distinct daotao_khoadaotao_id id, daotao_hedaotao_id he from i),
            khoa_truoc as (  -- cung he, nam nhap hoc = nam khoa nay - 1
              select k.id from daotao_khoadaotao k
               where regexp_like(k.namnhaphoc, '^[0-9]{4}$')
                 and (k.daotao_hedaotao_id, to_number(k.namnhaphoc)) in
                     (select kn.he, to_number(k2.namnhaphoc) - 1 from khoa_nay kn join daotao_khoadaotao k2 on k2.id = kn.id
                       where regexp_like(k2.namnhaphoc, '^[0-9]{4}$'))
            ),
            sv_khoa as (  -- quy mo khoa: nguoi hoc co dong hoc chinh, con hieu luc, hien hanh (moi trang thai)
              select s.daotao_khoadaotao_id, count(distinct s.core_person_id) n
                from core_person_study s
                join core_person_study_track tr on tr.id = s.track_id and nvl(tr.is_primary,0) = 1
                join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
               where s.daotao_khoadaotao_id in (select id from khoa_nay union all select id from khoa_truoc)
                 and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
               group by s.daotao_khoadaotao_id
            ),
            agg as (
              select count(distinct core_person_id) trung_tuyen,
                     count(distinct case when da_nh = 1 then core_person_id end) da_nhap_hoc,
                     count(distinct case when huy_nh = 1 then core_person_id end) huy_sau_nhap_hoc
                from i
            ),
            hs as (
              select count(*) n from (
                select h.qlsv_nguoihoc_id from nhaphoc_hoso h
                 where h.qlsv_nguoihoc_id in (select core_person_id from i where da_nh = 1)
                   and h.soluong > 0 and h.loaihoso_id in (select loaihoso_id from bb)
                 group by h.qlsv_nguoihoc_id
                having count(distinct h.loaihoso_id) = (select count(*) from bb))
            ),
            tien as (
              select count(distinct case when kt_id in (select id from kt) then pid end) da_nop_phi_nh,
                     count(distinct pid) so_sv_nop_tien,
                     sum(sotien) tong_thu,
                     sum(case when kt_id in (select id from ktnh) and (tg_id is null or tg_id in (select id from kynh)) then sotien else 0 end) thu_ky_dau
                from pay
            ),
            rut0 as (
              select r.qlsv_nguoihoc_id pid, r.sotien
                from taichinh_rut r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            rut as (
              select count(distinct pid) so_sv_hoan_tra, sum(sotien) tien_hoan_tra from rut0
            ),
            huy as (  -- nguoi huy sau nhap hoc: tien da nop / da hoan (moi khoan) theo tung nguoi
              select h.core_person_id pid,
                     nvl((select sum(d.sotien) from taichinh_danop d where d.qlsv_nguoihoc_id = h.core_person_id and d.sotien > 0 and nvl(d.khonghachtoan,0) = 0), 0)
                   + nvl((select sum(d.sotien) from taichinh_danop_rieng d where d.qlsv_nguoihoc_id = h.core_person_id and d.sotien > 0 and nvl(d.khonghachtoan,0) = 0), 0) nop,
                     nvl((select sum(r.sotien) from taichinh_rut r where r.qlsv_nguoihoc_id = h.core_person_id and r.sotien > 0 and nvl(r.khonghachtoan,0) = 0), 0) rut
                from i h where h.huy_nh = 1
            ),
            huy_t as (
              select count(case when rut > 0 then 1 end) huy_da_hoan,
                     count(case when nop - rut > 0 then 1 end) huy_chua_hoan,
                     nvl(sum(greatest(nop - rut, 0)), 0) tien_huy_chua_hoan
                from huy
            ),
            chuyen as (  -- chi khi loc khoa: SV khoa moi doi sang / tu CTDT cua khoa khac sau nhap hoc
              select count(distinct case when s.khoa_ht = v_donvi and s.khoa_tt is null then s.pid end) chuyen_vao,
                     count(distinct case when s.khoa_ht <> v_donvi and s.khoa_tt is not null then s.pid end) chuyen_ra
                from (
                  select s.core_person_id pid, t.daotao_khoaquanly_id khoa_ht,
                         (select max(1) from i where i.core_person_id = s.core_person_id) khoa_tt
                    from core_person_study s
                    join core_person_study_track tr on tr.id = s.track_id and nvl(tr.is_primary,0) = 1
                    join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                   where v_donvi is not null
                     and s.daotao_khoadaotao_id in (select id from khoa_nay)
                     and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) s
            ),
            sk as (
              select (select sum(n) from sv_khoa where daotao_khoadaotao_id in (select id from khoa_nay))  nay,
                     (select sum(n) from sv_khoa where daotao_khoadaotao_id in (select id from khoa_truoc)) truoc
                from dual
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (select max(nam_tuyensinh) from kh) as nam_tuyensinh,
                   (select listagg(ten_kehoach, ', ') within group (order by ten_kehoach) from kh) as ke_hoach,
                   (select min(ngay_batdau) || ' – ' || max(ngay_ketthuc) from kh) as thoi_gian_ke_hoach,
                   (select listagg((case when k.makhoa like 'DHK%' then 'ĐH K' || substr(k.makhoa, 4) else k.makhoa end), ', ') within group (order by k.makhoa) from daotao_khoadaotao k where k.id in (select id from khoa_nay)) as khoa_nay,
                   (select listagg((case when k.makhoa like 'DHK%' then 'ĐH K' || substr(k.makhoa, 4) else k.makhoa end), ', ') within group (order by k.makhoa) from daotao_khoadaotao k where k.id in (select id from khoa_truoc)) as khoa_truoc,
                   (select max(nam_hoc) || '_' || (max(to_number(nam_hoc)) + 1) || '_' || max(hoc_ky) from kh) as hoc_ky_nhap_hoc,
                   a.trung_tuyen,
                   nvl(tn.da_nop_phi_nh,0) as da_nop_phi_nh,
                   round(100 * nvl(tn.da_nop_phi_nh,0) / nullif(a.trung_tuyen,0), 1) as ty_le_nop_phi_pct,
                   a.da_nhap_hoc,
                   round(100 * a.da_nhap_hoc / nullif(a.trung_tuyen,0), 1) as ty_le_nhap_hoc_pct,
                   a.huy_sau_nhap_hoc,
                   ht.huy_da_hoan as huy_da_hoan_tien,
                   ht.huy_chua_hoan as huy_da_nop_chua_hoan,
                   ht.tien_huy_chua_hoan,
                   hs.n as du_hoso_batbuoc,
                   round(100 * hs.n / nullif(a.da_nhap_hoc,0), 1) as ty_le_du_hoso_pct,
                   nvl(tn.thu_ky_dau,0) as thu_nhap_hoc_ky_dau,
                   nvl(tn.tong_thu,0) as tong_thu_tan_sv,
                   nvl(tn.tong_thu,0) - nvl(tn.thu_ky_dau,0) as thu_khac_tan_sv,
                   nvl(tn.so_sv_nop_tien,0) as so_sv_nop_tien,
                   nvl(rt.tien_hoan_tra,0) as tien_hoan_tra,
                   nvl(tn.tong_thu,0) - nvl(rt.tien_hoan_tra,0) as thuc_thu_rong,
                   nvl(rt.so_sv_hoan_tra,0) as so_sv_hoan_tra,
                   sk.nay  as sv_khoa_nay,
                   sk.truoc as sv_khoa_truoc,
                   round(100 * (sk.nay / nullif(sk.truoc,0) - 1), 1) as chenh_lech_khoa_truoc_pct,
                   case when v_donvi is not null then ch.chuyen_vao end as sv_chuyen_vao,
                   case when v_donvi is not null then ch.chuyen_ra end as sv_chuyen_ra
              from agg a cross join sk cross join hs cross join tien tn cross join rut rt cross join huy_t ht cross join chuyen ch
             where a.trung_tuyen > 0;
        ELSIF ParamKhoi = 'LOP_LAPDAY' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            lopk as (
              select l.id, l.ma, l.daotao_tochucchuongtrinh_id ct_id, t.daotao_khoaquanly_id khoaql, nvl(l.soluongkehoach,0) kh,
                     (select count(distinct c.core_person_id) from core_person_study_class c
                       where c.daotao_lopquanly_id = l.id and nvl(c.is_active,1) = 1 and nvl(c.is_current,1) = 1) si_so
                from daotao_lopquanly l join daotao_tochucchuongtrinh t on t.id = l.daotao_tochucchuongtrinh_id
               where t.daotao_khoadaotao_id in (select distinct daotao_khoadaotao_id from i)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ ct.machuongtrinh ma_ctdt, ct.tenchuongtrinh ten_ctdt, cc.ten khoa_quan_ly,
                   count(*) so_lop, sum(lopk.si_so) si_so, sum(lopk.kh) suc_chua_ke_hoach,
                   round(100 * sum(lopk.si_so) / nullif(sum(lopk.kh),0), 1) ty_le_lap_day_pct,
                   sum(case when lopk.kh > 0 and lopk.si_so > lopk.kh then 1 else 0 end) so_lop_vuot,
                   sum(case when lopk.si_so = 0 then 1 else 0 end) so_lop_trong,
                   min(lopk.si_so) si_so_lop_nho_nhat, max(lopk.si_so) si_so_lop_lon_nhat
              from lopk join daotao_tochucchuongtrinh ct on ct.id = lopk.ct_id
              left join daotao_cocautochuc cc on cc.id = lopk.khoaql
             group by ct.machuongtrinh, ct.tenchuongtrinh, cc.ten
             order by si_so desc;
        ELSIF ParamKhoi = 'NGHIAVU_TAICHINH' THEN
            OPEN rs FOR
            with kh as (
              select k.id, k.ten_kehoach, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            sv as (
              select distinct i.core_person_id id
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1 and nvl(i.is_study_created,0) = 1
                 and exists (select 1 from core_person_study s
                              where s.core_person_id = i.core_person_id and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1)
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            tg as (
              select tg.id from daotao_thoigiandaotao tg
               where (to_char(tg.namhoc), to_char(tg.hocky)) in (select nam_hoc, hoc_ky from kh)
            ),
            tgo as (select id, namhoc * 1000 + nvl(hocky, 1) * 100 + nvl(dothoc, 0) ord from daotao_thoigiandaotao),
            pn as (
              select p.qlsv_nguoihoc_id id, p.taichinh_cackhoanthu_id kt, p.daotao_thoigiandaotao_id tg, sum(p.sotien) v
                from taichinh_phainop p
               where nvl(p.khonghachtoan,0) = 0 and p.qlsv_nguoihoc_id in (select id from sv)
               group by p.qlsv_nguoihoc_id, p.taichinh_cackhoanthu_id, p.daotao_thoigiandaotao_id
            ),
            cr0 as (
              select id, kt, sum(v) cr from (
                select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien v from taichinh_danop where nvl(khonghachtoan,0) = 0
                union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, sotien from taichinh_mien
                union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, -sotien from taichinh_rut where nvl(khonghachtoan,0) = 0)
               where id in (select id from sv)
               group by id, kt
            ),
            cn as (  -- gach no FIFO theo (SV, khoan): tien nop + mien - hoan tru dan vao khoan phai nop cu nhat
              select x.id, x.kt, x.tg, greatest(0, x.cum - greatest(x.cr, x.cum - x.v)) con from (
                select pn.id, pn.kt, pn.tg, pn.v, greatest(nvl(cr0.cr,0),0) cr,
                       sum(pn.v) over (partition by pn.id, pn.kt order by nvl(o.ord,0), pn.tg rows unbounded preceding) cum
                  from pn left join cr0 on cr0.id = pn.id and cr0.kt = pn.kt
                  left join tgo o on o.id = pn.tg) x
            ),
            gd as (
              select qlsv_nguoihoc_id id, taichinh_cackhoanthu_id kt, sotien pn, 0 mi, 0 dn, 0 rut from taichinh_phainop
               where nvl(khonghachtoan,0) = 0 and daotao_thoigiandaotao_id in (select id from tg) and qlsv_nguoihoc_id in (select id from sv)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, sotien, 0, 0 from taichinh_mien
               where daotao_thoigiandaotao_id in (select id from tg) and qlsv_nguoihoc_id in (select id from sv)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, sotien, 0 from taichinh_danop
               where nvl(khonghachtoan,0) = 0 and daotao_thoigiandaotao_id in (select id from tg) and qlsv_nguoihoc_id in (select id from sv)
              union all select qlsv_nguoihoc_id, taichinh_cackhoanthu_id, 0, 0, 0, sotien from taichinh_rut
               where nvl(khonghachtoan,0) = 0 and daotao_thoigiandaotao_id in (select id from tg) and qlsv_nguoihoc_id in (select id from sv)
            ),
            s as (select id, sum(pn) pn, sum(mi) mi, sum(dn) dn, sum(rut) rut from gd group by id),
            c as (select id, sum(con) con from cn where tg in (select id from tg) group by id),
            nhan as (select a.ky, b.n from (select max(nam_hoc) || '_' || (max(to_number(nam_hoc)) + 1) || '_' || max(hoc_ky) ky from kh) a
                     cross join (select count(*) n from sv) b)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ max(nhan.ky) hoc_ky_nhap_hoc,
                   max(nhan.n) so_sv_nhap_hoc,
                   count(case when s.pn > 0 then 1 end) so_sv_phai_nop,
                   sum(s.pn) phai_thu,
                   sum(s.mi) mien_giam,
                   sum(s.dn) da_thu,
                   sum(s.rut) da_hoan_tra,
                   nvl(sum(c.con),0) con_no,
                   count(case when c.con > 0 then 1 end) so_sv_con_no,
                   count(case when s.pn > 0 then 1 end) - count(case when c.con > 0 then 1 end) so_sv_hoan_thanh,
                   round(100 * (sum(s.pn) - sum(s.mi) - nvl(sum(c.con),0)) / nullif(sum(s.pn) - sum(s.mi),0), 2) ty_le_hoan_thanh_pct,
                   round(100 * (count(case when s.pn > 0 then 1 end) - count(case when c.con > 0 then 1 end)) / nullif(count(case when s.pn > 0 then 1 end),0), 1) ty_le_sv_hoan_thanh_pct
              from s left join c on c.id = s.id cross join nhan  -- having: khong co SV da nhap hoc trong pham vi thi 0 dong
            having count(*) > 0;
        ELSIF ParamKhoi = 'PHEU' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            kt as (  -- khoan phi nhap hoc co dinh cua ke hoach (LPNH, LPSK, DPSV...; khong tinh hoc phi tinh tu dong)
              select distinct c.taichinh_cackhoanthu_id id
                from nhaphoc_cauhinh_tc c join taichinh_cackhoanthu k on k.id = c.taichinh_cackhoanthu_id
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1 and nvl(k.tinhphitudong,0) = 0
            ),
            ktnh as (  -- moi khoan thu thuoc cau hinh nhap hoc (ca hoc phi)
              select distinct c.taichinh_cackhoanthu_id id from nhaphoc_cauhinh_tc c
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1
            ),
            kynh as (  -- hoc ky nhap hoc (nam hoc + hoc ky cua ke hoach tuyen sinh), moi dot
              select tg.id from daotao_thoigiandaotao tg
               where (to_char(tg.namhoc), to_char(tg.hocky)) in (select kh.nam_hoc, kh.hoc_ky from kh)
            ),
            bb as (  -- loai ho so giay bat buoc cua ke hoach
              select distinct q.loaihoso_id from nhaphoc_quydinhhoso q join chung_dulieudanhmuc tc on tc.id = q.tinhchathoso_id
               where q.nhaphoc_kehoachnhaphoc_id in (select id from kh) and tc.ma = 'BB'
            ),
            pay as (
              select d.qlsv_nguoihoc_id pid, d.sotien, d.taichinh_cackhoanthu_id kt_id, d.daotao_thoigiandaotao_id tg_id, d.ngaytao,
                     d.nguoitao_id, d.hinhthucthu_id, d.kenhthu, d.chungtu_id
                from taichinh_danop d
               where d.sotien > 0 and nvl(d.khonghachtoan,0) = 0 and d.qlsv_nguoihoc_id in (select core_person_id from i)
              union all
              select r.qlsv_nguoihoc_id, r.sotien, r.taichinh_cackhoanthu_id, r.daotao_thoigiandaotao_id, r.ngaytao,
                     r.nguoitao_id, r.hinhthucthu_id, r.kenhthu, r.chungtu_id
                from taichinh_danop_rieng r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            nop as (  -- nguoi da nop le phi nhap hoc (khoan kt)
              select distinct pid from pay where kt_id in (select id from kt)
            ),
            hs as (
              select h.qlsv_nguoihoc_id pid, count(distinct case when h.loaihoso_id in (select loaihoso_id from bb) then h.loaihoso_id end) so_bb
                from nhaphoc_hoso h
               where h.qlsv_nguoihoc_id in (select core_person_id from i where da_nh = 1) and h.soluong > 0
               group by h.qlsv_nguoihoc_id
            ),
            st as (
              select 1 thu_tu, 'Trúng tuyển' buoc, (select count(distinct core_person_id) from i) so_luong,
                     'Thí sinh trong danh sách trúng tuyển đã chuyển sang nhập học' ghi_chu from dual
              union all select 2, 'Nộp lệ phí nhập học', (select count(*) from nop), 'Có phiếu nộp lệ phí nhập học / khám sức khỏe / đồng phục' from dual
              union all select 3, 'Đã nhập học', (select count(distinct core_person_id) from i where da_nh = 1), 'Đã tạo hồ sơ người học, còn hiệu lực ở khóa mới' from dual
              union all select 4, 'Đã nộp hồ sơ giấy', (select count(*) from hs), 'SV đã nhập học có ít nhất 1 loại hồ sơ giấy' from dual
              union all select 5, 'Đủ hồ sơ bắt buộc', (select count(*) from hs where so_bb = (select count(*) from bb) and so_bb > 0), 'Đủ tất cả loại hồ sơ "Bắt buộc" của kế hoạch' from dual
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ thu_tu, buoc, so_luong,
                   (select listagg(ten_kehoach, ', ') within group (order by ten_kehoach) from kh) ke_hoach,
                   (select max(nam_tuyensinh) from kh) nam_tuyen_sinh,
                   round(100 * so_luong / nullif(first_value(so_luong) over (order by thu_tu),0), 1) ty_le_so_voi_trung_tuyen_pct,
                   round(100 * so_luong / nullif(lag(so_luong) over (order by thu_tu),0), 1) ty_le_so_voi_buoc_truoc_pct,
                   ghi_chu
              from st
             where exists (select 1 from i)  -- khoa khong co CTDT trong ke hoach: tra 0 dong de hien chu 'empty'
             order by thu_tu;
        ELSIF ParamKhoi = 'QUYMO_KHOA' THEN
            OPEN rs FOR
            with kh as (
              select t.nam_tuyensinh, k.id
                from nh_kehoach_nhaphoc k join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            he as (  -- he dao tao cua ke hoach nhap hoc
              select distinct i.daotao_hedaotao_id id from core_person_intake i
               where i.nhaphoc_kehoach_id in (select id from kh) and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
            ),
            kd as (  -- 5 khoa gan nhat cua he, nam nhap hoc <= nam tuyen sinh
              select * from (
                select k.id, k.makhoa, k.tenkhoa, to_number(k.namnhaphoc) nam
                  from daotao_khoadaotao k
                 where k.daotao_hedaotao_id in (select id from he)
                   and regexp_like(k.namnhaphoc, '^[0-9]{4}$')
                   and to_number(k.namnhaphoc) <= (select max(to_number(nam_tuyensinh)) from kh)
                 order by to_number(k.namnhaphoc) desc)
               where rownum <= 5
            ),
            s as (
              select s.daotao_khoadaotao_id kid, s.core_person_id, dm.ma status_ma
                from core_person_study s
                join core_person_study_track tr on tr.id = s.track_id and nvl(tr.is_primary,0) = 1
                join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                left join chung_dulieudanhmuc dm on dm.id = s.study_status_id
               where s.daotao_khoadaotao_id in (select id from kd)
                 and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            g as (
              select kd.makhoa, kd.tenkhoa, kd.nam,
                     count(distinct s.core_person_id) tong_sv_khoa,
                     count(distinct case when s.status_ma  in ('DANGHOCCHUYENMONVATIENGANH', 'DANGHOCNENTANG', 'NORMAL') then s.core_person_id end) dang_hoc,
                     count(distinct case when s.status_ma  in ('REPEATE', 'TAMHOANHOCKY', 'TAMNGUNGBATBUOC') then s.core_person_id end) nghi_tam_thoi,
                     count(distinct case when s.status_ma  in ('GRADUATE') then s.core_person_id end) tot_nghiep,
                     count(distinct case when s.status_ma in ('DROPOUT', 'XOATEN','FORCEDROPOUT','__KHONG_CO_CHUYENTRUONGDI','XOATEN') then s.core_person_id end) da_roi_truong
                from kd left join s on s.kid = kd.id
               group by kd.makhoa, kd.tenkhoa, kd.nam
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ (case when makhoa like 'DHK%' then 'ĐH K' || substr(makhoa, 4) else makhoa end) || ' (' || nam || ')' khoa_hoc, makhoa, tenkhoa, nam nam_nhap_hoc,
                   tong_sv_khoa, dang_hoc, nghi_tam_thoi, tot_nghiep, da_roi_truong,
                   greatest(tong_sv_khoa - dang_hoc - nghi_tam_thoi - tot_nghiep - da_roi_truong, 0) trang_thai_khac,
                   round(100 * da_roi_truong / nullif(tong_sv_khoa,0), 1) ty_le_roi_truong_pct,
                   round(100 * (tong_sv_khoa / nullif(lag(tong_sv_khoa) over (order by nam),0) - 1), 1) tang_giam_pct
              from g
             where exists (select 1 from s)  -- khoa khong co SV o 5 khoa gan nhat: 0 dong
             order by nam;
        ELSIF ParamKhoi = 'THEO_KHOA' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            khoa_nay as (select distinct daotao_khoadaotao_id id, daotao_hedaotao_id he from i),
            khoa_truoc as (  -- cung he, nam nhap hoc = nam khoa nay - 1
              select k.id from daotao_khoadaotao k
               where regexp_like(k.namnhaphoc, '^[0-9]{4}$')
                 and (k.daotao_hedaotao_id, to_number(k.namnhaphoc)) in
                     (select kn.he, to_number(k2.namnhaphoc) - 1 from khoa_nay kn join daotao_khoadaotao k2 on k2.id = kn.id
                       where regexp_like(k2.namnhaphoc, '^[0-9]{4}$'))
            ),
            kk as (select id, 'NAY' ky from khoa_nay union all select id, 'TRUOC' from khoa_truoc),
            st as (  -- nguoi hoc thuc te (dong hoc chinh con hieu luc) theo khoa quan ly cua CTDT dang hoc
              select t.daotao_khoaquanly_id khoaql,
                     count(distinct case when kk.ky = 'NAY' then s.core_person_id end) sv_nay,
                     count(distinct case when kk.ky = 'TRUOC' then s.core_person_id end) sv_truoc
                from core_person_study s
                join kk on kk.id = s.daotao_khoadaotao_id
                join core_person_study_track tr on tr.id = s.track_id and nvl(tr.is_primary,0) = 1
                join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
               where nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
               group by t.daotao_khoaquanly_id
            ),
            nay as (  -- theo khoa cua CTDT trung tuyen (tren ban ghi nhap hoc)
              select i.khoaql,
                     count(distinct i.core_person_id) trung_tuyen,
                     count(distinct case when i.da_nh = 1 then i.core_person_id end) da_nhap_hoc,
                     count(distinct i.daotao_tochucchuongtrinh_id) so_ctdt
                from i group by i.khoaql
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(nay.khoaql, st.khoaql) donvi_id,
                   nvl(cc.ten, 'Chưa gán khoa quản lý') donvi_ten,
                   (select listagg(ten_kehoach, ', ') within group (order by ten_kehoach) from kh) ke_hoach,
                   (select max(nam_tuyensinh) from kh) nam_tuyen_sinh,
                   nvl(nay.trung_tuyen,0) trung_tuyen,
                   nvl(nay.da_nhap_hoc,0) da_nhap_hoc,
                   round(100 * nay.da_nhap_hoc / nullif(nay.trung_tuyen,0), 1) ty_le_nhap_hoc_pct,
                   nvl(st.sv_nay,0) sv_thuc_te_khoa_nay,
                   st.sv_truoc sv_khoa_truoc,
                   nvl(st.sv_nay,0) - nvl(st.sv_truoc,0) chenh_lech,
                   round(100 * (nvl(st.sv_nay,0) / nullif(st.sv_truoc,0) - 1), 1) chenh_lech_pct,
                   nvl(nay.so_ctdt,0) so_ctdt
              from nay full join st on st.khoaql = nay.khoaql
              left join daotao_cocautochuc cc on cc.id = nvl(nay.khoaql, st.khoaql)
             where nvl(nay.trung_tuyen,0) + nvl(st.sv_nay,0) > 0
             order by nvl(nay.da_nhap_hoc,0) desc, nvl(st.sv_nay,0) desc;
        ELSIF ParamKhoi = 'THEO_NGANH' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            khoa_nay as (select distinct daotao_khoadaotao_id id, daotao_hedaotao_id he from i),
            khoa_truoc as (  -- cung he, nam nhap hoc = nam khoa nay - 1
              select k.id from daotao_khoadaotao k
               where regexp_like(k.namnhaphoc, '^[0-9]{4}$')
                 and (k.daotao_hedaotao_id, to_number(k.namnhaphoc)) in
                     (select kn.he, to_number(k2.namnhaphoc) - 1 from khoa_nay kn join daotao_khoadaotao k2 on k2.id = kn.id
                       where regexp_like(k2.namnhaphoc, '^[0-9]{4}$'))
            ),
            kk as (select id, 'NAY' ky from khoa_nay union all select id, 'TRUOC' from khoa_truoc),
            st0 as (  -- nguoi hoc thuc te (dong hoc chinh con hieu luc) theo nganh tuyen sinh, CTDT + khoa quan ly cua CTDT dang hoc
              select kk.ky, n.ma nganh_ma, n.ten nganh_ten, t.daotao_khoaquanly_id khoaql, s.core_person_id pid,
                     upper(trim(t.tenchuongtrinh)) ct_key, trim(t.tenchuongtrinh) ct_ten
                from core_person_study s
                join kk on kk.id = s.daotao_khoadaotao_id
                join core_person_study_track tr on tr.id = s.track_id and nvl(tr.is_primary,0) = 1
                join daotao_tochucchuongtrinh t on t.id = s.daotao_tochucchuongtrinh_id
                join chung_dulieudanhmuc n on n.id = s.daotao_nganh_ts_id
               where nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1
            ),
            nmoi as (  -- nganh co SV khoa nay ma khoa truoc khong co
              select nganh_ma, max(nganh_ten) nganh_ten from st0 a
               where a.ky = 'NAY' and not exists (select 1 from st0 b where b.ky = 'TRUOC' and b.nganh_ma = a.nganh_ma)
               group by nganh_ma
            ),
            ngung as (  -- CTDT khoa truoc khong con o khoa nay trong cung nganh (da ngung hoac tach sang nganh khac)
              select a.nganh_ma, a.ct_key, max(a.ct_ten) ct_ten, count(distinct a.pid) n from st0 a
               where a.ky = 'TRUOC' and not exists (select 1 from st0 b where b.ky = 'NAY' and b.nganh_ma = a.nganh_ma and b.ct_key = a.ct_key)
               group by a.nganh_ma, a.ct_key
            ),
            tach as (  -- CTDT ngung ma ten chua ten nganh moi (vd "Quan tri Marketing" -> nganh Marketing): khoa truoc tinh cho nganh moi
              select g.nganh_ma nganh_cu, g.ct_key, g.ct_ten, g.n, max(m.nganh_ma) nganh_moi
                from ngung g join nmoi m on instr(g.ct_key, upper(trim(m.nganh_ten))) > 0 or instr(upper(trim(m.nganh_ten)), g.ct_key) > 0
               group by g.nganh_ma, g.ct_key, g.ct_ten, g.n
            ),
            st1 as (
              select a.ky, case when a.ky = 'TRUOC' then nvl(tc.nganh_moi, a.nganh_ma) else a.nganh_ma end nganh_ss,
                     a.nganh_ten, a.khoaql, a.pid
                from st0 a left join tach tc on a.ky = 'TRUOC' and tc.nganh_cu = a.nganh_ma and tc.ct_key = a.ct_key
            ),
            st as (
              select ky, nganh_ss nganh_ma, count(distinct pid) so_sv
                from st1 where (v_donvi is null or khoaql = v_donvi)
               group by ky, nganh_ss
            ),
            ten_nganh as (select nganh_ma, max(nganh_ten) nganh_ten from st0 group by nganh_ma),
            ghi_tach as (  -- ghi chu: nganh moi tach tu nganh cu / nganh cu bot CTDT da tach
              select nganh_moi nganh_ma,
                     'Tách từ ngành ' || listagg((select nganh_ten from ten_nganh x where x.nganh_ma = tach.nganh_cu), ', ') within group (order by ct_ten)
                     || ': cột Khóa trước = SV khóa trước học CTĐT ' || listagg(ct_ten || ' (' || n || ' SV)', ', ') within group (order by ct_ten) ghi_chu
                from tach group by nganh_moi
              union all
              select nganh_cu,
                     'Cột Khóa trước không tính ' || listagg('CTĐT ' || ct_ten || ' (' || n || ' SV)', ', ') within group (order by ct_ten)
                     || ' đã tách thành ngành ' || listagg((select nganh_ten from ten_nganh x where x.nganh_ma = tach.nganh_moi), ', ') within group (order by ct_ten)
                from tach group by nganh_cu
            ),
            kq_nganh as (  -- khoa quan ly chinh cua nganh (khoa co nhieu SV nhat)
              select nganh_ma, khoaql from (
                select nganh_ma, khoaql, row_number() over (partition by nganh_ma order by count(distinct pid) desc) rn
                  from st0 group by nganh_ma, khoaql) where rn = 1
            ),
            sk as (  -- so sanh theo khoa quan ly (khoa dang loc, hoac khoa chinh cua nganh)
              select khoaql, count(distinct case when ky = 'NAY' then pid end) nay, count(distinct case when ky = 'TRUOC' then pid end) truoc
                from st0 group by khoaql
            ),
            nay as (  -- theo nganh trung tuyen (nganh tren ban ghi nhap hoc)
              select nvl(n.ma, '-') nganh_ma, max(n.ten) nganh_ten,
                     count(distinct i.core_person_id) trung_tuyen,
                     count(distinct case when i.da_nh = 1 then i.core_person_id end) da_nhap_hoc
                from i left join chung_dulieudanhmuc n on n.id = i.daotao_nganh_ts_id
               group by nvl(n.ma, '-')
            ),
            ds as (select nganh_ma from nay union select nganh_ma from st where ky = 'NAY')
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ ds.nganh_ma,
                   nvl(coalesce(nay.nganh_ten, tn.nganh_ten), 'Chưa gán ngành') nganh_ten,
                   cc.ten khoa_quan_ly,
                   nvl(nay.trung_tuyen,0) trung_tuyen,
                   nvl(nay.da_nhap_hoc,0) da_nhap_hoc,
                   round(100 * nay.da_nhap_hoc / nullif(nay.trung_tuyen,0), 1) ty_le_nhap_hoc_pct,
                   nvl(sn.so_sv,0) sv_thuc_te_khoa_nay,
                   st2.so_sv sv_khoa_truoc,
                   round(100 * (nvl(sn.so_sv,0) / nullif(st2.so_sv,0) - 1), 1) chenh_lech_pct,
                   round(100 * (sk.nay / nullif(sk.truoc,0) - 1), 1) chenh_lech_khoa_pct,
                   case when (select count(*) from tach where tach.nganh_moi = ds.nganh_ma) > 0 then 'TACH'
                        when (select count(*) from nmoi where nmoi.nganh_ma = ds.nganh_ma) > 0 then 'MOI' end loai_nganh,
                   case when gt.ghi_chu is not null then gt.ghi_chu
                        when (select count(*) from nmoi where nmoi.nganh_ma = ds.nganh_ma) > 0 then 'Ngành mới mở năm nay: khóa trước không có SV học ngành / CTĐT tương ứng'
                        when st2.so_sv is null then 'Khoa đang chọn không có SV khóa trước ở ngành này (CTĐT khóa trước do khoa khác quản lý)'
                   end ghi_chu
              from ds
              left join nay on nay.nganh_ma = ds.nganh_ma
              left join ten_nganh tn on tn.nganh_ma = ds.nganh_ma
              left join st sn  on sn.ky = 'NAY'   and sn.nganh_ma = ds.nganh_ma
              left join st st2 on st2.ky = 'TRUOC' and st2.nganh_ma = ds.nganh_ma
              left join kq_nganh kq on kq.nganh_ma = ds.nganh_ma
              left join sk on sk.khoaql = nvl(v_donvi, kq.khoaql)
              left join daotao_cocautochuc cc on cc.id = nvl(v_donvi, kq.khoaql)
              left join (select nganh_ma, max(ghi_chu) ghi_chu from ghi_tach group by nganh_ma) gt on gt.nganh_ma = ds.nganh_ma
             order by nvl(nay.da_nhap_hoc,0) desc, nvl(sn.so_sv,0) desc;
        ELSIF ParamKhoi = 'THU_KHOAN' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            kt as (  -- khoan phi nhap hoc co dinh cua ke hoach (LPNH, LPSK, DPSV...; khong tinh hoc phi tinh tu dong)
              select distinct c.taichinh_cackhoanthu_id id
                from nhaphoc_cauhinh_tc c join taichinh_cackhoanthu k on k.id = c.taichinh_cackhoanthu_id
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1 and nvl(k.tinhphitudong,0) = 0
            ),
            ktnh as (  -- moi khoan thu thuoc cau hinh nhap hoc (ca hoc phi)
              select distinct c.taichinh_cackhoanthu_id id from nhaphoc_cauhinh_tc c
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1
            ),
            kynh as (  -- hoc ky nhap hoc (nam hoc + hoc ky cua ke hoach tuyen sinh), moi dot
              select tg.id from daotao_thoigiandaotao tg
               where (to_char(tg.namhoc), to_char(tg.hocky)) in (select kh.nam_hoc, kh.hoc_ky from kh)
            ),
            pay as (
              select d.qlsv_nguoihoc_id pid, d.sotien, d.taichinh_cackhoanthu_id kt_id, d.daotao_thoigiandaotao_id tg_id, d.ngaytao,
                     d.nguoitao_id, d.hinhthucthu_id, d.kenhthu, d.chungtu_id
                from taichinh_danop d
               where d.sotien > 0 and nvl(d.khonghachtoan,0) = 0 and d.qlsv_nguoihoc_id in (select core_person_id from i)
              union all
              select r.qlsv_nguoihoc_id, r.sotien, r.taichinh_cackhoanthu_id, r.daotao_thoigiandaotao_id, r.ngaytao,
                     r.nguoitao_id, r.hinhthucthu_id, r.kenhthu, r.chungtu_id
                from taichinh_danop_rieng r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            rut as (
              select r.taichinh_cackhoanthu_id kt_id, count(distinct r.qlsv_nguoihoc_id) sv_rut, sum(r.sotien) tien_rut
                from taichinh_rut r where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
               group by r.taichinh_cackhoanthu_id
            ),
            g as (
              select p.kt_id, count(distinct p.pid) so_sv, count(*) so_giao_dich, sum(p.sotien) so_tien,
                     sum(case when p.kt_id in (select id from ktnh) and (p.tg_id is null or p.tg_id in (select id from kynh)) then p.sotien else 0 end) tien_nhap_hoc_ky_dau
                from pay p group by p.kt_id
            )
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ nvl(k.ma, '-') khoan_ma, nvl(trim(k.ten), 'Chưa xác định khoản thu') khoan_ten,
                   case when g.kt_id in (select id from ktnh) then 1 else 0 end la_khoan_nhap_hoc,
                   case when g.kt_id in (select id from ktnh) then 'Khoản nhập học' else 'Khoản khác' end nhom_khoan,
                   g.so_sv, g.so_giao_dich, g.so_tien, g.tien_nhap_hoc_ky_dau,
                   g.so_tien - g.tien_nhap_hoc_ky_dau tien_khac,
                   round(100 * ratio_to_report(g.so_tien) over (), 1) ty_trong_pct,
                   nvl(rut.sv_rut,0) sv_rut, nvl(rut.tien_rut,0) tien_rut
              from g left join taichinh_cackhoanthu k on k.id = g.kt_id
              left join rut on rut.kt_id = g.kt_id
             order by g.so_tien desc;
        ELSIF ParamKhoi = 'TIENDO_TUAN' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            kt as (  -- khoan phi nhap hoc co dinh cua ke hoach (LPNH, LPSK, DPSV...; khong tinh hoc phi tinh tu dong)
              select distinct c.taichinh_cackhoanthu_id id
                from nhaphoc_cauhinh_tc c join taichinh_cackhoanthu k on k.id = c.taichinh_cackhoanthu_id
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1 and nvl(k.tinhphitudong,0) = 0
            ),
            ktnh as (  -- moi khoan thu thuoc cau hinh nhap hoc (ca hoc phi)
              select distinct c.taichinh_cackhoanthu_id id from nhaphoc_cauhinh_tc c
               where c.nh_kehoach_nhaphoc_id in (select id from kh) and nvl(c.is_active,1) = 1
            ),
            kynh as (  -- hoc ky nhap hoc (nam hoc + hoc ky cua ke hoach tuyen sinh), moi dot
              select tg.id from daotao_thoigiandaotao tg
               where (to_char(tg.namhoc), to_char(tg.hocky)) in (select kh.nam_hoc, kh.hoc_ky from kh)
            ),
            pay as (
              select d.qlsv_nguoihoc_id pid, d.sotien, d.taichinh_cackhoanthu_id kt_id, d.daotao_thoigiandaotao_id tg_id, d.ngaytao,
                     d.nguoitao_id, d.hinhthucthu_id, d.kenhthu, d.chungtu_id
                from taichinh_danop d
               where d.sotien > 0 and nvl(d.khonghachtoan,0) = 0 and d.qlsv_nguoihoc_id in (select core_person_id from i)
              union all
              select r.qlsv_nguoihoc_id, r.sotien, r.taichinh_cackhoanthu_id, r.daotao_thoigiandaotao_id, r.ngaytao,
                     r.nguoitao_id, r.hinhthucthu_id, r.kenhthu, r.chungtu_id
                from taichinh_danop_rieng r
               where r.sotien > 0 and nvl(r.khonghachtoan,0) = 0 and r.qlsv_nguoihoc_id in (select core_person_id from i)
            ),
            p as (
              select pid, to_date(substr(ngaytao,1,8),'yyyymmdd') ngay, sotien, kt_id, tg_id from pay where regexp_like(ngaytao, '^[0-9]{8}')
            ),
            nop as (select pid, min(ngay) ngay from p where kt_id in (select id from kt) group by pid),
            nh as (
              select x.core_person_id pid, min(to_date(substr(x.ngay_phan_lop,1,8),'yyyymmdd')) ngay
                from nhaphoc_xulynhaphoc x
               where x.core_person_intake_id in (select intake_id from i where da_nh = 1)
                 and regexp_like(x.ngay_phan_lop, '^[0-9]{8}')
               group by x.core_person_id
            ),
            mo as (
              select trunc(least(nvl((select min(case when regexp_like(ngay_batdau, '^[0-9]{2}/[0-9]{2}/[0-9]{4}') then to_date(substr(ngay_batdau,1,10),'dd/mm/yyyy') end) from kh), sysdate),
                                 nvl((select min(ngay) from nop), sysdate), nvl((select min(ngay) from nh), sysdate)), 'IW') tu,
                     trunc(least(sysdate, greatest(nvl((select max(ngay) from p), date '2000-01-01'), nvl((select max(ngay) from nh), date '2000-01-01'))), 'IW') den
                from dual
            ),
            tuan as (
              select mo.tu + 7 * (level - 1) tuan from mo where mo.den >= mo.tu connect by level <= trunc((mo.den - mo.tu) / 7) + 1
            ),
            ev as (  -- su kien tinh vao tuan; khoan nop truoc tuan dau duoc gop vao tuan dau
              select greatest(trunc(ngay,'IW'), (select tu from mo)) tuan, 1 nop, 0 nh, 0 tien, 0 tien_kd from nop
              union all select greatest(trunc(ngay,'IW'), (select tu from mo)), 0, 1, 0, 0 from nh
              union all select greatest(trunc(ngay,'IW'), (select tu from mo)), 0, 0, sotien,
                               case when kt_id in (select id from ktnh) and (tg_id is null or tg_id in (select id from kynh)) then sotien else 0 end
                          from p
            ),
            w as (select tuan, sum(nop) nop, sum(nh) nh, sum(tien) tien, sum(tien_kd) tien_kd from ev group by tuan)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ to_char(t.tuan,'dd/mm/yyyy') tu_ngay,
                   to_char(t.tuan,'dd/mm') || '–' || to_char(t.tuan + 6,'dd/mm/yyyy') tuan,
                   nvl(w.nop,0) nop_phi_moi,
                   nvl(w.nh,0) nhap_hoc_moi,
                   nvl(w.tien,0) tien_thu_tuan,
                   nvl(w.tien_kd,0) tien_nhap_hoc_ky_dau_tuan,
                   sum(nvl(w.nop,0)) over (order by t.tuan) luy_ke_nop_phi,
                   sum(nvl(w.nh,0)) over (order by t.tuan) luy_ke_nhap_hoc,
                   sum(nvl(w.tien_kd,0)) over (order by t.tuan) luy_ke_thu_ky_dau,
                   sum(nvl(w.tien,0)) over (order by t.tuan) luy_ke_tong_thu
              from tuan t left join w on w.tuan = t.tuan
             order by t.tuan;
        ELSIF ParamKhoi = 'TINH_THANH' THEN
            OPEN rs FOR
            with kh as (  -- ke hoach nhap hoc dang xem: nam tuyen sinh = 4 ky tu dau v_namhoc, NULL = nam moi nhat co ke hoach hieu luc
              select k.id, k.ten_kehoach, k.ngay_batdau, k.ngay_ketthuc, t.nam_tuyensinh, substr(t.nam_hoc,1,4) nam_hoc, t.hoc_ky, t.id ts_id
                from nh_kehoach_nhaphoc k
                join ts_kehoach_tuyensinh t on t.id = k.ts_kehoach_tuyensinh_id
               where nvl(k.is_active,1) = 1
                 and t.nam_tuyensinh = nvl(substr(v_namhoc,1,4),
                       (select max(t2.nam_tuyensinh) from ts_kehoach_tuyensinh t2
                          join nh_kehoach_nhaphoc k2 on k2.ts_kehoach_tuyensinh_id = t2.id
                         where nvl(k2.is_active,1) = 1))
            ),
            i as (  -- ban ghi nhap hoc (1 dong / thi sinh trung tuyen) cua ke hoach; khoa = khoa quan ly CTDT trung tuyen
              select i.id intake_id, i.core_person_id, i.daotao_hedaotao_id, i.daotao_khoadaotao_id, i.daotao_tochucchuongtrinh_id,
                     i.daotao_nganh_ts_id, i.nhaphoc_coso_id,
                     case when nvl(i.is_study_created,0) = 1
                           and exists (select 1 from core_person_study s
                                        where s.core_person_id = i.core_person_id
                                          and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                          and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end da_nh,
                     case when nvl(i.is_study_created,0) = 1
                           and not exists (select 1 from core_person_study s
                                            where s.core_person_id = i.core_person_id
                                              and s.daotao_khoadaotao_id = i.daotao_khoadaotao_id
                                              and nvl(s.is_active,1) = 1 and nvl(s.is_current,1) = 1) then 1 else 0 end huy_nh,
                     t.daotao_khoaquanly_id khoaql
                from core_person_intake i
                join daotao_tochucchuongtrinh t on t.id = i.daotao_tochucchuongtrinh_id
               where i.nhaphoc_kehoach_id in (select id from kh)
                 and nvl(i.is_active,1) = 1
                 and (v_he is null or i.daotao_hedaotao_id = v_he)
                 and (v_donvi is null or t.daotao_khoaquanly_id = v_donvi)
            ),
            tinh as (  -- danh muc tinh/thanh (ma 2 so = ma don vi hanh chinh cap tinh, trung chu so 2-3 cua CCCD 12 so)
              select d.ma, max(d.ten) ten from chung_dulieudanhmuc d
                join chung_tendanhmuc t on t.id = d.chung_tendanhmuc_id
               where t.madanhmuc = 'CHUN.DMTT' and length(d.ma) = 2
               group by d.ma
            ),
            c as (
              select x.core_person_id, max(x.da_nh) da_nh,
                     (select max(pi.identifier_no) from person_identifier pi
                       where pi.person_id = x.core_person_id and nvl(pi.is_primary,0) = 1 and nvl(pi.is_active,1) = 1) cccd
                from i x group by x.core_person_id
            ),
            g as (
              select nvl(tinh.ten, 'Không xác định (thiếu / sai CCCD)') tinh_thanh,
                     count(*) trung_tuyen, sum(c.da_nh) da_nhap_hoc
                from c left join tinh on regexp_like(c.cccd, '^0[0-9]{11}$') and tinh.ma = substr(c.cccd, 2, 2)
               group by nvl(tinh.ten, 'Không xác định (thiếu / sai CCCD)')
            ),
            r as (select g.*, row_number() over (order by da_nhap_hoc desc, trung_tuyen desc) rn from g)
            select /*+ OPTIMIZER_FEATURES_ENABLE('10.2.0.4') */ case when rn <= 15 then tinh_thanh else 'Tỉnh/thành khác' end tinh_thanh,
                   sum(trung_tuyen) trung_tuyen, sum(da_nhap_hoc) da_nhap_hoc,
                   round(100 * sum(da_nhap_hoc) / nullif(sum(trung_tuyen),0), 1) ty_le_nhap_hoc_pct,
                   round(100 * sum(da_nhap_hoc) / nullif(max(tong_nh),0), 1) ty_trong_pct
              from (select r.*, sum(da_nhap_hoc) over () tong_nh from r) r
             group by case when rn <= 15 then tinh_thanh else 'Tỉnh/thành khác' end
             order by case when min(rn) <= 15 then 0 else 1 end, min(rn);
        ELSE
            ParamErr := 'Khong co khoi TUYENSINH.' || ParamKhoi;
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
        ParamErr := 'Khong co bo loc TUYENSINH.' || ParamLoai;
        OPEN rs FOR SELECT NULL AS ID, NULL AS TEN, 0 AS MACDINH FROM dual WHERE 1 = 0;
    END;

end AICREATE_DB_TUYENSINH;
