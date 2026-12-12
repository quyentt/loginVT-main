/* Dashboard Công tác sinh viên (vai trò ApisRenLuyen, ApisHocBong, ApisChuyenCan, KHAOSAT). Dữ liệu: AICREATE_DB_CTSV (chỉ đọc). 2026-12-11
   Sửa theo phản biện 11/12: cờ "điểm nhập đồng loạt", % Yếu/Kém của SV còn học, lớp cảnh báo ĐRL chỉ lấy lớp có Yếu/Kém hoặc TB < 70,
   tiến độ ĐRL không làm tròn lên 100% khi còn thiếu, quyết định "đề xuất" tách riêng, KPI chuyên cần gộp chung khối theo khoa (bớt 1 lần quét điểm danh). */
(function () {
  var XL = { 'Xuất sắc': '#0b7a3e', 'Tốt': '#2fae5f', 'Khá': '#257de0', 'TB khá': '#6aabf1', 'Trung bình': '#f2a600', 'Yếu': '#f18a59', 'Kém': '#dc3c3d' };
  var N_DRL = 'Kết quả rèn luyện tổng hợp (DRL_TONGHOPKETQUA) — cùng nguồn màn "Tổng hợp điểm rèn luyện"';
  var N_CC = 'Điểm danh từng buổi (QLSV_NGUOIHOC_CHUYENCAN) theo lớp học phần của học kỳ';
  var DEF_XL = 'Xếp loại lấy đúng kết quả đã lưu của trường. Ngưỡng chung: Xuất sắc ≥ 90, Tốt 80–<90, Khá 65–<80, Trung bình 50–<65, Yếu 35–<50, Kém < 35; riêng học kỳ 2025_2026_2 trường khai Khá 70–<80, Trung bình 50–<70, Yếu < 50. Lưu ý: 9 SV học kỳ 2025_2026_2 điểm 65–69 vẫn đang lưu Khá (kết quả tổng hợp ngày 30/10/2026, chưa tổng hợp lại theo ngưỡng của học kỳ) — theo ngưỡng trên là Trung bình.';
  var DEF_KY = 'Học kỳ hiển thị = học kỳ gần nhất đã chấm đại trà (có ≥ 30% số SV của học kỳ đông nhất) và không muộn hơn học kỳ đang chọn — học kỳ đang học chưa chấm thì tự lùi về học kỳ trước.';
  var DEF_DONGLOAT = 'Cảnh báo "nhập đồng loạt" bật khi hơn 50% SV của học kỳ có cùng một mức điểm (11 học kỳ trước 2025_2026_2 đều ≤ 23,8%). Học kỳ 2025_2026_2: 77,5% SV đúng 80 điểm, phần lớn do một tài khoản nhập ngày 12/11/2026 — cần phòng CTSV xác nhận đây là điểm chính thức trước khi dùng để so sánh.';
  var DEF_VANG = 'Tiết vắng = tiết của buổi có kiểu "Vắng mặt" hoặc "Vắng mặt có phép" (số tiết = số lượng ghi nhận, nếu trống thì tiết kết thúc − tiết bắt đầu + 1), bỏ buổi đánh dấu "không có trong TKB"; lớp lý thuyết và thực hành cùng nhóm được gộp — theo cách tính của hàm điểm danh chính thức, nhưng chưa cộng phần tiết thiếu của buổi "Có mặt" ghi ít tiết hơn khung (đi muộn/về sớm, khoảng 0,04% số tiết). Không tính lớp mà SV đã rút học phần.';
  var DEF_20 = 'SV đang học có ít nhất 1 nhóm lớp học phần (chưa rút học phần): đã điểm danh ≥ 6 tiết và số tiết vắng (kể cả có phép) > 20% số tiết ĐÃ điểm danh. Là cảnh báo sớm theo dữ liệu đến hôm nay, không phải quyết định cấm thi (điều kiện dự thi của trường: có mặt ≥ 80%, một số học phần 100%).';
  var DEF_50 = 'SV đang học, đã điểm danh ≥ 30 tiết trong học kỳ (không tính lớp đã rút học phần), vắng (kể cả có phép) từ 50% số tiết đã điểm danh trở lên — dấu hiệu bỏ học. Khoa = khoa của chương trình đào tạo ghi trên bản ghi điểm danh. Đối chiếu học kỳ 2026_2027_1: 596/602 SV có ít nhất một lớp trong danh sách không đủ điều kiện dự thi chính thức.';
  var EMPTY_CC = 'Không có dữ liệu điểm danh trong phạm vi đang chọn (hệ thống ghi điểm danh từ học kỳ 2025_2026_2).';
  var EMPTY_DRL = 'Phạm vi đang chọn chưa có sinh viên được đánh giá rèn luyện (ĐRL chỉ áp dụng hệ Đại học chính quy).';
  function n0(v) { return Number(v) || 0; }
  function sum(rows, c) { return rows.reduce(function (a, r) { return a + n0(r[c]); }, 0); }
  function pctOf(a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; }
  // % không làm tròn lên 100 khi còn thiếu (13.278/13.283 → 99,96%)
  function pctFloor(a, b) { return b ? Math.floor(a / b * 10000) / 100 : 0; }
  function hk(r) { return r && r.HOCKY ? 'Học kỳ ' + r.HOCKY : ''; }
  function canhBao(r) { return r && n0(r.CANH_BAO_NHAP_DONG_LOAT) === 1; }
  function tong(rows) { return rows.filter(function (x) { return n0(x.LA_TONG) === 1; }); }
  function chiTiet(rows) { return rows.filter(function (x) { return n0(x.LA_TONG) !== 1; }); }
  // định dạng dùng trong status/sub của bảng, tiến độ (AIDB.fmt có sẵn khi aidb.js đã nạp)
  function fm() { return AIDB.fmt || { num: function (v) { return String(v); }, pct: function (v) { return v + '%'; } }; }
  function chuaCoDRL(r) { return !n0(r.SO_SV) ? 'Chưa có ĐRL trong phạm vi (ĐRL chỉ áp dụng hệ Đại học chính quy)' : ''; }

  AIDB.register({
    key: 'CTSV',
    viec: [
      { khoi: 'CTSV.CC_THEOKHOA', col: 'SV_VANG_TU_50', gop: 'sum', label: 'sinh viên đang học vắng từ 50% số tiết', muc: 'do', den: 'CTSV.CC_SV_VANGNHIEU',
        sub: 'Nguy cơ không đủ điều kiện dự thi · cần liên hệ cố vấn học tập' },
      { khoi: 'CTSV.DRL_KPI', col: 'SV_DIEM_PHO_BIEN', label: 'sinh viên cùng một mức điểm rèn luyện', muc: 'vang', link: '/modules/nhapdiemrenluyen/html/nhapdiemrenluyen.html',
        an: function (r) { return +r.CANH_BAO_NHAP_DONG_LOAT !== 1; },
        sub: function (r) { return 'Kỳ ' + r.HOCKY + ' · ' + String(r.PCT_DIEM_PHO_BIEN).replace('.', ',') + '% cùng ' + r.DIEM_PHO_BIEN + ' điểm, nhập đồng loạt ngày ' + r.NGAY_NHAP_DONG_LOAT; } }
    ],
    title: 'Tổng quan Công tác sinh viên',
    subtitle: 'Điểm rèn luyện, chuyên cần, biến động người học và khảo sát sinh viên',
    filters: ['HOCKY', 'DONVI', 'HE'],
    filterNote: 'Khoa = khoa quản lý chương trình đào tạo của sinh viên · ĐRL chỉ áp dụng hệ Đại học chính quy, hiển thị học kỳ gần nhất đã chấm (không muộn hơn học kỳ đang chọn) · Quyết định, khảo sát: theo năm học của học kỳ đang chọn',
    footer: 'Số liệu lấy trực tiếp từ cơ sở dữ liệu tại thời điểm xem. Điểm rèn luyện và xếp loại đúng kết quả tổng hợp đã lưu của trường; ĐRL học kỳ 2025_2026_2 phần lớn là điểm nhập đồng loạt (77,5% SV đúng 80 điểm) — chờ phòng CTSV xác nhận. Chuyên cần tính trên số tiết đã điểm danh (không phải tổng tiết theo thời khóa biểu). Học bổng: hệ thống chưa có dữ liệu xét học bổng (các bảng học bổng đang trống) nên trang chưa có mục học bổng — ĐRL năm học là căn cứ xét học bổng khi có. Bấm ô chỉ số hoặc biểu tượng ⓘ để xem cách tính.',
    sections: [
      {
        title: 'Điểm rèn luyện', note: 'học kỳ gần nhất đã chấm',
        blocks: [{
          khoi: 'CTSV.DRL_KPI', viz: 'kpis', nguon: N_DRL, def: DEF_KY,
          items: [
            { col: 'SO_SV', label: 'Sinh viên đã có ĐRL', icon: 'users', fmt: 'num',
              sub: function (r, f) { return chuaCoDRL(r) || (hk(r) + (r.SO_SV_TRUOC ? ' · kỳ trước ' + f.num(r.SO_SV_TRUOC) : '')); },
              def: 'Số sinh viên có kết quả rèn luyện của học kỳ (1 dòng/SV/học kỳ). ' + DEF_KY },
            { col: 'DIEM_TB', label: 'Điểm rèn luyện trung bình', icon: 'chart', fmt: 'dec1', unit: '/100',
              sub: function (r, f) {
                var truoc = r.DIEM_TB_TRUOC !== null && r.DIEM_TB_TRUOC !== undefined ? 'kỳ trước ' + f.dec(r.DIEM_TB_TRUOC, 1) : '';
                if (canhBao(r)) return '⚠ Điểm nhập đồng loạt, chờ phòng CTSV xác nhận' + (truoc ? ' · ' + truoc : '');
                return (truoc ? truoc.charAt(0).toUpperCase() + truoc.slice(1) + ' · ' : '') + 'bỏ điểm 0: ' + f.dec(r.DIEM_TB_KHAC0, 1);
              },
              def: 'Trung bình điểm rèn luyện học kỳ của các SV đã có ĐRL (gồm cả SV điểm 0). "Bỏ điểm 0" = trung bình chỉ tính SV có điểm > 0. ' + DEF_DONGLOAT },
            { col: 'PCT_TOT_TRO_LEN', label: 'Xếp loại Tốt trở lên', icon: 'award', fmt: 'pct', meter: 'PCT_TOT_TRO_LEN', tone: ['#e6f6ec', '#0b7a3e'],
              sub: function (r, f) { return (canhBao(r) ? '⚠ Chờ phòng CTSV xác nhận · ' : '') + f.num(r.TOT_TRO_LEN) + ' SV' + (r.PCT_TOT_TRO_LEN_TRUOC !== null && r.PCT_TOT_TRO_LEN_TRUOC !== undefined ? ' · kỳ trước ' + f.pct(r.PCT_TOT_TRO_LEN_TRUOC) : ''); },
              def: '(Xuất sắc + Tốt) ÷ số SV đã có ĐRL của học kỳ. ' + DEF_XL + ' ' + DEF_DONGLOAT },
            { col: 'PCT_YEU_KEM', label: 'Xếp loại Yếu / Kém', icon: 'alert', fmt: 'pct', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) {
                var s = f.num(r.YEU_KEM) + ' SV (' + f.num(r.TRONGDO_YEUKEM_DA_NGHI) + ' đã nghỉ học) · SV còn học ' + f.pct(r.PCT_YEU_KEM_CON_HOC);
                if (r.PCT_YEU_KEM_TRUOC !== null && r.PCT_YEU_KEM_TRUOC !== undefined) s += ' · kỳ trước ' + f.pct(r.PCT_YEU_KEM_TRUOC) + ' (SV còn học ' + f.pct(r.PCT_YEU_KEM_CON_HOC_TRUOC) + ')';
                return s;
              },
              def: '(Yếu + Kém) ÷ số SV đã có ĐRL — cùng cách tính màn chính thức (gồm cả SV điểm 0, thường là đã nghỉ/không tham gia đánh giá). "SV còn học" = bỏ SV có trạng thái thôi học, buộc thôi học, nghỉ học tạm thời, chuyển trường đi ghi trên bản ghi ĐRL (cả tử số và mẫu số), ví dụ học kỳ 2025_2026_1: 7,1% toàn bộ nhưng 3,6% (557/15.606) với SV còn học.' },
            { col: 'PCT_DIEM_PHO_BIEN', label: 'SV cùng một mức điểm', icon: 'info', fmt: 'pct', tone: ['#fff4e0', '#a86a00'],
              sub: function (r, f) {
                if (!n0(r.SO_SV)) return '';
                if (canhBao(r)) return '⚠ ' + f.num(r.SV_DIEM_PHO_BIEN) + ' SV đúng ' + f.num(r.DIEM_PHO_BIEN) + ' điểm' + (r.NGAY_NHAP_DONG_LOAT ? ', nhập đồng loạt ngày ' + r.NGAY_NHAP_DONG_LOAT : '') + ' — chờ phòng CTSV xác nhận';
                return 'Mức phổ biến nhất ' + f.num(r.DIEM_PHO_BIEN) + ' điểm · không có dấu hiệu nhập đồng loạt';
              },
              def: 'Tỷ lệ SV của học kỳ có cùng mức điểm phổ biến nhất. ' + DEF_DONGLOAT + ' Ngày nhập = ngày có nhiều bản ghi tiêu chí mang mức điểm đó nhất.' },
            { khoi: 'CTSV.DRL_TIENDO', col: 'DA_CO_DRL_DC', label: 'Học kỳ đang chấm', icon: 'clock', fmt: 'num', tone: ['#e8f1fc', '#1e5fae'],
              sub: function (r, f) {
                if (!r.HOCKY_DANG_CHAM) return 'Học kỳ đang chọn đã chấm xong';
                return '/ ' + f.num(r.PHAI_DANH_GIA_DC) + ' SV thuộc diện đánh giá rèn luyện (' + f.pct(r.PCT_DANG_CHAM) + ') · HK ' + r.HOCKY_DANG_CHAM + ' · ' + f.num(r.SO_BAN_GHI_DC) + ' bản ghi ĐRL gồm cả SV đã tốt nghiệp';
              },
              def: 'Học kỳ đang chọn chưa chấm đại trà (đang học / đang chấm): số SV đang học thuộc diện đánh giá đã có ĐRL ÷ số SV phải đánh giá (cùng định nghĩa khối tiến độ theo khoa). Số bản ghi ĐRL của học kỳ gồm cả SV đã tốt nghiệp/không còn đang học được chấm sớm.' }
          ]
        }]
      },
      {
        blocks: [
          { khoi: 'CTSV.DRL_XEPLOAI', viz: 'donut', title: 'Cơ cấu xếp loại rèn luyện học kỳ', span: 4, label: 'XEPLOAI', value: 'SO_SV', fmt: 'num',
            colors: XL, sort: false, centerLabel: 'sinh viên', valueLabel: 'Số SV', subtitleFn: function (r) { return hk(r[0]); },
            tipCols: [{ col: 'DIEM_TB_NHOM', label: 'Điểm TB nhóm', fmt: 'dec1' }, { col: 'TRONGDO_0DIEM', label: 'Trong đó điểm 0' }],
            nguon: N_DRL, def: DEF_XL, empty: EMPTY_DRL,
            insight: function (r, f) {
              var t = sum(r, 'SO_SV'), g = 0, y = 0, z = 0;
              r.forEach(function (x) { if (x.XEPLOAI_MA === 'XS' || x.XEPLOAI_MA === 'G') g += n0(x.SO_SV); if (x.XEPLOAI_MA === 'Y' || x.XEPLOAI_MA === 'RLKe') { y += n0(x.SO_SV); z += n0(x.TRONGDO_0DIEM); } });
              var s = 'Tốt trở lên ' + f.pct(pctOf(g, t)) + ' (' + f.num(g) + '/' + f.num(t) + ' SV); Yếu/Kém ' + f.num(y) + ' SV' + (y ? ', trong đó ' + f.num(z) + ' SV điểm 0' : '') + '.';
              if (canhBao(r[0])) s = '⚠ ' + f.pct(r[0].PCT_DIEM_PHO_BIEN) + ' SV đúng ' + f.num(r[0].DIEM_PHO_BIEN) + ' điểm (nhập đồng loạt, chờ phòng CTSV xác nhận). ' + s;
              return s;
            } },
          { khoi: 'CTSV.DRL_NAMHOC', viz: 'donut', title: 'Xếp loại rèn luyện năm học', span: 4, label: 'XEPLOAI', value: 'SO_SV', fmt: 'num',
            colors: XL, sort: false, centerLabel: 'sinh viên', valueLabel: 'Số SV', subtitleFn: function (r) { return r[0] ? 'Năm học ' + r[0].NAMHOC : ''; },
            tipCols: [{ col: 'DIEM_TB_NHOM', label: 'Điểm TB nhóm', fmt: 'dec1' }],
            nguon: N_DRL, empty: 'Năm học này chưa tổng hợp ĐRL năm học.',
            def: 'ĐRL năm học = làm tròn trung bình các học kỳ trong năm, do phòng CTSV chạy "Tổng hợp" chọn năm học (đã đối chiếu 13.943/13.943 SV năm 2025-2026), nên mang theo đặc điểm của điểm học kỳ (năm 2025-2026 gồm học kỳ 2025_2026_2 nhập đồng loạt). Lấy năm học gần nhất đã tổng hợp, không muộn hơn năm học của học kỳ đang chọn. Phạm vi KHÁC donut học kỳ: không có ĐRL năm gồm SV đã tốt nghiệp trong năm, SV điểm 0 ở mọi học kỳ (đã thôi học/buộc thôi học) và một số SV khác (chủ yếu đang học — cần phòng CTSV kiểm tra), nên tổng nhỏ hơn số SV có ĐRL học kỳ.',
            insight: function (r, f) {
              if (!r[0]) return ''; var g = 0, a = r[0]; r.forEach(function (x) { if (x.XEPLOAI_MA === 'XS' || x.XEPLOAI_MA === 'G') g += n0(x.SO_SV); });
              var s = 'Năm học ' + a.NAMHOC + ': ' + f.num(a.TONG_SV) + ' SV có ĐRL năm, điểm TB ' + f.dec(a.DIEM_TB_CHUNG, 1) + '; Tốt trở lên ' + f.pct(pctOf(g, n0(a.TONG_SV))) + '.';
              if (n0(a.KHONG_NAM)) s += ' ' + f.num(a.SO_SV_HOCKY) + ' SV có ĐRL học kỳ trong năm; không có ĐRL năm: ' + f.num(a.KHONG_NAM_TOTNGHIEP) + ' SV đã tốt nghiệp, ' + f.num(a.KHONG_NAM_DIEM0) + ' SV điểm 0 cả năm, ' + f.num(a.KHONG_NAM_KHAC) + ' SV khác.';
              return s;
            } },
          { khoi: 'CTSV.DRL_XUHUONG', viz: 'line', title: 'Điểm rèn luyện trung bình qua các học kỳ', span: 4, x: 'HOCKY',
            y: [{ col: 'DIEM_TB', label: 'Điểm TB', fmt: 'dec1' }, { col: 'DIEM_TB_KHAC0', label: 'Điểm TB (bỏ điểm 0)', fmt: 'dec1' }], fmt: 'dec1', axisFmt: 'num',
            tipCols: [{ col: 'SO_SV', label: 'Số SV' }, { col: 'PCT_DIEM_PHO_BIEN', label: 'SV cùng một mức điểm', fmt: 'pct' }],
            nguon: N_DRL, empty: EMPTY_DRL,
            def: 'Mỗi điểm là một học kỳ chính đã chấm đại trà (≥ 15% số SV của học kỳ đông nhất), đến học kỳ đang hiển thị. ' + DEF_DONGLOAT,
            insight: function (r, f) {
              if (r.length < 2) return ''; var a = r[r.length - 1], b = r[r.length - 2];
              var s = 'Học kỳ ' + a.HOCKY + ': ' + f.dec(a.DIEM_TB, 1) + ' điểm (kỳ trước ' + f.dec(b.DIEM_TB, 1) + ').';
              if (canhBao(a)) s += ' ⚠ ' + f.pct(a.PCT_DIEM_PHO_BIEN) + ' SV học kỳ này đúng ' + f.num(a.DIEM_PHO_BIEN) + ' điểm (nhập đồng loạt, chờ phòng CTSV xác nhận) — chưa nên so trực tiếp với các kỳ trước.';
              return s;
            } },
          { khoi: 'CTSV.DRL_XUHUONG', viz: 'stacked', pct: true, title: 'Cơ cấu xếp loại rèn luyện theo học kỳ', span: 12, label: 'HOCKY', fmt: 'num', limit: 14,
            y: [{ col: 'XS', label: 'Xuất sắc', color: XL['Xuất sắc'] }, { col: 'TOT', label: 'Tốt', color: XL['Tốt'] }, { col: 'KHA', label: 'Khá', color: XL['Khá'] },
                { col: 'TB', label: 'Trung bình', color: XL['Trung bình'] }, { col: 'YEU', label: 'Yếu', color: XL['Yếu'] }, { col: 'KEM', label: 'Kém', color: XL['Kém'] }],
            tipCols: [{ col: 'SO_SV', label: 'Số SV' }, { col: 'PCT_TOT_TRO_LEN', label: 'Tốt trở lên', fmt: 'pct' }, { col: 'PCT_YEU_KEM', label: 'Yếu/Kém', fmt: 'pct' },
                      { col: 'DIEM80', label: 'SV đúng 80 điểm' }, { col: 'PCT_DIEM_PHO_BIEN', label: 'SV cùng một mức điểm', fmt: 'pct' }],
            nguon: N_DRL, def: DEF_XL + ' ' + DEF_DONGLOAT, empty: EMPTY_DRL,
            insight: function (r, f) {
              if (!r.length) return ''; var a = r[r.length - 1], b = r.length > 1 ? r[r.length - 2] : null;
              var s = 'Học kỳ ' + a.HOCKY + ': Tốt trở lên ' + f.pct(a.PCT_TOT_TRO_LEN) + (b ? ' (kỳ trước ' + f.pct(b.PCT_TOT_TRO_LEN) + ')' : '') + ', Yếu/Kém ' + f.pct(a.PCT_YEU_KEM) + '.';
              if (canhBao(a)) s += ' ⚠ ' + f.pct(a.PCT_DIEM_PHO_BIEN) + ' SV học kỳ này có đúng ' + f.num(a.DIEM_PHO_BIEN) + ' điểm (các kỳ trước: ' + f.pct(Math.max.apply(null, r.slice(0, -1).map(function (x) { return n0(x.PCT_DIEM_PHO_BIEN); }).concat([0]))) + ' cao nhất) — điểm nhập đồng loạt, chờ phòng CTSV xác nhận.';
              return s;
            } }
        ]
      },
      {
        title: 'Rèn luyện theo khoa', note: 'cùng học kỳ ĐRL ở trên',
        blocks: [
          { khoi: 'CTSV.DRL_THEOKHOA', viz: 'table', title: 'Điểm rèn luyện theo khoa', span: 7, limit: 20,
            subtitleFn: function (r) { return hk(r[0]); },
            transform: function (r) { return r.map(function (x) { var o = Object.assign({}, x); o.YEU_KEM = n0(x.YEU) + n0(x.KEM); return o; }); },
            columns: [
              { col: 'DONVI', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV', label: 'SV có ĐRL', fmt: 'num' },
              { col: 'DIEM_TB', label: 'Điểm TB', fmt: 'dec1', bar: true },
              { col: 'XS', label: 'Xuất sắc', fmt: 'num' }, { col: 'TOT', label: 'Tốt', fmt: 'num' }, { col: 'KHA', label: 'Khá', fmt: 'num' },
              { col: 'TB', label: 'TB', fmt: 'num' }, { col: 'YEU_KEM', label: 'Yếu/Kém', fmt: 'num' },
              { col: 'PCT_TOT_TRO_LEN', label: 'Tốt trở lên', fmt: 'pct' },
              { col: 'PCT_YEU_KEM', label: '% Yếu/Kém', fmt: 'pct', status: function (r) { var p = n0(r.PCT_YEU_KEM); return [p >= 10 ? 'crit' : p >= 5 ? 'warn' : 'good', fm().pct(p)]; } },
              { col: 'PCT_DIEM_PHO_BIEN', label: 'Cùng 1 mức điểm', fmt: 'pct', status: function (r) { var p = n0(r.PCT_DIEM_PHO_BIEN); return [p > 50 ? 'warn' : 'info', fm().pct(p)]; } }
            ], nguon: N_DRL, empty: EMPTY_DRL,
            def: 'Khoa quản lý chương trình đào tạo ghi trên bản ghi ĐRL (trùng 100% khoa hiện hành của SV). Màu % Yếu/Kém: xanh < 5%, vàng 5–<10%, đỏ ≥ 10%. Khoa nhỏ dễ đạt 100% — xem kèm số SV. "Cùng 1 mức điểm" = % SV của khoa có đúng mức điểm phổ biến nhất của cả phạm vi (vàng khi > 50%: dấu hiệu nhập đồng loạt). ' + DEF_DONGLOAT,
            insight: function (r, f) {
              var big = r.filter(function (x) { return n0(x.SO_SV) >= 100; }); if (big.length < 2) return '';
              var hi = big.reduce(function (a, x) { return n0(x.DIEM_TB) > n0(a.DIEM_TB) ? x : a; }), lo = big.reduce(function (a, x) { return n0(x.DIEM_TB) < n0(a.DIEM_TB) ? x : a; });
              if (canhBao(r[0])) {
                var thap = big.filter(function (x) { return n0(x.PCT_DIEM_PHO_BIEN) <= 50; }).map(function (x) { return x.DONVI + ' (' + f.pct(x.PCT_DIEM_PHO_BIEN) + ')'; });
                return '⚠ Điểm học kỳ này phần lớn nhập đồng loạt ' + f.num(r[0].DIEM_PHO_BIEN) + ' điểm nên điểm TB các khoa ≥ 100 SV chỉ chênh ' + f.dec(lo.DIEM_TB, 1) + '–' + f.dec(hi.DIEM_TB, 1) + ', không phản ánh khác biệt rèn luyện thật.' +
                  (thap.length ? ' Khoa có điểm phân tán (≤ 50% cùng mức): ' + thap.join(', ') + '.' : '');
              }
              return 'Trong các khoa ≥ 100 SV: cao nhất ' + hi.DONVI + ' (' + f.dec(hi.DIEM_TB, 1) + '), thấp nhất ' + lo.DONVI + ' (' + f.dec(lo.DIEM_TB, 1) + ').';
            } },
          { khoi: 'CTSV.DRL_TIENDO', viz: 'progress', title: 'Sinh viên đang học đã có ĐRL theo khoa', span: 5, label: 'DONVI', value: 'PCT_HOAN_THANH', thresholds: [90, 99], limit: 18,
            transform: chiTiet,
            sub: function (r) { return n0(r.CHUA_CO_DRL) ? ' thiếu ' + fm().num(r.CHUA_CO_DRL) : ''; },
            tipCols: [{ col: 'PHAI_DANH_GIA', label: 'Phải đánh giá' }, { col: 'DA_CO_DRL', label: 'Đã có ĐRL' }, { col: 'CHUA_CO_DRL', label: 'Chưa có ĐRL' },
                      { col: 'MOI_QUAY_LAI', label: 'Quay lại học sau khi kỳ bắt đầu (không tính)' }, { col: 'PCT_HOAN_THANH_2', label: 'Tỷ lệ chính xác (%)', fmt: 'dec2' },
                      { col: 'HOCKY_DANG_CHAM', label: 'Học kỳ đang chấm', fmt: 'text' }, { col: 'DA_CO_DRL_DC', label: 'Đã có ĐRL kỳ đang chấm' }, { col: 'PHAI_DANH_GIA_DC', label: 'Phải đánh giá kỳ đang chấm' }],
            subtitleFn: function (r, f) {
              if (!r.length) return ''; var p = sum(r, 'PHAI_DANH_GIA'), d = sum(r, 'DA_CO_DRL');
              return hk(r[0]) + ' (' + String(r[0].TRANG_THAI_KY || '').toLowerCase() + ') · ' + f.num(d) + '/' + f.num(p) + ' SV (' + (d < p ? f.pct(pctFloor(d, p), 2) + ' · thiếu ' + f.num(p - d) + ' SV' : '100%') + ')';
            },
            nguon: 'Sinh viên đang học (CORE_PERSON_STUDY) đối chiếu DRL_TONGHOPKETQUA', empty: EMPTY_DRL,
            def: 'Phải đánh giá = SV hiện đang học, thuộc hệ có chấm ĐRL, khóa nhập học không muộn hơn năm học của học kỳ; khoa = khoa hiện hành của SV. Không tính SV chưa có ĐRL mà có quyết định quay trở lại học tập sau ngày bắt đầu học kỳ (đang nghỉ trong học kỳ đó). SV đã tốt nghiệp/thôi học sau học kỳ đó cũng không tính, nên mẫu số nhỏ hơn số SV đã có ĐRL. Tỷ lệ không làm tròn lên 100% khi còn thiếu. Khối hiển thị học kỳ đã chấm gần nhất; học kỳ đang chọn nếu chưa chấm đại trà thì xem ở tooltip từng khoa và ô "Học kỳ đang chấm" — khi học kỳ đó đã có ≥ 5% SV được chấm, khối tự chuyển sang theo dõi tiến độ học kỳ đang chấm.',
            insight: function (r, f) {
              var t = sum(r, 'CHUA_CO_DRL'), s;
              if (!t) s = 'Tất cả sinh viên đang học thuộc diện đánh giá đã có ĐRL.';
              else {
                var m = r.reduce(function (a, x) { return n0(x.CHUA_CO_DRL) > n0(a.CHUA_CO_DRL) ? x : a; });
                s = 'Còn ' + f.num(t) + ' SV chưa có ĐRL; nhiều nhất ' + m.DONVI + ' (' + f.num(m.CHUA_CO_DRL) + ' SV).';
              }
              if (r[0] && r[0].HOCKY_DANG_CHAM && r[0].TRANG_THAI_KY !== 'Đang chấm') s += ' Học kỳ ' + r[0].HOCKY_DANG_CHAM + ' chưa chấm đại trà: ' + f.num(sum(r, 'DA_CO_DRL_DC')) + '/' + f.num(sum(r, 'PHAI_DANH_GIA_DC')) + ' SV đang học đã có ĐRL.';
              return s;
            } },
          { khoi: 'CTSV.DRL_LOP_CANHBAO', viz: 'table', title: 'Lớp có sinh viên xếp loại Yếu/Kém hoặc điểm rèn luyện TB < 70', span: 12, rank: true, limit: 10,
            subtitleFn: function (r, f) { return r[0] ? hk(r[0]) + ' · lớp quản lý từ 15 SV · ' + f.num(r[0].TONG_LOP) + ' lớp' : ''; },
            columns: [
              { col: 'MA_LOP', label: 'Lớp', fmt: 'text' }, { col: 'DONVI', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV', label: 'SV có ĐRL', fmt: 'num' }, { col: 'DIEM_TB', label: 'Điểm TB', fmt: 'dec1' },
              { col: 'YEU_KEM', label: 'Yếu/Kém', fmt: 'num' }, { col: 'TRONGDO_0DIEM', label: 'Trong đó điểm 0', fmt: 'num' },
              { col: 'TRONGDO_DA_NGHI', label: 'Trong đó đã nghỉ học', fmt: 'num' },
              { col: 'PCT_YEU_KEM', label: '% Yếu/Kém', fmt: 'pct', status: function (r) { var p = n0(r.PCT_YEU_KEM); return [p >= 10 ? 'crit' : p >= 5 ? 'warn' : p > 0 ? 'info' : 'good', fm().pct(p)]; } },
              { col: 'PCT_TOT_TRO_LEN', label: 'Tốt trở lên', fmt: 'pct' }
            ], nguon: N_DRL,
            empty: 'Không có lớp nào (≥ 15 SV) có SV xếp loại Yếu/Kém hoặc điểm rèn luyện TB < 70 trong học kỳ này.',
            def: 'Lớp = lớp quản lý ghi trên bản ghi ĐRL, từ 15 SV có ĐRL, có ít nhất 1 SV Yếu/Kém hoặc điểm TB của lớp < 70. Xếp theo % Yếu/Kém giảm dần, rồi điểm TB tăng dần; 20 lớp đầu. "Đã nghỉ học" = trạng thái thôi học, buộc thôi học, nghỉ học tạm thời, chuyển trường đi ghi trên bản ghi ĐRL.',
            insight: function (r, f) {
              var t = n0(r[0] && r[0].TONG_LOP), yk = sum(r, 'YEU_KEM'), ng = sum(r, 'TRONGDO_DA_NGHI');
              return f.num(t) + ' lớp thỏa điều kiện' + (t > r.length ? ' (hiện ' + r.length + ' lớp đầu)' : '') + '; ' + f.num(yk) + ' SV Yếu/Kém trong các lớp đang hiện, trong đó ' + f.num(ng) + ' SV đã nghỉ học.';
            } }
        ]
      },
      {
        title: 'Chuyên cần', note: 'theo học kỳ đang chọn',
        blocks: [{
          khoi: 'CTSV.CC_THEOKHOA', viz: 'kpis', nguon: N_CC, def: DEF_VANG, empty: EMPTY_CC, transform: tong,
          items: [
            { col: 'LUOT_DIEMDANH', label: 'Lượt điểm danh', icon: 'check', fmt: 'compact',
              sub: function (r, f) { return !n0(r.LUOT_DIEMDANH) ? EMPTY_CC : hk(r) + ' · ' + f.num(r.SO_SV) + ' SV, ' + f.num(r.SO_NHOM_LOP_HP) + ' nhóm lớp HP'; },
              def: 'Số lượt ghi nhận điểm danh (1 SV × 1 buổi) của các lớp học phần thuộc học kỳ, bỏ buổi "không có trong TKB" và lớp SV đã rút học phần. Nhóm lớp HP = lớp lý thuyết + thực hành cùng nhóm tính là 1.' },
            { col: 'TYLE_VANG_TIET', label: 'Tỷ lệ tiết vắng', icon: 'clock', fmt: 'pct', meter: 'TYLE_VANG_TIET', tone: ['#fff4e0', '#a86a00'],
              sub: function (r, f) { return !n0(r.LUOT_DIEMDANH) ? '' : f.compact(r.TIET_VANG) + ' / ' + f.compact(r.TONG_TIET) + ' tiết · theo lượt ' + f.pct(r.TYLE_VANG_LUOT); },
              def: 'Tiết vắng ÷ tiết đã điểm danh. ' + DEF_VANG },
            { col: 'LUOT_VANG_KP', label: 'Lượt vắng không phép', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return !n0(r.LUOT_DIEMDANH) ? '' : f.pct(r.TYLE_VANG_KP_LUOT) + ' số lượt · có phép ' + f.num(r.LUOT_VANG_CP); },
              def: 'Số lượt có kiểu "Vắng mặt" (không phép). Có phép = kiểu "Vắng mặt có phép".' },
            { col: 'SV_VANG_TREN20_DANGHOC', label: 'SV có lớp vắng > 20%', icon: 'user', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return !n0(r.LUOT_DIEMDANH) ? '' : f.pct(r.PCT_SV_VANG_TREN20) + ' / ' + f.num(r.SO_SV_DANGHOC) + ' SV đang học được điểm danh'; },
              def: DEF_20 },
            { col: 'SV_VANG_TU_50', label: 'SV vắng từ 50% số tiết', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return !n0(r.LUOT_DIEMDANH) ? '' : f.pct(r.PCT_SV_VANG_TU_50) + ' / ' + f.num(r.SV_DH_30TIET) + ' SV đang học (≥ 30 tiết) · từ 80%: ' + f.num(r.SV_VANG_TU_80); },
              def: DEF_50 },
            { col: 'LUOT_LOPHP_VANG_TREN20', label: 'Lượt SV × lớp vắng > 20%', icon: 'class', fmt: 'num',
              sub: function (r, f) { return !n0(r.LUOT_DIEMDANH) ? '' : 'gồm cả SV đã nghỉ: ' + f.num(r.SV_VANG_TREN20) + ' SV'; },
              def: 'Số cặp (sinh viên, nhóm lớp học phần) có tiết vắng > 20% tiết đã điểm danh (đã điểm danh ≥ 6 tiết), tính cả SV hiện không còn ở trạng thái đang học.' }
          ]
        },
        { khoi: 'CTSV.CC_THEOTUAN', viz: 'line', title: 'Tỷ lệ vắng theo tuần', span: 12, x: 'TUAN_BAT_DAU',
          y: [{ col: 'TYLE_VANG', label: 'Vắng (cả có phép)', fmt: 'pct' }, { col: 'TYLE_VANG_KP', label: 'Vắng không phép', fmt: 'pct' }], fmt: 'pct', axisFmt: 'pct0',
          subtitleFn: function (r) { return r[0] ? hk(r[0]) + ' · theo lượt điểm danh, tuần bắt đầu thứ Hai, đến hết tuần trước' : ''; },
          tipCols: [{ col: 'LUOT_DIEMDANH', label: 'Lượt điểm danh' }, { col: 'VANG_KP', label: 'Vắng không phép' }, { col: 'VANG_CP', label: 'Vắng có phép' }, { col: 'PCT_LUOT_SO_TUAN_MAX', label: 'Số lượt so với tuần đông nhất', fmt: 'pct' }],
          nguon: N_CC, empty: EMPTY_CC,
          def: 'Lượt vắng ÷ lượt điểm danh theo ngày ghi nhận của buổi học (không tính lớp SV đã rút học phần); chỉ lấy tuần đã kết thúc (bỏ tuần đang diễn ra) và có ít nhất 2% số lượt của tuần đông nhất. Tuần có dưới 30% số lượt của tuần đông nhất (nghỉ lễ, mùa thi, GV nhập muộn) được nêu trong nhận xét vì tỷ lệ kém ổn định.',
          insight: function (r, f) {
            if (r.length < 3) return ''; var m = r.reduce(function (a, x) { return n0(x.TYLE_VANG) > n0(a.TYLE_VANG) ? x : a; });
            var s = 'Tuần vắng nhiều nhất: ' + m.TUAN_BAT_DAU + ' (' + f.pct(m.TYLE_VANG) + (n0(m.IT_DU_LIEU) ? ', tuần ít dữ liệu: ' + f.num(m.LUOT_DIEMDANH) + ' lượt' : '') + ').';
            var it = r.filter(function (x) { return n0(x.IT_DU_LIEU); }).map(function (x) { return x.TUAN_BAT_DAU; });
            if (it.length) s += ' Tuần ít dữ liệu (< 30% số lượt tuần đông nhất): ' + it.join(', ') + ' — tỷ lệ chưa ổn định.';
            return s;
          } },
        { khoi: 'CTSV.CC_THEOKHOA', viz: 'hbar', title: 'Tỷ lệ tiết vắng theo khoa', span: 6, label: 'DONVI', y: [{ col: 'TYLE_VANG_TIET', label: 'Tỷ lệ tiết vắng', fmt: 'pct' }], fmt: 'pct', limit: 18,
          transform: chiTiet,
          subtitleFn: function (r) { return hk(r[0]); },
          tipCols: [{ col: 'SO_SV', label: 'SV được điểm danh' }, { col: 'LUOT_DIEMDANH', label: 'Lượt điểm danh' }, { col: 'TYLE_VANG_LUOT', label: 'Tỷ lệ vắng theo lượt', fmt: 'pct' },
                    { col: 'SV_VANG_TREN20_DANGHOC', label: 'SV có lớp vắng > 20%' }, { col: 'PCT_SV_VANG_TREN20', label: '% SV có lớp vắng > 20%', fmt: 'pct' }],
          nguon: N_CC, empty: EMPTY_CC,
          def: 'Khoa theo chương trình đào tạo ghi trên bản ghi điểm danh. Một số SV học 2 chương trình khác khoa nên tổng SV các khoa lớn hơn toàn trường một chút. ' + DEF_VANG,
          insight: function (r, f) { if (!r.length) return ''; var m = r.reduce(function (a, x) { return n0(x.PCT_SV_VANG_TREN20) > n0(a.PCT_SV_VANG_TREN20) ? x : a; }); return 'Vắng cao nhất: ' + r[0].DONVI + ' (' + f.pct(r[0].TYLE_VANG_TIET) + '); tỷ lệ SV có lớp vắng > 20% cao nhất: ' + m.DONVI + ' (' + f.pct(m.PCT_SV_VANG_TREN20) + ').'; } },
        { khoi: 'CTSV.CC_THEOKHOA', viz: 'hbar', title: 'Sinh viên đang học vắng từ 50% số tiết theo khoa', span: 6, label: 'DONVI', y: [{ col: 'SV_VANG_TU_50', label: 'SV vắng từ 50%', fmt: 'num' }], fmt: 'num', limit: 18,
          transform: function (r) { return chiTiet(r).filter(function (x) { return n0(x.SV_DH_30TIET) > 0; }).sort(function (a, b) { return n0(b.SV_VANG_TU_50) - n0(a.SV_VANG_TU_50) || n0(b.PCT_SV_VANG_TU_50) - n0(a.PCT_SV_VANG_TU_50); }); },
          subtitleFn: function (r, f) { return r.length ? hk(r[0]) + ' · ' + f.num(sum(r, 'SV_VANG_TU_50')) + '/' + f.num(sum(r, 'SV_DH_30TIET')) + ' SV đang học (≥ 30 tiết)' : ''; },
          tipCols: [{ col: 'SV_DH_30TIET', label: 'SV đang học đã điểm danh ≥ 30 tiết' }, { col: 'PCT_SV_VANG_TU_50', label: '% vắng từ 50%', fmt: 'pct' }, { col: 'SV_VANG_TU_80', label: 'Trong đó vắng từ 80%' }],
          nguon: N_CC, empty: EMPTY_CC, def: DEF_50,
          insight: function (r, f) {
            if (!r.length) return ''; var t = sum(r, 'SV_VANG_TU_50'); if (!t) return 'Không có SV đang học nào vắng từ 50% số tiết đã điểm danh.';
            var m = r.reduce(function (a, x) { return n0(x.PCT_SV_VANG_TU_50) > n0(a.PCT_SV_VANG_TU_50) && n0(x.SV_DH_30TIET) >= 100 ? x : a; }, r[0]);
            return f.num(t) + ' SV có dấu hiệu bỏ học (' + f.num(sum(r, 'SV_VANG_TU_80')) + ' SV vắng từ 80%); nhiều nhất ' + r[0].DONVI + ' (' + f.num(r[0].SV_VANG_TU_50) + ' SV)' + (m !== r[0] ? ', tỷ lệ cao nhất (khoa ≥ 100 SV) ' + m.DONVI + ' (' + f.pct(m.PCT_SV_VANG_TU_50) + ')' : '') + '.';
          } }
        ]
      },
      {
        title: 'Cần theo dõi về chuyên cần', note: 'danh sách để phòng CTSV, khoa và giảng viên xử lý',
        blocks: [
          { khoi: 'CTSV.CC_LOPHP_CANHBAO', viz: 'table', title: 'Lớp học phần có tỷ lệ vắng cao nhất', span: 12, rank: true, limit: 10,
            subtitleFn: function (r) { return r[0] ? hk(r[0]) + ' · nhóm lớp từ 10 SV' : ''; },
            columns: [
              { col: 'MA_LOP', label: 'Mã lớp', fmt: 'text' }, { col: 'TEN_HOC_PHAN', label: 'Học phần', fmt: 'text' },
              { col: 'DONVI_SV', label: 'Khoa (đa số SV)', fmt: 'text' }, { col: 'SO_SV', label: 'SV', fmt: 'num' },
              { col: 'LUOT_DIEMDANH', label: 'Lượt điểm danh', fmt: 'num' },
              { col: 'TYLE_VANG_TIET', label: 'Tiết vắng', fmt: 'pct', bar: true },
              { col: 'SV_VANG_TREN20', label: 'SV vắng > 20%', fmt: 'num' },
              { col: 'PCT_SV_VANG_TREN20', label: '% SV vắng > 20%', fmt: 'pct', status: function (r) { var p = n0(r.PCT_SV_VANG_TREN20); return [p >= 50 ? 'crit' : p >= 30 ? 'warn' : 'info', fm().pct(p)]; } }
            ], nguon: N_CC, empty: EMPTY_CC,
            def: 'Nhóm lớp = lớp lý thuyết và thực hành cùng nhóm (mã hiển thị là mã nhỏ nhất của nhóm). Xếp theo tỷ lệ tiết vắng giảm dần; 20 nhóm đầu. Lớp chuyên đề/đồ án ít buổi có thể có tỷ lệ cao do mẫu số nhỏ. Khi lọc khoa chỉ tính SV của khoa đó. ' + DEF_VANG,
            insight: function (r, f) { var k = r.filter(function (x) { return n0(x.PCT_SV_VANG_TREN20) >= 50; }).length; return k ? k + ' nhóm lớp trong danh sách có từ 50% SV vắng quá 20% số tiết đã điểm danh.' : ''; } },
          { khoi: 'CTSV.CC_SV_VANGNHIEU', viz: 'table', title: 'Sinh viên đang học vắng nhiều lớp học phần nhất', span: 12, rank: true, limit: 10,
            subtitleFn: function (r, f) { return r[0] ? hk(r[0]) + ' · 30 SV đầu trong ' + f.num(r[0].TONG_SV_CANH_BAO) + ' SV có lớp vắng > 20%' : ''; },
            columns: [
              { col: 'MA_SV', label: 'Mã SV', fmt: 'text' }, { col: 'HO_TEN', label: 'Họ tên', fmt: 'text' },
              { col: 'LOP_QL', label: 'Lớp', fmt: 'text' }, { col: 'DONVI', label: 'Khoa', fmt: 'text' },
              { col: 'SO_LOP_HP', label: 'Số lớp HP', fmt: 'num' },
              { col: 'SO_LOP_VANG_TREN20', label: 'Lớp vắng > 20%', fmt: 'num', status: function (r) { var a = n0(r.SO_LOP_VANG_TREN20), b = n0(r.SO_LOP_HP); return [a >= b ? 'crit' : 'warn', a + '/' + b]; } },
              { col: 'TIET_VANG_KP', label: 'Tiết vắng KP', fmt: 'num' }, { col: 'TIET_VANG_CP', label: 'Tiết vắng CP', fmt: 'num' },
              { col: 'TYLE_VANG_TIET', label: 'Tỷ lệ tiết vắng', fmt: 'pct', bar: true }
            ], nguon: N_CC, empty: EMPTY_CC,
            def: DEF_20 + ' Xếp theo số lớp vắng > 20% rồi số tiết vắng. Lớp = lớp quản lý hiện hành. Danh sách phục vụ phòng CTSV/khoa liên hệ sinh viên.',
            insight: function (r, f) { var k = r.filter(function (x) { return n0(x.SO_LOP_VANG_TREN20) >= n0(x.SO_LOP_HP); }).length; return k ? k + '/' + r.length + ' SV trong danh sách vắng quá 20% ở tất cả các lớp đang học — có dấu hiệu bỏ học.' : ''; } }
        ]
      },
      {
        title: 'Biến động người học & khảo sát', note: 'theo năm học của học kỳ đang chọn',
        blocks: [
          { khoi: 'CTSV.QD_BIENDONG', viz: 'table', title: 'Quyết định về người học trong năm học', span: 7,
            subtitleFn: function (r) { return r[0] ? 'Năm học ' + r[0].NAM_HOC + ' (' + r[0].KHOANG_THOIGIAN + ') · so cùng kỳ ' + r[0].KHOANG_CUNGKY : ''; },
            columns: [
              { col: 'LOAI_QUYETDINH', label: 'Loại quyết định', fmt: 'text' },
              { col: 'SO_QD', label: 'Số QĐ', fmt: 'num' },
              { col: 'SO_SV', label: 'Số SV', fmt: 'num', bar: true },
              { col: 'SO_SV_CUNGKY_NAMTRUOC', label: 'Cùng kỳ năm trước', fmt: 'num' },
              { col: 'CHENH_LECH', label: 'Chênh lệch', fmt: 'num', status: function (r) {
                var d = n0(r.CHENH_LECH), ma = r.LOAI_MA || '', bad = /THOIHOC|NGHIHOCTAMTHOI|CHUYENTRUONGDI|KYLUAT/.test(ma), good = /QUAYTROLAI|KHENTHUONG|CHUYENTRUONGDEN/.test(ma);
                var t = (d > 0 ? '+' : d < 0 ? '−' : '') + fm().num(Math.abs(d));
                // một trong hai kỳ bằng 0 (thường do chưa tới đợt xét, vd buộc thôi học) hoặc dòng đề xuất → không đánh giá tốt/xấu
                if (d === 0 || !n0(r.SO_SV) || !n0(r.SO_SV_CUNGKY_NAMTRUOC) || /DEXUAT/.test(ma)) return ['info', t + (!n0(r.SO_SV) && n0(r.SO_SV_CUNGKY_NAMTRUOC) ? ' · năm nay chưa có QĐ' : '')];
                return [bad ? (d > 0 ? 'crit' : 'good') : good ? (d > 0 ? 'good' : 'warn') : 'info', t]; } }
            ], nguon: 'Quyết định (QLSV_QUYETDINH) và danh sách SV trong quyết định (QLSV_QUYETDINH_NGUOIHOC)',
            empty: 'Không có quyết định nào trong năm học đang chọn và cùng kỳ năm trước.',
            def: 'Số SV khác nhau có tên trong quyết định của từng loại, theo ngày ký quyết định, từ 01/08 đầu năm học đến hôm nay (hoặc 31/07 nếu năm học đã qua); so cùng khoảng ngày năm trước. Riêng công nhận tốt nghiệp: QĐ thuộc năm học của học kỳ (đợt xét) gắn với quyết định (QĐ chưa gắn học kỳ thì theo ngày ký, 01/09–31/08), ký đến hôm nay; cùng kỳ = đợt xét năm học trước ký đến cùng ngày năm trước — trùng trang Người học và Tốt nghiệp. Khoa theo chương trình đào tạo ghi trong quyết định. Chỉ hiện loại có quyết định ở một trong hai kỳ (khen thưởng hiện chưa có dữ liệu, kỷ luật rất ít). Bản ghi không mang số quyết định dạng "…/QĐ-…" được tách thành dòng "đề xuất" riêng — năm 2026-2027 là đề xuất "2026.08.14. ĐX01" đổi ngành cho 349 tân SV khóa 2026 (đổi nguyện vọng, chưa thực thi), không phải chuyển ngành giữa khóa. Màu chênh lệch: không đánh giá (xám) khi một trong hai kỳ bằng 0 — các loại theo đợt xét như buộc thôi học phụ thuộc thời điểm ban hành; công nhận tốt nghiệp luôn để xám vì nhiều hay ít phụ thuộc thời điểm ký QĐ của từng đợt, không phản ánh chất lượng.',
            insight: function (r, f) {
              var by = {}; r.forEach(function (x) { by[x.LOAI_MA] = x; });
              var p = []; [['QLSV.QD.THOIHOC', 'Thôi học'], ['QLSV.QD.BUOCTHOIHOC', 'Buộc thôi học'], ['QLSV.QD.NGHIHOCTAMTHOI', 'Nghỉ học tạm thời']].forEach(function (k) {
                var x = by[k[0]]; if (x) p.push(k[1] + ' ' + f.num(x.SO_SV) + ' SV (cùng kỳ ' + f.num(x.SO_SV_CUNGKY_NAMTRUOC) + ')');
              });
              var s = p.length ? p.join('; ') + '.' : '';
              var b = by['QLSV.QD.BUOCTHOIHOC']; if (b && !n0(b.SO_SV) && n0(b.SO_SV_CUNGKY_NAMTRUOC)) s += ' Năm nay chưa ban hành đợt buộc thôi học nào.';
              var dx = r.filter(function (x) { return n0(x.DE_XUAT); }); if (dx.length) s += ' ' + dx.map(function (x) { return f.num(x.SO_SV) + ' SV thuộc ' + x.LOAI_QUYETDINH.toLowerCase(); }).join('; ') + ' (tách riêng, chưa phải quyết định).';
              return s;
            } },
          { khoi: 'CTSV.KS_TIENDO', viz: 'progress', title: 'Tiến độ các đợt khảo sát', span: 5, label: 'TEN_KEHOACH', value: 'PCT_HOAN_THANH', thresholds: [50, 80], limit: 10,
            sub: function (r) { return ' ' + fm().num(r.LUOT_DA_KS) + '/' + fm().num(r.LUOT_PHAI_KS); },
            subtitleFn: function (r) { if (!r.length) return ''; var o = r.filter(function (x) { return x.TINH_TRANG === 'Đang mở'; }).length; return 'Năm học ' + r[0].NAM_HOC + ' · ' + r.length + ' đợt, ' + o + ' đợt đang mở'; },
            tipCols: [{ col: 'NGAY_BAT_DAU', label: 'Bắt đầu', fmt: 'text' }, { col: 'NGAY_KET_THUC', label: 'Kết thúc', fmt: 'text' }, { col: 'TINH_TRANG', label: 'Tình trạng', fmt: 'text' },
                      { col: 'LUOT_PHAI_KS', label: 'Lượt phải khảo sát' }, { col: 'LUOT_DA_KS', label: 'Lượt đã khảo sát' },
                      { col: 'SO_NGUOI_DUOC_MOI', label: 'Người được mời' }, { col: 'SO_NGUOI_DA_THAM_GIA', label: 'Người đã tham gia' }],
            nguon: 'Kế hoạch khảo sát (KS_KEHOACHKHAOSAT) và phân công người khảo sát (KS_DOITUONG_THAMGIA_DUOC_KS)',
            empty: 'Năm học này chưa có đợt khảo sát nào có người tham gia.',
            def: 'Đã khảo sát = lượt có trạng thái hoàn thành (cách đếm của báo cáo khảo sát của hệ thống). Phiếu khảo sát học phần tính mỗi SV × học phần × giảng viên là 1 lượt. Lấy các kế hoạch thuộc năm học của học kỳ đang chọn, xếp theo số lượt. Lọc khoa/hệ theo khoa, hệ hiện hành của người được mời (người không phải SV bị loại khi lọc).',
            insight: function (r, f) {
              var big = r.filter(function (x) { return x.TINH_TRANG === 'Đang mở' && n0(x.LUOT_PHAI_KS) >= 1000; }); if (!big.length) return '';
              var lo = big.reduce(function (a, x) { return n0(x.PCT_HOAN_THANH) < n0(a.PCT_HOAN_THANH) ? x : a; });
              return 'Đợt đang mở có tỷ lệ thấp nhất: ' + lo.TEN_KEHOACH + ' — ' + f.pct(lo.PCT_HOAN_THANH) + ' (' + f.num(lo.SO_NGUOI_DA_THAM_GIA) + '/' + f.num(lo.SO_NGUOI_DUOC_MOI) + ' người, kết thúc ' + lo.NGAY_KET_THUC + ').';
            } }
        ]
      }
    ]
  });
})();
