/*----------------------------------------------
--Màn hình : Phân quyền nhiều người / cả nhóm (bản nghiệp vụ B2.3)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayDSChucNangApDung / DemDoiTuongPhu / LuuNhieuDong
--            + PKG_CORE_QUANTRI_01.LayDSNguoiDungVaiTro (lấy người đang giữ vai trò để thêm cả nhóm)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : LuuNhieuDong chỉ GAN được cho NGUOIDUNG → "cả nhóm" = thêm từng người đang trong nhóm (cấp riêng).
--           Mỗi người × chức năng × thao tác × dữ liệu = 1 dòng GAN; cả lô 1 giao dịch, 1 mã thao tác.
--           Chặn khi 1 người nhận quá 50 dòng, hoặc cả lô quá 3.000 dòng.
----------------------------------------------*/
function PhanQuyenNhieuNguoi() { };
PhanQuyenNhieuNguoi.prototype = {
    nguoi: [],      // [{ID, NHAN}]
    dsCN: [],       // chức năng của phân hệ đang chọn
    cnChon: {},     // id chức năng → tên
    dt: [],         // [{LOAI, DT}]
    hl: 'ALLOW',
    MAX_NGUOI: 50,
    MAX_TONG: 3000,
    API_ND_VAITRO: { action: 'CMS_QuanTri01_MH/DSA4BRIPJjQuKAU0LyYXICgVMy4P', func: 'PKG_CORE_QUANTRI_01.LayDSNguoiDungVaiTro' },

    init: function () {
        var me = this;
        PQB.css();
        me.pickerND = PQ.pickerNguoiDung({ txt: 'txtPQN_TimND', btn: 'btnPQN_TimND', drop: 'dropPQN_NguoiDung', hint: 'hintPQN_ND' });
        me.pickerND.reset();
        me.pickDT = PQ.pickerDoiTuong({ drop: 'dropPQN_Loai', txt: 'txtPQN_DoiTuong', multi: true, pageSize: 10, noi: $('#txtPQN_DoiTuong').closest('.pqn-row') });
        PQ.whenAll([PQB.napPhanHe, PQ.loadLoaiDoiTuong, PQB.napVaiTro], function (kq) {
            PQ.loadCombo(['dropPQN_PhanHe'], kq[0], '-- Chọn phân hệ --');
            PQB.mapLoai = PQ.mapOf(kq[1], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
            var dsLoai = $.grep(kq[1], function (r) { return String(r.MA).toUpperCase() !== 'TOANTRUONG'; });
            dsLoai.unshift({ MA: 'TOANTRUONG', TEN: 'Toàn trường (không giới hạn dữ liệu)' });
            edu.system.loadToCombo_data({
                data: dsLoai, renderInfor: { id: 'MA', parentId: '', name: 'TEN', code: 'MA', mRender: function (j, r) { return PQ.esc(r.TEN); } },
                renderPlace: ['dropPQN_Loai'], title: '-- Chọn loại dữ liệu --'
            });
            PQ.loadCombo(['dropPQN_VaiTro'], kq[2], '-- Chọn vai trò --');
        });
        $('#dropPQN_Loai').on('change', function () {
            var la = String($(this).val()).toUpperCase() === 'TOANTRUONG';
            $('#txtPQN_DoiTuong').prop('disabled', la).val('').attr('placeholder', la ? 'Toàn trường — không cần chọn' : 'Tick chọn một hoặc nhiều dòng bên dưới');
        });
        $('#btnPQN_ThemND').click(function () { me.themNguoi(); });
        $('#btnPQN_ThemVT').click(function () { me.themNhom(); });
        $('#btnPQN_ThemDT').click(function () { me.themDT(); });
        $('#dropPQN_PhanHe').on('change', function () { me.napCN($(this).val()); });
        $('#zonePQN_Nguoi').on('click', '[data-xoa]', function () {
            var id = $(this).attr('data-xoa');
            me.nguoi = $.grep(me.nguoi, function (n) { return n.ID !== id; });
            me.veNguoi();
        });
        $('#zonePQN_DT').on('click', '[data-xoa]', function () {
            me.dt.splice(+$(this).attr('data-xoa'), 1);
            me.veDT();
        });
        $('#zonePQN_CN').on('change', 'input[data-cn]', function () {
            var id = $(this).attr('data-cn');
            if (this.checked) me.cnChon[id] = $(this).attr('data-ten'); else delete me.cnChon[id];
            me.dongBoTatCa(); me.tomTat();
        });
        $('#zonePQN_CN').on('change', '#chkPQN_TatCa', function () {
            var on = this.checked;
            $('#zonePQN_CN input[data-cn]').each(function () {
                this.checked = on;
                if (on) me.cnChon[$(this).attr('data-cn')] = $(this).attr('data-ten'); else delete me.cnChon[$(this).attr('data-cn')];
            });
            me.tomTat();
        });
        $('#zonePQN_HanhDong').on('change', 'input', function () { me.tomTat(); });
        $('#segPQN_HieuLuc').on('click', 'label', function () {
            me.hl = $(this).attr('data-v');
            $('#segPQN_HieuLuc label').removeClass('on').filter(this).addClass('on');
            me.tomTat();
        });
        $('#txtPQN_TuNgay, #txtPQN_DenNgay').on('change', function () { me.tomTat(); });
        $('#btnPQN_Luu').click(function () { me.luu(); });
        $('#btnPQN_LamMoi').click(function () {
            PQB.hoi('Xóa mọi lựa chọn trên màn hình và làm lại từ đầu?', function () { me.lamMoi(); });
        });
        me.tomTat();
    },

    themNguoi: function () {
        var id = this.pickerND.layId();
        if (!id) { PQB.baoLoi('Hãy tìm và chọn một người dùng trước.'); return; }
        this.themDS([{ ID: id, NHAN: $('#dropPQN_NguoiDung option:selected').text() }]);
    },
    themDS: function (ds) {
        var me = this, co = {}, moi = 0;
        $.each(me.nguoi, function (i, n) { co[n.ID] = 1; });
        $.each(ds, function (i, n) { if (n.ID && !co[n.ID]) { co[n.ID] = 1; me.nguoi.push(n); moi++; } });
        me.veNguoi();
        return moi;
    },
    themNhom: function () {
        var me = this, vt = $('#dropPQN_VaiTro').val();
        if (!vt) { PQB.baoLoi('Hãy chọn một vai trò.'); return; }
        var ten = $('#dropPQN_VaiTro option:selected').text();
        PQB.goi(me.API_ND_VAITRO, { 'strVaiTro_Id': vt, 'strTuKhoa': '', 'strHanhDong_Id': '', 'pageIndex': 1, 'pageSize': 5000 }, function (dt) {
            if (dt.length >= 5000) { PQB.baoLoi('Vai trò "' + ten + '" có hơn 5.000 người — quá lớn để cấp từng người. Hãy dùng màn "Quyền tự cập nhật theo vai trò".'); return; }
            var ds = $.map(dt, function (r) {
                var id = PQ.g(r, 'ID'), tk = PQ.g(r, 'NAME'), hoTen = PQ.g(r, 'FULLNAME');
                if (id) PQB.cacheND[id] = { TEN: hoTen, TK: tk, EMAIL: PQ.g(r, 'EMAIL') };
                return id ? { ID: id, NHAN: PQ.nhanNguoiDung(hoTen, tk, id) } : null;
            });
            if (!ds.length) { PQB.baoLoi('Vai trò "' + ten + '" hiện chưa có ai.'); return; }
            var moi = me.themDS(ds);
            PQB.baoOk('Đã thêm ' + moi + ' người của vai trò "' + ten + '"' + (moi < ds.length ? ' (' + (ds.length - moi) + ' người đã có trong danh sách)' : '') + '.');
        });
    },
    veNguoi: function () {
        var h = $.map(this.nguoi, function (n) {
            return '<span class="pqn-chip"><i class="fa fa-user"></i> ' + PQ.esc(n.NHAN) + '<a data-xoa="' + PQ.esc(n.ID) + '" title="Bỏ người này"><i class="fa fa-times"></i></a></span>';
        }).join('');
        if (this.nguoi.length > 1) h += '<a class="btn btn-default btn-xs" href="javascript:void(0)" onclick="main_doc.PhanQuyenNhieuNguoi.nguoi=[];main_doc.PhanQuyenNhieuNguoi.veNguoi()"><i class="fa fa-trash"></i> Bỏ tất cả</a>';
        $('#zonePQN_Nguoi').html(h || '<span class="pq-sub">Chưa chọn người nào.</span>');
        $('#lblPQN_SoNguoi').text(this.nguoi.length ? this.nguoi.length + ' người' : '');
        this.tomTat();
    },

    napCN: function (ph) {
        var me = this;
        me.cnChon = {}; me.dsCN = [];
        if (!ph) { $('#zonePQN_CN').html('<div class="pq-start"><i class="fa fa-th-list"></i><b>Chưa chọn phân hệ</b><span>Chọn phân hệ để hiện danh sách chức năng áp dụng phân quyền dữ liệu.</span></div>'); me.tomTat(); return; }
        $('#zonePQN_CN').html('<span class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</span>');
        PQB.goi(PQB.API.CN_APDUNG, { 'strUngDung_Id': ph }, function (dt) {
            if (ph !== $('#dropPQN_PhanHe').val()) return;
            me.dsCN = $.grep(dt, function (r) { return String(PQ.g(r, 'MACHUCNANG')).toUpperCase() !== 'CN_QT_PQ'; });
            if (!me.dsCN.length) { $('#zonePQN_CN').html('<span class="pq-sub">Phân hệ chưa có chức năng nào áp dụng phân quyền dữ liệu.</span>'); me.tomTat(); return; }
            var h = '<label class="pqn-cn pqn-cn-all"><input type="checkbox" id="chkPQN_TatCa" /> <span class="pqn-cn-t">Chọn tất cả (' + me.dsCN.length + ' chức năng)</span></label>';
            $.each(me.dsCN, function (i, r) {
                var bat = PQ.isTrue(PQ.g(r, 'TRANGTHAI'));
                h += '<label class="pqn-cn"><input type="checkbox" data-cn="' + PQ.esc(PQ.g(r, 'CHUCNANG_ID')) + '" data-ten="' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '" />'
                    + '<span class="pqn-cn-t">' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</span>'
                    + (bat ? '<span class="pqb-hl pqb-allow"><i class="fa fa-filter"></i> Đang lọc</span>' : '<span class="pq-pill pq-pill-grey">Chưa lọc</span>') + '</label>';
            });
            $('#zonePQN_CN').html(h);
            me.tomTat();
        }, function (s) { $('#zonePQN_CN').html('<span class="pq-sub">' + PQ.esc(s) + '</span>'); });
    },
    dongBoTatCa: function () {
        var $c = $('#zonePQN_CN input[data-cn]');
        $('#chkPQN_TatCa').prop('checked', $c.length > 0 && $c.filter(':checked').length === $c.length);
    },

    // Thêm MỘT hoặc NHIỀU dữ liệu (bảng chọn cho tick nhiều dòng) — bỏ qua mục đã có trong danh sách
    themDT: function () {
        var me = this, loai = $('#dropPQN_Loai').val() || '';
        var ds = me.pickDT && me.pickDT.layDs ? me.pickDT.layDs() : [$.trim($('#txtPQN_DoiTuong').val())];
        if (!loai) { PQB.baoLoi('Hãy chọn loại dữ liệu.'); return; }
        if (String(loai).toUpperCase() === 'TOANTRUONG') { loai = 'TOANTRUONG'; ds = ['TOANTRUONG']; }
        ds = $.grep(ds, function (x) { return x !== ''; });
        if (!ds.length) { PQB.baoLoi('Hãy tick chọn dữ liệu cụ thể trong danh sách.'); return; }
        if ($.grep(ds, function (x) { return /[|\r\n]/.test(x); }).length) { PQB.baoLoi('Mã dữ liệu không được chứa ký tự | hoặc xuống dòng.'); return; }
        var moi = [], trung = 0;
        $.each(ds, function (i, id) {
            if ($.grep(me.dt, function (d) { return d.LOAI === loai && d.DT === id; }).length) { trung++; return; }
            var d = { LOAI: loai, DT: id, SO: null };
            me.dt.push(d);
            moi.push(d);
        });
        if (!moi.length) { PQB.baoLoi(ds.length > 1 ? 'Các dữ liệu đã chọn đều đã có trong danh sách.' : 'Dữ liệu này đã có trong danh sách.'); return; }
        // Giữ loại dữ liệu, bỏ các mục vừa thêm, mở lại bảng để chọn tiếp (Toàn trường thì không có bảng)
        if (me.pickDT && me.pickDT.chonTiep && loai !== 'TOANTRUONG') me.pickDT.chonTiep();
        else { if (me.pickDT && me.pickDT.dong) me.pickDT.dong(); $('#txtPQN_DoiTuong').val(''); }
        PQB.napTenDoiTuong($.map(moi, function (d) { return [[d.LOAI, d.DT]]; }), function () { me.veDT(); });
        if (trung) PQB.baoOk('Đã thêm ' + moi.length + ' mục; bỏ qua ' + trung + ' mục đã có trong danh sách.');
        if (loai !== 'TOANTRUONG' && String(loai).toUpperCase() !== 'NGUOIHOC') {
            $.each(moi, function (i, d) {
                PQB.goi(PQB.API.DEM_PHU, { 'strLoaiDoiTuong_Ma': loai, 'strDoiTuong_Id': d.DT, 'strLoaiCon_Ma': 'NGUOIHOC' }, function (x, data) {
                    d.SO = +PQB.out(data, 0) || 0; me.veDT();
                }, function () { });
            });
        }
    },
    veDT: function () {
        var h = $.map(this.dt, function (d, i) {
            var so = d.SO === null ? '' : ' <span class="pq-sub">· ≈ ' + PQB.soVN(d.SO) + ' người học</span>';
            return '<span class="pqn-chip pqn-chip-dt">' + PQB.phamViHtml(d.LOAI, d.DT) + so + '<a data-xoa="' + i + '" title="Bỏ"><i class="fa fa-times"></i></a></span>';
        }).join('');
        $('#zonePQN_DT').html(h || '<span class="pq-sub">Chưa chọn dữ liệu nào.</span>');
        $('#lblPQN_SoDT').text(this.dt.length ? this.dt.length + ' mục' : '');
        this.tomTat();
    },

    hanhDong: function () {
        return $('#zonePQN_HanhDong input:checked').map(function () { return this.value; }).get();
    },
    soCN: function () { var n = 0, k; for (k in this.cnChon) n++; return n; },

    tomTat: function () {
        var me = this, nN = me.nguoi.length, nC = me.soCN(), hd = me.hanhDong(), nD = me.dt.length;
        var moiNguoi = nC * hd.length * nD, tong = nN * moiNguoi;
        $('#lblPQN_SoCN').text(nC ? nC + ' chức năng' : '');
        $('#notePQN_Them').html(PQB.ghiChuThem(hd, me.hl));
        $('#lblPQN_Tong').text(PQB.soVN(tong));
        if (!nN || !nC || !nD || !hd.length) {
            $('#lblPQN_Cau').html('Chọn người, chức năng, thao tác và dữ liệu ở bên trái.');
        } else {
            var tu = $.trim($('#txtPQN_TuNgay').val()), den = $.trim($('#txtPQN_DenNgay').val());
            $('#lblPQN_Cau').html((me.hl === 'DENY' ? '<b style="color:#b91c1c">Chặn</b> ' : '<b style="color:#166534">Cho phép</b> ')
                + '<b>' + nN + '</b> người ' + $.map(hd, function (x) { return PQB.tenHanhDong(x).toLowerCase(); }).join(', ')
                + ' trên <b>' + nC + '</b> chức năng, với <b>' + nD + '</b> mục dữ liệu'
                + (tu || den ? ' (' + (tu ? 'từ ' + PQ.esc(tu) + ' ' : '') + (den ? 'đến ' + PQ.esc(den) : '') + ')' : '') + '.'
                + '<div class="pq-sub">Mỗi người ' + moiNguoi + ' dòng quyền.</div>');
        }
        var cb = '';
        if (moiNguoi > me.MAX_NGUOI) cb = 'Mỗi người sẽ nhận ' + moiNguoi + ' dòng (tối đa ' + me.MAX_NGUOI + '). Hãy giảm chức năng / dữ liệu, hoặc chọn phạm vi cấp trên (ví dụ cả khoa thay vì từng lớp).';
        else if (tong > me.MAX_TONG) cb = 'Cả lô ' + PQB.soVN(tong) + ' dòng — quá ' + PQB.soVN(me.MAX_TONG) + '. Hãy chia thành nhiều lần lưu.';
        else if ($.grep(me.dt, function (d) { return d.LOAI === 'TOANTRUONG'; }).length && me.hl === 'ALLOW') cb = 'Có mục <b>Toàn trường</b>: người nhận sẽ thấy toàn bộ dữ liệu của các chức năng đã chọn.';
        $('#lblPQN_CanhBao').html(cb ? '<div class="pq-note pq-note-warn" style="margin:0 0 6px"><i class="fa fa-exclamation-triangle"></i><span>' + cb + '</span></div>' : '');
        me.moiNguoi = moiNguoi; me.tong = tong;
    },

    luu: function () {
        var me = this, hd = me.hanhDong(), lyDo = $.trim($('#txtPQN_LyDo').val());
        var tu = $.trim($('#txtPQN_TuNgay').val()), den = $.trim($('#txtPQN_DenNgay').val());
        me.tomTat();
        if (!me.nguoi.length || !me.soCN()) { PQB.baoLoi('Vui lòng chọn ít nhất một người nhận và một chức năng.'); return; }
        if (!hd.length) { PQB.baoLoi('Vui lòng chọn ít nhất một thao tác.'); return; }
        if (!me.dt.length) { PQB.baoLoi('Vui lòng chọn ít nhất một mục dữ liệu.'); return; }
        if ((tu && !edu.util.dateValid(tu)) || (den && !edu.util.dateValid(den))) { PQB.baoLoi('Ngày phải có dạng dd/mm/yyyy.'); return; }
        if (tu && den && PQ.parseNgay(tu) > PQ.parseNgay(den)) { PQB.baoLoi('Từ ngày không được sau đến ngày.'); return; }
        if (me.moiNguoi > me.MAX_NGUOI) { PQB.baoLoi('Mỗi người sẽ nhận ' + me.moiNguoi + ' dòng quyền (tối đa ' + me.MAX_NGUOI + '). Hãy giảm chức năng / dữ liệu hoặc chọn phạm vi cấp trên.'); return; }
        if (me.tong > me.MAX_TONG) { PQB.baoLoi('Cả lô ' + PQB.soVN(me.tong) + ' dòng — quá ' + PQB.soVN(me.MAX_TONG) + '. Hãy chia thành nhiều lần lưu.'); return; }
        if (!lyDo) { PQB.baoLoi('Vui lòng nhập lý do.'); $('#txtPQN_LyDo').focus(); return; }
        var dong = [];
        $.each(me.nguoi, function (i, n) {
            $.each(me.cnChon, function (cn) {
                $.each(hd, function (j, h) {
                    $.each(me.dt, function (k, d) {
                        dong.push(['GAN', 'NGUOIDUNG', n.ID, cn, d.LOAI, d.DT, me.hl, PQB.iso(tu), PQB.iso(den), h, '', ''].join('|'));
                    });
                });
            });
        });
        PQB.hoi('Lưu <b>' + PQB.soVN(dong.length) + '</b> dòng quyền cho <b>' + me.nguoi.length + '</b> người?<br/>' + $('#lblPQN_Cau').html(), function () {
            $('#btnPQN_Luu').addClass('disabled');
            PQB.goi(PQB.API.LUU, { 'strDsDong': dong.join('\n'), 'strLyDo': lyDo }, function (dt, data) {
                $('#btnPQN_Luu').removeClass('disabled');
                PQB.toastHoanTac(PQB.out(data, 0), 'Đã lưu ' + (PQB.out(data, 1) || dong.length) + ' dòng quyền (xem lại ở Nhật ký phân quyền).');
                me.nguoi = []; me.dt = []; me.veNguoi(); me.veDT(); $('#txtPQN_LyDo').val('');
            }, function (s) {
                $('#btnPQN_Luu').removeClass('disabled');
                PQB.baoLoi(/ngoài phạm vi|không được phân quyền/i.test(s) ? 'Bạn chỉ phân quyền được cho người và dữ liệu trong phạm vi quản trị của mình. ' + s : s);
            });
        });
    },

    lamMoi: function () {
        this.nguoi = []; this.dt = []; this.cnChon = {};
        $('#zonePQN_CN input').prop('checked', false);
        $('#txtPQN_LyDo, #txtPQN_TuNgay, #txtPQN_DenNgay').val('');
        this.veNguoi(); this.veDT();
    }
};
