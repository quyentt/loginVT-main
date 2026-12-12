/* Dashboard Tuyển sinh & Nhập học (vai trò ApisQuanLyTuyenSinh, ApisNhapHoc, TKNH, KHTS). Dữ liệu: AICREATE_DB_TUYENSINH (chỉ đọc). 2026-12-11 */
(function () {
  var NGUON_NH = 'Kế hoạch nhập học (NH_KEHOACH_NHAPHOC), bản ghi nhập học của thí sinh trúng tuyển (CORE_PERSON_INTAKE), dòng học và lớp của người học (CORE_PERSON_STUDY, CORE_PERSON_STUDY_CLASS)';
  var NGUON_TIEN = 'Phiếu nộp tiền (TAICHINH_DANOP) và phiếu rút / hoàn (TAICHINH_RUT) của thí sinh có bản ghi nhập học';
  var EMPTY = 'Khoa / đơn vị đang chọn không có chương trình đào tạo nào trong kế hoạch nhập học này.';
  function F() { return (typeof AIDB !== 'undefined' && AIDB.fmt) ? AIDB.fmt : null; }
  function num(v) { var f = F(); return f ? f.num(v) : String(v); }
  function pctTxt(v) { return (Math.round((v || 0) * 10) / 10).toString().replace('.', ',') + '%'; }
  function sum(rows, c) { return rows.reduce(function (a, r) { return a + (Number(r[c]) || 0); }, 0); }
  function maxBy(rows, c) { return rows.reduce(function (a, r) { return (Number(r[c]) || 0) > (Number(a[c]) || 0) ? r : a; }, rows[0]); }

  AIDB.register({
    key: 'TUYENSINH',
    viec: [
      { khoi: 'TUYENSINH.KPI', col: 'TIEN_HUY_CHUA_HOAN', fmt: 'money', label: 'tiền của thí sinh hủy nhập học chưa hoàn', muc: 'do', den: 'TUYENSINH.CANHBAO', link: '/modules/phieurut/html/ruttien.html',
        sub: function (r, f) { return f.num(r.HUY_DA_NOP_CHUA_HOAN) + ' người đã nộp tiền rồi hủy · khóa ' + r.KHOA_NAY; } },
      { khoi: 'TUYENSINH.NGHIAVU_TAICHINH', col: 'CON_NO', fmt: 'money', label: 'tiền tân sinh viên còn nợ học phí kỳ nhập học', muc: 'vang', link: '/modules/phieuthu/html/sinhviennotien.html',
        sub: function (r, f) { return f.num(r.SO_SV_CON_NO) + ' sinh viên · học kỳ ' + r.HOC_KY_NHAP_HOC; } },
      { khoi: 'TUYENSINH.KPI', label: 'tân sinh viên chưa đủ hồ sơ giấy bắt buộc', muc: 'vang', den: 'TUYENSINH.HOSO_GIAY',
        tinh: function (r) { return (+r.DA_NHAP_HOC || 0) - (+r.DU_HOSO_BATBUOC || 0); },
        sub: function (r, f) { return 'Đã đủ ' + f.num(r.DU_HOSO_BATBUOC) + '/' + f.num(r.DA_NHAP_HOC) + ' sinh viên đã nhập học'; } }
    ],
    title: 'Tổng quan Tuyển sinh – Nhập học',
    subtitle: 'Trúng tuyển, nhập học, hồ sơ và tiền thu của khóa mới theo kế hoạch nhập học gần nhất',
    filters: ['DONVI'],
    filterNote: 'Khoa = khoa quản lý của chương trình trúng tuyển (ô "Quy mô khóa mới", cột "SV thực tế", khối quy mô khóa và lớp: chương trình đang học). Kế hoạch nhập học 2026 chỉ có hệ Đại học chính quy.',
    footer: 'Số liệu đến thời điểm xem (tiền thu thay đổi trong ngày). Dữ liệu trúng tuyển, nhập học và phiếu thu trên hệ thống mới bắt đầu từ năm 2026 (một kế hoạch tuyển sinh, phiếu nộp sớm nhất ngày 12/03/2026) nên chưa so sánh được cùng kỳ năm trước cho phễu, tiến độ theo tuần và tiền thu; chỉ quy mô khóa và số người học theo khoa / ngành được so với khóa trước. ' +
      'Tỷ lệ nhập học tính trên danh sách trúng tuyển đã nhập vào hệ thống — gồm cả thí sinh trúng tuyển nhiều trường, không phải tỷ lệ "trượt". ' +
      'Hệ thống chưa khai chỉ tiêu tuyển sinh (chỉ tiêu = 0) và chưa có dữ liệu đăng ký / điểm xét tuyển, nên trang không có "% đạt chỉ tiêu" hay phương thức xét tuyển; sức chứa lớp quản lý (số lượng kế hoạch của lớp) được dùng thay chỉ tiêu. ' +
      'Không tính khoản "không hạch toán".',
    sections: [
      {
        blocks: [{
          khoi: 'TUYENSINH.KPI', viz: 'kpis', nguon: NGUON_NH, hideWhenEmpty: true,
          items: [
            { col: 'DA_NHAP_HOC', label: 'Đã nhập học', icon: 'cap', fmt: 'num', meter: 'TY_LE_NHAP_HOC_PCT', hero: true,
              sub: function (r) { return pctTxt(r.TY_LE_NHAP_HOC_PCT) + ' danh sách trúng tuyển · ' + (r.KHOA_NAY || 'khóa –'); },
              def: 'Thí sinh trúng tuyển đã được tạo hồ sơ người học (cấp mã SV, phân lớp) và dòng học ở khóa mới còn hiệu lực. Không tính người đã tạo hồ sơ rồi bị hủy, và thí sinh mới được sinh mã SV nhưng chưa nhập học (màn "Thí sinh nhập học" cũ có tính nhóm này nên cho số cao hơn). Tỷ lệ = Đã nhập học ÷ Trúng tuyển.' },
            { col: 'TRUNG_TUYEN', label: 'Trúng tuyển', icon: 'users', fmt: 'num',
              sub: function (r) { return 'Kế hoạch ' + (r.KE_HOACH || '–') + ' · ' + (r.THOI_GIAN_KE_HOACH || ''); },
              def: 'Số thí sinh (không trùng) có bản ghi nhập học còn hiệu lực thuộc kế hoạch nhập học của năm tuyển sinh. Danh sách trúng tuyển được nhập từ kết quả xét tuyển, gồm cả thí sinh trúng tuyển nhiều trường.' },
            { col: 'DA_NOP_PHI_NH', label: 'Đã nộp lệ phí nhập học', icon: 'money', fmt: 'num', meter: 'TY_LE_NOP_PHI_PCT',
              sub: function (r) { return pctTxt(r.TY_LE_NOP_PHI_PCT) + ' số trúng tuyển'; },
              def: 'Thí sinh có phiếu nộp (số tiền > 0) cho ít nhất một khoản phí nhập học cố định của kế hoạch: lệ phí nhập học – thẻ SV – thư viện, khám sức khỏe đầu khóa, đồng phục. Không tính học phí.' },
            { col: 'DU_HOSO_BATBUOC', label: 'Đủ hồ sơ giấy bắt buộc', icon: 'file', fmt: 'num', meter: 'TY_LE_DU_HOSO_PCT', tone: ['#fff4e0', '#a15c00'],
              sub: function (r) { return pctTxt(r.TY_LE_DU_HOSO_PCT) + ' SV đã nhập học'; },
              def: 'SV đã nhập học đã nộp đủ tất cả loại hồ sơ có tính chất "Bắt buộc" trong quy định hồ sơ của kế hoạch nhập học (số lượng > 0). Chi tiết từng loại ở mục "Hồ sơ và việc cần xử lý".' },
            { col: 'SV_KHOA_NAY', label: 'Quy mô khóa mới', icon: 'class', fmt: 'num', prev: 'SV_KHOA_TRUOC', better: 'up', prevLabel: 'so với khóa trước',
              sub: function (r) {
                var s = (r.KHOA_TRUOC || 'Khóa trước') + ': ' + num(r.SV_KHOA_TRUOC) + ' SV';
                if (r.SV_CHUYEN_VAO !== null && r.SV_CHUYEN_VAO !== undefined) s += ' · đổi CTĐT sau nhập học: ' + num(r.SV_CHUYEN_VAO) + ' vào, ' + num(r.SV_CHUYEN_RA) + ' ra';
                return s;
              },
              def: 'Số người học có dòng học chính còn hiệu lực ở khóa nhập học năm nay (mọi trạng thái), tính theo chương trình đang học, so với khóa nhập học năm trước cùng hệ. Toàn trường chỉ chênh vài SV so với "Đã nhập học" (SV chuyển khóa, SV không có bản ghi nhập học). Khi lọc khoa có thể chênh nhiều hơn: "Đã nhập học" gán khoa theo chương trình trúng tuyển, còn ô này theo chương trình đang học, nên SV đổi ngành / chuyển khoa sau nhập học được tính ở khoa mới. Dòng dưới ghi số SV khóa mới chuyển vào khoa (đang học CTĐT của khoa nhưng trúng tuyển CTĐT khoa khác hoặc không có bản ghi nhập học) và chuyển ra (trúng tuyển CTĐT của khoa nhưng đang học CTĐT khoa khác).' },
            { col: 'HUY_SAU_NHAP_HOC', label: 'Hủy sau nhập học', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r) { return num(r.HUY_DA_HOAN_TIEN) + ' đã được hoàn tiền · ' + num(r.HUY_DA_NOP_CHUA_HOAN) + ' đã nộp chưa hoàn'; },
              def: 'Đã tạo hồ sơ người học nhưng dòng học ở khóa mới đã hết hiệu lực (rút hồ sơ / hủy nhập học sau khi cấp mã). Không tính vào "Đã nhập học". "Đã được hoàn tiền" = người hủy có phiếu rút / hoàn tiền; "đã nộp chưa hoàn" = người hủy có tiền đã nộp (mọi khoản) lớn hơn tiền đã hoàn.' }
          ]
        }]
      },
      {
        title: 'Tiền thu và hoàn trả', note: 'tiền đã nộp của thí sinh có bản ghi nhập học, mọi kênh thu, mọi thời điểm',
        blocks: [{
          khoi: 'TUYENSINH.KPI', viz: 'kpis', nguon: NGUON_TIEN, hero: false, hideWhenEmpty: true,
          items: [
            { col: 'THU_NHAP_HOC_KY_DAU', label: 'Thu khoản nhập học (mọi thí sinh)', icon: 'wallet', fmt: 'money', tone: ['#e6f6e9', '#1d7a35'],
              sub: function (r) { return 'Học phí HK ' + (r.HOC_KY_NHAP_HOC || 'nhập học') + ' + lệ phí, khám SK, đồng phục'; },
              def: 'Tiền đã nộp cho các khoản thuộc cấu hình thu của kế hoạch nhập học (học phí, lệ phí nhập học – thẻ SV – thư viện, khám sức khỏe, đồng phục), ghi cho học kỳ nhập học (mọi đợt) hoặc không ghi kỳ, của mọi thí sinh có bản ghi nhập học (gồm cả người chưa / không còn nhập học). Khác ô "Đã thu HK nhập học (SV đã nhập học)" ở mục Thu tiền nhập học: ô đó chỉ tính SV đã nhập học, mọi khoản (cả BHYT, khoản khác) và chỉ phiếu có ghi học kỳ nhập học.' },
            { col: 'TONG_THU_TAN_SV', label: 'Tổng tiền tân SV đã nộp (mọi khoản, mọi kỳ)', icon: 'money', fmt: 'money',
              sub: function (r, f) { return num(r.SO_SV_NOP_TIEN) + ' SV · gồm ' + f.money(r.THU_KHAC_TAN_SV) + ' ngoài khoản nhập học'; },
              def: 'Mọi khoản đã nộp của thí sinh có bản ghi nhập học, gồm cả học phí học kỳ sau, BHYT, ký túc xá, gửi xe… "Ngoài khoản nhập học" = Tổng − Thu khoản nhập học.' },
            { col: 'TIEN_HOAN_TRA', label: 'Đã hoàn trả (mọi khoản, mọi kỳ)', icon: 'back', fmt: 'money',
              sub: function (r, f) { return num(r.SO_SV_HOAN_TRA) + ' người · thực thu ròng ' + f.money(r.THUC_THU_RONG); },
              def: 'Tổng phiếu rút / hoàn tiền (mọi khoản: học phí, lệ phí, đồng phục, BHYT…, mọi học kỳ) của thí sinh có bản ghi nhập học, không tính phiếu "không hạch toán". Thực thu ròng = Tổng tiền tân SV đã nộp − Đã hoàn trả. Ô "đã hoàn trả" ở mục Thu tiền nhập học nhỏ hơn vì chỉ tính phiếu ghi học kỳ nhập học của SV đã nhập học.' },
            { col: 'TIEN_HUY_CHUA_HOAN', label: 'Tiền của người hủy chưa hoàn', icon: 'alert', fmt: 'money', tone: ['#fdeaea', '#b42324'],
              sub: function (r) { return num(r.HUY_DA_NOP_CHUA_HOAN) + ' người hủy sau nhập học đã nộp, chưa có phiếu hoàn'; },
              def: 'Với từng người hủy sau nhập học: tiền đã nộp (mọi khoản) − tiền đã hoàn, cộng phần còn dương. Là số tiền cần quyết định hoàn trả hoặc ghi nhận giữ lại.' }
          ]
        }]
      },
      {
        title: 'Tiến độ nhập học', note: 'từ khi mở kế hoạch đến nay, theo tuần',
        blocks: [
          { khoi: 'TUYENSINH.PHEU', viz: 'funnel', title: 'Phễu nhập học', span: 5, label: 'BUOC', value: 'SO_LUONG', fmt: 'num', nguon: NGUON_NH, empty: EMPTY,
            subtitleFn: function (r) { var x = r[0]; return x && x.KE_HOACH ? 'Kế hoạch nhập học ' + x.KE_HOACH + (x.NAM_TUYEN_SINH ? ' · năm tuyển sinh ' + x.NAM_TUYEN_SINH : '') : ''; },
            def: 'Trúng tuyển → nộp lệ phí nhập học → đã nhập học → nộp ít nhất 1 loại hồ sơ giấy → đủ hồ sơ bắt buộc. Bước nhập học và nộp lệ phí gần như trùng nhau nhưng không lồng hoàn toàn (một số ít SV nhập học chưa ghi nhận lệ phí, xem mục cảnh báo).',
            insight: function (r) {
              var tt = r[0] && r[0].SO_LUONG, nh = (r[2] || {}).SO_LUONG, du = (r[4] || {}).SO_LUONG;
              if (!tt) return '';
              return 'Cứ 100 thí sinh trúng tuyển có ' + Math.round(100 * nh / tt) + ' người nhập học; ' + pctTxt(nh ? 100 * du / nh : 0) + ' SV đã nhập học đủ hồ sơ bắt buộc.';
            } },
          { khoi: 'TUYENSINH.TIENDO_TUAN', viz: 'bar', title: 'Thí sinh nộp lệ phí và nhập học theo tuần', span: 7, x: 'TU_NGAY',
            y: [{ col: 'NOP_PHI_MOI', label: 'Nộp lệ phí (lần đầu)' }, { col: 'NHAP_HOC_MOI', label: 'Nhập học (ngày phân lớp)' }], fmt: 'num', empty: EMPTY,
            tipExtra: function (r) { return [{ label: 'Lũy kế nộp lệ phí', value: num(r.LUY_KE_NOP_PHI) }, { label: 'Lũy kế nhập học', value: num(r.LUY_KE_NHAP_HOC) }]; },
            nguon: 'Ngày lập phiếu nộp lệ phí đầu tiên; ngày phân lớp (NHAPHOC_XULYNHAPHOC)',
            def: 'Mỗi cột là một tuần (thứ Hai – Chủ nhật, nhãn = ngày thứ Hai). Nộp lệ phí tính theo phiếu nộp lệ phí nhập học đầu tiên của thí sinh; nhập học tính theo ngày phân lớp. Ngày trúng tuyển không dùng được (bị đặt lại khi chuyển dữ liệu).',
            insight: function (r) {
              if (!r.length) return '';
              var m = maxBy(r, 'NHAP_HOC_MOI'), t = sum(r, 'NHAP_HOC_MOI');
              if (!m || !t) return '';
              return 'Tuần cao điểm ' + m.TUAN + ': ' + num(m.NHAP_HOC_MOI) + ' SV nhập học (' + pctTxt(100 * m.NHAP_HOC_MOI / t) + ' tổng số).';
            } }
        ]
      },
      {
        title: 'Theo khoa và ngành', note: '"Đã nhập học" theo chương trình trúng tuyển; "SV thực tế" theo chương trình đang học (có SV đổi ngành sau nhập học)',
        blocks: [
          { khoi: 'TUYENSINH.THEO_KHOA', viz: 'table', title: 'Nhập học theo khoa', span: 7, limit: 20, nguon: NGUON_NH, empty: EMPTY,
            subtitleFn: function (r) { var x = r[0]; return x && x.KE_HOACH ? 'Kế hoạch nhập học ' + x.KE_HOACH : ''; },
            columns: [
              { col: 'DONVI_TEN', label: 'Khoa', fmt: 'text' },
              { col: 'TRUNG_TUYEN', label: 'Trúng tuyển', fmt: 'num' },
              { col: 'DA_NHAP_HOC', label: 'Đã nhập học', fmt: 'num', bar: true },
              { col: 'TY_LE_NHAP_HOC_PCT', label: 'Tỷ lệ NH', fmt: 'pct' },
              { col: 'SV_THUC_TE_KHOA_NAY', label: 'SV thực tế', fmt: 'num' },
              { col: 'SV_KHOA_TRUOC', label: 'Khóa trước', fmt: 'num' },
              { col: 'CHENH_LECH_PCT', label: 'So khóa trước', fmt: 'pct', status: function (r) { var p = r.CHENH_LECH_PCT; if (p === null || p === undefined) return ['info', 'mới']; return [p >= 0 ? 'good' : p > -20 ? 'warn' : 'crit', (p > 0 ? '+' : '') + pctTxt(p)]; } }
            ],
            def: 'Khoa = khoa quản lý của chương trình đào tạo. "So khóa trước" = SV thực tế khóa này so với số người học (còn hiệu lực, mọi trạng thái) của khóa năm trước cùng khoa.' },
          { khoi: 'TUYENSINH.THEO_KHOA', viz: 'hbar', title: 'Tỷ lệ nhập học theo khoa', span: 5, label: 'DONVI_TEN', xLabel: 'Khoa', fmt: 'pct', limit: 18, empty: EMPTY,
            y: [{ col: 'TY_LE_NHAP_HOC_PCT', label: 'Tỷ lệ nhập học', fmt: 'pct' }],
            transform: function (r) { return r.slice().sort(function (a, b) { return (b.TY_LE_NHAP_HOC_PCT || 0) - (a.TY_LE_NHAP_HOC_PCT || 0); }); },
            tipCols: [{ col: 'TRUNG_TUYEN', label: 'Trúng tuyển' }, { col: 'DA_NHAP_HOC', label: 'Đã nhập học' }, { col: 'SO_CTDT', label: 'Số CTĐT' }],
            def: 'Đã nhập học ÷ trúng tuyển theo khoa quản lý của chương trình trúng tuyển.',
            insight: function (r) {
              if (r.length < 2) return '';
              var tt = sum(r, 'TRUNG_TUYEN'), nh = sum(r, 'DA_NHAP_HOC'), a = r[0], z = r[r.length - 1];
              return 'Chung ' + pctTxt(tt ? 100 * nh / tt : 0) + '; cao nhất ' + a.DONVI_TEN + ' (' + pctTxt(a.TY_LE_NHAP_HOC_PCT) + '), thấp nhất ' + z.DONVI_TEN + ' (' + pctTxt(z.TY_LE_NHAP_HOC_PCT) + ').';
            } },
          { khoi: 'TUYENSINH.THEO_NGANH', viz: 'table', title: 'Nhập học theo ngành tuyển sinh và so với khóa trước', span: 12, limit: 12, empty: EMPTY,
            columns: [
              { col: 'NGANH_TEN', label: 'Ngành', fmt: 'text', title: 'NGANH_MA' },
              { col: 'KHOA_QUAN_LY', label: 'Khoa', fmt: 'text' },
              { col: 'TRUNG_TUYEN', label: 'Trúng tuyển', fmt: 'num' },
              { col: 'DA_NHAP_HOC', label: 'Đã nhập học', fmt: 'num', bar: true },
              { col: 'TY_LE_NHAP_HOC_PCT', label: 'Tỷ lệ NH', fmt: 'pct' },
              { col: 'SV_THUC_TE_KHOA_NAY', label: 'SV thực tế', fmt: 'num' },
              { col: 'SV_KHOA_TRUOC', label: 'Khóa trước', fmt: 'num' },
              { col: 'CHENH_LECH_PCT', label: 'So khóa trước (ngành)', fmt: 'pct', title: 'GHI_CHU', status: function (r) {
                var p = r.CHENH_LECH_PCT, m = r.GHI_CHU ? ' *' : '';
                if (p === null || p === undefined) return ['info', (r.LOAI_NGANH === 'MOI' ? 'Ngành mới' : '–') + m];
                return [p >= 0 ? 'good' : p > -20 ? 'warn' : 'crit', (p > 0 ? '+' : '') + pctTxt(p) + m];
              } },
              { col: 'CHENH_LECH_KHOA_PCT', label: 'So khóa trước (khoa)', fmt: 'pct' }
            ],
            nguon: NGUON_NH,
            def: 'Ngành tuyển sinh trên bản ghi nhập học; "SV thực tế" và "Khóa trước" đếm người học theo ngành của dòng học chính. Ghép theo chương trình đào tạo: nếu một CTĐT của khóa trước năm nay tách thành ngành riêng (ví dụ CTĐT Quản trị Marketing thuộc ngành Quản trị kinh doanh ở khóa trước, nay là ngành Marketing), SV khóa trước của CTĐT đó được tính vào cột "Khóa trước" của ngành mới và không tính cho ngành cũ, để hai bên so cùng chương trình. Ngành mới mở (khóa trước không có CTĐT tương ứng) để trống. Ô có dấu * có ghi chú — rê chuột để xem. "So khóa trước (khoa)" = toàn khoa quản lý (khoa đang lọc, hoặc khoa chính của ngành).',
            insight: function (r) {
              if (!r.length) return '';
              var moi = r.filter(function (x) { return x.LOAI_NGANH === 'MOI'; }), tach = r.filter(function (x) { return x.LOAI_NGANH === 'TACH'; });
              var s = r.length + ' ngành có thí sinh trúng tuyển';
              if (moi.length) s += '; ' + moi.length + ' ngành mới mở năm nay: ' + moi.map(function (x) { return x.NGANH_TEN; }).join(', ');
              if (tach.length) s += '; tách từ CTĐT của ngành khác: ' + tach.map(function (x) { return x.NGANH_TEN + ' (' + num(x.SV_KHOA_TRUOC) + ' → ' + num(x.SV_THUC_TE_KHOA_NAY) + ' SV, ' + (x.CHENH_LECH_PCT > 0 ? '+' : '') + pctTxt(x.CHENH_LECH_PCT) + ' so với CTĐT gốc)'; }).join(', ');
              return s + '.';
            } }
        ]
      },
      {
        title: 'Nguồn tuyển và cơ cấu', note: 'thí sinh trúng tuyển / SV đã nhập học',
        blocks: [
          { khoi: 'TUYENSINH.TINH_THANH', viz: 'hbar', title: 'SV nhập học theo tỉnh/thành (mã CCCD)', span: 6, label: 'TINH_THANH', xLabel: 'Tỉnh/thành', limit: 16, empty: EMPTY,
            y: [{ col: 'DA_NHAP_HOC', label: 'Đã nhập học', fmt: 'num' }], fmt: 'num',
            tipCols: [{ col: 'TRUNG_TUYEN', label: 'Trúng tuyển' }, { col: 'TY_LE_NHAP_HOC_PCT', label: 'Tỷ lệ nhập học', fmt: 'pct' }, { col: 'TY_TRONG_PCT', label: 'Tỷ trọng SV nhập học', fmt: 'pct' }],
            nguon: 'Số CCCD chính của thí sinh (PERSON_IDENTIFIER), danh mục tỉnh/thành',
            def: 'Tỉnh/thành lấy theo mã tỉnh trong số CCCD 12 số bắt đầu bằng 0 (chữ số 2–3) = nơi đăng ký khai sinh theo địa giới cũ, không phải hộ khẩu / nơi ở hiện tại (địa chỉ của tân SV chưa được nhập). 15 tỉnh nhiều nhất, còn lại gộp "Tỉnh/thành khác".',
            insight: function (r) {
              var top = r.filter(function (x) { return x.TINH_THANH !== 'Tỉnh/thành khác'; }).slice(0, 3);
              if (!top.length) return '';
              return '3 địa phương nhiều nhất: ' + top.map(function (x) { return x.TINH_THANH.replace(/^(Tỉnh|Thành phố) /, '') + ' ' + pctTxt(x.TY_TRONG_PCT); }).join(', ') + ' số SV nhập học.';
            } },
          { khoi: 'TUYENSINH.COCAU', viz: 'donut', title: 'Giới tính SV đã nhập học', span: 3, label: 'NHOM', value: 'DA_NHAP_HOC', fmt: 'num', centerLabel: 'SV', empty: EMPTY,
            transform: function (r) { return r.filter(function (x) { return x.CHIEU === 'GIOITINH'; }); },
            def: 'Giới tính trên hồ sơ người học (CORE_PERSON). Xem dạng bảng để thấy thêm số trúng tuyển theo giới tính.' },
          { khoi: 'TUYENSINH.COCAU', viz: 'donut', title: 'Cơ sở đào tạo', span: 3, label: 'NHOM', value: 'DA_NHAP_HOC', fmt: 'num', centerLabel: 'SV', empty: EMPTY,
            transform: function (r) { return r.filter(function (x) { return x.CHIEU === 'COSO'; }); },
            def: 'Cơ sở của lớp quản lý hiện hành; lớp chưa gắn cơ sở thì lấy cơ sở chọn trên hồ sơ nhập học.' }
        ]
      },
      {
        title: 'Quy mô khóa và lớp khóa mới',
        blocks: [
          { khoi: 'TUYENSINH.QUYMO_KHOA', viz: 'stacked', title: 'Quy mô 5 khóa gần nhất theo tình trạng', span: 5, label: 'KHOA_HOC', fmt: 'num',
            y: [{ col: 'DANG_HOC', label: 'Đang học', color: '#257de0' }, { col: 'NGHI_TAM_THOI', label: 'Nghỉ tạm thời', color: '#f0a43a' },
              { col: 'TOT_NGHIEP', label: 'Tốt nghiệp', color: '#2ba05b' }, { col: 'DA_ROI_TRUONG', label: 'Đã rời trường', color: '#dc3c3d' }, { col: 'TRANG_THAI_KHAC', label: 'Khác', color: '#9aa3ae' }],
            nguon: 'Dòng học chính còn hiệu lực (CORE_PERSON_STUDY) theo khóa, trạng thái người học', empty: 'Khoa / đơn vị đang chọn không có người học ở 5 khóa gần nhất.',
            def: 'Tổng người đang gắn với khóa (dòng học chính còn hiệu lực, mọi trạng thái — đã gồm SV chuyển khóa vào, trừ SV chuyển khóa đi) của 5 khóa gần nhất cùng hệ, chia theo tình trạng hiện tại. Không phải số nhập học ban đầu. Rời trường = thôi học, buộc thôi học, chuyển trường đi, xóa tên.',
            insight: function (r) {
              if (r.length < 2) return '';
              var a = r[r.length - 1], b = r[r.length - 2];
              return a.KHOA_HOC + ' hiện có ' + num(a.TONG_SV_KHOA) + ' SV, ' + (a.TONG_SV_KHOA >= b.TONG_SV_KHOA ? 'tăng ' : 'giảm ') + pctTxt(Math.abs(a.TANG_GIAM_PCT || 0)) + ' so với ' + b.KHOA_HOC + ' (' + num(b.TONG_SV_KHOA) + ').';
            } },
          { khoi: 'TUYENSINH.LOP_LAPDAY', viz: 'table', title: 'Lấp đầy lớp quản lý khóa mới theo chương trình', span: 7, limit: 12, empty: EMPTY,
            subtitleFn: function (r) { if (!r.length) return ''; var ss = sum(r, 'SI_SO'), sc = sum(r, 'SUC_CHUA_KE_HOACH'); return num(sum(r, 'SO_LOP')) + ' lớp · sĩ số ' + num(ss) + ' / sức chứa ' + num(sc) + ' (' + pctTxt(sc ? 100 * ss / sc : 0) + ')'; },
            columns: [
              { col: 'TEN_CTDT', label: 'Chương trình', fmt: 'text', title: 'MA_CTDT' },
              { col: 'KHOA_QUAN_LY', label: 'Khoa', fmt: 'text' },
              { col: 'SO_LOP', label: 'Số lớp', fmt: 'num' },
              { col: 'SI_SO', label: 'Sĩ số', fmt: 'num', bar: true },
              { col: 'SUC_CHUA_KE_HOACH', label: 'Sức chứa', fmt: 'num' },
              { col: 'TY_LE_LAP_DAY_PCT', label: 'Lấp đầy', fmt: 'pct', status: function (r) { var p = r.TY_LE_LAP_DAY_PCT; if (p === null || p === undefined) return ['info', '–']; return [p > 100 ? 'warn' : p >= 80 ? 'good' : p >= 50 ? 'warn' : 'crit', pctTxt(p)]; } }
            ],
            nguon: 'Lớp quản lý của khóa mới (DAOTAO_LOPQUANLY.SOLUONGKEHOACH), sĩ số hiện hành',
            def: 'Sức chứa = tổng số lượng kế hoạch của các lớp quản lý thuộc khóa mới (dùng thay chỉ tiêu vì chỉ tiêu tuyển sinh chưa được khai). Lấp đầy = sĩ số hiện hành ÷ sức chứa; trên 100% là có lớp vượt sĩ số kế hoạch.' }
        ]
      },
      {
        title: 'Thu tiền nhập học',
        blocks: [
          { khoi: 'TUYENSINH.NGHIAVU_TAICHINH', viz: 'kpis', hero: false, hideWhenEmpty: true, nguon: 'Khoản phải nộp (TAICHINH_PHAINOP), miễn giảm (TAICHINH_MIEN), đã nộp, rút / hoàn của SV đã nhập học, học kỳ nhập học',
            subtitle: 'Chỉ tân SV theo kế hoạch nhập học có hồ sơ học còn hiệu lực; trang Tài chính dòng khóa ĐH K17 có thể nhiều hơn do có SV vào khóa không qua kế hoạch nhập học.',
            items: [
              { col: 'PHAI_THU', label: 'Phải thu kỳ nhập học', icon: 'file', fmt: 'money',
                sub: function (r) { return num(r.SO_SV_PHAI_NOP) + ' SV · học kỳ ' + (r.HOC_KY_NHAP_HOC || ''); },
                def: 'Tổng khoản phải nộp ghi cho học kỳ nhập học (mọi đợt) của SV đã nhập học, không tính khoản "không hạch toán". Chỉ tân SV theo kế hoạch nhập học có hồ sơ học còn hiệu lực; trang Tài chính dòng khóa ĐH K17 có thể nhiều hơn do có SV vào khóa không qua kế hoạch nhập học (và tách riêng dòng hồ sơ học đã hủy).' },
              { col: 'MIEN_GIAM', label: 'Miễn giảm', icon: 'back', fmt: 'money',
                def: 'Tổng miễn giảm ghi cho học kỳ nhập học của SV đã nhập học.' },
              { col: 'DA_THU', label: 'Đã thu HK nhập học (SV đã nhập học)', icon: 'wallet', fmt: 'money', tone: ['#e6f6e9', '#1d7a35'],
                sub: function (r, f) { return 'mọi khoản ghi cho HK ' + (r.HOC_KY_NHAP_HOC || '') + ' · hoàn trả trong kỳ ' + f.money(r.DA_HOAN_TRA); },
                def: 'Tiền SV đã nhập học đã nộp, ghi cho học kỳ nhập học (mọi đợt), mọi khoản (học phí, lệ phí, BHYT, khoản khác). Có thể lớn hơn phải thu − miễn giảm do có SV nộp thừa / nộp trước. Khác ô "Thu khoản nhập học (mọi thí sinh)" ở đầu trang: ô đó tính mọi thí sinh có bản ghi nhập học, chỉ 4 khoản cấu hình nhập học, kể cả phiếu không ghi kỳ. "Hoàn trả trong kỳ" = phiếu hoàn ghi cho học kỳ nhập học của SV đã nhập học (ô "Đã hoàn trả" đầu trang tính mọi khoản, mọi kỳ, mọi thí sinh).' },
              { col: 'CON_NO', label: 'Còn nợ kỳ nhập học', icon: 'alert', fmt: 'money', tone: ['#fdeaea', '#b42324'],
                sub: function (r) { return num(r.SO_SV_CON_NO) + ' SV còn nợ'; },
                def: 'Gạch nợ như trang Tài chính: theo từng SV và từng khoản thu, tiền nộp + miễn giảm − hoàn trả trừ dần vào khoản phải nộp cũ nhất; phần chưa trừ hết của học kỳ nhập học là còn nợ. Đối chiếu bảng gạch nợ chính thức: lệch dưới 0,1%.' },
              { col: 'TY_LE_HOAN_THANH_PCT', label: 'Tỷ lệ tiền đã hoàn thành', icon: 'check', fmt: 'pct', meter: 'TY_LE_HOAN_THANH_PCT',
                sub: function (r) { return num(r.SO_SV_HOAN_THANH) + '/' + num(r.SO_SV_PHAI_NOP) + ' SV (' + pctTxt(r.TY_LE_SV_HOAN_THANH_PCT) + ') đã nộp đủ'; },
                def: 'Tính theo tiền: (Phải thu − miễn giảm − còn nợ) ÷ (phải thu − miễn giảm). Theo số SV: SV không còn nợ kỳ nhập học ÷ SV có khoản phải nộp (ghi ở dòng dưới).' }
            ] },
          { khoi: 'TUYENSINH.TIENDO_TUAN', viz: 'area', title: 'Lũy kế tiền tân SV đã nộp theo tuần', span: 7, x: 'TU_NGAY', fmt: 'money', empty: EMPTY,
            y: [{ col: 'LUY_KE_TONG_THU', label: 'Tổng tiền đã nộp', fmt: 'money' }, { col: 'LUY_KE_THU_KY_DAU', label: 'Thu khoản nhập học', fmt: 'money' }],
            subtitleFn: function (r, f) { if (!r.length) return ''; var l = r[r.length - 1]; return 'Đến tuần ' + l.TUAN + ': ' + f.money(l.LUY_KE_TONG_THU) + ', trong đó khoản nhập học ' + f.money(l.LUY_KE_THU_KY_DAU); },
            nguon: NGUON_TIEN,
            def: 'Lũy kế theo ngày lập phiếu nộp, mọi thí sinh có bản ghi nhập học. "Thu khoản nhập học" cùng định nghĩa ô đầu trang (học phí học kỳ nhập học + lệ phí, khám SK, đồng phục). Khoảng cách giữa hai đường là các khoản ngoài nhập học (học phí học kỳ sau, BHYT, ký túc xá…). Khoản nộp trước tuần đầu được gộp vào tuần đầu.' },
          { khoi: 'TUYENSINH.KENH_THU', viz: 'seg', title: 'Cơ cấu kênh thu', span: 5, label: 'KENH_THU', value: 'TIEN_THU', fmt: 'money', valueLabel: 'Tiền thu', empty: EMPTY,
            subtitleFn: function (r, f) { return r[0] && +r[0].TIEN_KET_CHUYEN > 0 ? 'Không gồm kết chuyển tiền thừa kỳ trước ' + f.money(r[0].TIEN_KET_CHUYEN) + ' (' + f.num(r[0].SO_SV_KET_CHUYEN) + ' SV)' : ''; },
            tipCols: [{ col: 'SO_PHIEU_THU', label: 'Số phiếu' }, { col: 'SO_SV', label: 'Số SV' }],
            nguon: 'Người lập phiếu / hình thức thu / kênh thu của phiếu nộp',
            def: 'Cùng cách phân loại với khối "Cơ cấu kênh thu" của trang Tài chính (phạm vi: tiền tân SV đã nộp): BIDV gồm thanh toán trực tuyến và tại quầy BIDV, Vietcombank / VietinBank trực tuyến = phiếu do cổng ngân hàng tự lập; phiếu kế toán lập trên cùng chứng từ với giao dịch cổng ngân hàng tính vào kênh ngân hàng đó; tiền mặt tại quầy = hình thức Trực thu; bù trừ thủ công = phiếu chèn bù; còn lại là chuyển khoản do kế toán ghi nhận. Không gồm "kết chuyển tiền thừa kỳ trước" (ghi nhận nội bộ, không phải tiền thu mới) — có thì ghi ở dòng phụ.' },
          { khoi: 'TUYENSINH.THU_KHOAN', viz: 'table', title: 'Tiền tân SV đã nộp theo khoản thu', span: 12, limit: 10, empty: EMPTY,
            columns: [
              { col: 'KHOAN_TEN', label: 'Khoản thu', fmt: 'text', title: 'KHOAN_MA' },
              { col: 'NHOM_KHOAN', label: 'Nhóm', status: function (r) { return [r.LA_KHOAN_NHAP_HOC ? 'good' : 'info', r.NHOM_KHOAN || '–']; } },
              { col: 'SO_SV', label: 'Số SV', fmt: 'num' },
              { col: 'SO_TIEN', label: 'Đã nộp', fmt: 'money', bar: true },
              { col: 'TIEN_NHAP_HOC_KY_DAU', label: 'Khoản nhập học (HK nhập học)', fmt: 'money' },
              { col: 'TIEN_KHAC', label: 'Kỳ khác / khoản khác', fmt: 'money' },
              { col: 'TY_TRONG_PCT', label: 'Tỷ trọng', fmt: 'pct' },
              { col: 'TIEN_RUT', label: 'Đã hoàn trả', fmt: 'money' }
            ],
            nguon: NGUON_TIEN + '; khoản thu nhập học = cấu hình thu của kế hoạch (NHAPHOC_CAUHINH_TC)',
            def: '"Khoản nhập học" là khoản thuộc cấu hình thu của kế hoạch nhập học. Cột "Khoản nhập học (HK nhập học)" = phần ghi cho học kỳ nhập học hoặc không ghi kỳ, cộng lại bằng ô "Thu khoản nhập học (mọi thí sinh)"; "Kỳ khác / khoản khác" = học phí học kỳ sau và các khoản ngoài nhập học.' }
        ]
      },
      {
        title: 'Hồ sơ và việc cần xử lý',
        blocks: [
          { khoi: 'TUYENSINH.HOSO_GIAY', viz: 'progress', title: 'Tỷ lệ SV đã nhập học nộp từng loại hồ sơ giấy', span: 6, label: 'NHAN', value: 'TY_LE_PCT', thresholds: [50, 80], limit: 12, empty: EMPTY,
            sub: function (r) { return r.TINHCHAT + ' · ' + num(r.DA_NOP); },
            tipCols: [{ col: 'TINHCHAT', label: 'Tính chất', fmt: 'text' }, { col: 'DA_NOP', label: 'Đã nộp' }, { col: 'CHUA_NOP', label: 'Chưa nộp' }, { col: 'SO_SV_NHAP_HOC', label: 'SV đã nhập học' }],
            nguon: 'Quy định hồ sơ của kế hoạch (NHAPHOC_QUYDINHHOSO), hồ sơ giấy đã thu (NHAPHOC_HOSO)',
            def: 'Loại "Bắt buộc" xếp trước. Tỷ lệ = SV đã nhập học có hồ sơ loại này (số lượng > 0; ô bỏ trống khi thu hồ sơ được ghi là chưa nộp) ÷ SV đã nhập học. Cùng cách đếm số lượng > 0 theo loại hồ sơ như màn tổng hợp hồ sơ, nhưng màn tổng hợp hồ sơ theo kế hoạch nhập học hiện chưa ra số khi chọn kế hoạch vì hồ sơ thu qua màn thu hồ sơ mới không ghi kế hoạch nhập học.',
            insight: function (r) {
              var bb = r.filter(function (x) { return x.TINHCHAT === 'Bắt buộc'; });
              if (!bb.length) return '';
              var lo = bb.reduce(function (a, x) { return (x.TY_LE_PCT || 0) < (a.TY_LE_PCT || 0) ? x : a; });
              return 'Loại bắt buộc nộp ít nhất: ' + lo.NHAN + ' — ' + pctTxt(lo.TY_LE_PCT) + ' (' + num(lo.CHUA_NOP) + ' SV chưa nộp).';
            } },
          { khoi: 'TUYENSINH.CANHBAO', viz: 'table', title: 'Rà soát nhập học', span: 6, limit: 16, empty: EMPTY,
            columns: [
              { col: 'MUC', label: 'Nội dung', fmt: 'text', title: 'GHI_CHU' },
              { col: 'SO_LUONG', label: 'Số lượng', fmt: 'num' },
              { col: 'MUC_DO', label: 'Mức độ', status: function (r) {
                if (!r.SO_LUONG) return ['good', 'Không có'];
                var m = (r.MUC_DO || '').toLowerCase();
                return m === 'cao' ? ['crit', 'Cao'] : m === 'trung bình' ? ['warn', 'Trung bình'] : m === 'thấp' ? ['info', 'Thấp'] : ['info', 'Thông tin'];
              } }
            ],
            nguon: NGUON_NH + '; phiếu nộp / rút; hồ sơ trúng tuyển (TS_HOSO_NGUON)',
            def: 'Mỗi dòng đếm độc lập (số người, riêng 2 dòng về lớp là số lớp). Rê chuột vào nội dung để xem gợi ý xử lý. "Đã nộp lệ phí nhưng chưa nhập học" chỉ tính thí sinh chưa từng được tạo hồ sơ người học; người hủy sau nhập học tách thành 2 dòng: đã nộp tiền nhưng chưa được hoàn / đã được hoàn tiền. "SV đang học nhưng đã được hoàn toàn bộ lệ phí" không tính SV nộp trùng được hoàn phần thừa. "Đã cấp mã SV nhưng chưa nhập học" là thí sinh được sinh mã trước nhưng chưa nộp phí, chưa vào lớp.' }
        ]
      }
    ]
  });
})();
