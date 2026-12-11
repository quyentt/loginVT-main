/* Dashboard Quy mô & biến động người học (vai trò ApisSinhVien, QLSV, DSNHTT, THTTQSNH, QDNH). Dữ liệu: AICREATE_DB_NGUOIHOC (chỉ đọc). 2026-12-11 (sửa theo phản biện lần 2) */
(function () {
  var NGUON = 'Hồ sơ học hiện hành, ngành chính (CORE_PERSON_STUDY) — cùng định nghĩa màn "Tổng hợp tình trạng quân số"';
  var NGUON_QD = 'Quyết định người học (QLSV_QUYETDINH) theo ngày quyết định';
  var EMPTY = 'Không có người học trong phạm vi đang chọn (khoa không quản lý chương trình đào tạo nào, ví dụ Khoa Cơ bản).';
  var MAU_TT = { 'Đang học': '#257de0', 'Tốt nghiệp': '#00b894', 'Buộc thôi học': '#dc3c3d', 'Thôi học': '#f47230', 'Nghỉ học tạm thời': '#f2a600', 'Chuyển trường đi': '#6a4ce2', 'Không xác định': '#9aa5b1' };
  var GHI_CHU_QD209 = 'QĐ 209/QĐ-ĐHCNĐA (25/05/2024) nhập loại "thôi học" nhưng 217 sinh viên trong đó có trạng thái "Buộc thôi học"';
  function n(v) { return Number(v) || 0; }
  function pctTxt(v) { return (Math.round(n(v) * 10) / 10).toString().replace('.', ',') + '%'; }
  function sum(rows, col) { return rows.reduce(function (a, x) { return a + n(x[col]); }, 0); }
  function cungKy(col) { return function (r, f) { return 'Cùng kỳ: ' + f.num(r[col]); }; }
  function namHtBatDau() { var d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; }
  function bo(t) { t = String(t || '').replace(/^Quyết định\s*/i, ''); return t.charAt(0).toUpperCase() + t.slice(1); }
  function tyLe(col, crit, warn) { return function (r) { if (r[col] === null || r[col] === undefined || r[col] === '') return null; var p = n(r[col]); return [p >= crit ? 'crit' : p >= warn ? 'warn' : 'good', pctTxt(p)]; }; }

  AIDB.register({
    key: 'NGUOIHOC',
    title: 'Quy mô & biến động người học',
    subtitle: 'Sinh viên đang học, nhập học mới, tốt nghiệp, thôi học, bảo lưu và quyết định người học',
    filters: ['NAMHOC', 'DONVI', 'HE'],
    filterNote: 'Khoa = khoa quản lý chương trình đào tạo của sinh viên (Khoa Cơ bản không quản lý chương trình nên không có người học; Phòng QLĐT và ĐBCL quản lý chương trình Bổ sung kiến thức, 8 học viên). Năm học áp cho nhập học mới, biến động và quyết định; các số "hiện tại" là ảnh chụp lúc xem.',
    footer: 'Số "hiện tại" tính theo hồ sơ học hiện hành, ngành chính — cùng định nghĩa màn "Tổng hợp tình trạng quân số" (PKG_HOSOHOCVIEN_QUANSO.LayQuanSoTheoLop, đã đối chiếu khớp từng khoa). Biến động đếm số người trong quyết định theo ngày quyết định, năm học tính 01/08–31/07; riêng tốt nghiệp tính theo năm học của học kỳ (đợt xét) gắn với quyết định (QĐ ký cuối tháng 8 thuộc năm học vừa kết thúc) — trùng trang Tốt nghiệp. Hệ thống có người học từ khóa 9 (2018); quyết định thôi học / buộc thôi học có từ năm học 2020-2021, nghỉ học tạm thời từ 2019-2020, công nhận tốt nghiệp từ 2022-2023 (QĐ đầu tiên ngày 30/12/2022). Màn "Quản lý đa ngành / nhiều QHHT" đếm cả dòng lịch sử "Đang học" của người đã tốt nghiệp / thôi học nên ra số đang học lớn hơn.',
    sections: [
      {
        blocks: [{
          khoi: 'NGUOIHOC.KPI_QUYMO', viz: 'kpis', nguon: NGUON,
          items: [
            { col: 'DANG_HOC', label: 'Sinh viên đang học', icon: 'users', fmt: 'num', hero: true,
              sub: function (r, f) { return f.num(r.SO_LOP_DANG_HOC) + ' lớp · ' + f.num(r.SO_NGANH_DAI_HOC) + ' ngành ĐH' + (n(r.SO_NGANH_THAC_SI) > 0 ? ' · ' + f.num(r.SO_NGANH_THAC_SI) + ' ngành ThS' : ''); },
              def: 'Số người (không trùng) có hồ sơ học hiện hành, ngành chính, trạng thái "Đang học" tại thời điểm xem — cùng cách tính màn "Tổng hợp tình trạng quân số". Lớp = lớp quản lý đang có sinh viên đang học. Ngành = mã ngành đào tạo đang có sinh viên đang học (đại học mã 7xxxxxx, thạc sĩ mã 8xxxxxx); chương trình "Bổ sung kiến thức" không tính là ngành.' },
            { col: 'NHAP_HOC_MOI_SS', label: 'Nhập học mới', icon: 'cap', fmt: 'num',
              prev: 'NHAP_HOC_MOI_NAMTRUOC', better: 'up', prevLabel: 'so với năm học trước',
              sub: function (r, f) {
                if (n(r.NHAP_HOC_MOI_NAMTRUOC) === 0) return 'Năm học ' + r.NAM_HOC + (r.NHAP_HOC_THEO_HE ? ' · ' + r.NHAP_HOC_THEO_HE : '') + ' · năm trước chưa có khóa để so sánh';
                return 'Năm trước ' + f.num(r.NHAP_HOC_MOI_NAMTRUOC) + (r.NHAP_HOC_HE_MOI ? ' · chưa tính ' + r.NHAP_HOC_HE_MOI + ' (năm trước chưa có trên hệ thống)' : '');
              },
              def: 'Số người có hồ sơ học thuộc khóa có năm nhập học = năm đầu của năm học đang chọn (mọi trạng thái — kể cả người đã thôi học sau đó). So sánh cùng loại: chỉ tính các hệ có người nhập học ở cả năm trước (hiện là đại học chính quy, khớp trang Tuyển sinh: khóa 17 3.873 so với khóa 16 6.433, giảm 39,8%). Học viên thạc sĩ khóa 6 và Bổ sung kiến thức (năm trước chưa có trên hệ thống) ghi riêng ở dòng phụ; tổng nhập học mọi hệ xem ở biểu đồ "theo năm học". Không tính thí sinh trúng tuyển chưa nhập học. Không dùng QĐ nhập trường vì khóa 17 chưa có QĐ nhập trường.' },
            { col: 'NGHI_TAM_THOI', label: 'Đang bảo lưu', icon: 'clock', fmt: 'num', tone: ['#fff4d6', '#8a5a00'],
              sub: 'Trạng thái nghỉ học tạm thời',
              def: 'Số người có hồ sơ học hiện hành ở trạng thái "Nghỉ học tạm thời" (bảo lưu kết quả học tập) — khớp màn "Tổng hợp tình trạng quân số".' },
            { col: 'TOT_NGHIEP_LUYKE', label: 'Đã tốt nghiệp (lũy kế)', icon: 'award', fmt: 'num', tone: ['#e3f7ef', '#00795e'],
              sub: 'Từ khóa 9 (2018) trở đi',
              def: 'Số người đang ở trạng thái "Tốt nghiệp"; khớp đúng tổng số người trong các QĐ công nhận tốt nghiệp (QĐ đầu tiên ngày 30/12/2022). Hệ thống chỉ có người học từ khóa 9 (2018) — các khóa trước không có trên hệ thống.' },
            { col: 'THOI_HOC_LUYKE', label: 'Đã thôi học (lũy kế)', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return 'Tự thôi ' + f.num(r.THOI_HOC_TU_NGUYEN_LUYKE) + ' · buộc thôi ' + f.num(r.BUOC_THOI_HOC_LUYKE); },
              def: 'Số người đang ở trạng thái "Thôi học" hoặc "Buộc thôi học" (từ khóa 9). Ô này tách thôi học / buộc thôi học theo TRẠNG THÁI hồ sơ; biểu đồ theo năm học tách theo LOẠI quyết định nên hai cách tách lệch nhau: ' + GHI_CHU_QD209 + '. Tổng gộp hai loại thì khớp.' },
            { col: 'TONG_HOSO', label: 'Tổng hồ sơ', icon: 'file', fmt: 'num',
              sub: function (r, f) { return pctTxt(r.TY_LE_DANG_HOC_PCT) + ' đang học · ' + f.num(r.CHUYEN_TRUONG_DI) + ' chuyển đi'; },
              def: 'Mọi người có hồ sơ học hiện hành (ngành chính) trên hệ thống, mọi trạng thái: đang học, bảo lưu, tốt nghiệp, thôi học, buộc thôi học, chuyển trường đi.' }
          ]
        }]
      },
      {
        title: 'Biến động trong năm học', note: 'ô số: số người trong quyết định ban hành từ 01/08 đến hôm nay, so với cùng kỳ năm học trước; riêng tốt nghiệp tính theo năm học của học kỳ (đợt xét) gắn với quyết định',
        blocks: [
          {
            khoi: 'NGUOIHOC.KPI_BIENDONG', viz: 'kpis', nguon: NGUON_QD, hero: false,
            def: 'Số người (không trùng) trong các quyết định cùng loại có ngày quyết định từ 01/08 của năm học đang chọn đến hôm nay (năm học đã qua: đến 31/07). Cùng kỳ = cùng khoảng ngày lùi 12 tháng. Riêng công nhận tốt nghiệp: QĐ thuộc năm học của học kỳ (đợt xét) gắn với quyết định (QĐ chưa gắn học kỳ thì theo ngày ký, 01/09–31/08), ký đến hôm nay — trùng trang Tốt nghiệp và Công tác SV; nhiều hay ít so với cùng kỳ phụ thuộc thời điểm ký QĐ của từng đợt. Thôi học / buộc thôi học tách theo loại quyết định. Lọc khoa / hệ theo hồ sơ học hiện hành của người trong quyết định.',
            items: [
              { col: 'TN_KY_NAY', label: 'Công nhận tốt nghiệp', icon: 'award', fmt: 'num', tone: ['#e3f7ef', '#00795e'],
                prev: 'TN_CUNG_KY', prevLabel: 'so với cùng kỳ (phụ thuộc đợt ký QĐ)',
                sub: function (r) { return r.NAM_HOC_TN ? 'Đợt xét năm học ' + r.NAM_HOC_TN + ', QĐ ký đến hôm nay' : 'Kỳ ' + r.KHOANG_THOI_GIAN; } },
              { col: 'THOI_KY_NAY', label: 'Thôi học (tự nguyện)', icon: 'back', fmt: 'num', tone: ['#fdeee5', '#b4501a'],
                prev: 'THOI_CUNG_KY', better: 'down', prevLabel: 'so với cùng kỳ', sub: cungKy('THOI_CUNG_KY') },
              { col: 'BTH_KY_NAY', label: 'Buộc thôi học', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
                prev: 'BTH_CUNG_KY_SS', better: 'down', prevLabel: 'so với cùng kỳ',
                sub: function (r, f) { return n(r.BTH_KY_NAY) > 0 ? 'Cùng kỳ: ' + f.num(r.BTH_CUNG_KY) : 'Chưa có QĐ trong kỳ · cùng kỳ: ' + f.num(r.BTH_CUNG_KY) + (r.NGAY_QD_BTH_GAN_NHAT ? ' · QĐ gần nhất ' + r.NGAY_QD_BTH_GAN_NHAT : ''); },
                def: 'Số người trong QĐ buộc thôi học ban hành trong kỳ. QĐ buộc thôi học ban hành theo đợt xét kết quả học tập, nên đầu năm học có thể chưa có — khi đó không so sánh % với cùng kỳ.' },
              { col: 'NGHI_KY_NAY', label: 'Nghỉ học tạm thời', icon: 'clock', fmt: 'num', tone: ['#fff4d6', '#8a5a00'],
                prev: 'NGHI_CUNG_KY', better: 'down', prevLabel: 'so với cùng kỳ', sub: cungKy('NGHI_CUNG_KY') },
              { col: 'QUAYLAI_KY_NAY', label: 'Quay trở lại học tập', icon: 'login', fmt: 'num', tone: ['#e8f1fc', '#1e5fae'],
                prev: 'QUAYLAI_CUNG_KY', better: 'up', prevLabel: 'so với cùng kỳ', sub: cungKy('QUAYLAI_CUNG_KY') },
              { col: 'CHUYENDI_KY_NAY', label: 'Chuyển trường đi', icon: 'home', fmt: 'num',
                prev: 'CHUYENDI_CUNG_KY', better: 'down', prevLabel: 'so với cùng kỳ',
                sub: function (r, f) { return 'Cùng kỳ: ' + f.num(r.CHUYENDI_CUNG_KY) + ' · chuyển đến ' + f.num(r.CHUYENDEN_KY_NAY); } }
            ]
          },
          { khoi: 'NGUOIHOC.BIENDONG_THANG', viz: 'bar', title: 'Tốt nghiệp, rời học, bảo lưu và quay lại học theo tháng', span: 12, x: 'THANG', fmt: 'num', height: 250,
            subtitleFn: function (r) { return r.length ? '12 tháng ' + r[0].THANG + ' – ' + r[r.length - 1].THANG + ' · số người trong quyết định ban hành trong tháng' : ''; },
            empty: EMPTY,
            y: [{ col: 'TOT_NGHIEP', label: 'Công nhận tốt nghiệp', color: '#00b894' }, { col: 'ROI_HOC', label: 'Thôi học / buộc thôi / chuyển đi', color: '#dc3c3d' },
                { col: 'NGHI_TAM_THOI', label: 'Nghỉ học tạm thời', color: '#f2a600' }, { col: 'QUAY_LAI', label: 'Quay trở lại học tập', color: '#257de0' }],
            tipCols: [{ col: 'THOI_HOC', label: 'Trong đó thôi học', fmt: 'num' }, { col: 'BUOC_THOI_HOC', label: 'Trong đó buộc thôi học', fmt: 'num' }, { col: 'CHUYEN_TRUONG_DI', label: 'Trong đó chuyển trường đi', fmt: 'num' }, { col: 'CHUYEN_TRUONG_DEN', label: 'Chuyển trường đến', fmt: 'num' }],
            nguon: NGUON_QD,
            def: 'Số người (không trùng trong tháng) trong các QĐ công nhận tốt nghiệp, thôi học + buộc thôi học + chuyển trường đi, nghỉ học tạm thời, quay trở lại học tập có ngày quyết định trong tháng. Năm học đang diễn ra: 12 tháng đến tháng hiện tại; chọn năm học đã qua: 12 tháng 08–07 của năm học đó. Tổng các tháng từ 08 khớp các ô số phía trên (trừ tốt nghiệp: ô số tính theo năm học của đợt xét, biểu đồ này theo tháng ký QĐ). QĐ tốt nghiệp và buộc thôi học ban hành theo đợt nên dồn vào vài tháng.',
            insight: function (r, f) {
              var tn = sum(r, 'TOT_NGHIEP'), roi = sum(r, 'ROI_HOC'); if (!r.length) return '';
              var mx = r.reduce(function (a, x) { return n(x.ROI_HOC) > n(a.ROI_HOC) ? x : a; }, r[0]);
              return '12 tháng: ' + f.num(tn) + ' người được công nhận tốt nghiệp, ' + f.num(roi) + ' người rời học (thôi học ' + f.num(sum(r, 'THOI_HOC')) + ', buộc thôi học ' + f.num(sum(r, 'BUOC_THOI_HOC')) + ', chuyển đi ' + f.num(sum(r, 'CHUYEN_TRUONG_DI')) + ')' +
                (n(mx.ROI_HOC) > 0 ? '; tháng rời học nhiều nhất: ' + mx.THANG + ' (' + f.num(mx.ROI_HOC) + ' người).' : '.');
            } }
        ]
      },
      {
        title: 'Xu hướng qua các năm học',
        blocks: [
          { khoi: 'NGUOIHOC.BIENDONG_NAMHOC', viz: 'bar', title: 'Nhập học mới, tốt nghiệp, rời học và bảo lưu theo năm học', span: 8, x: 'NAM_HOC', fmt: 'num', height: 270,
            subtitle: 'Từ năm học 2022-2023 (năm đầu có đủ dữ liệu tốt nghiệp) đến năm học đang chọn · năm học 01/08–31/07; riêng tốt nghiệp tính theo năm học của học kỳ (đợt xét) gắn với quyết định',
            empty: 'Phạm vi đang chọn không có nhập học hay quyết định nào từ năm học 2022-2023 đến năm học đang chọn (khoa mở sau năm học đó, hoặc khoa không quản lý chương trình đào tạo như Khoa Cơ bản).',
            y: [{ col: 'NHAP_HOC_MOI', label: 'Nhập học mới', color: '#257de0' }, { col: 'TOT_NGHIEP', label: 'Tốt nghiệp', color: '#00b894' },
                { col: 'ROI_HOC', label: 'Thôi học / buộc thôi / chuyển đi', color: '#dc3c3d' }, { col: 'NGHI_TAM_THOI', label: 'Nghỉ học tạm thời', color: '#f2a600' }],
            tipCols: [{ col: 'THOI_HOC', label: 'Trong đó thôi học', fmt: 'num' }, { col: 'BUOC_THOI_HOC', label: 'Trong đó buộc thôi học', fmt: 'num' }, { col: 'CHUYEN_TRUONG_DI', label: 'Trong đó chuyển trường đi', fmt: 'num' }, { col: 'QUAY_LAI', label: 'Quay trở lại học tập', fmt: 'num' }],
            nguon: 'Khóa nhập học (DAOTAO_KHOADAOTAO) + ' + NGUON_QD,
            def: 'Nhập học mới = số người có hồ sơ học thuộc khóa nhập học năm đó (mọi hệ: ĐH, thạc sĩ, bổ sung kiến thức; mọi trạng thái hiện nay; người học 2 chương trình tính 1; năm 2026-2027 gồm cả thạc sĩ khóa 6 và Bổ sung kiến thức). Rời học / nghỉ học tạm thời = số người trong QĐ thôi học + buộc thôi học + chuyển trường đi / nghỉ học tạm thời ban hành trong năm học (01/08–31/07). Tốt nghiệp = số người trong QĐ công nhận tốt nghiệp thuộc năm học của học kỳ (đợt xét) gắn với quyết định (QĐ chưa gắn học kỳ thì theo ngày ký 01/09–31/08) — trùng biểu đồ trang Tốt nghiệp; năm 2022-2023 chỉ còn 22 vì QĐ 596/597 (30/12/2022, 71 SV) gắn đợt xét năm học 2021-2022. Năm học đang diễn ra chỉ tính đến hôm nay. Bắt đầu từ năm học 2022-2023 vì hệ thống chỉ có người học từ khóa 9 (2018) và QĐ tốt nghiệp đầu tiên ngày 30/12/2022 — các năm trước thiếu tốt nghiệp / rời học của khóa cũ. Thôi học / buộc thôi học trong chú thích tách theo loại QĐ: ' + GHI_CHU_QD209 + ', nên năm 2023-2024 "thôi học" cao hơn và "buộc thôi học" thấp hơn khoảng 217 người; cột "Rời học" gộp không bị ảnh hưởng.',
            insight: function (r, f) {
              var full = r.filter(function (x) { return n(x.LA_NAM_DANG_DIEN_RA) === 0; }); if (!full.length) return '';
              var l = full[full.length - 1];
              return 'Năm học ' + l.NAM_HOC + ': nhập học mới ' + f.num(l.NHAP_HOC_MOI) + ', tốt nghiệp ' + f.num(l.TOT_NGHIEP) + ', rời học ' + f.num(l.ROI_HOC) + ' (thôi học ' + f.num(l.THOI_HOC) + ', buộc thôi học ' + f.num(l.BUOC_THOI_HOC) + ', chuyển đi ' + f.num(l.CHUYEN_TRUONG_DI) + ').';
            } },
          { khoi: 'NGUOIHOC.COCAU_TRANGTHAI', viz: 'seg', title: 'Toàn bộ hồ sơ người học theo tình trạng', span: 4, label: 'TRANG_THAI', value: 'SO_NGUOI_HOC', fmt: 'num', valueLabel: 'Số người',
            subtitle: 'Hiện tại · mọi khóa trên hệ thống (từ khóa 9)', colors: MAU_TT, nguon: NGUON, empty: EMPTY,
            def: 'Mỗi người tính một lần theo trạng thái của hồ sơ học hiện hành (ngành chính). Trạng thái lấy theo danh mục QLSV.TRANGTHAI.',
            insight: function (r, f) {
              var t = sum(r, 'SO_NGUOI_HOC'), roi = sum(r.filter(function (x) { return /THOIHOC|CHUYENTRUONGDI/.test(x.MA || ''); }), 'SO_NGUOI_HOC');
              return t ? 'Đã rời trường (thôi học, buộc thôi học, chuyển đi): ' + f.num(roi) + ' / ' + f.num(t) + ' hồ sơ (' + pctTxt(roi / t * 100) + ').' : '';
            } }
        ]
      },
      {
        title: 'Cơ cấu người học', note: 'ảnh chụp hiện tại',
        blocks: [
          { khoi: 'NGUOIHOC.QUYMO_KHOAHOC', viz: 'stacked', title: 'Tình trạng người học theo khóa nhập học', span: 7, label: 'NHAN', fmt: 'num', limit: 14,
            subtitle: 'Mỗi khóa: còn học, bảo lưu, đã tốt nghiệp, đã rời trường · di chuột để xem tỷ lệ tốt nghiệp và tỷ lệ rời học của khóa', empty: EMPTY,
            y: [{ col: 'DANG_HOC', label: 'Đang học', color: '#257de0' }, { col: 'NGHI_TAM_THOI', label: 'Nghỉ tạm thời', color: '#f2a600' },
                { col: 'TOT_NGHIEP', label: 'Tốt nghiệp', color: '#00b894' }, { col: 'THOI_HOC', label: 'Thôi học', color: '#f47230' },
                { col: 'BUOC_THOI_HOC', label: 'Buộc thôi học', color: '#dc3c3d' }, { col: 'CHUYEN_TRUONG_DI', label: 'Chuyển trường đi', color: '#6a4ce2' }],
            tipCols: [{ col: 'TY_LE_TOT_NGHIEP_PCT', label: 'Tỷ lệ tốt nghiệp', fmt: 'pct' }, { col: 'TY_LE_ROI_PCT', label: 'Tỷ lệ rời học', fmt: 'pct' }],
            nguon: NGUON,
            def: 'Quy mô khóa = số người có hồ sơ học hiện hành thuộc khóa (mọi trạng thái). TN = đã tốt nghiệp ÷ quy mô khóa; rời = (thôi học + buộc thôi học + chuyển trường đi) ÷ quy mô khóa. Người chuyển khóa được tính ở khóa hiện tại.',
            insight: function (r, f) {
              var big = r.reduce(function (a, x) { return n(x.QUY_MO_KHOA) > n(a.QUY_MO_KHOA) ? x : a; }, r[0]);
              var old = r.filter(function (x) { return n(x.TOT_NGHIEP) > 0 && n(x.QUY_MO_KHOA) >= 100; });
              var hi = old.length ? old.reduce(function (a, x) { return n(x.TY_LE_ROI_PCT) > n(a.TY_LE_ROI_PCT) ? x : a; }) : null;
              return 'Khóa đông nhất: ' + big.NHAN + ' — ' + f.num(big.QUY_MO_KHOA) + ' người, còn ' + f.num(big.DANG_HOC) + ' đang học.' + (hi ? ' Trong các khóa đã có tốt nghiệp, tỷ lệ rời học cao nhất: ' + hi.NHAN + ' — ' + pctTxt(hi.TY_LE_ROI_PCT) + '.' : '');
            } },
          { khoi: 'NGUOIHOC.DANGHOC_NGANH', viz: 'hbar', title: 'Sinh viên đang học theo ngành', span: 5, label: 'TEN_NGANH', fmt: 'num', limit: 12,
            y: [{ col: 'DANG_HOC', label: 'Đang học' }], empty: EMPTY,
            tipCols: [{ col: 'DANG_HOC_KHOA_MOI_NHAT', label: 'Trong đó khóa mới nhất', fmt: 'num' }, { col: 'TY_TRONG_PCT', label: 'Tỷ trọng', fmt: 'pct' }, { col: 'SO_LOP', label: 'Số lớp', fmt: 'num' }, { col: 'NGHI_TAM_THOI', label: 'Đang bảo lưu', fmt: 'num' }],
            nguon: 'Ngành của chương trình đào tạo (DAOTAO_TOCHUCCHUONGTRINH)',
            def: 'Ngành lấy theo chương trình đào tạo của hồ sơ học hiện hành (cùng tầng "ngành" của cây quân số). Khóa mới nhất = khóa có năm nhập học lớn nhất của cùng hệ. "Bổ sung kiến thức" là chương trình, không phải ngành: xếp cuối danh sách và không tính vào số ngành. Tổng các dòng = toàn trường + 2 học viên học đồng thời thạc sĩ và Bổ sung kiến thức (17.275 so với 17.273).',
            insight: function (r, f) {
              var ng = r.filter(function (x) { return n(x.LA_NGANH) === 1; }), khac = r.filter(function (x) { return n(x.LA_NGANH) !== 1; });
              var t = sum(r, 'DANG_HOC'), top = ng.slice(0, 3), s = sum(top, 'DANG_HOC');
              return t && ng.length > 3 ? '3 ngành đông nhất (' + top.map(function (x) { return x.TEN_NGANH; }).join(', ') + ') chiếm ' + pctTxt(s / t * 100) + ' sinh viên đang học; tổng ' + ng.length + ' ngành' + (khac.length ? ', ngoài ra ' + khac.map(function (x) { return String(x.TEN_NGANH).replace(/\s*\(không phải ngành\)/, '') + ' ' + f.num(x.DANG_HOC); }).join(', ') + '.' : '.') : '';
            } },
          { khoi: 'NGUOIHOC.TINHTHANH', viz: 'hbar', title: 'Sinh viên đang học theo tỉnh/thành', span: 5, label: 'TINH_THANH', fmt: 'num', limit: 17,
            subtitle: 'Theo hộ khẩu; sinh viên chưa có hộ khẩu (khóa 17, thạc sĩ, bổ sung kiến thức) theo mã tỉnh trên CCCD',
            y: [{ col: 'DANG_HOC', label: 'Đang học' }], empty: EMPTY,
            statusOf: function (r) { return /Chưa có dữ liệu/.test(r.TINH_THANH || '') ? 'warn' : null; },
            tipCols: [{ col: 'TY_LE_PCT', label: 'Tỷ lệ', fmt: 'pct' }, { col: 'TRONG_DO_THEO_CCCD', label: 'Trong đó xác định theo CCCD', fmt: 'num' }, { col: 'SO_TINH', label: 'Số tỉnh trong nhóm', fmt: 'num' }],
            nguon: 'Hộ khẩu tỉnh trong danh sách thông tin sinh viên đã nạp (bảng DSSV_DHDA_011, khóa 9–16) + mã tỉnh trên CCCD (PERSON_IDENTIFIER)',
            def: '15 tỉnh/thành có nhiều sinh viên đang học nhất, các tỉnh còn lại gộp "Tỉnh/thành khác". Địa giới theo tỉnh cũ (63 tỉnh). Tỉnh lấy theo hộ khẩu trong danh sách thông tin sinh viên đã nạp một lần (khóa 9–16); sinh viên chưa có hộ khẩu (toàn bộ khóa 17, thạc sĩ, bổ sung kiến thức) lấy theo mã tỉnh ở 3 số đầu CCCD (nơi đăng ký khai sinh). Ở khóa 9–16, tỉnh theo CCCD trùng tỉnh hộ khẩu 95,4%. Còn lại khoảng 20 sinh viên không có CCCD hợp lệ hiện ở dòng "Chưa có dữ liệu".',
            insight: function (r, f) {
              var miss = r.filter(function (x) { return /Chưa có dữ liệu/.test(x.TINH_THANH || ''); })[0], top = r[0], cc = r[0] ? n(r[0].TONG_THEO_CCCD) : 0;
              return (top && !/Chưa có/.test(top.TINH_THANH) ? top.TINH_THANH + ' đông nhất: ' + f.num(top.DANG_HOC) + ' sinh viên (' + pctTxt(top.TY_LE_PCT) + '). ' : '') + (cc ? f.num(cc) + ' sinh viên xác định tỉnh theo CCCD. ' : '') + (miss ? 'Chưa có dữ liệu tỉnh: ' + f.num(miss.DANG_HOC) + ' sinh viên (' + pctTxt(miss.TY_LE_PCT) + ').' : '');
            } },
          { khoi: 'NGUOIHOC.DANTOC', viz: 'hbar', title: 'Sinh viên dân tộc thiểu số đang học', span: 4, label: 'DAN_TOC', fmt: 'num', limit: 11,
            transform: function (rows) { return rows.filter(function (x) { return x.NHOM !== 'KINH'; }); },
            subtitleFn: function (r, f) { return r[0] ? 'Kinh ' + f.num(r[0].SO_KINH) + ' (' + pctTxt(r[0].TY_LE_KINH_PCT) + ') không vẽ · dân tộc thiểu số ' + f.num(r[0].TONG_DTTS) + ' (' + pctTxt(r[0].TY_LE_DTTS_PCT) + ')' : ''; },
            y: [{ col: 'DANG_HOC', label: 'Đang học' }],
            empty: 'Không có sinh viên dân tộc thiểu số đang học trong phạm vi đang chọn.',
            statusOf: function (r) { return r.NHOM === 'CHUA_CO' ? 'warn' : null; },
            tipCols: [{ col: 'TY_LE_PCT', label: 'Tỷ lệ trên số đang học', fmt: 'pct' }, { col: 'SO_DAN_TOC', label: 'Số dân tộc trong nhóm', fmt: 'num' }],
            nguon: 'Dân tộc trong danh sách thông tin sinh viên đã nạp (DSSV_DHDA_011, khóa 9–16) + lý lịch người học (PERSON_PROFILE, khóa 17)',
            def: 'Sinh viên đang học (cùng định nghĩa ô "Sinh viên đang học") theo dân tộc: khóa 9–16 lấy từ danh sách thông tin sinh viên đã nạp, khóa 17 lấy từ lý lịch người học. Tên dân tộc chuẩn hóa theo danh mục 54 dân tộc (HMông → Mông, Thái Đen → Thái, Cao Lan / Sán Chỉ → Sán Chay…). 9 dân tộc thiểu số đông nhất hiện riêng, còn lại gộp "Dân tộc thiểu số khác". Dân tộc Kinh không vẽ để thấy rõ các nhóm nhỏ.',
            insight: function (r, f) {
              var d = r.filter(function (x) { return x.NHOM === 'DTTS' && !/khác/.test(x.DAN_TOC || ''); }).slice(0, 3);
              return r[0] && n(r[0].TONG_DTTS) ? f.num(r[0].TONG_DTTS) + ' sinh viên dân tộc thiểu số (' + pctTxt(r[0].TY_LE_DTTS_PCT) + ' số đang học)' + (d.length ? ', đông nhất ' + d.map(function (x) { return x.DAN_TOC + ' ' + f.num(x.DANG_HOC); }).join(', ') : '') + '.' : '';
            } },
          { khoi: 'NGUOIHOC.GIOITINH', viz: 'donut', title: 'Đang học theo giới tính', span: 3, label: 'GIOI_TINH', value: 'DANG_HOC', fmt: 'num', valueLabel: 'Đang học', centerLabel: 'Đang học',
            colors: { 'Nam': '#257de0', 'Nữ': '#ee7fac', 'Chưa xác định': '#9aa5b1' }, nguon: 'CORE_PERSON.GENDER_ID', empty: EMPTY,
            def: 'Giới tính trên hồ sơ người (hai danh mục giới tính cũ / mới được gộp theo tên).' }
        ]
      },
      {
        title: 'Theo khoa và hệ đào tạo', note: 'ảnh chụp hiện tại',
        blocks: [
          { khoi: 'NGUOIHOC.QUYMO_KHOA', viz: 'table', title: 'Quy mô người học theo khoa', span: 8, limit: 18, empty: EMPTY,
            columns: [
              { col: 'TEN_NGAN', label: 'Khoa / đơn vị', fmt: 'text', title: 'TEN_DONVI' },
              { col: 'DANG_HOC', label: 'Đang học', fmt: 'num', bar: true },
              { col: 'TY_TRONG_PCT', label: 'Tỷ trọng', fmt: 'pct' },
              { col: 'SO_LOP', label: 'Số lớp', fmt: 'num' },
              { col: 'NGHI_TAM_THOI', label: 'Bảo lưu', fmt: 'num' },
              { col: 'TOT_NGHIEP', label: 'Đã tốt nghiệp', fmt: 'num' },
              { col: 'THOI_HOC_CHUYEN_DI', label: 'Đã rời trường', fmt: 'num' },
              { col: 'TONG_HOSO', label: 'Tổng hồ sơ', fmt: 'num' },
              { col: 'TY_LE_ROI_PCT', label: 'Tỷ lệ rời (lũy kế)', fmt: 'pct', status: tyLe('TY_LE_ROI_PCT', 25, 18) }
            ], nguon: NGUON,
            def: 'Khoa quản lý chương trình đào tạo của hồ sơ học hiện hành. Tổng các khoa = toàn trường, trừ 2 học viên học đồng thời thạc sĩ (Khoa Quản trị kinh doanh) và Bổ sung kiến thức (Phòng QLĐT và ĐBCL) được tính ở cả 2 đơn vị (17.275 so với 17.273). Đang học từng khoa khớp màn "Tổng hợp tình trạng quân số". Đã rời trường = thôi học + buộc thôi học + chuyển trường đi; tỷ lệ rời lũy kế = đã rời ÷ tổng hồ sơ (khoa có khóa cũ thường cao hơn khoa mới mở; đỏ ≥ 25%, vàng ≥ 18%).' },
          { khoi: 'NGUOIHOC.QUYMO_HE', viz: 'table', title: 'Theo hệ đào tạo', span: 4, empty: EMPTY,
            columns: [
              { col: 'TEN_HE', label: 'Hệ', fmt: 'text' }, { col: 'DANG_HOC', label: 'Đang học', fmt: 'num' }, { col: 'TONG_HOSO', label: 'Tổng hồ sơ', fmt: 'num' }
            ], nguon: NGUON,
            def: 'Hệ của hồ sơ học hiện hành. Thạc sĩ chỉ có khóa 6 (2026) trên hệ thống; các khóa thạc sĩ trước chưa được đưa vào. "Đào tạo khác" = chương trình Bổ sung kiến thức. Tổng các dòng = toàn trường + 2 học viên học đồng thời thạc sĩ và Bổ sung kiến thức (17.275 so với 17.273).' },
          { khoi: 'NGUOIHOC.MATRAN_KHOA_NAMTHU', viz: 'table', title: 'Sinh viên đang học theo năm thứ và vượt thời gian đào tạo chuẩn', span: 12, limit: 18,
            subtitle: 'Năm thứ tính theo năm học hiện tại · cột "Vượt thời gian chuẩn" gồm cả sinh viên khóa 13 mới quá hạn vài tháng, đang chờ xét tốt nghiệp đợt cuối năm', empty: EMPTY,
            columns: [
              { col: 'TEN_NGAN', label: 'Khoa / đơn vị', fmt: 'text', title: 'TEN_DONVI' },
              { col: 'NAM_1', label: 'Năm 1', fmt: 'num' }, { col: 'NAM_2', label: 'Năm 2', fmt: 'num' },
              { col: 'NAM_3', label: 'Năm 3', fmt: 'num' }, { col: 'NAM_4', label: 'Năm 4', fmt: 'num' },
              { col: 'NAM_5_TRO_LEN', label: 'Năm 5 trở lên', fmt: 'num' },
              { col: 'TONG_DANG_HOC', label: 'Tổng đang học', fmt: 'num' },
              { col: 'VUOT_THOI_GIAN_CHUAN', label: 'Vượt thời gian chuẩn', fmt: 'num' },
              { col: 'VUOT_TREN_1_NAM', label: 'Vượt trên 1 năm', fmt: 'num', bar: true },
              { col: 'VUOT_TREN_2_NAM', label: 'Vượt trên 2 năm', fmt: 'num' },
              { col: 'TY_LE_VUOT_TREN_1_NAM_PCT', label: 'Tỷ lệ vượt trên 1 năm', fmt: 'pct', status: tyLe('TY_LE_VUOT_TREN_1_NAM_PCT', 5, 2) }
            ], nguon: NGUON + '; thời gian đào tạo chuẩn của chương trình (DAOTAO_TOCHUCCHUONGTRINH.THOIGIANDAOTAO)',
            def: 'Năm thứ = năm học hiện tại − năm nhập học của khóa + 1. Vượt thời gian chuẩn = sinh viên đang học có thời gian từ 01/08 năm nhập học đến hôm nay lớn hơn thời gian đào tạo của chương trình (3,5 / 4 / 4,5 năm); chương trình chưa khai thời gian đào tạo (thạc sĩ, bổ sung kiến thức) không tính vượt. Cột này gồm cả sinh viên mới quá hạn vài tháng (khóa 13 chương trình 3,5 / 4 năm, đang chờ xét tốt nghiệp đợt cuối năm) nên để trung tính. Vượt trên 1 năm / trên 2 năm = quá thời gian chuẩn hơn 1 / 2 năm — nhóm cần rà soát; tỷ lệ vượt trên 1 năm = vượt trên 1 năm ÷ tổng đang học (đỏ ≥ 5%, vàng ≥ 2%).',
            insight: function (r, f) {
              var t = sum(r, 'VUOT_THOI_GIAN_CHUAN'), t1 = sum(r, 'VUOT_TREN_1_NAM'), t2 = sum(r, 'VUOT_TREN_2_NAM'), d = sum(r, 'TONG_DANG_HOC');
              return d ? 'Có ' + f.num(t) + ' sinh viên đang học đã quá thời gian đào tạo chuẩn (' + pctTxt(t / d * 100) + ' số đang học), trong đó quá trên 1 năm ' + f.num(t1) + ' (' + pctTxt(t1 / d * 100) + '), quá trên 2 năm ' + f.num(t2) + '.' : '';
            } }
        ]
      },
      {
        title: 'Cần theo dõi, xử lý',
        blocks: [
          { khoi: 'NGUOIHOC.CANHBAO_ROI_KHOA', viz: 'table', title: 'Sinh viên rời học theo khoa', span: 8, limit: 10,
            subtitleFn: function (r) { return r[0] ? 'Năm học trước ' + r[0].NAM_HOC_TRUOC + ' · năm đang chọn ' + r[0].NAM_HOC + (String(r[0].NAM_HOC).indexOf(namHtBatDau() + '-') === 0 ? ' (đến hôm nay)' : '') + ' · khoa có từ 30 hồ sơ' : ''; },
            columns: [
              { col: 'TEN_NGAN', label: 'Khoa / đơn vị', fmt: 'text', title: 'TEN_DONVI' },
              { col: 'SI_SO_DAU_NAM_TRUOC', label: 'Sĩ số đầu năm trước', fmt: 'num' },
              { col: 'ROI_NAM_TRUOC', label: 'Rời học năm trước', fmt: 'num', bar: true },
              { col: 'BUOC_THOI_HOC_NAM_TRUOC', label: 'Trong đó buộc thôi', fmt: 'num' },
              { col: 'TY_LE_ROI_NAM_TRUOC_PCT', label: 'Tỷ lệ rời năm trước', fmt: 'pct', status: tyLe('TY_LE_ROI_NAM_TRUOC_PCT', 15, 10) },
              { col: 'ROI_NAM_NAY', label: 'Rời học năm đang chọn', fmt: 'num' },
              { col: 'DANG_HOC', label: 'Đang học hiện nay', fmt: 'num' },
              { col: 'TY_LE_ROI_LUY_KE_PCT', label: 'Rời lũy kế', fmt: 'pct' }
            ], nguon: NGUON_QD, empty: 'Không có người học trong phạm vi đang chọn (xem toàn trường chỉ xếp các khoa có từ 30 hồ sơ).',
            def: 'Rời học = số người trong QĐ thôi học, buộc thôi học, chuyển trường đi ban hành trong năm học (01/08–31/07). Tỷ lệ rời năm trước = rời học năm trước ÷ sĩ số đầu năm học trước. Sĩ số đầu năm học trước = người có khóa nhập học từ năm đó trở về trước và chưa tốt nghiệp / thôi học / buộc thôi học / chuyển đi trước 01/08 của năm học đó (theo ngày quyết định), tính theo khoa hiện tại của hồ sơ; không gồm tân sinh viên vào sau. Khoa chưa có sinh viên ở năm học trước hiện "–" (không tính tỷ lệ). Đỏ ≥ 15%, vàng ≥ 10%. Rời lũy kế = số người đang ở trạng thái thôi học / buộc thôi học / chuyển đi ÷ tổng hồ sơ của khoa. Xếp theo tỷ lệ rời năm trước giảm dần.',
            insight: function (r, f) {
              var t = sum(r, 'ROI_NAM_TRUOC'), b = sum(r, 'BUOC_THOI_HOC_NAM_TRUOC'), s = sum(r, 'SI_SO_DAU_NAM_TRUOC'), top = r[0];
              return t ? 'Năm học ' + top.NAM_HOC_TRUOC + ' có ' + f.num(t) + ' sinh viên rời học, trong đó ' + f.num(b) + ' buộc thôi học' + (s ? ', trên sĩ số đầu năm ' + f.num(s) + ' (' + pctTxt(t / s * 100) + ')' : '') + '. Tỷ lệ cao nhất: ' + top.TEN_DONVI + ' — ' + pctTxt(top.TY_LE_ROI_NAM_TRUOC_PCT) + ' (' + f.num(top.ROI_NAM_TRUOC) + '/' + f.num(top.SI_SO_DAU_NAM_TRUOC) + ' sinh viên).' : '';
            } },
          { khoi: 'NGUOIHOC.CANHBAO_NGHITAMTHOI', viz: 'hbar', title: 'Sinh viên đang bảo lưu theo thời gian đã nghỉ', span: 4, label: 'THOI_GIAN_NGHI', fmt: 'num', limit: 5,
            subtitle: 'Tính từ quyết định nghỉ học tạm thời gần nhất', empty: 'Không có sinh viên đang nghỉ học tạm thời trong phạm vi đang chọn.',
            y: [{ col: 'SO_SV', label: 'Số sinh viên' }],
            statusOf: function (r) { return { binh_thuong: 'good', theo_doi: 'warn', canh_bao: 'crit', kiem_tra_du_lieu: 'serious' }[r.MUC_DO] || null; },
            tipCols: [{ col: 'TY_LE_PCT', label: 'Tỷ lệ', fmt: 'pct' }],
            nguon: NGUON + '; ' + NGUON_QD,
            def: 'Sinh viên đang ở trạng thái "Nghỉ học tạm thời", nhóm theo số tháng từ ngày QĐ nghỉ học tạm thời gần nhất đến hôm nay. Quyết định chưa ghi ngày hết hiệu lực nên chưa tính được "quá hạn bảo lưu" — nhóm từ 12 tháng trở lên cần rà soát quay lại học hoặc xử lý. "Không tìm thấy QĐ nghỉ": hồ sơ có trạng thái nghỉ nhưng không có trong QĐ nào — cần kiểm tra dữ liệu.',
            insight: function (r, f) {
              var t = sum(r, 'SO_SV'), dai = sum(r.filter(function (x) { return x.MUC_DO === 'canh_bao'; }), 'SO_SV'), kt = sum(r.filter(function (x) { return x.MUC_DO === 'kiem_tra_du_lieu'; }), 'SO_SV');
              return t ? f.num(t) + ' sinh viên đang bảo lưu; ' + f.num(dai) + ' đã nghỉ từ 12 tháng trở lên' + (kt ? ', ' + f.num(kt) + ' chưa tìm thấy QĐ nghỉ.' : '.') : '';
            } },
          { khoi: 'NGUOIHOC.QD_GANDAY', viz: 'table', title: 'Quyết định người học mới ban hành', span: 12, limit: 10,
            subtitle: '20 quyết định gần nhất trong năm học đang chọn (không gồm QĐ công nhận điểm) · số người trong phạm vi khoa / hệ đang lọc',
            columns: [
              { col: 'SO_QUYET_DINH', label: 'Số quyết định', fmt: 'text' },
              { col: 'NGAY_QUYET_DINH', label: 'Ngày', fmt: 'text' },
              { col: 'LOAI_QUYET_DINH', label: 'Loại', status: function (r) {
                var t = r.LOAI_QUYET_DINH || '';
                return [/tốt nghiệp/i.test(t) ? 'good' : /buộc thôi|thôi học/i.test(t) ? 'crit' : /nghỉ học|chuyển trường đi/i.test(t) ? 'warn' : 'info', bo(t)];
              } },
              { col: 'SO_NGUOI_HOC', label: 'Số người học', fmt: 'num', bar: true },
              { col: 'LY_DO_NGAN', label: 'Trích yếu', fmt: 'text', title: 'LY_DO' }
            ], nguon: NGUON_QD, empty: 'Chưa có quyết định người học nào trong năm học / phạm vi đang chọn.',
            def: 'Quyết định thay đổi tình trạng người học (tốt nghiệp, thôi học, buộc thôi học, nghỉ học tạm thời, quay lại, chuyển trường, chuyển khóa / ngành / lớp, nhập trường, kỷ luật) có ngày quyết định trong năm học đang chọn, mới nhất trước. Không gồm QĐ công nhận điểm từ cơ sở đào tạo khác (mỗi QĐ 1–2 sinh viên, không phải biến động người học). Một số hiệu dùng cho hai loại quyết định thì hiện thành hai dòng.' }
        ]
      }
    ]
  });
})();
