/* Dashboard Quản trị hệ thống (vai trò ApisCMS, ApisSMS, ApisTinTuc, Apisphanquyen, PQDL). Dữ liệu: AICREATE_DB_HETHONG (chỉ đọc). 2026-12-11 */
(function () {
  var NGUON_DN = 'Nhật ký đăng nhập CHUNG_LUUCACHOATDONGVAOHETHONG (cùng nguồn màn Quản trị → Lịch sử truy cập)';
  var NGUON_SD = 'Đăng nhập web, lịch sử đăng ký học (DANGKY_TRUCTIEP_LICHSU1), đơn thanh toán trực tuyến (THANHTOAN_DONHANG), lượt mở thông báo (TINTUC_BANGTIN_LUOTXEM), điểm danh (QLSV_NGUOIHOC_CHUYENCAN_LICHSU), nhập điểm (NHAN_DIEM_NGUOIHOC_LICHSU), xác nhận điểm (DIEM_XACNHAN); SV đang học theo quân số chính thức (cùng số trang Người học)';
  var NGUON_TT = 'Đơn thanh toán trực tuyến đã gạch nợ (THANHTOAN_DONHANG.TINHTRANGGACHNO = 1); ngân hàng theo nhật ký gạch nợ THANHTOAN_LICHSU_GACHNO';
  var NGUON_GV = 'Lịch giảng theo thời khóa biểu (TKB_THOIGIANHOC × TKB_LICHHOC × TKB_LICHHOCGIAOVIEN) + điểm danh, nhập điểm, xác nhận điểm, đăng nhập web';
  var DEF_SVDH = 'Sinh viên đang học theo quân số chính thức (lớp và chương trình chính đang hiệu lực, trạng thái "Đang học"; khoa = khoa quản lý chương trình đào tạo) — cùng số với trang Người học.';
  var DEF_CBHD = 'đăng nhập web có ghi nhật ký, điểm danh trực tuyến thành công, nhập / sửa / xóa điểm thành phần, xác nhận hoàn thành hoặc mở khóa nhập điểm / điểm danh, đăng ký học hộ sinh viên, hoặc mở xem thông báo';
  function laTong(r) { return Number(r.LA_TONG) === 1; }
  function n0(v) { return v === null || v === undefined || v === '' ? '–' : Math.round(Number(v)).toLocaleString('vi-VN'); }
  function pctTxt(v) { return (Math.round(Number(v || 0) * 10) / 10).toString().replace('.', ',') + '%'; }
  function cut(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function F() { return (window.AIDB && window.AIDB.fmt) || { num: n0, money: n0, pct: pctTxt }; }
  function maxBy(rows, col) { return rows.reduce(function (a, x) { return (Number(x[col]) || 0) > (Number(a[col]) || 0) ? x : a; }, rows[0]); }
  function minBy(rows, col) { return rows.reduce(function (a, x) { return (Number(x[col]) || 0) < (Number(a[col]) || 0) ? x : a; }, rows[0]); }

  AIDB.register({
    key: 'HETHONG',
    viec: [
      { khoi: 'HETHONG.CANHBAO_DANGNHAP_SAI', dem: true, label: 'tài khoản đăng nhập sai nhiều lần', muc: 'vang', den: 'HETHONG.CANHBAO_DANGNHAP_SAI',
        sub: 'Có thể bị dò mật khẩu · kiểm tra và khóa nếu cần', link: '/modules/vaitro/html/vaitronguoidung.html' },
      { khoi: 'HETHONG.KPI_SUDUNG', col: 'SV_CHUA_SU_DUNG', label: 'sinh viên đang học chưa dùng hệ thống', muc: 'vang', den: 'HETHONG.SV_THEOKHOA',
        sub: function (r) { return 'Trong ' + r.SO_NGAY + ' ngày (' + r.TU_NGAY + ' – ' + r.DEN_NGAY + ')'; } }
    ],
    title: 'Tổng quan Quản trị hệ thống',
    subtitle: 'Mức độ sử dụng phần mềm, đăng nhập, giao dịch trực tuyến và phân quyền người dùng',
    filters: [
      { code: 'KHOANGNGAY', label: 'Khoảng thời gian', options: [['7', '7 ngày qua'], ['30', '30 ngày qua'], ['90', '90 ngày qua']], default: '30' },
      'DONVI'
    ],
    filterNote: 'Khoa = khoa quản lý chương trình đào tạo của sinh viên (quân số chính thức) / đơn vị công tác của cán bộ; "Giao dịch số theo phân hệ" luôn tính toàn trường',
    footer: 'Mảng này đo theo khoảng ngày (không theo học kỳ); "kỳ trước" = cùng số ngày liền trước. Nhật ký đăng nhập có từ 27/01/2026, vận hành thật từ 03/2026, và chỉ ghi đăng nhập qua trang web /qtdh và cổng sinh viên cũ — cổng sinh viên mới, ứng dụng di động, API không ghi nhật ký. Hệ thống chưa ghi vết từng chức năng được mở, nên mức độ sử dụng tính từ các giao dịch nghiệp vụ có ghi vết.',
    sections: [
      {
        title: 'Mức độ sử dụng hệ thống', note: 'trong khoảng thời gian đang chọn (mặc định 30 ngày gần nhất)',
        blocks: [{
          khoi: 'HETHONG.KPI_SUDUNG', viz: 'kpis', nguon: NGUON_SD,
          items: [
            { col: 'TYLE_SV_SU_DUNG', label: 'SV đang học có sử dụng hệ thống', icon: 'users', fmt: 'pct', meter: 'TYLE_SV_SU_DUNG', hero: true,
              sub: function (r, f) { return f.num(r.SV_CO_SU_DUNG) + ' / ' + f.num(r.SV_DANG_HOC) + ' sinh viên đang học'; },
              def: DEF_SVDH + ' Có sử dụng = có ít nhất một hoạt động có ghi vết trong kỳ: đăng nhập web, tự đăng ký / hủy / đổi lớp học phần, thanh toán học phí trực tuyến thành công, hoặc mở xem thông báo của trường. Xem lịch, xem điểm trên cổng sinh viên mới / ứng dụng di động chưa ghi vết nên không được tính.' },
            { col: 'SV_TU_DANG_KY_HOC', label: 'SV tự thao tác đăng ký học', icon: 'book', fmt: 'num',
              sub: function (r, f) { return f.pct(r.TYLE_SV_TU_DANG_KY) + ' sinh viên đang học'; },
              def: 'Số sinh viên đang học (quân số chính thức) tự đăng ký / hủy / đổi lớp học phần trực tuyến trong kỳ (người thực hiện là chính sinh viên; kể cả lượt bị hệ thống từ chối). Không tính lượt cán bộ đăng ký hộ.' },
            { col: 'CB_HOAT_DONG', label: 'Cán bộ có hoạt động', icon: 'user', fmt: 'num',
              sub: function (r, f) { return 'trên ' + f.num(r.CB_CO_TAI_KHOAN) + ' hồ sơ CB có tài khoản · ' + f.pct(r.TYLE_CB_HOAT_DONG); },
              def: 'Cán bộ có hồ sơ và tài khoản đang mở, có ít nhất một trong: ' + DEF_CBHD + ' trong kỳ. Mẫu số là mọi hồ sơ cán bộ có tài khoản — gồm cả cán bộ hành chính, giảng viên không có lớp trong kỳ và nhiều hồ sơ chưa từng có hoạt động nào trên hệ thống (xem cột "Chưa từng có hoạt động" ở bảng theo đơn vị), vì trường chưa cập nhật tình trạng làm việc cho phần lớn hồ sơ. Mức sử dụng của giảng viên đang đứng lớp xem ô bên cạnh.' },
            { khoi: 'HETHONG.GV_DUNGLOP', col: 'TYLE_SU_DUNG', label: 'GV đứng lớp làm việc trên hệ thống', icon: 'cap', fmt: 'pct', meter: 'TYLE_SU_DUNG',
              sub: function (r, f) { return f.num(r.GV_CO_HOAT_DONG) + ' / ' + f.num(r.GV_CO_BUOI_DAY) + ' GV có buổi dạy · điểm danh trực tuyến ' + f.pct(r.TYLE_DIEM_DANH); },
              def: 'Mẫu số: giảng viên (có hồ sơ cán bộ) có ít nhất một buổi dạy theo thời khóa biểu trong kỳ, tính đến hôm nay (bỏ lớp đã xóa / lớp hủy). Tử số: giảng viên đó có điểm danh trực tuyến thành công, nhập / sửa / xóa điểm, xác nhận hoàn thành hoặc mở khóa nhập điểm / điểm danh, hoặc đăng nhập web trong kỳ. Khi lọc khoa: giảng viên thuộc khoa theo hồ sơ.' },
            { col: 'TIEN_THANH_TOAN', label: 'Thanh toán học phí trực tuyến', icon: 'wallet', fmt: 'money', prev: 'TIEN_THANH_TOAN_KY_TRUOC', prevLabel: 'so với cùng số ngày liền trước',
              sub: function (r, f) { return f.num(r.GD_THANH_TOAN) + ' giao dịch (kỳ trước ' + f.num(r.GD_THANH_TOAN_KY_TRUOC) + ') · ' + f.num(r.SV_NOP_ONLINE) + ' người nộp'; },
              def: 'Tổng tiền các đơn thanh toán trực tuyến (QR / chuyển khoản qua cổng ngân hàng) đã gạch nợ thành công trong kỳ. Đơn ghi người nộp bằng mã định danh, mã sinh viên hoặc CCCD tân sinh viên đều được quy về cùng một người. Khi lọc khoa: người nộp có quá trình học hiện hành thuộc chương trình đào tạo của khoa.' },
            { col: 'SV_CHUA_SU_DUNG', label: 'SV đang học chưa có hoạt động', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: 'không có hoạt động nào có ghi vết trong kỳ',
              def: 'Sinh viên đang học (quân số chính thức) không đăng nhập web, không tự đăng ký học, không thanh toán trực tuyến và không mở xem thông báo trong kỳ. Có thể vẫn dùng cổng sinh viên mới / ứng dụng di động (chưa ghi vết).' }
          ]
        }]
      },
      {
        title: 'Đăng nhập qua trang web', note: 'trang /qtdh và cổng sinh viên cũ (mật khẩu hoặc Google); cổng SV mới, ứng dụng, API không ghi nhật ký',
        blocks: [
          { khoi: 'HETHONG.KPI_DANGNHAP', viz: 'kpis', nguon: NGUON_DN, hero: false,
            items: [
              { col: 'NGUOI_DUNG_DANG_NHAP', label: 'Người dùng đăng nhập', icon: 'login', fmt: 'num', prev: 'NGUOI_DUNG_KY_TRUOC', prevLabel: 'so với cùng số ngày liền trước',
                def: 'Số tài khoản khác nhau có ít nhất một lần đăng nhập web thành công trong kỳ.' },
              { col: 'LUOT_DANG_NHAP', label: 'Lượt đăng nhập thành công', icon: 'check', fmt: 'num', prev: 'LUOT_DANG_NHAP_KY_TRUOC', prevLabel: 'so với cùng số ngày liền trước',
                sub: function (r, f) { return 'TB ' + f.num(r.TB_LUOT_MOI_NGAY) + ' lượt/ngày'; },
                def: 'Số lần đăng nhập web thành công (LOGINSUCESS) trong kỳ.' },
              { col: 'NGUOI_DUNG_7_NGAY', label: 'Người dùng 7 ngày gần nhất', icon: 'cal', fmt: 'num',
                sub: function (r) { return '7 ngày đến ' + (r.NGAY_CUOI || ''); },
                def: 'Số tài khoản khác nhau đăng nhập web thành công trong 7 ngày cuối của kỳ.' },
              { col: 'NGUOI_DUNG_NGAY_CUOI', label: 'Người dùng hôm nay', icon: 'clock', fmt: 'num',
                sub: function (r, f) { return f.num(r.LUOT_NGAY_CUOI) + ' lượt · ngày ' + (r.NGAY_CUOI || ''); },
                def: 'Số tài khoản đăng nhập web thành công trong ngày cuối của kỳ (mặc định là hôm nay, tính đến thời điểm xem).' },
              { col: 'TYLE_THAT_BAI', label: 'Tỷ lệ đăng nhập thất bại', icon: 'alert', fmt: 'pct', tone: ['#fff4e0', '#9a5b00'], prev: 'TYLE_THAT_BAI_KY_TRUOC', better: 'down', prevLabel: 'so với cùng số ngày liền trước',
                sub: function (r, f) { return f.num(r.LUOT_THAT_BAI) + ' lượt sai'; },
                def: 'Lượt đăng nhập thất bại (sai mật khẩu, tài khoản không đúng / không hợp lệ) ÷ tổng lượt thử đăng nhập trong kỳ. Khi lọc khoa: chỉ tính lượt sai gõ đúng tên tài khoản (hoặc email @eaut.edu.vn) của người thuộc khoa.' }
            ] },
          { khoi: 'HETHONG.DANGNHAP_THEONGAY', viz: 'bar', title: 'Lượt đăng nhập web theo ngày', span: 12, height: 260, x: 'NGAY_DAY_DU',
            y: [{ col: 'LUOT_THANH_CONG', label: 'Thành công' }, { col: 'LUOT_THAT_BAI', label: 'Thất bại', color: '#dc3c3d' }],
            tipCols: [{ col: 'THU', label: 'Thứ', fmt: 'text' }, { col: 'NGUOI_DUNG', label: 'Người dùng' }],
            nguon: NGUON_DN, def: 'Số lượt đăng nhập web thành công / thất bại theo ngày trong khoảng thời gian đang chọn (tối đa 92 ngày gần nhất).',
            insight: function (r, f) {
              if (!r.length) return '';
              var m = maxBy(r, 'LUOT_THANH_CONG'), b = maxBy(r, 'LUOT_THAT_BAI');
              var s = 'Cao điểm: ' + m.NGAY_DAY_DU + ' (' + m.THU + ') — ' + f.num(m.LUOT_THANH_CONG) + ' lượt, ' + f.num(m.NGUOI_DUNG) + ' người dùng.';
              if (Number(b.LUOT_THAT_BAI) > 0) s += ' Nhiều lượt sai nhất: ' + b.NGAY_DAY_DU + ' — ' + f.num(b.LUOT_THAT_BAI) + ' lượt.';
              return s;
            } },
          { khoi: 'HETHONG.DANGNHAP_THEOTHANG', viz: 'bar', title: 'Người dùng đăng nhập web theo tháng', span: 6, x: 'THANG',
            y: [{ col: 'NGUOI_DUNG_TRONG_THANG', label: 'Người dùng trong tháng' }],
            subtitle: '12 tháng gần nhất (từ 03/2026 khi nhật ký vận hành thật) · không theo bộ lọc thời gian',
            tipCols: [{ col: 'LUOT_THANH_CONG', label: 'Lượt thành công' }, { col: 'LUOT_THAT_BAI', label: 'Lượt thất bại' }, { col: 'TYLE_THAT_BAI', label: 'Tỷ lệ thất bại', fmt: 'pct' }],
            nguon: NGUON_DN, def: 'Số tài khoản khác nhau đăng nhập web thành công trong từng tháng. Tháng hiện tại tính đến hôm nay. Tháng 03–04/2026 có tỷ lệ sai rất cao do giai đoạn chuyển mật khẩu.',
            insight: function (r, f) {
              if (r.length < 2) return '';
              var a = r[0], full = r.slice(0, r.length - 1), m = maxBy(full, 'NGUOI_DUNG_TRONG_THANG'), l = full[full.length - 1];
              return 'Người dùng/tháng tăng từ ' + f.num(a.NGUOI_DUNG_TRONG_THANG) + ' (' + a.THANG + ') lên cao nhất ' + f.num(m.NGUOI_DUNG_TRONG_THANG) + ' (' + m.THANG + '); tỷ lệ đăng nhập sai giảm từ ' + f.pct(a.TYLE_THAT_BAI) + ' xuống ' + f.pct(l.TYLE_THAT_BAI) + ' (' + l.THANG + ').';
            } },
          { khoi: 'HETHONG.DANGNHAP_THEOGIO', viz: 'bar', title: 'Khung giờ đăng nhập web', span: 6, x: 'KHUNG_GIO',
            y: [{ col: 'TB_MOI_NGAY', label: 'Lượt trung bình mỗi ngày', fmt: 'dec1' }],
            tipCols: [{ col: 'LUOT_DANG_NHAP', label: 'Tổng lượt trong kỳ' }, { col: 'NGUOI_DUNG', label: 'Người dùng' }],
            nguon: NGUON_DN, def: 'Lượt đăng nhập web thành công theo giờ trong ngày, chia trung bình cho số ngày của kỳ — dùng để chọn giờ bảo trì / nâng cấp hệ thống.',
            insight: function (r, f) {
              if (!r.length) return '';
              var m = maxBy(r, 'LUOT_DANG_NHAP'), tot = 0, dem = 0;
              r.forEach(function (x) { var g = parseInt(x.KHUNG_GIO, 10), v = Number(x.LUOT_DANG_NHAP) || 0; tot += v; if (g >= 1 && g <= 5) dem += v; });
              return 'Cao điểm ' + m.KHUNG_GIO + ': TB ' + f.num(m.TB_MOI_NGAY) + ' lượt/ngày. Khung 01h–05h thấp nhất (' + pctTxt(tot ? dem / tot * 100 : 0) + ' tổng lượt).';
            } }
        ]
      },
      {
        title: 'Mức độ sử dụng theo đối tượng',
        blocks: [
          { khoi: 'HETHONG.KPI_SUDUNG', viz: 'progress', title: 'Sinh viên đang học theo hình thức sử dụng', span: 6, label: 'HINH_THUC', value: 'TY_LE', neutral: true,
            transform: function (rows) {
              var r = rows[0]; if (!r) return [];
              var m = Number(r.SV_DANG_HOC) || 0;
              function it(t, v) { return { HINH_THUC: t, SO_SV: v, MAU_SO: m, TY_LE: m ? Math.round(1000 * (Number(v) || 0) / m) / 10 : 0 }; }
              return [
                it('Có ít nhất một hoạt động', r.SV_CO_SU_DUNG),
                it('Tự đăng ký / hủy / đổi lớp học phần', r.SV_TU_DANG_KY_HOC),
                it('Đăng nhập qua trang web', r.SV_DANG_NHAP_WEB),
                it('Thanh toán học phí trực tuyến', r.SV_THANH_TOAN_ONLINE),
                it('Mở xem thông báo của trường', r.SV_XEM_THONG_BAO),
                it('Đã cài ứng dụng di động (mọi thời điểm)', r.SV_CO_APP)
              ];
            },
            sub: function (r) { return n0(r.SO_SV) + ' SV'; },
            subtitleFn: function (r) { return r[0] ? 'Tỷ lệ trên ' + n0(r[0].MAU_SO) + ' sinh viên đang học' : ''; },
            tipCols: [{ col: 'SO_SV', label: 'Số sinh viên' }, { col: 'MAU_SO', label: 'SV đang học' }],
            nguon: NGUON_SD, def: 'Mỗi dòng là tỷ lệ sinh viên đang học (quân số chính thức) có hình thức sử dụng đó trong kỳ (một SV có thể thuộc nhiều dòng). Thanh toán: đơn ghi mã định danh, mã SV hoặc CCCD tân SV đều quy về người. Ứng dụng di động = tài khoản đã đăng ký nhận thông báo trên app (USER_FCM), không có ngày nên tính mọi thời điểm.' },
          { khoi: 'HETHONG.TAIKHOAN_THEOLOAI', viz: 'seg', title: 'Cơ cấu tài khoản người dùng', span: 6, label: 'LOAI_TAI_KHOAN', value: 'TONG_TK', valueLabel: 'Số tài khoản',
            subtitleFn: function (r) { var t = 0; r.forEach(function (x) { t += Number(x.TONG_TK) || 0; }); return 'Tổng ' + n0(t) + ' tài khoản đăng nhập'; },
            nguon: 'Tài khoản tbl_stu_user, phân loại theo hồ sơ cán bộ / quân số sinh viên', def: 'Cán bộ = có hồ sơ cán bộ; SV đang học = quân số chính thức (cùng số trang Người học); SV khác = đã tốt nghiệp, thôi học, nghỉ tạm thời, chuyển trường hoặc chưa xếp lớp; Phụ huynh = tài khoản gia đình dạng <mã SV>G; còn lại là tài khoản hệ thống (ngân hàng, khách).' },
          { khoi: 'HETHONG.TAIKHOAN_THEOLOAI', viz: 'table', title: 'Tài khoản và mức độ hoạt động theo đối tượng', span: 12,
            columns: [
              { col: 'LOAI_TAI_KHOAN', label: 'Đối tượng', fmt: 'text' },
              { col: 'TONG_TK', label: 'Tài khoản', fmt: 'num', bar: true },
              { col: 'TK_DANG_MO', label: 'Đang mở', fmt: 'num' },
              { col: 'TK_HOAT_DONG', label: 'Có hoạt động trong kỳ', fmt: 'num' },
              { col: 'TYLE_HOAT_DONG', label: 'Tỷ lệ hoạt động', fmt: 'pct' },
              { col: 'TK_CO_APP', label: 'Có cài app', fmt: 'num' },
              { col: 'TYLE_CO_APP', label: 'Tỷ lệ cài app', fmt: 'pct' }
            ],
            nguon: NGUON_SD, def: 'Có hoạt động = có ít nhất một trong: đăng nhập web, đăng ký học (tự làm hoặc đăng ký hộ), thanh toán trực tuyến, mở xem thông báo, điểm danh trực tuyến thành công, nhập / sửa / xóa điểm, xác nhận hoàn thành hoặc mở khóa nhập điểm / điểm danh trong kỳ — cùng định nghĩa với các ô "SV có sử dụng" và "Cán bộ có hoạt động" ở đầu trang. Có cài app = tài khoản có mã nhận thông báo trên ứng dụng di động (mọi thời điểm). Khi lọc khoa: SV đang học theo khoa quân số, SV khác theo khoa của chương trình đào tạo hiện hành, cán bộ theo đơn vị công tác.' }
        ]
      },
      {
        title: 'Theo khoa / đơn vị',
        blocks: [
          { khoi: 'HETHONG.SV_THEOKHOA', viz: 'hbar', title: 'Tỷ lệ sinh viên đang học có sử dụng hệ thống theo khoa', span: 6, label: 'TEN_KHOA',
            y: [{ col: 'TYLE_SU_DUNG', label: 'Tỷ lệ sử dụng', fmt: 'pct' }], fmt: 'pct', max: 100, limit: 18,
            transform: function (r) { return r.slice().sort(function (a, b) { return (b.TYLE_SU_DUNG || 0) - (a.TYLE_SU_DUNG || 0); }); },
            statusOf: function (r) { var p = Number(r.TYLE_SU_DUNG) || 0; return p >= 90 ? 'good' : p >= 80 ? 'warn' : 'crit'; },
            tipCols: [{ col: 'SV_DANG_HOC', label: 'SV đang học' }, { col: 'SV_CO_SU_DUNG', label: 'Có sử dụng' }, { col: 'SV_CHUA_SU_DUNG', label: 'Chưa có hoạt động' },
              { col: 'SV_DANG_KY_HOC', label: 'Tự đăng ký học' }, { col: 'SV_DANG_NHAP_WEB', label: 'Đăng nhập web' }, { col: 'SV_THANH_TOAN_ONLINE', label: 'Thanh toán online' },
              { col: 'SV_XEM_THONG_BAO', label: 'Mở xem thông báo' }],
            nguon: NGUON_SD, def: DEF_SVDH + ' Có sử dụng = đăng nhập web / tự đăng ký học / thanh toán trực tuyến / mở xem thông báo trong kỳ. Xanh ≥ 90%, vàng 80–90%, đỏ < 80%.',
            insight: function (r, f) {
              var big = r.filter(function (x) { return Number(x.SV_DANG_HOC) >= 100; });
              if (big.length < 2) return '';
              var lo = minBy(big, 'TYLE_SU_DUNG'), hi = maxBy(big, 'TYLE_SU_DUNG');
              return 'Trong các khoa từ 100 SV: cao nhất ' + hi.TEN_KHOA + ' ' + f.pct(hi.TYLE_SU_DUNG) + ', thấp nhất ' + lo.TEN_KHOA + ' ' + f.pct(lo.TYLE_SU_DUNG) + ' (' + f.num(lo.SV_CHUA_SU_DUNG) + ' SV chưa có hoạt động).';
            } },
          { khoi: 'HETHONG.GV_DUNGLOP', viz: 'hbar', title: 'Giảng viên đứng lớp điểm danh trực tuyến theo đơn vị', span: 6, label: 'TEN_DON_VI',
            y: [{ col: 'TYLE_DIEM_DANH', label: 'Tỷ lệ GV điểm danh trực tuyến', fmt: 'pct' }], fmt: 'pct', max: 100, limit: 18,
            transform: function (r) { return r.filter(function (x) { return !laTong(x) && Number(x.GV_CO_BUOI_DAY) > 0; }); },
            subtitleFn: function (r) { var t = 0, d = 0; r.forEach(function (x) { t += Number(x.GV_CO_BUOI_DAY) || 0; d += Number(x.GV_DIEM_DANH) || 0; }); return t ? n0(d) + ' / ' + n0(t) + ' giảng viên có buổi dạy theo TKB trong kỳ' : ''; },
            statusOf: function (r) { var p = Number(r.TYLE_DIEM_DANH) || 0; return p >= 95 ? 'good' : p >= 80 ? 'warn' : 'crit'; },
            tipCols: [{ col: 'GV_CO_BUOI_DAY', label: 'GV có buổi dạy' }, { col: 'GV_DIEM_DANH', label: 'Điểm danh trực tuyến' }, { col: 'GV_NHAP_DIEM', label: 'Nhập điểm' },
              { col: 'GV_XAC_NHAN_DIEM', label: 'Xác nhận điểm' }, { col: 'GV_CO_HOAT_DONG', label: 'Có làm việc trên hệ thống' }, { col: 'TYLE_SU_DUNG', label: 'Tỷ lệ làm việc trên hệ thống', fmt: 'pct' }],
            nguon: NGUON_GV, empty: 'Đơn vị không có giảng viên có buổi dạy theo thời khóa biểu trong khoảng thời gian đang chọn.',
            def: 'Mẫu số: giảng viên có hồ sơ cán bộ, có ít nhất một buổi dạy theo thời khóa biểu trong kỳ (tính đến hôm nay; bỏ lớp đã xóa / lớp hủy), theo đơn vị công tác trong hồ sơ. Tỷ lệ = số giảng viên đó có điểm danh trực tuyến thành công trong kỳ ÷ mẫu số. Xanh ≥ 95%, vàng 80–95%, đỏ < 80%. Mẫu số chỉ gồm người thật sự đứng lớp nên phản ánh đúng mức dùng hệ thống của giảng viên hơn tỷ lệ trên toàn bộ hồ sơ cán bộ.',
            insight: function (r, f) {
              if (!r.length) return '';
              var t = 0, d = 0, h = 0; r.forEach(function (x) { t += Number(x.GV_CO_BUOI_DAY) || 0; d += Number(x.GV_DIEM_DANH) || 0; h += Number(x.GV_CO_HOAT_DONG) || 0; });
              var lo = r.filter(function (x) { return Number(x.GV_DIEM_DANH) < Number(x.GV_CO_BUOI_DAY); });
              var s = f.num(d) + '/' + f.num(t) + ' giảng viên đứng lớp điểm danh trực tuyến (' + pctTxt(t ? d / t * 100 : 0) + '); ' + f.num(h) + ' có làm việc trên hệ thống.';
              if (lo.length) s += ' Đơn vị còn giảng viên chưa điểm danh trực tuyến: ' + lo.slice(0, 4).map(function (x) { return x.TEN_DON_VI + ' (' + f.num(Number(x.GV_CO_BUOI_DAY) - Number(x.GV_DIEM_DANH)) + ')'; }).join(', ') + '.';
              return s;
            } },
          { khoi: 'HETHONG.CB_THEODONVI', viz: 'table', title: 'Cán bộ có hoạt động theo đơn vị', span: 12, limit: 15,
            columns: [
              { col: 'TEN_DON_VI', label: 'Đơn vị', fmt: 'text' },
              { col: 'CB_CO_TAI_KHOAN', label: 'Hồ sơ CB có TK', fmt: 'num' },
              { col: 'CB_HOAT_DONG', label: 'Có hoạt động', fmt: 'num', bar: true },
              { col: 'TYLE_HOAT_DONG', label: 'Tỷ lệ', fmt: 'pct' },
              { col: 'CB_DIEM_DANH', label: 'Điểm danh', fmt: 'num' },
              { col: 'CB_NHAP_DIEM', label: 'Nhập điểm', fmt: 'num' },
              { col: 'CB_XAC_NHAN_DIEM', label: 'Xác nhận điểm', fmt: 'num' },
              { col: 'CB_DANG_NHAP_WEB', label: 'Đăng nhập web', fmt: 'num' },
              { col: 'CB_CHUA_TUNG_HOAT_DONG', label: 'Chưa từng có hoạt động', fmt: 'num' }
            ],
            nguon: 'Hồ sơ cán bộ NHANSU_HOSOCANBO_V2 + nhật ký đăng nhập, điểm danh, nhập điểm, xác nhận điểm, đăng ký học hộ, lượt mở thông báo',
            def: 'Cán bộ có hồ sơ và tài khoản đang mở, theo đơn vị công tác trong hồ sơ. Có hoạt động = ' + DEF_CBHD + ' trong kỳ (cộng các đơn vị = ô "Cán bộ có hoạt động"). "Chưa từng có hoạt động" = hồ sơ chưa từng có bất kỳ dấu vết nào trên hệ thống (mọi thời điểm: đăng nhập web, điểm danh, nhập điểm, xác nhận điểm, đăng ký học hộ, mở thông báo) — các hồ sơ này nằm trong mẫu số nên kéo tỷ lệ của đơn vị xuống. Cán bộ phòng ban làm nghiệp vụ không ghi vết (ngoài danh sách trên) mà không đăng nhập lại qua trang web cũng không được tính.',
            insight: function (r, f) {
              var tk = 0, ct = 0, hd = 0; r.forEach(function (x) { tk += Number(x.CB_CO_TAI_KHOAN) || 0; ct += Number(x.CB_CHUA_TUNG_HOAT_DONG) || 0; hd += Number(x.CB_HOAT_DONG) || 0; });
              var s = tk ? f.num(ct) + '/' + f.num(tk) + ' hồ sơ cán bộ có tài khoản chưa từng có hoạt động nào trên hệ thống; trừ các hồ sơ này, tỷ lệ cán bộ có hoạt động trong kỳ là ' + pctTxt(tk > ct ? hd / (tk - ct) * 100 : 0) + '.' : '';
              var z = r.filter(function (x) { return Number(x.CB_HOAT_DONG) === 0 && Number(x.CB_CO_TAI_KHOAN) >= 3; });
              if (z.length) {
                z.sort(function (a, b) { return (b.CB_CO_TAI_KHOAN || 0) - (a.CB_CO_TAI_KHOAN || 0); });
                s += ' ' + z.length + ' đơn vị (từ 3 hồ sơ) không ghi nhận hoạt động trong kỳ: ' + z.slice(0, 3).map(function (x) { return x.TEN_DON_VI + ' (' + f.num(x.CB_CHUA_TUNG_HOAT_DONG) + '/' + f.num(x.CB_CO_TAI_KHOAN) + ' hồ sơ chưa từng có hoạt động)'; }).join(', ') + '.';
              }
              return s;
            } }
        ]
      },
      {
        title: 'Giao dịch số & thanh toán trực tuyến',
        blocks: [
          { khoi: 'HETHONG.GIAODICH_SO', viz: 'table', title: 'Giao dịch số theo phân hệ', span: 12,
            subtitle: 'Toàn trường · so với cùng số ngày liền trước',
            columns: [
              { col: 'HOAT_DONG', label: 'Hoạt động', fmt: 'text' },
              { col: 'PHAN_HE', label: 'Phân hệ', fmt: 'text' },
              { col: 'SO_LUOT', label: 'Số lượt trong kỳ', fmt: 'num', bar: true },
              { col: 'SO_NGUOI', label: 'Số người thực hiện', fmt: 'num' },
              { col: 'SO_LUOT_KY_TRUOC', label: 'Kỳ trước', fmt: 'num' },
              { col: 'TANG_GIAM_PCT', label: 'Thay đổi', fmt: 'pct', status: function (r) {
                var c = Number(r.SO_LUOT) || 0, p = Number(r.SO_LUOT_KY_TRUOC) || 0;
                if (!p) return ['info', c ? 'Mới phát sinh' : '–'];
                if (c / p >= 20) return ['good', 'Kỳ trước chỉ ' + n0(p) + ' lượt'];
                if (c / p >= 3) return ['good', '×' + (Math.round(c / p * 10) / 10).toLocaleString('vi-VN')];
                var pc = (c - p) / p * 100; return [pc >= 0 ? 'good' : 'info', (pc >= 0 ? '▲ ' : '▼ ') + pctTxt(Math.abs(pc))];
              } }
            ],
            nguon: 'Bảng lịch sử nghiệp vụ của từng phân hệ',
            def: 'Thay cho thống kê "chức năng dùng nhiều" (hệ thống chưa ghi vết mở chức năng): đếm các giao dịch nghiệp vụ trực tuyến có ghi vết. Đăng ký học = lượt sinh viên tự đăng ký / hủy / đổi lớp thành công. Điểm danh = lượt ghi chuyên cần thành công (bỏ lượt bị hệ thống báo lỗi), người thực hiện là giảng viên. Nhập điểm = lượt nhập / sửa / xóa điểm thành phần do người dùng thực hiện (mỗi sinh viên × thành phần điểm là 1 lượt; không tính các dòng vết tính điểm tự động mà bảng lịch sử ghi kèm). Xác nhận = lượt xác nhận hoàn thành nhập điểm / điểm danh / điểm thi (không tính công bố điểm — ngày 02/12/2026 có một đợt ghi công bố hàng loạt). Thanh toán = đơn gạch nợ thành công, số người quy đổi mã SV / CCCD về cùng một người. Thông báo = lượt mở xem chi tiết (cổng SV cũ và mới). Không đưa khảo sát vào vì phiếu khảo sát năm 2026 do một tài khoản cán bộ ghi theo lô, không phải sinh viên tự nộp (tiến độ khảo sát xem ở trang Công tác sinh viên). Biến động phụ thuộc lịch đào tạo (mở đăng ký, cuối kỳ…). Khối này luôn tính toàn trường.' },
          { khoi: 'HETHONG.THANHTOAN_THEONGAY', viz: 'bar', title: 'Tiền thanh toán trực tuyến theo ngày', span: 8, x: 'NGAY_DAY_DU',
            y: [{ col: 'TONG_TIEN', label: 'Số tiền', fmt: 'money' }], fmt: 'money',
            tipCols: [{ col: 'SO_GIAO_DICH', label: 'Số giao dịch' }, { col: 'SO_SINH_VIEN', label: 'Số người nộp' }, { col: 'TIEN_VCB', label: 'Vietcombank', fmt: 'money' }, { col: 'TIEN_BIDV', label: 'BIDV', fmt: 'money' }, { col: 'TIEN_VTB', label: 'VietinBank', fmt: 'money' }, { col: 'TIEN_KHAC', label: 'Kênh khác', fmt: 'money' }],
            nguon: NGUON_TT, def: 'Tổng tiền các đơn thanh toán trực tuyến gạch nợ thành công theo ngày thanh toán (tối đa 92 ngày gần nhất). Ngân hàng = tài khoản thực hiện gạch nợ trong nhật ký gạch nợ, không theo mã ngân hàng ghi trên đơn. Khi lọc khoa: người nộp (quy đổi mã định danh / mã SV / CCCD tân SV) có quá trình học hiện hành thuộc chương trình đào tạo của khoa.',
            empty: 'Không có giao dịch thanh toán trực tuyến trong phạm vi đang chọn.',
            insight: function (r, f) {
              if (!r.length) return '';
              var m = maxBy(r, 'TONG_TIEN'), t = 0, g = 0; r.forEach(function (x) { t += Number(x.TONG_TIEN) || 0; g += Number(x.SO_GIAO_DICH) || 0; });
              if (!t) return '';
              return 'Tổng ' + f.money(t) + ' / ' + f.num(g) + ' giao dịch; ngày cao nhất ' + m.NGAY_DAY_DU + ': ' + f.money(m.TONG_TIEN) + ' (' + f.num(m.SO_GIAO_DICH) + ' giao dịch).';
            } },
          { khoi: 'HETHONG.THANHTOAN_THEOKENH', viz: 'donut', title: 'Thanh toán trực tuyến theo kênh', span: 4, label: 'TEN_KENH', value: 'TONG_TIEN', fmt: 'money',
            valueLabel: 'Số tiền', centerLabel: 'Tổng tiền',
            tipCols: [{ col: 'SO_GIAO_DICH', label: 'Số giao dịch' }, { col: 'SO_SINH_VIEN', label: 'Số SV' }, { col: 'SO_GIAO_DICH_KY_TRUOC', label: 'Giao dịch kỳ trước' }, { col: 'TONG_TIEN_KY_TRUOC', label: 'Tiền kỳ trước', fmt: 'money' }],
            nguon: NGUON_TT, def: 'Kênh = ngân hàng thực hiện gạch nợ theo nhật ký gạch nợ (THANHTOAN_LICHSU_GACHNO), không theo mã ngân hàng ghi trên đơn: đơn ghi mã "VNPAY" giai đoạn 04–09/2026 thực chất do BIDV gạch nợ, từ 12/2026 là VietinBank. Vietcombank, BIDV: QR / chuyển khoản do cổng ngân hàng tự gạch nợ. "Kỳ trước" = cùng số ngày liền trước, theo cùng cách xác định kênh. Khi lọc khoa: người nộp (quy đổi mã định danh / mã SV / CCCD tân SV) có quá trình học hiện hành thuộc chương trình đào tạo của khoa. Tính theo đơn hàng đã gạch nợ và ngày thanh toán; có thể lệch với cột "qua cổng ngân hàng" của trang Tài chính (theo phiếu thu, ngày lập) khi phiếu được kế toán lập / tách khác ngày hoặc không hạch toán.',
            empty: 'Không có giao dịch thanh toán trực tuyến trong phạm vi đang chọn.',
            insight: function (r, f) {
              if (!r.length) return '';
              var t = 0; r.forEach(function (x) { t += Number(x.TONG_TIEN) || 0; });
              var m = maxBy(r, 'TONG_TIEN'); if (!t) return '';
              return m.TEN_KENH + ' chiếm ' + pctTxt(Number(m.TONG_TIEN) / t * 100) + ' số tiền (' + f.num(m.SO_GIAO_DICH) + ' giao dịch).';
            } }
        ]
      },
      {
        title: 'Thông báo của trường',
        blocks: [
          { khoi: 'HETHONG.THONGBAO_LUOTXEM', viz: 'table', title: 'Thông báo mới nhất và lượt mở xem chi tiết', span: 12, limit: 10,
            columns: [
              { col: 'TIEU_DE', label: 'Tiêu đề', fmt: 'text' },
              { col: 'NGAY_DANG', label: 'Ngày đăng', fmt: 'text' },
              { col: 'DON_VI_DANG', label: 'Đơn vị đăng', fmt: 'text' },
              { col: 'LUOT_XEM', label: 'Lượt mở xem', fmt: 'num', bar: true },
              { col: 'NGUOI_XEM', label: 'Người mở xem', fmt: 'num' },
              { col: 'LUOT_XEM_TRONG_KY', label: 'Mở xem trong kỳ', fmt: 'num' },
              { col: 'MUC_DO', label: 'Mức độ', status: function (r) { return r.MUC_DO ? ['warn', r.MUC_DO] : ['info', 'Thường']; } }
            ],
            nguon: 'TINTUC_BANGTIN / TINTUC_BANGTIN_LUOTXEM',
            def: '15 thông báo còn hiệu lực đăng gần nhất. Lượt / người mở xem = số lần / số người bấm mở xem chi tiết thông báo trên cổng sinh viên cũ và cổng sinh viên mới (hệ thống chỉ ghi khi mở chi tiết, không ghi khi thông báo hiện trong danh sách hay gửi qua ứng dụng) — không phải số người đã nhận được thông báo. Tính từ khi đăng; "Mở xem trong kỳ" theo khoảng thời gian đang chọn. Khi lọc khoa: chỉ đếm lượt mở của sinh viên / cán bộ thuộc khoa.',
            insight: function (r, f) {
              if (!r.length) return '';
              var m = maxBy(r, 'LUOT_XEM_TRONG_KY'); if (!Number(m.LUOT_XEM_TRONG_KY)) return '';
              return 'Được mở xem nhiều nhất trong kỳ: "' + cut(m.TIEU_DE, 90) + '" — ' + f.num(m.LUOT_XEM_TRONG_KY) + ' lượt.';
            } }
        ]
      },
      {
        title: 'Phân quyền người dùng', note: 'hiện trạng phân quyền theo vai trò, không phụ thuộc khoảng thời gian',
        blocks: [
          { khoi: 'HETHONG.PHANQUYEN_TONGQUAN', viz: 'kpis', hero: false, nguon: 'CORE_PERSON_ROLE → CHUNG_VAITRO → CORE_ROLE_PERMISSION / CHUNG_CHUCNANG',
            items: [
              { col: 'CB_CO_VAI_TRO_NGHIEP_VU', label: 'Cán bộ được gán vai trò nghiệp vụ', icon: 'users', fmt: 'num',
                sub: function (r, f) { return 'trên ' + f.num(r.CB_CO_TAI_KHOAN) + ' CB có tài khoản · ' + f.pct(r.TYLE_CB_CO_VAI_TRO); },
                def: 'Cán bộ (hồ sơ + tài khoản đang mở) đang được gán ít nhất một vai trò nghiệp vụ còn hiệu lực. Vai trò nghiệp vụ = mọi vai trò đang hoạt động trừ vai trò cổng (Cổng cán bộ, Cổng sinh viên) mà mọi tài khoản đều có.' },
              { col: 'SO_VAI_TRO_DANG_GAN', label: 'Vai trò nghiệp vụ đang dùng', icon: 'grid', fmt: 'num',
                sub: function (r, f) { return 'trên ' + f.num(r.SO_VAI_TRO_NGHIEP_VU) + ' vai trò · ' + f.num(r.SO_VAI_TRO_CHUA_GAN) + ' vai trò chưa gán ai'; },
                def: 'Số vai trò nghiệp vụ đang được gán cho ít nhất một người (khi lọc khoa: người thuộc khoa). "Chưa gán ai" tính toàn trường.' },
              { col: 'LUOT_GAN_VAI_TRO', label: 'Lượt gán vai trò', icon: 'check', fmt: 'num',
                sub: function (r, f) { var n = Number(r.NGUOI_CO_VAI_TRO_NGHIEP_VU) || 0; return n ? 'TB ' + (Math.round(Number(r.LUOT_GAN_VAI_TRO) / n * 10) / 10).toString().replace('.', ',') + ' vai trò / người' : ''; },
                def: 'Tổng số cặp người – vai trò nghiệp vụ đang hiệu lực (người có tài khoản đang mở).' },
              { col: 'SO_CHUC_NANG_DUOC_GAN', label: 'Chức năng đã phân quyền', icon: 'file', fmt: 'num',
                sub: function (r, f) { return 'trên ' + f.num(r.SO_CHUC_NANG_HIEU_LUC) + ' chức năng đang hiệu lực'; },
                def: 'Số chức năng (menu) đang hiệu lực được gán vào ít nhất một vai trò nghiệp vụ — toàn trường.' }
            ] },
          { khoi: 'HETHONG.PHANQUYEN_VAITRO', viz: 'hbar', title: 'Vai trò nghiệp vụ theo số người được gán', span: 12, label: 'TEN_VAI_TRO',
            y: [{ col: 'SO_NGUOI_DUNG', label: 'Số người được gán' }], limit: 15,
            tipCols: [{ col: 'MA_VAI_TRO', label: 'Mã vai trò', fmt: 'text' }, { col: 'SO_CHUC_NANG', label: 'Số chức năng của vai trò' }],
            nguon: 'CORE_PERSON_ROLE → CHUNG_VAITRO', empty: 'Chưa có cán bộ thuộc đơn vị được gán vai trò nghiệp vụ.',
            def: '20 vai trò nghiệp vụ có nhiều người được gán nhất (không gồm vai trò cổng); chỉ đếm người có tài khoản đang mở. Khi lọc khoa: chỉ đếm cán bộ thuộc khoa.' }
        ]
      },
      {
        title: 'Cần xử lý',
        blocks: [
          { khoi: 'HETHONG.CANHBAO_DANGNHAP_SAI', viz: 'table', title: 'Tài khoản đăng nhập sai nhiều lần', span: 12, rank: true, limit: 10,
            columns: [
              { col: 'TAI_KHOAN', label: 'Tài khoản', fmt: 'text' },
              { col: 'HO_TEN', label: 'Họ tên', fmt: 'text' },
              { col: 'LOAI_TAI_KHOAN', label: 'Loại', fmt: 'text' },
              { col: 'DON_VI', label: 'Khoa / đơn vị', fmt: 'text' },
              { col: 'SO_LAN_SAI', label: 'Số lần sai', fmt: 'num', bar: true },
              { col: 'SO_IP', label: 'Số địa chỉ IP', fmt: 'num' },
              { col: 'LAN_SAI_CUOI', label: 'Lần sai cuối', fmt: 'text' },
              { col: 'LAN_DANG_NHAP_TC_CUOI', label: 'Đăng nhập web được gần nhất', fmt: 'text' },
              { col: 'TINH_TRANG', label: 'Tình trạng', status: function (r) { return [/chưa/i.test(r.TINH_TRANG || '') ? 'crit' : 'good', r.TINH_TRANG || '–']; } }
            ],
            nguon: NGUON_DN, empty: 'Không có tài khoản nào sai mật khẩu từ 5 lần trở lên trong phạm vi đang chọn.',
            def: 'Tài khoản có thật gõ sai mật khẩu từ 5 lần trở lên trong kỳ (gộp cả gõ mã và email @eaut.edu.vn), xếp theo số lần sai; tối đa 20 tài khoản. Không liệt kê chuỗi gõ vào mà không khớp tài khoản nào (có thể là mật khẩu gõ nhầm ô). "Chưa vào lại được" = chưa có lần đăng nhập web thành công sau lần sai cuối — sinh viên vẫn có thể đã vào bằng Google / cổng mới, nên kiểm tra trước khi cấp lại mật khẩu. Nhiều địa chỉ IP có thể là dấu hiệu dò mật khẩu.',
            insight: function (r) {
              if (!r.length) return '';
              var c = r.filter(function (x) { return /chưa/i.test(x.TINH_TRANG || ''); }).length;
              return c ? c + '/' + r.length + ' tài khoản trong danh sách chưa đăng nhập web lại được sau lần sai cuối.' : 'Tất cả tài khoản trong danh sách đã đăng nhập lại được.';
            } }
        ]
      }
    ]
  });
})();
