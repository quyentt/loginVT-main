/* Dashboard Kế hoạch đào tạo & đăng ký học (vai trò ApisKeHoachChuongTrinh, ApisDangKyHoc, TCKQDK).
   Dữ liệu: AICREATE_DB_DAOTAO (chỉ đọc). 2026-12-11 */
(function () {
  var NGUON_LOP = 'Lớp học phần (TKB_LOPMONHOC), đăng ký của sinh viên (DANGKY_SINHVIEN_LOPHOCPHAN) trừ rút học phần (DANGKY_SINHVIEN_LOPHOCPHAN_RTP), thời khóa biểu (TKB_THOIGIANHOC / TKB_LICHHOC / TKB_LICHHOCGIAOVIEN)';
  var NGUON_DK = 'Kế hoạch đăng ký (DANGKY_KEHOACHDANGKY), đăng ký của sinh viên (DANGKY_SINHVIEN_LOPHOCPHAN) trừ rút học phần, hồ sơ người học (CORE_PERSON_STUDY, trạng thái Đang học)';
  var RONG_KY = 'Không có lớp học phần trong phạm vi đang chọn (khối lớp lọc theo khoa quản lý học phần; dữ liệu lớp / đăng ký trên hệ thống mới có từ học kỳ 2025_2026_2).';
  // khối đăng ký lọc theo khoa quản lý CTĐT của SV: khoa chỉ quản lý học phần (vd Khoa Cơ bản) không có SV nên rỗng
  var RONG_DK = 'Không có đăng ký học trong phạm vi đang chọn. Các khối đăng ký lọc theo khoa quản lý chương trình đào tạo của sinh viên — khoa chỉ quản lý học phần (ví dụ Khoa Cơ bản) không có sinh viên nên không có số liệu ở đây; xem số lớp của khoa ở mục "Theo khoa".';
  var RONG_DOT = 'Không có đợt đăng ký / sinh viên đang học trong phạm vi đang chọn. Các khối đăng ký lọc theo khoa quản lý chương trình đào tạo của sinh viên — khoa chỉ quản lý học phần (ví dụ Khoa Cơ bản) không có sinh viên.';
  function pctTxt(v) { return (Math.round((v || 0) * 10) / 10).toString().replace('.', ',') + '%'; }
  function n(v) { return Number(v) || 0; }
  function heNote(hk) { return /_3$/.test(hk || '') ? ' · học kỳ hè: học hè là tự chọn, tỷ lệ không phải chỉ tiêu' : ''; }
  // kỳ đăng ký đã kết thúc: mẫu số "SV đang học" là trạng thái HÔM NAY, không phải lúc đăng ký
  function quaNote(x) { return x && n(x.KY_DA_KET_THUC) === 1 ? ' · đợt đã kết thúc: mẫu số là SV đang học hôm nay (SV đã tốt nghiệp / thôi học sau đợt không được tính)' : ''; }
  function maxBy(rows, col) { return rows.reduce(function (a, x) { return n(x[col]) > n(a[col]) ? x : a; }, rows[0]); }

  AIDB.register({
    key: 'DAOTAO',
    // khối "Việc cần xử lý" đầu trang (chỉ hiện mục > 0)
    viec: [
      { khoi: 'DAOTAO.KPI_LOP', col: 'LOP_HUY_CON_SV', label: 'lớp đã hủy vẫn còn sinh viên', muc: 'do', den: 'DAOTAO.CANHBAO_LOP', link: '/modules/kehoachdangky/html/donlop.html',
        sub: function (r) { return 'Học kỳ ' + r.HOC_KY + ' · cần chuyển sinh viên sang lớp khác hoặc rút học phần'; } },
      { khoi: 'DAOTAO.KPI_LOP', col: 'LOP_CO_LICH_CHUA_GV', label: 'lớp có lịch học nhưng chưa có giảng viên', muc: 'do', den: 'DAOTAO.CANHBAO_LOP', link: ['/modules/hoatdong/html/phangiangvien.html', '/modules/kehoachdangky/html/donlop.html'] },
      { khoi: 'DAOTAO.DANGKY_MO', col: 'SV_CHUA_DK', label: 'sinh viên đang học chưa đăng ký học', den: 'DAOTAO.TIENDO_DANGKY_KHOA', link: '/modules/canbodangky/html/dangky.html',
        muc: function (r) { return +r.KY_DA_KET_THUC === 1 ? 'vang' : 'do'; }, an: function (r) { return +r.LA_HOCKY_HE === 1; },
        sub: function (r) { return 'Đợt đăng ký ' + r.HOCKY_DANGKY + (+r.KY_DA_KET_THUC === 1 ? ' đã kết thúc' : ' · còn ' + r.SO_NGAY_CON + ' ngày (đến ' + r.NGAYKETTHUC + ')'); } },
      { khoi: 'DAOTAO.KPI_LOP', col: 'LOP_NHO_DUOI15SV', label: 'lớp chính dưới 15 sinh viên', muc: 'vang', den: 'DAOTAO.CANHBAO_LOP', link: '/modules/kehoachdangky/html/donlop.html',
        sub: function (r) { return 'Học kỳ ' + r.HOC_KY + ' · cân nhắc ghép hoặc hủy lớp'; } },
      { khoi: 'DAOTAO.KPI_LOP', col: 'LOP_CHUA_CO_SV', label: 'lớp đang mở chưa có sinh viên', muc: 'vang', den: 'DAOTAO.CANHBAO_LOP', link: '/modules/kehoachdangky/html/donlop.html' }
    ],
    title: 'Tổng quan Kế hoạch đào tạo & Đăng ký học',
    subtitle: 'Tổ chức lớp học phần, đăng ký học của sinh viên, lịch giảng dạy và phòng học',
    // bộ lọc học kỳ riêng (AICREATE_DB_DAOTAO.LayBoLoc('HOCKY')): chỉ kỳ có đăng ký trên hệ thống mới; mặc định "Tự động" gửi rỗng
    filters: [{ code: 'HOCKY', loai: 'DAOTAO.HOCKY', label: 'Học kỳ', all: 'Tự động (kỳ đang học · đợt đăng ký mới nhất)' }, 'DONVI', 'HE'],
    filterNote: 'Tự động: lớp, đăng ký, lịch học theo học kỳ đang học; mục "Đợt đăng ký học" theo đợt đăng ký mới nhất (có thể là học kỳ sau). Chọn một học kỳ thì mọi khối dùng học kỳ đó · Lớp học phần lọc theo khoa quản lý học phần · Đăng ký lọc theo khoa quản lý chương trình đào tạo của sinh viên',
    footer: 'Lớp đã hủy = lớp đánh dấu xóa hoặc đổi tên có chữ "HỦY/HUỶ/HUY" hay "Lớp xóa" (cách trường hủy lớp trên hệ thống); lớp mở = các lớp còn lại. ' +
      'SV đăng ký hiệu lực = đăng ký vào lớp, trừ sinh viên đã rút học phần ở chính lớp đó hoặc ở lớp cùng nhóm lý thuyết – thực hành (đúng cách đếm của màn "Kế hoạch đăng ký → Lớp học phần"). ' +
      'Số tín chỉ theo chương trình đào tạo của lượt đăng ký (giống hàm tính số tín chỉ đăng ký trong kỳ của hệ thống). Dữ liệu lớp / đăng ký trên hệ thống mới có từ học kỳ 2025_2026_2.',
    sections: [
      {
        blocks: [{
          khoi: 'DAOTAO.KPI_LOP', viz: 'kpis', nguon: NGUON_LOP, empty: RONG_KY,
          items: [
            { col: 'SO_LOP_MO', label: 'Lớp học phần mở', icon: 'class', fmt: 'num', prev: 'SO_LOP_MO_KT', hero: true,
              sub: function (r, f) { return 'Học kỳ ' + r.HOC_KY + (r.HOC_KY_TRUOC ? ' (kỳ trước ' + r.HOC_KY_TRUOC + ')' : '') + ' · ' + f.num(r.SO_HOCPHAN_MO) + ' học phần · ' + f.num(r.SO_LOP_CHINH) + ' lớp chính'; },
              def: 'Số lớp học phần của học kỳ (mọi đợt), không tính lớp đã hủy. Lớp chính = lớp lý thuyết / lớp gốc; lớp con là nhóm thực hành tách từ lớp chính. Kỳ trước = học kỳ chính liền trước có từ 100 lớp (học kỳ hè so với học kỳ hè).' },
            { col: 'TONG_LUOT_SV_LOP', label: 'Lượt sinh viên – lớp', icon: 'users', fmt: 'num', prev: 'TONG_LUOT_SV_LOP_KT',
              sub: function (r, f) { return f.num(r.SO_LOP_CO_SV) + ' lớp có sinh viên'; },
              def: 'Tổng số sinh viên đăng ký hiệu lực cộng trên tất cả lớp mở (một sinh viên học lớp lý thuyết và lớp thực hành được tính 2 lượt).' },
            { col: 'SISO_TB_LOPCHINH', label: 'Sĩ số TB lớp chính', icon: 'chart', fmt: 'dec1', unit: ' SV', prev: 'SISO_TB_LOPCHINH_KT',
              sub: function (r) { return 'Lấp đầy ' + pctTxt(r.TYLE_LAPDAY_PCT) + ' sĩ số kế hoạch'; },
              def: 'Sĩ số hiệu lực bình quân của các lớp chính có sinh viên. Lấp đầy = tổng SV hiệu lực ÷ tổng sĩ số kế hoạch của lớp mở (chỉ của học kỳ đang chọn — sau khi chốt lớp trường thường sửa sĩ số kế hoạch về đúng thực tế nên không so sánh giữa các kỳ).' },
            { col: 'SO_GV_DUNG_LOP', label: 'Giảng viên đứng lớp', icon: 'user', fmt: 'num', prev: 'SO_GV_DUNG_LOP_KT',
              sub: function (r, f) { return f.num(r.LOP_CO_LICH_CHUA_GV) + ' lớp có SV, có lịch nhưng chưa phân GV'; },
              def: 'Số giảng viên (có hồ sơ cán bộ) khác nhau của các lớp mở, lấy từ 3 nguồn giống hàm lấy giảng viên của lớp trong hệ thống: giảng viên xếp trong lịch học, phân công theo khoảng thời gian học (khi chưa có lịch), và phân công giảng viên theo lớp học phần. Gồm cả GV chỉ có phân công theo lớp học phần (kể cả lớp đã xếp lịch cho GV khác) và GV của lớp chưa công bố lịch; những GV này không thấy lớp ở trang cá nhân / Cổng cán bộ (học kỳ 2026_2027_1: 3 GV).' },
            { col: 'SO_LOP_HUY', label: 'Lớp đã hủy', icon: 'alert', fmt: 'num', tone: ['#fdf3e2', '#a3620a'],
              sub: function (r, f) { return pctTxt(r.TYLE_HUY_PCT) + ' số lớp đã lập' + (r.SO_LOP_HUY_KT !== null && r.SO_LOP_HUY_KT !== undefined ? ' · kỳ trước ' + f.num(r.SO_LOP_HUY_KT) : ''); },
              def: 'Lớp đánh dấu xóa hoặc đã đổi tên thành "… HỦY LỚP / (HỦY) / Lớp xóa" — cách trường hủy lớp không đủ sinh viên. Tỷ lệ = lớp hủy ÷ (lớp mở + lớp hủy).' },
            { col: 'LOP_NHO_DUOI15SV', label: 'Lớp chính dưới 15 SV', icon: 'alert', fmt: 'num', prev: 'LOP_NHO_DUOI15SV_KT', better: 'down', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return f.num(r.LOP_IT_SV_SO_KEHOACH) + ' lớp kế hoạch ≥ 15 SV · ' + f.num(r.LOP_CHUA_CO_SV) + ' lớp không có SV chưa hủy'; },
              def: 'Lớp chính (không gồm khóa luận / đồ án tốt nghiệp / thực tập ngoài trường) có dưới 15 sinh viên hiệu lực, kể cả lớp chưa có SV. "Kế hoạch ≥ 15 SV" = lớp có 1–14 SV dù sĩ số kế hoạch từ 15 — lớp mở ra mà không đủ người học. "Không có SV chưa hủy" = lớp chính hoặc lớp đã xếp lịch học mà không có sinh viên nào và chưa được hủy (cùng mục 3 của danh sách lớp cần rà soát).' }
          ]
        }, {
          khoi: 'DAOTAO.KPI_DANGKY', viz: 'kpis', nguon: NGUON_DK, empty: RONG_DK,
          items: [
            { col: 'SO_SV_DANGKY', label: 'Sinh viên đăng ký học', icon: 'cap', fmt: 'num', prev: 'SO_SV_DANGKY_KT', better: 'up', hero: true,
              sub: function (r, f) { return 'Học kỳ ' + r.HOC_KY + (r.HOC_KY_TRUOC ? ' (kỳ trước ' + r.HOC_KY_TRUOC + ')' : '') + ' · ' + f.num(r.SO_CTDT_CO_SV) + ' chương trình đào tạo có SV học'; },
              def: 'Số sinh viên có ít nhất một học phần đăng ký hiệu lực trong học kỳ (đã trừ sinh viên rút hết học phần).' },
            { col: 'SO_LUOT_HOCPHAN', label: 'Lượt học phần đăng ký', icon: 'book', fmt: 'num', prev: 'SO_LUOT_HOCPHAN_KT',
              sub: function (r, f) { return 'Bình quân ' + f.dec(r.HP_BINHQUAN_SV, 2) + ' học phần / SV'; },
              def: 'Số cặp (sinh viên, học phần) hiệu lực — học phần có lớp lý thuyết và thực hành chỉ tính 1 lượt.' },
            { col: 'TONG_TINCHI', label: 'Tổng tín chỉ đăng ký', icon: 'file', fmt: 'num', prev: 'TONG_TINCHI_KT',
              def: 'Tổng số tín chỉ của các học phần đăng ký hiệu lực, theo số tín chỉ áp dụng trong chương trình đào tạo của sinh viên (không có thì lấy số tín chỉ của học phần).' },
            { col: 'TC_BINHQUAN_SV', label: 'Tín chỉ bình quân / SV', icon: 'chart', fmt: 'dec2', unit: ' TC', prev: 'TC_BINHQUAN_SV_KT',
              def: 'Tổng tín chỉ ÷ số sinh viên đăng ký. Đã đối chiếu với hàm tính số tín chỉ đăng ký trong kỳ của hệ thống (khớp từng sinh viên, trừ SV học 2 chương trình được cộng cả hai).' },
            { col: 'LUOT_RUT_HP', label: 'Rút học phần sau chốt', icon: 'back', fmt: 'num', prev: 'LUOT_RUT_HP_KT', better: 'down',
              sub: function (r, f) { return f.num(r.SV_RUT_HP) + ' sinh viên · phòng đào tạo xử lý' + (r.TYLE_RUT_KHONG_LYDO_PCT !== null && r.TYLE_RUT_KHONG_LYDO_PCT !== undefined ? ' · ' + pctTxt(r.TYLE_RUT_KHONG_LYDO_PCT) + ' không ghi lý do' : ''); },
              def: 'Số cặp (sinh viên, học phần) bị rút sau khi chốt đăng ký. Toàn bộ do cán bộ phòng đào tạo thực hiện, không phải sinh viên tự rút; đăng ký SV tự hủy trong thời gian đăng ký không được lưu nên không đếm. Phần lớn lượt rút không ghi lý do (tỷ lệ ở dòng dưới số); các lý do có ghi gồm bảo lưu, thôi học, rút hồ sơ, miễn học theo quyết định, chưa nộp học phí… Khi lọc khoa / hệ, kỳ 2025_2026_2 có 198 lượt rút gắn chương trình đào tạo không còn tồn tại nên số kỳ trước thấp hơn thực tế.' }
          ]
        }]
      },
      {
        title: 'Đợt đăng ký học', note: 'mặc định: đợt đăng ký mới nhất đã bắt đầu (có thể là học kỳ sau); chọn một học kỳ ở bộ lọc để xem đợt đăng ký của học kỳ đó',
        blocks: [
          { khoi: 'DAOTAO.DANGKY_MO', viz: 'kpis', nguon: NGUON_DK, empty: RONG_DOT,
            // học kỳ hè (học hè tự chọn) / đợt đã kết thúc: bỏ màu đỏ và thanh tỷ lệ, đổi nhãn — aidb gọi transform với this = khối
            transform: function (r) {
              var x = r[0] || {}, he = n(x.LA_HOCKY_HE) === 1, qua = n(x.KY_DA_KET_THUC) === 1;
              ((this && this.items) || []).forEach(function (it) {
                if (!('_goc' in it)) it._goc = { tone: it.tone, meter: it.meter, label: it.label };
                it.tone = it._goc.tone; it.meter = it._goc.meter; it.label = it._goc.label;
                if (it.col === 'SV_CHUA_DK' && (he || qua)) it.tone = undefined;
                if (it.col === 'TYLE_PCT' && he) it.meter = undefined;
                if (qua && (it.col === 'TYLE_PCT' || it.col === 'SV_CHUA_DK')) it.label = it._goc.label.replace('SV đang học', 'SV hiện đang học');
              });
              return r;
            },
            items: [
              { col: 'TYLE_PCT', label: 'SV đang học đã đăng ký', icon: 'check', fmt: 'pct', meter: 'TYLE_PCT', hero: true,
                sub: function (r, f) { return 'Học kỳ ' + r.HOCKY_DANGKY + (n(r.KY_DA_KET_THUC) === 1 ? ' (đợt đã kết thúc)' : '') + ' · ' + f.num(r.SV_DA_DK) + ' / ' + f.num(r.SV_DANGHOC) + ' sinh viên'; },
                def: 'Sinh viên đang học (trạng thái "Đang học", có lớp quản lý hiện hành, tính tại thời điểm xem) đã có ít nhất một đăng ký hiệu lực trong học kỳ đăng ký ÷ tổng sinh viên đang học. Không tính SV nghỉ học tạm thời, đã tốt nghiệp, thôi học. Với đợt đã kết thúc, mẫu số vẫn là SV đang học HÔM NAY (không phải lúc đăng ký): SV đã tốt nghiệp / thôi học sau đợt bị loại khỏi cả tử số lẫn mẫu số, nên không phải tỷ lệ chốt của đợt đó. Học kỳ hè: học hè là tự chọn, tỷ lệ không phải chỉ tiêu.' },
              { col: 'SV_CHUA_DK', label: 'SV đang học chưa đăng ký', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
                sub: function (r) { return n(r.LA_HOCKY_HE) === 1 ? 'học hè là tự chọn — không phải chỉ tiêu' : n(r.KY_DA_KET_THUC) === 1 ? 'theo trạng thái SV hôm nay, đợt đã kết thúc' : 'gồm cả SV khóa cũ đã học gần hết chương trình'; },
                def: 'Sinh viên đang học (tại thời điểm xem) chưa có đăng ký hiệu lực nào trong học kỳ đăng ký. Khóa cũ (K12, K13…) còn ít học phần nên tỷ lệ chưa đăng ký cao là bình thường. Học kỳ hè: phần lớn SV không học hè là bình thường.' },
              { col: 'SO_NGAY_CON', label: 'Thời hạn đăng ký còn', icon: 'clock', fmt: 'num', unit: ' ngày',
                sub: function (r) { return 'Đợt ' + (r.NGAYBATDAU || '?') + ' – ' + (r.NGAYKETTHUC || '?') + (r.NGAYBATDAU_KEHOACH && r.NGAYBATDAU_KEHOACH !== r.NGAYBATDAU ? ' (kế hoạch mở ' + r.NGAYBATDAU_KEHOACH + ')' : '') + ' · ' + r.TRANG_THAI; },
                def: 'Số ngày từ hôm nay đến hết ngày kết thúc muộn nhất của các kế hoạch đăng ký học kỳ này (tính cả hôm nay); 0 = đợt đã kết thúc. Ngày bắt đầu đợt = ngày sớm hơn giữa ngày bắt đầu ghi trong kế hoạch và ngày có đăng ký đầu tiên (trường thường mở đăng ký trước ngày ghi trong kế hoạch; trong ngoặc là ngày theo kế hoạch).' },
              { col: 'SV_MOI_7NGAY', label: 'SV đăng ký mới 7 ngày qua', icon: 'users', fmt: 'num',
                def: 'Sinh viên đang học có lần đăng ký hiệu lực đầu tiên của học kỳ trong 7 ngày gần nhất (gồm hôm nay).' },
              { col: 'LUOT_HP', label: 'Lượt học phần đã đăng ký', icon: 'book', fmt: 'num',
                sub: function (r, f) { return f.num(r.SV_DK_TONG) + ' SV · ' + f.dec(r.HP_BINHQUAN_SV, 2) + ' HP/SV'; },
                def: 'Số cặp (sinh viên, học phần) đăng ký hiệu lực của học kỳ đăng ký; số SV gồm mọi sinh viên có đăng ký (kể cả SV không ở trạng thái Đang học).' }
            ] },
          { khoi: 'DAOTAO.TIENDO_DANGKY', viz: 'progress', title: 'Tỷ lệ sinh viên đang học đã đăng ký theo khóa', span: 5, label: 'KHOA_HOC', value: 'TYLE_PCT', neutral: true, valueLabel: 'Đã đăng ký',
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].HOCKY_DANGKY + ' · hạn ' + (r[0].NGAYKETTHUC || '?') + heNote(r[0].HOCKY_DANGKY) + quaNote(r[0]) : ''; },
            sub: function (r) { return ' ' + Number(r.SV_DA_DK || 0).toLocaleString('vi-VN') + '/' + Number(r.SV_DANGHOC || 0).toLocaleString('vi-VN'); },
            tipCols: [{ col: 'SV_DANGHOC', label: 'SV đang học' }, { col: 'SV_DA_DK', label: 'Đã đăng ký' }, { col: 'SV_CHUA_DK', label: 'Chưa đăng ký' }],
            nguon: NGUON_DK, empty: RONG_DOT,
            def: 'Mẫu số = sinh viên đang học (tại thời điểm xem) của khóa đã nhập học trước học kỳ đăng ký; tử số = SV đó có ít nhất một đăng ký hiệu lực. Khóa dưới 100 SV gộp "Các khóa khác". Khóa cũ thấp là tự nhiên (còn ít học phần) nên không tô màu cảnh báo. Đợt đã kết thúc: mẫu số vẫn theo trạng thái hôm nay nên không phải tỷ lệ chốt của đợt.',
            insight: function (r, f) {
              var k = r.filter(function (x) { return !/khác/i.test(x.KHOA_HOC || ''); }); if (!k.length) return '';
              var lo = k.reduce(function (a, x) { return n(x.TYLE_PCT) < n(a.TYLE_PCT) ? x : a; }), hi = maxBy(k, 'TYLE_PCT');
              var he = n(r[0].LA_HOCKY_HE) === 1;
              return 'Cao nhất ' + hi.KHOA_HOC + ' (' + pctTxt(hi.TYLE_PCT) + '), thấp nhất ' + lo.KHOA_HOC + ' (' + pctTxt(lo.TYLE_PCT) + (he ? '' : ', còn ' + f.num(lo.SV_CHUA_DK) + ' SV chưa đăng ký') + ').';
            } },
          { khoi: 'DAOTAO.DANGKY_THEONGAY', viz: 'area', title: 'Sinh viên đã đăng ký theo ngày (lũy kế)', span: 7, x: 'NGAY',
            y: [{ col: 'SV_LUY_KE', label: 'SV đã đăng ký (lũy kế)', fmt: 'num' }], fmt: 'num',
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].HOCKY_DANGKY + ' · theo ngày phát sinh đăng ký' : ''; },
            tipCols: [{ col: 'SV_DANGKY_LAN_DAU', label: 'SV đăng ký lần đầu' }, { col: 'SO_SV', label: 'SV thao tác trong ngày' }, { col: 'LUOT_HOCPHAN', label: 'Lượt học phần trong ngày' }],
            nguon: NGUON_DK, empty: RONG_DK,
            def: 'Mỗi ngày: số sinh viên có đăng ký hiệu lực lần đầu trong học kỳ, cộng dồn. Ngày theo thời điểm tạo đăng ký (sinh viên tự đăng ký hoặc cán bộ đăng ký hộ). Lũy kế ngày cuối = số SV có đăng ký ở ô "Lượt học phần đã đăng ký".',
            insight: function (r, f) {
              if (!r.length) return ''; var m = maxBy(r, 'SV_DANGKY_LAN_DAU'), l = r[r.length - 1];
              return 'Ngày cao điểm ' + m.NGAY + ': ' + f.num(m.SV_DANGKY_LAN_DAU) + ' SV đăng ký lần đầu. Đến ' + l.NGAY + ': ' + f.num(l.SV_LUY_KE) + ' SV đã đăng ký.';
            } },
          { khoi: 'DAOTAO.TIENDO_DANGKY_KHOA', viz: 'progress', title: 'Tỷ lệ sinh viên đang học đã đăng ký theo khoa', span: 6, label: 'DONVI_TEN', value: 'TYLE_PCT', thresholds: [70, 85], limit: 20, valueLabel: 'Đã đăng ký',
            // học kỳ hè: học hè tự chọn → không tô đỏ / vàng (aidb gọi transform với this = khối)
            transform: function (r) { if (this) this.neutral = !!(r[0] && n(r[0].LA_HOCKY_HE) === 1); return r; },
            sub: function (r) { return ' ' + Number(r.SV_DA_DK || 0).toLocaleString('vi-VN') + '/' + Number(r.SV_DANGHOC || 0).toLocaleString('vi-VN'); },
            tipCols: [{ col: 'SV_DANGHOC', label: 'SV đang học' }, { col: 'SV_DA_DK', label: 'Đã đăng ký' }, { col: 'SV_CHUA_DK', label: 'Chưa đăng ký' }],
            subtitleFn: function (r, f) { var x = r[0]; return x ? 'Học kỳ ' + x.HOCKY_DANGKY + ' · xếp từ thấp đến cao' + (n(x.SV_NGOAI_KHOA) > 0 ? ' · không gồm ' + Number(x.SV_NGOAI_KHOA).toLocaleString('vi-VN') + ' SV thuộc đơn vị không phải khoa/viện' : '') + heNote(x.HOCKY_DANGKY) + quaNote(x) : ''; },
            nguon: NGUON_DK, empty: RONG_DOT,
            def: 'Khoa = khoa / viện quản lý chương trình đào tạo của sinh viên (đúng danh sách khoa ở bộ lọc). Sinh viên có chương trình do đơn vị không phải khoa/viện quản lý (vd hệ "Đào tạo khác" do phòng đào tạo quản lý, chưa có kế hoạch đăng ký) không hiện ở đây — số SV này ghi ở dòng phụ. Cùng mẫu số / tử số với khối theo khóa; đỏ < 70%, vàng < 85%.',
            insight: function (r, f) {
              if (r[0] && n(r[0].LA_HOCKY_HE) === 1) return '';
              var low = r.filter(function (x) { return n(x.SV_DANGHOC) >= 50 && n(x.TYLE_PCT) < 80; });
              if (!low.length) return 'Mọi khoa (từ 50 SV đang học) đều đạt từ 80% trở lên.';
              var tong = low.reduce(function (a, x) { return a + n(x.SV_CHUA_DK); }, 0);
              return low.length + ' khoa dưới 80% (từ 50 SV): ' + low.map(function (x) { return x.DONVI_TEN.replace(/^Khoa /, '') + ' ' + pctTxt(x.TYLE_PCT); }).join(', ') + ' — tổng ' + f.num(tong) + ' SV chưa đăng ký.';
            } },
          { khoi: 'DAOTAO.HOCPHAN_KINCHO', viz: 'table', title: 'Học phần sắp kín chỗ (lấp đầy từ 95%)', span: 6, limit: 10,
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].HOCKY_DANGKY + ' · cân nhắc mở thêm lớp' : ''; },
            columns: [
              { col: 'MA_HP', label: 'Mã HP', fmt: 'text', title: 'TEN_HP' }, { col: 'TEN_HP', label: 'Học phần', fmt: 'text' },
              { col: 'SO_LOP', label: 'Số lớp', fmt: 'num' }, { col: 'SISO_DUKIEN', label: 'Sĩ số KH', fmt: 'num' },
              { col: 'SV_DANGKY', label: 'Đã ĐK', fmt: 'num', bar: true },
              { col: 'CHO_CON_LAI', label: 'Còn chỗ', fmt: 'num', status: function (r) { var c = n(r.CHO_CON_LAI); return [c === 0 ? 'crit' : 'warn', c === 0 ? 'Hết chỗ' : String(c)]; } },
              { col: 'KHOA_QUANLY_HP', label: 'Khoa quản lý', fmt: 'text' }
            ], nguon: 'Lớp chính của học kỳ đăng ký (không gồm khóa luận / đồ án tốt nghiệp / thực tập ngoài trường)', empty: 'Chưa có học phần nào lấp đầy từ 95% sĩ số kế hoạch.',
            def: 'Gộp các lớp chính đang mở của từng học phần: tổng SV đăng ký hiệu lực ÷ tổng sĩ số kế hoạch ≥ 95% và tổng sĩ số kế hoạch từ 30. Xếp theo số chỗ còn lại ít nhất (tối đa 30 học phần). Chỉ có ý nghĩa trong thời gian đăng ký: sau khi chốt lớp trường thường sửa sĩ số kế hoạch về đúng số thực tế nên lớp nào cũng "đầy".',
            insight: function (r, f) { var het = r.filter(function (x) { return n(x.CHO_CON_LAI) === 0; }).length; return het ? het + ' học phần đã hết chỗ ở mọi lớp chính.' : ''; } }
        ]
      },
      {
        title: 'Xu hướng theo học kỳ', note: 'mọi học kỳ có từ 100 lớp — không theo bộ lọc học kỳ',
        blocks: [
          { khoi: 'DAOTAO.XUHUONG_HOCKY', viz: 'bar', title: 'Sinh viên đăng ký học theo học kỳ', span: 5, x: 'HOC_KY_NHAN',
            y: [{ col: 'SO_SV_DANGKY', label: 'SV đăng ký', fmt: 'num' }], fmt: 'num',
            tipCols: [{ col: 'LOP_MO', label: 'Lớp mở' }, { col: 'LUOT_HOCPHAN', label: 'Lượt học phần' }, { col: 'TONG_TINCHI', label: 'Tổng tín chỉ' }, { col: 'TC_BINHQUAN_SV', label: 'TC / SV', fmt: 'dec2' }],
            nguon: NGUON_LOP, def: 'Cùng định nghĩa với các ô tổng quan, tính cho từng học kỳ. Học kỳ ghi "(đang đăng ký)" chưa chốt — số còn tăng đến khi kết thúc đợt.' },
          { khoi: 'DAOTAO.XUHUONG_HOCKY', viz: 'table', title: 'Quy mô đào tạo theo học kỳ', span: 7,
            columns: [
              { col: 'HOC_KY_NHAN', label: 'Học kỳ', fmt: 'text' }, { col: 'LOP_MO', label: 'Lớp mở', fmt: 'num' }, { col: 'LOP_HUY', label: 'Lớp hủy', fmt: 'num' },
              { col: 'SO_SV_DANGKY', label: 'SV đăng ký', fmt: 'num', bar: true }, { col: 'LUOT_HOCPHAN', label: 'Lượt HP', fmt: 'num' },
              { col: 'TONG_TINCHI', label: 'Tổng TC', fmt: 'num' }, { col: 'TC_BINHQUAN_SV', label: 'TC/SV', fmt: 'dec2' }, { col: 'LUOT_RUT_HP', label: 'Lượt rút', fmt: 'num' }
            ], nguon: NGUON_LOP,
            def: 'Lớp theo khoa quản lý học phần; sinh viên, tín chỉ, rút học phần theo khoa quản lý chương trình của sinh viên. Học kỳ hè (hè) quy mô nhỏ, không so trực tiếp với học kỳ chính. Học kỳ "(đang đăng ký)" chưa chốt nên nhận xét không so với kỳ này.',
            insight: function (r, f) {
              var c = r.filter(function (x) { return !/hè/.test(x.HOC_KY_NHAN || '') && n(x.DANG_DANGKY) !== 1; }); if (c.length < 2) return '';
              var a = c[c.length - 2], b = c[c.length - 1];
              return 'Tín chỉ bình quân / SV: ' + f.dec(a.TC_BINHQUAN_SV, 2) + ' (' + a.HOCKY + ') → ' + f.dec(b.TC_BINHQUAN_SV, 2) + ' (' + b.HOCKY + ').';
            } }
        ]
      },
      {
        title: 'Cơ cấu lớp học phần & khối lượng đăng ký',
        blocks: [
          { khoi: 'DAOTAO.PHANBO_SISO', viz: 'bar', title: 'Phân bố lớp theo sĩ số hiệu lực', span: 4, x: 'NHOM_SISO',
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            y: [{ col: 'SO_LOP', label: 'Số lớp', fmt: 'num' }], fmt: 'num',
            tipCols: [{ col: 'SO_LOP_CHINH', label: 'Trong đó lớp chính' }, { col: 'LUOT_SV', label: 'Lượt SV' }],
            nguon: NGUON_LOP, empty: RONG_KY, def: 'Lớp mở (không gồm lớp hủy) nhóm theo số sinh viên đăng ký hiệu lực. Nhóm 1–14 gồm cả lớp khóa luận, đồ án, thực tập và lớp học lại có sĩ số nhỏ theo kế hoạch.',
            insight: function (r, f) { var t = r.reduce(function (a, x) { return a + n(x.SO_LOP); }, 0), big = r.filter(function (x) { return n(x.THUTU) >= 5; }).reduce(function (a, x) { return a + n(x.SO_LOP); }, 0); return t ? f.num(big) + ' / ' + f.num(t) + ' lớp (' + pctTxt(100 * big / t) + ') có từ 50 SV trở lên.' : ''; } },
          { khoi: 'DAOTAO.HINHTHUCHOC', viz: 'donut', title: 'Cơ cấu lớp theo hình thức học', span: 4, label: 'NHOM', value: 'SO_LOP', fmt: 'num',
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            tipCols: [{ col: 'LUOT_SV', label: 'Lượt SV' }, { col: 'TYLE_LOP_PCT', label: 'Tỷ lệ lớp', fmt: 'pct' }],
            nguon: 'Hình thức học của lớp (TKB_HINHTHUCHOC)', empty: RONG_KY,
            def: 'Gom theo mã hình thức học: LT/TL = lý thuyết; TH… = thực hành tại trường (gồm 50% e-learning); …OUT = thực hành / thực tập ngoài trường; ELN/OL = e-learning, online; ĐAMH/BTL, KLTN, DATN = đồ án môn học, khóa luận, đồ án tốt nghiệp.' },
          { khoi: 'DAOTAO.PHANBO_TINCHI_SV', viz: 'bar', title: 'Sinh viên theo số tín chỉ đăng ký', span: 4, x: 'KHOANG_TC',
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            y: [{ col: 'SO_SV', label: 'Số sinh viên', fmt: 'num' }], fmt: 'num',
            tipCols: [{ col: 'TYLE_PCT', label: 'Tỷ lệ', fmt: 'pct' }, { col: 'DUOI_TOITHIEU_KEHOACH', label: 'Dưới mức tối thiểu của kế hoạch' }],
            nguon: NGUON_DK, empty: RONG_DK,
            def: 'Số tín chỉ đăng ký hiệu lực của từng sinh viên trong học kỳ. "Dưới mức tối thiểu" so với số tín chỉ tối thiểu của kế hoạch đăng ký của SV — SV năm cuối chỉ còn thực tập / khóa luận nên là chỉ báo tham khảo.',
            insight: function (r, f) { var t = r.reduce(function (a, x) { return a + n(x.SO_SV); }, 0), mid = r.filter(function (x) { return n(x.THUTU) === 4 || n(x.THUTU) === 5; }).reduce(function (a, x) { return a + n(x.SO_SV); }, 0), lo = r.reduce(function (a, x) { return a + n(x.DUOI_TOITHIEU_KEHOACH); }, 0); return t ? pctTxt(100 * mid / t) + ' SV đăng ký 16–21 tín chỉ; ' + f.num(lo) + ' SV dưới mức tối thiểu của kế hoạch.' : ''; } }
        ]
      },
      {
        title: 'Số tín chỉ đăng ký của sinh viên',
        note: 'theo học kỳ, khoa, hệ ở trên và ô Đợt học bên phải; nút tải Excel xuất đúng phần đang lọc',
        loc: { code: 'DOT', loai: 'DAOTAO.DOT', label: 'Đợt học', all: 'Tất cả các đợt trong học kỳ' },
        blocks: [
          { khoi: 'DAOTAO.TINCHI_CHITIET', viz: 'bar', title: 'Số sinh viên theo từng mức tín chỉ đăng ký', span: 12, x: 'MUC_TC', height: 260,
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            y: [{ col: 'SO_SV', label: 'Số sinh viên', fmt: 'num' }], fmt: 'num', drill: false,
            tipCols: [{ col: 'TYLE_PCT', label: 'Tỷ lệ', fmt: 'pct' }, { col: 'LUYKE_SV', label: 'Lũy kế từ 0 TC' }, { col: 'DUOI_TOITHIEU_KEHOACH', label: 'Dưới mức tối thiểu của kế hoạch' }, { col: 'VUOT_TOIDA_KEHOACH', label: 'Vượt mức tối đa của kế hoạch' }],
            nguon: NGUON_DK, empty: RONG_DK,
            def: 'Mỗi cột = số sinh viên có tổng số tín chỉ đăng ký hiệu lực (trừ học phần đã rút) đúng bằng mức đó trong học kỳ. Tín chỉ lấy theo chương trình đào tạo của SV (không có thì theo học phần). Học phần 0 tín chỉ (GDTC, GDQP…) không cộng vào.',
            insight: function (r, f) { var t = r.reduce(function (a, x) { return a + n(x.SO_SV); }, 0); if (!t) return ''; var m = maxBy(r, 'SO_SV'); return f.num(t) + ' SV có đăng ký; nhiều nhất ở mức ' + m.MUC_TC + ' (' + f.num(m.SO_SV) + ' SV, ' + pctTxt(m.TYLE_PCT) + '). Xem danh sách từng SV ở bảng dưới.'; } },
          { khoi: 'DAOTAO.DS_SV_TINCHI', viz: 'table', title: 'Danh sách sinh viên theo số tín chỉ đăng ký', span: 12, limit: 20, drill: false,
            locKhoang: { col: 'SO_TC', label: 'Số tín chỉ', nhanh: [['12 TC', 12, 12], ['4–6 TC', 4, 6], ['Dưới 10 TC', 0, 9], ['10–14 TC', 10, 14], ['Từ 25 TC', 25, '']] },
            subtitleFn: function (r, f) { return (r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY + ' · ' : '') + f.num(r.length) + ' sinh viên'; },
            columns: [
              { col: 'MA_SV', label: 'Mã SV', fmt: 'text' }, { col: 'HO_TEN', label: 'Họ tên', fmt: 'text' }, { col: 'LOP_QL', label: 'Lớp', fmt: 'text' },
              { col: 'KHOA_QL', label: 'Khoa quản lý', fmt: 'text' }, { col: 'CHUONGTRINH', label: 'Chương trình đào tạo', fmt: 'text' },
              { col: 'SO_HP', label: 'Số HP', fmt: 'num' }, { col: 'SO_TC', label: 'Số TC', fmt: 'num' },
              { col: 'TC_TOITHIEU', label: 'TC tối thiểu', fmt: 'num' }, { col: 'TC_TOIDA', label: 'TC tối đa', fmt: 'num' },
              { col: 'SO_VOI_KEHOACH', label: 'So với kế hoạch', fmt: 'text', status: function (r) { return r.SO_VOI_KEHOACH === 'Dưới tối thiểu' ? ['warn', r.SO_VOI_KEHOACH] : r.SO_VOI_KEHOACH === 'Vượt tối đa' ? ['crit', r.SO_VOI_KEHOACH] : r.SO_VOI_KEHOACH ? ['good', r.SO_VOI_KEHOACH] : null; } }
            ],
            nguon: NGUON_DK, empty: RONG_DK,
            def: 'Mỗi dòng 1 sinh viên có đăng ký học trong học kỳ: số học phần, tổng tín chỉ đăng ký hiệu lực (trừ học phần đã rút), mức tối thiểu / tối đa của kế hoạch đăng ký. Gõ khoảng "từ … đến …" hoặc bấm nút nhanh để lọc; ô "Tìm trong bảng" tìm theo mã, tên, lớp, khoa.' },
          { khoi: 'DAOTAO.DS_SV_CHUA_DK', viz: 'table', title: 'Danh sách sinh viên đang học chưa đăng ký học', span: 12, limit: 20, drill: false,
            subtitleFn: function (r, f) { return (r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY + ' · ' : '') + f.num(r.length) + ' sinh viên chưa có đăng ký'; },
            columns: [
              { col: 'MA_SV', label: 'Mã SV', fmt: 'text' }, { col: 'HO_TEN', label: 'Họ tên', fmt: 'text' }, { col: 'LOP_QL', label: 'Lớp', fmt: 'text' },
              { col: 'KHOA_HOC', label: 'Khóa', fmt: 'text' }, { col: 'KHOA_QL', label: 'Khoa quản lý', fmt: 'text' }, { col: 'CHUONGTRINH', label: 'Chương trình đào tạo', fmt: 'text' }
            ],
            nguon: 'Hồ sơ người học (CORE_PERSON_STUDY, trạng thái Đang học, lớp hiện tại), đăng ký của sinh viên (DANGKY_SINHVIEN_LOPHOCPHAN) trừ rút học phần', empty: 'Không có sinh viên đang học nào chưa đăng ký trong phạm vi đang chọn.',
            def: 'Sinh viên đang học (trạng thái tại thời điểm xem, khóa nhập học không sau năm học đang xem) không có đăng ký hiệu lực nào trong học kỳ — hoặc trong đợt học nếu chọn ở ô "Đợt học". Cùng cách đếm ô "SV đang học chưa đăng ký" ở đầu trang. Xem học kỳ đã qua: SV đã tốt nghiệp / thôi học sau đó không có trong danh sách. Khoa / hệ theo chương trình đào tạo của SV. Ô "Tìm trong bảng" tìm theo mã, tên, lớp, khoa.' }
        ]
      },
      {
        title: 'Theo khoa',
        blocks: [
          { khoi: 'DAOTAO.LOP_THEOKHOA', viz: 'table', title: 'Lớp học phần theo khoa quản lý học phần', span: 7, limit: 18,
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            columns: [
              { col: 'DONVI_TEN', label: 'Khoa', fmt: 'text' }, { col: 'SO_LOP_MO', label: 'Lớp mở', fmt: 'num', bar: true },
              { col: 'SO_HOCPHAN', label: 'Học phần', fmt: 'num' }, { col: 'LUOT_SV', label: 'Lượt SV', fmt: 'num' },
              { col: 'SISO_TB_LOPCHINH', label: 'Sĩ số TB', fmt: 'dec1' },
              { col: 'TYLE_LAPDAY_PCT', label: 'Lấp đầy', fmt: 'pct', status: function (r) { var p = n(r.TYLE_LAPDAY_PCT); return [p >= 80 ? 'good' : p >= 60 ? 'warn' : 'crit', pctTxt(p)]; } },
              { col: 'SO_LOP_HUY', label: 'Lớp hủy', fmt: 'num' }, { col: 'LOP_NHO_DUOI15SV', label: 'Lớp chính <15 SV', fmt: 'num' }
            ], nguon: NGUON_LOP, empty: RONG_KY,
            def: 'Khoa = khoa quản lý học phần (đơn vị phụ trách giảng dạy). Khoa Cơ bản quản lý học phần đại cương ghép lớp lớn nên sĩ số TB cao — không so trực tiếp với khoa chuyên ngành.',
            insight: function (r, f) { if (!r.length) return ''; var m = maxBy(r, 'SO_LOP_MO'), t = r.reduce(function (a, x) { return a + n(x.SO_LOP_MO); }, 0); return m.DONVI_TEN + ' tổ chức nhiều lớp nhất: ' + f.num(m.SO_LOP_MO) + ' lớp (' + pctTxt(100 * n(m.SO_LOP_MO) / (t || 1)) + ').'; } },
          { khoi: 'DAOTAO.DANGKY_THEOKHOA_SV', viz: 'hbar', title: 'Sinh viên đăng ký học theo khoa', span: 5, label: 'KHOA_QUANLY_SV',
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            y: [{ col: 'SO_SV_DANGKY', label: 'SV đăng ký', fmt: 'num' }], fmt: 'num', limit: 18,
            tipCols: [{ col: 'TONG_TINCHI', label: 'Tổng tín chỉ' }, { col: 'TC_BINHQUAN_SV', label: 'TC / SV', fmt: 'dec2' }, { col: 'LUOT_RUT_HP', label: 'Lượt rút HP' }],
            nguon: NGUON_DK, empty: RONG_DK,
            def: 'Khoa = khoa / viện quản lý chương trình đào tạo của sinh viên. Sinh viên học 2 chương trình thuộc 2 khoa được tính ở cả hai khoa. Chương trình do đơn vị không phải khoa/viện quản lý (vd phòng đào tạo) gộp vào "Đơn vị khác".' }
        ]
      },
      {
        title: 'Lịch giảng dạy & phòng học',
        blocks: [
          { khoi: 'DAOTAO.TKB_THEOTUAN', viz: 'area', title: 'Buổi học theo tuần', span: 7, x: 'TUAN_BAT_DAU',
            y: [{ col: 'SO_BUOI', label: 'Buổi học', fmt: 'num' }], fmt: 'num',
            tipCols: [{ col: 'SO_LOP', label: 'Lớp có lịch' }, { col: 'SO_TIET', label: 'Số tiết' }, { col: 'SO_PHONG', label: 'Phòng sử dụng' }],
            subtitleFn: function (r, f) { var x = r[0]; if (!x || !n(x.SO_BUOI_NGOAI_DAI)) return ''; return 'Không vẽ ' + Number(x.SO_BUOI_NGOAI_DAI).toLocaleString('vi-VN') + ' / ' + Number(x.SO_BUOI_HOCKY).toLocaleString('vi-VN') + ' buổi (' + pctTxt(100 * n(x.SO_BUOI_NGOAI_DAI) / (n(x.SO_BUOI_HOCKY) || 1)) + ') nằm ngoài khung năm học hoặc ở tuần lẻ tẻ (< 3 buổi)'; },
            nguon: 'Thời khóa biểu gốc (TKB_THOIGIANHOC, TKB_LICHHOC)', empty: RONG_KY,
            def: 'Mỗi lịch học lặp hằng tuần trong khoảng ngày của lớp; tuần tính từ thứ Hai. Theo thời khóa biểu gốc, chưa trừ buổi nghỉ / bù. Đã đối chiếu điểm danh một tuần: 99,7% buổi khớp. Dải tuần vẽ từ mốc 2% ngày bắt đầu đến tuần muộn hơn giữa mốc 98% ngày kết thúc và tuần cuối (trong khung năm học, đến 30/09 năm sau) còn ≥ 3 buổi — cùng khung với trang Nhân sự / Cá nhân. Không vẽ buổi nằm ngoài khung năm học hoặc ở tuần lẻ tẻ (< 3 buổi; một số lớp nhập ngày lệch cả năm); số buổi này ghi ở dòng phụ, nên tổng các tuần nhỏ hơn số buổi cả học kỳ ở bảng phòng học một chút.',
            insight: function (r, f) { if (!r.length) return ''; var m = maxBy(r, 'SO_BUOI'); return 'Tuần cao điểm từ ' + m.TUAN_BAT_DAU + ': ' + f.num(m.SO_BUOI) + ' buổi, ' + f.num(m.SO_LOP) + ' lớp, ' + f.num(m.SO_PHONG) + ' phòng.'; } },
          { khoi: 'DAOTAO.PHONGHOC_TOANHA', viz: 'table', title: 'Sử dụng phòng học theo tòa nhà', span: 5, limit: 20,
            columns: [
              { col: 'TOA_NHA', label: 'Tòa nhà', fmt: 'text' }, { col: 'SO_PHONG_CO_LICH', label: 'Phòng có lịch', fmt: 'num' },
              { col: 'SO_PHONG_HOATDONG', label: 'Phòng hoạt động', fmt: 'num' }, { col: 'SO_BUOI_HOCKY', label: 'Buổi học', fmt: 'num', bar: true },
              { col: 'BUOI_TB_MOI_PHONG', label: 'Buổi / phòng', fmt: 'dec1' }
            ], nguon: 'Phòng học, tòa nhà (TKB_PHONGHOC, TKB_TOANHA) và thời khóa biểu', empty: RONG_KY,
            def: 'Buổi học cả học kỳ đặt ở các phòng của tòa nhà. Phòng hoạt động = phòng không đánh dấu "không sử dụng" (có thể nhỏ hơn số phòng có lịch nếu phòng đã ngừng vẫn được xếp lịch).',
            insight: function (r, f) { var x = r.filter(function (y) { return y.SO_PHONG_HOATDONG !== null && y.SO_PHONG_HOATDONG !== undefined; }); var cl = x.reduce(function (a, y) { return a + n(y.SO_PHONG_CO_LICH); }, 0), hd = x.reduce(function (a, y) { return a + n(y.SO_PHONG_HOATDONG); }, 0), cx = r.filter(function (y) { return y.SO_PHONG_HOATDONG === null || y.SO_PHONG_HOATDONG === undefined; })[0]; return f.num(cl) + ' phòng có lịch / ' + f.num(hd) + ' phòng hoạt động' + (cx ? '; ' + f.num(cx.SO_BUOI_HOCKY) + ' buổi chưa xếp phòng.' : '.'); } }
        ]
      },
      {
        title: 'Lớp học phần cần xử lý',
        blocks: [
          { khoi: 'DAOTAO.CANHBAO_LOP', viz: 'table', title: 'Danh sách lớp cần rà soát', span: 12, limit: 15,
            subtitleFn: function (r) { if (!r.length) return ''; var c = {}; r.forEach(function (x) { c[x.MUC] = (c[x.MUC] || 0) + 1; }); return [c[1] ? c[1] + ' lớp hủy còn SV' : '', c[2] ? c[2] + ' lớp có SV chưa phân GV' : '', c[3] ? c[3] + ' lớp không có SV chưa hủy' : '', c[4] ? c[4] + ' lớp chính dưới 15 SV' : ''].filter(Boolean).join(' · ') + (r.length >= 200 ? ' (hiện tối đa 200 lớp)' : ''); },
            columns: [
              { col: 'LOAI_CANHBAO', label: 'Vấn đề', status: function (r) { var m = n(r.MUC); return [m <= 2 ? 'crit' : m === 3 ? 'warn' : 'info', r.LOAI_CANHBAO || '–']; } },
              { col: 'MALOP', label: 'Mã lớp', fmt: 'text', title: 'TENLOP' }, { col: 'TENLOP', label: 'Tên lớp', fmt: 'text' },
              { col: 'KHOA_QUANLY_HP', label: 'Khoa quản lý HP', fmt: 'text' }, { col: 'HINHTHUC', label: 'Hình thức', fmt: 'text' },
              { col: 'SISO_DUKIEN', label: 'Sĩ số KH', fmt: 'num' }, { col: 'SO_SV_DANGKY', label: 'SV hiệu lực', fmt: 'num' },
              { col: 'GIANGVIEN', label: 'Giảng viên', fmt: 'text' }
            ], nguon: NGUON_LOP, empty: 'Không có lớp nào cần rà soát trong phạm vi đang chọn.',
            def: 'Theo mức ưu tiên: (1) lớp đã hủy nhưng còn SV đăng ký hiệu lực; (2) lớp có SV, có lịch học nhưng chưa phân giảng viên (theo đủ 3 nguồn phân công giảng viên của hệ thống); (3) lớp không có SV nào mà chưa hủy — lớp chính, hoặc lớp con đã được xếp lịch học (chiếm lịch / phòng); (4) lớp chính có 1–14 SV dù sĩ số kế hoạch từ 15. Không gồm khóa luận / đồ án tốt nghiệp (không xếp lịch, sĩ số nhỏ theo thiết kế); mục (3), (4) không gồm thực tập ngoài trường. Giảng viên lấy bằng hàm của hệ thống. Tối đa 200 lớp.' }
        ]
      }
    ]
  });
})();
