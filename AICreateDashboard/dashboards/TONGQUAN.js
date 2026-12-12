/* Trang tổng quan điều hành (Ban giám hiệu) — vai trò ApisDashboard.
   Không có package riêng: mọi ô / biểu đồ dùng lại đúng khối của trang từng mảng (cùng định nghĩa, cùng con số).
   Mỗi khối dùng kỳ mặc định của mảng mình (học phí / đăng ký / chuyên cần: học kỳ đang diễn ra;
   kết quả học tập / rèn luyện / xử lý học vụ: học kỳ gần nhất đã có kết quả) — ô nào cũng ghi rõ kỳ. 2026-12-11 */
(function () {
  function pctTxt(v) { return v === null || v === undefined || v === '' ? '–' : (Math.round(Number(v) * 10) / 10).toString().replace('.', ',') + '%'; }
  function d1(v) { return v === null || v === undefined ? '–' : (Math.round(Number(v) * 10) / 10).toString().replace('.', ','); }
  function byDesc(col) { return function (r) { return r.slice().sort(function (a, b) { return (Number(b[col]) || 0) - (Number(a[col]) || 0); }); }; }
  function n0(v) { return Number(v) || 0; }
  function dongLoat(r) { return r && n0(r.CANH_BAO_NHAP_DONG_LOAT) === 1; }
  var DEF_DONGLOAT = 'Cảnh báo "nhập đồng loạt" bật khi hơn 50% SV của học kỳ có cùng một mức điểm (11 học kỳ trước 2025_2026_2 đều ≤ 23,8%). Học kỳ 2025_2026_2: 77,5% SV đúng 80 điểm, phần lớn do một tài khoản nhập ngày 12/11/2026 — cần phòng CTSV xác nhận đây là điểm chính thức trước khi dùng để so sánh.';
  var DEF_SODONG = ' Tỷ lệ tính trên số dòng kết quả SV × CTĐT (SO_DONG; SV học 2 CTĐT tính 2 lần), nên mẫu số lớn hơn số SV vài chục.';
  var XEPLOAI_MAU = { 'Xuất sắc': '#0b7a3e', 'Tốt': '#2fae5f', 'Khá': '#257de0', 'TB khá': '#6aabf1', 'Trung bình': '#f2a600', 'Yếu': '#f18a59', 'Kém': '#dc3c3d' };

  AIDB.register({
    key: 'TONGQUAN',
    // việc cần xử lý của toàn trường (lấy từ chỉ số các mảng; nút mở màn chỉ hiện nếu vai trò đang chọn có chức năng đó)
    viec: [
      { khoi: 'KETQUA.XLHV_KPI', col: 'BTH_CON_DANG_HOC', label: 'sinh viên diện buộc thôi học vẫn ở trạng thái đang học', muc: 'do',
        sub: function (r) { return 'Xử lý học vụ kỳ ' + r.KY + ' · phòng Đào tạo / Công tác sinh viên'; } },
      { khoi: 'TAICHINH.CONGNO_HIENTAI', col: 'NO_DEN_HAN', fmt: 'money', label: 'nợ học phí đã đến hạn', muc: 'do',
        sub: function (r, f) { return f.num(r.SO_SV_NO_DEN_HAN) + ' sinh viên · phòng Tài chính'; } },
      { khoi: 'KHAOTHI.KPI_HOCKY', col: 'SO_PHONG_CHUA_XN_QUA_14_NGAY', label: 'phòng thi đã thi quá 14 ngày chưa xác nhận điểm', muc: 'do',
        sub: function (r) { return 'Học kỳ ' + r.HOC_KY + ' · Khảo thí / các khoa'; } },
      { khoi: 'NHANSU.KPI_GIANGDAY', col: 'SO_LOP_CO_SV_CHUA_CO_GV', label: 'lớp học phần có sinh viên nhưng chưa có giảng viên', muc: 'do',
        sub: function (r) { return 'Học kỳ ' + r.HOCKY + ' · các khoa phân công'; } },
      { khoi: 'TUYENSINH.KPI', col: 'TIEN_HUY_CHUA_HOAN', fmt: 'money', label: 'tiền của thí sinh hủy nhập học chưa hoàn', muc: 'do',
        sub: function (r, f) { return f.num(r.HUY_DA_NOP_CHUA_HOAN) + ' người · phòng Tài chính'; } },
      { khoi: 'DAOTAO.DANGKY_MO', col: 'SV_CHUA_DK', label: 'sinh viên đang học chưa đăng ký học', an: function (r) { return +r.KY_DA_KET_THUC === 1 || +r.LA_HOCKY_HE === 1; }, muc: 'vang',
        sub: function (r) { return 'Đợt ' + r.HOCKY_DANGKY + ' · còn ' + r.SO_NGAY_CON + ' ngày (đến ' + r.NGAYKETTHUC + ')'; } },
      { khoi: 'KETQUA.TIENDO_NHAPDIEM', col: 'LOP_CHUA_HOANTHANH', label: 'lớp học phần chưa xác nhận hoàn thành nhập điểm', muc: 'vang',
        sub: function (r, f) { return 'Kỳ ' + r.KY + ' · đã xong ' + f.num(r.LOP_HOANTHANH_NHAPDIEM) + '/' + f.num(r.TONG_LOP) + ' lớp'; } },
      { khoi: 'TOTNGHIEP.KPI_TONGQUAN', col: 'SV_CHO_QD', label: 'sinh viên đủ điều kiện tốt nghiệp, chưa có quyết định công nhận', muc: 'vang',
        sub: function (r) { return r.NAM_HOC; } }
    ],
    title: 'Tổng quan điều hành toàn trường',
    subtitle: 'Các chỉ số then chốt của người học, đào tạo, chất lượng, tài chính và đội ngũ',
    filters: ['DONVI'],
    filterNote: 'Mỗi chỉ số dùng kỳ của mảng mình (ghi dưới từng ô); bấm vào ô để xem cách tính. Con số trùng khớp trang tổng quan của từng phòng ban.',
    footer: 'Số liệu lấy trực tiếp từ cơ sở dữ liệu của hệ thống quản lý đào tạo tại thời điểm xem, dùng chung định nghĩa với trang tổng quan của từng phòng ban. Dữ liệu đăng ký học / lớp học phần trên cấu trúc mới có từ học kỳ 2025_2026_2; tài chính từ 03/2026.',
    sections: [
      {
        title: 'Quy mô & đội ngũ',
        blocks: [{
          viz: 'kpis',
          items: [
            { khoi: 'NGUOIHOC.KPI_QUYMO', col: 'DANG_HOC', label: 'Sinh viên đang học', icon: 'users', fmt: 'num', hero: true,
              sub: function (r, f) { return f.num(r.SO_LOP_DANG_HOC) + ' lớp · ' + f.num(r.SO_NGANH_DANG_HOC) + ' ngành · tại thời điểm xem'; },
              def: 'Số người (không trùng) có hồ sơ học hiện hành, ngành chính, trạng thái "Đang học" tại thời điểm xem — cùng cách tính màn "Tổng hợp tình trạng quân số" và trang Người học.' },
            { khoi: 'TUYENSINH.KPI', col: 'DA_NHAP_HOC', label: 'Tân sinh viên đã nhập học', icon: 'cap', fmt: 'num', meter: 'TY_LE_NHAP_HOC_PCT',
              sub: function (r, f) { return (r.KHOA_NAY || 'Khóa –') + ' · ĐH chính quy theo kế hoạch nhập học · ' + pctTxt(r.TY_LE_NHAP_HOC_PCT) + ' số trúng tuyển' + (r.SV_KHOA_NAY !== null && r.SV_KHOA_NAY !== undefined ? ' · quy mô khóa trên hồ sơ ' + f.num(r.SV_KHOA_NAY) : ''); },
              def: 'Thí sinh trúng tuyển của kế hoạch nhập học năm nay (Đại học chính quy) đã có hồ sơ người học (mã SV, lớp) còn hiệu lực ở khóa mới. Thanh = Đã nhập học ÷ Trúng tuyển (danh sách trúng tuyển gồm cả thí sinh trúng tuyển nhiều trường). Quy mô khóa mới trên hồ sơ (trang Người học / Tuyển sinh) = SV_KHOA_NAY, có thể lớn hơn vài người do hồ sơ tạo trực tiếp không qua kế hoạch nhập học.' },
            { khoi: 'DAOTAO.KPI_DANGKY', col: 'SO_SV_DANGKY', label: 'Sinh viên đăng ký học', icon: 'book', fmt: 'num', prev: 'SO_SV_DANGKY_KT', better: 'up', prevLabel: 'so với học kỳ trước',
              sub: function (r) { return 'Học kỳ ' + (r.HOC_KY || ''); },
              def: 'Số sinh viên có ít nhất một học phần đăng ký hiệu lực trong học kỳ đang diễn ra (đã trừ sinh viên rút hết học phần).' },
            { khoi: 'DAOTAO.KPI_LOP', col: 'SO_LOP_MO', label: 'Lớp học phần mở', icon: 'class', fmt: 'num', prev: 'SO_LOP_MO_KT', prevLabel: 'so với học kỳ trước',
              sub: function (r, f) { return f.num(r.SO_HOCPHAN_MO) + ' học phần · học kỳ ' + (r.HOC_KY || ''); },
              def: 'Số lớp học phần của học kỳ đang diễn ra (mọi đợt), không tính lớp đã hủy.' },
            { khoi: 'NHANSU.KPI_DOINGU', col: 'GV_COHUU', label: 'Giảng viên cơ hữu', icon: 'user', fmt: 'num', meter: 'TYLE_COHUU_PCT',
              sub: function (r, f) { return pctTxt(r.TYLE_COHUU_PCT) + ' tổng GV · ' + f.num(r.GV_THINHGIANG) + ' thỉnh giảng'; },
              def: 'Cán bộ có quan hệ lao động loại cơ hữu đang hiệu lực. Thanh = tỉ lệ cơ hữu trên tổng giảng viên (cơ hữu + thỉnh giảng).' },
            { khoi: 'NHANSU.KPI_DOINGU', col: 'SV_TREN_GV_COHUU', label: 'Sinh viên / giảng viên cơ hữu', icon: 'cap', fmt: 'dec1',
              sub: function (r) { return d1(r.SV_TREN_GV_TATCA) + ' nếu tính cả thỉnh giảng'; },
              def: 'Sinh viên đang học (cùng số ô đầu tiên) ÷ giảng viên cơ hữu. Tỉ lệ thô, chưa quy đổi theo trình độ / lĩnh vực.' }
          ]
        }]
      },
      {
        title: 'Chất lượng đào tạo',
        note: 'kết quả học tập, rèn luyện, xử lý học vụ: học kỳ gần nhất đã có kết quả; chuyên cần: học kỳ đang diễn ra',
        blocks: [{
          viz: 'kpis', hero: false,
          items: [
            { khoi: 'KETQUA.KPI_HOCKY', col: 'GPA_TB', label: 'Điểm TB học kỳ (hệ 4)', icon: 'star', fmt: 'dec2', prev: 'GPA_TB_TRUOC', better: 'up', prevLabel: 'so với kỳ trước',
              sub: function (r, f) { return 'Học kỳ ' + (r.KY || '') + ' · ' + f.num(r.SO_SV) + ' SV'; },
              def: 'Trung bình cộng điểm TB học kỳ (thang 4) của các sinh viên có kết quả — nguồn "Tổng kết học kỳ". Kỳ trước = học kỳ chính liền trước.' },
            { khoi: 'KETQUA.KPI_HOCKY', col: 'PCT_KHA_TRO_LEN', label: 'Xếp loại Khá trở lên', icon: 'award', fmt: 'pct', meter: 'PCT_KHA_TRO_LEN', prev: 'PCT_KHA_TRO_LEN_TRUOC', better: 'up', prevLabel: 'so với kỳ trước',
              sub: function (r) { return 'Giỏi & Xuất sắc ' + pctTxt(r.PCT_GIOI_TRO_LEN); },
              def: 'Tỷ lệ sinh viên có điểm TB học kỳ đạt mức Khá trở lên theo ngưỡng xếp loại của trường.' + DEF_SODONG },
            { khoi: 'KETQUA.XLHV_KPI', col: 'CANH_BAO_HOC_TAP', label: 'Diện cảnh báo học tập', icon: 'alert', fmt: 'num', prev: 'CANH_BAO_HOC_TAP_TRUOC', better: 'down', prevLabel: 'so với kỳ trước',
              sub: function (r, f) { return 'Học kỳ ' + (r.KY || '') + ' · thuộc diện BTH ' + f.num(r.BUOC_THOI_HOC); },
              def: 'Số SV có mức xử lý "Cảnh báo học tập" trong các kế hoạch xét xử lý học vụ của học kỳ được đánh dấu "Kết quả chính". "Thuộc diện BTH" = diện buộc thôi học theo kế hoạch xử lý học vụ, chưa phải quyết định buộc thôi học.' },
            { khoi: 'CTSV.DRL_KPI', col: 'DIEM_TB', label: 'Điểm rèn luyện trung bình', icon: 'chart', fmt: 'dec1', unit: '/100', tone: function (r) { return Number(r.CANH_BAO_NHAP_DONG_LOAT) === 1 ? ['#fff4e0', '#a86a00'] : null; },
              sub: function (r, f) { return 'Học kỳ ' + (r.HOCKY || '') + (dongLoat(r) ? ' · ⚠ ' + f.pct(r.PCT_DIEM_PHO_BIEN) + ' SV cùng ' + f.num(r.DIEM_PHO_BIEN) + ' điểm, nhập đồng loạt ' + (r.NGAY_NHAP_DONG_LOAT || '') + ' — chờ CTSV xác nhận' : ''); },
              def: 'Trung bình điểm rèn luyện học kỳ của các SV đã có điểm rèn luyện — cùng nguồn màn "Tổng hợp điểm rèn luyện". ' + DEF_DONGLOAT },
            { khoi: 'CTSV.CC_KPI', col: 'TYLE_VANG_TIET', label: 'Tỷ lệ tiết vắng', icon: 'clock', fmt: 'pct', meter: 'TYLE_VANG_TIET',
              sub: function (r) { return 'Học kỳ ' + (r.HOCKY || '') + ' · theo điểm danh'; },
              def: 'Tiết vắng (có phép và không phép) ÷ tiết đã điểm danh của học kỳ đang diễn ra, theo đúng cách tính của hàm điểm danh chính thức.' },
            { khoi: 'NHANSU.KPI_DOINGU', col: 'TYLE_TS_TRO_LEN_COHUU', label: 'Tiến sĩ trở lên / GV cơ hữu', icon: 'award', fmt: 'pct', meter: 'TYLE_TS_TRO_LEN_COHUU',
              sub: function (r, f) { return f.num(r.GS_COHUU) + ' GS · ' + f.num(r.PGS_COHUU) + ' PGS · ' + f.num(r.TS_COHUU) + ' TS'; },
              def: 'Giảng viên cơ hữu có học hàm GS/PGS hoặc học vị tiến sĩ ÷ tổng giảng viên cơ hữu; mỗi người tính một lần theo trình độ cao nhất.' }
          ]
        }]
      },
      {
        title: 'Tài chính & vận hành',
        note: 'học kỳ đang diễn ra; nợ đến hạn: lũy kế mọi học kỳ đã bắt đầu',
        blocks: [{
          viz: 'kpis', hero: false,
          items: [
            { khoi: 'TAICHINH.KPI_HOCKY', col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành nghĩa vụ học phí', icon: 'check', fmt: 'pct', meter: 'TY_LE_HOAN_THANH_PCT',
              sub: function (r, f) { return +r.SO_SV_PHAI_NOP > 0 ? 'HK ' + (r.HOC_KY || '') + ' · ' + f.num(r.SO_SV_HOAN_THANH) + ' / ' + f.num(r.SO_SV_PHAI_NOP) + ' SV đã nộp đủ' : 'Phạm vi đang chọn không có khoản phải nộp trong HK ' + (r.HOC_KY || ''); },
              def: '(Phải thu − Miễn giảm − Còn nợ) ÷ (Phải thu − Miễn giảm) của các khoản thuộc học kỳ đang diễn ra.' },
            { khoi: 'TAICHINH.KPI_HOCKY', col: 'DA_THU', label: 'Học phí đã thu (học kỳ)', icon: 'money', fmt: 'money',
              sub: function (r, f) { return +r.SO_SV_PHAI_NOP > 0 ? 'HK ' + (r.HOC_KY || '') + ' · phải thu ' + f.money(r.PHAI_THU) + ' · miễn giảm ' + f.money(r.MIEN_GIAM) : 'Phạm vi đang chọn không có khoản phải nộp trong HK ' + (r.HOC_KY || ''); },
              def: 'Tổng tiền đã nộp ghi cho học kỳ đang diễn ra (phiếu thu, chuyển khoản, thanh toán trực tuyến).' },
            { khoi: 'TAICHINH.CONGNO_HIENTAI', col: 'NO_DEN_HAN', label: 'Nợ học phí đã đến hạn', icon: 'alert', fmt: 'money',
              sub: function (r, f) { return f.num(r.SO_SV_NO_DEN_HAN) + ' SV · lũy kế đến HK ' + (r.HOC_KY_HIEN_TAI || ''); },
              def: 'Nợ lũy kế của mọi học kỳ đã bắt đầu (đến học kỳ hiện tại) và của các khoản theo tháng đã lập phiếu báo, trong phạm vi khoa đang lọc (khoa quản lý chương trình đào tạo); không gồm học phí kỳ sau đã báo trước.' },
            { khoi: 'KETQUA.TIENDO_NHAPDIEM', col: 'PCT_LOP_HOANTHANH', label: 'Lớp GV đã xác nhận nhập điểm', icon: 'check', fmt: 'pct', meter: 'PCT_LOP_HOANTHANH',
              sub: function (r, f) { return f.num(r.LOP_HOANTHANH_NHAPDIEM) + ' / ' + f.num(r.TONG_LOP) + ' lớp có SV · ' + pctTxt(r.PCT_LUOT_CO_DIEM_TK) + ' lượt đã có điểm tổng kết · Học kỳ ' + (r.KY || ''); },
              def: 'Lớp mở (không tính lớp hủy) có SV đăng ký hiệu lực (đã trừ SV rút học phần) mà xác nhận gần nhất của giảng viên trên màn Nhập điểm là "Hoàn thành nhập điểm" (mở khóa lại thì tính là chưa); lớp chưa có danh sách điểm tính là chưa xác nhận. Chưa có nghĩa là đã đủ điểm: điểm thi do khảo thí nhập và xác nhận theo phòng thi (ô Phòng thi đã xác nhận điểm); tiến độ có điểm xem % lượt đã có điểm tổng kết.' },
            { khoi: 'KHAOTHI.KPI_HOCKY', col: 'PT_PHONG_XACNHAN', label: 'Phòng thi đã xác nhận điểm', icon: 'exam', fmt: 'pct', meter: 'PT_PHONG_XACNHAN',
              sub: function (r, f) { return 'Học kỳ ' + (r.HOC_KY || '') + ' · ' + f.num(r.SO_PHONG_XACNHAN) + ' / ' + f.num(r.SO_PHONG_DATHI) + ' phòng đã thi'; },
              def: 'Phòng thi đã thi (ngày thi trước hôm nay) có xác nhận gần nhất là "Hoàn thành điểm thi". Phòng vừa thi thường chưa có điểm (điểm nhập sau khoảng 2 tuần).' },
            { khoi: 'HETHONG.KPI_SUDUNG', col: 'TYLE_SV_SU_DUNG', label: 'SV sử dụng hệ thống (30 ngày)', icon: 'login', fmt: 'pct', meter: 'TYLE_SV_SU_DUNG',
              sub: function (r, f) { return f.num(r.SV_CO_SU_DUNG) + ' / ' + f.num(r.SV_DANG_HOC) + ' SV đang học'; },
              def: 'Sinh viên đang học có ít nhất một hoạt động có ghi vết trong 30 ngày qua: đăng nhập web, tự đăng ký học, thanh toán trực tuyến, xem thông báo.' }
          ]
        }]
      },
      {
        title: 'Người học & tuyển sinh',
        blocks: [
          { khoi: 'NGUOIHOC.BIENDONG_NAMHOC', viz: 'bar', title: 'Nhập học mới, tốt nghiệp, rời học và bảo lưu theo năm học', span: 7, x: 'NAM_HOC', fmt: 'num', height: 270,
            subtitle: 'Năm học 01/08–31/07; riêng tốt nghiệp tính theo năm học của học kỳ (đợt xét) gắn với quyết định',
            y: [{ col: 'NHAP_HOC_MOI', label: 'Nhập học mới', color: '#257de0' }, { col: 'TOT_NGHIEP', label: 'Tốt nghiệp', color: '#00b894' },
                { col: 'ROI_HOC', label: 'Thôi học / buộc thôi / chuyển đi', color: '#dc3c3d' }, { col: 'NGHI_TAM_THOI', label: 'Nghỉ học tạm thời', color: '#f2a600' }],
            tipCols: [{ col: 'THOI_HOC', label: 'Trong đó thôi học', fmt: 'num' }, { col: 'BUOC_THOI_HOC', label: 'Trong đó buộc thôi học', fmt: 'num' }],
            def: 'Cùng khối với trang Người học: nhập học mới theo năm nhập học của khóa — gồm mọi hệ (ĐH, thạc sĩ, bổ sung kiến thức), người học 2 chương trình tính 1; thôi học, buộc thôi học, bảo lưu theo ngày quyết định trong năm học 01/08–31/07. Tốt nghiệp theo năm học của học kỳ (đợt xét) gắn với quyết định công nhận (QĐ ký cuối tháng 8 thuộc năm học vừa kết thúc) — trùng trang Tốt nghiệp; năm 2022-2023 chỉ còn 22 vì QĐ 596/597 (30/12/2022, 71 SV) gắn đợt xét năm học 2021-2022.' },
          { khoi: 'TUYENSINH.PHEU', viz: 'funnel', title: 'Phễu nhập học năm nay', span: 5, label: 'BUOC', value: 'SO_LUONG', fmt: 'num',
            subtitleFn: function (r) { return r[0] && r[0].KE_HOACH ? 'Kế hoạch nhập học ' + r[0].KE_HOACH : ''; },
            def: 'Trúng tuyển → nộp lệ phí nhập học → đã nhập học → nộp hồ sơ giấy → đủ hồ sơ bắt buộc (cùng khối với trang Tuyển sinh).' }
        ]
      },
      {
        title: 'Đào tạo & kết quả học tập',
        blocks: [
          { khoi: 'KETQUA.XUHUONG_DAT_HP', viz: 'line', title: 'Tỷ lệ đạt học phần qua các học kỳ chính', span: 7, x: 'KY', fmt: 'pct', axisFmt: 'pct0',
            y: [{ col: 'PCT_DAT', label: '% lượt đạt', fmt: 'pct', color: '#2e9e5b' }, { col: 'PCT_DIEM_A', label: '% điểm A / A+', fmt: 'pct', color: '#257de0' },
                { col: 'PCT_DIEM_0', label: '% điểm 0 (bỏ học / không đủ ĐK thi)', fmt: 'pct', color: '#dc3c3d' }],
            tipCols: [{ col: 'SO_SV', label: 'Số SV có điểm' }, { col: 'LUOT_HOC_PHAN', label: 'Lượt SV – học phần' }],
            def: 'Mỗi cặp sinh viên – học phần trong kỳ tính 1 lượt; đạt nếu có lần học / thi nào đạt (sau thi lại).' },
          { khoi: 'KETQUA.XEPLOAI_HOCKY', viz: 'bar', title: 'Xếp loại học tập học kỳ', span: 5, x: 'XEP_LOAI', fmt: 'pct', axisFmt: 'pct0',
            y: [{ col: 'TY_LE', label: 'Kỳ gần nhất', fmt: 'pct', color: '#257de0' }, { col: 'TY_LE_KY_TRUOC', label: 'Kỳ trước', fmt: 'pct', color: '#b8c4d4' }],
            subtitleFn: function (r) { var a = r[0]; return a ? '% sinh viên · học kỳ ' + a.KY + (a.TY_LE_KY_TRUOC !== null && a.TY_LE_KY_TRUOC !== undefined ? ' so với ' + a.KY_TRUOC : '') : ''; },
            tipCols: [{ col: 'KHOANG', label: 'Khoảng điểm', fmt: 'text' }, { col: 'SO_SV', label: 'Số SV' }],
            def: 'Xếp loại theo điểm TB học kỳ hệ 4 với ngưỡng của trường; tỷ lệ trên tổng số SV có kết quả.' + DEF_SODONG },
          { khoi: 'DAOTAO.XUHUONG_HOCKY', viz: 'bar', title: 'Sinh viên đăng ký học theo học kỳ', span: 6, x: 'HOC_KY_NHAN', fmt: 'num',
            y: [{ col: 'SO_SV_DANGKY', label: 'SV đăng ký', fmt: 'num' }],
            tipCols: [{ col: 'LOP_MO', label: 'Lớp mở' }, { col: 'LUOT_HOCPHAN', label: 'Lượt học phần' }, { col: 'TC_BINHQUAN_SV', label: 'TC / SV', fmt: 'dec2' }],
            def: 'Học kỳ đang mở đăng ký còn tăng đến khi kết thúc đợt.' },
          { khoi: 'KETQUA.XLHV_XUHUONG', viz: 'stacked', title: 'Diện cảnh báo học tập & buộc thôi học qua các học kỳ', span: 6, label: 'KY', fmt: 'num',
            y: [{ col: 'CANH_BAO_HOC_TAP', label: 'Cảnh báo', color: '#f0a33a' }, { col: 'CANH_BAO_CHUA_CHOT', label: 'Cảnh báo (chưa chốt)', color: '#f8d7a3' },
                { col: 'BUOC_THOI_HOC', label: 'Thuộc diện buộc thôi học', color: '#dc3c3d' }, { col: 'BUOC_THOI_HOC_CHUA_CHOT', label: 'Thuộc diện BTH (chưa chốt)', color: '#f2abab' }],
            tipCols: [{ col: 'BTH_CON_DANG_HOC', label: 'Diện BTH (đã chốt) còn đang học', fmt: 'num' }],
            def: 'Số SV khác nhau theo mức xử lý trong các kế hoạch xét của từng học kỳ; "chưa chốt" = kế hoạch chưa được chọn làm kết quả chính. Đây là diện theo kế hoạch xử lý học vụ, chưa phải quyết định; kế hoạch xét sau khi kỳ kết thúc nên gồm cả SV đã thôi học / chuyển đi trước đó (tooltip: số SV diện BTH còn đang học); số quyết định buộc thôi học xem biểu đồ biến động người học.' }
        ]
      },
      {
        title: 'Tài chính',
        blocks: [
          { khoi: 'TAICHINH.THU_THEO_THANG', viz: 'bar', title: 'Tiền thu theo tháng', subtitle: 'Theo ngày nộp, mọi học kỳ · dữ liệu có từ 03/2026', span: 8, x: 'THANG', fmt: 'money',
            y: [{ col: 'TIEN_THU', label: 'Tổng tiền thu', fmt: 'money' }, { col: 'TIEN_THU_TRUC_TUYEN', label: 'Trong đó qua cổng ngân hàng (BIDV/VCB/VTB)', fmt: 'money' }],
            tipCols: [{ col: 'SO_PHIEU_THU', label: 'Số phiếu thu' }, { col: 'SO_SV_NOP', label: 'Số SV nộp' }],
            def: 'Tiền thu theo ngày lập phiếu (mọi học kỳ), không gồm kết chuyển tiền thừa. "Qua cổng ngân hàng" = phiếu thuộc chứng từ có dòng do tài khoản cổng BIDV / Vietcombank / VietinBank lập (gồm cả phần tách bù trừ của cùng chứng từ; BIDV gồm cả nộp tại quầy BIDV). Có thể lệch nhẹ với trang Hệ thống (đếm theo đơn hàng đã gạch nợ và ngày thanh toán).' },
          { khoi: 'TAICHINH.THEO_KHOA', viz: 'hbar', title: 'Còn nợ học phí học kỳ theo khoa', span: 4, label: 'KHOA', fmt: 'money', limit: 18,
            y: [{ col: 'CON_NO', label: 'Còn nợ', fmt: 'money' }], transform: byDesc('CON_NO'),
            subtitleFn: function (r) { return r[0] && r[0].HOC_KY ? 'Học kỳ ' + r[0].HOC_KY : ''; },
            tipCols: [{ col: 'SO_SV_NO', label: 'Số SV nợ' }, { col: 'TY_LE_HOAN_THANH_PCT', label: 'Hoàn thành', fmt: 'pct' }],
            def: 'Học kỳ đang diễn ra; khoa quản lý chương trình đào tạo của sinh viên (không có thì theo khoa của lớp) — cùng quy tắc trang Người học / Kết quả học tập. SV có hồ sơ học đã hủy tách dòng riêng.' }
        ]
      },
      {
        title: 'Theo khoa',
        blocks: [
          { khoi: 'NHANSU.DOINGU_KHOA', viz: 'table', title: 'Quy mô sinh viên và đội ngũ giảng viên theo khoa', span: 12, limit: 20,
            columns: [{ col: 'DONVI', label: 'Khoa', fmt: 'text' }, { col: 'SV_DANGHOC', label: 'SV đang học', fmt: 'num', bar: true },
                      { col: 'GV_COHUU', label: 'GV cơ hữu', fmt: 'num' }, { col: 'GV_THINHGIANG', label: 'GV thỉnh giảng', fmt: 'num' },
                      { col: 'TS_TRO_LEN_COHUU', label: 'TS trở lên (CH)', fmt: 'num' }, { col: 'TYLE_TS_COHUU_PCT', label: '% TS trở lên', fmt: 'pct' },
                      { col: 'SV_TREN_GV_COHUU', label: 'SV / GV cơ hữu', fmt: 'dec1' }, { col: 'SV_TREN_GV_TATCA', label: 'SV / tổng GV', fmt: 'dec1' }],
            def: 'Sinh viên đang học theo khoa quản lý chương trình (cùng định nghĩa trang Người học); giảng viên theo khoa trong hồ sơ cán bộ. Chỉ gồm khoa/viện; không gồm 8 học viên Bổ sung kiến thức do Phòng QLĐT&ĐBCL quản lý (tổng bảng nhỏ hơn ô Sinh viên đang học).' },
          { khoi: 'KETQUA.THEO_KHOA', viz: 'table', title: 'Kết quả học tập học kỳ gần nhất theo khoa', span: 7, limit: 20,
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].KY : ''; },
            columns: [{ col: 'KHOA', label: 'Khoa', fmt: 'text' }, { col: 'SO_SV', label: 'SV có KQ', fmt: 'num' }, { col: 'GPA_TB', label: 'Điểm TB', fmt: 'dec2', bar: true },
                      { col: 'PCT_GIOI_TRO_LEN', label: 'Giỏi+', fmt: 'pct' }, { col: 'PCT_YEU_KEM', label: 'Yếu – Kém', fmt: 'pct' }, { col: 'PCT_TC_DAT', label: 'TC đạt', fmt: 'pct' }],
            def: 'Khoa quản lý chương trình đào tạo trên dòng điểm của SV; điểm TB học kỳ hệ 4 đã tổng hợp.' },
          { khoi: 'TUYENSINH.THEO_KHOA', viz: 'hbar', title: 'Tỷ lệ nhập học theo khoa', span: 5, label: 'DONVI_TEN', fmt: 'pct', limit: 18,
            subtitleFn: function (r) { return r[0] && r[0].KE_HOACH ? 'Kế hoạch nhập học ' + r[0].KE_HOACH : ''; },
            y: [{ col: 'TY_LE_NHAP_HOC_PCT', label: 'Tỷ lệ nhập học', fmt: 'pct' }], transform: byDesc('TY_LE_NHAP_HOC_PCT'),
            tipCols: [{ col: 'TRUNG_TUYEN', label: 'Trúng tuyển' }, { col: 'DA_NHAP_HOC', label: 'Đã nhập học' }],
            def: 'Đã nhập học ÷ trúng tuyển theo khoa quản lý của chương trình trúng tuyển (kế hoạch nhập học năm nay).' }
        ]
      },
      {
        title: 'Tốt nghiệp & rèn luyện',
        blocks: [
          { khoi: 'TOTNGHIEP.XUHUONG_NAMHOC', viz: 'bar', title: 'Sinh viên tốt nghiệp theo năm học', span: 6, x: 'NAM_HOC', fmt: 'num',
            subtitle: 'Theo quyết định công nhận tốt nghiệp, tính vào năm học của học kỳ (đợt xét) gắn với quyết định · năm học hiện tại chưa kết thúc',
            y: [{ col: 'SO_SV_TOT_NGHIEP', label: 'SV tốt nghiệp', fmt: 'num' }],
            transform: function (r) { return r.map(function (x) { var o = Object.assign({}, x); o.NAM_HOC = String(x.NAM_HOC).replace('_', '-'); return o; }); },
            tipCols: [{ col: 'SO_QUYET_DINH', label: 'Số quyết định' }],
            def: 'Số sinh viên khác nhau trong các quyết định công nhận tốt nghiệp, theo năm học của học kỳ (đợt xét) gắn với quyết định; QĐ chưa gắn học kỳ thì theo ngày ký (01/09–31/08). QĐ ký cuối tháng 8 thuộc năm học vừa kết thúc. Cùng số với trang Người học và Công tác SV.' },
          { khoi: 'CTSV.DRL_XEPLOAI', viz: 'donut', title: 'Xếp loại rèn luyện học kỳ gần nhất', span: 6, label: 'XEPLOAI', value: 'SO_SV', fmt: 'num',
            colors: XEPLOAI_MAU, sort: false, centerLabel: 'sinh viên', valueLabel: 'Số SV',
            subtitleFn: function (r) { return r[0] ? 'Học kỳ ' + r[0].HOCKY + (dongLoat(r[0]) ? ' · ⚠ điểm nhập đồng loạt, chờ CTSV xác nhận' : '') : ''; },
            insight: function (r, f) {
              if (!r[0] || !dongLoat(r[0])) return '';
              return '⚠ ' + f.pct(r[0].PCT_DIEM_PHO_BIEN) + ' SV đúng ' + f.num(r[0].DIEM_PHO_BIEN) + ' điểm (nhập đồng loạt, chờ phòng CTSV xác nhận) — chưa nên so trực tiếp với các kỳ trước.';
            },
            def: 'Xếp loại lấy đúng kết quả rèn luyện đã lưu của trường (màn "Tổng hợp điểm rèn luyện"). ' + DEF_DONGLOAT }
        ]
      }
    ]
  });
})();
