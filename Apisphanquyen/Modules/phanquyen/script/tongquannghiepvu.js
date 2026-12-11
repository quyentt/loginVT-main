/*----------------------------------------------
--Màn hình : Tổng quan nghiệp vụ phân quyền dữ liệu (bản nghiệp vụ B3.1)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayTongQuan (toàn bộ + từng phân hệ đã khai CN_QT_PQ) / LayDSNhatKy (30 ngày gần nhất)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : "Cần xử lý" lấy từ chỉ số của LayTongQuan (LayDSCanhBao của bản V7 chưa có trên DB).
--           Thẻ quyền theo nhóm (trước để mờ "Sắp có") nay mở màn Quyền tự cập nhật theo vai trò (vaitrotheomau.html).
--           Bảng "Quyền theo phân hệ": cột số căn phải (pq-num), số 0 tô nhạt.
----------------------------------------------*/
function TongQuanNghiepVu() { };
TongQuanNghiepVu.prototype = {
    init: function () {
        var me = this;
        PQB.css();
        PQ.whenAll([PQB.napPhanHe, PQ.loadChucNang, PQ.loadLoaiDoiTuong], function (kq) {
            me.dsPH = kq[0];
            var co = {};
            $.each(kq[1], function (i, c) { if (String(c.MA).toUpperCase() === 'CN_QT_PQ') co[$.trim(c.UD)] = 1; });
            me.dsKhai = $.grep(kq[0], function (p) { return co[$.trim(p.TEN)]; });
            PQB.mapLoai = PQ.mapOf(kq[2], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
            me.tai();
        });
        $('#btnTQN_TaiLai').click(function () { me.tai(); });
        $(document).off('click.pqnav').on('click.pqnav', '[data-pq-file]', function () { PQB.moManHinh($(this).attr('data-pq-file')); });
    },

    tai: function () {
        this.taiTong();
        this.taiPH();
        this.taiGanDay();
    },

    taiTong: function () {
        $('#zoneTQN_CanXuLy').html('<div class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        PQB.goi(PQB.API.TONGQUAN, { 'strUngDung_Id': '', 'strNguoiDung_Id': '' }, function (dt) {
            var m = {};
            $.each(dt, function (i, r) { m[PQ.g(r, 'MA_CHISO')] = +PQ.g(r, 'SO_LUONG') || 0; });
            var viec = [];
            if (m.DONG_BO_LOI_24H) viec.push(['err', 'fa-refresh', m.DONG_BO_LOI_24H, 'lượt cập nhật quyền tự động bị lỗi trong 24 giờ qua — quyền theo vai trò có thể chưa đúng.', 'nhatkydongbo.html', 'Xem nhật ký đồng bộ']);
            if (m.DA_HET_HAN) viec.push(['', 'fa-calendar-times-o', m.DA_HET_HAN, 'dòng quyền đã hết hạn — không còn tác dụng, nên thu hồi cho gọn hoặc gia hạn nếu vẫn cần.', 'nguoidungquyen.html', 'Mở quyền theo người']);
            if (m.SAP_HET_HAN_30_NGAY) viec.push(['', 'fa-clock-o', m.SAP_HET_HAN_30_NGAY, 'dòng quyền sẽ hết hạn trong 30 ngày tới.', 'nguoidungquyen.html', 'Mở quyền theo người']);
            if (m.DANG_TAM_KHOA) viec.push(['', 'fa-lock', m.DANG_TAM_KHOA, 'người đang bị tạm khóa mọi quyền dữ liệu.', 'nguoidungquyen.html', 'Mở quyền theo người']);
            $('#zoneTQN_CanXuLy').html('<div class="tqn-todo">' + (viec.length ? $.map(viec, function (v) {
                return '<div class="tqn-todo-i ' + v[0] + '"><i class="fa ' + v[1] + '"></i><span><b>' + PQB.soVN(v[2]) + '</b> ' + PQ.esc(v[3]) + '</span>'
                    + '<a class="btn btn-default btn-sm" href="javascript:void(0)" data-pq-file="' + v[4] + '">' + PQ.esc(v[5]) + ' <i class="fa fa-long-arrow-right"></i></a></div>';
            }).join('') : '<div class="tqn-todo-i ok"><i class="fa fa-check-circle"></i><span>Không có việc gì cần xử lý.</span></div>') + '</div>');
            $('#zoneTQN_Kpi').html(
                PQB.kpiHtml('pq-ok', 'fa-filter', m.CHUC_NANG_DA_BAT_LOC, 'Chức năng đã bật lọc', 'đang lọc dữ liệu theo quyền') +
                PQB.kpiHtml('', 'fa-users', m.SO_NGUOI_CO_QUYEN, 'Người có quyền dữ liệu', 'có ít nhất một dòng quyền') +
                PQB.kpiHtml('', 'fa-check', m.SO_DONG_CHO_PHEP, 'Dòng cho phép', 'phạm vi dữ liệu được thấy') +
                PQB.kpiHtml(m.SO_DONG_CHAN ? 'pq-err' : '', 'fa-ban', m.SO_DONG_CHAN, 'Dòng chặn', 'chặn luôn thắng cho phép'));
        }, function (s) { $('#zoneTQN_CanXuLy').html('<div class="pq-note pq-note-warn"><i class="fa fa-exclamation-triangle"></i><span>' + PQ.esc(s) + '</span></div>'); });
    },

    taiPH: function () {
        var me = this, ds = me.dsKhai || [], kq = [], con = ds.length;
        if (!con) { $('#tblTQN_PH tbody').html(PQB.dongTrong(7, 'Chưa phân hệ nào được khai "Phân quyền dữ liệu".')); return; }
        $('#tblTQN_PH tbody').html(PQB.dangTai(7));
        var xong = function () {
            kq.sort(function (a, b) { return (b.m.SO_NGUOI_CO_QUYEN || 0) - (a.m.SO_NGUOI_CO_QUYEN || 0) || String(a.TEN).localeCompare(String(b.TEN), 'vi'); });
            var h = '';
            // Ô số: căn phải (pq-num); 0 tô nhạt cho dễ thấy phân hệ nào thật sự có quyền
            var so = function (n, strBoc) {
                if (!n) return '<td class="pq-num"><span class="tqn-0">0</span></td>';
                var s = PQB.soVN(n);
                return '<td class="pq-num">' + (strBoc ? '<span class="' + strBoc + '">' + s + '</span>' : s) + '</td>';
            };
            $.each(kq, function (i, p) {
                var m = p.m;
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqb-left"><b>' + PQ.esc(p.TEN) + '</b>' + (p.loi ? '<div class="pqb-warn">' + PQ.esc(p.loi) + '</div>' : '') + '</td>'
                    + so(m.CHUC_NANG_DA_BAT_LOC)
                    + so(m.SO_NGUOI_CO_QUYEN)
                    + so(m.SO_DONG_CHO_PHEP)
                    + so(m.SO_DONG_CHAN, 'tqn-chan')
                    + so(m.SAP_HET_HAN_30_NGAY, 'pq-pill pq-pill-warn') + '</tr>';
            });
            $('#tblTQN_PH tbody').html(h);
        };
        $.each(ds, function (i, p) {
            PQB.goi(PQB.API.TONGQUAN, { 'strUngDung_Id': p.ID, 'strNguoiDung_Id': '' }, function (dt) {
                var m = {};
                $.each(dt, function (j, r) { m[PQ.g(r, 'MA_CHISO')] = +PQ.g(r, 'SO_LUONG') || 0; });
                kq.push({ TEN: p.TEN, m: m });
                if (--con === 0) xong();
            }, function (s) { kq.push({ TEN: p.TEN, m: {}, loi: s }); if (--con === 0) xong(); });
        });
    },

    taiGanDay: function () {
        var den = new Date(), tu = new Date(den.getTime() - 30 * 86400000);
        $('#zoneTQN_GanDay').html('<div class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        PQB.goi(PQB.API.NHATKY, { 'strUngDung_Id': '', 'strTuNgay': PQ.dmyDate(tu), 'strDenNgay': PQ.dmyDate(den), 'strNguoi_Id': '' }, function (dt) {
            dt = dt.slice(0);
            dt.sort(function (a, b) { return (PQ.parseNgayGio(PQ.g(b, 'THOIDIEM')) || 0) - (PQ.parseNgayGio(PQ.g(a, 'THOIDIEM')) || 0); });
            dt = dt.slice(0, 5);
            var nguoi = [], cap = [];
            $.each(dt, function (i, r) {
                nguoi.push(PQ.g(r, 'NGUOI_THUCHIEN_ID'));
                if (String(PQ.g(r, 'LOAI_NGUOINHAN')).toUpperCase() === 'NGUOIDUNG') nguoi.push(PQ.g(r, 'NGUOINHAN_ID'));
                cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]);
            });
            PQB.napTenDoiTuong(cap, function () {
                PQB.napTenND(nguoi, function () {
                    $('#zoneTQN_GanDay').html($.map(dt, function (r) {
                        return '<div class="tqn-recent-i"><div class="tqn-recent-t"><i class="fa fa-clock-o"></i> ' + PQ.esc(PQ.dmyHms(PQ.g(r, 'THOIDIEM'))) + ' · ' + PQB.tenNDHtml(PQ.g(r, 'NGUOI_THUCHIEN_ID')) + '</div>'
                            + '<div class="pqb-sentence">' + PQB.cauNhatKy(r) + '</div></div>';
                    }).join('') || '<div class="pq-sub">Chưa có thay đổi nào trong 30 ngày qua.</div>');
                });
            });
        }, function (s) { $('#zoneTQN_GanDay').html('<div class="pq-sub">' + PQ.esc(s) + '</div>'); });
    }
};
