/*----------------------------------------------
--Màn hình : Nhật ký phân quyền (bản nghiệp vụ B3.4)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayDSNhatKy (mặc định 7 ngày gần nhất; chỉ dòng người xem quản trị được)
--            + AICREATE_PQDL_HIENTHI.LayDSNguoiDungTheoId (tên người làm / người nhận)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : Gộp theo mã thao tác (1 lần bấm Lưu = 1 lượt); mỗi dòng con viết thành câu. Hoàn tác = PKG_CORE_QUANTRI_04.HoanTacThaoTac (theo mã thao tác).
--           Hiển thị (v3, 2026-12-11): số lượt nằm ở thanh bảng; lượt nhiều dòng chỉ hiện MAX_CAU câu đầu + nút "Xem thêm" (chỉ ẩn/hiện, file Excel vẫn đủ).
----------------------------------------------*/
function NhatKyPhanQuyen() { };
NhatKyPhanQuyen.prototype = {
    pickerND: null,
    mapCN: {},
    dsXuat: [],
    MAX_CAU: 4,         // số câu hiện sẵn trong 1 lượt lưu; còn lại gói sau nút "Xem thêm"

    init: function () {
        var me = this;
        PQB.css();
        $('#tblNKP').on('click', '[data-hoantac]', function () { PQB.hoanTac($(this).attr('data-hoantac'), function () { me.xem(); }); });
        // Xem thêm / Thu gọn các câu của 1 lượt lưu nhiều dòng (chỉ ẩn/hiện, không tải lại)
        $('#tblNKP').on('click', '[data-nkp-toggle]', function () {
            var $a = $(this), $o = $a.closest('.nkp-cau'), bThu = !$o.hasClass('nkp-thu');
            $o.toggleClass('nkp-thu', bThu);
            $a.find('i').attr('class', bThu ? 'fa fa-angle-down' : 'fa fa-angle-up');
            $a.find('span').text(bThu ? 'Xem thêm ' + $a.attr('data-nkp-toggle') + ' dòng' : 'Thu gọn');
        });
        me.pickerND = PQ.pickerNguoiDung({ txt: 'txtNKP_TimND', btn: 'btnNKP_TimND', drop: 'dropNKP_NguoiDung', hint: 'hintNKP_ND' });
        me.pickerND.reset();
        $('#dropNKP_NguoiDung option:first').text('-- Mọi người --');
        $('#dropNKP_NguoiDung').trigger('change.select2');
        me.datKhoangNgay('7');
        PQ.whenAll([PQ.loadLoaiDoiTuong, PQB.napPhanHe], function (kq) {
            PQB.mapLoai = PQ.mapOf(kq[0], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
            PQ.loadCombo(['dropNKP_PhanHe'], kq[1], 'Tất cả phân hệ');
            me.xem();
        });
        $('#btnNKP_Xem').click(function () { me.xem(); });
        $('#nkpQuickRange').on('click', '.nkp-qbtn', function () {
            me.datKhoangNgay($(this).data('range'));
            me.xem();
        });
        $('#txtNKP_TuNgay, #txtNKP_DenNgay').on('change', function () {
            $('#nkpQuickRange .nkp-qbtn').removeClass('active');
        });
        $('#btnNKP_Reset').click(function () {
            me.datKhoangNgay('7');
            $('#dropNKP_PhanHe').val('').trigger('change');
            me.pickerND.reset();
            $('#dropNKP_NguoiDung option:first').text('-- Mọi người --');
            $('#dropNKP_NguoiDung').trigger('change.select2');
            me.xem();
        });
        PQ.attachExport({
            table: 'tblNKP', title: 'NHẬT KÝ PHÂN QUYỀN DỮ LIỆU', fileName: 'NhatKyPhanQuyen', omit: ['Hoàn tác'],
            rows: function () { return me.dsXuat; },
            subTitles: function () { return ['Từ ngày ' + $('#txtNKP_TuNgay').val() + ' đến ngày ' + $('#txtNKP_DenNgay').val()]; },
            filters: [[{ label: 'Phân hệ', id: 'dropNKP_PhanHe' }, { label: 'Người liên quan', id: 'dropNKP_NguoiDung' }]]
        });
    },

    datKhoangNgay: function (kieu) {
        var d = PQ.homNay(), tu;
        if (kieu === 'month') tu = new Date(d.getFullYear(), d.getMonth(), 1);
        else tu = new Date(d.getTime() - (Number(kieu) || 7) * 86400000);
        $('#txtNKP_TuNgay').val(PQ.dmyDate(tu));
        $('#txtNKP_DenNgay').val(PQ.dmyDate(d));
        $('#nkpQuickRange .nkp-qbtn').removeClass('active')
            .filter('[data-range="' + kieu + '"]').addClass('active');
    },

    xem: function () {
        var me = this, tu = $.trim($('#txtNKP_TuNgay').val()), den = $.trim($('#txtNKP_DenNgay').val());
        if ((tu && !edu.util.dateValid(tu)) || (den && !edu.util.dateValid(den))) { PQB.baoLoi('Ngày phải có dạng dd/mm/yyyy.'); return; }
        if (tu && den && PQ.parseNgay(tu) > PQ.parseNgay(den)) { PQB.baoLoi('Từ ngày không được sau đến ngày.'); return; }
        $('#tblNKP tbody').html(PQB.dangTai(6));
        PQB.goi(PQB.API.NHATKY, {
            'strUngDung_Id': $('#dropNKP_PhanHe').val() || '', 'strTuNgay': tu, 'strDenNgay': den, 'strNguoi_Id': $('#dropNKP_NguoiDung').val() || ''
        }, function (dt) {
            var nguoi = [], cap = [];
            $.each(dt, function (i, r) {
                nguoi.push(PQ.g(r, 'NGUOI_THUCHIEN_ID'));
                if (String(PQ.g(r, 'LOAI_NGUOINHAN')).toUpperCase() === 'NGUOIDUNG') nguoi.push(PQ.g(r, 'NGUOINHAN_ID'));
                cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]);
            });
            PQB.napTenDoiTuong(cap, function () { PQB.napTenND(nguoi, function () { me.ve(dt); }); });
        }, function (s) { $('#tblNKP tbody').html(PQB.dongTrong(6, PQ.esc(s))); });
    },

    cau: function (r) {
        var thu = String(PQ.g(r, 'LOAI_THAOTAC')).toUpperCase() === 'THUHOI';
        var nhan = String(PQ.g(r, 'LOAI_NGUOINHAN')).toUpperCase() === 'VAITRO'
            ? 'nhóm <b>' + PQ.esc(PQ.g(r, 'NGUOINHAN_ID')) + '</b>' : '<b>' + PQB.tenNDHtml(PQ.g(r, 'NGUOINHAN_ID')) + '</b>';
        var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY';
        var dong = thu ? (deny ? 'Bỏ chặn' : 'Thu hồi quyền') : (deny ? 'Chặn' : 'Cấp quyền');
        var mau = thu ? '#b91c1c' : (deny ? '#b45309' : '#166534');
        return '<span style="font-weight:700;color:' + mau + '">' + dong + '</span> ' + PQ.esc(PQB.tenHanhDong(PQ.g(r, 'HANHDONG_MA'))).toLowerCase()
            + ' “' + PQ.esc(PQ.g(r, 'TENCHUCNANG') || 'chức năng đã xóa') + '” ' + (thu ? 'của ' : 'cho ') + nhan
            + ' trên ' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')) + PQB.dieuKienHtml(PQ.g(r, 'DIEUKIEN_BOSUNG'))
            + (PQ.g(r, 'TUNGAY') || PQ.g(r, 'DENNGAY') ? ' <span class="pq-sub">(' + PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY')) + ')</span>' : '')
            + (PQ.isTrue(PQ.g(r, 'DA_HOANTAC')) ? ' <span class="pqb-tag pqb-tag-warn">Đã hoàn tác</span>' : '');
    },

    nutHoanTac: function (n) {
        if (!n.K || n.K.charAt(0) === '#') return '';
        var daHet = $.grep(n.DS, function (r) { return !PQ.isTrue(PQ.g(r, 'DA_HOANTAC')); }).length === 0;
        if (daHet) return '<span class="pq-sub">Đã hoàn tác</span>';
        return '<a class="btn pqb-btn" href="javascript:void(0)" data-hoantac="' + PQ.esc(n.K) + '" title="Gỡ đúng lần lưu này"><i class="fa fa-undo"></i> Hoàn tác</a>';
    },

    ve: function (dt) {
        var me = this, nhom = [], idx = {};
        $.each(dt, function (i, r) {
            var k = PQ.g(r, 'MA_THAOTAC') || ('#' + i);
            if (!PQ.has(idx, k)) { idx[k] = nhom.length; nhom.push({ K: k, TG: PQ.g(r, 'THOIDIEM'), NG: PQ.g(r, 'NGUOI_THUCHIEN_ID'), LD: PQ.g(r, 'LY_DO'), DS: [] }); }
            nhom[idx[k]].DS.push(r);
        });
        var h = '';
        me.dsXuat = [];
        $.each(nhom, function (i, n) {
            n.DS.sort(function (a, b) { return (+PQ.g(a, 'THUTU') || 0) - (+PQ.g(b, 'THUTU') || 0); });
            var arrCau = $.map(n.DS, function (r) { return '<div class="pqb-sentence">' + me.cau(r) + '</div>'; });
            // Nhiều hơn MAX_CAU + 1 câu: hiện MAX_CAU câu đầu, phần còn lại gói sau nút "Xem thêm" (ít nhất 2 câu mới gói)
            var bGon = arrCau.length > me.MAX_CAU + 1, iAn = arrCau.length - me.MAX_CAU;
            var cau = '<div class="nkp-cau' + (bGon ? ' nkp-thu' : '') + '">'
                + (n.DS.length > 1 ? '<span class="nkp-cau-dem">' + PQB.soVN(n.DS.length) + ' dòng trong một lần lưu</span>' : '')
                + (bGon
                    ? arrCau.slice(0, me.MAX_CAU).join('') + '<div class="nkp-cau-them">' + arrCau.slice(me.MAX_CAU).join('') + '</div>'
                        + '<a class="nkp-cau-toggle" href="javascript:void(0)" data-nkp-toggle="' + iAn + '"><i class="fa fa-angle-down"></i><span>Xem thêm ' + iAn + ' dòng</span></a>'
                    : arrCau.join(''))
                + '</div>';
            h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="td-center nkp-tg">' + PQ.esc(PQ.dmyHms(n.TG)) + '</td>'
                + '<td class="pqb-left">' + PQB.tenNDHtml(n.NG) + '</td><td class="pqb-left">' + cau + '</td>'
                + '<td class="pqb-left nkp-lydo">' + (n.LD ? PQ.esc(n.LD) : '<span class="pq-sub">—</span>') + '</td>'
                + '<td class="td-center">' + me.nutHoanTac(n) + '</td></tr>';
            $.each(n.DS, function (j, r) { me.dsXuat.push(r); });
        });
        $('#tblNKP tbody').html(h || PQB.dongTrong(6, 'Không có thay đổi nào trong khoảng thời gian này.'));
        $('#lblNKP_Count').text(nhom.length ? PQB.soVN(nhom.length) + ' lượt · ' + PQB.soVN(dt.length) + ' dòng' : '');
        PQB.bangXuat('tblNKP', me.dsXuat, [
            function (r) { return PQ.dmyHms(PQ.g(r, 'THOIDIEM')); },
            function (r) { return PQB.tenND(PQ.g(r, 'NGUOI_THUCHIEN_ID')); },
            function (r) { return me.cau(r); },
            function (r) { return PQ.g(r, 'LY_DO'); },
            function () { return ''; }
        ]);
    }
};
