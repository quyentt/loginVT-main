/* Dashboard Cổng cán bộ – "Tổng quan giảng dạy của tôi" (vai trò ApisCongCanBo).
   Cá nhân hoá: mọi khối lọc theo người đang đăng nhập (ParamNguoiThucHien_Id lấy từ phiên). Dữ liệu: AICREATE_DB_CANBO (chỉ đọc). 2026-12-11 */
(function () {
  var NGUON_LOP = 'Lớp học phần của bạn: TKB_LOPMONHOC đã công bố lịch + lịch dạy (TKB_LICHHOCGIAOVIEN) / phân công (TKB_PCTHOIGIANHOCGIAOVIEN, TKB_PCLOPHOCPHANGIAOVIEN) — cùng điều kiện màn "Danh sách người học theo lớp"';
  function n(v) { var x = Number(v); return isNaN(x) ? 0 : x; }
  function vi(v, d) { if (v === null || v === undefined || v === '') return '–'; var p = Math.pow(10, d === undefined ? 1 : d); return (Math.round(Number(v) * p) / p).toLocaleString('vi-VN'); }
  function pctTxt(v) { return v === null || v === undefined ? '–' : vi(v, 1) + '%'; }
  // [2026-12-12] phân phối chuẩn: hàm phân phối tích lũy (xấp xỉ erf, sai số < 1.5e-7)
  function phiChuan(z) {
    var t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
  }
  // Số lượt kỳ vọng mỗi điểm chữ nếu điểm hệ 10 phân phối chuẩn (TB, ĐLC của lớp); ranh giới giữa 2 điểm chữ = giữa điểm cao nhất của chữ dưới và thấp nhất của chữ trên
  function themKyVong(rows) {
    if (!rows.length) return rows;
    var tb = Number(rows[0].TK_TB), sd = Number(rows[0].TK_DOLECHCHUAN), N = n(rows[0].TK_N);
    var out = rows.map(function (r) { var o = {}; for (var k in r) o[k] = r[k]; return o; });
    if (!(sd > 0) || !(N > 2)) return out;
    var bins = out.filter(function (r) { return r.DIEM_CHU !== 'P' && r.DIEM_CHU !== 'NP' && r.DIEM_MIN_HE10 !== null && r.DIEM_MIN_HE10 !== undefined; })
      .sort(function (a, b) { return Number(b.DIEM_MIN_HE10) - Number(a.DIEM_MIN_HE10); });
    bins.forEach(function (r, i) {
      var tren = i === 0 ? Infinity : (Number(r.DIEM_MAX_HE10) + Number(bins[i - 1].DIEM_MIN_HE10)) / 2;
      var duoi = i === bins.length - 1 ? -Infinity : (Number(r.DIEM_MIN_HE10) + Number(bins[i + 1].DIEM_MAX_HE10)) / 2;
      var pt = (tren === Infinity ? 1 : phiChuan((tren - tb) / sd)) - (duoi === -Infinity ? 0 : phiChuan((duoi - tb) / sd));
      r.KY_VONG = Math.round(N * pt * 10) / 10;
      r.KHOANG_DIEM = (duoi === -Infinity ? '< ' + vi(Number(r.DIEM_MAX_HE10) + 0.05, 2) : tren === Infinity ? '≥ ' + vi(duoi, 2) : vi(duoi, 2) + ' – ' + vi(tren, 2));
    });
    return out;
  }
  function gio(v) { return vi(v, 2); }
  function phanSo(a, b) { return vi(n(a), 0) + '/' + vi(n(b), 0); }
  function xnStatus(xong, trangThai) {
    if (n(xong) === 1) return ['good', 'Đã xác nhận'];
    return [trangThai === 'Đã kết thúc' ? 'warn' : 'info', 'Chưa xác nhận'];
  }

  AIDB.register({
    key: 'CANBO',
    viec: [
      { khoi: 'CANBO.KPI_HOCKY', label: 'buổi đã dạy chưa điểm danh', muc: 'vang', den: 'CANBO.LOP_CUATOI',
        tinh: function (r) { return (+r.SO_BUOI_DA_QUA || 0) - (+r.SO_BUOI_DA_DIEMDANH || 0); },
        sub: function (r, f) { return 'Học kỳ ' + r.HOCKY + ' · đã điểm danh ' + f.num(r.SO_BUOI_DA_DIEMDANH) + '/' + f.num(r.SO_BUOI_DA_QUA) + ' buổi đã qua'; } }
    ],
    title: 'Tổng quan giảng dạy của tôi',
    subtitle: 'Lớp học phần, lịch giảng, điểm danh và kết quả học tập của các lớp bạn phụ trách',
    filters: [{ code: 'HOCKY', thamSo: 'TKB' }],
    filterNote: 'Chỉ gồm dữ liệu của chính bạn (tài khoản đang đăng nhập)',
    footer: 'Số liệu cá nhân hoá theo tài khoản đang đăng nhập, lấy trực tiếp từ hệ thống tại thời điểm xem. Lớp học phần và lịch giảng tính giống các màn "Danh sách người học theo lớp" và "Lịch giảng" của Cổng cán bộ; sĩ số đã trừ sinh viên rút học phần (với lớp chưa có lịch, màn hình cũ không trừ nên có thể chênh). Buổi dạy theo thời khóa biểu hiện hành do phòng Đào tạo xếp — đã gồm các phiếu đổi lịch đã duyệt, phiếu chưa duyệt chưa được áp. Số giảng viên đứng lớp ở trang Đào tạo / Nhân sự gồm cả GV chỉ có phân công theo lớp học phần (kể cả lớp đã xếp lịch cho GV khác) và GV của lớp chưa công bố lịch; những GV này không thấy lớp ở trang cá nhân / Cổng cán bộ (học kỳ 2026_2027_1: 3 GV). Bấm vào ô chỉ số hoặc biểu tượng ⓘ để xem cách tính.',
    sections: [
      {
        blocks: [{
          khoi: 'CANBO.KPI_HOCKY', viz: 'kpis', nguon: NGUON_LOP, hideWhenEmpty: true,
          // tài khoản chưa từng có lớp / lịch / coi thi / khối lượng giảng dạy → ẩn dải KPI toàn 0, hiện ô trạng thái riêng bên dưới
          transform: function (rows) { return rows[0] && n(rows[0].CO_DAY_BAOGIO) === 0 ? [] : rows; },
          items: [
            { col: 'SO_LOP', label: 'Lớp học phần', icon: 'class', fmt: 'num', hero: true,
              sub: function (r, f) {
                if (!n(r.SO_LOP)) {
                  if (n(r.SO_KY_CO_LOP)) return 'Học kỳ ' + (r.HOCKY || 'đang chọn') + ' bạn không có lớp — bạn có lớp ở học kỳ ' + r.HOCKY_CO_LOP + ' (chọn ở bộ lọc phía trên)';
                  return 'Học kỳ ' + (r.HOCKY || 'đang chọn') + ' bạn không có lớp học phần nào';
                }
                return 'Học kỳ ' + r.HOCKY + ' · HK chính trước (' + r.HOCKY_KT + '): ' + f.num(r.SO_LOP_KT) + ' lớp';
              },
              def: 'Số lớp học phần (đã công bố lịch) của học kỳ đang chọn mà bạn có lịch dạy hoặc được phân công giảng dạy — cùng danh sách màn "Danh sách người học theo lớp" ở Cổng cán bộ. Lớp lý thuyết và lớp thực hành tách riêng được đếm riêng. Số so sánh là học kỳ chính liền trước (học kỳ 1 hoặc 2, không tính học kỳ hè).' },
            { col: 'SO_SV', label: 'Sinh viên đang dạy', icon: 'users', fmt: 'num',
              sub: function (r, f) { return n(r.SO_LOP) ? f.num(r.TONG_LUOT_SV) + ' lượt theo sĩ số các lớp' : 'Chưa có sinh viên trong học kỳ này'; },
              def: 'Số sinh viên khác nhau đang học các lớp của bạn (đã trừ sinh viên rút học phần). "Lượt" = tổng sĩ số các lớp; một sinh viên học cả lớp lý thuyết và lớp thực hành được tính 2 lượt. Với lớp đã có lịch, lượt khớp tổng cột "Số lượng" của màn "Danh sách người học theo lớp"; với lớp chỉ có phân công, chưa có lịch, màn hình cũ không trừ sinh viên rút học phần nên số ở màn hình có thể cao hơn.' },
            { col: 'SO_BUOI_DA_QUA', label: 'Buổi đã dạy', icon: 'cal', fmt: 'num', meter: 'TIENDO_DAY_PCT',
              sub: function (r, f) {
                if (!n(r.SO_BUOI)) return 'Chưa có lịch dạy trong học kỳ này';
                return 'trên ' + f.num(r.SO_BUOI) + ' buổi theo lịch (' + pctTxt(r.TIENDO_DAY_PCT) + ')' + (n(r.BUOI_BAT_THUONG) ? ' · ' + f.num(r.BUOI_BAT_THUONG) + ' buổi lịch bất thường (ngoài năm học)' : '');
              },
              def: 'Buổi dạy theo thời khóa biểu có ngày trước hôm nay / tổng số buổi theo lịch cả học kỳ. Mỗi buổi = một lịch học của bạn × một ngày trong khoảng thời gian học có thứ trùng với lịch — giống cách màn "Lịch giảng" sinh buổi. Thời khóa biểu hiện hành đã gồm các phiếu đổi lịch đã duyệt (phiếu chưa duyệt chưa được áp). Buổi có ngày ngoài năm học (trước 01/07 hoặc sau 30/09 năm sau) được đánh dấu "lịch bất thường" — thường do nhập nhầm năm trên thời khóa biểu.' },
            { col: 'SO_TIET', label: 'Tiết giảng theo lịch', icon: 'clock', fmt: 'num',
              sub: function (r, f) { return n(r.SO_TIET) ? 'Đã dạy ' + f.num(r.SO_TIET_DA_QUA) + ' tiết · HK chính trước ' + f.num(r.SO_TIET_KT) + ' tiết' : 'Chưa có tiết giảng theo lịch'; },
              def: 'Tổng số tiết của các buổi dạy theo lịch trong học kỳ (số tiết của buổi = số tiết khai trên lịch, hoặc tiết kết thúc − tiết bắt đầu + 1). Đây là tiết theo thời khóa biểu, chưa quy đổi giờ chuẩn.' },
            { col: 'TYLE_DIEMDANH_PCT', label: 'Buổi đã qua có điểm danh', icon: 'check', fmt: 'pct', meter: 'TYLE_DIEMDANH_PCT',
              sub: function (r, f) {
                if (!n(r.SO_BUOI_DA_QUA)) return 'Chưa có buổi dạy đã qua';
                var s = f.num(r.SO_BUOI_DA_DIEMDANH) + '/' + f.num(r.SO_BUOI_DA_QUA) + ' buổi';
                if (r.TYLE_DIEMDANH_PCT_KT !== null && r.TYLE_DIEMDANH_PCT_KT !== undefined) s += ' · HK chính trước ' + pctTxt(r.TYLE_DIEMDANH_PCT_KT);
                return s;
              },
              def: 'Buổi dạy đã qua (ngày trước hôm nay) có ít nhất một bản ghi điểm danh trên hệ thống (QLSV_NGUOIHOC_CHUYENCAN) đúng lớp, đúng ngày và đúng giờ bắt đầu buổi ÷ số buổi dạy đã qua.' }
          ]
        }, {
          khoi: 'CANBO.KPI_HOCKY', viz: 'table', title: 'Tài khoản chưa có hoạt động giảng dạy', span: 12, hideWhenEmpty: true,
          subtitle: 'Trang này tổng hợp lớp học phần, lịch giảng, điểm danh và kết quả học tập của các lớp bạn dạy',
          // chỉ hiện khi tài khoản chưa từng có lớp / lịch / phân công / coi thi / khối lượng giảng dạy
          transform: function (rows) {
            var r = rows[0]; if (!r || n(r.CO_DAY_BAOGIO) === 1) return [];
            return [
              { HANGMUC: 'Lớp học phần, lịch giảng, phân công giảng dạy', CO: n(r.CO_LICH) },
              { HANGMUC: 'Phân công coi thi', CO: n(r.CO_COITHI) },
              { HANGMUC: 'Khối lượng giảng dạy (bảng tính giờ chuẩn)', CO: n(r.CO_KLGD) },
              { HANGMUC: 'Lớp cố vấn học tập / chủ nhiệm', CO: n(r.CO_COVAN) }
            ];
          },
          insight: function (r) {
            return 'Tài khoản của bạn chưa có lớp hay lịch giảng nào trên hệ thống (ở mọi học kỳ), nên các chỉ số giảng dạy không hiển thị.'
              + (r[3] && r[3].CO ? ' Thông tin lớp cố vấn / chủ nhiệm ở mục bên dưới.' : '')
              + ' Nếu bạn có tham gia giảng dạy mà không thấy dữ liệu, đề nghị phòng Đào tạo kiểm tra phân công giảng dạy của tài khoản.';
          },
          columns: [
            { col: 'HANGMUC', label: 'Nội dung', fmt: 'text' },
            { col: 'CO', label: 'Trên hệ thống', status: function (r) { return n(r.CO) ? ['good', 'Có — xem mục bên dưới'] : ['info', 'Chưa có']; } }
          ],
          nguon: 'Lịch dạy / phân công (TKB_LICHHOCGIAOVIEN, TKB_PCTHOIGIANHOCGIAOVIEN, TKB_PCLOPHOCPHANGIAOVIEN), coi thi (THI_GIAOVIEN_COITHI), khối lượng (KLGD_DULIEU_LICHGIANG), cố vấn (DAOTAO_LOPQUANLY_COVAN, DAOTAO_LOPQUANLY)',
          def: 'Kiểm tra trên toàn bộ dữ liệu (không theo học kỳ): tài khoản đã từng có dòng lịch dạy / phân công giảng dạy, phân công coi thi hoặc dữ liệu khối lượng giảng dạy chưa. Ô này chỉ hiện khi chưa có mục nào.'
        }]
      },
      {
        title: 'Lịch giảng sắp tới',
        blocks: [
          { khoi: 'CANBO.LICH_7NGAY', viz: 'table', title: 'Lịch giảng và coi thi sắp tới', span: 12, limit: 10, hideWhenEmpty: true,
            subtitleFn: function (r) {
              if (r.length && n(r[0].NGOAI_7NGAY) === 1) return '7 ngày tới không có buổi nào — các buổi kế tiếp trong 60 ngày tới';
              return 'Từ hôm nay đến hết 7 ngày tới · không phụ thuộc học kỳ đang chọn';
            },
            transform: function (rows) { return rows.map(function (r) { var o = {}; for (var k in r) o[k] = r[k]; o.LOP = r.MALOP || r.TENLOP; return o; }); },
            columns: [
              { col: 'NGAY', label: 'Ngày', fmt: 'text' },
              { col: 'THU', label: 'Thứ', fmt: 'text' },
              { col: 'GIO', label: 'Giờ', fmt: 'text' },
              { col: 'TIET', label: 'Tiết', fmt: 'text' },
              { col: 'LOAI', label: 'Công việc', status: function (r) { return r.LOAI === 'COITHI' ? ['warn', 'Coi thi'] : ['info', 'Giảng dạy']; } },
              { col: 'TENHOCPHAN', label: 'Học phần', fmt: 'text', title: 'MAHOCPHAN' },
              { col: 'LOP', label: 'Lớp / đợt thi', fmt: 'text', title: 'TENLOP' },
              { col: 'PHONG', label: 'Phòng', fmt: 'text' },
              { col: 'HINHTHUC', label: 'Hình thức', fmt: 'text' }
            ],
            insight: function (r) {
              var gd = r.filter(function (x) { return x.LOAI !== 'COITHI'; }).length, ct = r.length - gd;
              var s = (n(r[0].NGOAI_7NGAY) === 1 ? 'Buổi kế tiếp: ' + r[0].THU + ' ' + r[0].NGAY + ', ' + r[0].GIO + '. ' : '');
              return s + gd + ' buổi giảng' + (ct ? ', ' + ct + ' buổi coi thi' : '') + ' trong danh sách.';
            },
            nguon: 'Thời khóa biểu (TKB_LICHHOC, TKB_THOIGIANHOC, TKB_LICHHOCGIAOVIEN) và phân công coi thi (THI_GIAOVIEN_COITHI)',
            def: 'Giống màn "Lịch giảng" của Cổng cán bộ: buổi giảng của các lớp đã công bố lịch mà bạn có tên trên lịch, cộng buổi coi thi được phân công. Mặc định lấy từ hôm nay đến hết 6 ngày sau; nếu khoảng này không có buổi nào thì hiện tối đa 20 buổi kế tiếp trong 60 ngày. Buổi theo thời khóa biểu hiện hành — đã gồm các phiếu đổi lịch đã duyệt (phiếu chưa duyệt chưa được áp).' },
        ]
      },
      {
        title: 'Tiến độ giảng dạy trong học kỳ',
        blocks: [
          { khoi: 'CANBO.BUOI_THEOTUAN', viz: 'bar', title: 'Số buổi dạy theo tuần', span: 12, x: 'TUAN', hideWhenEmpty: true,
            y: [{ col: 'SO_BUOI', label: 'Buổi theo lịch' }, { col: 'SO_BUOI_DA_DIEMDANH', label: 'Buổi đã điểm danh' }], fmt: 'num',
            subtitleFn: function (r) {
              var tong = r.reduce(function (a, x) { return a + n(x.SO_BUOI); }, 0), tiet = r.reduce(function (a, x) { return a + n(x.SO_TIET); }, 0);
              return r.length ? vi(tong, 0) + ' buổi · ' + vi(tiet, 0) + ' tiết trong ' + r.length + ' tuần có lịch (tuần bắt đầu thứ Hai)' : '';
            },
            tipCols: [{ col: 'TUAN_TU_NGAY', label: 'Từ ngày', fmt: 'text' }, { col: 'TUAN_DEN_NGAY', label: 'Đến ngày', fmt: 'text' }, { col: 'SO_TIET', label: 'Số tiết' }, { col: 'SO_LOP', label: 'Số lớp có buổi' }, { col: 'SO_BUOI_DA_QUA', label: 'Buổi đã qua' }, { col: 'BUOI_BAT_THUONG', label: 'Buổi ngoài năm học' }],
            insight: function (r) {
              var m = r.reduce(function (a, x) { return n(x.SO_BUOI) > n(a.SO_BUOI) ? x : a; });
              var cur = r.filter(function (x) { return n(x.TUAN_HIEN_TAI) === 1; })[0];
              var thieu = r.reduce(function (a, x) { return a + Math.max(0, n(x.SO_BUOI_DA_QUA) - n(x.SO_BUOI_DA_DIEMDANH)); }, 0);
              var bt = r.filter(function (x) { return n(x.BAT_THUONG) === 1; });
              return 'Tuần dạy nhiều nhất: ' + m.TUAN_TU_NGAY + ' – ' + m.TUAN_DEN_NGAY + ' (' + vi(m.SO_BUOI, 0) + ' buổi). '
                + (cur ? 'Tuần này: ' + vi(cur.SO_BUOI, 0) + ' buổi. ' : '')
                + (thieu ? vi(thieu, 0) + ' buổi đã qua chưa có điểm danh.' : 'Mọi buổi đã qua đều có điểm danh.')
                + (bt.length ? ' Lịch bất thường: ' + bt.map(function (x) { return x.TUAN_TU_NGAY + ' – ' + x.TUAN_DEN_NGAY + ' (' + vi(x.BUOI_BAT_THUONG, 0) + ' buổi)'; }).join(', ') + ' nằm ngoài năm học — có thể nhập nhầm năm trên thời khóa biểu, đề nghị phòng Đào tạo kiểm tra.' : '');
            },
            nguon: 'Thời khóa biểu (TKB_LICHHOC) và điểm danh (QLSV_NGUOIHOC_CHUYENCAN)',
            def: 'Buổi dạy của bạn trong học kỳ đang chọn nhóm theo tuần (thứ Hai – Chủ nhật), theo thời khóa biểu hiện hành (đã gồm phiếu đổi lịch đã duyệt). Tổng các tuần bằng ô "Buổi đã dạy / buổi theo lịch". Buổi đã điểm danh = buổi đã qua có bản ghi điểm danh đúng ngày, đúng giờ bắt đầu. Nhãn tuần có thêm năm (dd/mm/yy) khi các tuần trải qua 2 năm. Tuần có buổi ngoài năm học (trước 01/07 hoặc sau 30/09 năm sau) được nêu ở nhận xét là lịch bất thường.' },
        ]
      },
      {
        title: 'Xác nhận cuối kỳ và đổi lịch giảng',
        blocks: [
          { khoi: 'CANBO.KPI_HOCKY', viz: 'progress', title: 'Xác nhận hoàn thành của các lớp', span: 6, label: 'TIEU_CHI', value: 'TY_LE_PCT', neutral: true, hideWhenEmpty: true,
            transform: function (rows) {
              var r = rows[0]; if (!r || !n(r.SO_LOP)) return [];
              var o = [
                { TIEU_CHI: 'Hoàn thành điểm danh', TY_LE_PCT: r.XN_DIEMDANH_PCT, SO_LOP_DA: r.SO_LOP_XN_DIEMDANH, SO_LOP_TONG: r.SO_LOP, HOCKY: r.HOCKY },
                { TIEU_CHI: 'Hoàn thành nhập điểm', TY_LE_PCT: r.XN_NHAPDIEM_PCT, SO_LOP_DA: r.SO_LOP_XN_NHAPDIEM, SO_LOP_TONG: r.SO_LOP, HOCKY: r.HOCKY }
              ];
              if (n(r.SO_LOP_CO_DIEM)) o.push({ TIEU_CHI: 'Đã công bố điểm', TY_LE_PCT: r.CONGBO_PCT, SO_LOP_DA: r.SO_LOP_CONGBO, SO_LOP_TONG: r.SO_LOP_CO_DIEM, HOCKY: r.HOCKY });
              return o;
            },
            sub: function (r) { return phanSo(r.SO_LOP_DA, r.SO_LOP_TONG) + ' lớp'; },
            subtitleFn: function (r) { return r.length ? 'Học kỳ ' + r[0].HOCKY + ' · số lớp đã khóa dữ liệu' : ''; },
            tipCols: [{ col: 'SO_LOP_DA', label: 'Số lớp đã xác nhận' }, { col: 'SO_LOP_TONG', label: 'Tổng số lớp' }],
            nguon: 'Xác nhận lớp học phần (DIEM_XACNHAN) qua hàm pkg_diem_chung.LayTinhTrangXacNhanDiem',
            def: 'Trạng thái mới nhất của từng lớp theo hàm pkg_diem_chung.LayTinhTrangXacNhanDiem (cùng hàm màn Nhập điểm / Điểm danh dùng). "Hoàn thành điểm danh" và "Hoàn thành nhập điểm" = lớp đã xác nhận và khóa dữ liệu, tính trên tất cả lớp của bạn. "Đã công bố điểm" tính trên các lớp đã có điểm tổng kết hoặc đã công bố (lớp thực hành tách riêng thường không có điểm tổng kết riêng).' },
          { khoi: 'CANBO.DOILICH', viz: 'donut', title: 'Yêu cầu đổi lịch giảng', span: 6, label: 'TINHTRANG', value: 'SO_YEUCAU', fmt: 'num', hideWhenEmpty: true,
            insight: function (r) {
              var t = r.reduce(function (a, x) { return a + n(x.SO_YEUCAU); }, 0);
              var cho = r.filter(function (x) { return x.MA_TINHTRANG === 'CHUAXULY' || x.MA_TINHTRANG === 'DANGXEMXET'; }).reduce(function (a, x) { return a + n(x.SO_YEUCAU); }, 0);
              return vi(t, 0) + ' phiếu đổi lịch trong học kỳ' + (cho ? ', ' + vi(cho, 0) + ' phiếu đang chờ xử lý.' : ', không có phiếu chờ xử lý.');
            },
            nguon: 'Phiếu đổi lịch giảng (TKB_LICHGIANG_DOI_YEUCAU) và xác nhận (TKB_LICHGIANG_XACNHANDOILICH)',
            def: 'Phiếu yêu cầu đổi lịch của bạn cho các lớp thuộc học kỳ đang chọn. Tình trạng = lần xác nhận mới nhất của phiếu (Duyệt / Không duyệt / Đang xem xét); phiếu chưa có lần xác nhận nào là "Chưa xử lý".' }
        ]
      },
      {
        title: 'Lớp học phần của tôi', note: 'lớp đang dạy và sắp dạy xếp trước',
        blocks: [
          { khoi: 'CANBO.LOP_CUATOI', viz: 'table', title: 'Danh sách lớp học phần', span: 12, limit: 25, hideWhenEmpty: true,
            transform: function (rows) {
              return rows.map(function (r) {
                var o = {}; for (var k in r) o[k] = r[k];
                o.BUOI_DADAY = n(r.SO_BUOI) ? phanSo(r.SO_BUOI_DA_QUA, r.SO_BUOI) : '–';
                o.BUOI_LOP_TT = n(r.SO_BUOI_LOP) ? phanSo(r.SO_BUOI, r.SO_BUOI_LOP) : '–';
                o.SISO_TT = 'Đăng ký ' + vi(n(r.SISO) + n(r.SO_RUT), 0) + (n(r.SO_RUT) ? ', rút học phần ' + vi(r.SO_RUT, 0) : '');
                o.TRANGTHAI_TT = r.CANHBAO_LICH || r.TRANGTHAI_DAY || '';
                o.CONGBO_TT = r.CONGBO_DIEM || (n(r.SO_SV_CO_DIEM) ? 'Chưa công bố điểm' : 'Lớp chưa có điểm tổng kết');
                o.XN_DIEMDANH_TT = r.XN_DIEMDANH || 'Chưa xác nhận';
                o.XN_NHAPDIEM_TT = r.XN_NHAPDIEM || 'Chưa xác nhận';
                return o;
              });
            },
            subtitleFn: function (r) {
              var dang = r.filter(function (x) { return x.TRANGTHAI_DAY === 'Đang dạy'; }).length, chua = r.filter(function (x) { return x.TRANGTHAI_DAY === 'Chưa bắt đầu'; }).length;
              var bt = r.filter(function (x) { return n(x.BUOI_BAT_THUONG) > 0; }).length;
              return r.length + ' lớp · ' + dang + ' đang dạy · ' + chua + ' chưa bắt đầu' + (bt ? ' · ' + bt + ' lớp có lịch bất thường' : '');
            },
            columns: [
              { col: 'TENLOP', label: 'Lớp học phần', fmt: 'text', title: 'MALOP' },
              { col: 'HINHTHUC', label: 'Hình thức', fmt: 'text' },
              { col: 'SISO', label: 'Sĩ số', fmt: 'num', bar: true, title: 'SISO_TT' },
              { col: 'LICH_DAY', label: 'Thời gian dạy', fmt: 'text' },
              { col: 'BUOI_DADAY', label: 'Buổi đã dạy', fmt: 'text' },
              { col: 'BUOI_LOP_TT', label: 'Buổi của bạn / lớp', fmt: 'text' },
              { col: 'TRANGTHAI_DAY', label: 'Trạng thái', title: 'TRANGTHAI_TT', status: function (r) {
                  if (n(r.BUOI_BAT_THUONG) > 0) return ['crit', 'Lịch bất thường'];
                  var t = r.TRANGTHAI_DAY; return [t === 'Đã kết thúc' ? 'good' : 'info', t || '–'];
                } },
              { col: 'SO_BUOI_DA_DIEMDANH', label: 'Điểm danh', status: function (r) {
                  if (!n(r.SO_BUOI_DA_QUA)) return ['info', '–'];
                  return [n(r.SO_BUOI_DA_DIEMDANH) >= n(r.SO_BUOI_DA_QUA) ? 'good' : 'warn', phanSo(r.SO_BUOI_DA_DIEMDANH, r.SO_BUOI_DA_QUA)];
                } },
              { col: 'XN_DIEMDANH_XONG', label: 'XN điểm danh', title: 'XN_DIEMDANH_TT', status: function (r) { return xnStatus(r.XN_DIEMDANH_XONG, r.TRANGTHAI_DAY); } },
              { col: 'XN_NHAPDIEM_XONG', label: 'XN nhập điểm', title: 'XN_NHAPDIEM_TT', status: function (r) { return xnStatus(r.XN_NHAPDIEM_XONG, r.TRANGTHAI_DAY); } },
              { col: 'CONGBO_XONG', label: 'Công bố điểm', title: 'CONGBO_TT', status: function (r) {
                  if (n(r.CONGBO_XONG) === 1) return ['good', 'Đã công bố'];
                  return n(r.SO_SV_CO_DIEM) ? ['warn', 'Chưa công bố'] : ['info', 'Chưa có điểm TK'];
                } }
            ],
            nguon: NGUON_LOP,
            def: 'Mỗi lớp học phần của bạn trong học kỳ đang chọn. Sĩ số = số đăng ký trừ sinh viên rút học phần (di chuột lên ô để xem số đăng ký và số rút); với lớp đã có lịch khớp cột "Số lượng" màn "Danh sách người học theo lớp", với lớp chưa có lịch màn hình cũ không trừ rút học phần nên có thể cao hơn. Thời gian dạy / buổi đã dạy tính theo các buổi của bạn trên thời khóa biểu hiện hành. "Buổi của bạn / lớp" = số buổi bạn có tên trên lịch / tổng số buổi của lớp (mọi giảng viên) — lớp được tính là của bạn chỉ cần bạn có một lịch, nên sĩ số, điểm danh và điểm của lớp gồm cả phần do giảng viên khác dạy. "Lịch bất thường" = lớp có buổi ngày ngoài năm học (trước 01/07 hoặc sau 30/09 năm sau), thường do nhập nhầm năm; trạng thái khi đó tính theo các buổi còn lại. Điểm danh = buổi đã qua có bản ghi điểm danh. Ba cột xác nhận lấy trạng thái mới nhất theo pkg_diem_chung.LayTinhTrangXacNhanDiem (di chuột lên ô để xem tên trạng thái đầy đủ); "Chưa có điểm TK" = lớp chưa có dòng điểm tổng kết học phần nào.' }
        ]
      },
      {
        title: 'Chuyên cần sinh viên các lớp của tôi',
        blocks: [
          { khoi: 'CANBO.CHUYENCAN_LOP', viz: 'hbar', title: 'Tỷ lệ vắng theo lớp (theo tiết)', span: 7, label: 'TENLOP', limit: 12, hideWhenEmpty: true,
            y: [{ col: 'TYLE_VANG_TIET_PCT', label: 'Tỷ lệ vắng', fmt: 'pct' }], fmt: 'pct',
            statusOf: function (r) { var p = n(r.TYLE_VANG_TIET_PCT); return p >= 20 ? 'crit' : p >= 10 ? 'warn' : 'good'; },
            tipCols: [{ col: 'SV_VANG_TREN20', label: 'SV vắng > 20% số tiết' }, { col: 'SO_SV_CO_DIEMDANH', label: 'SV được điểm danh' }, { col: 'SO_BUOI_DD', label: 'Buổi có điểm danh' },
              { col: 'LUOT_VANG_KP', label: 'Lượt vắng không phép' }, { col: 'LUOT_VANG_CP', label: 'Lượt vắng có phép' }],
            subtitleFn: function (r) { return r.length + ' lớp có điểm danh · xếp theo tỷ lệ vắng giảm dần'; },
            insight: function (r) {
              var lv = r.reduce(function (a, x) { return a + n(x.LUOT_VANG_KP) + n(x.LUOT_VANG_CP); }, 0), lt = r.reduce(function (a, x) { return a + n(x.LUOT); }, 0);
              return 'Lớp vắng nhiều nhất: ' + r[0].TENLOP + ' (' + pctTxt(r[0].TYLE_VANG_TIET_PCT) + '). Toàn bộ các lớp: ' + pctTxt(lt ? 100 * lv / lt : 0) + ' lượt điểm danh là vắng.';
            },
            nguon: 'Điểm danh (QLSV_NGUOIHOC_CHUYENCAN), kiểu chuyên cần QLSV.KIEUCHUYENCAN',
            def: 'Tỷ lệ vắng của lớp = số tiết vắng (vắng không phép + vắng có phép) ÷ số tiết đã điểm danh của chính lớp đó, chỉ tính bản ghi điểm danh đến hôm nay, bỏ dòng "không có trong thời khóa biểu", không tính sinh viên đã rút học phần (rút ghi ở lớp này hoặc lớp lý thuyết / thực hành cùng nhóm). Tính trên mọi buổi của lớp, gồm cả buổi giảng viên khác dạy (xem cột "Buổi của bạn / lớp" ở bảng Danh sách lớp học phần). Mỗi lớp lý thuyết / thực hành là một thanh riêng. Tối đa 30 lớp vắng nhiều nhất.' },
          { khoi: 'CANBO.CHUYENCAN_LOP', viz: 'table', title: 'Sinh viên vắng quá 20% số tiết', span: 5, limit: 10, hideWhenEmpty: true,
            transform: function (rows) { return rows.slice().sort(function (a, b) { return n(b.SV_VANG_TREN20) - n(a.SV_VANG_TREN20) || n(b.TYLE_VANG_TIET_PCT) - n(a.TYLE_VANG_TIET_PCT); }); },
            subtitleFn: function (r) {
              var t = r.reduce(function (a, x) { return a + n(x.SV_VANG_TREN20); }, 0), l = r.filter(function (x) { return n(x.SV_VANG_TREN20) > 0; }).length;
              return t ? l + ' lớp có sinh viên vắng quá 20% số tiết · tổng ' + vi(t, 0) + ' lượt · cách tính như màn Điểm danh' : 'Không có sinh viên nào vắng quá 20% số tiết';
            },
            columns: [
              { col: 'TENLOP', label: 'Lớp học phần', fmt: 'text', title: 'MALOP' },
              { col: 'SV_VANG_TREN20', label: 'SV vắng > 20%', status: function (r) { var v = n(r.SV_VANG_TREN20); return [v > 0 ? 'crit' : 'good', vi(v, 0)]; } },
              { col: 'SISO', label: 'Sĩ số', fmt: 'num' },
              { col: 'TONG_TIET_LOP', label: 'Tiết theo TKB', fmt: 'num' },
              { col: 'TYLE_VANG_TIET_PCT', label: 'Vắng của lớp', fmt: 'pct' }
            ],
            nguon: 'Màn Điểm danh (PKG_CONGTHONGTINCANBO.LayDSDangKyHoc_2): pkg_chuyencan_thongtin.LaySoTietVangTheoLopHocPhan ÷ pkg_chuyencan_thongtin.LayTongSoTietHocCuaLopHP',
            def: 'Số sinh viên của lớp (danh sách đăng ký, trừ rút học phần) có % vắng > 20%, tính như cột "Số buổi vắng" của màn Điểm danh: % vắng = số tiết vắng (có phép + không phép) của sinh viên ở lớp này và các lớp lý thuyết / thực hành cùng nhóm (pkg_chuyencan_thongtin.LaySoTietVangTheoLopHocPhan, gồm cả bản ghi nhập trước cho buổi sắp tới) × 100 ÷ tổng số tiết theo thời khóa biểu của riêng lớp ("Tiết theo TKB", pkg_chuyencan_thongtin.LayTongSoTietHocCuaLopHP). Vì tử số gộp cả nhóm còn mẫu số chỉ tính lớp này, một sinh viên có thể được đếm ở cả lớp lý thuyết và lớp thực hành. Cột "Vắng của lớp" là tỷ lệ vắng theo tiết đã điểm danh của riêng lớp (như biểu đồ bên cạnh), khác mẫu số với % trên.' }
        ]
      },
      {
        title: 'Kết quả học tập — học kỳ trước', note: 'học kỳ gần nhất trước học kỳ đang chọn (gồm cả học kỳ hè) mà lớp của bạn đã có kết quả',
        blocks: [
          { khoi: 'CANBO.PHODIEM', viz: 'bar', title: 'Phân bố điểm chữ học phần (lần thi 1)', span: 7, x: 'DIEM_CHU', hideWhenEmpty: true,
            y: [{ col: 'SO_LUOT', label: 'Lượt điểm (SV × học phần)' }], fmt: 'num',
            transform: themKyVong,
            line: { col: 'KY_VONG', label: 'Phân bố chuẩn (theo điểm TB và độ lệch chuẩn)', fmt: 'dec1' },
            statsFn: function (r) {
              if (!r.length || !n(r[0].TK_N)) return [];
              var lech = r[0].TK_DOLECHPHANBO, lt = lech === null || lech === undefined ? '' : Math.abs(lech) < 0.5 ? 'gần cân đối' : lech < 0 ? 'lệch trái: đuôi dài về phía điểm thấp' : 'lệch phải: đuôi dài về phía điểm cao';
              return [
                { label: 'Số lượt có điểm', value: vi(r[0].TK_N, 0), title: 'Số lượt điểm tổng kết hệ 10 dùng để tính (không gồm P/NP)' },
                { label: 'Điểm trung bình', value: vi(r[0].TK_TB, 2), title: 'Trung bình cộng điểm tổng kết học phần hệ 10, lần thi 1' },
                { label: 'Trung vị', value: vi(r[0].TK_TRUNGVI, 2), title: 'Một nửa số lượt điểm thấp hơn hoặc bằng giá trị này' },
                { label: 'Độ lệch chuẩn', value: vi(r[0].TK_DOLECHCHUAN, 2), title: 'Độ lệch chuẩn mẫu (chia n−1) — càng lớn điểm càng phân tán' },
                { label: 'Phương sai', value: vi(r[0].TK_PHUONGSAI, 2), title: 'Phương sai mẫu (chia n−1) = bình phương độ lệch chuẩn' },
                { label: 'Tứ phân vị Q1 – Q3', value: vi(r[0].TK_Q1, 2) + ' – ' + vi(r[0].TK_Q3, 2), title: '50% lượt điểm ở giữa nằm trong khoảng này' },
                { label: 'Thấp nhất – cao nhất', value: vi(r[0].TK_MIN, 1) + ' – ' + vi(r[0].TK_MAX, 1), title: 'Điểm 0 thường là sinh viên vắng thi / không đủ điều kiện dự thi' },
                { label: 'Độ lệch phân bố', value: lech === null || lech === undefined ? '' : vi(lech, 2) + (lt ? ' (' + lt + ')' : ''), title: 'Hệ số bất đối xứng (skewness). Âm: có một số điểm rất thấp kéo dài đuôi bên trái (thường là điểm 0 do vắng thi / cấm thi); dương: một số điểm rất cao kéo dài đuôi bên phải; |giá trị| < 0,5 coi là gần cân đối' }
              ];
            },
            subtitleFn: function (r) {
              return r.length ? 'Học kỳ ' + r[0].HOCKY + (n(r[0].LA_HOC_KY_HE) ? ' (học kỳ hè)' : '') + ' · ' + vi(r[0].TONG_LUOT, 0) + ' lượt điểm tổng kết của ' + vi(r[0].TONG_SV, 0) + ' sinh viên · '
                + phanSo(r[0].TONG_NHOM_LOP, r[0].SO_NHOM_GV) + ' nhóm lớp đã có kết quả' : '';
            },
            tipCols: [{ col: 'TY_LE_PCT', label: 'Tỷ lệ', fmt: 'pct' }, { col: 'DIEM_TB_HE10', label: 'Điểm TB hệ 10', fmt: 'dec2' }, { col: 'KHOANG_DIEM', label: 'Khoảng điểm hệ 10', fmt: 'text' }, { col: 'SO_NHOM_LOP', label: 'Số nhóm lớp có điểm này' }],
            insight: function (r) {
              var t = n(r[0].TONG_LUOT), kd = r.filter(function (x) { return x.DIEM_CHU === 'F' || x.DIEM_CHU === 'NP'; }).reduce(function (a, x) { return a + n(x.SO_LUOT); }, 0);
              var ab = r.filter(function (x) { return /^(A\+?|B\+?)$/.test(x.DIEM_CHU); }).reduce(function (a, x) { return a + n(x.SO_LUOT); }, 0);
              return t ? 'Tỷ lệ đạt lần 1 (khác F/NP): ' + pctTxt(100 * (t - kd) / t) + ' · sau thi lại: ' + pctTxt(r[0].TY_LE_DAT_SAU_THILAI_PCT) + ' · loại A–B: ' + pctTxt(100 * ab / t) + ' · không đạt lần 1: ' + vi(kd, 0) + ' lượt.' : '';
            },
            nguon: 'Điểm tổng kết học phần (DIEM_NGUOIHOC_TONGKETMON), điểm chữ theo DIEMQUYDOI_ID',
            def: 'Điểm tổng kết học phần của sinh viên thuộc lớp bạn dạy (đã đăng ký và không rút học phần ở chính lớp của bạn). Điểm tổng kết có thể ghi ở lớp lý thuyết hoặc lớp thực hành cùng nhóm (cùng nhóm lớp, cùng học phần), nên điểm được tìm ở mọi lớp của nhóm nhưng chỉ lấy sinh viên của lớp bạn — sinh viên chỉ học lớp con của giảng viên khác không được tính. Mỗi lượt = một sinh viên × một nhóm lớp (sinh viên học 2 học phần với bạn tính 2 lượt). Học kỳ xem = học kỳ gần nhất trước học kỳ đang chọn, xét cả học kỳ hè (tối đa 3 học kỳ liền trước), mà lớp của bạn đã có kết quả — vì học kỳ đang dạy chưa đủ điểm thi cuối kỳ. Chỉ tính nhóm lớp đã có kết quả: số lượt điểm ≥ 50% số sinh viên của bạn trong nhóm — loại nhóm còn chờ thi, mới có vài dòng F của sinh viên không đủ điều kiện dự thi. F gồm cả sinh viên không đủ điều kiện dự thi / vắng thi. Phân bố là kết quả lần 1 (danh sách của lớp), không gồm kết quả thi lại (danh sách thi lại riêng); "sau thi lại" = đạt nếu có dòng tổng kết nào của học phần trong học kỳ đạt — cách tính của trang Kết quả học tập. Thống kê (điểm TB, trung vị, độ lệch chuẩn, phương sai, tứ phân vị, độ lệch phân bố) tính trên điểm tổng kết hệ 10 lần 1 của các lượt trên (bỏ P/NP); phương sai và độ lệch chuẩn là của mẫu (chia n−1). Đường "Phân bố chuẩn" = số lượt kỳ vọng ở mỗi điểm chữ nếu điểm hệ 10 phân phối chuẩn với cùng điểm TB và độ lệch chuẩn; ranh giới giữa hai điểm chữ lấy giữa điểm cao nhất của chữ thấp hơn và điểm thấp nhất của chữ cao hơn trong chính dữ liệu — cột cao hơn đường là nhiều hơn kỳ vọng.' },
          { khoi: 'CANBO.KETQUA_HOCPHAN', viz: 'table', title: 'Kết quả theo học phần (lần thi 1)', span: 5, limit: 10, hideWhenEmpty: true,
            subtitleFn: function (r) { return r.length ? 'Học kỳ ' + r[0].HOCKY + ' · sinh viên thuộc lớp bạn dạy · tỷ lệ đạt thấp xếp trước' : ''; },
            transform: function (rows) { return rows.map(function (r) { var o = {}; for (var k in r) o[k] = r[k]; o.NHOM_TT = phanSo(r.SO_NHOM_LOP, r.SO_NHOM_GV) + ' nhóm lớp bạn dạy đã có kết quả'; return o; }); },
            columns: [
              { col: 'TENHOCPHAN', label: 'Học phần', fmt: 'text', title: 'MAHOCPHAN' },
              { col: 'SO_NHOM_LOP', label: 'Nhóm lớp', fmt: 'num', title: 'NHOM_TT' },
              { col: 'SO_SV_CO_DIEM', label: 'SV có điểm', fmt: 'num' },
              { col: 'DIEM_TB_HE10', label: 'Điểm TB', fmt: 'dec2' },
              { col: 'TY_LE_DAT_PCT', label: 'Đạt lần 1', status: function (r) { var p = n(r.TY_LE_DAT_PCT); return [p >= 80 ? 'good' : p >= 60 ? 'warn' : 'crit', pctTxt(r.TY_LE_DAT_PCT)]; } },
              { col: 'TY_LE_DAT_SAU_THILAI_PCT', label: 'Đạt sau thi lại', fmt: 'pct' },
              { col: 'SO_KHONG_DAT', label: 'Không đạt lần 1', fmt: 'num' }
            ],
            nguon: 'Điểm tổng kết học phần (DIEM_NGUOIHOC_TONGKETMON)',
            def: 'Gộp theo học phần các nhóm lớp đã có kết quả mà bạn dạy, chỉ tính sinh viên thuộc lớp của bạn, cùng học kỳ và cùng quy tắc với biểu đồ phân bố điểm. Đạt lần 1 = điểm chữ khác F và NP. "Đạt sau thi lại" = đạt lần 1 hoặc có dòng tổng kết nào khác của học phần trong học kỳ đạt (gồm danh sách thi lại riêng) — trang Kết quả học tập tính đạt theo cách này. Điểm TB = trung bình điểm tổng kết hệ 10 lần 1.' }
        ]
      },
      {
        title: 'Khối lượng giảng dạy đã công bố',
        blocks: [
          { khoi: 'CANBO.KLGD', viz: 'table', title: 'Bảng tính khối lượng giảng dạy (giờ chuẩn)', span: 12, limit: 10, hideWhenEmpty: true,
            subtitle: 'Bảng tính phòng Đào tạo đã công bố cho giảng viên — năm học của học kỳ đang chọn và năm học trước',
            columns: [
              { col: 'BANG_TINH', label: 'Bảng tính', fmt: 'text' },
              { col: 'THOIGIAN', label: 'Thời gian', fmt: 'text' },
              { col: 'SO_LOP', label: 'Lớp', fmt: 'num' },
              { col: 'SO_BUOI', label: 'Buổi', fmt: 'num' },
              { col: 'SO_TIET', label: 'Tiết', fmt: gio },
              { col: 'GIO_CHUAN_GIANGDAY', label: 'Giờ chuẩn giảng dạy', fmt: gio },
              { col: 'GIO_CHUAN_KHAC', label: 'Giờ chuẩn khác', fmt: gio },
              { col: 'TONG_GIO_CHUAN', label: 'Tổng giờ chuẩn', fmt: gio, bar: true },
              { col: 'BUOI_GV_DONGY', label: 'Bạn đã xác nhận', status: function (r) {
                  if (n(r.BUOI_GV_KHONGDONGY)) return ['crit', vi(r.BUOI_GV_KHONGDONGY, 0) + ' buổi không đồng ý'];
                  if (!n(r.SO_BUOI)) return ['info', '–'];
                  return [n(r.BUOI_GV_DONGY) >= n(r.SO_BUOI) ? 'good' : 'warn', phanSo(r.BUOI_GV_DONGY, r.SO_BUOI) + ' buổi'];
                } }
            ],
            nguon: 'Khối lượng giảng dạy (KLGD_KEHOACHCHITIET, KLGD_DULIEU_LICHGIANG, KLGD_DULIEU_KHAC/ĐỒ ÁN/THỰC TẬP/HỘI ĐỒNG…)',
            def: 'Giống màn "Khối lượng cá nhân" của Cổng cán bộ: chỉ các bảng tính còn hiệu lực đã bật hiển thị cho giảng viên. Tiết = số tiết thực dạy; giờ chuẩn = tiết đã nhân hệ số quy đổi; giờ chuẩn khác = đồ án/khóa luận, thực tập, lâm sàng, hội đồng, hợp đồng bảo vệ, khác. "Bạn đã xác nhận" = số buổi có lần xác nhận mới nhất của giảng viên là Đồng ý. Hệ thống chưa có định mức giờ chuẩn hiện hành nên chưa so sánh với định mức.' }
        ]
      },
      {
        title: 'Lớp cố vấn học tập / chủ nhiệm',
        blocks: [
          { khoi: 'CANBO.COVAN_LOP', viz: 'table', title: 'Lớp tôi làm cố vấn / chủ nhiệm', span: 12, limit: 10, hideWhenEmpty: true,
            columns: [
              { col: 'MA_LOP', label: 'Mã lớp', fmt: 'text' },
              { col: 'TEN_LOP', label: 'Tên lớp', fmt: 'text' },
              { col: 'SO_SV', label: 'Sinh viên', fmt: 'num' },
              { col: 'SO_SV_DANGHOC', label: 'Đang học', fmt: 'num' },
              { col: 'SO_SV_NGHITAMTHOI', label: 'Nghỉ học tạm thời', fmt: 'num' },
              { col: 'KY_XULYHOCVU', label: 'Kỳ xét học vụ', fmt: 'text' },
              { col: 'SO_SV_CANHBAO', label: 'Diện cảnh báo', status: function (r) { var v = n(r.SO_SV_CANHBAO); return [v ? 'warn' : 'good', vi(v, 0)]; } },
              { col: 'SO_SV_BUOCTHOIHOC', label: 'Diện buộc thôi học', status: function (r) { var v = n(r.SO_SV_BUOCTHOIHOC); return [v ? 'crit' : 'good', vi(v, 0)]; } }
            ],
            nguon: 'Cố vấn lớp (DAOTAO_LOPQUANLY_COVAN, DAOTAO_LOPQUANLY.GIAOVIENCHUNHIEM_ID), sinh viên theo lớp (CORE_PERSON_STUDY_CLASS), xử lý học vụ (XLHV_KETQUAXULY)',
            def: 'Lớp quản lý bạn được khai là cố vấn học tập (màn "Cố vấn lớp") hoặc giáo viên chủ nhiệm. Sinh viên = đang thuộc lớp (bản ghi hiện hành), trạng thái theo tình trạng học. Diện cảnh báo / buộc thôi học theo kết quả xét chính thức của kỳ xử lý học vụ gần nhất (chưa phải quyết định). Khối chỉ hiện khi bạn được khai cố vấn / chủ nhiệm.' }
        ]
      }
    ]
  });
})();
