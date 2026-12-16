with ky as (
             select t.id, t.namhoc, t.hocky, t.namhoc*10+t.hocky mk, t.namhoc||'_'||(t.namhoc+1)||'_'||t.hocky ten
             from daotao_thoigiandaotao t where t.hocky is not null and t.dothoc is null and t.thang is null),
            -- ky ket qua: ky chon; Tu dong (NULL) = ky chinh moi nhat da du diem — AICREATE_DB_KETQUA.MaKyKetQua; PCT_PHU_DIEM < 90 -> CHUA_DU_DIEM=1
            kq as (select  k.*, AICREATE_DB_KETQUA.PhuDiemKy(k.mk) pct_phu_diem,
               case when AICREATE_DB_KETQUA.PhuDiemKy(k.mk)<90 then 1 else 0 end chua_du_diem
             from ky k where k.mk=(select AICREATE_DB_KETQUA.MaKyKetQua(null) from dual)),
            kt as (select  * from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk < kq.mk order by k.mk desc) where rownum=1)
            , ds as (select  x.*, AICREATE_DB_KETQUA.PhuDiemKy(x.mk) pct_phu_diem
             from (select k.* from ky k, kq where k.hocky in (1,2) and k.mk <= kq.mk order by k.mk desc) x where rownum<=6),
            tgs as (select  tg.id, ds.mk from daotao_thoigiandaotao tg join ds on ds.namhoc=tg.namhoc and ds.hocky=tg.hocky),
            -- loc khoa: theo khoa quan ly SV (CTDT luu tren dong diem); khoa khong quan ly SV nao (vd Khoa Co ban) -> theo hoc phan khoa phu trach
            che as (select  case when null is null then 'TT'
               when exists (select 1 from daotao_tochucchuongtrinh c where c.daotao_khoaquanly_id=null) then 'SV' else 'HP' end loc from dual),
            cts as (select  ct.id from daotao_tochucchuongtrinh ct join daotao_khoadaotao kdt on kdt.id=ct.daotao_khoadaotao_id cross join che
             where (che.loc<>'SV' or ct.daotao_khoaquanly_id=null) and (null is null or kdt.daotao_hedaotao_id=null)),
            hps as (select  hp.id from daotao_hocphan hp cross join che where che.loc='HP' and hp.thuocbomon_id=null),
            cap as (
             select  tgs.mk, d.qlsv_nguoihoc_id, d.daotao_hocphan_id,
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
            select ds.ten ky, ds.ten || case when ds.pct_phu_diem<90 then ' (chưa đủ điểm)' end ky_nhan,
             case when ds.pct_phu_diem<90 then 1 else 0 end chua_du_diem, ds.pct_phu_diem, che.loc loc_theo,
             s.so_sv, t.luot luot_hoc_phan, t.ndat luot_dat, round(100*t.ndat/t.luot,1) pct_dat,
             round(t.sdiem/nullif(t.cdiem,0),2) diem_tb_he10, round(100*t.na/t.luot,1) pct_diem_a, round(100*t.n0/t.luot,1) pct_diem_0,
             t.luot_dk luot_hp_dieukien_khong_tinh
            from t join s on s.mk=t.mk join ds on ds.mk=t.mk cross join che
            where t.luot>0
            order by ds.mk
