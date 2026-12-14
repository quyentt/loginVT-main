/* Dashboard Nhân sự & khối lượng giảng dạy (vai trò ApisNhanSu, NS2026, KCCTCNS, ApisTKGG). Dữ liệu: AICREATE_DB_NHANSU (chỉ đọc). 2026-12-11 */
(function () {
  var NGUON_NS = 'Hồ sơ cán bộ (NHANSU_HOSOCANBO_V2), quan hệ lao động (CORE_EMPLOYMENT), học hàm / học vị (PERSON_ACADEMIC_RANK, PERSON_EDUCATION)';
  var NGUON_TKB = 'Thời khóa biểu: lớp học phần, lịch học, giảng viên của lịch (TKB_LOPMONHOC, TKB_LICHHOC, TKB_LICHHOCGIAOVIEN, TKB_PCLOPHOCPHANGIAOVIEN)';
  var NGUON_KL = 'Kế hoạch khối lượng giảng dạy: buổi giảng × giảng viên có giờ chuẩn (KLGD_DULIEU_LICHGIANG) — cùng nguồn màn Tính khối lượng giờ giảng';
  var DEF_GV = 'Giảng viên cơ hữu / thỉnh giảng theo quan hệ lao động đang hiệu lực trong hồ sơ (danh mục OFFICIAL "cơ hữu" / VISITING_LECTURER "thỉnh giảng"). Danh mục này là loại quan hệ lao động chung, không ghi chức danh giảng viên. Cán bộ không có quan hệ lao động cơ hữu / thỉnh giảng tính là "cán bộ khác" (hành chính, phục vụ, hoặc giảng viên chưa khai quan hệ lao động — ví dụ hồ sơ mã TG…).';
  var DEF_COLICH = '"Có lịch giảng 2 học kỳ gần nhất" = có tên trên lịch học hoặc phân công giảng viên (cấp lớp, hoặc theo khoảng thời gian chưa có lịch) của lớp học phần ở học kỳ hiện tại hoặc học kỳ chính liền trước — không tính lớp đã xóa / ghi hủy.';
  function n0(v) { return v === null || v === undefined || v === '' ? '–' : Math.round(Number(v)).toLocaleString('vi-VN'); }
  function d1(v) { return v === null || v === undefined || v === '' ? '–' : (Math.round(Number(v) * 10) / 10).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function pctTxt(v) { return v === null || v === undefined || v === '' ? '–' : (Math.round(Number(v) * 10) / 10).toString().replace('.', ',') + '%'; }
  function sum(rows, col, pred) { return rows.reduce(function (a, r) { return a + (pred && !pred(r) ? 0 : Number(r[col]) || 0); }, 0); }
  function denNgay(rows) { var p = rows.length ? rows[0].PHAM_VI_TONG_HOP || '' : '', m = p.match(/(\d{2}\/\d{2}\/\d{4})\s*$/); return m ? m[1] : ''; }
  function maxBy(rows, col) { return rows.reduce(function (a, r) { return a === null || (Number(r[col]) || 0) > (Number(a[col]) || 0) ? r : a; }, null); }

  AIDB.register({
    key: 'NHANSU',
    viec: [
      { khoi: 'NHANSU.KPI_GIANGDAY', col: 'SO_LOP_CO_SV_CHUA_CO_GV', label: 'lớp học phần có sinh viên nhưng chưa có giảng viên', muc: 'do', den: 'NHANSU.LOP_CHUA_GV', link: '/modules/hoatdong/html/phangiangvien.html',
        sub: function (r) { return 'Học kỳ ' + r.HOCKY; } },
      { khoi: 'NHANSU.KPI_KHOILUONG', col: 'BUOI_CAN_RA_SOAT', label: 'buổi dạy chưa tính được giờ chuẩn', muc: 'vang', link: '/modules/kehoach/html/lophocphan.html',
        sub: function (r, f) { return f.num(r.BUOI_CHUA_CO_GIO_CHUAN) + ' buổi chưa có giờ chuẩn · ' + f.num(r.BUOI_LOI_CONG_THUC) + ' buổi lỗi công thức'; } },
      { khoi: 'NHANSU.KPI_GIANGDAY', col: 'SO_GV_CHUA_CO_QHLD', label: 'giảng viên đứng lớp chưa có hồ sơ quan hệ lao động', muc: 'vang',
        sub: 'Chưa xếp được là cơ hữu hay thỉnh giảng' }
    ],
    title: 'Tổng quan Nhân sự & Khối lượng giảng dạy',
    subtitle: 'Đội ngũ cán bộ – giảng viên, hoạt động giảng dạy theo thời khóa biểu và giờ chuẩn giảng dạy',
    filters: ['HOCKY', 'DONVI'],
    filterNote: 'Học kỳ áp cho giảng dạy và giờ chuẩn (đội ngũ là số hiện tại). Khoa: đội ngũ theo hồ sơ cán bộ · giảng dạy và đổi lịch theo khoa quản lý học phần · giờ chuẩn theo khoa của giảng viên',
    footer: 'Cán bộ đang làm việc = hồ sơ còn hiệu lực, có mã số, tình trạng "Đang làm việc" hoặc chưa ghi tình trạng (không tính tài khoản quản trị). Cơ hữu / thỉnh giảng lấy theo quan hệ lao động khai ngày 08/12/2026 (hiệu lực từ 01/01/2026). Lớp học phần không tính lớp đã xóa hoặc ghi "HỦY LỚP" / "Lớp xóa" trong tên; sĩ số = sinh viên đăng ký còn hiệu lực đã trừ rút học phần (cùng cách tính trang Đào tạo). Số buổi giảng tính từ lịch học theo thứ trong khoảng ngày của thời khóa biểu (cùng cách sinh ngày của màn Lịch giảng); lịch đổi đã duyệt được ghi thẳng vào thời khóa biểu, nên số buổi là số sau khi đổi lịch. Giờ chuẩn chỉ gồm phần kế hoạch khối lượng đã tổng hợp (ghi rõ kế hoạch và khoảng ngày). Trường chưa khai định mức giờ chuẩn nên trang chưa đánh giá vượt giờ / thiếu giờ.',
    sections: [
      {
        title: 'Đội ngũ cán bộ – giảng viên', note: 'số liệu hồ sơ tại ngày hôm nay, không phụ thuộc bộ lọc học kỳ · "có lịch giảng" xét học kỳ hiện tại và học kỳ chính liền trước',
        blocks: [{
          khoi: 'NHANSU.KPI_DOINGU', viz: 'kpis', nguon: NGUON_NS,
          items: [
            { col: 'TONG_CANBO', label: 'Nhân sự trên hệ thống (gồm GV thỉnh giảng)', icon: 'users', fmt: 'num', hero: true,
              sub: function (r, f) { return f.num(r.GV_COHUU) + ' cơ hữu · ' + f.num(r.GV_THINHGIANG) + ' thỉnh giảng · ' + f.num(r.CANBO_KHAC) + ' cán bộ khác' + (Number(r.GV_MA_TG_CHUA_KHAI_QHLD) > 0 ? ' (có ' + f.num(r.GV_MA_TG_CHUA_KHAI_QHLD) + ' hồ sơ mã TG chưa khai QHLĐ)' : '') + ' · không tính thỉnh giảng: ' + f.num(r.CANBO_KHONG_TINH_THINHGIANG); },
              def: 'Số hồ sơ cán bộ đang làm việc (hồ sơ hiệu lực, có mã số, tình trạng Đang làm việc hoặc chưa ghi), gồm cả giảng viên thỉnh giảng — không phải số cán bộ biên chế / hợp đồng của trường. Số cán bộ của trường (không tính thỉnh giảng) = cơ hữu + cán bộ khác. "Cán bộ khác" có lẫn hồ sơ mã TG… (giảng viên thỉnh giảng chưa khai quan hệ lao động) và một số hồ sơ chưa khai quan hệ lao động nhưng có lịch giảng, nên không nên đọc là toàn bộ khối hành chính. ' + DEF_GV },
            { col: 'GV_COHUU', label: 'Giảng viên cơ hữu (theo hồ sơ QHLĐ)', icon: 'user', fmt: 'num', meter: 'TYLE_COHUU_CO_LICH_PCT',
              sub: function (r, f) { return 'Trong đó ' + f.num(r.GV_COHUU_CO_LICH_2HK) + ' người (' + pctTxt(r.TYLE_COHUU_CO_LICH_PCT) + ') có lịch giảng ' + (r.HK_GAN_NHAT || '2 học kỳ gần nhất') + ' · chiếm ' + pctTxt(r.TYLE_COHUU_PCT) + ' tổng GV'; },
              def: 'Hồ sơ có quan hệ lao động loại cơ hữu (OFFICIAL) đang hiệu lực — là số trên hồ sơ, gồm cả người chưa có lịch giảng, chưa phải đội ngũ đang đứng lớp. Thanh = tỉ lệ có lịch giảng 2 học kỳ gần nhất. ' + DEF_COLICH },
            { col: 'GV_THINHGIANG', label: 'Giảng viên thỉnh giảng', icon: 'user', fmt: 'num',
              sub: function (r, f) { return f.num(r.GV_THINHGIANG_CO_LICH_2HK) + ' có lịch giảng 2 HK gần nhất · ' + f.num(r.TS_TRO_LEN_THINHGIANG) + ' TS trở lên'; },
              def: 'Hồ sơ có quan hệ lao động loại thỉnh giảng (VISITING_LECTURER) đang hiệu lực. ' + DEF_COLICH },
            { col: 'TYLE_TS_TRO_LEN_COHUU', label: 'Tiến sĩ trở lên / GV cơ hữu (hồ sơ)', icon: 'award', fmt: 'pct', meter: 'TYLE_TS_TRO_LEN_COHUU',
              sub: function (r, f) { return f.num(r.GS_COHUU) + ' GS · ' + f.num(r.PGS_COHUU) + ' PGS · ' + f.num(r.TS_COHUU) + ' TS (' + f.num(r.TS_TRO_LEN_COHUU) + ' người) · trong GV cơ hữu có lịch: ' + pctTxt(r.TYLE_TS_COHUU_CO_LICH_PCT); },
              def: 'Số giảng viên cơ hữu có học hàm GS/PGS hoặc học vị tiến sĩ ÷ tổng giảng viên cơ hữu trên hồ sơ (mẫu số gồm cả người chưa có lịch giảng, chưa phải đội ngũ đang đứng lớp). Mỗi người tính một lần theo trình độ cao nhất (học hàm ưu tiên trước học vị). Số tham chiếu "trong GV cơ hữu có lịch" chỉ tính người có lịch giảng 2 học kỳ gần nhất.' },
            { col: 'SV_TREN_GV_COHUU', label: 'Sinh viên / GV cơ hữu (hồ sơ)', icon: 'cap', fmt: 'dec1',
              sub: function (r, f) { return f.num(r.SV_DANGHOC) + ' SV đang học · ' + d1(r.SV_TREN_GV_COHUU_CO_LICH) + ' nếu chỉ tính GV cơ hữu có lịch · ' + d1(r.SV_TREN_GV_TATCA) + ' nếu tính cả thỉnh giảng'; },
              def: 'Số sinh viên đang học (quân số, ngành chính — cùng số của trang Người học) ÷ số giảng viên cơ hữu trên hồ sơ (gồm cả người chưa có lịch giảng). Tỉ lệ thô, chưa quy đổi theo trình độ / lĩnh vực đào tạo. Số tham chiếu chỉ tính GV cơ hữu có lịch giảng 2 học kỳ gần nhất. Khi lọc khoa: sinh viên theo khoa quản lý chương trình, giảng viên theo khoa của hồ sơ.' }
          ]
        }]
      },
      {
        title: 'Giảng dạy trong học kỳ', note: 'theo thời khóa biểu của học kỳ đang chọn (gộp mọi đợt)',
        blocks: [
          {
            khoi: 'NHANSU.KPI_GIANGDAY', viz: 'kpis', nguon: NGUON_TKB,
            items: [
              { col: 'SO_LOP_HP', label: 'Lớp học phần', icon: 'class', fmt: 'num', hero: true,
                sub: function (r, f) { return 'Học kỳ ' + r.HOCKY + ' · ' + f.num(r.SO_LOP_CO_TKB) + ' đã xếp TKB' + (r.SO_LOP_HP_TRUOC !== null && r.SO_LOP_HP_TRUOC !== undefined ? ' · HK ' + r.HOCKY_TRUOC + ': ' + f.num(r.SO_LOP_HP_TRUOC) : ''); },
                def: 'Lớp học phần của mọi đợt trong học kỳ, không tính lớp đã xóa hoặc ghi "HỦY LỚP" / "Lớp xóa" trong tên (cùng cách loại của trang Đào tạo). Đông Á tách lớp lý thuyết và lớp thực hành (.THTT…) thành 2 lớp học phần. Số so sánh ghi rõ học kỳ: học kỳ 1, 2 so với học kỳ chính liền trước (học kỳ 1 so với học kỳ 2 năm trước); học kỳ hè so với học kỳ hè năm trước. Chỉ hiện khi dữ liệu thời khóa biểu kỳ so sánh đầy đủ.' },
              { col: 'SO_GV_GIANGDAY', label: 'Giảng viên đứng lớp', icon: 'users', fmt: 'num',
                sub: function (r, f) { return f.num(r.SO_GV_COHUU_GIANGDAY) + ' cơ hữu · ' + f.num(r.SO_GV_THINHGIANG_GIANGDAY) + ' thỉnh giảng' + (Number(r.SO_GV_CHUA_CO_QHLD) > 0 ? ' · ' + f.num(r.SO_GV_CHUA_CO_QHLD) + ' chưa khai QHLĐ' : ''); },
                def: 'Số giảng viên khác nhau của các lớp học phần trong học kỳ, theo đúng cách xác định giảng viên của lớp trong phần mềm (PKG_DANGKYHOC_CHUNG.LayGiangVienIdTheoLopHocPhan): giảng viên trên lịch học ∪ phân công cấp lớp ∪ phân công theo khoảng thời gian chưa có lịch. Gồm cả GV chỉ có phân công theo lớp học phần (kể cả lớp đã xếp lịch cho GV khác) và GV của lớp chưa công bố lịch; những GV này không thấy lớp ở trang cá nhân / Cổng cán bộ (học kỳ 2026_2027_1: 3 GV). Khi lọc khoa: theo khoa quản lý học phần.' },
              { col: 'TONG_TIET_TKB', label: 'Tiết giảng theo TKB', icon: 'clock', fmt: 'num',
                sub: function (r, f) { return f.num(r.TONG_BUOI_TKB) + ' buổi học'; },
                def: 'Tổng số tiết của mọi buổi học sinh ra từ thời khóa biểu (mỗi lịch học lặp theo thứ trong khoảng ngày học), chưa nhân số giảng viên.' },
              { col: 'TIENDO_GIANGDAY_PCT', label: 'Buổi học đã diễn ra', icon: 'check', fmt: 'pct', meter: 'TIENDO_GIANGDAY_PCT',
                sub: function (r, f) { return f.num(r.BUOI_DA_DIEN_RA) + ' / ' + f.num(r.TONG_BUOI_TKB) + ' buổi tính đến hôm nay'; },
                def: 'Số buổi có ngày học ≤ hôm nay ÷ tổng số buổi theo thời khóa biểu của học kỳ.' },
              { col: 'TYLE_TIET_THINHGIANG_PCT', label: 'Tiết do GV thỉnh giảng dạy', icon: 'user', fmt: 'pct', meter: 'TYLE_TIET_THINHGIANG_PCT',
                sub: function (r) { return 'GV cơ hữu dạy ' + pctTxt(r.TYLE_TIET_COHUU_PCT) + ' số tiết'; },
                def: 'Tiết theo TKB × giảng viên của lịch học: phần do giảng viên thỉnh giảng đảm nhận ÷ tổng. Phần còn lại ngoài cơ hữu và thỉnh giảng là giảng viên chưa khai quan hệ lao động.' },
              { col: 'SO_LOP_CO_SV_CHUA_CO_GV', label: 'Lớp có SV chưa có GV', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
                sub: function (r, f) { return f.num(r.SO_LOP_CHUA_CO_GV) + ' lớp chưa có GV (kể cả lớp 0 SV)'; },
                def: 'Lớp học phần có sinh viên (đăng ký còn hiệu lực, đã trừ rút học phần) nhưng không có giảng viên trên lịch học lẫn phân công. Thường là khóa luận, thực tập, GDQP (hướng dẫn riêng) — xem danh sách ở cuối trang.' }
            ]
          },
          {
            khoi: 'NHANSU.XUHUONG_TUAN', viz: 'bar', title: 'Số buổi giảng theo tuần trong học kỳ', span: 8, x: 'TUAN_BAT_DAU',
            y: [{ col: 'SO_BUOI', label: 'Số buổi giảng' }], fmt: 'num', nguon: NGUON_TKB,
            empty: 'Học kỳ này chưa có thời khóa biểu trong phạm vi đang chọn.',
            subtitleFn: function (r) { return r.length ? r.length + ' tuần có lịch · từ ' + r[0].TUAN_BAT_DAU + ' đến ' + r[r.length - 1].TUAN_BAT_DAU : ''; },
            tipExtra: function (r) { return [{ label: r.TUAN_ISO, value: r.TUAN }, { label: 'Số tiết', value: n0(r.SO_TIET) }, { label: 'Giảng viên đứng lớp', value: n0(r.SO_GV) }]; },
            def: 'Mỗi buổi = một lịch học (thứ, tiết) rơi vào một ngày trong khoảng ngày học của lớp. Bỏ các tuần chỉ có dưới 3 buổi (ngày nhập nhầm năm). Nhãn = ngày thứ Hai đầu tuần.',
            insight: function (r, f) {
              var m = maxBy(r, 'SO_BUOI'), cur = r.filter(function (x) { return Number(x.LA_TUAN_NAY) === 1; })[0];
              return m ? 'Tuần cao điểm ' + m.TUAN + ': ' + f.num(m.SO_BUOI) + ' buổi, ' + f.num(m.SO_GV) + ' giảng viên.' + (cur ? ' Tuần này (' + cur.TUAN + '): ' + f.num(cur.SO_BUOI) + ' buổi.' : '') : '';
            } },
          {
            khoi: 'NHANSU.LICH_TUAN', viz: 'stacked', title: 'Buổi giảng 7 ngày của tuần hiện tại', span: 4, label: 'NGAY_HIEN_THI', fmt: 'num',
            subtitle: 'Theo buổi sáng / chiều / tối · không phụ thuộc bộ lọc học kỳ',
            y: [{ col: 'BUOI_SANG', label: 'Sáng', fmt: 'num' }, { col: 'BUOI_CHIEU', label: 'Chiều', fmt: 'num' }, { col: 'BUOI_TOI', label: 'Tối', fmt: 'num' }],
            nguon: NGUON_TKB, def: 'Buổi học của mọi lớp học phần có lịch trong từng ngày của tuần hiện tại. Sáng / chiều / tối theo tiết bắt đầu và ca xếp lịch (6 tiết sáng, 6 tiết chiều, còn lại là tối).',
            insight: function (r, f) {
              var t = r.filter(function (x) { return Number(x.LA_HOM_NAY) === 1; })[0];
              if (t) return 'Hôm nay: ' + f.num(t.SO_BUOI) + ' buổi, ' + f.num(t.SO_GV) + ' giảng viên đứng lớp, ' + f.num(t.SO_PHONG) + ' phòng sử dụng.';
              return 'Cả tuần: ' + f.num(sum(r, 'SO_BUOI')) + ' buổi.';
            } }
        ]
      },
      {
        title: 'Khối lượng giảng dạy (giờ chuẩn)', note: 'theo phần kế hoạch khối lượng giảng dạy đã tổng hợp của học kỳ — có thể mới là một phần học kỳ (xem dòng dưới số tổng) · khoa = khoa của giảng viên',
        blocks: [
          {
            khoi: 'NHANSU.KPI_KHOILUONG', viz: 'kpis', nguon: NGUON_KL,
            items: [
              { col: 'TONG_GIO_CHUAN', label: 'Giờ chuẩn đã tổng hợp', icon: 'clock', fmt: 'dec1', hero: true, meter: 'TYLE_DA_TONG_HOP_PCT',
                sub: function (r) {
                  if (!Number(r.SO_BUOI_GV)) return (r.HOCKY ? 'Học kỳ ' + r.HOCKY + ' · ' : '') + (r.TRANG_THAI || '');
                  var pv = (r.KE_HOACH_CO_DU_LIEU || '') + ' · buổi ' + (r.TONG_HOP_TU_NGAY || '?') + ' – ' + (r.TONG_HOP_DEN_NGAY || '?') + ' · ≈' + pctTxt(r.TYLE_DA_TONG_HOP_PCT) + ' tiết TKB × GV của học kỳ';
                  return (Number(r.DU_HOC_KY) === 1 ? 'Đủ học kỳ ' + r.HOCKY + ': ' : 'Mới tổng hợp một phần học kỳ ' + r.HOCKY + ': ') + pv
                    + (r.KE_HOACH_CHUA_CO_DU_LIEU ? ' · ' + r.KE_HOACH_CHUA_CO_DU_LIEU + ' chưa có dữ liệu' : '') + ' · ' + (r.TRANG_THAI || '');
                },
                def: 'Tổng giờ chuẩn của các buổi giảng đã được tổng hợp vào các kế hoạch khối lượng giảng dạy còn hiệu lực của học kỳ (như báo cáo tổng hợp theo giảng viên của màn Tính khối lượng giờ giảng). Kế hoạch thường chia giai đoạn (GD1, GD2…): khi mới có GD1 thì số này chỉ là phần buổi giảng đến ngày ghi ở dòng dưới, chưa phải cả học kỳ. Thanh = tiết theo TKB đã tổng hợp ÷ tiết TKB × giảng viên của cả học kỳ (giảng viên trong phạm vi lọc). Kế hoạch chưa mở cho giảng viên thì số liệu còn có thể thay đổi.' },
              { col: 'SO_GV', label: 'Giảng viên có giờ chuẩn', icon: 'users', fmt: 'num',
                sub: function (r, f) { return f.num(r.SO_GV_COHUU) + ' cơ hữu · ' + f.num(r.SO_GV_THINHGIANG) + ' thỉnh giảng · ' + f.num(r.SO_LOP) + ' lớp'; },
                def: 'Số giảng viên có ít nhất một buổi giảng trong phần kế hoạch khối lượng đã tổng hợp của học kỳ.' },
              { col: 'GIO_CHUAN_TB_GV', label: 'Giờ chuẩn bình quân / GV (phần đã tổng hợp)', icon: 'chart', fmt: 'dec1',
                sub: function (r) { return 'GV cơ hữu ' + d1(r.GIO_CHUAN_TB_GV_COHUU) + ' · cao nhất ' + d1(r.GIO_CHUAN_MAX_GV) + (Number(r.DU_HOC_KY) === 1 || !r.TONG_HOP_DEN_NGAY ? '' : ' · đến ' + r.TONG_HOP_DEN_NGAY); },
                def: 'Tổng giờ chuẩn ÷ số giảng viên có giờ chuẩn trong phần kế hoạch đã tổng hợp (khi kế hoạch mới tổng hợp một phần học kỳ — ví dụ GD1 — đây chưa phải bình quân cả học kỳ). Chưa có định mức giờ chuẩn nên chưa so sánh vượt / thiếu giờ.' },
              { col: 'GIO_CHUAN_THINHGIANG', label: 'Giờ chuẩn của GV thỉnh giảng', icon: 'user', fmt: 'dec1',
                sub: function (r) { var t = Number(r.TONG_GIO_CHUAN) || 0; return t ? 'Chiếm ' + pctTxt(100 * (Number(r.GIO_CHUAN_THINHGIANG) || 0) / t) + ' tổng giờ chuẩn' : ''; },
                def: 'Phần giờ chuẩn do giảng viên thỉnh giảng (quan hệ lao động VISITING_LECTURER) đảm nhận.' },
              { col: 'BUOI_CAN_RA_SOAT', label: 'Buổi chưa tính được giờ chuẩn', icon: 'alert', fmt: 'num', tone: ['#fff4e0', '#9a5b00'],
                sub: function (r, f) { return f.num(r.BUOI_CHUA_CO_GIO_CHUAN) + ' trống giờ chuẩn · ' + f.num(r.BUOI_LOI_CONG_THUC) + ' lỗi công thức · trên ' + f.num(r.SO_BUOI_GV) + ' buổi-GV'; },
                def: 'Số buổi giảng (× giảng viên) trong kế hoạch chưa tính được giờ chuẩn = buổi trống giờ chuẩn + buổi báo lỗi công thức tính (các buổi lỗi đang ghi giờ chuẩn 0). Cần Phòng Đào tạo rà soát trước khi mở cho giảng viên.' }
            ]
          },
          {
            khoi: 'NHANSU.KL_PHANBO', viz: 'bar', title: 'Giảng viên theo mức giờ chuẩn (phần kế hoạch đã tổng hợp)', span: 5, x: 'MUC_GIO_CHUAN', height: 330,
            subtitleFn: function (r) { return r.length && r[0].PHAM_VI_TONG_HOP ? 'Phạm vi: ' + r[0].PHAM_VI_TONG_HOP : ''; },
            y: [{ col: 'SO_GV_COHUU', label: 'Cơ hữu' }, { col: 'SO_GV_THINHGIANG', label: 'Thỉnh giảng' }], fmt: 'num', nguon: NGUON_KL,
            tipExtra: function (r) { return [{ label: 'Tổng số GV', value: n0(r.SO_GV) }, { label: 'Tổng giờ chuẩn', value: d1(r.TONG_GIO_CHUAN) }]; },
            empty: 'Học kỳ này chưa có dữ liệu khối lượng giảng dạy (chưa có kế hoạch hoặc chưa tổng hợp).',
            def: 'Số giảng viên theo tổng giờ chuẩn của mỗi người trong phần kế hoạch khối lượng đã tổng hợp (khi mới có GD1 thì chưa phải giờ chuẩn cả học kỳ — xem phạm vi ở dòng dưới tiêu đề). Giảng viên chưa khai quan hệ lao động không có trong 2 cột nhưng có trong "Tổng số GV".',
            insight: function (r, f) {
              var tot = sum(r, 'SO_GV'), hi = sum(r, 'SO_GV', function (x) { return Number(x.THUTU) >= 5; });
              return tot ? f.num(hi) + ' / ' + f.num(tot) + ' giảng viên (' + pctTxt(100 * hi / tot) + ') có từ 200 giờ chuẩn trở lên trong phần kế hoạch đã tổng hợp' + (denNgay(r) ? ' (buổi đến ' + denNgay(r) + ')' : '') + '.' : '';
            } },
          {
            khoi: 'NHANSU.KL_KHOA', viz: 'hbar', title: 'Giờ chuẩn theo khoa của giảng viên (phần kế hoạch đã tổng hợp)', span: 7, label: 'DONVI',
            subtitleFn: function (r) { return r.length && r[0].PHAM_VI_TONG_HOP ? 'Phạm vi: ' + r[0].PHAM_VI_TONG_HOP : ''; },
            y: [{ col: 'TONG_GIO_CHUAN', label: 'Giờ chuẩn', fmt: 'dec1' }], fmt: 'dec1', limit: 12, nguon: NGUON_KL,
            tipCols: [{ col: 'SO_GV', label: 'Số giảng viên', fmt: 'num' }, { col: 'GIO_CHUAN_TB_GV', label: 'Bình quân / GV', fmt: 'dec1' },
              { col: 'GIO_CHUAN_MAX_GV', label: 'Cao nhất / GV', fmt: 'dec1' }, { col: 'TONG_TIET_TKB', label: 'Tiết theo TKB', fmt: 'num' }],
            empty: 'Học kỳ này chưa có dữ liệu khối lượng giảng dạy (chưa có kế hoạch hoặc chưa tổng hợp).',
            def: 'Cộng giờ chuẩn của phần kế hoạch khối lượng đã tổng hợp theo khoa trong hồ sơ của giảng viên (giảng viên thỉnh giảng thuộc khoa mời giảng), không theo khoa quản lý học phần. Khi mới có GD1 thì chưa phải số cả học kỳ.',
            insight: function (r, f) { var m = maxBy(r.filter(function (x) { return Number(x.SO_GV) >= 3; }), 'GIO_CHUAN_TB_GV'); return m ? 'Trong phần đã tổng hợp' + (denNgay(r) ? ' (buổi đến ' + denNgay(r) + ')' : '') + ', bình quân cao nhất: ' + m.DONVI + ' — ' + d1(m.GIO_CHUAN_TB_GV) + ' giờ chuẩn / giảng viên (' + f.num(m.SO_GV) + ' GV).' : ''; } }
        ]
      },
      {
        title: 'Cơ cấu đội ngũ', note: 'số liệu hiện tại',
        blocks: [
          {
            khoi: 'NHANSU.COCAU_DONVI', viz: 'stacked', title: 'Cán bộ – giảng viên theo đơn vị', span: 7, label: 'DONVI', fmt: 'num', limit: 14,
            subtitle: '14 đơn vị đông nhất · phòng ban, trung tâm gộp theo khối',
            y: [{ col: 'GV_COHUU', label: 'GV cơ hữu', fmt: 'num' }, { col: 'GV_THINHGIANG', label: 'GV thỉnh giảng', fmt: 'num' }, { col: 'CANBO_KHAC', label: 'Cán bộ khác', fmt: 'num', color: '#9aa7b8' }],
            nguon: NGUON_NS, def: 'Đơn vị theo hồ sơ cán bộ. Phòng / ban, trung tâm, đơn vị hỗ trợ gộp thành một dòng mỗi khối. Biểu đồ hiện 14 dòng đông nhất — bấm biểu tượng bảng để xem đủ. ' + DEF_GV,
            insight: function (r, f) {
              var k = function (x) { return x.NHOM === 'Khoa/Viện'; };
              var ngoai = sum(r, 'TONG', function (x) { return !k(x); });
              return 'Khoa / viện: ' + f.num(sum(r, 'GV_COHUU', k)) + ' GV cơ hữu, ' + f.num(sum(r, 'GV_THINHGIANG', k)) + ' thỉnh giảng.' + (ngoai ? ' Ngoài khoa / viện (phòng ban, trung tâm, chưa gán đơn vị): ' + f.num(ngoai) + ' người.' : '');
            } },
          {
            khoi: 'NHANSU.TRINHDO', viz: 'stacked', title: 'Giảng viên theo trình độ cao nhất (theo hồ sơ)', span: 5, label: 'TRINHDO', fmt: 'num',
            y: [{ col: 'GV_COHUU', label: 'Cơ hữu', fmt: 'num' }, { col: 'GV_THINHGIANG', label: 'Thỉnh giảng', fmt: 'num' }],
            nguon: NGUON_NS, def: 'Mỗi giảng viên tính một lần theo trình độ cao nhất: học hàm (GS, PGS) ưu tiên, sau đó học vị (TS, ThS, chuyên khoa, đại học). Chỉ tính giảng viên cơ hữu và thỉnh giảng theo quan hệ lao động trong hồ sơ — gồm cả người chưa có lịch giảng, chưa phải đội ngũ đang đứng lớp.',
            insight: function (r, f) {
              var ch = sum(r, 'GV_COHUU'), ts = sum(r, 'GV_COHUU', function (x) { return Number(x.CAPDO) <= 3; });
              return ch ? f.num(ts) + ' / ' + f.num(ch) + ' giảng viên cơ hữu trên hồ sơ (' + pctTxt(100 * ts / ch) + ') có trình độ tiến sĩ trở lên.' : '';
            } }
        ]
      },
      {
        title: 'Theo khoa',
        blocks: [
          {
            khoi: 'NHANSU.DOINGU_KHOA', viz: 'table', title: 'Đội ngũ và tỉ lệ sinh viên / giảng viên theo khoa', span: 12, limit: 20,
            columns: [
              { col: 'DONVI', label: 'Khoa', fmt: 'text' },
              { col: 'SV_DANGHOC', label: 'SV đang học', fmt: 'num', bar: true },
              { col: 'GV_COHUU', label: 'GV cơ hữu (hồ sơ)', fmt: 'num' },
              { col: 'GV_COHUU_CO_LICH_2HK', label: 'CH có lịch 2 HK', fmt: 'num' },
              { col: 'GV_THINHGIANG', label: 'GV thỉnh giảng', fmt: 'num' },
              { col: 'TS_TRO_LEN_COHUU', label: 'TS trở lên (CH)', fmt: 'num' },
              { col: 'TYLE_TS_COHUU_PCT', label: '% TS trở lên', fmt: 'pct', status: function (r) { var p = r.TYLE_TS_COHUU_PCT; if (p === null || p === undefined) return ['info', '–']; return [p >= 20 ? 'good' : p >= 10 ? 'warn' : 'crit', pctTxt(p)]; } },
              { col: 'SV_TREN_GV_COHUU', label: 'SV / GV cơ hữu', fmt: 'dec1', status: function (r) { var v = r.SV_TREN_GV_COHUU; if (!Number(r.SV_DANGHOC)) return ['info', 'Không quản lý SV']; if (v === null || v === undefined) return ['info', '–']; return [v <= 30 ? 'good' : v <= 40 ? 'warn' : 'crit', d1(v)]; } },
              { col: 'SV_TREN_GV_COHUU_CO_LICH', label: 'SV / GV CH có lịch', fmt: 'dec1' },
              { col: 'SV_TREN_GV_TATCA', label: 'SV / tổng GV', fmt: 'dec1' }
            ],
            nguon: 'Hồ sơ cán bộ + quân số sinh viên (CORE_PERSON_STUDY) + thời khóa biểu 2 học kỳ gần nhất',
            def: 'Sinh viên đang học theo khoa quản lý chương trình (cùng định nghĩa trang Người học); giảng viên theo khoa trong hồ sơ. "GV cơ hữu (hồ sơ)" là số theo quan hệ lao động, gồm cả người chưa có lịch giảng; "CH có lịch 2 HK" = trong đó số người có lịch giảng / phân công ở học kỳ hiện tại hoặc học kỳ chính liền trước, và "SV / GV CH có lịch" là tỉ lệ tham chiếu tính trên số này. Tỉ lệ thô, chưa quy đổi theo trình độ / lĩnh vực. Màu chỉ để tham khảo: SV / GV cơ hữu ≤ 30 xanh, ≤ 40 vàng, > 40 đỏ; % TS trở lên ≥ 20% xanh, ≥ 10% vàng. Khoa Cơ bản, Ngôn ngữ Anh… dạy chung cho toàn trường nên tỉ lệ theo khoa không phản ánh tải giảng dạy thực. Sinh viên có chương trình do phòng ban quản lý (hiện vài SV thuộc Phòng QLĐT & ĐBCL) không có trong bảng.',
            insight: function (r, f) {
              var c = r.filter(function (x) { return Number(x.SV_TREN_GV_COHUU) > 40; });
              var m = maxBy(r, 'SV_TREN_GV_COHUU');
              return c.length ? c.length + ' khoa có trên 40 SV / GV cơ hữu (theo hồ sơ); cao nhất ' + m.DONVI + ' (' + d1(m.SV_TREN_GV_COHUU) + ').' : (m ? 'Cao nhất: ' + m.DONVI + ' (' + d1(m.SV_TREN_GV_COHUU) + ' SV / GV cơ hữu theo hồ sơ).' : '');
            } },
          {
            khoi: 'NHANSU.GIANGDAY_KHOA', viz: 'table', title: 'Giảng dạy học kỳ theo khoa quản lý học phần', span: 12, limit: 20,
            columns: [
              { col: 'DONVI', label: 'Khoa quản lý HP', fmt: 'text' },
              { col: 'SO_LOP', label: 'Lớp HP', fmt: 'num', bar: true },
              { col: 'SO_LOP_CO_TKB', label: 'Đã xếp TKB', fmt: 'num' },
              { col: 'SO_LOP_CHUA_CO_GV', label: 'Chưa có GV', fmt: 'num', status: function (r) { var v = Number(r.SO_LOP_CHUA_CO_GV) || 0; return v > 0 ? ['warn', String(v)] : null; } },
              { col: 'SO_TIET_TKB', label: 'Tiết TKB', fmt: 'num' },
              { col: 'TONG_LUOT_SV', label: 'Lượt SV', fmt: 'num' },
              { col: 'SO_GV_DAY', label: 'GV đứng lớp', fmt: 'num' },
              { col: 'TYLE_GV_CO_LICH_PCT', label: 'GV của khoa có lịch', fmt: 'pct', status: function (r) { return ['info', n0(r.GV_KHOA_CO_LICH) + ' / ' + n0(r.GV_KHOA) + ' · ' + pctTxt(r.TYLE_GV_CO_LICH_PCT)]; } }
            ],
            nguon: NGUON_TKB, empty: 'Học kỳ này chưa có lớp học phần trong phạm vi đang chọn.',
            def: 'Lớp, tiết, lượt sinh viên và giảng viên đứng lớp tính theo khoa quản lý học phần. Lượt SV = tổng sĩ số các lớp, sĩ số = SV đăng ký còn hiệu lực đã trừ rút học phần (cùng cách tính trang Đào tạo; 1 SV học cả lớp lý thuyết và thực hành tính 2 lượt). Giảng viên của lớp = lịch học ∪ phân công cấp lớp ∪ phân công theo khoảng thời gian chưa có lịch. "GV của khoa có lịch" = số giảng viên cơ hữu + thỉnh giảng thuộc khoa (theo hồ sơ) có lịch dạy hoặc phân công ở bất kỳ lớp nào trong học kỳ ÷ tổng giảng viên của khoa.',
            insight: function (r, f) { var m = maxBy(r, 'SO_TIET_TKB'); return m ? 'Khoa nhiều tiết giảng nhất: ' + m.DONVI + ' — ' + f.num(m.SO_TIET_TKB) + ' tiết, ' + f.num(m.SO_LOP) + ' lớp học phần.' : ''; } }
        ]
      },
      {
        title: 'Theo dõi và cần xử lý',
        blocks: [
          {
            khoi: 'NHANSU.GD_DOILICH', viz: 'table', title: 'Đổi lịch giảng trong học kỳ theo khoa quản lý học phần', span: 12, limit: 25,
            subtitle: 'Yêu cầu nghỉ dạy / dạy bù / đổi giờ, phòng của giảng viên — theo trạng thái xử lý mới nhất',
            columns: [
              { col: 'DONVI', label: 'Khoa quản lý HP', fmt: 'text' },
              { col: 'SO_TIET_YEUCAU', label: 'Tiết xin đổi', fmt: 'num', bar: true },
              { col: 'TIET_DA_DUYET', label: 'Đã duyệt (tiết)', fmt: 'num' },
              { col: 'TIET_KHONG_DUYET', label: 'Không duyệt (tiết)', fmt: 'num' },
              { col: 'TIET_CHO_XU_LY', label: 'Chưa xử lý (tiết)', fmt: 'num', status: function (r) { var v = Number(r.TIET_CHO_XU_LY) || 0; return v > 0 ? ['warn', n0(v)] : ['good', '0']; } },
              { col: 'SO_GV_CO_YEUCAU', label: 'GV có yêu cầu', fmt: 'num' },
              { col: 'TONG_TIET_TKB', label: 'Tiết theo TKB', fmt: 'num' },
              { col: 'TYLE_TIET_DOI_LICH_PCT', label: 'Đã duyệt / tiết TKB', fmt: 'pct', status: function (r) { var p = r.TYLE_TIET_DOI_LICH_PCT; if (p === null || p === undefined) return ['info', '–']; return [p <= 10 ? 'good' : p <= 25 ? 'warn' : 'crit', pctTxt(p)]; } }
            ],
            nguon: 'Yêu cầu đổi lịch giảng (TKB_LICHGIANG_DOI_YEUCAU) + xác nhận đổi lịch (TKB_LICHGIANG_XACNHANDOILICH) — cùng nguồn màn duyệt đổi lịch giảng (PKG_LICHGIANG_DOILICH)',
            empty: 'Học kỳ này không có yêu cầu đổi lịch giảng trong phạm vi đang chọn.',
            def: 'Mỗi dòng yêu cầu = 1 buổi giảng xin nghỉ / dạy bù / đổi giờ, phòng; số liệu quy đổi ra tiết = tiết kết thúc − tiết bắt đầu + 1 của buổi đó. Trạng thái lấy thao tác xác nhận mới nhất (Duyệt / Không duyệt); chưa có xác nhận hoặc "Đang xem xét" tính là chưa xử lý. Lịch đã duyệt được ghi thẳng vào thời khóa biểu, nên "Tiết theo TKB" (số buổi trong thời gian học × số tiết mỗi buổi) là số sau khi đổi lịch. "Đã duyệt / tiết TKB" là tỉ lệ tham chiếu về mức độ thay đổi lịch (màu chỉ để tham khảo: ≤ 10% xanh, ≤ 25% vàng, > 25% đỏ). Dòng cuối là tổng theo bộ lọc.',
            insight: function (r, f) {
              var t = r.filter(function (x) { return Number(x.THUTU) === 1; })[0], k = r.filter(function (x) { return Number(x.THUTU) === 0 && Number(x.TONG_TIET_TKB) >= 600; });
              if (!t) return '';
              var m = maxBy(k, 'TYLE_TIET_DOI_LICH_PCT');
              return f.num(t.TIET_DA_DUYET) + ' tiết được duyệt đổi lịch (' + pctTxt(t.TYLE_TIET_DOI_LICH_PCT) + ' số tiết TKB), ' + f.num(t.TIET_KHONG_DUYET) + ' tiết không duyệt, ' + f.num(t.TIET_CHO_XU_LY) + ' tiết chưa xử lý; ' + f.num(t.SO_GV_CO_YEUCAU) + ' giảng viên có yêu cầu.'
                + (m && k.length > 1 ? ' Tỉ lệ cao nhất: ' + m.DONVI + ' (' + pctTxt(m.TYLE_TIET_DOI_LICH_PCT) + ').' : '');
            } },
          {
            khoi: 'NHANSU.KL_TOP_GV', viz: 'table', title: 'Giảng viên nhiều giờ chuẩn nhất (phần kế hoạch đã tổng hợp)', span: 12, rank: true, limit: 15,
            subtitleFn: function (r) { return r.length && r[0].PHAM_VI_TONG_HOP ? 'Phạm vi: ' + r[0].PHAM_VI_TONG_HOP : ''; },
            columns: [
              { col: 'MASO', label: 'Mã cán bộ', fmt: 'text' }, { col: 'HO_TEN', label: 'Họ tên', fmt: 'text' }, { col: 'DONVI', label: 'Khoa', fmt: 'text' },
              { col: 'LOAI_GV', label: 'Loại', status: function (r) { var t = r.LOAI_GV || ''; return [t === 'Cơ hữu' ? 'info' : 'warn', t || '–']; } },
              { col: 'SO_LOP', label: 'Số lớp', fmt: 'num' }, { col: 'SO_BUOI', label: 'Số buổi', fmt: 'num' },
              { col: 'TIET_TKB', label: 'Tiết TKB', fmt: 'num' }, { col: 'GIO_CHUAN', label: 'Giờ chuẩn', fmt: 'dec1', bar: true },
              { col: 'HE_SO_BQ', label: 'Giờ chuẩn / tiết', fmt: 'dec2' }
            ],
            nguon: NGUON_KL, empty: 'Học kỳ này chưa có dữ liệu khối lượng giảng dạy.',
            def: '15 giảng viên có tổng giờ chuẩn cao nhất trong phần kế hoạch khối lượng đã tổng hợp của học kỳ (khi mới có GD1 thì chưa phải giờ chuẩn cả học kỳ; có thể nhiều hơn 15 dòng khi đồng giờ ở vị trí cuối). Chỉ để nhận diện tải cao — trường chưa khai định mức nên không đánh giá vượt giờ. Giờ chuẩn / tiết = hệ số quy đổi bình quân.' },
          {
            khoi: 'NHANSU.KL_XACNHAN', viz: 'table', title: 'Tiến độ xác nhận kết quả khối lượng giảng dạy', span: 12,
            subtitle: 'Các kế hoạch khối lượng đến học kỳ đang chọn',
            columns: [
              { col: 'KE_HOACH', label: 'Kế hoạch', fmt: 'text' }, { col: 'HOCKY', label: 'Học kỳ', fmt: 'text' },
              { col: 'TRANG_THAI', label: 'Trạng thái', status: function (r) { return [/Đã mở/.test(r.TRANG_THAI || '') ? 'good' : 'warn', r.TRANG_THAI || '–']; } },
              { col: 'TONG_LOP', label: 'Lớp', fmt: 'num' }, { col: 'LOP_DA_CONG_BO', label: 'Lớp ĐT đã xác nhận', fmt: 'num' },
              { col: 'TONG_GV', label: 'Giảng viên', fmt: 'num' }, { col: 'GV_XAC_NHAN_HET', label: 'GV xác nhận đủ', fmt: 'num' },
              { col: 'GV_CO_KHIEU_NAI', label: 'GV không đồng ý', fmt: 'num' },
              { col: 'TYLE_BUOI_DONG_Y_PCT', label: 'Buổi GV đồng ý', fmt: 'pct', status: function (r) { if (!/Đã mở/.test(r.TRANG_THAI || '')) return ['info', 'Chưa mở']; var p = Number(r.TYLE_BUOI_DONG_Y_PCT) || 0; return [p >= 95 ? 'good' : p >= 60 ? 'warn' : 'crit', pctTxt(p)]; } }
            ],
            nguon: 'Xác nhận kết quả khối lượng (KLGD_PHANLOAI_KQ_XACNHAN) — lấy thao tác mới nhất của mỗi lớp / buổi',
            empty: 'Chưa có kế hoạch khối lượng giảng dạy nào đến học kỳ này.',
            def: 'Quy trình xác nhận: Phòng Đào tạo xác nhận quá trình tổng hợp từng lớp → mở kế hoạch cho giảng viên → giảng viên đồng ý / không đồng ý từng buổi. "GV xác nhận đủ" = đồng ý toàn bộ buổi của mình; "GV không đồng ý" = có ít nhất 1 buổi không đồng ý. Khi lọc khoa: theo khoa của giảng viên.',
            insight: function (r, f) {
              var o = r.filter(function (x) { return /Đã mở/.test(x.TRANG_THAI || ''); })[0], c = r.filter(function (x) { return !/Đã mở/.test(x.TRANG_THAI || ''); });
              var s = o ? 'Kế hoạch đã mở gần nhất (' + o.HOCKY + '): ' + pctTxt(o.TYLE_BUOI_DONG_Y_PCT) + ' buổi đã được GV đồng ý, ' + f.num(o.GV_XAC_NHAN_HET) + ' / ' + f.num(o.TONG_GV) + ' GV xác nhận đủ.' : '';
              return s + (c.length ? ' ' + c.length + ' kế hoạch chưa mở cho giảng viên.' : '');
            } },
          {
            khoi: 'NHANSU.LOP_CHUA_GV', viz: 'table', title: 'Lớp học phần có sinh viên nhưng chưa có giảng viên', span: 12, limit: 15,
            columns: [
              { col: 'MALOP', label: 'Mã lớp', fmt: 'text' }, { col: 'TEN_HP', label: 'Học phần', fmt: 'text' },
              { col: 'DONVI_QUANLY', label: 'Đơn vị quản lý HP', fmt: 'text' }, { col: 'SI_SO', label: 'Sĩ số', fmt: 'num', bar: true },
              { col: 'SO_BUOI', label: 'Số buổi TKB', fmt: 'num' },
              { col: 'TINH_TRANG', label: 'Tình trạng', status: function (r) { var t = r.TINH_TRANG || ''; return [t === 'Đang học' ? 'crit' : t === 'Chưa bắt đầu' ? 'warn' : 'info', t || '–']; } }
            ],
            nguon: NGUON_TKB, empty: 'Không có lớp học phần nào có sinh viên mà chưa có giảng viên trong phạm vi đang chọn.',
            def: 'Lớp học phần (không tính lớp xóa / ghi HỦY) có sinh viên (đăng ký còn hiệu lực, đã trừ rút học phần) nhưng không có giảng viên trên lịch học lẫn phân công giảng viên. Khóa luận, thực tập, GDQP thường giao hướng dẫn riêng nên là danh sách cần rà soát, không hẳn là lỗi. Tối đa 50 lớp, xếp theo sĩ số.',
            insight: function (r, f) {
              if (!r.length) return '';
              var t = r[0], n = Number(t.TONG_SO_LOP) || r.length;
              return f.num(n) + ' lớp, tổng ' + f.num(t.TONG_LUOT_SV) + ' lượt sinh viên; ' + f.num(t.TONG_LOP_CHUA_TKB) + ' lớp chưa xếp thời khóa biểu.' + (n > r.length ? ' Danh sách lấy ' + f.num(r.length) + ' lớp đông nhất.' : '');
            } }
        ]
      }
    ]
  });
})();
