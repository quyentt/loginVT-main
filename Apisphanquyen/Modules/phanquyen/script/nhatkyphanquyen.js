/*----------------------------------------------
--Màn hình : Tra log phân quyền (bản nghiệp vụ B3.4)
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
        me.xemCu(tu, den);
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

    // [2026-12-15] Lịch sử ở hệ phân quyền CŨ (gán vai trò + quyền dữ liệu cấp ở màn cũ) — AICREATE_PQ_QT.LayDSDoiTuongAdminCon
    // với LoaiDoiTuong_Ma='LOGCU', ChucNang_Id = '<người>|<từ ngày>|<đến ngày>'. Chỉ khi đã chọn một người.
    API_LOGCU: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIFLigVNC4vJgAlLCgvAi4v', func: 'AICREATE_PQ_QT.LayDSDoiTuongAdminCon' },
    xemCu: function (tu, den) {
        var me = this, nd = $('#dropNKP_NguoiDung').val() || '', $z = $('#zoneNKP_Cu');
        var dau = '<div class="nkp-cu-head"><span class="pq-tablebar-title"><i class="fa fa-archive"></i> Lịch sử ở hệ phân quyền cũ <small class="pq-sub">(toàn bộ thời gian, không theo ô Từ ngày / Đến ngày)</small></span><span class="pq-count" id="lblNKP_CuCount"></span></div>';
        if (!nd) { $z.html(dau + '<div class="nkp-cu-note">Chọn một người ở ô <b>Người liên quan</b> rồi bấm Xem để xem thêm các lần gán vai trò / cấp quyền ở hệ phân quyền cũ.</div>'); return; }
        $z.html(dau + '<div class="nkp-cu-note">Đang tải...</div>');
        var khoa = nd + '||'; me.khoaCu = khoa; me.locCu = 'ALL'; // hệ cũ ít thao tác, lấy toàn bộ thời gian
        PQ.call(me.API_LOGCU, { 'strNguoiThucHien_Id': edu.system.userId, 'strChucNang_Id': khoa, 'strLoaiDoiTuong_Ma': 'LOGCU' }, function (data) {
            if (me.khoaCu !== khoa) return;
            if (!data || !data.Success) { $z.html(dau + '<div class="nkp-cu-note">Không tải được: ' + PQ.esc(data ? data.Message : '') + '</div>'); return; }
            me.veCu(data.Data || [], dau);
        }, function (er) { if (me.khoaCu === khoa) $z.html(dau + '<div class="nkp-cu-note">Không tải được: ' + PQ.esc(PQ.msgLoi(er)) + '</div>'); });
    },
    veCu: function (dsAll, dau) {
        // [2026-12-15] Lọc Tất cả / <người> thực hiện / <người> được nhận — so mã tài khoản ở đầu chuỗi "MA - Họ tên"
        var me = this; me.dsCu = dsAll; me.dauCu = dau;
        var txt = $.trim($('#dropNKP_NguoiDung option:selected').text() || ''), m = /\(([^()]+)\)\s*$/.exec(txt), ma = m ? $.trim(m[1]) : '';
        var ten = m ? $.trim(txt.replace(/\s*\([^()]+\)\s*$/, '')) : 'Người này';
        var la = function (v) { return ma !== '' && String(v || '').indexOf(ma + ' - ') === 0; };
        var hop = function (r, loc) { return loc === 'ALL' || (loc === 'LAM' ? la(PQ.g(r, 'NGUOITAO')) : la(PQ.g(r, 'NGUOINHAN'))); };
        var loc = me.locCu || 'ALL';
        var ds = $.grep(dsAll, function (r) { return hop(r, loc); });
        var dem = function (l) { return $.grep(dsAll, function (r) { return hop(r, l); }).length; };
        var nut = '<div class="nkp-cu-locbar"><span class="nkp-cu-loclbl">Xem:</span><div class="nkp-quick-group">'
            + $.map([['ALL', 'Tất cả'], ['LAM', PQ.esc(ten) + ' thực hiện'], ['NHAN', PQ.esc(ten) + ' được nhận']], function (x) {
                return '<button type="button" class="nkp-qbtn nkp-cubtn' + (x[0] === loc ? ' active' : '') + '" data-loc="' + x[0] + '">' + x[1] + ' <span class="nkp-cu-sl">' + dem(x[0]) + '</span></button>';
            }).join('') + '</div></div>';
        $('#zoneNKP_Cu').off('click.loccu').on('click.loccu', '.nkp-cubtn', function () { me.locCu = $(this).attr('data-loc'); me.veCu(me.dsCu, me.dauCu); });
        var ngay = function (v) { v = String(v || ''); return v.length >= 8 ? v.substr(6, 2) + '/' + v.substr(4, 2) + '/' + v.substr(0, 4) : v; };
        var gio = function (v) { v = String(v || ''); return v.length >= 12 ? v.substr(8, 2) + ':' + v.substr(10, 2) : ''; };
        var tong = 0, tr = '';
        $.each(ds, function (i, r) {
            var sl = +PQ.g(r, 'SOLUONG') || 0, vt = PQ.g(r, 'LOAI') === 'Gán vai trò', tu = PQ.g(r, 'TU'), den = PQ.g(r, 'DEN');
            tong += sl;
            var tg = gio(tu) + (den && den !== tu && gio(den) !== gio(tu) ? ' – ' + gio(den) : '');
            tr += '<tr><td class="td-center">' + (i + 1) + '</td><td class="td-center nkp-tg">' + PQ.esc(ngay(PQ.g(r, 'NGAY'))) + (tg ? '<div class="pq-sub">' + PQ.esc(tg) + '</div>' : '') + '</td>'
                + '<td class="pqb-left">' + PQ.esc(PQ.g(r, 'NGUOITAO') || '') + '</td>'
                + '<td class="pqb-left"><span class="nkp-cu-loai ' + (vt ? 'nkp-cu-vt' : 'nkp-cu-dl') + '">' + PQ.esc(PQ.g(r, 'LOAI')) + '</span> '
                + (vt ? '“<b>' + PQ.esc(PQ.g(r, 'NHOM')) + '</b>”' : '<b>' + PQB.soVN(sl) + '</b> dòng · ' + PQ.esc(PQ.g(r, 'NHOM')))
                + (PQ.g(r, 'CHUCNANG') ? ' · ' + PQ.esc(PQ.g(r, 'CHUCNANG')) : '') + '</td>'
                + '<td class="pqb-left">' + PQ.esc(PQ.g(r, 'NGUOINHAN') || '') + '</td></tr>';
        });
        $('#zoneNKP_Cu').html(dau + nut
            + '<div class="nkp-cu-note"><i class="fa fa-info-circle"></i> Các thay đổi làm ở <b>màn phân quyền cũ</b> (gán vai trò, phân quyền dữ liệu cũ). Màn cũ không lưu lý do và không hoàn tác được; với quyền dữ liệu cũ, hệ thống chỉ ghi tài khoản của chính người được cấp.</div>'
            + '<div class="scroll-table-x"><table class="table table-bordered pq-table"><thead><tr><th class="td-center" style="width:52px">Stt</th><th class="td-center" style="width:120px">Ngày</th>'
            + '<th class="td-center" style="width:220px">Tài khoản thực hiện</th><th class="td-center">Nội dung</th><th class="td-center" style="width:240px">Người nhận</th></tr></thead><tbody>'
            + (tr || '<tr><td colspan="5" class="td-center pq-sub" style="padding:18px">' + (loc === 'ALL' ? 'Người này không có thay đổi nào ở hệ phân quyền cũ.' : 'Không có mục nào theo lựa chọn này.') + '</td></tr>') + '</tbody></table></div>');
        $('#lblNKP_CuCount').text(dsAll.length ? (loc === 'ALL' ? PQB.soVN(dsAll.length) + ' mục' : PQB.soVN(ds.length) + ' / ' + PQB.soVN(dsAll.length) + ' mục') : '');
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
        $('#tblNKP tbody').html(h || PQB.dongTrong(6, 'Không có thay đổi nào ở hệ phân quyền mới trong khoảng thời gian này' + ($('#dropNKP_NguoiDung').val() ? ' — thử chọn 30 ngày / Tháng này hoặc nới Từ ngày. Lịch sử hệ cũ xem ở bảng bên dưới.' : '.')));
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
