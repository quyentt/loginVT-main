/* Dashboard Tài chính – Học phí (vai trò ApisTaiChinh, TKTCCNTH). Dữ liệu: AICREATE_DB_TAICHINH (chỉ đọc). 2026-12-11 (sửa theo phản biện lần 2) */
(function () {
  var NGUON = 'Phải nộp / miễn giảm / đã nộp / hoàn trả (TAICHINH_PHAINOP, TAICHINH_MIEN, TAICHINH_DANOP, TAICHINH_RUT) của sinh viên đã nhập học có khoản phải nộp trong học kỳ, gồm cả SV đã thôi học / tốt nghiệp / hủy hồ sơ';
  var HUY = ' Sinh viên có hồ sơ học đã hủy (không còn hiệu lực) vẫn tính vào tổng nhưng tách dòng riêng "Hồ sơ học đã hủy (không còn hiệu lực)" ở cuối bảng.';
  function hk(r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; }
  function pctTxt(v) { return (Math.round(v * 10) / 10).toString().replace('.', ',') + '%'; }
  AIDB.register({
    key: 'TAICHINH',
    viec: [
      { khoi: 'TAICHINH.CONGNO_HIENTAI', col: 'NO_DEN_HAN', fmt: 'money', label: 'nợ học phí đã đến hạn', muc: 'do', den: 'TAICHINH.TOP_SV_NO', link: '/modules/phieuthu/html/sinhviennotien.html',
        sub: function (r, f) { return f.num(r.SO_SV_NO_DEN_HAN) + ' sinh viên · tính đến hôm nay'; } },
      { khoi: 'TAICHINH.CONGNO_HIENTAI', col: 'TONG_NOP_THUA', fmt: 'money', label: 'tiền sinh viên nộp thừa chưa xử lý', muc: 'vang', link: '/modules/phieurut/html/ruttien.html',
        sub: function (r, f) { return f.num(r.SO_SV_NOP_THUA) + ' sinh viên · hoàn trả hoặc trừ vào kỳ sau'; } }
    ],
    title: 'Tổng quan Tài chính – Học phí',
    subtitle: 'Thu học phí, công nợ và dòng tiền theo học kỳ',
    filters: [{ code: 'HOCKY', thamSo: 'TAICHINH' }, 'DONVI', 'HE'],
    filterNote: 'Khoa = khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp) — cùng cách của trang Người học / Kết quả học tập. Trường thu học phí trên hệ thống mới từ 03/2026: học kỳ 2025_2026_1 và 2025_2026_2 chỉ có các khoản phát sinh sau chuyển đổi (không phải toàn bộ học phí kỳ), nên các ô chỉ số chưa so sánh với kỳ trước.',
    footer: 'Còn nợ tính theo quy tắc gạch nợ của trường: miễn giảm trừ vào đúng khoản phải nộp của học kỳ đó, tiền nộp (trừ hoàn trả) trừ dần vào khoản phải nộp cũ nhất của cùng khoản thu. Đối chiếu từng sinh viên với bảng gạch nợ của màn "Sinh viên nợ tiền" ngày 11/12/2026: 483/495 sinh viên học kỳ 2026_2027_1 khớp đến đồng, phần lệch dưới 2 triệu. Trang chỉ tính sinh viên đã nhập học — màn "Sinh viên nợ tiền" khi không lọc còn gồm thí sinh trúng tuyển đã báo phí nhưng chưa nhập học (số ghi ở ô "Còn nợ học kỳ") và nợ kỳ cũ của người học không có hồ sơ trên hệ thống mới. Không tính khoản "không hạch toán".',
    sections: [
      {
        title: 'Học phí học kỳ đang chọn',
        blocks: [{
          khoi: 'TAICHINH.KPI_HOCKY', viz: 'kpis', nguon: NGUON,
          transform: function (r) { return r.filter(function (x) { return +x.SO_SV_PHAI_NOP > 0; }); },
          empty: function (f, ft) { return 'Không có sinh viên phải nộp học phí của học kỳ ' + (ft.HOCKY || 'đang chọn') + ' trong phạm vi đang chọn (ví dụ khoa không quản lý chương trình đào tạo nào).'; },
          items: [
            { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành nghĩa vụ học phí', icon: 'check', fmt: 'pct', meter: 'TY_LE_HOAN_THANH_PCT', hero: true,
              sub: function (r, f) {
                return f.num(r.SO_SV_HOAN_THANH) + ' / ' + f.num(r.SO_SV_PHAI_NOP) + ' SV đã nộp đủ' +
                  (r.GHI_CHU_DU_LIEU ? ' · Kỳ trước 03/2026: chỉ có phần phát sinh sau chuyển đổi' : '');
              },
              def: '(Phải thu − Miễn giảm − Còn nợ) ÷ (Phải thu − Miễn giảm) của các khoản thuộc học kỳ đang chọn. Sinh viên = mọi người học có khoản phải nộp trong học kỳ, gồm cả SV đã thôi học / tốt nghiệp / hủy hồ sơ (nên có thể nhiều hơn số SV đang học hay số tân SV ở trang Tuyển sinh). Học kỳ bắt đầu trước khi trường thu trên hệ thống mới (03/2026) chỉ gồm các khoản phát sinh sau chuyển đổi.' },
            { col: 'DA_THU', label: 'Đã thu', icon: 'money', fmt: 'money',
              sub: function (r, f) {
                var t = r.THUA_HOAC_BU_CHEO_KY || 0, s = 'Tỷ lệ thu ' + pctTxt(r.TY_LE_THU_PCT || 0);
                if (t > 0) s += ' · thừa / bù sang kỳ khác ' + f.money(t);
                else if (t < 0) s += ' · được bù từ kỳ khác ' + f.money(-t);
                return s;
              },
              def: 'Tổng tiền đã nộp ghi cho học kỳ này (phiếu thu, chuyển khoản, thanh toán trực tuyến, kể cả tiền thừa kỳ trước kết chuyển sang). Tỷ lệ thu = (Đã thu − Hoàn trả) ÷ (Phải thu − Miễn giảm), có thể vượt 100% khi sinh viên nộp thừa / nộp trước. Phần (Đã thu − Hoàn trả) vượt số đã gạch nợ của kỳ là tiền thừa hoặc được bù sang kỳ khác; vì vậy vẫn còn nợ dù tỷ lệ thu trên 100%.' },
            { col: 'PHAI_THU', label: 'Phải thu', icon: 'wallet', fmt: 'money',
              sub: function (r, f) { return 'Miễn giảm ' + f.money(r.MIEN_GIAM); },
              def: 'Tổng các khoản phải nộp của học kỳ (học phí, học lại, BHYT…), không gồm khoản "không hạch toán".' },
            { col: 'CON_NO', label: 'Còn nợ học kỳ', icon: 'alert', fmt: 'money', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) {
                var s = f.num(r.SO_SV_CON_NO) + ' sinh viên';
                if (r.SO_TS_CHUA_NHAP_HOC_NO > 0) s += ' · chưa gồm ' + f.num(r.SO_TS_CHUA_NHAP_HOC_NO) + ' thí sinh chưa nhập học nợ ' + f.money(r.NO_TS_CHUA_NHAP_HOC);
                return s;
              },
              def: 'Phần phải nộp của học kỳ chưa được gạch: Phải thu − Miễn giảm − Đã gạch nợ. Miễn giảm trừ vào đúng khoản của kỳ; tiền nộp trừ dần vào khoản cũ nhất cùng khoản thu. Thí sinh trúng tuyển đã báo phí nhưng chưa nhập học không tính ở đây (số của họ ghi ở dòng phụ, chỉ hiện khi xem toàn trường, lấy theo bảng gạch nợ chính thức).' },
            { col: 'DA_HOAN_TRA', label: 'Đã hoàn trả', icon: 'back', fmt: 'money',
              def: 'Tiền đã rút / hoàn trả cho sinh viên, ghi cho học kỳ này.' }
          ]
        }]
      },
      {
        title: 'Công nợ hiện tại', note: 'lũy kế mọi học kỳ, theo phạm vi khoa / hệ đang lọc — tách nợ đã đến hạn và học phí kỳ sau đã báo trước',
        blocks: [{
          khoi: 'TAICHINH.CONGNO_HIENTAI', viz: 'kpis', nguon: 'Toàn bộ khoản phải nộp còn chưa gạch (mọi học kỳ)', hero: false,
          transform: function (r) { return r.filter(function (x) { return +x.SO_SV_NO > 0 || +x.SO_SV_NOP_THUA > 0; }); },
          empty: 'Phạm vi đang chọn không có công nợ hay tiền nộp thừa (ví dụ khoa không quản lý chương trình đào tạo nào).',
          items: [
            { col: 'NO_DEN_HAN', label: 'Nợ đã đến hạn', icon: 'alert', fmt: 'money', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return f.num(r.SO_SV_NO_DEN_HAN) + ' SV · đến học kỳ ' + (r.HOC_KY_HIEN_TAI || ''); },
              def: 'Nợ của các học kỳ đã bắt đầu (đến học kỳ hiện tại) và của các khoản theo tháng (ký túc xá, điện, gửi xe — đến hạn khi đã lập phiếu báo). Trường chưa khai hạn nộp riêng nên "đến hạn" = học kỳ đã bắt đầu.' },
            { col: 'NO_KY_SAU_DA_BAO_PHI', label: 'Học phí kỳ sau đã báo', icon: 'cal', fmt: 'money', tone: ['#e8f1fc', '#1e5fae'],
              sub: function (r, f) { return f.num(r.SO_SV_NO_KY_SAU) + ' SV · chưa đến hạn' + (r.KY_SAU_BAT_DAU ? ', thành đến hạn từ ' + r.KY_SAU_BAT_DAU : ''); },
              def: 'Học phí của học kỳ chưa bắt đầu đã được báo phí trước — chưa phải nợ quá hạn. Từ ngày học kỳ đó bắt đầu, phần chưa nộp chuyển sang "Nợ đã đến hạn".' },
            { col: 'TONG_CONG_NO', label: 'Tổng còn phải thu', icon: 'wallet', fmt: 'money',
              sub: function (r, f) { return f.num(r.SO_SV_NO) + ' sinh viên'; },
              def: 'Nợ đã đến hạn + học phí kỳ sau đã báo.' },
            { col: 'TONG_NOP_THUA', label: 'Sinh viên nộp thừa', icon: 'money', fmt: 'money',
              sub: function (r, f) { return f.num(r.SO_SV_NOP_THUA) + ' sinh viên'; },
              def: 'Tiền nộp + miễn giảm − hoàn trả vượt số phải nộp của cùng khoản thu (khớp số dư màn tài chính).' }
          ]
        }]
      },
      {
        title: 'Dòng tiền', note: 'theo ngày nộp, mọi học kỳ — không theo bộ lọc học kỳ',
        blocks: [
          { khoi: 'TAICHINH.THU_THEO_THANG', viz: 'bar', title: 'Tiền thu theo tháng', subtitle: 'Theo ngày nộp, mọi học kỳ · dữ liệu có từ 03/2026', span: 8, x: 'THANG',
            y: [{ col: 'TIEN_THU', label: 'Tổng tiền thu', fmt: 'money' }, { col: 'TIEN_THU_TRUC_TUYEN', label: 'Trong đó qua cổng ngân hàng (BIDV/VCB/VTB)', fmt: 'money' }],
            fmt: 'money', tipCols: [{ col: 'SO_PHIEU_THU', label: 'Số phiếu thu' }, { col: 'SO_SV_NOP', label: 'Số SV nộp' }, { col: 'TIEN_HOAN_TRA', label: 'Hoàn trả', fmt: 'money' }, { col: 'TIEN_KET_CHUYEN', label: 'Kết chuyển (không tính)', fmt: 'money' }],
            nguon: 'Phiếu thu theo ngày nộp', def: 'Tiền thu theo ngày lập phiếu (mọi học kỳ), 12 tháng gần nhất; trường thu trên hệ thống mới từ 03/2026 nên chưa có tháng trước đó. "Qua cổng ngân hàng" = phiếu do cổng BIDV / Vietcombank / VietinBank tự lập, hoặc phiếu kế toán lập trên cùng chứng từ với giao dịch cổng (tính theo phiếu thu và ngày lập phiếu — có thể lệch với trang Hệ thống, tính theo đơn hàng đã gạch nợ và ngày thanh toán, khi phiếu được lập / tách khác ngày hoặc không hạch toán). Không tính các dòng kết chuyển tiền thừa kỳ trước (không có chứng từ, không phải tiền thu mới) — số này ghi riêng trong tooltip.',
            insight: function (r, f) { if (!r.length) return ''; var m = r.reduce(function (a, x) { return x.TIEN_THU > a.TIEN_THU ? x : a; }); return 'Tháng thu nhiều nhất: ' + m.THANG + ' — ' + f.money(m.TIEN_THU) + '.'; } },
          { khoi: 'TAICHINH.KENH_THU', viz: 'seg', title: 'Cơ cấu kênh thu', span: 4, label: 'KENH_THU', value: 'TIEN_THU', fmt: 'money',
            subtitleFn: function (r, f) { return r[0] ? 'Từ ' + r[0].TU_NGAY + ' đến ' + r[0].DEN_NGAY + ' · theo ngày nộp, mọi học kỳ' + (+r[0].TIEN_KET_CHUYEN > 0 ? ' · không gồm kết chuyển tiền thừa kỳ trước ' + f.money(r[0].TIEN_KET_CHUYEN) + ' (' + f.num(r[0].SO_SV_KET_CHUYEN) + ' SV)' : '') : ''; },
            tipCols: [{ col: 'SO_PHIEU_THU', label: 'Số phiếu' }, { col: 'SO_SV', label: 'Số SV' }, { col: 'TY_TRONG_PCT', label: 'Tỷ trọng', fmt: 'pct' }],
            nguon: 'Người lập phiếu / hình thức thu', def: 'Tiền nộp từ 01/07 (đầu đợt thu năm học mới) đến hôm nay theo ngày nộp, mọi học kỳ — không theo bộ lọc học kỳ nên khác ô "Đã thu" của học kỳ. BIDV gồm thanh toán trực tuyến và tại quầy BIDV (phiếu do cổng ngân hàng tự lập); Vietcombank / VietinBank trực tuyến tương tự; phiếu kế toán lập trên cùng chứng từ với giao dịch cổng ngân hàng tính vào kênh ngân hàng đó; Tiền mặt tại quầy = hình thức Trực thu; còn lại là chuyển khoản do kế toán ghi nhận. Không gồm "kết chuyển tiền thừa kỳ trước" (ghi nhận nội bộ không có chứng từ, không phải tiền thu mới) — số này ghi ở dòng phụ; tỷ trọng tính trên tiền thu thật. Cùng cách phân loại với khối "Cơ cấu kênh thu" của trang Tuyển sinh.' },
          { khoi: 'TAICHINH.THU_THEO_NGAY', viz: 'area', title: 'Tiền thu 30 ngày gần nhất', subtitle: 'Theo ngày nộp, mọi học kỳ', span: 6, x: 'NGAY',
            y: [{ col: 'TIEN_THU', label: 'Tiền thu', fmt: 'money' }], fmt: 'money',
            tipCols: [{ col: 'SO_PHIEU_THU', label: 'Số phiếu' }, { col: 'SO_SV_NOP', label: 'Số SV nộp' }], nguon: 'Phiếu thu theo ngày nộp',
            def: 'Tiền thu theo ngày lập phiếu trong 30 ngày gần nhất (mọi học kỳ), không tính kết chuyển nội bộ.' },
          { khoi: 'TAICHINH.TIENDO_THU_KY', viz: 'line', title: 'Tiến độ thu học kỳ đang thu', span: 6, x: 'TUAN_TU_NGAY',
            y: [{ col: 'LUY_KE_THU_RONG', label: 'Lũy kế đã thu (trừ hoàn trả)', fmt: 'money' }], fmt: 'money',
            subtitleFn: function (r, f) {
              if (!r.length) return ''; var l = r[r.length - 1];
              return 'Học kỳ ' + l.HOC_KY + ' (mới nhất đã báo phí, không theo bộ lọc học kỳ) · đã thu ' + f.money(l.LUY_KE_THU_RONG) + ' / ' + f.money(l.PHAI_THU_SAU_MIEN) +
                ' (' + pctTxt(l.TIEN_DO_PCT || 0) + ') · còn nợ ' + f.money(l.CON_NO_KY) + ' (' + f.num(l.SO_SV_CON_NO) + ' SV)';
            },
            tipCols: [{ col: 'TIEN_THU_TRONG_TUAN', label: 'Thu trong tuần', fmt: 'money' }, { col: 'HOAN_TRA_TRONG_TUAN', label: 'Hoàn trả trong tuần', fmt: 'money' },
              { col: 'SO_SV_NOP_TRONG_TUAN', label: 'SV nộp trong tuần' }, { col: 'TIEN_DO_PCT', label: 'Tiến độ', fmt: 'pct' }],
            nguon: NGUON,
            def: 'Học kỳ mới nhất đã báo phí cho sinh viên trong phạm vi đang lọc (luôn là kỳ đang thu, không theo bộ lọc học kỳ). Lũy kế theo tuần của (tiền nộp − hoàn trả) ghi cho học kỳ đó; tiến độ = lũy kế ÷ (Phải thu − Miễn giảm). Còn nợ tính theo quy tắc gạch nợ như các ô khác.' }
        ]
      },
      {
        title: 'Theo đơn vị đào tạo',
        blocks: [
          { khoi: 'TAICHINH.THEO_KHOA', viz: 'table', title: 'Học phí theo khoa', span: 7, limit: 20, subtitleFn: hk,
            columns: [
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV_PHAI_NOP', label: 'SV phải nộp', fmt: 'num' },
              { col: 'PHAI_THU', label: 'Phải thu', fmt: 'money' },
              { col: 'DA_THU', label: 'Đã thu', fmt: 'money' },
              { col: 'CON_NO', label: 'Còn nợ', fmt: 'money', bar: true },
              { col: 'SO_SV_NO', label: 'SV nợ', fmt: 'num' },
              { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct', status: function (r) { var p = r.TY_LE_HOAN_THANH_PCT; return [p >= 99 ? 'good' : p >= 95 ? 'warn' : 'crit', pctTxt(p || 0)]; } }
            ], nguon: NGUON, def: 'Học kỳ đang chọn. Khoa quản lý chương trình đào tạo của sinh viên (không có CTĐT thì theo lớp) — cùng cách của trang Người học / Kết quả học tập.' + HUY },
          { khoi: 'TAICHINH.THEO_KHOA', viz: 'hbar', title: 'Còn nợ học kỳ theo khoa', span: 5, label: 'KHOA', y: [{ col: 'CON_NO', label: 'Còn nợ', fmt: 'money' }], fmt: 'money', subtitleFn: hk,
            def: 'Học kỳ đang chọn, khoa quản lý chương trình đào tạo của sinh viên.',
            transform: function (r) { return r.slice().sort(function (a, b) { return (b.CON_NO || 0) - (a.CON_NO || 0); }); },
            tipCols: [{ col: 'SO_SV_NO', label: 'Số SV nợ' }, { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct' }], limit: 18 },
          { khoi: 'TAICHINH.THEO_KHOAHOC', viz: 'table', title: 'Học phí theo khóa học', span: 12, limit: 12, subtitleFn: hk,
            columns: [
              { col: 'KHOA_HOC', label: 'Khóa', fmt: 'text' }, { col: 'SO_SV_PHAI_NOP', label: 'SV phải nộp', fmt: 'num' },
              { col: 'PHAI_THU', label: 'Phải thu', fmt: 'money' }, { col: 'DA_THU', label: 'Đã thu', fmt: 'money' },
              { col: 'CON_NO', label: 'Còn nợ', fmt: 'money', bar: true }, { col: 'SO_SV_NO', label: 'SV nợ', fmt: 'num' },
              { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct' }
            ], def: 'Học kỳ đang chọn, theo khóa đào tạo của sinh viên. Dòng "ĐH K17" gồm mọi SV khóa 17 có khoản phải nộp (kể cả SV vào khóa không qua kế hoạch nhập học), nên có thể nhiều hơn số tân SV ở trang Tuyển sinh.' + HUY }
        ]
      },
      {
        title: 'Khoản thu & miễn giảm',
        blocks: [
          { khoi: 'TAICHINH.KHOANTHU', viz: 'table', title: 'Các khoản thu trong học kỳ', span: 12, limit: 10, subtitleFn: hk,
            columns: [
              { col: 'KHOAN_THU', label: 'Khoản thu', fmt: 'text' }, { col: 'PHAI_THU', label: 'Phải thu', fmt: 'money', bar: true },
              { col: 'MIEN_GIAM', label: 'Miễn giảm', fmt: 'money' }, { col: 'DA_THU', label: 'Đã thu', fmt: 'money' },
              { col: 'CON_NO', label: 'Còn nợ', fmt: 'money' }, { col: 'SO_SV_NO', label: 'SV nợ', fmt: 'num' },
              { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct' }
            ], nguon: 'TAICHINH_CACKHOANTHU',
            def: 'Đã thu theo chứng từ của từng khoản có thể lớn hơn Phải thu − Miễn giảm mà vẫn còn nợ: tiền thừa của sinh viên này không trả nợ thay sinh viên khác, và có thể được bù sang kỳ khác.' },
          { khoi: 'TAICHINH.MIENGIAM', viz: 'seg', title: 'Miễn giảm theo mức miễn', span: 6, label: 'NHOM_MIEN_GIAM', value: 'SO_TIEN', fmt: 'money', subtitleFn: hk,
            tipCols: [{ col: 'SO_SV', label: 'Số SV' }, { col: 'TY_TRONG_PCT', label: 'Tỷ trọng', fmt: 'pct' }], empty: function (f, ft) { return 'Học kỳ ' + (ft.HOCKY || 'đang chọn') + ' chưa có miễn giảm.'; },
            def: 'Nhóm theo mức % miễn giảm ghi trên từng khoản miễn (TAICHINH_MIEN.PHANTRAMMIEN) của học kỳ đang chọn — không theo tên đối tượng chính sách (trường đang gán chung một đối tượng cho mọi mức). "Học bổng theo quyết định" là khoản miễn theo quyết định học bổng, không ghi %. Tổng bằng ô Miễn giảm ở đầu trang.' },
          { khoi: 'TAICHINH.THEO_HE', viz: 'table', title: 'Theo hệ đào tạo', span: 6, subtitleFn: hk,
            columns: [
              { col: 'HE_DAO_TAO', label: 'Hệ', fmt: 'text' }, { col: 'SO_SV_PHAI_NOP', label: 'SV', fmt: 'num' },
              { col: 'DA_THU', label: 'Đã thu', fmt: 'money' }, { col: 'CON_NO', label: 'Còn nợ', fmt: 'money' },
              { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct' }
            ], def: 'Học kỳ đang chọn.' + HUY }
        ]
      },
      {
        title: 'Công nợ cần xử lý', note: 'lũy kế mọi học kỳ',
        blocks: [
          { khoi: 'TAICHINH.CONGNO_THEO_KY', viz: 'stacked', title: 'Công nợ theo học kỳ phát sinh', span: 6, label: 'HOC_KY', fmt: 'money',
            y: [{ col: 'DEN_HAN', label: 'Đến hạn', fmt: 'money', color: '#dc3c3d' }, { col: 'BAO_TRUOC', label: 'Báo phí trước', fmt: 'money', color: '#257de0' }],
            transform: function (rows) {
              var m = {}, o = [];
              rows.forEach(function (r) {
                var k = r.HOC_KY; if (!m[k]) { m[k] = { HOC_KY: k, DEN_HAN: 0, BAO_TRUOC: 0, SV_DEN_HAN: 0, SV_BAO_TRUOC: 0, GHI_CHU: r.GHI_CHU || null }; o.push(m[k]); }
                if (/đến hạn/i.test(r.TRANG_THAI || '')) { m[k].DEN_HAN += r.CONG_NO || 0; m[k].SV_DEN_HAN += r.SO_SV_NO || 0; }
                else { m[k].BAO_TRUOC += r.CONG_NO || 0; m[k].SV_BAO_TRUOC += r.SO_SV_NO || 0; }
              });
              return o;
            },
            subtitleFn: function (r) { var t = r.filter(function (x) { return x.GHI_CHU; })[0]; return t ? 'Khoản theo tháng: ' + t.GHI_CHU.charAt(0).toLowerCase() + t.GHI_CHU.slice(1) : ''; },
            tipCols: [{ col: 'SV_DEN_HAN', label: 'SV nợ đến hạn' }, { col: 'SV_BAO_TRUOC', label: 'SV được báo phí trước' }],
            def: 'Nợ còn lại của từng học kỳ. Các khoản theo tháng (ký túc xá, điện, gửi xe) gộp một cột, tính là đến hạn khi đã lập phiếu báo.' },
          { khoi: 'TAICHINH.PHANBO_MUCNO', viz: 'bar', title: 'Sinh viên nợ đến hạn theo mức nợ', span: 6, x: 'MUC_NO',
            y: [{ col: 'SO_SV', label: 'Số sinh viên' }], tipCols: [{ col: 'TONG_NO', label: 'Tổng nợ', fmt: 'money' }],
            def: 'Tổng nợ đã đến hạn (mọi học kỳ + khoản theo tháng) của từng sinh viên.' },
          { khoi: 'TAICHINH.CONGNO_TRANGTHAI', viz: 'table', title: 'Nợ đến hạn theo tình trạng học', span: 5,
            columns: [
              { col: 'TRANG_THAI_HOC', label: 'Tình trạng', fmt: 'text' }, { col: 'SO_SV_NO_DEN_HAN', label: 'SV nợ đến hạn', fmt: 'num' },
              { col: 'NO_DEN_HAN', label: 'Nợ đến hạn', fmt: 'money', bar: true }, { col: 'NO_KY_SAU_DA_BAO_PHI', label: 'Kỳ sau đã báo', fmt: 'money' }
            ], def: 'Sinh viên thôi học / tốt nghiệp còn nợ cần thu hồi riêng. Nợ của sinh viên "Tốt nghiệp" chủ yếu là lệ phí tổ chức lễ tốt nghiệp.' },
          { khoi: 'TAICHINH.THEO_LOP', viz: 'table', title: 'Lớp còn nợ nhiều nhất (học kỳ đang chọn)', span: 7, rank: true, limit: 10,
            columns: [
              { col: 'LOP', label: 'Lớp', fmt: 'text' }, { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'SO_SV_NO', label: 'SV nợ', fmt: 'num' }, { col: 'CON_NO', label: 'Còn nợ', fmt: 'money', bar: true },
              { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct', status: function (r) { var p = r.TY_LE_HOAN_THANH_PCT; return [p >= 99 ? 'good' : p >= 90 ? 'warn' : 'crit', pctTxt(p || 0)]; } }
            ], def: 'Học kỳ đang chọn. Khoa = khoa quản lý chương trình đào tạo của sinh viên.' + HUY },
          { khoi: 'TAICHINH.TOP_SV_NO', viz: 'table', title: 'Sinh viên nợ đến hạn nhiều nhất', span: 12, rank: true, limit: 10,
            columns: [
              { col: 'MA_SV', label: 'Mã SV', fmt: 'text' }, { col: 'HO_TEN', label: 'Họ tên', fmt: 'text' }, { col: 'LOP', label: 'Lớp', fmt: 'text' },
              { col: 'KHOA', label: 'Khoa', fmt: 'text' },
              { col: 'TRANG_THAI_HOC', label: 'Tình trạng', status: function (r) { var t = r.TRANG_THAI_HOC || ''; return [/đang học/i.test(t) ? 'info' : 'warn', t || '–']; } },
              { col: 'NO_DEN_HAN', label: 'Nợ đến hạn', fmt: 'moneyFull', bar: true }, { col: 'SO_KY_CON_NO', label: 'Số kỳ nợ', fmt: 'num' },
              { col: 'LAN_NOP_GAN_NHAT', label: 'Lần nộp gần nhất', fmt: 'text' }
            ], def: 'Nợ đã đến hạn lũy kế (mọi học kỳ + khoản theo tháng). Sinh viên thôi học / buộc thôi học là nợ cần thu hồi riêng.' }
        ]
      }
    ]
  });
})();
