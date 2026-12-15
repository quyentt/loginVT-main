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
    cnHD: {},       // [2026-12-15] id chức năng → {XEM:1,THEM:1,...} (mỗi chức năng một bộ thao tác)
    HD: ['XEM', 'THEM', 'SUA', 'XOA'],
    dt: [],         // [{LOAI, DT}]
    hl: 'ALLOW',
    MAX_NGUOI: 50,
    MAX_TONG: 3000,
    API_ND_VAITRO: { action: 'CMS_QuanTri01_MH/DSA4BRIPJjQuKAU0LyYXICgVMy4P', func: 'PKG_CORE_QUANTRI_01.LayDSNguoiDungVaiTro' },
    // [2026-12-12] Chọn nhiều người theo cơ cấu tổ chức: hồ sơ cán bộ (NHANSU_HOSOCANBO_V2.ID = tbl_stu_user.ID) lọc theo đơn vị
    API_NS_HOSO: { action: 'NS_HoSo_V2_MH/DSA4BRIPKSAvEjQeCS4SLh43cwPP', func: 'pkg_nhansu_hoso_v2.LayDSNhanSu_HoSo_v2' },
    ns: [],
    nsChon: {},
    dvRows: null,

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
        me.pickDV = PQ.pickerDoiTuong({ drop: 'dropPQN_LoaiDV', txt: 'txtPQN_DonVi', multi: true, pageSize: 10 });
        $('#btnPQN_LocNS').click(function () { me.napNS(); });
        $('#txtPQN_TuKhoaNS').on('keydown', function (e) { if (e.keyCode === 13) { e.preventDefault(); me.napNS(); } });
        $('#btnPQN_ThemNS').click(function () { me.themNS(); });
        $('#txtPQN_LocBangNS').on('input', function () { me.veNS(); });
        $('#tbodyPQN_NS').on('click', 'tr[data-id]', function (e) {
            var id = $(this).attr('data-id');
            if (me.nsChon[id]) delete me.nsChon[id]; else me.nsChon[id] = 1;
            me.veNS();
        });
        $('#chkPQN_NSTatCa').on('change', function () {
            var on = this.checked;
            $.each(me.nsLoc(), function (i, r) { if (on) me.nsChon[r.ID] = 1; else delete me.nsChon[r.ID]; });
            me.veNS();
        });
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
        // [2026-12-15] Bảng chức năng × thao tác: tick chức năng = lấy thao tác mặc định; tick ô thao tác = tự chọn chức năng
        $('#zonePQN_CN').on('change', 'input[data-cn]', function () {
            var id = $(this).attr('data-cn');
            if (this.checked) { var hd = me.hanhDong(); me.datCN(id, hd.length ? hd : ['XEM']); } else me.datCN(id, []);
            me.veMaTran();
        });
        $('#zonePQN_CN').on('change', 'input[data-cnhd]', function () {
            var id = $(this).attr('data-cnhd'), h = $(this).attr('data-hd'), cu = me.cnHD[id] || {}, ds = [];
            $.each(me.HD, function (i, x) { if (x === h ? this.checked : cu[x]) ds.push(x); }.bind(this));
            if (this.checked && h !== 'XEM' && $.inArray('XEM', ds) < 0) ds.unshift('XEM');
            me.datCN(id, ds); me.veMaTran();
        });
        $('#zonePQN_CN').on('click', '[data-cnall]', function (e) {
            e.preventDefault();
            var id = $(this).attr('data-cnall'), du = me.HD.length === me.soHD(id);
            me.datCN(id, du ? [] : me.HD.slice()); me.veMaTran();
        });
        $('#zonePQN_CN').on('change', '#chkPQN_TatCa', function () {
            var on = this.checked, hd = me.hanhDong();
            me.idHienThi().forEach(function (id) { me.datCN(id, on ? (me.soHD(id) ? me.dsHD(id) : (hd.length ? hd : ['XEM'])) : []); });
            me.veMaTran();
        });
        $('#zonePQN_CN').on('change', 'input[data-cot]', function () {
            var h = $(this).attr('data-cot'), on = this.checked;
            me.idHienThi().forEach(function (id) {
                var ds = $.grep(me.dsHD(id), function (x) { return x !== h; });
                if (on) { ds.push(h); if (h !== 'XEM' && $.inArray('XEM', ds) < 0) ds.push('XEM'); }
                me.datCN(id, ds);
            });
            me.veMaTran();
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
    // Danh sách đơn vị (nạp 1 lần) để mở rộng đơn vị con
    napDV: function (fnXong) {
        var me = this;
        if (me.dvRows) { fnXong(me.dvRows); return; }
        var src = PQ.nguonDoiTuong('DONVI');
        src(function (dt) { me.dvRows = dt || []; fnXong(me.dvRows); }, function () { me.dvRows = []; fnXong([]); });
    },
    // Liệt kê cán bộ của các đơn vị đã tick (bỏ trống = mọi đơn vị)
    napNS: function () {
        var me = this, dsDV = $.grep(String($('#txtPQN_DonVi').val() || '').split(','), function (x) { return $.trim(x) !== ''; });
        dsDV = $.map(dsDV, function (x) { return $.trim(x); });
        var tuKhoa = $.trim($('#txtPQN_TuKhoaNS').val());
        $('#btnPQN_LocNS').addClass('disabled');
        me.napDV(function (dvRows) {
            var tenDV = {}, con = {};
            $.each(dvRows, function (i, r) {
                var id = PQ.g(r, 'ID'), cha = PQ.g(r, 'DAOTAO_COCAUTOCHUC_CHA_ID');
                tenDV[id] = PQ.g(r, 'TEN') || PQ.cotDanhMuc(r).TEN;
                if (cha) (con[cha] = con[cha] || []).push(id);
            });
            var dsGoi = dsDV.slice();
            if (dsDV.length && $('#chkPQN_DVCon').is(':checked')) {
                var co = {}, q = dsDV.slice();
                dsGoi = [];
                while (q.length) { var x = q.shift(); if (co[x]) continue; co[x] = 1; dsGoi.push(x); $.each(con[x] || [], function (i, y) { q.push(y); }); }
            }
            if (!dsGoi.length) dsGoi = [''];
            var conLai = dsGoi.length, gom = {}, loi = '';
            $.each(dsGoi, function (i, dv) {
                PQB.goi(me.API_NS_HOSO, {
                    'strTuKhoa': tuKhoa, 'strDaoTao_CoCauToChuc_Id': dv, 'dLaCanBoNgoaiTruong': -1,
                    'strTinhTrangNhanSu_Id': '', 'strChucVu_Id': '', 'pageIndex': 1, 'pageSize': 5000
                }, function (dt) {
                    $.each(dt, function (j, r) {
                        var id = PQ.g(r, 'ID');
                        if (!id || gom[id]) return;
                        var dvr = PQ.g(r, 'DAOTAO_COCAUTOCHUC_ID') || dv;
                        gom[id] = { ID: id, MA: PQ.g(r, 'MASO'), TEN: PQ.g(r, 'HOTEN') || $.trim(PQ.g(r, 'HODEM') + ' ' + PQ.g(r, 'TEN')),
                            DV: tenDV[dvr] || PQ.g(r, 'COQUANTIEPNHANLAMVIEC') || '' };
                    });
                    xong();
                }, function (s) { loi = s; xong(); });
            });
            function xong() {
                if (--conLai > 0) return;
                $('#btnPQN_LocNS').removeClass('disabled');
                if (loi) PQB.baoLoi(loi);
                me.ns = $.map(gom, function (v) { return v; }).sort(function (a, b) { return (a.DV + a.TEN).localeCompare(b.DV + b.TEN, 'vi'); });
                me.nsChon = {};
                $('#txtPQN_LocBangNS').val('');
                $('#zonePQN_NS').show();
                me.veNS();
            }
        });
    },
    nsLoc: function () {
        var q = PQ.boDau($.trim($('#txtPQN_LocBangNS').val()));
        if (!q) return this.ns;
        return $.grep(this.ns, function (r) { return PQ.boDau(r.MA + ' ' + r.TEN + ' ' + r.DV).indexOf(q) >= 0; });
    },
    veNS: function () {
        var me = this, ds = me.nsLoc(), daCo = {}, nChon = 0, k;
        $.each(me.nguoi, function (i, n) { daCo[n.ID] = 1; });
        for (k in me.nsChon) nChon++;
        var h = $.map(ds, function (r) {
            var on = !!me.nsChon[r.ID];
            return '<tr data-id="' + PQ.esc(r.ID) + '"' + (on ? ' class="on"' : '') + '><td class="pq-pick-ck"><input type="checkbox"' + (on ? ' checked' : '') + ' /></td>'
                + '<td>' + PQ.esc(r.MA) + '</td><td>' + PQ.esc(r.TEN) + (daCo[r.ID] ? ' <span class="pqn-ns-co">(đã có trong danh sách)</span>' : '') + '</td><td>' + PQ.esc(r.DV) + '</td></tr>';
        }).join('');
        $('#tbodyPQN_NS').html(h || '<tr><td colspan="4" class="pq-sub" style="text-align:center;padding:14px">Không có cán bộ nào.</td></tr>');
        var nLocChon = $.grep(ds, function (r) { return !!me.nsChon[r.ID]; }).length;
        $('#chkPQN_NSTatCa').prop('checked', ds.length > 0 && nLocChon === ds.length);
        $('#lblPQN_NSDem').text(me.ns.length.toLocaleString('vi-VN') + ' cán bộ' + (ds.length !== me.ns.length ? ' (đang hiện ' + ds.length + ')' : '') + ' — đã chọn ' + nChon);
    },
    themNS: function () {
        var me = this, ds = [];
        $.each(me.ns, function (i, r) {
            if (!me.nsChon[r.ID]) return;
            PQB.cacheND[r.ID] = PQB.cacheND[r.ID] || { TEN: r.TEN, TK: r.MA, EMAIL: '' };
            ds.push({ ID: r.ID, NHAN: PQ.nhanNguoiDung(r.TEN, r.MA, r.ID) });
        });
        if (!ds.length) { PQB.baoLoi('Hãy tick ít nhất một cán bộ trong bảng.'); return; }
        var moi = me.themDS(ds);
        me.nsChon = {};
        me.veNS();
        PQB.baoOk('Đã thêm ' + moi + ' người' + (moi < ds.length ? ' (' + (ds.length - moi) + ' người đã có trong danh sách)' : '') + '.');
    },
    veNguoi: function () {
        var h = $.map(this.nguoi, function (n) {
            return '<span class="pqn-chip"><i class="fa fa-user"></i> ' + PQ.esc(n.NHAN) + '<a data-xoa="' + PQ.esc(n.ID) + '" title="Bỏ người này"><i class="fa fa-times"></i></a></span>';
        }).join('');
        if (this.nguoi.length > 1) h += '<a class="btn btn-default btn-xs" href="javascript:void(0)" onclick="main_doc.PhanQuyenNhieuNguoi.nguoi=[];main_doc.PhanQuyenNhieuNguoi.veNguoi()"><i class="fa fa-trash"></i> Bỏ tất cả</a>';
        $('#zonePQN_Nguoi').html(h || '<span class="pq-sub">Chưa chọn người nào.</span>');
        $('#lblPQN_SoNguoi').text(this.nguoi.length ? this.nguoi.length + ' người' : '');
        if ($('#zonePQN_NS').is(':visible')) this.veNS();
        this.tomTat();
    },

    napCN: function (ph) {
        var me = this;
        me.cnChon = {}; me.cnHD = {}; me.dsCN = [];
        if (!ph) { $('#zonePQN_CN').html('<div class="pq-start"><i class="fa fa-th-list"></i><b>Chưa chọn phân hệ</b><span>Chọn phân hệ để hiện danh sách chức năng áp dụng phân quyền dữ liệu.</span></div>'); me.tomTat(); return; }
        $('#zonePQN_CN').html('<span class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</span>');
        PQB.goi(PQB.API.CN_APDUNG, { 'strUngDung_Id': ph }, function (dt) {
            if (ph !== $('#dropPQN_PhanHe').val()) return;
            me.dsCN = $.grep(dt, function (r) { return String(PQ.g(r, 'MACHUCNANG')).toUpperCase() !== 'CN_QT_PQ'; });
            if (!me.dsCN.length) { $('#zonePQN_CN').html('<span class="pq-sub">Phân hệ chưa có chức năng nào áp dụng phân quyền dữ liệu.</span>'); me.tomTat(); return; }
            // [2026-12-15 v2] Bảng kiểu ma trận: ô thao tác là ô vuông mềm (tick = nền xanh + dấu ✓, bỏ = gạch "–"); trạng thái lọc nằm dưới tên chức năng
            var o = function (attr, ten) { return '<label class="pqn-o" title="' + ten + '"><input type="checkbox" ' + attr + ' /><span class="pqn-box"></span></label>'; };
            var h = '<div class="pqn-cn pqn-cn-all"><label class="pqn-cn-chon"><input type="checkbox" id="chkPQN_TatCa" /><span class="pqn-cn-t">Chức năng <span class="pqn-dem">' + me.dsCN.length + '</span></span></label>'
                + $.map(me.HD, function (x) { return '<label class="pqn-o pqn-o-h" title="Tick / bỏ cả cột ' + PQB.tenHanhDong(x) + ' cho mọi chức năng"><span class="pqn-o-ten">' + PQB.tenHanhDong(x) + '</span><input type="checkbox" data-cot="' + x + '" /><span class="pqn-box pqn-box-sm"></span></label>'; }).join('')
                + '<span class="pqn-o-all">Tất cả</span></div>';
            $.each(me.dsCN, function (i, r) {
                var bat = PQ.isTrue(PQ.g(r, 'TRANGTHAI')), cid = PQ.esc(PQ.g(r, 'CHUCNANG_ID'));
                h += '<div class="pqn-cn" data-dong="' + cid + '"><label class="pqn-cn-chon"><input type="checkbox" data-cn="' + cid + '" data-ten="' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '" />'
                    + '<span class="pqn-cn-t">' + PQ.esc(PQ.g(r, 'TENCHUCNANG'))
                    + (bat ? '<span class="pqn-tag pqn-tag-on" title="Đã bật phân quyền dữ liệu: người dùng chỉ thấy phần dữ liệu được cấp"><i class="fa fa-filter"></i> Đang lọc</span>' : '<span class="pqn-tag" title="Chức năng chưa bật phân quyền dữ liệu: ai được cấp chức năng đều thấy toàn bộ dữ liệu, phần Dữ liệu được cấp chưa có tác dụng. Bật ở màn Áp dụng phân quyền dữ liệu theo phân hệ.">Chưa bật lọc – thấy toàn bộ dữ liệu</span>')
                    + '</span></label>'
                    + $.map(me.HD, function (x) { return o('data-cnhd="' + cid + '" data-hd="' + x + '"', PQB.tenHanhDong(x)); }).join('')
                    + '<span class="pqn-o-all"><a href="#" class="pqn-btn-all" data-cnall="' + cid + '">Chọn hết</a></span></div>';
            });
            $('#zonePQN_CN').html(h);
            me.veMaTran();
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
    dsHD: function (id) { var m = this.cnHD[id] || {}; return $.grep(this.HD, function (x) { return m[x]; }); },
    soHD: function (id) { return this.dsHD(id).length; },
    idHienThi: function () { return $('#zonePQN_CN input[data-cn]').map(function () { return $(this).attr('data-cn'); }).get(); },
    // Đặt bộ thao tác cho 1 chức năng; rỗng = bỏ chọn chức năng
    datCN: function (id, ds) {
        var m = {};
        $.each(ds || [], function (i, x) { m[x] = 1; });
        if ((ds || []).length) { this.cnHD[id] = m; this.cnChon[id] = $('#zonePQN_CN input[data-cn="' + id + '"]').attr('data-ten') || this.cnChon[id] || id; }
        else { delete this.cnHD[id]; delete this.cnChon[id]; }
    },
    // Vẽ lại trạng thái ô tick theo cnChon / cnHD (không dựng lại HTML)
    veMaTran: function () {
        var me = this, ids = me.idHienThi();
        $.each(ids, function (i, id) {
            var $d = $('#zonePQN_CN [data-dong="' + id + '"]'), m = me.cnHD[id] || {}, n = me.soHD(id);
            $d.find('input[data-cn]').prop('checked', !!me.cnChon[id]);
            $d.find('input[data-cnhd]').each(function () { this.checked = !!m[$(this).attr('data-hd')]; });
            $d.toggleClass('on', !!me.cnChon[id]);
            $d.find('[data-cnall]').text(n === me.HD.length ? 'Bỏ hết' : 'Chọn hết').toggleClass('on', n === me.HD.length);
        });
        $.each(me.HD, function (i, x) {
            var co = $.grep(ids, function (id) { return (me.cnHD[id] || {})[x]; }).length;
            $('#zonePQN_CN input[data-cot="' + x + '"]').prop('checked', ids.length > 0 && co === ids.length).prop('indeterminate', co > 0 && co < ids.length);
        });
        me.dongBoTatCa(); me.tomTat();
    },
    // Hợp các thao tác đã chọn ở mọi chức năng (dùng cho ghi chú Thêm mới)
    hdDaChon: function () {
        var me = this, m = {}, k;
        for (k in me.cnChon) $.each(me.dsHD(k), function (i, x) { m[x] = 1; });
        return $.grep(me.HD, function (x) { return m[x]; });
    },
    soLuot: function () { var n = 0, k; for (k in this.cnChon) n += this.soHD(k); return n; },

    tomTat: function () {
        var me = this, nN = me.nguoi.length, nC = me.soCN(), hd = me.hdDaChon(), nD = me.dt.length;
        var moiNguoi = me.soLuot() * nD, tong = nN * moiNguoi;
        $('#lblPQN_SoCN').text(nC ? nC + ' chức năng' : '');
        $('#notePQN_Them').html(PQB.ghiChuThem(hd, me.hl));
        $('#lblPQN_Tong').text(PQB.soVN(tong));
        if (!nN || !nC || !nD || !hd.length) {
            $('#lblPQN_Cau').html('Chọn người, chức năng, thao tác và dữ liệu ở bên trái.');
        } else {
            var tu = $.trim($('#txtPQN_TuNgay').val()), den = $.trim($('#txtPQN_DenNgay').val());
            $('#lblPQN_Cau').html((me.hl === 'DENY' ? '<b style="color:#b91c1c">Chặn</b> ' : '<b style="color:#166534">Cho phép</b> ')
                + '<b>' + nN + '</b> người trên <b>' + nC + '</b> chức năng (' + me.soLuot() + ' lượt thao tác: ' + $.map(hd, function (x) { return PQB.tenHanhDong(x).toLowerCase(); }).join(', ') + '), với <b>' + nD + '</b> mục dữ liệu'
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
        var me = this, hd = me.hdDaChon(), lyDo = $.trim($('#txtPQN_LyDo').val());
        var tu = $.trim($('#txtPQN_TuNgay').val()), den = $.trim($('#txtPQN_DenNgay').val());
        me.tomTat();
        if (!me.nguoi.length || !me.soCN()) { PQB.baoLoi('Vui lòng chọn ít nhất một người nhận và một chức năng.'); return; }
        if (!hd.length) { PQB.baoLoi('Vui lòng tick ít nhất một thao tác (Xem / Thêm / Sửa / Xóa) cho chức năng đã chọn.'); return; }
        if (!me.dt.length) { PQB.baoLoi('Vui lòng chọn ít nhất một mục dữ liệu.'); return; }
        if ((tu && !edu.util.dateValid(tu)) || (den && !edu.util.dateValid(den))) { PQB.baoLoi('Ngày phải có dạng dd/mm/yyyy.'); return; }
        if (tu && den && PQ.parseNgay(tu) > PQ.parseNgay(den)) { PQB.baoLoi('Từ ngày không được sau đến ngày.'); return; }
        if (me.moiNguoi > me.MAX_NGUOI) { PQB.baoLoi('Mỗi người sẽ nhận ' + me.moiNguoi + ' dòng quyền (tối đa ' + me.MAX_NGUOI + '). Hãy giảm chức năng / dữ liệu hoặc chọn phạm vi cấp trên.'); return; }
        if (me.tong > me.MAX_TONG) { PQB.baoLoi('Cả lô ' + PQB.soVN(me.tong) + ' dòng — quá ' + PQB.soVN(me.MAX_TONG) + '. Hãy chia thành nhiều lần lưu.'); return; }
        if (!lyDo) { PQB.baoLoi('Vui lòng nhập lý do.'); $('#txtPQN_LyDo').focus(); return; }
        var dong = [];
        $.each(me.nguoi, function (i, n) {
            $.each(me.cnChon, function (cn) {
                $.each(me.dsHD(cn), function (j, h) {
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
        this.nguoi = []; this.dt = []; this.cnChon = {}; this.cnHD = {};
        this.ns = []; this.nsChon = {}; $('#zonePQN_NS').hide(); $('#tbodyPQN_NS').empty();
        $('#zonePQN_CN input').prop('checked', false).prop('indeterminate', false);
        $('#zonePQN_CN .pqn-cn').removeClass('on'); $('#zonePQN_CN [data-cnall]').text('Chọn hết').removeClass('on');
        $('#txtPQN_LyDo, #txtPQN_TuNgay, #txtPQN_DenNgay').val('');
        this.veNguoi(); this.veDT();
    }
};
