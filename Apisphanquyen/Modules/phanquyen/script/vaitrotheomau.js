/*----------------------------------------------
--Màn hình : Gán vai trò theo mẫu (bản nghiệp vụ B2.5)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayDSDoiTuongQuanTri (cờ toàn trường) / LayDSMauDongBo / LayDSChucNangApDung
--            / GanVaiTroTheoMau (1 lần gọi cho mỗi chức năng × thao tác)
--            + PKG_CORE_QUANTRI_01.LayDSNguoiDungVaiTro (đếm người đang giữ vai trò)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : Chỉ người phân quyền toàn trường của phân hệ (-20125). Mẫu cần đối tượng (CAN_DOITUONG=1) thì phải chọn dữ liệu.
--           Mỗi lần gọi GanVaiTroTheoMau là một giao dịch riêng → báo kết quả từng dòng.
----------------------------------------------*/
function VaiTroTheoMau() { };
VaiTroTheoMau.prototype = {
    strPH: '',
    dsMau: [],
    cnChon: {},
    hl: 'ALLOW',
    API_ND_VAITRO: { action: 'CMS_QuanTri01_MH/DSA4BRIPJjQuKAU0LyYXICgVMy4P', func: 'PKG_CORE_QUANTRI_01.LayDSNguoiDungVaiTro' },

    init: function () {
        var me = this;
        PQB.css();
        me.pickDT = PQ.pickerDoiTuong({ drop: 'dropVTM_Loai', txt: 'txtVTM_DoiTuong' });
        PQ.whenAll([PQB.napPhanHe, PQ.loadLoaiDoiTuong, PQB.napVaiTro, PQ.loadChucNang], function (kq) {
            me.udKhai = {};
            $.each(kq[3], function (i, c) { if (String(c.MA).toUpperCase() === 'CN_QT_PQ') me.udKhai[$.trim(c.UD)] = 1; });
            PQ.loadCombo(['dropVTM_PhanHe'], kq[0], '-- Chọn phân hệ --');
            PQB.mapLoai = PQ.mapOf(kq[1], 'MA', 'TEN');
            var dsLoai = $.grep(kq[1], function (r) { return String(r.MA).toUpperCase() !== 'TOANTRUONG'; });
            edu.system.loadToCombo_data({
                data: dsLoai, renderInfor: { id: 'MA', parentId: '', name: 'TEN', code: 'MA', mRender: function (j, r) { return PQ.esc(r.TEN); } },
                renderPlace: ['dropVTM_Loai'], title: '-- Chọn loại dữ liệu --'
            });
            PQ.loadCombo(['dropVTM_VaiTro'], kq[2], '-- Chọn vai trò --');
        });
        $('#dropVTM_PhanHe').on('change', function () { me.chon($(this).val()); });
        $('#dropVTM_VaiTro').on('change', function () { me.demNguoi(); me.tomTat(); });
        $('#dropVTM_Mau').on('change', function () { me.chonMau(); me.tomTat(); });
        $('#dropVTM_Loai, #txtVTM_DoiTuong').on('change', function () { me.tomTat(); });
        $('#zoneVTM_HanhDong').on('change', 'input', function () { me.tomTat(); });
        $('#segVTM_HieuLuc').on('click', 'label', function () {
            me.hl = $(this).attr('data-v');
            $('#segVTM_HieuLuc label').removeClass('on').filter(this).addClass('on');
            me.tomTat();
        });
        $('#zoneVTM_CN').on('change', 'input[data-cn]', function () {
            var id = $(this).attr('data-cn');
            if (this.checked) me.cnChon[id] = $(this).attr('data-ten'); else delete me.cnChon[id];
            me.tomTat();
        });
        $('#zoneVTM_CN').on('change', '#chkVTM_TatCa', function () {
            var on = this.checked;
            $('#zoneVTM_CN input[data-cn]').each(function () {
                this.checked = on;
                if (on) me.cnChon[$(this).attr('data-cn')] = $(this).attr('data-ten'); else delete me.cnChon[$(this).attr('data-cn')];
            });
            me.tomTat();
        });
        $('#btnVTM_Luu').click(function () { me.luu(); });
    },

    chon: function (id) {
        var me = this;
        me.strPH = id || ''; me.cnChon = {};
        $('#zoneVTM_Chinh, #zoneVTM_KhongDuoc').hide(); $('#zoneVTM_KetQua').html('');
        if (!id) { $('#zoneVTM_Trong').show(); return; }
        $('#zoneVTM_Trong').hide();
        if (me.udKhai && !me.udKhai[$.trim($('#dropVTM_PhanHe option:selected').text())]) {
            $('#zoneVTM_KhongDuoc').html('<div class="pqb-banner" style="border-color:#fcd34d;background:#fffbeb;color:#92400e"><i class="fa fa-info-circle"></i><span>Phân hệ này chưa được khai <b>Phân quyền dữ liệu</b>. Người phụ trách cần khai ở màn <b>Bật phân quyền dữ liệu theo phân hệ</b> (chỉ định người phân quyền đầu tiên) trước.</span></div>').show();
            return;
        }
        PQB.goi(PQB.API.DOITUONG_QT, { 'strUngDung_Id': id, 'strLoaiDoiTuong_Ma': '' }, function (dt, data) {
            if (id !== me.strPH) return;
            if (PQB.out(data, 0) !== '1') {
                $('#zoneVTM_KhongDuoc').html('<div class="pqb-banner" style="border-color:#fcd34d;background:#fffbeb;color:#92400e"><i class="fa fa-lock"></i><span>Chỉ người phân quyền toàn trường được cấp quyền theo vai trò tự cập nhật. Bạn có thể cấp cho từng người ở màn <b>Phân quyền cho người dùng</b>.</span></div>').show();
                return;
            }
            $('#zoneVTM_Chinh').show();
            me.napMau();
            me.napCN();
            me.tomTat();
        }, function (s) {
            if (id !== me.strPH) return;
            $('#zoneVTM_KhongDuoc').html('<div class="pqb-banner" style="border-color:#fcd34d;background:#fffbeb;color:#92400e"><i class="fa fa-exclamation-triangle"></i><span>' + PQ.esc(s) + '</span></div>').show();
        });
    },

    napMau: function () {
        var me = this;
        if (me.dsMau.length) return;
        PQB.goi(PQB.API.MAU_DONGBO, {}, function (dt) {
            me.dsMau = dt;
            PQ.loadCombo(['dropVTM_Mau'], $.map(dt, function (r) { return { ID: PQ.g(r, 'MA_MAU'), TEN: PQ.g(r, 'TEN_MAU') }; }), '-- Chọn mẫu --');
            if (dt.length === 1) { $('#dropVTM_Mau').val(PQ.g(dt[0], 'MA_MAU')).trigger('change'); }
        }, function (s) { $('#lblVTM_MoTa').text(s); });
    },
    mau: function () {
        var ma = $('#dropVTM_Mau').val();
        return $.grep(this.dsMau, function (r) { return PQ.g(r, 'MA_MAU') === ma; })[0] || null;
    },
    chonMau: function () {
        var m = this.mau();
        $('#lblVTM_MoTa').text(m ? PQ.g(m, 'MO_TA') : '');
        $('#fVTM_DoiTuong').toggle(!m || PQ.isTrue(PQ.g(m, 'CAN_DOITUONG')));
    },

    napCN: function () {
        var me = this, ph = me.strPH;
        $('#zoneVTM_CN').html('<span class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</span>');
        PQB.goi(PQB.API.CN_APDUNG, { 'strUngDung_Id': ph }, function (dt) {
            if (ph !== me.strPH) return;
            var ds = $.grep(dt, function (r) { return String(PQ.g(r, 'MACHUCNANG')).toUpperCase() !== 'CN_QT_PQ'; });
            if (!ds.length) { $('#zoneVTM_CN').html('<span class="pq-sub">Phân hệ chưa có chức năng nào áp dụng phân quyền dữ liệu.</span>'); return; }
            var h = '<label class="pqn-cn pqn-cn-all"><input type="checkbox" id="chkVTM_TatCa" /> <span class="pqn-cn-t">Chọn tất cả (' + ds.length + ' chức năng)</span></label>';
            $.each(ds, function (i, r) {
                var bat = PQ.isTrue(PQ.g(r, 'TRANGTHAI'));
                h += '<label class="pqn-cn"><input type="checkbox" data-cn="' + PQ.esc(PQ.g(r, 'CHUCNANG_ID')) + '" data-ten="' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '" />'
                    + '<span class="pqn-cn-t">' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</span>'
                    + (bat ? '<span class="pqb-hl pqb-allow" title="Đã bật phân quyền dữ liệu: người dùng chỉ thấy phần dữ liệu được cấp"><i class="fa fa-filter"></i> Đang lọc</span>' : '<span class="pq-pill pq-pill-grey" title="Chức năng chưa bật phân quyền dữ liệu: ai được cấp chức năng đều thấy toàn bộ dữ liệu, phần Dữ liệu được cấp chưa có tác dụng. Bật ở màn Bật phân quyền dữ liệu theo phân hệ.">Chưa bật lọc – thấy toàn bộ dữ liệu</span>') + '</label>';
            });
            $('#zoneVTM_CN').html(h);
        }, function (s) { $('#zoneVTM_CN').html('<span class="pq-sub">' + PQ.esc(s) + '</span>'); });
    },

    demNguoi: function () {
        var vt = $('#dropVTM_VaiTro').val();
        $('#lblVTM_SoNguoi').text('');
        if (!vt) return;
        $('#lblVTM_SoNguoi').html('<i class="fa fa-spinner fa-spin"></i> Đang đếm người giữ vai trò...');
        PQB.goi(this.API_ND_VAITRO, { 'strVaiTro_Id': vt, 'strTuKhoa': '', 'strHanhDong_Id': '', 'pageIndex': 1, 'pageSize': 5000 }, function (dt) {
            if (vt !== $('#dropVTM_VaiTro').val()) return;
            $('#lblVTM_SoNguoi').html('Hiện có <b>' + (dt.length >= 5000 ? 'hơn 5.000' : PQB.soVN(dt.length)) + '</b> người giữ vai trò này.');
        }, function () { $('#lblVTM_SoNguoi').text(''); });
    },

    hanhDong: function () { return $('#zoneVTM_HanhDong input:checked').map(function () { return this.value; }).get(); },
    soCN: function () { var n = 0, k; for (k in this.cnChon) n++; return n; },

    tomTat: function () {
        var me = this, nC = me.soCN(), hd = me.hanhDong(), m = me.mau(), loai = $('#dropVTM_Loai').val(), dt = $.trim($('#txtVTM_DoiTuong').val());
        $('#lblVTM_SoCN').text(nC ? nC + ' chức năng' : '');
        $('#lblVTM_Tong').text(nC * hd.length);
        if (!$('#dropVTM_VaiTro').val() || !m || !loai || !nC || !hd.length) { $('#lblVTM_Cau').html('Chọn vai trò, mẫu, dữ liệu và chức năng.'); return; }
        var can = PQ.isTrue(PQ.g(m, 'CAN_DOITUONG'));
        if (can && dt) PQB.napTenDoiTuong([[loai, dt]], function () { });
        $('#lblVTM_Cau').html('Ai đang giữ vai trò <b>' + PQ.esc($('#dropVTM_VaiTro option:selected').text()) + '</b> sẽ được '
            + (me.hl === 'DENY' ? '<b style="color:#b91c1c">chặn</b> ' : '<b style="color:#166534">cho phép</b> ')
            + $.map(hd, function (x) { return PQB.tenHanhDong(x).toLowerCase(); }).join(', ')
            + ' trên <b>' + nC + '</b> chức năng, với ' + (can ? (dt ? PQB.phamViHtml(loai, dt) : '<i>(chưa chọn dữ liệu)</i>') : PQ.esc(PQB.mapLoai[loai] || loai) + ' theo mẫu') + '.'
            + '<div class="pq-sub">Người vào / ra vai trò được cập nhật tự động.</div>');
    },

    luu: function () {
        var me = this, vt = $('#dropVTM_VaiTro').val(), m = me.mau(), loai = $('#dropVTM_Loai').val() || '';
        var dt = $.trim($('#txtVTM_DoiTuong').val()), hd = me.hanhDong(), lyDo = $.trim($('#txtVTM_LyDo').val());
        if (!vt) { PQB.baoLoi('Hãy chọn vai trò.'); return; }
        if (!m) { PQB.baoLoi('Hãy chọn mẫu cập nhật.'); return; }
        if (!loai) { PQB.baoLoi('Hãy chọn loại dữ liệu.'); return; }
        var can = PQ.isTrue(PQ.g(m, 'CAN_DOITUONG'));
        if (can && !dt) { PQB.baoLoi('Mẫu này cần chọn dữ liệu cụ thể.'); return; }
        if (!me.soCN()) { PQB.baoLoi('Hãy chọn ít nhất một chức năng.'); return; }
        if (!hd.length) { PQB.baoLoi('Hãy chọn ít nhất một thao tác.'); return; }
        if (!lyDo) { PQB.baoLoi('Vui lòng nhập lý do.'); $('#txtVTM_LyDo').focus(); return; }
        var viec = [];
        $.each(me.cnChon, function (cn, ten) { $.each(hd, function (i, h) { viec.push({ CN: cn, TEN: ten, HD: h }); }); });
        PQB.hoi('Lưu <b>' + viec.length + '</b> quyền theo vai trò?<br/>' + $('#lblVTM_Cau').html(), function () {
            var ok = 0, loi = [], i = 0, $kq = $('#zoneVTM_KetQua');
            $('#btnVTM_Luu').addClass('disabled');
            $kq.html('<div class="vtm-kq"><div><i class="fa fa-spinner fa-spin"></i> Đang lưu 0/' + viec.length + '...</div></div>');
            var tiep = function () {
                if (i >= viec.length) {
                    $('#btnVTM_Luu').removeClass('disabled');
                    $kq.html('<div class="vtm-kq"><div><b style="color:#166534">✓ Đã lưu ' + ok + '/' + viec.length + '</b></div>'
                        + $.map(loi, function (s) { return '<div style="color:#b91c1c">⊘ ' + s + '</div>'; }).join('') + '</div>');
                    if (ok) PQB.baoOk('Đã lưu ' + ok + ' quyền theo vai trò' + (loi.length ? ', ' + loi.length + ' dòng lỗi (xem bên phải)' : '') + '. Người trong vai trò sẽ có quyền sau lần cập nhật kế tiếp.');
                    else PQB.baoLoi(loi[0] ? $('<div>').html(loi[0]).text() : 'Không lưu được.');
                    return;
                }
                var v = viec[i++];
                $kq.find('div').first().html('<i class="fa fa-spinner fa-spin"></i> Đang lưu ' + i + '/' + viec.length + '...');
                PQB.goi(PQB.API.GAN_VT, {
                    'strVaiTro_Id': vt, 'strChucNang_Id': v.CN, 'strLoaiDoiTuong_Ma': loai, 'strMaMau': PQ.g(m, 'MA_MAU'),
                    'strDoiTuong_Id': can ? dt : '', 'strHanhDong_Ma': v.HD, 'strLoaiHieuLuc': me.hl, 'strLyDo': lyDo
                }, function () { ok++; tiep(); }, function (s) {
                    if (/-20127|khong hop le|chi duoc gom/i.test(s)) s = 'Mã vai trò hoặc đối tượng không hợp lệ.';
                    loi.push(PQ.esc(v.TEN) + ' (' + PQ.esc(PQB.tenHanhDong(v.HD)) + '): ' + PQ.esc(s));
                    tiep();
                });
            };
            tiep();
        });
    }
};

