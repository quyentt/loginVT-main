/* Dashboard Khảo thí – Thi phách (vai trò ApisThiPhach, ApisHocLaiThiLai, ApisQuanLyThiTracNghiem). Dữ liệu: AICREATE_DB_KHAOTHI (chỉ đọc). 2026-12-11 */
(function () {
  var NGUON = 'Đợt thi / danh sách thi / sinh viên trong danh sách thi (THI_DOTTHI, THI_DANHSACHTHI, THI_DANHSACHSINHVIEN)';
  var NGUON_XN = 'Xác nhận hoàn thành điểm thi theo danh sách thi (DIEM_XACNHAN loại XACNHAN_HOANTHANH_DIEMTHI) — cùng cách màn Nhập điểm theo danh sách thi đọc trạng thái';
  var NGUON_VANG = 'Xác nhận sau thi (QLTHI_XACNHANSAUTHI): V = vắng không phép, VP = vắng có phép, DC = đình chỉ, CC/KT = cảnh cáo/khiển trách';
  var EMPTY_HK = 'Học kỳ / phạm vi đang chọn chưa có phòng thi (dữ liệu thi theo danh sách thi có từ học kỳ 2025_2026_2).';
  var EMPTY_DIEM = 'Chưa có điểm thi lần 1 trong phạm vi đang chọn (phòng vừa thi chưa nhập điểm, hoặc học kỳ chưa có dữ liệu thi).';
  function pctTxt(v) { return v === null || v === undefined ? '–' : (Math.round(v * 10) / 10).toString().replace('.', ',') + '%'; }
  function n(v) { return (Number(v) || 0).toLocaleString('vi-VN'); }
  function sum(rows, col) { return rows.reduce(function (a, r) { return a + (Number(r[col]) || 0); }, 0); }
  function byBuoc(rows, b) { for (var i = 0; i < rows.length; i++) if (Number(rows[i].BUOC) === b) return rows[i]; return null; }
  // nhãn học kỳ trên trục: học kỳ chưa thi xong ghi thêm "(chưa xong)"
  function kyNhan(r) { return r.map(function (x) { return Object.assign({}, x, { HOC_KY_GOC: x.HOC_KY, HOC_KY: x.HOC_KY + (Number(x.KY_DA_XONG) === 1 ? '' : ' (chưa xong)') }); }); }

  AIDB.register({
    key: 'KHAOTHI',
    viec: [
      { khoi: 'KHAOTHI.KPI_HOCKY', col: 'SO_PHONG_CHUA_XN_QUA_14_NGAY', label: 'phòng thi đã thi quá 14 ngày chưa xác nhận điểm', muc: 'do', den: 'KHAOTHI.DST_CHUA_XACNHAN',
        link: ['/modules/kehoach/html/nhapdiemdst.html', '/modules/nhapdiem/html/nhapdiemdst.html'],
        sub: function (r, f) { return 'Học kỳ ' + r.HOC_KY + ' · đã xác nhận ' + f.num(r.SO_PHONG_XACNHAN) + '/' + f.num(r.SO_PHONG_DATHI) + ' phòng đã thi'; } }
    ],
    title: 'Tổng quan Khảo thí',
    subtitle: 'Tổ chức thi, nhập & xác nhận điểm thi, chất lượng điểm thi, thi lại và phúc khảo theo học kỳ',
    filters: [{ code: 'HOCKY', loai: 'KHAOTHI.HOCKY', label: 'Học kỳ' }, 'DONVI', 'HE'],
    filterNote: 'Học kỳ: chỉ các kỳ có dữ liệu thi theo danh sách thi, mặc định là kỳ có đợt thi bắt đầu gần nhất. Khoa = khoa quản lý học phần (tổ chức thi, điểm thi, phúc khảo); riêng điều kiện dự thi, vắng thi, thi lại lọc theo khoa quản lý sinh viên',
    footer: 'Một phòng thi = một danh sách thi (DST) có ít nhất 1 sinh viên; một lượt dự thi = một sinh viên trong một DST. Điểm thi = điểm bài thi kết thúc học phần (thang 10) nhập theo DST. Dữ liệu thi phách theo DST có từ học kỳ 2025_2026_2; Đông Á không dùng đánh phách / túi bài. Học kỳ mặc định = học kỳ có đợt thi đã bắt đầu gần nhất (không theo lịch đợt học), nên đợt thi / thi lại cuối kỳ vẫn hiện cho tới khi học kỳ sau bắt đầu thi.',
    sections: [
      {
        title: 'Tổ chức thi & xác nhận điểm thi', note: 'học kỳ đang chọn · học kỳ chưa thi xong: lượt dự thi, phòng thi, học phần, thi lại, phúc khảo chưa so với kỳ trước (dòng phụ ghi số cả kỳ trước); tỷ lệ điểm và vắng thi so với học kỳ trước',
        blocks: [{
          khoi: 'KHAOTHI.KPI_HOCKY', viz: 'kpis', nguon: NGUON,
          subtitleFn: function (r) { var x = r[0]; return x ? 'Học kỳ ' + x.HOC_KY + (x.HOC_KY_TRUOC ? ' · kỳ so sánh ' + x.HOC_KY_TRUOC : ' · chưa có học kỳ trước cùng loại để so sánh') : ''; },
          items: [
            { col: 'SO_LUOT_DUTHI', label: 'Lượt dự thi', icon: 'exam', fmt: 'num', prev: 'SO_LUOT_DUTHI_KT', hero: true,
              sub: function (r, f) { return f.num(r.SO_SV_DUTHI) + ' sinh viên' + (Number(r.KY_DA_XONG) !== 1 && r.SO_LUOT_DUTHI_CAKY_TRUOC ? ' · cả kỳ ' + r.HOC_KY_TRUOC + ': ' + f.num(r.SO_LUOT_DUTHI_CAKY_TRUOC) + ' lượt' : ''); },
              def: 'Số lượt sinh viên có tên trong danh sách thi của các đợt thi thuộc học kỳ (gồm lần 1 và thi lại, kể cả phòng chưa đến ngày thi). Chỉ so sánh với kỳ trước (học kỳ chính liền trước; học kỳ hè so với học kỳ hè năm trước) khi học kỳ đang xem đã thi xong — không còn phòng thi sắp tới và học kỳ sau đã bắt đầu thi. Học kỳ đang diễn ra chỉ ghi số của cả kỳ trước để tham khảo, vì các đợt thi / thi lại cuối kỳ chưa diễn ra.' },
            { col: 'SO_PHONGTHI', label: 'Phòng thi (danh sách thi)', icon: 'grid', fmt: 'num', prev: 'SO_PHONGTHI_KT',
              sub: function (r, f) { return f.num(r.SO_NGAYTHI) + ' ngày thi · ' + f.num(r.SO_DOTTHI) + ' đợt thi' + (Number(r.KY_DA_XONG) !== 1 && r.SO_PHONGTHI_CAKY_TRUOC ? ' · cả kỳ ' + r.HOC_KY_TRUOC + ': ' + f.num(r.SO_PHONGTHI_CAKY_TRUOC) : ''); },
              def: 'Số danh sách thi (mỗi danh sách = một phòng thi trong một ca) có ít nhất 1 sinh viên. So với kỳ trước chỉ khi học kỳ đang xem đã thi xong.' },
            { col: 'SO_HOCPHAN_THI', label: 'Học phần tổ chức thi', icon: 'book', fmt: 'num', prev: 'SO_HOCPHAN_THI_KT',
              def: 'Số học phần có ít nhất một danh sách thi có sinh viên trong học kỳ. So với kỳ trước chỉ khi học kỳ đang xem đã thi xong.' },
            { col: 'SO_LUOT_THILAI', label: 'Lượt thi lại', icon: 'refresh', fmt: 'num', prev: 'SO_LUOT_THILAI_KT',
              sub: function (r, f) { return pctTxt(100 * (r.SO_LUOT_THILAI || 0) / (r.SO_LUOT_DUTHI || 1)) + ' tổng lượt dự thi' + (Number(r.KY_DA_XONG) !== 1 && r.SO_LUOT_THILAI_CAKY_TRUOC ? ' · cả kỳ ' + r.HOC_KY_TRUOC + ': ' + f.num(r.SO_LUOT_THILAI_CAKY_TRUOC) : ''); },
              def: 'Lượt dự thi có lần thi ≥ 2 (sinh viên thi lại) trong danh sách thi của học kỳ. Số này tăng dần theo từng đợt thi lại: học kỳ đang diễn ra thường mới tổ chức đợt thi lại đầu, nên không so với kỳ trước (đã đủ các đợt thi lại) và không tô màu tốt / xấu.' },
            { col: 'PT_XN_PHONG_TREN_14_NGAY', label: 'Phòng thi > 14 ngày đã xác nhận điểm', icon: 'check', fmt: 'pct', meter: 'PT_XN_PHONG_TREN_14_NGAY',
              sub: function (r, f) { return f.num(r.SO_PHONG_XN_TREN_14_NGAY) + ' / ' + f.num(r.SO_PHONG_TREN_14_NGAY) + ' phòng · tính cả phòng vừa thi: ' + pctTxt(r.PT_PHONG_XACNHAN) + ' (' + f.num(r.SO_PHONG_XACNHAN) + ' / ' + f.num(r.SO_PHONG_DATHI) + ')'; },
              def: 'Trong các phòng đã thi quá 14 ngày, tỷ lệ phòng mà lần xác nhận gần nhất là "Xác nhận hoàn thành điểm thi" — giống trạng thái màn Nhập điểm theo danh sách thi. Không tính phòng vừa thi vì điểm thường được nhập và xác nhận sau khoảng 2 tuần (trung vị 14 ngày); tỷ lệ tính trên mọi phòng đã thi ghi ở dòng dưới để tham khảo. Trường chưa cấu hình hạn nộp điểm nên dùng mốc 14 ngày.' },
            { col: 'SO_PHONG_CHUA_XN_QUA_14_NGAY', label: 'Phòng thi > 14 ngày chưa xác nhận điểm', icon: 'alert', fmt: 'num', tone: ['#fdeaea', '#b42324'],
              sub: function (r, f) { return 'trong ' + f.num(r.SO_PHONG_CHUA_XACNHAN) + ' phòng đã thi chưa xác nhận'; },
              def: 'Phòng đã thi quá 14 ngày mà chưa xác nhận hoàn thành điểm. Trường chưa cấu hình hạn nộp điểm (hạn nộp điểm trong kế hoạch thi để trống) nên dùng mốc tham khảo 2 tuần. Danh sách chi tiết ở mục "Cần xử lý".' }
          ]
        }]
      },
      {
        title: 'Chất lượng điểm thi & quy chế thi', note: 'điểm thi lần 1 theo khoa quản lý học phần; vắng thi theo khoa quản lý sinh viên',
        blocks: [{
          khoi: 'KHAOTHI.KPI_CHATLUONG', viz: 'kpis', hero: false, nguon: NGUON,
          items: [
            { col: 'DIEM_TB_LAN1', label: 'Điểm thi trung bình (lần 1)', icon: 'star', fmt: 'dec2', prev: 'DIEM_TB_LAN1_KT', better: 'up',
              sub: function (r, f) { return f.num(r.SO_LUOT_LAN1_CODIEM) + ' lượt có điểm'; },
              def: 'Trung bình điểm bài thi kết thúc học phần lần 1 (thang 10) của các lượt đã có điểm trong học kỳ. Đợt thi đang diễn ra chưa có điểm nên chưa được tính.' },
            { col: 'PT_DUOI_4', label: 'Điểm thi dưới 4', icon: 'alert', fmt: 'pct', prev: 'PT_DUOI_4_KT', better: 'down', tone: ['#fff4e0', '#a15c00'],
              sub: function (r) { return r.PT_DUOI_4_KT !== null && r.PT_DUOI_4_KT !== undefined ? 'kỳ trước ' + pctTxt(r.PT_DUOI_4_KT) : ''; },
              def: 'Tỷ lệ lượt thi lần 1 có điểm bài thi < 4 trên tổng lượt lần 1 đã có điểm.' },
            { col: 'PT_TU_8', label: 'Điểm thi từ 8 trở lên', icon: 'award', fmt: 'pct', prev: 'PT_TU_8_KT', better: 'up',
              sub: function (r) { return r.PT_TU_8_KT !== null && r.PT_TU_8_KT !== undefined ? 'kỳ trước ' + pctTxt(r.PT_TU_8_KT) : ''; },
              def: 'Tỷ lệ lượt thi lần 1 có điểm bài thi ≥ 8 trên tổng lượt lần 1 đã có điểm.' },
            { col: 'PT_VANG', label: 'Vắng thi', icon: 'user', fmt: 'pct', prev: 'PT_VANG_KT', better: 'down',
              sub: function (r, f) { return f.num(r.SO_LUOT_VANG) + ' lượt · ' + f.num(r.SO_SV_VANG) + ' SV / ' + f.num(r.SO_LUOT_PHONG_DACHOT) + ' lượt'; },
              def: 'Lượt vắng thi (có phép + không phép) ÷ lượt dự thi của các phòng đã xác nhận hoàn thành điểm (trạng thái vắng chỉ được ghi khi chốt điểm). Lọc theo khoa quản lý sinh viên.' },
            { col: 'SO_DON_PK_DUYET', label: 'Đơn phúc khảo được duyệt', icon: 'file', fmt: 'num', prev: 'SO_DON_PK_DUYET_KT',
              sub: function (r, f) { return 'trên ' + f.num(r.SO_DON_PHUCKHAO) + ' đơn đăng ký (' + f.num(r.SO_SV_PHUCKHAO) + ' SV) · ' + f.num(r.SO_DON_PK_HUY_CHUANOPPHI) + ' hủy do chưa nộp phí' + (Number(r.KY_DA_XONG) !== 1 && r.SO_DON_PK_DUYET_CAKY_TRUOC ? ' · cả kỳ ' + r.HOC_KY_TRUOC + ': ' + f.num(r.SO_DON_PK_DUYET_CAKY_TRUOC) + ' đơn duyệt' : ''); },
              def: 'Số đơn phúc khảo bài thi của học kỳ có lần duyệt gần nhất là "Đơn đã được duyệt" (được chấm phúc khảo). Đơn bị hủy vì sinh viên chưa nộp phí phúc khảo (trạng thái "Đơn không được duyệt do chưa nộp phí (Hủy kết quả)") không tính — đây không phải khảo thí từ chối. Hệ thống phúc khảo theo danh sách thi dùng từ 04/2026. So với kỳ trước chỉ khi học kỳ đang xem đã thi xong.' }
          ]
        }]
      },
      {
        title: 'Xu hướng qua các học kỳ', note: 'các học kỳ có dữ liệu thi theo danh sách thi (từ học kỳ 2025_2026_2)',
        blocks: [
          { khoi: 'KHAOTHI.XUHUONG_HK', viz: 'bar', title: 'Lượt dự thi và lượt thi lại theo học kỳ', span: 6, x: 'HOC_KY', empty: 'Phạm vi đang chọn chưa có lượt dự thi.',
            transform: kyNhan,
            subtitleFn: function (r) { var l = r[r.length - 1], t = null; if (!l || Number(l.KY_DA_XONG) === 1) return '';
              // kỳ đối chiếu cùng loại: học kỳ chính so với học kỳ chính trước, học kỳ hè so với học kỳ hè
              for (var i = r.length - 2; i >= 0; i--) if (/_3$/.test(r[i].HOC_KY_GOC) === /_3$/.test(l.HOC_KY_GOC)) { t = r[i]; break; }
              return 'Học kỳ ' + l.HOC_KY_GOC + ' chưa thi xong: mới có ' + n(l.SO_DOT_THILAI) + ' đợt thi lại' + (t ? ' (kỳ ' + t.HOC_KY_GOC + ': ' + n(t.SO_DOT_THILAI) + ' đợt)' : '') + ', các đợt thi cuối kỳ chưa đủ'; },
            y: [{ col: 'SO_LUOT_DUTHI', label: 'Lượt dự thi', fmt: 'num' }, { col: 'SO_LUOT_THILAI', label: 'Lượt thi lại', fmt: 'num' }],
            tipExtra: function (r) { return [{ label: 'Phòng thi', value: n(r.SO_PHONGTHI) }, { label: 'Sinh viên dự thi', value: n(r.SO_SV) }, { label: 'Đơn phúc khảo', value: n(r.SO_DON_PHUCKHAO) }]; },
            nguon: NGUON, def: 'Mọi học kỳ có dữ liệu thi theo danh sách thi (không phụ thuộc bộ lọc học kỳ). Học kỳ 3 là học kỳ hè. Học kỳ ghi "(chưa xong)" còn phòng thi sắp tới hoặc học kỳ sau chưa bắt đầu thi: lượt dự thi và lượt thi lại mới gồm các đợt đã tổ chức (ví dụ mới có đợt thi lại đầu tiên), chưa so sánh được với học kỳ đã đủ các đợt.' },
          { khoi: 'KHAOTHI.XUHUONG_HK', viz: 'line', title: 'Tỷ lệ điểm thi dưới 4, từ 8 và vắng thi theo học kỳ', span: 6, x: 'HOC_KY', fmt: 'pct', axisFmt: 'pct0', empty: 'Phạm vi đang chọn chưa có lượt dự thi.',
            transform: kyNhan,
            y: [{ col: 'PT_DUOI_4_LAN1', label: '% điểm thi < 4', fmt: 'pct', color: '#dc3c3d' }, { col: 'PT_TU_8_LAN1', label: '% điểm thi ≥ 8', fmt: 'pct', color: '#0aac23' },
                { col: 'PT_VANG_PHONG_DACHOT', label: '% vắng thi', fmt: 'pct', color: '#fbb315' }],
            insight: function (r) { if (!r.length) return ''; var l = r[r.length - 1]; return 'Học kỳ ' + (l.HOC_KY_GOC || l.HOC_KY) + ': điểm thi TB lần 1 ' + String(l.DIEM_TB_THI_LAN1 === null ? '–' : l.DIEM_TB_THI_LAN1).replace('.', ',') + ', ' + pctTxt(l.PT_DUOI_4_LAN1) + ' dưới 4, vắng thi ' + pctTxt(l.PT_VANG_PHONG_DACHOT) + '.'; },
            def: '% điểm < 4 và ≥ 8 tính trên lượt thi lần 1 đã có điểm; % vắng tính trên lượt của phòng đã xác nhận hoàn thành điểm. Học kỳ đang diễn ra mới phản ánh các phòng đã có điểm.' }
        ]
      },
      {
        title: 'Tổ chức thi trong học kỳ',
        blocks: [
          { khoi: 'KHAOTHI.DOTTHI_TIENDO', viz: 'table', title: 'Các đợt thi và tiến độ', span: 12, limit: 15, empty: EMPTY_HK,
            columns: [
              { col: 'TEN_DOTTHI', label: 'Đợt thi', fmt: 'text' },
              { col: 'LOAI_DOT', label: 'Loại', fmt: 'text' },
              { col: 'HE_DAO_TAO', label: 'Hệ', fmt: 'text' },
              { col: 'TU_NGAY', label: 'Từ ngày', fmt: 'text' },
              { col: 'DEN_NGAY', label: 'Đến ngày', fmt: 'text' },
              { col: 'SO_PHONGTHI', label: 'Phòng thi', fmt: 'num' },
              { col: 'SO_LUOT_DUTHI', label: 'Lượt dự thi', fmt: 'num', bar: true },
              { col: 'SO_PHONG_DATHI', label: 'Phòng đã thi', fmt: 'num' },
              { col: 'PT_CODIEM_TREN_DATHI', label: 'Lượt có điểm', fmt: 'pct' },
              { col: 'SO_PHONG_XACNHAN_XONG', label: 'Phòng đã XN điểm', fmt: 'num' },
              { col: 'PT_PHONG_XACNHAN', label: '% XN / đã thi', fmt: 'pct', status: function (r) { var p = r.PT_PHONG_XACNHAN; if (p === null || p === undefined) return ['info', 'Chưa thi']; return [p >= 99 ? 'good' : p >= 90 ? 'warn' : 'info', pctTxt(p)]; } },
              { col: 'TRANG_THAI', label: 'Trạng thái', status: function (r) { var t = r.TRANG_THAI || ''; return [/xong/i.test(t) ? 'good' : /đang/i.test(t) ? 'warn' : 'info', t || '–']; } }
            ],
            nguon: NGUON + '; ' + NGUON_XN,
            def: 'Mỗi dòng là một đợt thi của học kỳ. "Lượt có điểm" = lượt đã có điểm ÷ lượt của các phòng đã thi. "% XN / đã thi" = phòng đã xác nhận hoàn thành điểm ÷ phòng đã thi.',
            insight: function (r) { var dang = r.filter(function (x) { return /đang|sắp/i.test(x.TRANG_THAI || ''); }); if (!dang.length) return 'Tất cả ' + r.length + ' đợt thi của học kỳ đã thi xong.'; return dang.length + ' đợt đang/sắp thi với ' + n(sum(dang, 'SO_LUOT_DUTHI')) + ' lượt dự thi; đợt kết thúc muộn nhất ngày ' + dang.map(function (x) { return x.DEN_NGAY; }).sort(function (a, b) { return a.split('/').reverse().join('') < b.split('/').reverse().join('') ? 1 : -1; })[0] + '.'; } },
          { khoi: 'KHAOTHI.LICHTHI_NGAY', viz: 'bar', title: 'Lịch thi theo ngày', span: 7, x: 'NGAY_THI', height: 240,
            y: [{ col: 'SO_LUOT_SV', label: 'Lượt sinh viên dự thi', fmt: 'num' }],
            subtitleFn: function (r) { if (!r.length) return ''; return (Number(r[0].HIENTAI) === 1 ? '7 ngày qua → 21 ngày tới' : 'Toàn bộ ngày thi của học kỳ') + ' · ' + r[0].NGAY_THI + ' – ' + r[r.length - 1].NGAY_THI; },
            tipExtra: function (r) { return [{ label: 'Thứ', value: r.THU }, { label: 'Ca thi', value: n(r.SO_CA) }, { label: 'Phòng thi (DST)', value: n(r.SO_PHONGTHI) }, { label: 'Phòng vật lý', value: n(r.SO_PHONG_SU_DUNG) }, { label: 'Học phần', value: n(r.SO_HOCPHAN) }, { label: 'Phòng chưa công bố lịch', value: n(r.SO_PHONG_CHUA_CONGBO) }, { label: 'Trạng thái', value: r.TRANG_THAI }]; },
            empty: 'Không có ca thi nào trong khoảng thời gian này.',
            nguon: NGUON + '; công bố lịch thi (QLTHI_CONGBOLICHTHI)',
            def: 'Học kỳ mặc định (học kỳ có đợt thi bắt đầu gần nhất): các ngày thi từ 7 ngày trước đến 21 ngày tới (mọi đợt thi). Học kỳ khác: toàn bộ ngày thi của học kỳ. "Chưa công bố" = phòng thi chưa công bố lịch chi tiết cho sinh viên.',
            insight: function (r) {
              if (!r.length) return '';
              var m = r.reduce(function (a, x) { return (x.SO_LUOT_SV || 0) > (a.SO_LUOT_SV || 0) ? x : a; });
              var s = 'Ngày thi đông nhất: ' + m.NGAY_THI + ' (' + m.THU + ') — ' + n(m.SO_LUOT_SV) + ' lượt, ' + n(m.SO_PHONGTHI) + ' phòng thi.';
              var cb = r.filter(function (x) { return x.TRANG_THAI !== 'Đã thi' && (x.SO_PHONG_CHUA_CONGBO || 0) > 0; });
              if (cb.length) s += ' ' + n(sum(cb, 'SO_PHONG_CHUA_CONGBO')) + ' phòng sắp thi (từ ' + cb[0].NGAY_THI + ') chưa công bố lịch cho sinh viên.';
              return s;
            } },
          { khoi: 'KHAOTHI.KIEMSOAT_LICHTHI', viz: 'table', title: 'Kiểm soát chất lượng tổ chức thi', span: 5, empty: EMPTY_HK,
            transform: function (r) { return r.map(function (x) { var st = Number(x.STT), v = Number(x.SO_SV_SAP_THI) || 0, g = '';
              if (st === 1) g = v ? v + ' sinh viên có lịch thi trùng giờ sắp tới' : 'Không có sinh viên trùng giờ thi sắp tới';
              else if (st === 2) g = v ? 'Tổng số chỗ thiếu ở các phòng sắp thi: ' + v : 'Các phòng sắp thi đều trong sức chứa';
              else if (st === 4) g = v ? v + ' lượt sinh viên chưa thấy lịch thi chi tiết' : 'Lịch 7 ngày tới đã công bố đủ';
              return Object.assign({}, x, { GHI_CHU: g }); }); },
            columns: [
              { col: 'CHI_TIEU', label: 'Chỉ tiêu', fmt: 'text', title: 'GHI_CHU' },
              { col: 'SAP_THI', label: 'Sắp thi', status: function (r) { var v = Number(r.SAP_THI) || 0, st = Number(r.STT); if (st === 3) return ['info', n(v)]; return [v > 0 ? (st === 5 ? 'warn' : 'crit') : 'good', n(v)]; } },
              { col: 'DA_THI', label: 'Đã thi', fmt: 'num' }
            ],
            nguon: NGUON + '; ca thi (THI_CATHI), sức chứa thi của phòng (TKB_PHONGHOC.SUCCHUATHI), công bố lịch thi (QLTHI_CONGBOLICHTHI)',
            def: '"Sắp thi" = phòng thi từ hôm nay trở đi, "Đã thi" = trước hôm nay. Trùng giờ = một sinh viên có hai lịch thi cùng ngày giao nhau về giờ (theo giờ bắt đầu / kết thúc của ca thi). Vượt sức chứa = tổng sinh viên các danh sách thi dùng chung một phòng cùng giờ lớn hơn sức chứa thi của phòng. Ghép phòng = một phòng vật lý có từ 2 danh sách thi cùng giờ (thông tin, không phải lỗi). Danh sách thi rỗng = danh sách đã tạo nhưng chưa có sinh viên. Rê chuột vào chỉ tiêu để xem số sinh viên ảnh hưởng.',
            insight: function (r) { var bad = r.filter(function (x) { return [1, 2, 4, 6].indexOf(Number(x.STT)) >= 0 && (Number(x.SAP_THI) || 0) > 0; });
              if (r[0] && !(Number(r[0].SO_PHONG_SAP_THI_TONG) > 0)) return 'Học kỳ đang xem không còn phòng thi sắp tới; cột "Đã thi" dùng để rà soát lại sau kỳ thi.';
              if (!bad.length) return n(r[0].SO_PHONG_SAP_THI_TONG) + ' phòng thi sắp tới không có trùng giờ, vượt sức chứa hay phòng chưa công bố.';
              return 'Cần xử lý trước ngày thi: ' + bad.map(function (x) { return x.CHI_TIEU.toLowerCase() + ' (' + n(x.SAP_THI) + ')'; }).join('; ') + '.'; } }
        ]
      },
      {
        title: 'Kết quả thi',
        blocks: [
          { khoi: 'KHAOTHI.PHODIEM', viz: 'bar', title: 'Phổ điểm thi lần 1', span: 7, x: 'KHOANG_DIEM', fmt: 'pct', axisFmt: 'pct0', empty: EMPTY_DIEM,
            y: [{ col: 'PT_KY_NAY', label: 'Học kỳ đang xem', fmt: 'pct' }, { col: 'PT_KY_TRUOC', label: 'Học kỳ trước', fmt: 'pct' }],
            subtitleFn: function (r) { if (!r.length) return ''; return 'Tỷ lệ lượt theo khoảng điểm · ' + r[0].HOC_KY + ' (' + n(sum(r, 'SO_LUOT_KY_NAY')) + ' lượt)' + (r[0].HOC_KY_TRUOC ? ' so với ' + r[0].HOC_KY_TRUOC + ' (' + n(sum(r, 'SO_LUOT_KY_TRUOC')) + ' lượt)' : ''); },
            tipExtra: function (r) { return [{ label: 'Lượt học kỳ đang xem', value: n(r.SO_LUOT_KY_NAY) }, { label: 'Lượt học kỳ trước', value: n(r.SO_LUOT_KY_TRUOC) }]; },
            nguon: NGUON, def: 'Điểm bài thi kết thúc học phần lần 1 (thang 10) của các lượt đã có điểm, chia 10 khoảng; mỗi cột là % trên tổng lượt có điểm của học kỳ đó. Học kỳ trước = học kỳ chính liền trước có dữ liệu thi (học kỳ hè so với học kỳ hè năm trước).' },
          { khoi: 'KHAOTHI.DIEMCHU', viz: 'bar', title: 'Điểm chữ học phần sau thi lần 1', span: 5, x: 'DIEM_CHU', empty: 'Chưa có lượt thi lần 1 đã thi trong phạm vi đang chọn.',
            y: [{ col: 'SO_LUOT', label: 'Số lượt', fmt: 'num' }],
            tipExtra: function (r) { return [{ label: '% trên lượt có điểm chữ', value: r.PT_TREN_LUOT_CO_DIEM === null || r.PT_TREN_LUOT_CO_DIEM === undefined ? '–' : pctTxt(r.PT_TREN_LUOT_CO_DIEM) }, { label: '% trên lượt đã thi', value: pctTxt(r.PT_TREN_LUOT_DATHI) }]; },
            nguon: 'Điểm tổng kết học phần (DIEM_NGUOIHOC_TONGKETMON) nối theo sinh viên, học phần, lần thi, lớp',
            def: 'Lượt đã thi lần 1 theo điểm chữ học phần (đã tổng hợp điểm quá trình + điểm thi). "Chưa có" = chưa tính điểm tổng kết học phần (chủ yếu các phòng vừa thi chưa nhập điểm).',
            insight: function (r) { var f = r.filter(function (x) { return x.DIEM_CHU === 'F'; })[0], c = r.filter(function (x) { return x.DIEM_CHU === 'Chưa có'; })[0]; var s = f ? 'Điểm F chiếm ' + pctTxt(f.PT_TREN_LUOT_CO_DIEM) + ' lượt đã có điểm chữ.' : ''; if (c) s += ' ' + n(c.SO_LUOT) + ' lượt chưa có điểm học phần.'; return s.trim(); } }
        ]
      },
      {
        title: 'Điều kiện dự thi, thi lại & phúc khảo',
        blocks: [
          { khoi: 'KHAOTHI.DIEUKIEN_DUTHI', viz: 'donut', title: 'Điều kiện dự thi lần 1', span: 4, label: 'TEN_NHOM', value: 'SO_LUOT', centerLabel: 'lượt đăng ký', empty: EMPTY_HK,
            tipCols: [{ col: 'SO_SV', label: 'Số SV' }, { col: 'SO_LOP', label: 'Số lớp' }],
            nguon: 'Đăng ký lớp học phần (không tính rút học phần) + duyệt điều kiện dự thi (QLTHI_XACNHANTRUOCTHI)',
            def: 'Lượt đăng ký các lớp học phần chính có tổ chức thi trong học kỳ. Không đủ điều kiện = lần duyệt gần nhất là Điều kiện điểm / Nghỉ vượt quy định / Điểm liệt — cùng cách hàm duyệt điều kiện dự thi của thi phách. Lọc theo khoa quản lý sinh viên.',
            insight: function (r) { var k = r.filter(function (x) { return /^KHONGDU/.test(x.MA_NHOM || ''); }); var t = sum(r, 'SO_LUOT'); if (!k.length) return 'Không có lượt nào bị cấm thi.'; return n(sum(k, 'SO_LUOT')) + ' lượt không đủ điều kiện dự thi (' + pctTxt(100 * sum(k, 'SO_LUOT') / (t || 1)) + ').'; } },
          { khoi: 'KHAOTHI.THILAI_PHEU', viz: 'funnel', title: 'Phễu thi lại', span: 4, label: 'TEN_BUOC', value: 'SO_LUOT', empty: 'Học kỳ / phạm vi đang chọn chưa có dữ liệu thi lại theo danh sách thi.',
            transform: function (r) { var b6 = byBuoc(r, 6) || {}; return r.filter(function (x) { return Number(x.BUOC) <= 5; }).map(function (x) { return Object.assign({}, x, { HOCLAI_LUOT: b6.SO_LUOT || 0, HOCLAI_SV: b6.SO_SV || 0 }); }); },
            nguon: 'Điểm tổng kết học phần lần 1 đánh giá "Thi lại" (DIEM_NGUOIHOC_TONGKETMON) và đăng ký thi lại của sinh viên (QLHLTL_NGUOIHOC, DANGKY_THI_HOCPHAN_KETQUA), danh sách thi lần ≥ 2',
            def: 'Thuộc diện thi lại (tổng kết học phần lần 1 đánh giá Thi lại, cộng các lượt sinh viên đã đăng ký thi lại) → sinh viên đã đăng ký thi lại → có tên trong danh sách thi lại → đã có điểm thi lại → đạt học phần sau thi lại (đơn vị: lượt sinh viên – học phần). Lọc theo khoa quản lý sinh viên. Học kỳ đang diễn ra: các bước sau tăng dần theo từng đợt thi lại.',
            insight: function (r) { var b1 = byBuoc(r, 1), b2 = byBuoc(r, 2), b4 = byBuoc(r, 4), b5 = byBuoc(r, 5); var s = '';
              if (b1 && b1.SO_LUOT) s = n(b1.SO_LUOT - (b2 ? b2.SO_LUOT : 0)) + ' lượt thuộc diện nhưng không đăng ký thi lại (' + pctTxt(100 * (b1.SO_LUOT - (b2 ? b2.SO_LUOT : 0)) / b1.SO_LUOT) + ').';
              if (b4 && b4.SO_LUOT) s += ' Tỷ lệ đạt sau thi lại: ' + pctTxt(100 * (b5 ? b5.SO_LUOT : 0) / b4.SO_LUOT) + ' lượt đã có điểm thi lại.';
              return s.trim(); },
            subtitleFn: function (r) { return r[0] && r[0].HOCLAI_LUOT ? n(r[0].HOCLAI_LUOT) + ' lượt (' + n(r[0].HOCLAI_SV) + ' SV) không đạt sau thi lại, phải học lại' : ''; } },
          { khoi: 'KHAOTHI.PHUCKHAO', viz: 'funnel', title: 'Phúc khảo bài thi', span: 4, label: 'TEN_BUOC', value: 'SO_DON', empty: 'Học kỳ này chưa có đơn phúc khảo.',
            transform: function (r) {
              var g = function (b) { var x = byBuoc(r, b); return x ? Number(x.SO_DON) || 0 : 0; };
              var ex = { HUY_PHI: g(3), KHONG_DUYET: g(4), CHUA_XU_LY: g(5), DIEM_GIAM: g(8), GIU_NGUYEN: g(9) };
              return r.filter(function (x) { return [1, 2, 6, 7].indexOf(Number(x.BUOC)) >= 0; }).map(function (x) { return Object.assign({}, x, ex); });
            },
            nguon: 'Đơn phúc khảo theo danh sách thi (THI_DANHSACHSINHVIEN_PHUCKHAO), duyệt đơn (THI_PHUCKHAO_XACNHAN), điểm chấm phúc khảo (THI_PHUCKHAO_KETQUA)',
            def: 'Đơn đã đăng ký → được duyệt chấm phúc khảo → đã có kết quả chấm → điểm tăng so với điểm gốc. Đơn không đi tiếp chủ yếu do sinh viên chưa nộp phí phúc khảo nên đơn bị hủy (trạng thái "Đơn không được duyệt do chưa nộp phí (Hủy kết quả)") — không phải khảo thí từ chối. Không gồm phúc khảo hệ cũ theo túi bài (đến 01/2026).',
            subtitleFn: function (r) { return r[0] ? n(r[0].SO_DON) + ' đơn của ' + n(r[0].SO_SV) + ' sinh viên' : ''; },
            insight: function (r) { var x = r[0]; if (!x) return ''; var s = 'Hủy do chưa nộp phí phúc khảo: ' + n(x.HUY_PHI) + ' đơn';
              if (x.KHONG_DUYET) s += '; không duyệt vì lý do khác: ' + n(x.KHONG_DUYET);
              if (x.CHUA_XU_LY) s += '; chờ nộp phí / đang xem xét: ' + n(x.CHUA_XU_LY);
              return s + '. Sau chấm phúc khảo: giảm điểm ' + n(x.DIEM_GIAM) + ', giữ nguyên ' + n(x.GIU_NGUYEN) + '.'; } }
        ]
      },
      {
        title: 'Theo khoa',
        blocks: [
          { khoi: 'KHAOTHI.NHAPDIEM_KHOA', viz: 'table', title: 'Nhập và xác nhận điểm thi theo khoa quản lý học phần', span: 12, limit: 20, empty: EMPTY_HK,
            columns: [
              { col: 'KHOA', label: 'Khoa quản lý HP', fmt: 'text' },
              { col: 'SO_PHONG_DATHI', label: 'Phòng đã thi', fmt: 'num' },
              { col: 'SO_PHONG_XACNHAN', label: 'Đã XN', fmt: 'num' },
              { col: 'SO_PHONG_CHUA_CO_DIEM', label: 'Chưa có điểm', fmt: 'num', bar: true },
              { col: 'SO_PHONG_DANG_NHAP', label: 'Đang nhập', fmt: 'num' },
              { col: 'SO_PHONG_DU_DIEM_CHUA_XN', label: 'Đủ điểm, chưa XN', status: function (r) { var v = Number(r.SO_PHONG_DU_DIEM_CHUA_XN) || 0; return [v > 0 ? 'warn' : 'good', n(v)]; } },
              { col: 'PT_PHONG_XACNHAN', label: '% XN / đã thi', fmt: 'pct' },
              { col: 'SO_PHONG_THI_TREN_14_NGAY', label: 'Phòng thi > 14 ngày', fmt: 'num' },
              { col: 'PT_XACNHAN_PHONG_TREN_14_NGAY', label: '% XN phòng > 14 ngày', status: function (r) { var p = r.PT_XACNHAN_PHONG_TREN_14_NGAY; if (p === null || p === undefined) return ['info', '–']; p = Number(p); return [p >= 99.95 ? 'good' : p >= 90 ? 'warn' : 'crit', pctTxt(p)]; } },
              { col: 'SO_PHONG_CHUA_XN_QUA_14_NGAY', label: '> 14 ngày chưa XN', fmt: 'num', status: function (r) { var v = Number(r.SO_PHONG_CHUA_XN_QUA_14_NGAY) || 0; return [v > 0 ? 'crit' : 'good', n(v)]; } },
              { col: 'SO_NGAY_CHOT_TRUNG_VI', label: 'Ngày chốt điểm (trung vị)', fmt: 'dec1' }
            ],
            nguon: NGUON_XN,
            def: 'Phòng đã thi (ngày thi trước hôm nay) của học phần do khoa quản lý. Với phòng chưa xác nhận: "Chưa có điểm" = chưa nhập điểm nào; "Đang nhập" = mới có điểm một phần sinh viên; "Đủ điểm, chưa XN" = mọi sinh viên đã có điểm hoặc được ghi vắng / đình chỉ, chỉ còn chờ khoa bấm xác nhận (cùng cách tính với danh sách "Cần xử lý"). "% XN / đã thi" bị kéo thấp tạm thời bởi các phòng vừa thi; chỉ số đánh giá đúng tiến độ là "% XN phòng > 14 ngày" (phòng đã thi quá 14 ngày đã xác nhận hoàn thành điểm). Sắp theo số phòng quá 14 ngày chưa xác nhận. "Ngày chốt điểm (trung vị)" = số ngày từ ngày thi đến lần xác nhận hoàn thành điểm đầu tiên.',
            insight: function (r) { var q = r.filter(function (x) { return (x.SO_PHONG_CHUA_XN_QUA_14_NGAY || 0) > 0; }); if (!q.length) return 'Không có phòng nào quá 14 ngày chưa xác nhận điểm.'; var du = sum(r, 'SO_PHONG_DU_DIEM_CHUA_XN'); return n(sum(q, 'SO_PHONG_CHUA_XN_QUA_14_NGAY')) + ' phòng quá 14 ngày chưa xác nhận điểm, thuộc: ' + q.map(function (x) { return x.KHOA + ' (' + n(x.SO_PHONG_CHUA_XN_QUA_14_NGAY) + ')'; }).join(', ') + '.' + (du ? ' ' + n(du) + ' phòng đã đủ điểm, chỉ chưa bấm xác nhận.' : ''); } },
          { khoi: 'KHAOTHI.KHOA_KETQUA', viz: 'table', title: 'Chất lượng điểm thi lần 1 theo khoa quản lý học phần', span: 12, limit: 20, empty: EMPTY_DIEM,
            columns: [
              { col: 'KHOA_QUANLY_HP', label: 'Khoa', fmt: 'text' },
              { col: 'SO_HOCPHAN', label: 'Học phần', fmt: 'num' },
              { col: 'SO_LUOT_CODIEM', label: 'Lượt có điểm', fmt: 'num' },
              { col: 'DIEM_TB_THI', label: 'Điểm TB', fmt: 'dec2' },
              { col: 'DIEM_TB_THI_KY_TRUOC', label: 'TB kỳ trước', fmt: 'dec2' },
              { col: 'PT_DUOI_4', label: '% < 4', fmt: 'pct', bar: true },
              { col: 'PT_DUOI_4_KY_TRUOC', label: '% < 4 kỳ trước', fmt: 'pct' },
              { col: 'PT_TU_8', label: '% ≥ 8', fmt: 'pct' }
            ],
            nguon: NGUON, def: 'Điểm bài thi lần 1 (thang 10) của các học phần do khoa quản lý; kỳ trước = học kỳ chính liền trước có dữ liệu thi (học kỳ hè so với học kỳ hè năm trước, không có thì để trống). Sắp theo % điểm dưới 4 giảm dần.' },
          { khoi: 'KHAOTHI.VANGTHI_KHOA', viz: 'table', title: 'Vắng thi theo khoa quản lý sinh viên', span: 7, limit: 20, empty: 'Chưa có phòng thi nào đã xác nhận điểm trong phạm vi đang chọn.',
            columns: [
              { col: 'KHOA_QUANLY_SV', label: 'Khoa', fmt: 'text' },
              { col: 'SO_LUOT_DATHI_DACHOT', label: 'Lượt (phòng đã chốt)', fmt: 'num' },
              { col: 'VANG_KHONG_PHEP', label: 'Vắng KP', fmt: 'num' },
              { col: 'VANG_CO_PHEP', label: 'Vắng CP', fmt: 'num' },
              { col: 'PT_VANG_THI', label: '% vắng', fmt: 'pct', status: function (r) { var p = Number(r.PT_VANG_THI) || 0; return [p >= 5 ? 'crit' : p >= 3 ? 'warn' : 'good', pctTxt(p)]; } },
              { col: 'SO_SV_VANG', label: 'SV vắng', fmt: 'num' }
            ],
            nguon: NGUON_VANG,
            def: 'Tính trên lượt dự thi của các phòng đã xác nhận hoàn thành điểm (trạng thái vắng ghi khi chốt điểm). KP = không phép, CP = có phép. Màu: ≥ 5% đỏ, ≥ 3% vàng.',
            insight: function (r) { var dc = sum(r, 'DINH_CHI_THI'), cc = sum(r, 'CANH_CAO_KHIEN_TRACH'); return 'Đình chỉ thi: ' + n(dc) + ' lượt; cảnh cáo / khiển trách: ' + n(cc) + ' lượt.'; } },
          { khoi: 'KHAOTHI.DIEUKIEN_KHOA', viz: 'hbar', title: 'Không đủ điều kiện dự thi theo khoa quản lý sinh viên', span: 5, label: 'KHOA_QUANLY_SV', limit: 20, empty: EMPTY_HK,
            y: [{ col: 'PT_KHONGDU_DK', label: '% lượt không đủ ĐK', fmt: 'pct' }],
            statusOf: function (r) { var p = Number(r.PT_KHONGDU_DK) || 0; return p >= 12 ? 'crit' : p >= 8 ? 'warn' : 'info'; },
            tipCols: [{ col: 'SO_LUOT_KHONGDU_DK', label: 'Lượt không đủ ĐK', fmt: 'num' }, { col: 'SO_LUOT_DANGKY', label: 'Lượt đăng ký', fmt: 'num' },
                      { col: 'DIEUKIEN_DIEM', label: 'Do điều kiện điểm', fmt: 'num' }, { col: 'NGHI_VUOT_QUYDINH', label: 'Do nghỉ vượt quy định', fmt: 'num' }, { col: 'DIEM_LIET', label: 'Do điểm liệt', fmt: 'num' },
                      { col: 'SO_SV_BI_CAM_THI', label: 'SV bị cấm thi ≥ 1 học phần', fmt: 'num' }, { col: 'SO_SV_DANGKY', label: 'SV đăng ký', fmt: 'num' }],
            nguon: 'Đăng ký lớp học phần (không tính rút học phần) + duyệt điều kiện dự thi (QLTHI_XACNHANTRUOCTHI)',
            def: 'Tỷ lệ lượt đăng ký lớp học phần chính có tổ chức thi bị duyệt không đủ điều kiện dự thi lần 1 (điều kiện điểm, nghỉ vượt quy định, điểm liệt), theo khoa quản lý sinh viên. Màu: ≥ 12% đỏ, ≥ 8% vàng. Số sinh viên tổng ở nhận xét đếm mỗi sinh viên một lần (sinh viên học 2 chương trình ở 2 khoa có mặt ở cả 2 dòng khoa).',
            insight: function (r) { if (!r.length) return ''; var x = r[0];
              return 'Tổng ' + n(x.TONG_LUOT_KHONGDU_DK) + ' lượt không đủ ĐK (' + pctTxt(x.TONG_PT_KHONGDU_DK) + '), ' + n(x.TONG_SV_BI_CAM_THI) + ' / ' + n(x.TONG_SV_DANGKY) + ' sinh viên bị cấm thi ít nhất 1 học phần; cao nhất: ' + x.KHOA_QUANLY_SV + ' (' + pctTxt(x.PT_KHONGDU_DK) + ').'; } }
        ]
      },
      {
        title: 'Cần xử lý',
        blocks: [
          { khoi: 'KHAOTHI.DST_CHUA_XACNHAN', viz: 'table', title: 'Phòng thi đã thi chưa xác nhận hoàn thành điểm (cũ nhất trước)', span: 12, rank: true, limit: 15,
            empty: 'Tất cả phòng đã thi đều đã xác nhận hoàn thành điểm.',
            columns: [
              { col: 'NGAY_THI', label: 'Ngày thi', fmt: 'text' },
              { col: 'SO_NGAY_TU_KHI_THI', label: 'Số ngày', status: function (r) { var d = Number(r.SO_NGAY_TU_KHI_THI) || 0; return [d > 14 ? 'crit' : d > 7 ? 'warn' : 'info', d + ' ngày']; } },
              { col: 'MA_HOCPHAN', label: 'Mã HP', fmt: 'text' },
              { col: 'TEN_HOCPHAN', label: 'Học phần', fmt: 'text' },
              { col: 'KHOA_QUANLY_HP', label: 'Khoa', fmt: 'text' },
              { col: 'MA_DST', label: 'Mã danh sách thi', fmt: 'text', title: 'TEN_DOTTHI' },
              { col: 'SO_SV', label: 'Sĩ số', fmt: 'num' },
              { col: 'SO_CODIEM', label: 'Có điểm', fmt: 'num' },
              { col: 'SO_VANG_KHONGDIEM', label: 'Vắng', fmt: 'num' },
              { col: 'TINH_TRANG', label: 'Tình trạng', status: function (r) { var t = r.TINH_TRANG || '', d = Number(r.SO_NGAY_TU_KHI_THI) || 0; return [/Đủ điểm|mở khóa/i.test(t) ? 'warn' : d > 14 ? 'crit' : 'info', t || '–']; } }
            ],
            nguon: NGUON_XN + '; vắng thi: ' + NGUON_VANG,
            def: 'Tối đa 50 phòng đã thi của học kỳ chưa có xác nhận hoàn thành điểm, ngày thi cũ nhất lên đầu. "Đủ điểm, chưa bấm xác nhận" = mọi sinh viên đã có điểm hoặc được ghi vắng / đình chỉ nhưng khoa chưa bấm xác nhận.',
            subtitleFn: function (r) { if (!r.length) return ''; var q = r.filter(function (x) { return (x.SO_NGAY_TU_KHI_THI || 0) > 14; }).length; return q ? q + ' phòng đã quá 14 ngày' : 'Không có phòng nào quá 14 ngày'; } },
          { khoi: 'KHAOTHI.HP_DIEMTHAP', viz: 'table', title: 'Học phần có tỷ lệ điểm thi dưới 4 cao nhất', span: 12, rank: true, limit: 15,
            empty: 'Chưa có học phần nào đủ 50 lượt có điểm thi lần 1 trong phạm vi đang chọn.',
            columns: [
              { col: 'MA_HOCPHAN', label: 'Mã HP', fmt: 'text' },
              { col: 'TEN_HOCPHAN', label: 'Học phần', fmt: 'text' },
              { col: 'KHOA_QUANLY_HP', label: 'Khoa', fmt: 'text' },
              { col: 'SO_PHONGTHI', label: 'Phòng thi', fmt: 'num' },
              { col: 'SO_LUOT_CODIEM', label: 'Lượt có điểm', fmt: 'num' },
              { col: 'DIEM_TB_THI', label: 'Điểm TB', fmt: 'dec2' },
              { col: 'SO_LUOT_DUOI_4', label: 'Lượt < 4', fmt: 'num' },
              { col: 'PT_DUOI_4', label: '% < 4', fmt: 'pct', status: function (r) { var p = Number(r.PT_DUOI_4) || 0; return [p >= 50 ? 'crit' : p >= 30 ? 'warn' : 'info', pctTxt(p)]; } },
              { col: 'PT_TU_8', label: '% ≥ 8', fmt: 'pct' }
            ],
            nguon: NGUON,
            def: 'Học phần có ít nhất 50 lượt thi lần 1 đã có điểm trong học kỳ, xếp theo % điểm bài thi dưới 4 (15 học phần đầu). Gợi ý xem lại đề thi / giảng dạy.' }
        ]
      }
    ]
  });
})();
