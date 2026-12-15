/*----------------------------------------------
--Màn hình : Phân quyền quản trị cho người dùng (bản nghiệp vụ B2.4)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayDSNguoiQuanTri / LayDSDoiTuongQuanTri (cờ toàn trường) / LayTongQuan
--            / LayDSNhatKy (thao tác của 1 người) / LuuNhieuDong (GAN / THUHOI trên chức năng CN_QT_PQ của phân hệ)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : Giao quyền quản trị = GAN|NGUOIDUNG|người|<id CN_QT_PQ>|loại|đối tượng|ALLOW/DENY|từ|đến||| (hành động rỗng,
--           như KhoiTaoQuanTri). Toàn trường chỉ người toàn trường giao được (DB kiểm tra -20123/-20124).
--           Không cho tự thay đổi quyền của chính mình (kiểm tra ở giao diện).
----------------------------------------------*/
function NguoiQuanTri() { };
NguoiQuanTri.prototype = {
    strPH: '',
    strCNQT: '',      // id chức năng CN_QT_PQ của phân hệ
    toanTruong: false,
    dt: [],
    hl: 'ALLOW',
    dsCN: [],

    init: function () {
        var me = this;
        PQB.css();
        me.pickerND = PQ.pickerNguoiDung({ txt: 'txtNQT_TimND', btn: 'btnNQT_TimND', drop: 'dropNQT_NguoiDung', hint: 'hintNQT_ND', notify: 'notifyNQT' });
        me.pickDT = PQ.pickerDoiTuong({ drop: 'dropNQT_Loai', txt: 'txtNQT_DoiTuong', multi: true });
        PQ.whenAll([PQB.napPhanHe, PQ.loadLoaiDoiTuong, PQ.loadChucNang], function (kq) {
            PQ.loadCombo(['dropNQT_PhanHe'], kq[0], '-- Chọn phân hệ --');
            PQB.mapLoai = PQ.mapOf(kq[1], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
            me.dsLoai = $.grep(kq[1], function (r) { return String(r.MA).toUpperCase() !== 'TOANTRUONG'; });
            me.dsCN = kq[2];
        });
        // [14/12/2026] Admin con — phân quyền 2 cấp (admincon.js, chỉ admin root thấy)
        if (window.PQQT) { me.qt = new PQQT.Root(me); me.qt.init(); }
        $('#dropNQT_PhanHe').on('change', function () { me.chon($(this).val()); });
        $('#dropNQT_Loc').on('change', function () { me.ve(); });
        $('#dropNQT_Loai').on('change', function () {
            var la = String($(this).val()).toUpperCase() === 'TOANTRUONG';
            $('#rowNQT_DoiTuong').toggle(!la);
        });
        $('#segNQT_HieuLuc').on('click', 'label', function () { me.datHL($(this).attr('data-v')); });
        $('#btnNQT_Giao').click(function () { me.moForm(null); });
        $('#btnNQT_Luu').click(function () { me.luu(); });
        $('#tblNQT').on('click', '[data-nk]', function () { me.xemNhatKy($(this).attr('data-nk')); });
        $('#tblNQT').on('click', '[data-chan]', function () { me.moForm($(this).attr('data-chan')); });
        $('#tblNQT').on('click', '[data-thu]', function () { me.thuHoi($(this).attr('data-thu')); });
        // Thanh trên bảng (tiêu đề + số dòng #lblNQT_Count) có sẵn trong html; nút Xuất Excel gắn vào bên phải thanh
        PQ.attachExport({ table: 'tblNQT', title: 'NGƯỜI QUẢN TRỊ PHÂN QUYỀN DỮ LIỆU', fileName: 'NguoiQuanTri', omit: ['Xử lý'],
            filters: [[{ label: 'Phân hệ', id: 'dropNQT_PhanHe' }]] });
    },

    chon: function (id) {
        var me = this;
        me.strPH = id || '';
        if (me.qt) me.qt.doiPhanHe();
        $('#btnNQT_Giao').hide();
        if (!id) { $('#zoneNQT_Chinh').hide(); $('#zoneNQT_Trong').show(); $('#lblNQT_Count').text(''); return; }
        $('#zoneNQT_Trong').hide(); $('#zoneNQT_Chinh').show();
        var ten = $.trim($('#dropNQT_PhanHe option:selected').text());
        var qt = $.grep(me.dsCN, function (c) { return $.trim(c.UD) === ten && String(c.MA).toUpperCase() === 'CN_QT_PQ'; })[0];
        me.strCNQT = qt ? qt.ID : '';
        me.toanTruong = false;
        $('#zoneNQT_Toi').html('');
        if (!me.strCNQT) { me.tai(); return; }
        PQB.goi(PQB.API.DOITUONG_QT, { 'strUngDung_Id': id, 'strLoaiDoiTuong_Ma': '' }, function (dt, data) {
            if (id !== me.strPH) return;
            me.toanTruong = PQB.out(data, 0) === '1';
            me.veToi();
            if (me.strCNQT) $('#btnNQT_Giao').show();
        }, function (s) {
            if (id !== me.strPH) return;
            $('#zoneNQT_Toi').html('<div class="pqb-banner" style="border-color:#fcd34d;background:#fffbeb;color:#92400e"><i class="fa fa-exclamation-triangle"></i><span>' + PQ.esc(s) + '</span></div>');
        });
        me.tai();
    },

    tai: function () {
        var me = this, id = me.strPH;
        $('#tblNQT tbody').html(PQB.dangTai(8));
        PQB.goi(PQB.API.NGUOI_QT, { 'strUngDung_Id': id }, function (dt) {
            if (id !== me.strPH) return;
            var nguoi = [], cap = [];
            $.each(dt, function (i, r) { nguoi.push(PQ.g(r, 'NGUOIDUNG_ID'), PQ.g(r, 'NGUOI_CAP_ID')); cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]); });
            nguoi.push(edu.system.userId);
            PQB.napTenDoiTuong(cap, function () {
                PQB.napTenND(nguoi, function () { me.dt = dt; me.ve(); me.veToi(); });
            });
        }, function (s) { $('#tblNQT tbody').html(PQB.dongTrong(8, PQ.esc(s))); });
    },

    laToi: function (id) { return $.trim(String(id || '')) === $.trim(String(edu.system.userId || '')); },

    veToi: function () {
        var me = this;
        if (!me.strPH) return;
        if (!me.strCNQT) { $('#zoneNQT_Toi').html('<div class="pqb-banner" style="border-color:#fcd34d;background:#fffbeb;color:#92400e"><i class="fa fa-info-circle"></i><span>Phân hệ này chưa được khai <b>Phân quyền dữ liệu</b> nên chưa có người quản trị. Người phụ trách cần khai ở màn <b>Bật phân quyền dữ liệu theo phân hệ</b> (chỉ định người phân quyền đầu tiên) trước.</span></div>'); return; }
        var cua = $.grep(me.dt || [], function (r) { return me.laToi(PQ.g(r, 'NGUOIDUNG_ID')); });
        var pv = me.toanTruong ? '<span class="pqb-toan"><i class="fa fa-globe"></i> Toàn trường</span> — bạn giao được quyền quản trị cho mọi phạm vi, kể cả toàn trường.'
            : (cua.length ? $.map(cua, function (r) { return (String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY' ? '⊘ ' : '') + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')); }).join('; ')
                + ' — bạn chỉ giao được trong phạm vi này.'
                : 'Bạn chưa có quyền quản trị phân quyền trong phân hệ này — chỉ xem được danh sách.');
        $('#zoneNQT_Toi').html('<div class="pq-note"><i class="fa fa-id-card-o"></i><span><b>Phạm vi quản trị của bạn:</b> ' + pv + '</span></div>');
        var nNguoi = {}, nToan = 0, nChan = 0, nHet = 0, k, so = 0;
        $.each(me.dt || [], function (i, r) {
            nNguoi[PQ.g(r, 'NGUOIDUNG_ID')] = 1;
            if (PQ.isTrue(PQ.g(r, 'TOAN_TRUONG'))) nToan++;
            if (String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY') nChan++;
            if (PQ.hetHan(PQ.g(r, 'DENNGAY'))) nHet++;
        });
        for (k in nNguoi) so++;
        $('#zoneNQT_Kpi').html(
            PQB.kpiHtml('', 'fa-user-secret', so, 'Người quản trị') +
            PQB.kpiHtml(nToan ? 'pq-warn' : '', 'fa-globe', nToan, 'Dòng toàn trường') +
            PQB.kpiHtml(nChan ? 'pq-err' : '', 'fa-ban', nChan, 'Dòng chặn bớt') +
            PQB.kpiHtml(nHet ? 'pq-warn' : '', 'fa-clock-o', nHet, 'Đã hết hạn'));
    },

    ve: function () {
        var me = this, loc = $('#dropNQT_Loc').val(), h = '', ds = [];
        $.each(me.dt || [], function (i, r) {
            var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY', toan = PQ.isTrue(PQ.g(r, 'TOAN_TRUONG'));
            if (loc === 'ALLOW' && deny) return;
            if (loc === 'DENY' && !deny) return;
            if (loc === 'TOAN' && !toan) return;
            ds.push(r);
        });
        $.each(ds, function (i, r) {
            var nd = PQ.g(r, 'NGUOIDUNG_ID'), toi = me.laToi(nd), duoc = PQ.isTrue(PQ.g(r, 'QUAN_TRI_DUOC')) && !toi;
            var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY';
            var act = '<a class="btn pqb-btn" href="javascript:void(0)" data-nk="' + PQ.esc(nd) + '" title="Các thao tác phân quyền người này đã làm"><i class="fa fa-history"></i> Nhật ký</a>';
            if (duoc) {
                if (!deny) act += '<a class="btn pqb-btn" href="javascript:void(0)" data-chan="' + PQ.esc(nd) + '" title="Bớt một phần phạm vi quản trị"><i class="fa fa-ban"></i> Chặn bớt</a>';
                act += '<a class="btn pqb-btn pqb-btn-red" href="javascript:void(0)" data-thu="' + PQ.esc(PQ.g(r, 'NGUON_ID')) + '"><i class="fa fa-trash"></i> ' + (deny ? 'Bỏ chặn' : 'Thu hồi') + '</a>';
            }
            h += '<tr' + (PQ.hetHan(PQ.g(r, 'DENNGAY')) ? ' style="opacity:.6"' : '') + '><td class="td-center">' + (i + 1) + '</td>'
                + '<td class="pqb-left">' + PQB.tenNDHtml(nd) + (toi ? ' <span class="pqb-tag pqb-tag-new">Bạn</span>' : '')
                + (PQ.isTrue(PQ.g(r, 'TOAN_TRUONG')) ? ' <span class="pqb-tag pqb-tag-warn">Toàn trường</span>' : '') + '</td>'
                + '<td class="pqb-left">' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')) + '</td>'
                + '<td class="td-center">' + PQB.hieuLucHtml(PQ.g(r, 'LOAI_HIEULUC')) + '</td>'
                + '<td class="td-center pqx-han">' + PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY')) + '</td>'
                + '<td class="pqb-left">' + PQB.tenNDHtml(PQ.g(r, 'NGUOI_CAP_ID')) + '<div class="pq-sub">' + PQ.esc(PQ.dmy(PQ.g(r, 'NGAY_CAP'))) + '</div></td>'
                + '<td class="pqb-left">' + PQ.esc(PQ.g(r, 'LY_DO')) + '</td>'
                + '<td class="td-center"><div class="pqb-act">' + act + '</div></td></tr>';
        });
        $('#tblNQT tbody').html(h || PQB.dongTrong(8, (me.dt || []).length ? 'Không có dòng nào khớp bộ lọc.' : 'Phân hệ chưa có người quản trị phân quyền nào.'));
        $('#lblNQT_Count').text(ds.length ? PQB.soVN(ds.length) + ' dòng' : '');
        PQB.bangXuat('tblNQT', ds, [
            function (r) { return PQB.tenND(PQ.g(r, 'NGUOIDUNG_ID')); },
            function (r) { return $('<div>').html(PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID'))).text(); },
            function (r) { return String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY' ? 'Chặn' : 'Cho phép'; },
            function (r) { return $('<div>').html(PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY'))).text(); },
            function (r) { return PQB.tenND(PQ.g(r, 'NGUOI_CAP_ID')); },
            function (r) { return PQ.g(r, 'LY_DO'); },
            function () { return ''; }
        ]);
    },

    datHL: function (v) {
        this.hl = v === 'DENY' ? 'DENY' : 'ALLOW';
        $('#segNQT_HieuLuc label').removeClass('on').filter('[data-v="' + this.hl + '"]').addClass('on');
    },

    // strNguoi: null = giao mới; có id = chặn bớt cho người đó
    moForm: function (strNguoi) {
        var me = this;
        if (!me.strCNQT) { PQB.baoLoi('Phân hệ này chưa được khai "Phân quyền dữ liệu" — cần khai ở màn Áp dụng phân quyền theo phân hệ trước.'); return; }
        me.strNguoiForm = strNguoi || '';
        var ds = me.dsLoai.slice(0);
        if (me.toanTruong) ds.unshift({ MA: 'TOANTRUONG', TEN: 'Toàn trường (không giới hạn dữ liệu)' });
        edu.system.loadToCombo_data({
            data: ds, renderInfor: { id: 'MA', parentId: '', name: 'TEN', code: 'MA', mRender: function (j, r) { return PQ.esc(r.TEN); } },
            renderPlace: ['dropNQT_Loai'], title: '-- Chọn loại dữ liệu --'
        });
        if (me.pickDT && me.pickDT.dong) me.pickDT.dong();
        $('#txtNQT_DoiTuong, #txtNQT_TuNgay, #txtNQT_DenNgay, #txtNQT_LyDo').val('');
        $('#rowNQT_DoiTuong').show();
        if (strNguoi) {
            me.pickerND.datNguoi(strNguoi, PQB.tenND(strNguoi));
            $('#rowNQT_Tim').hide();
            me.datHL('DENY');
            $('#titleNQT').text('Chặn bớt phạm vi quản trị: ' + PQB.tenND(strNguoi));
            $('#segNQT_HieuLuc').closest('.aps-form-item').hide();
            $('#noteNQT').html('<div class="pq-note pq-note-warn"><i class="fa fa-ban"></i><span>Người này vẫn quản trị phần còn lại; riêng phạm vi chọn dưới đây sẽ <b>không</b> phân quyền được nữa.</span></div>');
        } else {
            me.pickerND.reset();
            $('#rowNQT_Tim').show();
            me.datHL('ALLOW');
            $('#titleNQT').text('Giao quyền quản trị — ' + $('#dropNQT_PhanHe option:selected').text());
            $('#segNQT_HieuLuc').closest('.aps-form-item').show();
            $('#noteNQT').html(me.toanTruong ? '' : '<div class="pq-note"><i class="fa fa-info-circle"></i><span>Bạn chỉ giao được phạm vi nằm trong phạm vi quản trị của mình.</span></div>');
        }
        $('#myModalNQT').modal('show');
    },

    canhBao: function (s) { edu.system.alertOnModal({ type: 'w', content: s, prePos: '#notifyNQT' }); },

    luu: function () {
        var me = this, nd = me.strNguoiForm || me.pickerND.layId();
        var loai = $('#dropNQT_Loai').val() || '', id = $.trim($('#txtNQT_DoiTuong').val());
        var dsDT = me.pickDT && me.pickDT.layDs ? me.pickDT.layDs() : (id ? [id] : []);
        var tu = $.trim($('#txtNQT_TuNgay').val()), den = $.trim($('#txtNQT_DenNgay').val()), lyDo = $.trim($('#txtNQT_LyDo').val());
        if (!nd) { me.canhBao('Hãy tìm và chọn người nhận.'); return; }
        if (me.laToi(nd)) { me.canhBao('Bạn không thể tự thay đổi quyền của chính mình.'); return; }
        if (!loai) { me.canhBao('Hãy chọn loại dữ liệu.'); return; }
        if (String(loai).toUpperCase() === 'TOANTRUONG') {
            if (!me.toanTruong) { me.canhBao('Chỉ người phân quyền toàn trường mới giao được quyền quản trị toàn trường.'); return; }
            loai = 'TOANTRUONG'; id = 'TOANTRUONG'; dsDT = ['TOANTRUONG'];
        }
        if (!dsDT.length) { me.canhBao('Hãy chọn dữ liệu cụ thể.'); return; }
        if ($.grep(dsDT, function (x) { return /[|\r\n]/.test(x); }).length) { me.canhBao('Mã dữ liệu không được chứa ký tự | hoặc xuống dòng.'); return; }
        if ((tu && !edu.util.dateValid(tu)) || (den && !edu.util.dateValid(den))) { me.canhBao('Ngày phải có dạng dd/mm/yyyy.'); return; }
        if (tu && den && PQ.parseNgay(tu) > PQ.parseNgay(den)) { me.canhBao('Từ ngày không được sau đến ngày.'); return; }
        if (!lyDo) { me.canhBao('Vui lòng nhập lý do.'); return; }
        var dong = $.map(dsDT, function (x) { return ['GAN', 'NGUOIDUNG', nd, me.strCNQT, loai, x, me.hl, PQB.iso(tu), PQB.iso(den), '', '', ''].join('|'); });
        var strSo = dsDT.length > 1 ? ' (' + dsDT.length + ' mục dữ liệu)' : '';
        PQB.goi(PQB.API.LUU, { 'strDsDong': dong.join('\n'), 'strLyDo': lyDo }, function (dt, data) {
            $('#myModalNQT').modal('hide');
            PQB.toastHoanTac(PQB.out(data, 0), (me.hl === 'DENY' ? 'Đã chặn bớt phạm vi quản trị' : 'Đã giao quyền quản trị') + strSo + '.', function () { me.tai(); });
            me.tai();
        }, function (s) { me.canhBao(s); });
    },

    thuHoi: function (strNguon) {
        var me = this;
        var r = $.grep(me.dt || [], function (x) { return PQ.g(x, 'NGUON_ID') === strNguon; })[0];
        if (!r) return;
        if (me.laToi(PQ.g(r, 'NGUOIDUNG_ID'))) { PQB.baoLoi('Bạn không thể tự thay đổi quyền của chính mình.'); return; }
        var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY';
        edu.system.confirm((deny ? 'Bỏ chặn' : 'Thu hồi quyền quản trị') + ' của <b>' + PQ.esc(PQB.tenND(PQ.g(r, 'NGUOIDUNG_ID'))) + '</b> trên '
            + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')) + '?'
            + '<div style="margin-top:10px"><input type="text" id="txtNQT_LyDoThu" class="form-control" maxlength="1000" placeholder="Lý do (bắt buộc)" /></div>', 'q');
        $('#btnYes').off('click.pqb').on('click.pqb', function () {
            var lyDo = $.trim($('#txtNQT_LyDoThu').val());
            if (!lyDo) { setTimeout(function () { $('#btnYes').show(); $('#txtNQT_LyDoThu').focus(); }, 0); if (!$('#lblNQT_LyDoThu').length) $('#txtNQT_LyDoThu').after('<div id="lblNQT_LyDoThu" style="color:#b91c1c;margin-top:4px">Vui lòng nhập lý do.</div>'); return; }
            PQB.goi(PQB.API.LUU, { 'strDsDong': 'THUHOI|NGUOIDUNG|' + strNguon, 'strLyDo': lyDo }, function (dt, data) {
                $('#myModalAlert').modal('hide');
                PQB.toastHoanTac(PQB.out(data, 0), deny ? 'Đã bỏ chặn.' : 'Đã thu hồi quyền quản trị.', function () { me.tai(); });
                me.tai();
            });
        });
    },

    xemNhatKy: function (nd) {
        var id = this.strPH;
        $('#titleNQT_NK').text('Thao tác phân quyền của ' + PQB.tenND(nd));
        $('#tblNQT_NK tbody').html(PQB.dangTai(4));
        $('#myModalNQT_NK').modal('show');
        PQB.goi(PQB.API.NHATKY, { 'strUngDung_Id': id, 'strTuNgay': '', 'strDenNgay': '', 'strNguoi_Id': nd }, function (dt) {
            var nguoi = [], cap = [];
            $.each(dt, function (i, r) {
                if (String(PQ.g(r, 'LOAI_NGUOINHAN')).toUpperCase() === 'NGUOIDUNG') nguoi.push(PQ.g(r, 'NGUOINHAN_ID'));
                cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]);
            });
            PQB.napTenDoiTuong(cap, function () {
                PQB.napTenND(nguoi, function () {
                    var h = '';
                    $.each(dt.slice(0, 300), function (i, r) {
                        h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="td-center">' + PQ.esc(PQ.dmyHms(PQ.g(r, 'THOIDIEM'))) + '</td>'
                            + '<td class="pqb-left pqb-sentence">' + PQB.cauNhatKy(r) + '</td><td class="pqb-left">' + PQ.esc(PQ.g(r, 'LY_DO')) + '</td></tr>';
                    });
                    $('#tblNQT_NK tbody').html(h || PQB.dongTrong(4, 'Người này chưa có thao tác phân quyền nào trong phân hệ.'));
                });
            });
        }, function (s) { $('#tblNQT_NK tbody').html(PQB.dongTrong(4, PQ.esc(s))); });
    }
};
