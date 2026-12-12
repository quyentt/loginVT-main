/* Dashboard Kết quả học tập & Xử lý học vụ (vai trò ApisQuanLyDiem, TKTDND, ApisXuLyHocVu). Dữ liệu: AICREATE_DB_KETQUA (chỉ đọc). 2026-12-11
   Học kỳ "Tự động": khối kết quả = AICREATE_DB_KETQUA.MaKyKetQua (kỳ chính mới nhất đã đủ điểm, ≥ 90% lượt SV – học phần có điểm TK),
   khối nhập điểm = MaKyTienDo (kỳ còn đang nhập điểm). Kỳ chọn chưa đủ điểm → cột CHUA_DU_DIEM = 1, không so sánh kỳ trước. */
(function () {
  var NGUON_THKQ = 'Điểm trung bình học kỳ hệ 4 đã tổng hợp (DIEM_TONGHOPKETQUA, phạm vi học kỳ, điểm cao nhất) — cùng nguồn với "Tổng kết học kỳ" và chức năng Xếp loại học tập';
  var NGUON_TKM = 'Điểm tổng kết học phần (DIEM_NGUOIHOC_TONGKETMON)';
  var NGUON_XN = 'Lớp học phần (TKB_LOPMONHOC) + nhật ký xác nhận điểm (DIEM_XACNHAN) + điểm tổng kết học phần';
  var NGUON_XLHV = 'Kết quả xét xử lý học vụ (XLHV_KETQUAXULY) của các kế hoạch xét theo học kỳ';
  var MAU_XL = { 'Xuất sắc': '#1d7a46', 'Giỏi': '#3aa865', 'Khá': '#257de0', 'Trung bình': '#9aa9bd', 'Yếu': '#f0a33a', 'Kém': '#dc3c3d' };
  var RONG_SV = 'Không có sinh viên có kết quả trong phạm vi đang chọn (khoa không quản lý sinh viên hoặc hệ chưa có dữ liệu) — xem các khối theo khoa phụ trách học phần.';
  function isNull(v) { return v === null || v === undefined || v === ''; }
  function n1(v) { return (Math.round((+v || 0) * 10) / 10).toString().replace('.', ','); }
  function pctTxt(v) { return isNull(v) ? '–' : n1(v) + '%'; }
  function dec2(v) { return isNull(v) ? '–' : (Math.round((+v || 0) * 100) / 100).toFixed(2).replace('.', ','); }
  function soTxt(v) { return isNull(v) ? '–' : Math.round(+v || 0).toLocaleString('vi-VN'); }
  function kyTxt(r) { return r && r.KY ? 'Học kỳ ' + r.KY : ''; }
  function sum(rows, c) { return rows.reduce(function (a, r) { return a + (+r[c] || 0); }, 0); }
  // kỳ đang xem chưa đủ điểm (đang nhập điểm): % lượt SV – học phần có điểm tổng kết < 90
  function chuaDu(r) { return r && +r.CHUA_DU_DIEM === 1; }
  function canhBaoKy(r) { return chuaDu(r) ? ' · CHƯA ĐỦ ĐIỂM (' + pctTxt(r.PCT_PHU_DIEM) + ' lượt có điểm TK)' : ''; }
  function luuYKy(r) { return chuaDu(r) ? 'Lưu ý: học kỳ ' + r.KY + ' đang nhập điểm, mới ' + pctTxt(r.PCT_PHU_DIEM) + ' lượt SV – học phần có điểm tổng kết — số liệu chưa phải kết quả cuối. ' : ''; }
  // vì sao không có số kỳ trước (cột *_TRUOC = NULL)
  function lyDoKhongSS(r) {
    if (chuaDu(r)) return 'chưa so sánh (kỳ đang nhập điểm)';
    if (!r.KY_TRUOC) return '';
    if (+r.CO_SO_SANH === 0) return 'không so sánh: ' + r.KY_TRUOC + ' chỉ ' + pctTxt(r.KT_PCT_TONGHOP) + ' SV được tổng hợp điểm';
    return r.KY_TRUOC + ' không có dữ liệu trong phạm vi này';
  }
  // ô phụ: lý do đầy đủ đã ghi ở ô Điểm TB, ở đây chỉ ghi ngắn
  function khongSSNgan(r) { return chuaDu(r) ? 'chưa so sánh' : r.KY_TRUOC ? 'không so sánh kỳ trước' : ''; }
  function khongSS(r, prev) { return isNull(prev) && khongSSNgan(r) ? ' · ' + khongSSNgan(r) : ''; }
  // tỷ lệ xếp loại chia cho số dòng SV × CTĐT (SO_DONG), không phải số người
  var DEF_SODONG = ' Tỷ lệ tính trên số dòng kết quả SV × CTĐT (SO_DONG; SV học 2 CTĐT tính 2 lần), nên mẫu số lớn hơn số SV của ô đầu vài chục.';
  function noi(a) { return a.filter(Boolean).join(' · '); }

  AIDB.register({
    key: 'KETQUA',
    viec: [
      { khoi: 'KETQUA.XLHV_KPI', col: 'BTH_CON_DANG_HOC', label: 'sinh viên diện buộc thôi học vẫn ở trạng thái đang học', muc: 'do', den: 'KETQUA.XLHV_THEO_KHOA',
        link: ['/modules/raquyetdinh/html/raquyetdinh.html', '/modules/thuchienxulyhocvu/html/thuchienxulyhocvu.html'],
        sub: function (r) { return 'Kết quả xử lý học vụ kỳ ' + r.KY + ' · cần ra quyết định thôi học'; } },
      { khoi: 'KETQUA.TIENDO_NHAPDIEM', col: 'LOP_CHUA_HOANTHANH', label: 'lớp học phần chưa xác nhận hoàn thành nhập điểm', muc: 'vang', den: 'KETQUA.LOP_CHUA_HOANTHANH',
        link: ['/modules/thongke/html/nhapdiemlophocphan.html', '/modules/nhapdiem/html/nhapdiem.html'],
        sub: function (r, f) { return 'Kỳ ' + r.KY + ' · đã xong ' + f.num(r.LOP_HOANTHANH_NHAPDIEM) + '/' + f.num(r.TONG_LOP) + ' lớp'; } },
      { khoi: 'KETQUA.XLHV_KPI', col: 'SV_CHUA_CHOT', label: 'sinh viên trong kế hoạch xử lý học vụ chưa chọn "Kết quả chính"', muc: 'vang', den: 'KETQUA.XLHV_THEO_KHOA',
        link: ['/modules/thuchienxulyhocvu/html/thuchienxulyhocvu.html', '/modules/kehoachxuly/html/kehoachxuly.html'],
        sub: function (r, f) { return f.num(r.CANH_BAO_CHUA_CHOT) + ' cảnh báo · ' + f.num(r.BUOC_THOI_HOC_CHUA_CHOT) + ' buộc thôi học · kỳ ' + r.KY; } }
    ],
    title: 'Tổng quan Kết quả học tập & Xử lý học vụ',
    subtitle: 'Điểm trung bình, xếp loại, tỷ lệ đạt học phần, tiến độ nhập điểm và cảnh báo học vụ',
    filters: [{ code: 'HOCKY', loai: 'KETQUA.HOCKY', label: 'Học kỳ', all: 'Tự động' }, 'DONVI', 'HE'],
    filterNote: 'Học kỳ "Tự động": khối kết quả lấy học kỳ chính mới nhất đã đủ điểm (≥ 90% lượt SV – học phần có điểm tổng kết), khối nhập điểm lấy học kỳ còn đang nhập điểm. Chọn kỳ "chưa đủ điểm" thì số liệu kết quả là tạm thời và không so sánh kỳ trước. ' +
      'Khoa: theo khoa quản lý SV — ô chỉ số, xếp loại, kết quả theo khoa, xử lý học vụ, tích lũy, xu hướng đạt và phổ điểm (riêng 2 khối sau: khoa không quản lý SV như Khoa Cơ bản thì lấy theo học phần khoa phụ trách); theo khoa phụ trách học phần — tỷ lệ đạt theo khoa phụ trách, học phần không đạt cao, tiến độ nhập điểm.',
    footer: 'Điểm trung bình học kỳ tính trên các học phần sinh viên đã học trong kỳ (kể cả học phần điểm F), thang 4, lần điểm cao nhất; xếp loại theo ngưỡng trường đang cấu hình (Xuất sắc ≥ 3,60 · Giỏi ≥ 3,20 · Khá ≥ 2,50 · Trung bình ≥ 2,00 · Yếu ≥ 1,00 · Kém < 1,00), tính trực tiếp trên điểm hiện tại nên có thể khác kết quả Xếp loại học tập đã chốt. Tỷ lệ đạt học phần không tính học phần điều kiện chấm Đạt/Không đạt (GDQP-AN, GDTC…). Cảnh báo / buộc thôi học là kết quả xét của kế hoạch xử lý học vụ, chưa phải quyết định.',
    sections: [
      {
        blocks: [{
          khoi: 'KETQUA.KPI_HOCKY', viz: 'kpis', nguon: NGUON_THKQ,
          items: [
            { col: 'SO_SV', label: 'Sinh viên có kết quả học kỳ', icon: 'users', fmt: 'num', hero: true,
              sub: function (r, f) { if (!(+r.SO_SV)) return r.GHI_CHU_RONG || ''; return kyTxt(r) + ' · ' + f.num(r.SO_SV_CO_DIEM_HP) + ' SV có điểm học phần' + canhBaoKy(r); },
              def: 'Số sinh viên có điểm trung bình học kỳ (đã học ít nhất 1 tín chỉ trong kỳ). Số "có điểm học phần" đếm từ điểm tổng kết học phần — chênh lệch nhỏ là SV đã tốt nghiệp / thôi học mà hệ thống không tổng hợp lại. Học kỳ "Tự động" = học kỳ chính mới nhất đã có điểm tổng kết cho ≥ 90% lượt SV – học phần của các lớp học phần.' },
            { col: 'GPA_TB', label: 'Điểm TB học kỳ (hệ 4)', icon: 'star', fmt: 'dec2', prev: 'GPA_TB_TRUOC', better: 'up',
              sub: function (r) { if (!(+r.SO_SV)) return ''; return isNull(r.GPA_TB_TRUOC) ? lyDoKhongSS(r) : ''; },
              def: 'Trung bình cộng điểm TB học kỳ (thang 4) của các sinh viên có kết quả. Kỳ trước = học kỳ chính liền trước; chỉ so sánh khi kỳ đang xem đã đủ điểm và kỳ trước có ≥ 90% SV có điểm học phần được tổng hợp điểm TB (dữ liệu tổng hợp chỉ đủ từ 2025_2026_1; 2024_2025_2 mới 64,6%).' },
            { col: 'PCT_GIOI_TRO_LEN', label: 'Giỏi & Xuất sắc', icon: 'award', fmt: 'pct', meter: 'PCT_GIOI_TRO_LEN', prev: 'PCT_GIOI_TRO_LEN_TRUOC', better: 'up',
              sub: function (r, f) { if (!(+r.SO_SV)) return ''; return f.num(r.SO_GIOI_TRO_LEN) + ' / ' + f.num(r.SO_DONG) + ' lượt SV×CTĐT' + khongSS(r, r.PCT_GIOI_TRO_LEN_TRUOC); },
              def: 'Tỷ lệ sinh viên có điểm TB học kỳ ≥ 3,20.' + DEF_SODONG },
            { col: 'PCT_KHA_TRO_LEN', label: 'Khá trở lên', icon: 'check', fmt: 'pct', meter: 'PCT_KHA_TRO_LEN', prev: 'PCT_KHA_TRO_LEN_TRUOC', better: 'up',
              sub: function (r, f) { if (!(+r.SO_SV)) return ''; return f.num(r.SO_KHA_TRO_LEN) + ' / ' + f.num(r.SO_DONG) + ' lượt SV×CTĐT' + khongSS(r, r.PCT_KHA_TRO_LEN_TRUOC); },
              def: 'Tỷ lệ sinh viên có điểm TB học kỳ ≥ 2,50.' + DEF_SODONG },
            { col: 'PCT_YEU_KEM', label: 'Yếu – Kém (< 2,00)', icon: 'alert', fmt: 'pct', tone: ['#fdeaea', '#b42324'], prev: 'PCT_YEU_KEM_TRUOC', better: 'down',
              sub: function (r, f) { if (!(+r.SO_SV)) return ''; return f.num(r.SO_YEU_KEM) + ' lượt (' + f.num(r.SO_KEM) + ' Kém, ' + f.num(r.SO_DIEM_TB_0) + ' điểm TB 0)' + khongSS(r, r.PCT_YEU_KEM_TRUOC); },
              def: 'Tỷ lệ sinh viên có điểm TB học kỳ < 2,00. Điểm TB học kỳ tính cả học phần điểm F, nên SV bỏ học phần / không đủ điều kiện dự thi (điểm 0) kéo tỷ lệ này lên; "điểm TB 0" = SV bị F toàn bộ học phần trong kỳ.' + DEF_SODONG },
            { col: 'PCT_TC_DAT', label: 'Tín chỉ đạt', icon: 'book', fmt: 'pct', meter: 'PCT_TC_DAT', prev: 'PCT_TC_DAT_TRUOC', better: 'up',
              sub: function (r, f) { if (!(+r.SO_SV)) return ''; return f.num(r.TC_DAT) + ' / ' + f.num(r.TC_HOC) + ' TC' + khongSS(r, r.PCT_TC_DAT_TRUOC); },
              def: 'Số tín chỉ đạt ÷ số tín chỉ đã học trong kỳ (cộng mọi sinh viên có kết quả).' }
          ]
        }]
      },
      {
        title: 'Tiến độ nhập điểm', note: 'mặc định học kỳ đang nhập điểm · theo khoa phụ trách học phần · dữ liệu lớp học phần có từ 2025_2026_2',
        blocks: [{
          khoi: 'KETQUA.TIENDO_NHAPDIEM', viz: 'kpis', nguon: NGUON_XN, hero: false, hideWhenEmpty: true,
          items: [
            { col: 'PCT_LOP_HOANTHANH', label: 'Lớp GV đã xác nhận hoàn thành nhập điểm', icon: 'check', fmt: 'pct', meter: 'PCT_LOP_HOANTHANH',
              sub: function (r, f) { return f.num(r.LOP_HOANTHANH_NHAPDIEM) + ' / ' + f.num(r.TONG_LOP) + ' lớp có SV · ' + kyTxt(r); },
              def: 'Lớp mở (không tính lớp hủy / lớp đã xóa) có SV đăng ký hiệu lực hoặc có trong danh sách điểm (đã trừ SV rút học phần) — cùng số "lớp có SV" của trang Đào tạo — mà thao tác xác nhận gần nhất của giảng viên là "Hoàn thành nhập điểm" (đã mở khóa lại thì tính là chưa); lớp chưa có danh sách điểm tính là chưa xác nhận. Học kỳ "Tự động" = học kỳ chính còn đang nhập điểm (kỳ trước chưa đủ 90% lượt có điểm tổng kết thì vẫn theo dõi kỳ trước, không nhảy sang kỳ vừa bắt đầu). Không áp bộ lọc hệ.' },
            { col: 'LOP_CHUA_HOANTHANH', label: 'Lớp chưa xác nhận', icon: 'clock', fmt: 'num', tone: ['#fdf3e2', '#a8650b'],
              sub: function (r, f) { return (+r.LOP_CHUA_CO_DSD ? 'Gồm ' + f.num(r.LOP_CHUA_CO_DSD) + ' lớp chưa có danh sách điểm · ' : '') + 'xem danh sách ở cuối trang'; },
              def: 'Số lớp học phần có SV chưa xác nhận hoàn thành nhập điểm, đã mở khóa mà chưa xác nhận lại, hoặc chưa có danh sách điểm. Trường chưa khai hạn nộp điểm nên chưa tính "quá hạn".' },
            { col: 'PCT_LOP_CONGBO', label: 'Lớp đã công bố điểm', icon: 'file', fmt: 'pct', meter: 'PCT_LOP_CONGBO',
              sub: function (r, f) { return f.num(r.LOP_DA_CONGBO) + ' / ' + f.num(r.TONG_LOP) + ' lớp'; },
              def: 'Lớp học phần có thao tác gần nhất loại "Công bố điểm" là công bố (chưa hủy công bố).' },
            { col: 'PCT_LUOT_CO_DIEM_TK', label: 'Lượt đăng ký đã có điểm tổng kết', icon: 'exam', fmt: 'pct', meter: 'PCT_LUOT_CO_DIEM_TK',
              sub: function (r, f) { return f.num(r.LUOT_CO_DIEM_TK) + ' / ' + f.num(r.LUOT_DANGKY) + ' lượt SV – học phần'; },
              def: 'Cặp sinh viên – học phần (có đăng ký hiệu lực hoặc có trong danh sách điểm của các lớp học phần của kỳ; không tính lớp hủy, không tính SV đã rút học phần) đã có điểm tổng kết học phần. Điểm thi do khảo thí nhập nên điểm tổng kết thường có sau khi GV xác nhận phần điểm quá trình. Kỳ đạt ≥ 90% được coi là "đủ điểm" để các khối kết quả dùng làm kỳ mặc định.' }
          ]
        }]
      },
      {
        title: 'Xu hướng & cơ cấu kết quả',
        blocks: [
          { khoi: 'KETQUA.XUHUONG_DAT_HP', viz: 'line', title: 'Tỷ lệ đạt học phần qua 6 học kỳ chính', span: 7, x: 'KY_NHAN', fmt: 'pct', axisFmt: 'pct0',
            y: [{ col: 'PCT_DAT', label: '% lượt đạt', fmt: 'pct', color: '#2e9e5b' }, { col: 'PCT_DIEM_A', label: '% điểm A / A+', fmt: 'pct', color: '#257de0' }, { col: 'PCT_DIEM_0', label: '% điểm 0 (bỏ học / không đủ ĐK thi)', fmt: 'pct', color: '#dc3c3d' }],
            tipCols: [{ col: 'SO_SV', label: 'Số SV có điểm' }, { col: 'LUOT_HOC_PHAN', label: 'Lượt SV – học phần' }, { col: 'LUOT_DAT', label: 'Lượt đạt' }, { col: 'DIEM_TB_HE10', label: 'Điểm TB hệ 10', fmt: 'dec2' }, { col: 'LUOT_HP_DIEUKIEN_KHONG_TINH', label: 'Lượt HP điều kiện (không tính)' }, { col: 'PCT_PHU_DIEM', label: '% lượt có điểm TK', fmt: 'pct' }],
            subtitleFn: function (r) { if (!r[0]) return ''; return r[0].LOC_THEO === 'HP' ? 'Học phần do khoa phụ trách (khoa không quản lý sinh viên)' : r[0].LOC_THEO === 'SV' ? 'Sinh viên thuộc khoa quản lý đang chọn' : 'Toàn trường · không tính học phần điều kiện (Đạt/Không đạt)'; },
            empty: RONG_SV, nguon: NGUON_TKM,
            def: 'Mỗi cặp sinh viên – học phần trong kỳ tính 1 lượt; đạt nếu có lần học / thi nào đạt (sau thi lại). Không tính học phần điều kiện (≥ 50% lượt của học phần trong kỳ chấm P/NP: GDQP-AN, GDTC, sinh hoạt công dân) vì gần như 100% đạt và số lượng dao động mạnh giữa các kỳ (riêng 2025_2026_1 các học phần này chấm điểm số nên vẫn tính). Điểm 0 = kết quả cuối không đạt với điểm hệ 10 bằng 0 (thường do bỏ học phần hoặc không đủ điều kiện dự thi). Lọc khoa: theo khoa quản lý SV; khoa không quản lý SV thì theo học phần khoa phụ trách. Kỳ ghi "(chưa đủ điểm)" là kỳ đang nhập điểm.',
            insight: function (r) {
              if (!r.length) return ''; var l = r[r.length - 1], p = r.length > 1 ? r[r.length - 2] : null;
              return luuYKy(l) + 'Kỳ ' + l.KY + ': ' + pctTxt(l.PCT_DAT) + ' lượt đạt' + (p ? ' (kỳ ' + p.KY + ': ' + pctTxt(p.PCT_DAT) + ')' : '') + ', điểm 0 chiếm ' + pctTxt(l.PCT_DIEM_0) + ' trên ' + soTxt(l.LUOT_HOC_PHAN) + ' lượt.';
            } },
          { khoi: 'KETQUA.XEPLOAI_HOCKY', viz: 'bar', title: 'Xếp loại học tập học kỳ', span: 5, x: 'XEP_LOAI', fmt: 'pct', axisFmt: 'pct0',
            y: [{ col: 'TY_LE', label: 'Kỳ đang xem', fmt: 'pct', color: '#257de0' }, { col: 'TY_LE_KY_TRUOC', label: 'Kỳ trước', fmt: 'pct', color: '#b8c4d4' }],
            columns: [{ col: 'XEP_LOAI', label: 'Xếp loại', fmt: 'text' }, { col: 'KHOANG', label: 'Khoảng điểm', fmt: 'text' }, { col: 'TY_LE', label: 'Tỷ lệ', fmt: 'pct' },
                      { col: 'SO_SV', label: 'Số SV', fmt: 'num' }, { col: 'TY_LE_KY_TRUOC', label: 'Tỷ lệ kỳ trước', fmt: 'pct' }, { col: 'SO_SV_KY_TRUOC', label: 'Số SV kỳ trước', fmt: 'num' }],
            tipExtra: function (r) {
              return [{ label: 'Khoảng điểm', value: r.KHOANG }, { label: 'Số SV ' + r.KY, value: soTxt(r.SO_SV) + ' / ' + soTxt(r.TONG_SV) }]
                .concat(isNull(r.SO_SV_KY_TRUOC) ? [] : [{ label: 'Số SV ' + r.KY_TRUOC, value: soTxt(r.SO_SV_KY_TRUOC) + ' / ' + soTxt(r.TONG_SV_KY_TRUOC) }]);
            },
            subtitleFn: function (r) { var a = r[0]; if (!a) return ''; return '% sinh viên · ' + a.KY + (isNull(a.TY_LE_KY_TRUOC) ? (lyDoKhongSS(a) ? ' · ' + lyDoKhongSS(a) : '') : ' so với ' + a.KY_TRUOC) + canhBaoKy(a); },
            empty: RONG_SV, nguon: NGUON_THKQ,
            def: 'Xếp loại theo điểm TB học kỳ hệ 4 với ngưỡng của trường (bảng tiêu chuẩn xếp loại học tập). Tỷ lệ trên tổng số dòng kết quả SV × chương trình của từng kỳ (SO_DONG / TONG_SV; SV học 2 CTĐT tính 2 lần). Cột "Kỳ trước" chỉ hiện khi kỳ đang xem đã đủ điểm và kỳ trước có ≥ 90% SV được tổng hợp điểm TB.',
            insight: function (r) {
              if (!r.length) return ''; var a = r[0], g = 0, y = 0, gt = 0, yt = 0, t = +a.TONG_SV || 0, tt = +a.TONG_SV_KY_TRUOC || 0;
              r.forEach(function (x) { if (x.TT <= 2) { g += +x.SO_SV || 0; gt += +x.SO_SV_KY_TRUOC || 0; } if (x.TT >= 5) { y += +x.SO_SV || 0; yt += +x.SO_SV_KY_TRUOC || 0; } });
              if (!t) return '';
              var cmp = function (v, vt) { return tt ? ' (kỳ trước ' + pctTxt(100 * vt / tt) + ')' : ''; };
              return luuYKy(a) + 'Giỏi trở lên ' + pctTxt(100 * g / t) + cmp(g, gt) + '; Yếu – Kém ' + pctTxt(100 * y / t) + cmp(y, yt) + '.';
            } },
          { khoi: 'KETQUA.PHODIEM_CHU', viz: 'bar', title: 'Phổ điểm chữ học kỳ', span: 12, height: 220, x: 'DIEM_CHU',
            y: [{ col: 'SO_LUOT', label: 'Số lượt điểm', fmt: 'num' }],
            tipCols: [{ col: 'TY_LE', label: 'Tỷ lệ', fmt: 'pct' }],
            subtitleFn: function (r) { var a = r[0]; if (!a) return ''; return 'Lượt điểm tổng kết học phần · học kỳ ' + a.KY + ' · ' + (a.LOC_THEO === 'HP' ? 'học phần do khoa phụ trách (khoa không quản lý SV)' : a.LOC_THEO === 'SV' ? 'theo khoa quản lý SV' : 'toàn trường') + canhBaoKy(a); },
            empty: RONG_SV, nguon: NGUON_TKM, def: 'Đếm mọi lượt điểm tổng kết học phần trong kỳ (mỗi lần thi 1 lượt, SV thi lại có 2 lượt) theo điểm chữ — cùng cách đếm màn "Thống kê theo điểm chữ"; đã bỏ bản ghi trùng y hệt. P = học phần đánh giá Đạt/Không đạt, không tính vào điểm TB. Lọc khoa: theo khoa quản lý SV; khoa không quản lý SV thì theo học phần khoa phụ trách.',
            insight: function (r) {
              if (!r.length) return ''; var t = sum(r, 'SO_LUOT'), f = 0, a = 0;
              r.forEach(function (x) { if (x.DIEM_CHU === 'F') f += +x.SO_LUOT || 0; if (x.DIEM_CHU === 'A' || x.DIEM_CHU === 'A+') a += +x.SO_LUOT || 0; });
              return t ? luuYKy(r[0]) + 'Điểm F chiếm ' + pctTxt(100 * f / t) + ' lượt điểm; A và A+ chiếm ' + pctTxt(100 * a / t) + ' (' + soTxt(t) + ' lượt).' : '';
            } }
        ]
      },
      {
        title: 'Theo khoa', note: 'kết quả SV theo khoa quản lý · học phần theo khoa phụ trách giảng dạy',
        blocks: [
          { khoi: 'KETQUA.THEO_KHOA', viz: 'table', title: 'Kết quả học tập học kỳ theo khoa quản lý SV', span: 7, limit: 20,
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].KY + ' · sắp theo điểm TB' + canhBaoKy(r[0]) : ''; },
            empty: RONG_SV,
            columns: [
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV', label: 'SV có KQ', fmt: 'num' },
              { col: 'GPA_TB', label: 'Điểm TB (hệ 4)', fmt: 'dec2', bar: true },
              { col: 'PCT_GIOI_TRO_LEN', label: 'Giỏi+', fmt: 'pct' },
              { col: 'PCT_YEU_KEM', label: 'Yếu – Kém', fmt: 'pct', status: function (r) { var p = +r.PCT_YEU_KEM || 0; return [p < 25 ? 'good' : p < 40 ? 'warn' : 'crit', pctTxt(p)]; } },
              { col: 'PCT_TC_DAT', label: 'TC đạt', fmt: 'pct' }
            ], nguon: NGUON_THKQ, def: 'Khoa quản lý của chương trình đào tạo trên dòng điểm của SV. SV học 2 chương trình ở 2 khoa được tính ở cả 2 khoa. Đơn vị dưới 20 SV xếp cuối bảng.' },
          { khoi: 'KETQUA.THEO_KHOA', viz: 'hbar', title: 'Tỷ lệ SV Yếu – Kém học kỳ theo khoa', span: 5, label: 'KHOA', y: [{ col: 'PCT_YEU_KEM', label: 'Yếu – Kém', fmt: 'pct' }], fmt: 'pct', max: 100, limit: 18,
            transform: function (r) { return r.filter(function (x) { return (+x.SO_SV || 0) >= 20; }).sort(function (a, b) { return (+b.PCT_YEU_KEM || 0) - (+a.PCT_YEU_KEM || 0); }); },
            statusOf: function (r) { var p = +r.PCT_YEU_KEM || 0; return p < 25 ? 'good' : p < 40 ? 'warn' : 'crit'; },
            tipCols: [{ col: 'SO_YEU_KEM', label: 'Số SV Yếu – Kém' }, { col: 'SO_SV', label: 'SV có kết quả' }, { col: 'GPA_TB', label: 'Điểm TB (hệ 4)', fmt: 'dec2' }],
            subtitle: 'Điểm TB học kỳ < 2,00 · khoa có từ 20 SV', subtitleFn: function (r) { return r[0] ? 'Điểm TB học kỳ < 2,00 · khoa có từ 20 SV · ' + r[0].KY + canhBaoKy(r[0]) : ''; },
            empty: 'Không có khoa nào từ 20 SV có kết quả trong phạm vi đang chọn (khoa không quản lý SV thì xem các khối theo khoa phụ trách học phần).',
            insight: function (r) { if (!r.length) return ''; var a = r[0]; return 'Cao nhất: ' + a.KHOA + ' — ' + pctTxt(a.PCT_YEU_KEM) + ' (' + soTxt(a.SO_YEU_KEM) + '/' + soTxt(a.SO_SV) + ' SV).'; } },
          { khoi: 'KETQUA.DAT_THEO_KHOA_GD', viz: 'hbar', title: 'Tỷ lệ đạt học phần theo khoa phụ trách giảng dạy', span: 5, label: 'KHOA_PHU_TRACH', y: [{ col: 'PCT_DAT', label: '% lượt đạt', fmt: 'pct' }], fmt: 'pct', max: 100, limit: 18,
            transform: function (r) { return r.filter(function (x) { return (+x.LUOT_HOC || 0) >= 50; }); }, empty: 'Không có đơn vị phụ trách nào từ 50 lượt SV – học phần trong phạm vi đang chọn.',
            statusOf: function (r) { var p = +r.PCT_DAT || 0; return p >= 85 ? 'good' : p >= 70 ? 'warn' : 'crit'; },
            tipCols: [{ col: 'SO_HOC_PHAN', label: 'Số học phần' }, { col: 'LUOT_HOC', label: 'Lượt SV – học phần' }, { col: 'PCT_DIEM_0', label: '% tổng lượt là điểm 0', fmt: 'pct' }, { col: 'DIEM_TB_HE10', label: 'Điểm TB hệ 10', fmt: 'dec2' }, { col: 'LUOT_HP_DIEUKIEN_KHONG_TINH', label: 'Lượt HP điều kiện (không tính)' }],
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].KY + ' · đơn vị có từ 50 lượt · thấp nhất ở trên' + canhBaoKy(r[0]) : ''; },
            nguon: NGUON_TKM, def: 'Khoa phụ trách = đơn vị quản lý học phần (DAOTAO_HOCPHAN). Mỗi cặp SV – học phần tính 1 lượt, đạt nếu đạt sau thi lại. Không tính học phần điều kiện chấm Đạt/Không đạt (GDQP-AN, GDTC…), giống khối xu hướng. Bộ lọc khoa áp theo khoa phụ trách học phần; bộ lọc hệ theo chương trình của SV.',
            insight: function (r) { if (!r.length) return ''; var a = r[0]; return luuYKy(a) + 'Thấp nhất: ' + a.KHOA_PHU_TRACH + ' — ' + pctTxt(a.PCT_DAT) + ' lượt đạt; ' + pctTxt(a.PCT_DIEM_0) + ' tổng lượt là điểm 0 (bỏ học / không đủ ĐK dự thi).'; } },
          { khoi: 'KETQUA.HP_TRUOT_CAO', viz: 'table', title: 'Học phần có tỷ lệ không đạt cao nhất', span: 7, rank: true, limit: 15,
            empty: 'Không có học phần nào từ 50 SV trong phạm vi đang chọn.',
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].KY + ' · học phần từ 50 SV · theo khoa phụ trách' + canhBaoKy(r[0]) : ''; },
            columns: [
              { col: 'HOC_PHAN', label: 'Học phần', fmt: 'text', title: 'HOC_PHAN_MA' },
              { col: 'KHOA_PHU_TRACH_MA', label: 'Khoa', fmt: 'text', title: 'KHOA_PHU_TRACH' },
              { col: 'SO_SV', label: 'Số SV', fmt: 'num' },
              { col: 'SO_KHONG_DAT', label: 'Không đạt', fmt: 'num', bar: true },
              { col: 'SO_DIEM_0', label: 'Trong đó điểm 0', fmt: 'num' },
              { col: 'PCT_KHONG_DAT', label: 'Tỷ lệ không đạt', fmt: 'pct', status: function (r) { var p = +r.PCT_KHONG_DAT || 0; return [p >= 40 ? 'crit' : p >= 25 ? 'warn' : 'info', pctTxt(p)]; } },
              { col: 'DIEM_TB_HE10', label: 'Điểm TB (hệ 10)', fmt: 'dec2' }
            ], nguon: NGUON_TKM,
            def: 'Kết quả cuối của mỗi SV trong học phần (đạt sau thi lại tính là đạt). "Điểm 0" là không đạt với điểm 0 — chủ yếu do bỏ học / không đủ điều kiện dự thi, nên tách riêng để không quy cho chất lượng giảng dạy. Điểm TB là điểm tổng kết học phần thang 10 (không phải thang 4 như bảng theo khoa).',
            insight: function (r) { if (!r.length) return ''; var k = sum(r, 'SO_KHONG_DAT'), z = sum(r, 'SO_DIEM_0'); return k ? luuYKy(r[0]) + soTxt(z) + '/' + soTxt(k) + ' lượt không đạt của các học phần này là điểm 0 (' + pctTxt(100 * z / k) + ').' : ''; } }
        ]
      },
      {
        title: 'Xử lý học vụ', note: 'thuộc diện theo kết quả xét của kế hoạch xử lý học vụ — chưa phải quyết định',
        blocks: [
          { khoi: 'KETQUA.XLHV_KPI', viz: 'kpis', nguon: NGUON_XLHV, hero: false, hideWhenEmpty: true,
            items: [
              { col: 'CANH_BAO_HOC_TAP', label: 'Thuộc diện cảnh báo học tập', icon: 'alert', fmt: 'num', tone: ['#fdf3e2', '#a8650b'], prev: 'CANH_BAO_HOC_TAP_TRUOC', better: 'down',
                sub: function (r) { return isNull(r.CANH_BAO_HOC_TAP_TRUOC) ? kyTxt(r) : '(' + r.KY_TRUOC + ')'; },
                def: 'Số SV có mức xử lý "Cảnh báo học tập" (sau điều chỉnh, nếu có) trong các kế hoạch xét của học kỳ được đánh dấu "Kết quả chính". So sánh với học kỳ chính liền trước (nếu kỳ đó có kế hoạch "Kết quả chính").' },
              { col: 'BUOC_THOI_HOC', label: 'Thuộc diện buộc thôi học', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'], prev: 'BUOC_THOI_HOC_TRUOC', better: 'down',
                sub: function (r) { return kyTxt(r); },
                def: 'Số SV có mức xử lý "Buộc thôi học" trong các kế hoạch xét đánh dấu "Kết quả chính" của học kỳ.' },
              { col: 'BTH_CON_DANG_HOC', label: 'Diện buộc thôi học vẫn đang học', icon: 'user', fmt: 'num',
                sub: function (r) { var b = +r.BUOC_THOI_HOC || 0; return b ? pctTxt(100 * (+r.BTH_CON_DANG_HOC || 0) / b) + ' số SV diện buộc thôi học' : ''; },
                def: 'SV thuộc diện buộc thôi học (kết quả chính) mà trạng thái học hiện tại vẫn là "Đang học" — kết quả xét chưa được ra quyết định thôi học.' },
              { col: 'SV_CHUA_CHOT', label: 'Kế hoạch chưa chọn "Kết quả chính"', icon: 'clock', fmt: 'num',
                sub: function (r, f) { return f.num(r.CANH_BAO_CHUA_CHOT) + ' cảnh báo · ' + f.num(r.BUOC_THOI_HOC_CHUA_CHOT) + ' buộc thôi học' + ((+r.SV_KHONG_DUNG || 0) ? ' · ngoài ra ' + f.num(r.SV_KHONG_DUNG) + ' SV ở kế hoạch "không dùng làm kết quả chính" (không tính)' : ''); },
                def: 'SV thuộc diện cảnh báo / buộc thôi học trong các kế hoạch xét của học kỳ mà ô "Dùng làm" CHƯA chọn (chưa chốt). Kế hoạch trường đã chọn "Không dùng làm kết quả chính" bị loại khỏi mọi số liệu, chỉ ghi số SV để đối chiếu. Không tính vào hai ô đầu.' }
            ] },
          { khoi: 'KETQUA.XLHV_XUHUONG', viz: 'stacked', title: 'Diện cảnh báo học tập & buộc thôi học qua các học kỳ', span: 5, label: 'KY', fmt: 'num',
            y: [{ col: 'CANH_BAO_HOC_TAP', label: 'Cảnh báo', color: '#f0a33a' }, { col: 'CANH_BAO_CHUA_CHOT', label: 'Cảnh báo (chưa chọn KQ chính)', color: '#f8d7a3' },
                { col: 'BUOC_THOI_HOC', label: 'Thuộc diện buộc thôi học', color: '#dc3c3d' }, { col: 'BUOC_THOI_HOC_CHUA_CHOT', label: 'Thuộc diện BTH (chưa chốt)', color: '#f2abab' }],
            tipCols: [{ col: 'BTH_CON_DANG_HOC', label: 'Diện BTH (KQ chính) còn đang học' }, { col: 'SV_KE_HOACH_KHONG_DUNG', label: 'SV ở kế hoạch không dùng làm KQ chính (không vẽ)' }],
            subtitle: 'Số SV thuộc diện theo kết quả xét · mọi học kỳ đã xét', empty: 'Chưa có kết quả xét xử lý học vụ trong phạm vi đang chọn.',
            nguon: NGUON_XLHV, def: 'Đếm SV khác nhau theo mức xử lý trong các kế hoạch xét của từng học kỳ — là diện theo kế hoạch xử lý học vụ, chưa phải quyết định; kế hoạch xét sau khi kỳ kết thúc nên gồm cả SV đã thôi học / chuyển đi trước đó (tooltip: số SV diện BTH còn đang học); số quyết định buộc thôi học xem trang Người học. Ô "Dùng làm" của kế hoạch: "Kết quả chính" → phần đậm; chưa chọn → phần nhạt "chưa chọn KQ chính"; "Không dùng làm kết quả chính" → không vẽ (xem dạng bảng để thấy số SV).',
            insight: function (r) { if (!r.length) return ''; var l = r[r.length - 1], c = (+l.CANH_BAO_CHUA_CHOT || 0) + (+l.BUOC_THOI_HOC_CHUA_CHOT || 0); return 'Kỳ ' + l.KY + ': ' + soTxt(l.CANH_BAO_HOC_TAP) + ' SV cảnh báo, ' + soTxt(l.BUOC_THOI_HOC) + ' SV buộc thôi học' + (c ? '; thêm ' + soTxt(c) + ' SV trong kế hoạch chưa chọn kết quả chính' : '') + ((+l.SV_KE_HOACH_KHONG_DUNG || 0) ? '; ' + soTxt(l.SV_KE_HOACH_KHONG_DUNG) + ' SV ở kế hoạch không dùng làm kết quả chính (không tính).' : '.'); } },
          { khoi: 'KETQUA.XLHV_THEO_KHOA', viz: 'table', title: 'Xử lý học vụ theo khoa quản lý SV', span: 7, limit: 18,
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].KY + ' · sắp theo số SV thuộc diện' : ''; },
            empty: 'Chưa có kết quả xét xử lý học vụ cho học kỳ đang chọn (kỳ đang nhập điểm thường chưa xét) hoặc phạm vi đang chọn không có sinh viên.',
            columns: [
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV_CO_KQ', label: 'SV có KQ', fmt: 'num' },
              { col: 'CANH_BAO_HOC_TAP', label: 'Cảnh báo', fmt: 'num' },
              { col: 'BUOC_THOI_HOC', label: 'Buộc thôi học', fmt: 'num', bar: true },
              { col: 'SV_XLHV_CHUA_CHOT', label: 'Chưa chọn KQ chính', fmt: 'num' },
              { col: 'PCT_XLHV_TREN_SV_CO_KQ', label: 'Tỷ lệ', fmt: 'pct', status: function (r) { if (isNull(r.PCT_XLHV_TREN_SV_CO_KQ)) return ['info', '–']; var p = +r.PCT_XLHV_TREN_SV_CO_KQ || 0; return [p < 10 ? 'good' : p < 20 ? 'warn' : 'crit', pctTxt(p)]; } }
            ], nguon: NGUON_XLHV,
            def: 'Tỷ lệ = (cảnh báo + buộc thôi học, kết quả chính) ÷ số SV có kết quả học kỳ của khoa. SV buộc thôi học thường không còn điểm kỳ nên tỷ lệ chỉ để so sánh giữa các khoa. "Chưa chọn KQ chính" = SV thuộc diện ở kế hoạch chưa chọn ô "Dùng làm"; kế hoạch "không dùng làm kết quả chính" không tính.' }
        ]
      },
      {
        title: 'Tích lũy của sinh viên đang học', note: 'hiện tại, không theo học kỳ',
        blocks: [
          { khoi: 'KETQUA.TICHLUY_THEO_KHOAHOC', viz: 'table', title: 'Điểm TB & tín chỉ tích lũy theo khóa', span: 7, limit: 12,
            empty: RONG_SV,
            columns: [
              { col: 'KHOA_HOC', label: 'Khóa', fmt: 'text', title: 'HE' },
              { col: 'SO_SV_DANG_HOC', label: 'SV đang học', fmt: 'num' },
              { col: 'SO_SV_CO_KQ', label: 'Có điểm TL', fmt: 'num' },
              { col: 'GPA_TICH_LUY_TB', label: 'Điểm TB TL', fmt: 'dec2' },
              { col: 'TC_TICH_LUY_TB', label: 'TC tích lũy TB', fmt: 'dec1', bar: true },
              { col: 'SO_SV_GPA_TL_DUOI_2', label: 'SV TL < 2,00', fmt: 'num' },
              { col: 'PCT_GPA_TL_DUOI_2', label: 'Tỷ lệ < 2,00', fmt: 'pct', title: 'GHI_CHU',
                status: function (r) { if (r.GHI_CHU) return ['info', 'Chưa đủ KQ']; if (isNull(r.PCT_GPA_TL_DUOI_2)) return ['info', '–']; var p = +r.PCT_GPA_TL_DUOI_2 || 0; return [p < 10 ? 'good' : p < 20 ? 'warn' : 'crit', pctTxt(p)]; } }
            ], nguon: 'Điểm TB tích lũy toàn khóa (DIEM_TONGHOPKETQUA phạm vi toàn khóa) của SV đang học',
            def: 'SV đang học = quá trình học hiện hành có trạng thái "Đang học". Điểm TB và tín chỉ tích lũy theo chương trình hiện hành của SV (chỉ học phần đã đạt; bỏ dòng tích lũy chưa có tín chỉ đạt nào). SV có điểm TB tích lũy < 2,00 có nguy cơ không đủ điều kiện tốt nghiệp. Khóa có dưới 50% SV có kết quả tích lũy (khóa mới nhập học) để trống điểm TB / TC / tỷ lệ — "Chưa đủ KQ".',
            insight: function (r) { var a = r[0]; if (!a || !(+a.TONG_SV_CO_KQ)) return ''; return soTxt(a.TONG_SV_GPA_TL_DUOI_2) + ' SV đang học có điểm TB tích lũy dưới 2,00 (' + pctTxt(100 * (+a.TONG_SV_GPA_TL_DUOI_2) / (+a.TONG_SV_CO_KQ)) + ' trong ' + soTxt(a.TONG_SV_CO_KQ) + ' SV đã có điểm tích lũy; ' + soTxt(a.TONG_SV_DANG_HOC) + ' SV đang học).'; } },
          { khoi: 'KETQUA.XEPLOAI_TICHLUY', viz: 'seg', title: 'Xếp loại theo điểm TB tích lũy', span: 5, label: 'XEP_LOAI', value: 'SO_SV', valueLabel: 'Số SV', fmt: 'num', sort: false, colors: MAU_XL,
            subtitleFn: function (r) { return r[0] ? soTxt(r[0].TONG_SV_CO_KQ) + ' SV có điểm tích lũy / ' + soTxt(r[0].TONG_SV_DANG_HOC) + ' SV đang học' : ''; },
            tipCols: [{ col: 'KHOANG', label: 'Khoảng điểm', fmt: 'text' }, { col: 'TY_LE', label: 'Tỷ lệ', fmt: 'pct' }],
            empty: RONG_SV, nguon: 'Điểm TB tích lũy toàn khóa của SV đang học',
            def: 'Cùng ngưỡng xếp loại học kỳ, áp cho điểm TB tích lũy thang 4 (mỗi SV × chương trình hiện hành 1 lượt). Điểm tích lũy chỉ tính học phần đã đạt (≥ 1,0) nên không có loại Kém.' }
        ]
      },
      {
        title: 'Nhập điểm cần đôn đốc', note: 'mặc định học kỳ đang nhập điểm · theo khoa phụ trách học phần',
        blocks: [
          { khoi: 'KETQUA.TIENDO_THEO_KHOA', viz: 'stacked', title: 'Lớp học phần đã / chưa xác nhận hoàn thành nhập điểm', span: 5, label: 'KHOA_PHU_TRACH', fmt: 'num', limit: 18,
            y: [{ col: 'LOP_HOANTHANH_NHAPDIEM', label: 'Đã xác nhận', color: '#2e9e5b' }, { col: 'LOP_CHUA_HOANTHANH', label: 'Chưa xác nhận', color: '#dc3c3d' }],
            tipCols: [{ col: 'PCT_LOP_HOANTHANH', label: '% lớp đã xác nhận', fmt: 'pct' }, { col: 'LOP_DA_CONGBO', label: 'Lớp đã công bố' }, { col: 'PCT_LUOT_CO_DIEM_TK', label: '% lượt có điểm TK', fmt: 'pct' }],
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].KY + ' · tỷ lệ xác nhận thấp nhất ở trên · bấm biểu tượng bảng để xem lớp đã công bố, % lượt có điểm TK' : ''; },
            nguon: NGUON_XN, empty: 'Không có lớp học phần trong phạm vi đang chọn (dữ liệu lớp học phần có từ 2025_2026_2).',
            def: 'Số lớp học phần có sinh viên của khoa phụ trách học phần, tách theo trạng thái xác nhận hoàn thành nhập điểm gần nhất của giảng viên (di chuột: số lớp và % mỗi phần; xem dạng bảng: lớp đã công bố điểm, % lượt có điểm tổng kết). Không áp bộ lọc hệ.',
            insight: function (r) { if (!r.length) return ''; var m = r.reduce(function (a, x) { return (+x.LOP_CHUA_HOANTHANH || 0) > (+a.LOP_CHUA_HOANTHANH || 0) ? x : a; }); return (+m.LOP_CHUA_HOANTHANH || 0) ? 'Nhiều lớp chưa xác nhận nhất: ' + m.KHOA_PHU_TRACH + ' — ' + soTxt(m.LOP_CHUA_HOANTHANH) + '/' + soTxt(m.TONG_LOP) + ' lớp (' + pctTxt(m.PCT_LUOT_CO_DIEM_TK) + ' lượt có điểm TK).' : 'Tất cả lớp đã xác nhận hoàn thành nhập điểm.'; } },
          { khoi: 'KETQUA.LOP_CHUA_HOANTHANH', viz: 'table', title: 'Lớp học phần chưa xác nhận hoàn thành nhập điểm', span: 7, limit: 12,
            subtitleFn: function (r) { return r[0] ? noi(['Học kỳ ' + r[0].KY, soTxt(r[0].TONG_LOP_CHUA) + ' lớp', 'lớp đã hết lịch học xếp trước', 'tải CSV để có đủ danh sách']) : ''; },
            columns: [
              { col: 'MA_LOP', label: 'Lớp', fmt: 'text', title: 'TEN_LOP' },
              { col: 'HOC_PHAN', label: 'Học phần', fmt: 'text', title: 'HOC_PHAN_MA' },
              { col: 'KHOA_MA', label: 'Khoa', fmt: 'text', title: 'KHOA_PHU_TRACH' },
              { col: 'GIANG_VIEN', label: 'Giảng viên', fmt: 'text' },
              { col: 'SO_SV', label: 'SV', fmt: 'num' },
              { col: 'PCT_CO_DIEM_TK', label: 'Có điểm TK', fmt: 'pct' },
              { col: 'NGAY_KET_THUC_HOC', label: 'Kết thúc học', fmt: 'text', title: 'TINH_TRANG_LICH',
                status: function (r) { return r.TINH_TRANG_LICH === 'Đang học' ? ['info', 'Đang học'] : r.NGAY_KET_THUC_HOC ? ['warn', r.NGAY_KET_THUC_HOC] : ['info', 'Không có lịch']; } },
              { col: 'TRANG_THAI', label: 'Trạng thái', status: function (r) { return [/mở khóa/i.test(r.TRANG_THAI || '') ? 'warn' : 'crit', r.TRANG_THAI || '–']; } }
            ], nguon: NGUON_XN, empty: 'Không có lớp học phần chưa xác nhận trong phạm vi đang chọn (dữ liệu lớp học phần có từ 2025_2026_2).',
            def: 'Lớp học phần có sinh viên đăng ký hiệu lực (không tính lớp hủy / lớp đã xóa; SV = sĩ số đã trừ SV rút học phần) chưa có xác nhận "Hoàn thành nhập điểm" của giảng viên, đã mở khóa mà chưa xác nhận lại, hoặc "Chưa có danh sách điểm" (lớp có SV đăng ký nhưng chưa tạo danh sách điểm). Lớp đã hết lịch học (ngày kết thúc học trong thời khóa biểu đã qua) hoặc không có lịch xếp trước; lớp còn đang học (chưa đến lúc nộp điểm) xếp cuối. Giảng viên = phân công lớp học phần + giảng viên trên lịch học. "Có điểm TK" = % SV của lớp đã có điểm tổng kết học phần trong kỳ. Không áp bộ lọc hệ.' }
        ]
      }
    ]
  });
})();
