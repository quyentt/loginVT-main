/* Dashboard Tốt nghiệp – Văn bằng (vai trò ApisTotNghiep, ApisNCKH, ApisLuanVanLuanAn). Dữ liệu: AICREATE_DB_TOTNGHIEP (chỉ đọc). 2026-12-11
   NCKH / luận văn – luận án / in phôi chưa có dữ liệu trên hệ thống (vài dòng) nên trang chỉ gồm xét tốt nghiệp, công nhận và văn bằng. */
(function () {
  var NGUON_XET = 'Kế hoạch xét tốt nghiệp (TN_KEHOACH loại "Xét tốt nghiệp tổng thể"), phạm vi xét, kết quả đạt / không đạt, kết quả công nhận, hồ sơ văn bằng';
  var NGUON_QD = 'Quyết định loại "Công nhận tốt nghiệp" (QLSV_QUYETDINH) và danh sách sinh viên trong quyết định';
  var EMPTY = 'Chưa có dữ liệu xét tốt nghiệp cho năm học / khoa / hệ đang chọn (xét tốt nghiệp trên phần mềm bắt đầu từ năm học 2025-2026).';
  var EMPTY_QD = 'Chưa có quyết định công nhận tốt nghiệp cho khoa / hệ đang chọn.';
  function pctTxt(v) { return v === null || v === undefined ? '–' : (Math.round(v * 10) / 10).toString().replace('.', ',') + '%'; }
  function n(v) { return (v || 0).toLocaleString('vi-VN'); }
  function bo(s) { return String(s || '').replace(/^Khoa\s+/i, ''); }
  function rateSt(p, a, b) { return p === null || p === undefined ? 'info' : p >= a ? 'good' : p >= b ? 'warn' : 'crit'; }

  // Số SV tốt nghiệp theo khoa qua các năm: dữ liệu dạng dài (năm học, khoa, số SV) → mỗi năm học 1 dòng, mỗi khoa 1 chuỗi (6 khoa lớn nhất + "Khoa khác")
  var XHK = {
    khoi: 'TOTNGHIEP.XUHUONG_KHOA', viz: 'stacked', empty: EMPTY_QD, title: 'Cơ cấu sinh viên tốt nghiệp theo khoa qua các năm học', span: 7,
    subtitle: 'Theo quyết định công nhận tốt nghiệp · năm học của đợt xét · khoa quản lý CTĐT', label: 'NAM_HOC', fmt: 'num', y: [{ col: 'S0', label: 'Khoa' }],
    nguon: NGUON_QD, def: 'Mỗi thanh là một năm học (năm học của học kỳ (đợt xét) gắn với quyết định (QĐ chưa gắn học kỳ thì theo ngày ký, 01/09–31/08)), chia theo khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp). Hiện 6 khoa có nhiều sinh viên tốt nghiệp nhất, các khoa còn lại gộp "Khoa khác". Từ năm học 2023-2024 (năm học 2022-2023 chỉ có dữ liệu từ 30/12/2022). Năm học hiện tại đang diễn ra nên chưa đủ năm.'
  };
  XHK.transform = function (rows) {
    var tot = {}, order = [];
    rows.forEach(function (r) { var k = r.KHOA; if (!(k in tot)) { tot[k] = 0; order.push(k); } tot[k] += r.SO_SV_TOT_NGHIEP || 0; });
    var sorted = order.slice().sort(function (a, b) { return tot[b] - tot[a]; });
    var top = sorted.length <= 7 ? sorted : sorted.slice(0, 6);
    var ser = top.map(function (k, i) { return { col: 'S' + i, label: bo(k) }; });
    if (sorted.length > top.length) ser.push({ col: 'S_KHAC', label: 'Khoa khác (' + (sorted.length - top.length) + ')', color: '#9aa5b1' });
    XHK.y = ser;
    var m = {}, out = [];
    rows.forEach(function (r) {
      var key = r.NAM_HOC;
      if (!m[key]) { m[key] = { NAM_HOC: String(key).replace('_', '-') }; ser.forEach(function (s) { m[key][s.col] = 0; }); out.push(m[key]); }
      var i = top.indexOf(r.KHOA); m[key][i >= 0 ? 'S' + i : 'S_KHAC'] += r.SO_SV_TOT_NGHIEP || 0;
    });
    return out;
  };
  XHK.insight = function (r) {
    if (!r.length) return '';
    var d = new Date(), cur = (d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1) + '-' + (d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear());
    var full = r.filter(function (x) { return x.NAM_HOC !== cur; }), last = full.length ? full[full.length - 1] : r[r.length - 1], best = null;
    XHK.y.forEach(function (s) { if (s.col !== 'S_KHAC' && (!best || (last[s.col] || 0) > (last[best.col] || 0))) best = s; });
    return best ? 'Năm học ' + last.NAM_HOC + ': khoa có nhiều SV tốt nghiệp nhất là ' + best.label + ' (' + n(last[best.col]) + ' SV).' : '';
  };

  AIDB.register({
    key: 'TOTNGHIEP',
    viec: [
      { khoi: 'TOTNGHIEP.KPI_TONGQUAN', col: 'SV_CHO_QD', label: 'sinh viên đủ điều kiện tốt nghiệp, chưa có quyết định công nhận', muc: 'vang', den: 'TOTNGHIEP.CANHBAO_DULIEU',
        link: '/modules/kehoach/html/xacnhan.html', sub: function (r) { return r.NAM_HOC; } },
      { khoi: 'TOTNGHIEP.KPI_TONGQUAN', col: 'SV_QD_VB_CHUA_GHI', label: 'sinh viên đã có quyết định nhưng chưa ghi thông tin văn bằng', muc: 'vang', den: 'TOTNGHIEP.CANHBAO_DULIEU',
        link: '/modules/vanbang/html/quanlythongtin.html', sub: function (r) { return r.NAM_HOC; } }
    ],
    title: 'Tổng quan Tốt nghiệp – Văn bằng',
    subtitle: 'Xét tốt nghiệp, công nhận, quyết định và cấp bằng',
    // mặc định năm học gần nhất đã kết thúc (năm đang diễn ra mới có vài đợt xét) — chọn năm khác hoặc "Tất cả các năm" ở bộ lọc
    filters: [{ code: 'NAMHOC', label: 'Năm học', all: 'Tất cả các năm', defaultIndex: 1 }, 'DONVI', 'HE'],
    filterNote: 'Năm học = năm học của đợt xét (khối xét TN; khối quyết định: năm học của học kỳ / đợt xét gắn với quyết định, QĐ chưa gắn học kỳ thì theo ngày ký 01/09–31/08) · Khoa = khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp)',
    footer: 'Xét tốt nghiệp trên phần mềm có dữ liệu từ 07/2026 (đợt đầu tiên 03/07/2026). Quyết định công nhận tốt nghiệp trước 07/2026 được chuyển đổi từ hệ thống cũ, chỉ có danh sách sinh viên (không có chi tiết xét, xếp loại, số hiệu bằng). Đủ / chưa đủ điều kiện đếm như màn "Thực hiện xét": sinh viên còn trong phạm vi xét của đợt. Dữ liệu tốt nghiệp hiện chỉ thuộc hệ Đại học chính quy.',
    sections: [
      {
        title: 'Xét tốt nghiệp', note: 'các đợt "Xét tốt nghiệp tổng thể" của năm học đang chọn',
        blocks: [{
          khoi: 'TOTNGHIEP.KPI_TONGQUAN', viz: 'kpis', nguon: NGUON_XET,
          items: [
            { col: 'TY_LE_DU_DK_PCT', label: 'Tỷ lệ đủ điều kiện tốt nghiệp', icon: 'check', fmt: 'pct', meter: 'TY_LE_DU_DK_PCT', hero: true,
              sub: function (r, f) {
                if (!r.SV_DUOC_XET) return 'Không có đợt xét tốt nghiệp trong phạm vi năm học / khoa / hệ đang chọn';
                return (r.NAM_DANG_DIEN_RA ? '⚠ Năm học đang diễn ra · ' : '') + f.num(r.SV_DU_DK) + ' / ' + f.num(r.SV_DUOC_XET) + ' SV được xét' +
                  (r.SV_CHUA_DEN_HAN ? ' · chưa đủ ĐK có ' + f.num(r.SV_CHUA_DEN_HAN) + ' SV chưa đến hạn TN theo CTĐT' : '');
              },
              def: 'Số sinh viên đủ điều kiện ÷ số sinh viên được đưa vào xét (mỗi sinh viên đếm một lần) trong các đợt xét tốt nghiệp của năm học đang chọn. Sinh viên trượt đợt trước nhưng đạt ở đợt sau được tính là đủ điều kiện. Đủ điều kiện = có kết quả thỏa mãn và còn trong phạm vi xét của đợt (đúng cách đếm màn Thực hiện xét). Tỷ lệ phụ thuộc cách khoa đưa sinh viên vào phạm vi xét: có đợt đưa cả sinh viên chưa đến hạn tốt nghiệp theo CTĐT (01/09 năm nhập học + thời gian đào tạo của CTĐT, tính đến hôm nay) và sinh viên chưa hoàn thành CTĐT. Mặc định là năm học gần nhất đã kết thúc. Nếu chọn năm học đang diễn ra thì tỷ lệ thường thấp và chưa phản ánh cả năm vì còn đợt chưa xét.' },
            { col: 'SV_DUOC_XET', label: 'Sinh viên được xét', icon: 'users', fmt: 'num',
              sub: function (r, f) { return f.num(r.SO_DOT_XET) + ' đợt xét · ' + f.num(r.LUOT_XET) + ' lượt'; },
              def: 'Số sinh viên khác nhau được đưa vào phạm vi các đợt xét tốt nghiệp tổng thể. Một sinh viên có thể được xét ở nhiều đợt (lượt).' },
            { col: 'SV_CHUA_DU_DK', label: 'Chưa đủ điều kiện', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return r.SV_DUOC_XET ? pctTxt(100 * r.SV_CHUA_DU_DK / r.SV_DUOC_XET) + ' số SV được xét' + (r.SV_CHUA_DU_DK ? ' · ' + f.num(r.SV_CHUA_XONG_CTDT) + ' SV chưa xong CTĐT · ' + f.num(r.SV_CHUA_DEN_HAN) + ' SV chưa đến hạn TN' : '') : ''; },
              def: 'Sinh viên được xét nhưng chưa đạt ở đợt nào của năm học đang chọn. "Chưa xong CTĐT": điều kiện hoàn thành chương trình đào tạo chưa đạt ở lần xét không đạt gần nhất. "Chưa đến hạn TN": 01/09 năm nhập học + thời gian đào tạo của CTĐT còn sau hôm nay. Một sinh viên có thể thuộc cả hai nhóm. Lý do chi tiết ở mục "Sinh viên chưa đủ điều kiện".' },
            { col: 'SV_CO_QD', label: 'Đã có quyết định công nhận', icon: 'award', fmt: 'num', tone: ['#e6f6e9', '#0a7a1f'],
              sub: function (r, f) { return 'Đã chuyển công nhận ' + f.num(r.SV_CONG_NHAN) + ' SV' + (r.SV_QD_VB_CHUA_GHI ? ' · ' + f.num(r.SV_QD_VB_CHUA_GHI) + ' SV văn bằng chưa ghi số QĐ' : ''); },
              def: 'Sinh viên đủ điều kiện có tên trong quyết định loại "Công nhận tốt nghiệp" (QLSV_QUYETDINH, cùng CTĐT với phạm vi xét). Sinh viên đã có quyết định nhưng hồ sơ văn bằng chưa ghi số quyết định vẫn tính là đã có quyết định; số này hiện ở dòng phụ và ở mục "Kiểm tra tiến độ và dữ liệu văn bằng".' },
            { col: 'SV_CHO_QD', label: 'Đủ điều kiện, chưa có quyết định', icon: 'clock', fmt: 'num', tone: ['#fff4d9', '#8a5a00'],
              sub: function (r, f) { return f.num(r.SV_CHO_CONG_NHAN) + ' SV chưa chuyển công nhận'; },
              def: 'Đủ điều kiện − đã có quyết định công nhận tốt nghiệp. Gồm sinh viên chưa được chuyển kết quả công nhận và sinh viên đã công nhận nhưng chưa có tên trong quyết định công nhận tốt nghiệp.' },
            { col: 'TY_LE_GIOI_XS_PCT', label: 'Tốt nghiệp loại Giỏi, Xuất sắc', icon: 'star', fmt: 'pct',
              sub: function (r, f) { return f.num(r.SV_GIOI_XS) + ' SV · GPA bình quân mọi SV công nhận ' + f.dec(r.GPA_TB_HE4, 2); },
              def: 'Số sinh viên xếp loại Giỏi + Xuất sắc ÷ số sinh viên đã chuyển công nhận, chỉ gồm sinh viên xét tốt nghiệp trên phần mềm (từ 07/2026); quyết định chuyển đổi không có xếp loại. Xếp loại lấy sau khi hạ bậc (nếu có). GPA = điểm trung bình chung toàn khóa thang 4 tại lần xét đạt.' }
          ]
        }]
      },
      {
        title: 'Công nhận tốt nghiệp theo quyết định', note: 'mọi quyết định công nhận tốt nghiệp, gồm cả quyết định chuyển đổi từ hệ thống cũ',
        blocks: [{
          khoi: 'TOTNGHIEP.KPI_QUYETDINH', viz: 'kpis', nguon: NGUON_QD, hero: false,
          items: [
            { col: 'SV_TN_NAM', label: 'Sinh viên được công nhận tốt nghiệp', icon: 'cap', fmt: 'num', tone: ['#e8f1fc', '#1e5fae'],
              sub: function (r, f) { if (r.NAM_THIEU_DU_LIEU) return 'Không đủ năm: dữ liệu quyết định bắt đầu từ ' + (r.NGAY_QD_DAU_TIEN || '–'); return (r.NAM_DANG_DIEN_RA ? 'Năm học đang diễn ra · ' : '') + f.num(r.SO_QD_NAM) + ' quyết định' + (r.NGAY_QD_GAN_NHAT ? ' · gần nhất ' + r.NGAY_QD_GAN_NHAT : ''); },
              def: 'Số sinh viên có tên trong quyết định loại "Công nhận tốt nghiệp" thuộc năm học đang chọn: năm học của học kỳ (đợt xét) gắn với quyết định (QĐ chưa gắn học kỳ thì theo ngày ký, 01/09–31/08); QĐ ký cuối tháng 8 thuộc năm học vừa kết thúc. Cùng số với trang Người học và Công tác SV. Lọc khoa theo khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp).' },
            { col: 'SV_TN_NAM_PHAN_MEM', label: 'Qua quy trình xét trên phần mềm', icon: 'check', fmt: 'num',
              sub: function (r, f) { return 'Chuyển đổi từ hệ thống cũ: ' + f.num(r.SV_TN_NAM_CHUYEN_DOI) + ' SV' + (r.SV_QD_MOI_KHONG_XET ? ' · ' + f.num(r.SV_QD_MOI_KHONG_XET) + ' SV trong QĐ mới không có hồ sơ xét' : ''); },
              def: 'Sinh viên trong quyết định lập từ 07/2026 có kết quả công nhận của đợt "Xét tốt nghiệp tổng thể" trên phần mềm. Sinh viên có tên trong quyết định mới nhưng không có kết quả xét trên phần mềm được đếm riêng (dòng phụ và mục "Kiểm tra tiến độ và dữ liệu văn bằng"). Quyết định trước 07/2026 được nhập chuyển đổi, chỉ có danh sách sinh viên.' },
            { col: 'SV_DA_CAP_SO_HIEU', label: 'Đã cấp số hiệu bằng', icon: 'file', fmt: 'num',
              sub: function (r, f) { if (!r.SV_TN_NAM_PHAN_MEM) return 'Văn bằng của QĐ chuyển đổi không quản lý trên phần mềm'; return r.SV_QD_MOI_CHUA_SO_HIEU ? f.num(r.SV_QD_MOI_CHUA_SO_HIEU) + ' SV có QĐ mới chưa có số hiệu' : 'Quyết định mới đã đủ số hiệu bằng'; },
              def: 'Sinh viên trong quyết định của năm học có hồ sơ văn bằng ghi cùng số quyết định, đã có số hiệu bằng và số vào sổ cấp bằng. Văn bằng của quyết định chuyển đổi không quản lý trên phần mềm.' },
            { col: 'TONG_SV_TN', label: 'Tổng SV tốt nghiệp có trên hệ thống (từ 12/2022)', icon: 'award', fmt: 'num',
              sub: function (r, f) { return f.num(r.TONG_QD) + ' quyết định từ ' + (r.NGAY_QD_DAU_TIEN || '–'); },
              def: 'Tổng số sinh viên trong mọi quyết định công nhận tốt nghiệp có trên hệ thống (không phụ thuộc bộ lọc năm học); quyết định sớm nhất ký 30/12/2022. Chưa gồm sinh viên tốt nghiệp trước khi chuyển dữ liệu sang phần mềm (các khóa trước Khóa 9 và đợt tốt nghiệp chính của Khóa 9), nên không phải tổng số sinh viên trường đã đào tạo. Toàn trường khớp số sinh viên đang có trạng thái học tập "Tốt nghiệp".' }
          ]
        }]
      },
      {
        title: 'Xu hướng tốt nghiệp qua các năm học', note: 'theo năm học của đợt xét gắn với quyết định công nhận; không phụ thuộc bộ lọc năm học',
        blocks: [
          { khoi: 'TOTNGHIEP.XUHUONG_NAMHOC', viz: 'bar', empty: EMPTY_QD, title: 'Số sinh viên tốt nghiệp theo năm học', span: 5, x: 'NAM_HOC',
            subtitle: 'Từ năm học 2023-2024 (năm đủ dữ liệu đầu tiên) · năm học hiện tại chưa kết thúc', y: [{ col: 'SO_SV_TOT_NGHIEP', label: 'SV tốt nghiệp', fmt: 'num' }], fmt: 'num',
            transform: function (r) { return r.map(function (x) { var o = Object.assign({}, x); o.NAM_HOC = String(x.NAM_HOC).replace('_', '-'); return o; }); },
            tipCols: [{ col: 'SO_QUYET_DINH', label: 'Số quyết định' }, { col: 'GHI_CHU', label: 'Ghi chú', fmt: 'text' }],
            nguon: NGUON_QD, def: 'Số sinh viên khác nhau trong các quyết định công nhận tốt nghiệp, gom theo năm học của học kỳ (đợt xét) gắn với quyết định (QĐ chưa gắn học kỳ thì theo ngày ký, 01/09–31/08); gồm quyết định chuyển đổi từ hệ thống cũ. Quyết định sớm nhất trên hệ thống ký 30/12/2022 nên năm học 2022-2023 không đủ năm (thiếu đợt tốt nghiệp chính của Khóa 9) và không hiển thị.',
            insight: function (r) {
              var full = r.filter(function (x) { return x.GHI_CHU === 'Đủ năm'; }), cur = r.filter(function (x) { return x.GHI_CHU === 'Năm học đang diễn ra'; })[0], t = [];
              if (full.length) { var m = full.reduce(function (a, x) { return (x.SO_SV_TOT_NGHIEP || 0) > (a.SO_SV_TOT_NGHIEP || 0) ? x : a; }); t.push('Năm học nhiều SV tốt nghiệp nhất: ' + m.NAM_HOC + ' — ' + n(m.SO_SV_TOT_NGHIEP) + ' SV (' + n(m.SO_QUYET_DINH) + ' quyết định)'); }
              if (cur) t.push('năm học ' + cur.NAM_HOC + ' đang diễn ra, đến nay ' + n(cur.SO_SV_TOT_NGHIEP) + ' SV');
              return t.length ? t.join('; ') + '.' : '';
            } },
          XHK
        ]
      },
      {
        title: 'Quy trình và chất lượng tốt nghiệp', note: 'năm học đang chọn',
        blocks: [
          { khoi: 'TOTNGHIEP.PHEU_QUYTRINH', viz: 'funnel', title: 'Từ xét tốt nghiệp đến cấp bằng', span: 6, label: 'BUOC', value: 'SO_SV', fmt: 'num',
            subtitle: 'Số sinh viên qua từng bước', nguon: NGUON_XET, empty: EMPTY,
            def: 'Bước 1: sinh viên được đưa vào xét · 2: đủ điều kiện · 3: đã chuyển kết quả công nhận · 4: Phòng Đào tạo xác nhận đồng ý (trạng thái xác nhận mới nhất) · 5: có tên trong quyết định loại "Công nhận tốt nghiệp" (QLSV_QUYETDINH) · 6: có quyết định và hồ sơ văn bằng đã có số hiệu bằng và số vào sổ.',
            insight: function (r) {
              var g = {}; r.forEach(function (x) { g[x.THU_TU] = x.SO_SV || 0; });
              if (!g[1]) return '';
              var t = [];
              if (g[2] - g[3] > 0) t.push(n(g[2] - g[3]) + ' SV đủ điều kiện chưa chuyển công nhận');
              if (g[3] - g[5] > 0) t.push(n(g[3] - g[5]) + ' SV đã công nhận chưa có quyết định');
              if (g[5] - g[6] > 0) t.push(n(g[5] - g[6]) + ' SV có quyết định nhưng hồ sơ văn bằng chưa có số hiệu bằng');
              return t.length ? 'Đang chờ xử lý: ' + t.join('; ') + '.' : 'Toàn bộ sinh viên đủ điều kiện đã có quyết định và số hiệu bằng.';
            } },
          { khoi: 'TOTNGHIEP.XEPLOAI', viz: 'donut', title: 'Cơ cấu xếp loại tốt nghiệp', span: 6, label: 'XEP_LOAI', value: 'SO_SV', fmt: 'num',
            subtitle: 'SV xét tốt nghiệp trên phần mềm (từ 07/2026) đã chuyển công nhận', centerLabel: 'SV tốt nghiệp', valueLabel: 'Số SV',
            colors: { 'Xuất sắc': '#008a17', 'Giỏi': '#00b894', 'Khá': '#257de0', 'Trung bình': '#f2a600' },
            tipCols: [{ col: 'GPA_TB', label: 'GPA bình quân', fmt: 'dec2' }, { col: 'GPA_MIN', label: 'GPA thấp nhất', fmt: 'dec2' }, { col: 'GPA_MAX', label: 'GPA cao nhất', fmt: 'dec2' }, { col: 'SO_SV_HA_BAC', label: 'Số SV hạ bậc' }],
            nguon: 'Kết quả công nhận tốt nghiệp (xếp loại sau hạ bậc), GPA tại lần xét đạt', empty: 'Chưa có sinh viên được công nhận tốt nghiệp trong phạm vi đang chọn.',
            def: 'Xếp loại = xếp loại sau khi hạ bậc (nếu có) của kết quả công nhận. Ngưỡng theo quy chế: Xuất sắc ≥ 3,6; Giỏi 3,2–3,59; Khá 2,5–3,19; Trung bình 2,0–2,49 (thang 4).',
            insight: function (r, f) {
              var t = r.filter(function (x) { return x.GPA_TB !== null && x.GPA_TB !== undefined; }).map(function (x) { return x.XEP_LOAI + ' ' + f.dec(x.GPA_TB, 2); });
              var hb = r.reduce(function (a, x) { return a + (x.SO_SV_HA_BAC || 0); }, 0);
              return t.length ? 'GPA bình quân: ' + t.join(' · ') + (hb ? '. ' + n(hb) + ' SV bị hạ bậc xếp loại.' : '.') : '';
            } }
        ]
      },
      {
        title: 'Theo khoa, ngành và khóa học',
        blocks: [
          { khoi: 'TOTNGHIEP.THEO_KHOA', viz: 'table', title: 'Kết quả xét tốt nghiệp theo khoa', span: 7, limit: 12,
            subtitle: 'Năm học đang chọn', empty: EMPTY,
            columns: [
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SV_XET', label: 'SV xét', fmt: 'num' },
              { col: 'SV_DU_DK', label: 'Đủ ĐK', fmt: 'num' },
              { col: 'SV_CHUA_DU_DK', label: 'Chưa đủ ĐK', fmt: 'num', bar: true },
              { col: 'TY_LE_DAT_PCT', label: 'Tỷ lệ đủ ĐK', fmt: 'pct', status: function (r) { return [rateSt(r.TY_LE_DAT_PCT, 80, 60), pctTxt(r.TY_LE_DAT_PCT)]; } },
              { col: 'SV_DA_CONG_NHAN', label: 'Đã công nhận', fmt: 'num' },
              { col: 'TY_LE_GIOI_XS_PCT', label: 'Giỏi + XS', fmt: 'pct' },
              { col: 'GPA_TB_HE4', label: 'GPA TB', fmt: 'dec2' }
            ], nguon: NGUON_XET,
            def: 'Khoa = khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp). Tỷ lệ đủ ĐK phụ thuộc cách khoa đưa sinh viên vào phạm vi xét: có khoa đưa cả sinh viên chưa hoàn thành CTĐT vào xét, có đợt đã gỡ sinh viên không đạt khỏi phạm vi sau khi xét (tỷ lệ 100% "trên giấy"). Giỏi + XS và GPA tính trên sinh viên đã chuyển công nhận.',
            insight: function (r) {
              if (!r.length) return '';
              var m = r.reduce(function (a, x) { return (x.SV_CHUA_DU_DK || 0) > (a.SV_CHUA_DU_DK || 0) ? x : a; });
              return m.SV_CHUA_DU_DK ? 'Khoa có nhiều sinh viên chưa đủ điều kiện nhất: ' + bo(m.KHOA) + ' — ' + n(m.SV_CHUA_DU_DK) + '/' + n(m.SV_XET) + ' SV được xét (lý do ở mục "Sinh viên chưa đủ điều kiện").' : 'Mọi sinh viên được xét đều đủ điều kiện.';
            } },
          { khoi: 'TOTNGHIEP.THEO_KHOA', viz: 'stacked', title: 'Sinh viên đủ / chưa đủ điều kiện theo khoa', span: 5, label: 'KHOA_NGAN', fmt: 'num', limit: 12, empty: EMPTY,
            subtitle: 'Năm học đang chọn · sắp theo số SV được xét',
            transform: function (r) { return r.map(function (x) { var o = Object.assign({}, x); o.KHOA_NGAN = bo(x.KHOA); return o; }); },
            y: [{ col: 'SV_DU_DK', label: 'Đủ điều kiện', color: '#0aac23' }, { col: 'SV_CHUA_DU_DK', label: 'Chưa đủ điều kiện', color: '#f18a59' }],
            tipCols: [{ col: 'SV_XET', label: 'SV được xét' }, { col: 'TY_LE_DAT_PCT', label: 'Tỷ lệ đủ ĐK', fmt: 'pct' }],
            nguon: NGUON_XET, def: 'Độ dài thanh = số sinh viên được xét của khoa; phần xanh là đủ điều kiện, phần cam là chưa đủ (rê chuột để xem tỷ lệ).' },
          { khoi: 'TOTNGHIEP.THEO_NGANH', viz: 'table', title: 'Kết quả xét tốt nghiệp theo chương trình đào tạo', span: 12, limit: 10,
            subtitle: 'Năm học đang chọn · sắp theo số SV xét', empty: EMPTY,
            subtitleFn: function (r) { if (!r.length) return ''; return 'Năm học đang chọn · ' + (r.length >= 20 ? '20 chương trình nhiều SV xét nhất' : n(r.length) + ' chương trình') + ' · sắp theo số SV xét'; },
            columns: [
              { col: 'CHUONG_TRINH', label: 'Chương trình', fmt: 'text' },
              { col: 'SV_XET', label: 'SV xét', fmt: 'num', bar: true },
              { col: 'SV_DU_DK', label: 'Đủ ĐK', fmt: 'num' },
              { col: 'TY_LE_DAT_PCT', label: 'Tỷ lệ đủ ĐK', fmt: 'pct', status: function (r) { return [rateSt(r.TY_LE_DAT_PCT, 80, 60), pctTxt(r.TY_LE_DAT_PCT)]; } },
              { col: 'SV_DA_CONG_NHAN', label: 'Đã công nhận', fmt: 'num' },
              { col: 'TY_LE_GIOI_XS_PCT', label: 'Giỏi + XS', fmt: 'pct' },
              { col: 'GPA_TB_HE4', label: 'GPA TB', fmt: 'dec2' }
            ], nguon: NGUON_XET, def: 'Gộp theo tên chương trình đào tạo (các khóa cùng tên gộp chung).' }
        ]
      },
      {
        title: 'Tiến độ tốt nghiệp theo khóa học', note: 'trạng thái học tập hiện tại; không phụ thuộc bộ lọc năm học',
        blocks: [
          { khoi: 'TOTNGHIEP.KETQUA_KHOAHOC', viz: 'stacked', title: 'Tình trạng tốt nghiệp theo khóa tuyển sinh', span: 5, label: 'KHOA_NGAN', fmt: 'num',
            subtitle: 'Trạng thái học tập hiện tại · không theo năm học',
            transform: function (r) { return r.map(function (x) { var o = Object.assign({}, x); o.KHOA_NGAN = String(x.KHOA_HOC || '').replace(/^Đại học Chính quy\s*/i, '') + (x.NAM_NHAP_HOC ? ' (' + x.NAM_NHAP_HOC + ')' : ''); return o; }); },
            y: [{ col: 'DA_TOT_NGHIEP', label: 'Đã tốt nghiệp', color: '#0aac23' }, { col: 'DANG_HOC_CHUA_TOT_NGHIEP', label: 'Còn đang học', color: '#f2a600' },
                { col: 'NGHI_TAM_THOI', label: 'Nghỉ tạm thời', color: '#ee7fac' }, { col: 'THOI_HOC_CHUYEN_DI', label: 'Thôi học / chuyển đi', color: '#9aa5b1' }],
            tipCols: [{ col: 'TONG_SV', label: 'Tổng SV' }, { col: 'TY_LE_TOT_NGHIEP_PCT', label: 'Tỷ lệ tốt nghiệp', fmt: 'pct' }, { col: 'TY_LE_TN_TREN_SV_CON_THEO_HOC_PCT', label: 'Tỷ lệ TN trên SV còn theo học', fmt: 'pct' }],
            nguon: 'Trạng thái học tập hiện hành của sinh viên (CORE_PERSON_STUDY)', empty: 'Khoa / hệ đang chọn chưa có khóa nào có sinh viên tốt nghiệp.',
            def: 'Mỗi khóa đã có sinh viên tốt nghiệp: số sinh viên theo trạng thái học tập hiện tại. Bỏ các khóa đến hạn tốt nghiệp trước quyết định công nhận sớm nhất trên hệ thống (30/12/2022), vì sinh viên tốt nghiệp ở hệ thống cũ không có trong dữ liệu (hiện là Khóa 9). Lọc khoa theo khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp). Sinh viên học song ngành có thể được tính ở 2 khóa. Khóa mới nhất còn sinh viên chưa đến hạn tốt nghiệp (CTĐT 4–4,5 năm).',
            insight: function (r) { if (!r.length) return ''; var l = r[r.length - 1]; return l.KHOA_NGAN + ': ' + n(l.DA_TOT_NGHIEP) + '/' + n(l.TONG_SV) + ' SV đã tốt nghiệp (' + pctTxt(l.TY_LE_TOT_NGHIEP_PCT) + '), còn ' + n(l.DANG_HOC_CHUA_TOT_NGHIEP) + ' SV đang học.'; } },
          { khoi: 'TOTNGHIEP.QUAHAN_CHUATN', viz: 'table', title: 'Sinh viên đã quá thời gian đào tạo chuẩn của CTĐT, chưa tốt nghiệp', span: 7, limit: 14,
            subtitle: 'Đang học, đã qua thời gian đào tạo thiết kế của CTĐT (không phải thời gian học tối đa) · dòng cuối là tổng', empty: 'Không có sinh viên quá hạn trong phạm vi đang chọn.',
            columns: [
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV_QUA_HAN', label: 'SV quá hạn', fmt: 'num' },
              { col: 'CHUA_TUNG_XET_TN', label: 'Chưa từng xét TN', fmt: 'num' },
              { col: 'DA_XET_CHUA_DAT', label: 'Đã xét, chưa đạt', fmt: 'num' },
              { col: 'DU_DK_CHUA_TOT_NGHIEP', label: 'Đủ ĐK, chưa có QĐ', fmt: 'num' },
              { col: 'QUA_HAN_TREN_1_NAM', label: 'Quá hạn ≥ 12 tháng', fmt: 'num', status: function (r) { var v = r.QUA_HAN_TREN_1_NAM || 0; return [v > 0 ? 'crit' : 'good', n(v)]; } }
            ], nguon: 'Trạng thái học tập hiện hành (CORE_PERSON_STUDY), thời gian đào tạo của CTĐT, kết quả xét tốt nghiệp',
            def: 'Sinh viên đang học có 01/09 năm nhập học + thời gian đào tạo thiết kế của CTĐT (3,5 / 4 / 4,5 năm) ≤ hôm nay. Đây là thời gian đào tạo chuẩn theo kế hoạch, không phải thời gian học tối đa cho phép theo quy chế. "Đủ ĐK, chưa có QĐ" = đã đạt một đợt xét TN; "Đã xét, chưa đạt" = còn trong phạm vi xét TN hoặc có kết quả không đạt (kể cả đã bị gỡ khỏi phạm vi); còn lại là chưa từng được đưa vào xét. Trường thường xét TN muộn hơn hạn thiết kế 1–7 tháng nên cột "Quá hạn ≥ 12 tháng" là số cần chú ý. Không theo năm học; lọc khoa theo khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp).',
            insight: function (r) { var t = r.filter(function (x) { return x.KHOA === 'Toàn trường' || x.KHOA === 'Tổng cộng'; })[0]; return t ? n(t.SO_SV_QUA_HAN) + ' SV đang học đã quá thời gian đào tạo chuẩn của CTĐT: ' + n(t.CHUA_TUNG_XET_TN) + ' chưa từng xét TN, ' + n(t.DA_XET_CHUA_DAT) + ' đã xét chưa đạt; ' + n(t.QUA_HAN_TREN_1_NAM) + ' SV quá hạn từ 12 tháng.' : ''; } }
        ]
      },
      {
        title: 'Sinh viên chưa đủ điều kiện và điểm cần rà soát', note: 'năm học đang chọn',
        blocks: [
          { khoi: 'TOTNGHIEP.LYDO_CHUADAT', viz: 'hbar', title: 'Lý do chưa đủ điều kiện tốt nghiệp', span: 5, label: 'TIEU_CHI_CHUA_DAT',
            y: [{ col: 'SO_SV', label: 'Số SV', fmt: 'num' }], fmt: 'num',
            subtitleFn: function (r) { return r[0] ? 'Trên ' + n(r[0].TONG_SV_CHUA_DAT) + ' SV chưa đủ điều kiện · một SV có thể thiếu nhiều tiêu chí' : ''; },
            statusOf: function (r) { return /CHUONGTRINH|DIEMTRUNGBINH/.test(r.MA_TIEU_CHI || '') ? 'crit' : 'warn'; },
            tipCols: [{ col: 'PCT_TREN_SV_CHUA_DAT', label: '% số SV chưa đủ ĐK', fmt: 'pct' }],
            nguon: 'Biểu thức điều kiện và giá trị tại lần xét không đạt gần nhất (TN_KETQUA_LOI)', empty: 'Không có sinh viên chưa đủ điều kiện trong phạm vi đang chọn.',
            def: 'Với mỗi sinh viên chưa đạt đợt nào trong phạm vi lọc, lấy lần xét không đạt gần nhất và tách từng điều kiện (hoàn thành CTĐT, GPA ≥ ngưỡng, chứng chỉ ngoại ngữ / tin học / GDTC / GDQP-AN). Khớp bảng chi tiết điều kiện của màn Thực hiện xét.',
            insight: function (r) { if (!r.length) return ''; var t = r[0]; return 'Lý do phổ biến nhất: ' + t.TIEU_CHI_CHUA_DAT.toLowerCase() + ' — ' + n(t.SO_SV) + ' SV (' + pctTxt(t.PCT_TREN_SV_CHUA_DAT) + ').'; } },
          { khoi: 'TOTNGHIEP.TONDONG_KHOA', viz: 'table', title: 'Sinh viên chưa đủ điều kiện còn tồn đọng theo khoa', span: 7, limit: 14,
            subtitle: 'Chưa đạt ở bất kỳ đợt xét nào, vẫn đang học · dòng cuối là tổng', empty: 'Không có sinh viên tồn đọng trong phạm vi đang chọn.',
            columns: [
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV_TON_DONG', label: 'SV tồn đọng', fmt: 'num' },
              { col: 'CHUA_HOAN_THANH_CTDT', label: 'Chưa xong CTĐT', fmt: 'num' },
              { col: 'GPA_DUOI_NGUONG', label: 'GPA thấp', fmt: 'num' },
              { col: 'THIEU_CC_NGOAI_NGU', label: 'Thiếu NN', fmt: 'num' },
              { col: 'THIEU_CC_TIN_HOC', label: 'Thiếu TH', fmt: 'num' },
              { col: 'THIEU_GDTC', label: 'Thiếu GDTC', fmt: 'num' },
              { col: 'THIEU_GDQP_AN', label: 'Thiếu QP-AN', fmt: 'num' },
              { col: 'CHI_THIEU_CHUNG_CHI', label: 'Chỉ thiếu chứng chỉ', fmt: 'num', status: function (r) { return [r.CHI_THIEU_CHUNG_CHI > 0 ? 'warn' : 'good', n(r.CHI_THIEU_CHUNG_CHI)]; } }
            ], nguon: NGUON_XET,
            def: 'Sinh viên được xét trong năm học đang chọn, đến nay chưa đạt ở bất kỳ đợt xét tốt nghiệp nào và vẫn ở trạng thái "Đang học". Các cột tiêu chí: số sinh viên còn thiếu tiêu chí đó (một sinh viên có thể thiếu nhiều tiêu chí). "Chỉ thiếu chứng chỉ" = đã hoàn thành CTĐT và đạt GPA, chỉ còn thiếu chứng chỉ ngoại ngữ / tin học / GDTC / GDQP-AN.',
            insight: function (r) { var t = r.filter(function (x) { return x.KHOA === 'Toàn trường' || x.KHOA === 'Tổng cộng'; })[0]; return t ? 'Tổng ' + n(t.SO_SV_TON_DONG) + ' SV tồn đọng; ' + n(t.CHUA_HOAN_THANH_CTDT) + ' SV chưa hoàn thành CTĐT, ' + n(t.CHI_THIEU_CHUNG_CHI) + ' SV chỉ còn thiếu chứng chỉ.' : ''; } },
          { khoi: 'TOTNGHIEP.CANHBAO_DULIEU', viz: 'table', title: 'Kiểm tra tiến độ và dữ liệu văn bằng', span: 5, limit: 10,
            subtitle: 'Mục khác 0 cần Phòng Đào tạo rà soát',
            columns: [
              { col: 'NHOM', label: 'Nhóm', fmt: 'text' },
              { col: 'NOI_DUNG', label: 'Nội dung kiểm tra', fmt: 'text' },
              { col: 'SO_LUONG', label: 'Số lượng', fmt: 'num', status: function (r) { var v = r.SO_LUONG || 0; return [v === 0 ? 'good' : r.NHOM === 'Thông tin' ? 'info' : 'warn', n(v)]; } }
            ], nguon: 'Kết quả xét / công nhận / xác nhận, hồ sơ văn bằng, quyết định công nhận tốt nghiệp',
            def: 'Hai mục về quyết định từ 07/2026 (văn bằng chưa có số QĐ / số hiệu; SV trong quyết định không có kết quả xét trên phần mềm) lọc theo năm học của đợt xét gắn với quyết định; các mục khác theo đợt xét của năm học đang chọn. "Thông tin" chỉ để biết, không phải lỗi.',
            insight: function (r) { var k = r.filter(function (x) { return (x.SO_LUONG || 0) > 0 && x.NHOM !== 'Thông tin'; }); return k.length ? k.length + ' mục cần rà soát.' : 'Không có mục nào cần rà soát.'; } },
          { khoi: 'TOTNGHIEP.DOT_XET', viz: 'table', title: 'Các đợt xét tốt nghiệp', span: 7, limit: 8,
            subtitle: 'Mới nhất trước', empty: EMPTY,
            columns: [
              { col: 'HOC_KY', label: 'Học kỳ', fmt: 'text' },
              { col: 'TEN_DOT_XET', label: 'Đợt xét', fmt: 'text', title: 'THOI_GIAN' },
              { col: 'SV_XET', label: 'SV xét', fmt: 'num' },
              { col: 'SV_DU_DK', label: 'Đủ ĐK', fmt: 'num' },
              { col: 'TY_LE_DAT_PCT', label: 'Tỷ lệ', fmt: 'pct' },
              { col: 'SV_CO_QD', label: 'Có QĐ', fmt: 'num' },
              { col: 'SO_QUYET_DINH', label: 'Số QĐ', fmt: 'text' },
              { col: 'TRANG_THAI', label: 'Trạng thái', status: function (r) { var t = r.TRANG_THAI || ''; return [/chưa ghi/.test(t) ? 'warn' : /^Đã có/.test(t) ? 'good' : /^Chờ/.test(t) ? 'warn' : /^Không có/.test(t) ? 'crit' : 'info', t || '–']; } }
            ], nguon: NGUON_XET,
            def: 'Mỗi đợt: số sinh viên được xét, đủ điều kiện, đã có quyết định (có tên trong quyết định loại "Công nhận tốt nghiệp", QLSV_QUYETDINH) và số các quyết định đó. Rê chuột vào tên đợt để xem thời gian. Trạng thái: chờ công nhận = còn SV đủ ĐK chưa chuyển công nhận; chờ quyết định = đã công nhận nhưng chưa có tên trong quyết định; "Đã có QĐ, văn bằng chưa ghi số QĐ" = quyết định đã ký nhưng hồ sơ văn bằng chưa nhập số quyết định.',
            insight: function (r) {
              var c = r.filter(function (x) { return /^Chờ/.test(x.TRANG_THAI || ''); }), v = r.filter(function (x) { return (x.SV_VB_CHUA_GHI_QD || 0) > 0; }), t = [];
              if (c.length) t.push(c.length + ' đợt đang chờ xử lý: ' + c.map(function (x) { return x.TEN_DOT_XET + ' (' + (x.TRANG_THAI || '').toLowerCase() + ')'; }).join('; '));
              if (v.length) t.push(v.length + ' đợt đã có quyết định nhưng hồ sơ văn bằng chưa ghi số QĐ: ' + v.map(function (x) { return x.TEN_DOT_XET + ' (' + n(x.SV_VB_CHUA_GHI_QD) + ' SV, QĐ ' + (x.SO_QUYET_DINH || '–') + ')'; }).join('; '));
              return t.length ? t.join('. ') + '.' : 'Mọi đợt đã có quyết định công nhận.';
            } }
        ]
      },
      {
        title: 'Quyết định công nhận và các loại xét điều kiện',
        blocks: [
          { khoi: 'TOTNGHIEP.QUYETDINH', viz: 'table', title: 'Quyết định công nhận tốt nghiệp', span: 12, limit: 8,
            subtitle: 'Năm học của đợt xét gắn với quyết định · mới nhất trước', empty: 'Chưa có quyết định công nhận tốt nghiệp trong năm học / khoa đang chọn.',
            columns: [
              { col: 'SO_QUYET_DINH', label: 'Số quyết định', fmt: 'text' },
              { col: 'NGAY_QUYET_DINH', label: 'Ngày ký', fmt: 'text' },
              { col: 'SO_SV', label: 'Số SV', fmt: 'num', bar: true },
              { col: 'SO_KHOA', label: 'Số khoa', fmt: 'num' },
              { col: 'SO_SV_CO_SO_HIEU_BANG', label: 'SV có số hiệu bằng', fmt: 'num', status: function (r) { if (!/phần mềm/.test(r.NGUON_DU_LIEU || '')) return ['info', 'Ngoài phần mềm']; return [(r.SO_SV_CO_SO_HIEU_BANG || 0) >= (r.SO_SV || 0) ? 'good' : 'warn', n(r.SO_SV_CO_SO_HIEU_BANG) + '/' + n(r.SO_SV)]; } },
              { col: 'SO_HIEU_TU', label: 'Số hiệu từ', fmt: 'text' },
              { col: 'SO_HIEU_DEN', label: 'Số hiệu đến', fmt: 'text' },
              { col: 'NGUON_DU_LIEU', label: 'Nguồn', status: function (r) { var t = r.NGUON_DU_LIEU || ''; return [/phần mềm/.test(t) ? 'good' : 'info', t || '–']; } }
            ], nguon: NGUON_QD,
            def: 'Mỗi quyết định: số sinh viên (theo khoa đang lọc), số khoa, số sinh viên đã có hồ sơ văn bằng ghi cùng số quyết định kèm số hiệu bằng, dải số hiệu. Quyết định chuyển đổi từ hệ thống cũ không có văn bằng trên phần mềm.',
            insight: function (r) { if (!r.length) return ''; var l = r[0]; return 'Quyết định gần nhất: ' + l.SO_QUYET_DINH + ' ngày ' + l.NGAY_QUYET_DINH + ' — ' + n(l.SO_SV) + ' SV, ' + n(l.SO_KHOA) + ' khoa.'; } },
          { khoi: 'TOTNGHIEP.LOAIXET_DIEUKIEN', viz: 'table', title: 'Các loại xét điều kiện liên quan tốt nghiệp', span: 12, limit: 10,
            subtitle: 'Năm học đang chọn · đồ án / khóa luận, thực tập, học phần tốt nghiệp, chứng chỉ', empty: EMPTY,
            columns: [
              { col: 'LOAI_XET', label: 'Loại xét', fmt: 'text' },
              { col: 'SO_DOT', label: 'Số đợt', fmt: 'num' },
              { col: 'SV_XET', label: 'SV xét', fmt: 'num', bar: true },
              { col: 'SV_DU_DK', label: 'Đủ ĐK', fmt: 'num' },
              { col: 'SV_KHONG_DU_DK', label: 'Không đủ ĐK', fmt: 'num' },
              { col: 'SV_CHUA_CO_KET_QUA', label: 'Chưa có kết quả', fmt: 'num', status: function (r) { var v = r.SV_CHUA_CO_KET_QUA || 0; return [v > 0 ? 'warn' : 'good', n(v)]; } },
              { col: 'TY_LE_DAT_TREN_DA_XET_PCT', label: 'Tỷ lệ đạt', fmt: 'pct' },
              { col: 'SV_DA_CONG_NHAN', label: 'Đã công nhận', fmt: 'num' }
            ], nguon: 'Kế hoạch xét theo loại (TN_KEHOACH.PHANLOAI_ID), phạm vi, kết quả đạt / không đạt, công nhận',
            def: 'Đếm sinh viên khác nhau trong phạm vi các đợt của từng loại xét. Tỷ lệ đạt = đủ ĐK ÷ (đủ ĐK + không đủ ĐK), không tính sinh viên chưa có kết quả. Xét làm đồ án / khóa luận: điều kiện thường là hết nợ tín chỉ (không tính khối tốt nghiệp) và GPA tích lũy ≥ 2,5 — sinh viên không đủ điều kiện học các học phần thay thế, không phải trượt tốt nghiệp. "Đã công nhận" thấp hơn "Đủ ĐK" khi trường chưa chuyển công nhận hết (thường gặp ở chứng chỉ).',
            insight: function (r) { var c = r.filter(function (x) { return (x.SV_CHUA_CO_KET_QUA || 0) > 0; }); return c.length ? 'Còn sinh viên chưa có kết quả xét: ' + c.map(function (x) { return x.LOAI_XET + ' ' + n(x.SV_CHUA_CO_KET_QUA) + ' SV'; }).join('; ') + '.' : ''; } }
        ]
      }
    ]
  });
})();
