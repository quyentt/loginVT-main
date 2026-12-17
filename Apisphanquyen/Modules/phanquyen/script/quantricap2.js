/*----------------------------------------------
--Màn riêng "Phân quyền cấp 2 (admin con)" — Đông Á 17/12/2026 (quantricap2.html)
--Đọc   : AICREATE_PQ_QT_XEM.* (CMS_AICreate_PQQTXem_MH/<mã>, package CHỈ ĐỌC)
--          + AICREATE_PQ_QT.LayDSDoiTuongAdminCon (dữ liệu được giao) qua PQQT.goi
--Ghi   : PKG_CORE_QUANTRI_05.LuuNhieuDong qua PQQT.luu (GAN / THUHOI) — mọi kiểm tra phạm vi nằm ở CSDL
--         (PKG_CORE_QUANTRI_04 đã vá gọi AICREATE_PQ_QT.fn_duoc_quantri)
--Phụ thuộc: pqcommon.js, pqb.js, admincon.js (nạp trước)
--Ghi chú : makeRequest tự điền strChucNang_Id = chức năng màn hiện tại khi rỗng → "tất cả chức năng" gửi 'TATCA'.
----------------------------------------------*/
function QuanTriCap2() { }
QuanTriCap2.prototype = {
    API: {
        CN_CUATOI: { action: 'CMS_AICreate_PQQTXem_MH/DSA4BRICKTQiDyAvJgI0IBUuKAPP', func: 'AICREATE_PQ_QT_XEM.LayDSChucNangCuaToi' },
        QUYEN_DAGAN: { action: 'CMS_AICreate_PQQTXem_MH/DSA4BRIQNDgkLwUgBiAv', func: 'AICREATE_PQ_QT_XEM.LayDSQuyenDaGan' },
        NGUOI_NHAN: { action: 'CMS_AICreate_PQQTXem_MH/DSA4BRIPJjQuKA8pIC8P', func: 'AICREATE_PQ_QT_XEM.LayDSNguoiNhan' }
    },
    LOAI_TK: { GIANGVIEN: 'Giảng viên', CANBO: 'Cán bộ', SINHVIEN: 'Sinh viên', KHAC: 'Khác' },
    dsCN: [], mapCN: {}, dsQ: [], dsNguoi: [], chonNguoi: {}, dsDT: [], chonDT: {},

    init: function () {
        var me = this;
        me.css();
        PQQT.trangThai(function (t) {
            if (!t.laAdminCon && !t.laRoot) {
                $('#zoneQC2_KhongDuoc').html('<div class="pq-start"><i class="fa fa-lock"></i><b>Bạn chưa được giao quyền phân quyền cấp 2</b><span>Màn này dành cho admin con. Liên hệ admin root (phân quyền toàn trường) để được giao chức năng, dữ liệu và phạm vi người nhận.</span></div>').show();
                $('.aps-pq-qtc2 .pull-right').hide();
                return;
            }
            $('#zoneQC2_Chinh').show();
            if (t.laRoot) $('.aps-pq-qtc2 .pq-mota').after('<div class="pqqt-banner"><i class="fa fa-info-circle"></i><span>Bạn là <b>admin root</b>: màn này chỉ liệt kê chức năng có dòng "Phân quyền (admin con)" giao cho chính bạn. Để giao quyền cho admin con, dùng màn <b>Người quản trị</b>.</span></div>');
            me.taiCN();
        });
        $('.qc2-tabs').on('click', 'li', function () { me.moTab($(this).attr('data-tab')); });
        $('#btnQC2_CapMoi').click(function () { me.moTab('CAP'); });
        $('#btnQC2_VaiTro').click(function () { PQB.moManHinh('vaitrotheomau'); });
        // Tab 1
        $('#txtQC2_TQ_Tim').on('input', function () { me.veCards(); });
        $('#dropQC2_TQ_PhanHe, #dropQC2_TQ_Loc').on('change', function () { me.veCards(); });
        $('#zoneQC2_Cards').on('click', '[data-xem]', function () { $('#dropQC2_DS_CN').val($(this).attr('data-xem')).trigger('change'); me.moTab('DS'); me.taiQ(); });
        $('#zoneQC2_Cards').on('click', '[data-cap]', function () { $('#dropQC2_C_CN').val($(this).attr('data-cap')).trigger('change'); me.moTab('CAP'); });
        // Tab 2
        $('#btnQC2_DS_Tim').click(function () { me.taiQ(); });
        $('#txtQC2_DS_Tim').on('keydown', function (e) { if (e.which === 13) me.taiQ(); });
        $('#dropQC2_DS_CN, #dropQC2_DS_Loai, #dropQC2_DS_HD, #dropQC2_DS_TT, #dropQC2_DS_NC').on('change', function () { me.taiQ(); });
        $('#dropQC2_DS_LoaiTK').on('change', function () { me.veQ(); });
        $('#btnQC2_DS_Xoa').click(function () {
            $('#txtQC2_DS_Tim, #txtQC2_DS_Tu, #txtQC2_DS_Den').val('');
            $('#dropQC2_DS_CN, #dropQC2_DS_Loai, #dropQC2_DS_HD, #dropQC2_DS_TT, #dropQC2_DS_NC, #dropQC2_DS_LoaiTK').val('').trigger('change.select2');
            me.taiQ();
        });
        $('#chkQC2_DS_All').on('change', function () { $('#tblQC2_DS tbody tr:visible input[data-id]').prop('checked', this.checked); });
        $('#tblQC2_DS').on('click', '[data-thu]', function () { me.thuHoi([$(this).attr('data-thu')]); });
        $('#btnQC2_DS_ThuHoi').click(function () { me.thuHoi(me.idTich()); });
        $('#btnQC2_DS_GiaHan').click(function () { me.doiHan(me.idTich()); });
        // Tab 3
        $('#dropQC2_C_CN').on('change', function () { me.chonCN(); });
        $('#btnQC2_C_Tim').click(function () { me.taiNguoi(); });
        $('#txtQC2_C_Tim').on('keydown', function (e) { if (e.which === 13) me.taiNguoi(); });
        $('#dropQC2_C_LoaiTK, #dropQC2_C_DonVi, #dropQC2_C_TinhTrang').on('change', function () { if ($('#dropQC2_C_CN').val()) me.taiNguoi(); });
        $('#zoneQC2_C_Nguoi').on('change', 'input[data-nd]', function () {
            var id = $(this).attr('data-nd');
            if (this.checked) me.chonNguoi[id] = $(this).attr('data-nhan'); else delete me.chonNguoi[id];
            me.tomTat();
        });
        $('#zoneQC2_C_Nguoi').on('change', '.qc2-all', function () { $('#zoneQC2_C_Nguoi input[data-nd]').prop('checked', this.checked).trigger('change'); });
        $('#zoneQC2_C_Nguoi').on('click', '.qc2-bo', function () { me.chonNguoi = {}; $('#zoneQC2_C_Nguoi input').prop('checked', false); me.tomTat(); });
        $('#dropQC2_C_Loai').on('change', function () { me.taiDT(); });
        $('#txtQC2_C_TimDT').on('input', function () { me.veDT(); });
        $('#zoneQC2_C_DT').on('change', 'input[data-dt]', function () {
            var id = $(this).attr('data-dt');
            if (this.checked) me.chonDT[id] = 1; else delete me.chonDT[id];
            me.tomTat();
        });
        $('#zoneQC2_C_DT').on('change', '.qc2-all', function () { $('#zoneQC2_C_DT input[data-dt]:visible').prop('checked', this.checked).trigger('change'); });
        $('#zoneQC2_C_HD input, #dropQC2_C_HL, #txtQC2_C_Tu, #txtQC2_C_Den').on('change', function () { me.tomTat(); });
        $('#btnQC2_C_Luu').click(function () { me.luu(); });
        PQQT.napDonVi(function (ds) { PQ.loadCombo(['dropQC2_C_DonVi'], ds, 'Tất cả đơn vị'); });
        me.tomTat();
    },

    moTab: function (k) {
        $('.qc2-tabs li').removeClass('on').filter('[data-tab="' + k + '"]').addClass('on');
        $('.qc2-pane').hide().filter('[data-pane="' + k + '"]').show();
        if (k === 'DS' && !this.daTaiQ) this.taiQ();
    },
    tenCN: function (id) { var r = this.mapCN[id]; return r ? PQ.g(r, 'TENCHUCNANG') : id; },

    // ================= Tab 1: chức năng được giao =================
    taiCN: function () {
        var me = this;
        $('#zoneQC2_Cards').html('<div class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        PQQT.goi(me.API.CN_CUATOI, {}, function (dt) {
            me.dsCN = dt; me.mapCN = {};
            var ph = {}, cn = [], loai = {};
            $.each(dt, function (i, r) {
                me.mapCN[PQ.g(r, 'CHUCNANG_ID')] = r;
                ph[PQ.g(r, 'CHUNG_UNGDUNG_ID')] = PQ.g(r, 'TENUNGDUNG') || PQ.g(r, 'CHUNG_UNGDUNG_ID');
                cn.push({ ID: PQ.g(r, 'CHUCNANG_ID'), TEN: PQ.g(r, 'TENCHUCNANG') + (PQ.g(r, 'TENUNGDUNG') ? ' — ' + PQ.g(r, 'TENUNGDUNG') : '') });
                $.each(String(PQ.g(r, 'DS_LOAI') || '').split(','), function (j, l) { if (l) loai[l] = PQ.tenLoaiDT(l); });
            });
            PQ.loadCombo(['dropQC2_TQ_PhanHe'], $.map(ph, function (v, k) { return { ID: k, TEN: v }; }), 'Tất cả phân hệ');
            PQ.loadCombo(['dropQC2_DS_CN'], cn, 'Tất cả chức năng được giao');
            PQ.loadCombo(['dropQC2_C_CN'], cn, '-- Chọn chức năng --');
            PQ.loadCombo(['dropQC2_DS_Loai'], $.map(loai, function (v, k) { return { ID: k, TEN: v }; }), 'Tất cả');
            $('#lblQC2_SoCN').text('(' + dt.length + ')');
            me.veCards();
        }, function (s) { $('#zoneQC2_Cards').html('<div class="pq-sub" style="color:#b91c1c">' + PQ.esc(s) + '</div>'); });
    },
    veCards: function () {
        var me = this, q = PQ.boDau($('#txtQC2_TQ_Tim').val() || ''), ph = $('#dropQC2_TQ_PhanHe').val(), loc = $('#dropQC2_TQ_Loc').val(), h = '', n = 0;
        $.each(me.dsCN, function (i, r) {
            if (q && PQ.boDau(PQ.g(r, 'TENCHUCNANG') + ' ' + PQ.g(r, 'MACHUCNANG')).indexOf(q) < 0) return;
            if (ph && String(PQ.g(r, 'CHUNG_UNGDUNG_ID')) !== String(ph)) return;
            var sap = +PQ.g(r, 'SO_SAP_HET_HAN') || 0, nguoi = +PQ.g(r, 'SO_NGUOI_DA_GAN') || 0, han = PQ.g(r, 'HAN_PQ');
            if (loc === 'SAPHET' && !sap) return;
            if (loc === 'CHUAGAN' && nguoi) return;
            if (loc === 'HANPQ' && !han) return;
            n++;
            var loai = $.map(String(PQ.g(r, 'DS_LOAI') || '').split(','), function (l) { return l ? PQ.tenLoaiDT(l) : null; }).join(', ');
            h += '<div class="qc2-card">'
                + '<div class="qc2-card-h"><b>' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</b><span class="pq-sub">' + PQ.esc(PQ.g(r, 'TENUNGDUNG') || '') + ' · ' + PQ.esc(PQ.g(r, 'MACHUCNANG')) + '</span></div>'
                + '<div class="qc2-card-n">'
                + '<div><b>' + PQB.soVN(nguoi) + '</b><span>người đã có quyền</span></div>'
                + '<div><b>' + PQB.soVN(PQ.g(r, 'SO_DONG_TOI_CAP')) + '</b><span>dòng tôi cấp</span></div>'
                + '<div class="' + (sap ? 'qc2-warn' : '') + '"><b>' + PQB.soVN(sap) + '</b><span>sắp hết hạn</span></div>'
                + '</div>'
                + '<div class="qc2-card-m"><i class="fa fa-database"></i> Dữ liệu được giao: ' + PQ.esc(loai || '—') + ' (' + PQB.soVN(PQ.g(r, 'SO_DOITUONG')) + ')</div>'
                + '<div class="qc2-card-m"><i class="fa fa-users"></i> Phạm vi người nhận: ' + (+PQ.g(r, 'SO_PHAMVI_NN') ? PQB.soVN(PQ.g(r, 'SO_PHAMVI_NN')) + ' dòng' : '<span style="color:#b45309">chưa khai — chưa cấp được cho ai</span>') + '</div>'
                + '<div class="qc2-card-m"><i class="fa fa-clock-o"></i> Quyền admin con của bạn: ' + (han ? 'đến ' + PQ.esc(PQ.dmy(han)) : 'không giới hạn') + '</div>'
                + '<div class="qc2-card-b"><a class="btn btn-default btn-sm" data-xem="' + PQ.esc(PQ.g(r, 'CHUCNANG_ID')) + '"><i class="fa fa-list-ul"></i> Xem quyền đã cấp</a>'
                + '<a class="btn btn-primary btn-sm" data-cap="' + PQ.esc(PQ.g(r, 'CHUCNANG_ID')) + '"><i class="fa fa-plus"></i> Cấp quyền</a></div>'
                + '</div>';
        });
        $('#zoneQC2_Cards').html(h || '<div class="pq-start"><i class="fa fa-inbox"></i><b>' + (me.dsCN.length ? 'Không có chức năng khớp bộ lọc' : 'Chưa có chức năng nào được giao') + '</b><span>' + (me.dsCN.length ? 'Đổi bộ lọc phía trên.' : 'Admin root cần giao chức năng (quyền "Phân quyền (admin con)") cho bạn ở màn Người quản trị.') + '</span></div>');
    },

    // ================= Tab 2: quyền đã cấp =================
    taiQ: function () {
        var me = this;
        me.daTaiQ = true;
        $('#chkQC2_DS_All').prop('checked', false);
        $('#tblQC2_DS tbody').html(PQB.dangTai(9));
        PQQT.goi(me.API.QUYEN_DAGAN, {
            'strChucNang_Id': $('#dropQC2_DS_CN').val() || 'TATCA',
            'strTuKhoa': $.trim($('#txtQC2_DS_Tim').val()),
            'strLoaiDoiTuong_Ma': $('#dropQC2_DS_Loai').val() || '',
            'strHanhDong_Ma': $('#dropQC2_DS_HD').val() || '',
            'strTrangThai': $('#dropQC2_DS_TT').val() || '',
            'strNguoiCap': $('#dropQC2_DS_NC').val() || '',
            'strTuNgay': $.trim($('#txtQC2_DS_Tu').val()),
            'strDenNgay': $.trim($('#txtQC2_DS_Den').val())
        }, function (dt) {
            me.dsQ = dt;
            PQB.napTenDoiTuong($.map(dt, function (r) { return [[PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]]; }), function () { me.veQ(); });
            me.veQ();
        }, function (s) { $('#tblQC2_DS tbody').html(PQB.dongTrong(9, PQ.esc(s))); });
    },
    veQ: function () {
        var me = this, ltk = $('#dropQC2_DS_LoaiTK').val(), h = '', n = 0;
        $.each(me.dsQ, function (i, r) {
            if (ltk && PQ.g(r, 'LOAI_TK') !== ltk) return;
            n++;
            var het = +PQ.g(r, 'DA_HET_HAN') === 1, sap = +PQ.g(r, 'SAP_HET_HAN') === 1, qt = +PQ.g(r, 'QUAN_TRI_DUOC') === 1, id = PQ.g(r, 'ID');
            h += '<tr' + (het ? ' style="opacity:.6"' : '') + '><td class="td-center">' + n + '</td>'
                + '<td>' + PQQT.tenND(PQ.g(r, 'MA'), PQ.g(r, 'TEN')) + '<div class="pq-sub">' + PQ.esc(me.LOAI_TK[PQ.g(r, 'LOAI_TK')] || '') + '</div></td>'
                + '<td>' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</td>'
                + '<td class="td-center">' + PQ.esc(PQB.tenHanhDong(PQ.g(r, 'HANHDONG_MA'))) + '</td>'
                + '<td>' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')) + '</td>'
                + '<td class="td-center">' + PQB.hieuLucHtml(PQ.g(r, 'LOAI_HIEULUC')) + '</td>'
                + '<td class="td-center">' + PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY')) + (sap ? '<div><span class="pq-pill pq-pill-amber">Sắp hết hạn</span></div>' : '') + '</td>'
                + '<td>' + PQQT.tenND(PQ.g(r, 'NGUOICAP_MA'), PQ.g(r, 'NGUOICAP_TEN')) + '<div class="pq-sub">' + PQ.esc(PQ.dmy(PQ.g(r, 'NGAY_CAP'))) + (PQ.g(r, 'LY_DO') ? ' · ' + PQ.esc(PQ.g(r, 'LY_DO')) : '') + '</div></td>'
                + '<td class="td-center">' + (qt ? '<input type="checkbox" data-id="' + PQ.esc(id) + '" /><div><a class="pq-sub" href="javascript:void(0)" data-thu="' + PQ.esc(id) + '" title="Thu hồi dòng này"><i class="fa fa-ban"></i></a></div>'
                    : '<i class="fa fa-lock pq-sub" title="Ngoài phạm vi dữ liệu được giao — chỉ xem"></i>') + '</td></tr>';
        });
        $('#tblQC2_DS tbody').html(h || PQB.dongTrong(9, 'Không có quyền nào khớp bộ lọc.'));
        $('#lblQC2_DS_Count').text(PQB.soVN(n) + ' dòng' + (me.dsQ.length >= 3000 ? ' (đã cắt ở 3.000 — lọc thêm để xem hết)' : ''));
        $('#lblQC2_SoQ').text('(' + PQB.soVN(n) + ')');
    },
    idTich: function () { return $('#tblQC2_DS tbody input[data-id]:checked').map(function () { return $(this).attr('data-id'); }).get(); },
    dongQ: function (id) { var k = null; $.each(this.dsQ, function (i, r) { if (PQ.g(r, 'ID') === id) { k = r; return false; } }); return k; },
    thuHoi: function (ids) {
        var me = this;
        if (!ids.length) { PQB.baoLoi('Tích chọn ít nhất 1 dòng để thu hồi.'); return; }
        me.hoiLyDo('Thu hồi <b>' + ids.length + '</b> dòng quyền?', '', function (lyDo) {
            PQQT.luu($.map(ids, function (id) { return 'THUHOI|NGUOIDUNG|' + id; }), lyDo, function () {
                PQB.baoOk('Đã thu hồi ' + ids.length + ' dòng quyền.'); me.taiQ(); me.taiCN();
            });
        });
    },
    // Đổi hạn = thu hồi + gán lại cùng nội dung với đến ngày mới (giống PKG_CORE_QUANTRI_04.GiaHanQuyen), lưu 1 lần
    doiHan: function (ids) {
        var me = this;
        if (!ids.length) { PQB.baoLoi('Tích chọn ít nhất 1 dòng để đổi hạn.'); return; }
        me.hoiLyDo('Đổi hạn <b>' + ids.length + '</b> dòng quyền', '<div style="margin-bottom:8px"><label>Đến ngày mới (để trống = không giới hạn)</label><input type="text" id="txtQC2_HanMoi" class="form-control input-datepicker" placeholder="dd/mm/yyyy" /></div>', function (lyDo) {
            var den = $.trim($('#txtQC2_HanMoi').val()), ds = [];
            if (den && !PQB.iso(den)) { PQB.baoLoi('Ngày sai định dạng dd/mm/yyyy.'); return; }
            $.each(ids, function (i, id) {
                var r = me.dongQ(id);
                if (!r) return;
                ds.push('THUHOI|NGUOIDUNG|' + id);
                ds.push(['GAN', 'NGUOIDUNG', PQ.g(r, 'NGUOIDUNG_ID'), PQ.g(r, 'CHUCNANG_ID'), PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID'),
                    PQ.g(r, 'LOAI_HIEULUC'), PQB.iso(PQ.dmy(PQ.g(r, 'TUNGAY'))) || '', den ? PQB.iso(den) : '', PQ.g(r, 'HANHDONG_MA'), '', ''].join('|'));
            });
            PQQT.luu(ds, lyDo, function () { PQB.baoOk('Đã đổi hạn ' + ids.length + ' dòng quyền.'); me.taiQ(); me.taiCN(); });
        });
    },
    // Hộp hỏi kèm ô lý do (bắt buộc) + phần nhập thêm
    hoiLyDo: function (strTieuDe, strThem, fnCo) {
        var $m = $('#mdQC2_Hoi');
        if (!$m.length) {
            $m = $('<div class="modal fade" id="mdQC2_Hoi" tabindex="-1"><div class="modal-dialog"><div class="modal-content">'
                + '<div class="modal-header"><h4 class="modal-title"></h4><button type="button" class="close" data-dismiss="modal" data-bs-dismiss="modal">&times;</button></div>'
                + '<div class="modal-body"><div class="qc2-them"></div><label>Lý do<span class="pq-req">*</span></label><input type="text" class="form-control qc2-lydo" maxlength="1000" placeholder="Lưu vào nhật ký" /></div>'
                + '<div class="modal-footer"><a class="btn btn-default" data-dismiss="modal" data-bs-dismiss="modal">Đóng</a><a class="btn btn-primary qc2-ok"><i class="fa fa-check"></i> Đồng ý</a></div>'
                + '</div></div></div>').appendTo('body');
        }
        $m.find('.modal-title').html(strTieuDe);
        $m.find('.qc2-them').html(strThem || '');
        $m.find('.qc2-lydo').val('');
        $m.find('.qc2-ok').off('click').on('click', function () {
            var ly = $.trim($m.find('.qc2-lydo').val());
            if (!ly) { $m.find('.qc2-lydo').focus(); return; }
            $m.modal('hide');
            fnCo(ly);
        });
        $m.modal('show');
    },

    // ================= Tab 3: cấp quyền mới =================
    chonCN: function () {
        var me = this, cn = $('#dropQC2_C_CN').val(), r = me.mapCN[cn];
        me.chonNguoi = {}; me.chonDT = {}; me.dsNguoi = []; me.dsDT = [];
        var loai = r ? $.map(String(PQ.g(r, 'DS_LOAI') || '').split(','), function (l) { return l ? { ID: l, TEN: PQ.tenLoaiDT(l) } : null; }) : [];
        PQ.loadCombo(['dropQC2_C_Loai'], loai, '-- Chọn loại --');
        if (loai.length === 1) $('#dropQC2_C_Loai').val(loai[0].ID).trigger('change');
        else $('#zoneQC2_C_DT').html('<div class="pq-sub">Chọn loại dữ liệu — chỉ hiện dữ liệu admin root đã giao cho bạn.</div>');
        if (cn) me.taiNguoi(); else $('#zoneQC2_C_Nguoi').html('<div class="pq-sub">Chọn chức năng ở bước 1.</div>');
        me.tomTat();
    },
    taiNguoi: function () {
        var me = this, cn = $('#dropQC2_C_CN').val();
        if (!cn) { PQB.baoLoi('Chọn chức năng ở bước 1 trước.'); return; }
        $('#zoneQC2_C_Nguoi').html('<div class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tìm...</div>');
        PQQT.goi(me.API.NGUOI_NHAN, {
            'strChucNang_Id': cn, 'strTuKhoa': $.trim($('#txtQC2_C_Tim').val()), 'strLoaiTaiKhoan': $('#dropQC2_C_LoaiTK').val() || '',
            'strDonVi_Id': $('#dropQC2_C_DonVi').val() || '', 'strTinhTrang': $('#dropQC2_C_TinhTrang').val() || ''
        }, function (dt) {
            if (cn !== $('#dropQC2_C_CN').val()) return;
            me.dsNguoi = dt; me.veNguoi();
        }, function (s) { $('#zoneQC2_C_Nguoi').html('<div class="pq-sub" style="color:#b91c1c">' + PQ.esc(s) + '</div>'); });
    },
    veNguoi: function () {
        var me = this, h = '';
        $.each(me.dsNguoi, function (i, r) {
            var id = PQ.g(r, 'ID'), nhan = PQ.g(r, 'TEN') + ' (' + PQ.g(r, 'MA') + ')', so = +PQ.g(r, 'SO_QUYEN') || 0;
            h += '<label class="qc2-row"><input type="checkbox" data-nd="' + PQ.esc(id) + '" data-nhan="' + PQ.esc(nhan) + '"' + (me.chonNguoi[id] ? ' checked' : '') + ' />'
                + '<span class="qc2-row-t"><b>' + PQ.esc(PQ.g(r, 'TEN')) + '</b> <span class="pq-sub">' + PQ.esc(PQ.g(r, 'MA')) + '</span></span>'
                + '<span class="pq-sub">' + PQ.esc(me.LOAI_TK[PQ.g(r, 'LOAI_TK')] || '') + (PQ.g(r, 'DONVI_TEN') ? ' · ' + PQ.esc(PQ.g(r, 'DONVI_TEN')) : '') + '</span>'
                + (so ? '<span class="pq-pill pq-pill-blue">đã có ' + so + ' dòng</span>' : '') + '</label>';
        });
        var n = me.dsNguoi.length;
        $('#zoneQC2_C_Nguoi').html(n ? '<div class="qc2-head"><label><input type="checkbox" class="qc2-all" /> Chọn tất cả (' + PQB.soVN(n) + (n >= 2000 ? ', đã cắt ở 2.000 — lọc thêm' : '') + ')</label><a class="qc2-bo" href="javascript:void(0)">Bỏ chọn hết</a></div><div class="qc2-list">' + h + '</div>'
            : '<div class="pq-sub">Không có người nào trong phạm vi người nhận khớp bộ lọc.</div>');
    },
    taiDT: function () {
        var me = this, cn = $('#dropQC2_C_CN').val(), loai = $('#dropQC2_C_Loai').val();
        me.chonDT = {}; me.dsDT = [];
        if (!cn || !loai) { $('#zoneQC2_C_DT').html('<div class="pq-sub">Chọn loại dữ liệu.</div>'); me.tomTat(); return; }
        $('#zoneQC2_C_DT').html('<div class="pq-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        PQQT.goi(PQQT.API.DT_ADMINCON, { 'strChucNang_Id': cn, 'strLoaiDoiTuong_Ma': loai }, function (dt) {
            if (loai !== $('#dropQC2_C_Loai').val()) return;
            var ids = $.map(dt, function (r) { return PQ.g(r, 'DOITUONG_ID'); });
            PQ.napLoaiDT(loai, function () {
                me.dsDT = $.map(ids, function (id) {
                    var o = PQ.doiTuong(loai, id);
                    return { ID: id, MA: o ? o.MA : '', TEN: o ? o.TEN : id, s: PQ.boDau((o ? o.MA + ' ' + o.TEN : '') + ' ' + id) };
                }).sort(function (a, b) { return String(a.TEN).localeCompare(String(b.TEN), 'vi'); });
                me.veDT(); me.tomTat();
            });
        }, function (s) { $('#zoneQC2_C_DT').html('<div class="pq-sub" style="color:#b91c1c">' + PQ.esc(s) + '</div>'); });
    },
    veDT: function () {
        var me = this, q = PQ.boDau($('#txtQC2_C_TimDT').val() || ''), h = '', n = 0;
        $.each(me.dsDT, function (i, o) {
            var an = q && o.s.indexOf(q) < 0;
            if (!an) n++;
            h += '<label class="qc2-row"' + (an ? ' style="display:none"' : '') + '><input type="checkbox" data-dt="' + PQ.esc(o.ID) + '"' + (me.chonDT[o.ID] ? ' checked' : '') + ' />'
                + '<span class="qc2-row-t">' + PQ.esc(o.TEN) + (o.MA && o.MA !== o.TEN ? ' <span class="pq-sub">(' + PQ.esc(o.MA) + ')</span>' : '') + '</span></label>';
        });
        $('#zoneQC2_C_DT').html(me.dsDT.length ? '<div class="qc2-head"><label><input type="checkbox" class="qc2-all" /> Chọn tất cả đang hiện (' + PQB.soVN(n) + '/' + PQB.soVN(me.dsDT.length) + ')</label></div><div class="qc2-list">' + h + '</div>'
            : '<div class="pq-sub">Không có dữ liệu được giao cho loại này.</div>');
    },
    hd: function () { return $('#zoneQC2_C_HD input:checked').map(function () { return this.value; }).get(); },
    tomTat: function () {
        var me = this, nN = Object.keys(me.chonNguoi).length, nD = Object.keys(me.chonDT).length, hd = me.hd(), tong = nN * nD * hd.length;
        var cn = $('#dropQC2_C_CN').val(), den = $.trim($('#txtQC2_C_Den').val());
        $('#lblQC2_C_SoNguoi').text(nN ? '(' + nN + ' người đã chọn)' : '');
        $('#zoneQC2_C_TomTat').html('<div class="qc2-tt-h">Sẽ lưu</div>'
            + '<div class="qc2-tt-r"><span>Chức năng</span><b>' + (cn ? PQ.esc(me.tenCN(cn)) : '—') + '</b></div>'
            + '<div class="qc2-tt-r"><span>Người nhận</span><b>' + nN + '</b></div>'
            + '<div class="qc2-tt-r"><span>Dữ liệu</span><b>' + nD + '</b></div>'
            + '<div class="qc2-tt-r"><span>Thao tác</span><b>' + (hd.length ? PQ.esc($.map(hd, function (h) { return PQB.tenHanhDong(h); }).join(', ')) : '—') + '</b></div>'
            + '<div class="qc2-tt-r"><span>Thời hạn</span><b>' + (den ? 'đến ' + PQ.esc(den) : 'không giới hạn') + '</b></div>'
            + '<div class="qc2-tt-tong"><b>' + PQB.soVN(tong) + '</b> dòng quyền' + (tong > 2000 ? '<div style="color:#b45309;font-size:12px">Nhiều dòng — chia nhỏ để lưu nhanh hơn</div>' : '') + '</div>');
    },
    luu: function () {
        var me = this, cn = $('#dropQC2_C_CN').val(), loai = $('#dropQC2_C_Loai').val(), hd = me.hd(), hl = $('#dropQC2_C_HL').val() || 'ALLOW';
        var tu = $.trim($('#txtQC2_C_Tu').val()), den = $.trim($('#txtQC2_C_Den').val()), lyDo = $.trim($('#txtQC2_C_LyDo').val());
        var nguoi = Object.keys(me.chonNguoi), dt = Object.keys(me.chonDT);
        if (!cn) { PQB.baoLoi('Chọn chức năng (bước 1).'); return; }
        if (!nguoi.length) { PQB.baoLoi('Chọn ít nhất 1 người nhận (bước 2).'); return; }
        if (!loai || !dt.length) { PQB.baoLoi('Chọn loại dữ liệu và ít nhất 1 dữ liệu (bước 3).'); return; }
        if (!hd.length) { PQB.baoLoi('Chọn ít nhất 1 thao tác.'); return; }
        if ((tu && !PQB.iso(tu)) || (den && !PQB.iso(den))) { PQB.baoLoi('Ngày sai định dạng dd/mm/yyyy.'); return; }
        if (!lyDo) { PQB.baoLoi('Nhập lý do (lưu vào nhật ký).'); $('#txtQC2_C_LyDo').focus(); return; }
        var ds = [];
        $.each(nguoi, function (i, nd) { $.each(dt, function (j, d) { $.each(hd, function (k, h) {
            ds.push(['GAN', 'NGUOIDUNG', nd, cn, loai, d, hl, tu ? PQB.iso(tu) : '', den ? PQB.iso(den) : '', h, '', ''].join('|'));
        }); }); });
        PQB.hoi('Lưu <b>' + PQB.soVN(ds.length) + '</b> dòng quyền cho <b>' + nguoi.length + '</b> người, chức năng <b>' + PQ.esc(me.tenCN(cn)) + '</b>?', function () {
            var LO = 500, i = 0, ok = 0, $kq = $('#zoneQC2_C_KetQua');
            $('#btnQC2_C_Luu').addClass('disabled');
            var tiep = function () {
                if (i >= ds.length) {
                    $('#btnQC2_C_Luu').removeClass('disabled');
                    $kq.html('<div class="qc2-kq ok">✓ Đã lưu ' + PQB.soVN(ok) + ' dòng quyền.</div>');
                    PQB.baoOk('Đã lưu ' + PQB.soVN(ok) + ' dòng quyền.');
                    me.chonNguoi = {}; me.veNguoi(); me.tomTat(); me.daTaiQ = false; me.taiCN();
                    return;
                }
                var lo = ds.slice(i, i + LO);
                $kq.html('<div class="qc2-kq"><i class="fa fa-spinner fa-spin"></i> Đang lưu ' + PQB.soVN(i + lo.length) + '/' + PQB.soVN(ds.length) + '...</div>');
                PQQT.luu(lo, lyDo, function () { ok += lo.length; i += LO; tiep(); }, function (s) {
                    $('#btnQC2_C_Luu').removeClass('disabled');
                    $kq.html('<div class="qc2-kq loi">' + (ok ? '✓ Đã lưu ' + PQB.soVN(ok) + ' dòng. ' : '') + '⊘ Dừng ở lô sau: ' + PQ.esc(s) + '</div>');
                    PQB.baoLoi(s);
                    if (ok) { me.daTaiQ = false; me.taiCN(); }
                });
            };
            tiep();
        });
    },

    css: function () {
        PQQT.css();
        if (document.getElementById('qc2-css')) return;
        $('head').append('<style id="qc2-css">'
            + '.aps-pq-qtc2 .pqn-wrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;align-items:start}'
            + '@media (max-width:1100px){.aps-pq-qtc2 .pqn-wrap{grid-template-columns:1fr}}'
            + '.aps-pq-qtc2 .pqn-step{margin:0 0 14px;padding:14px 16px;border:1px solid #e2e8f0;border-radius:12px;background:#fff}'
            + '.aps-pq-qtc2 .pqn-step-h{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #edf1f7;font-size:15px;font-weight:800;color:#0f172a}'
            + '.aps-pq-qtc2 .pqn-num{flex:0 0 26px;height:26px;border-radius:50%;background:#223771;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px}'
            + '.aps-pq-qtc2 .pqn-step-c{margin-left:auto;font-size:12.5px;font-weight:700;color:#1e3a8a}'
            + '.aps-pq-qtc2 .pqn-row{display:flex;flex-wrap:wrap;gap:12px 16px;margin-bottom:8px;align-items:flex-end}'
            + '.aps-pq-qtc2 .pqn-row .pq-f{flex:1 1 180px;min-width:0}.aps-pq-qtc2 .pqn-row .pq-f.pq-f-wide{flex:2 1 300px}.aps-pq-qtc2 .pqn-row .qc2-f-btn{flex:0 0 auto}'
            + '.aps-pq-qtc2 .pqn-hd{display:flex;flex-wrap:wrap;gap:6px 16px;min-height:38px;align-items:center}.aps-pq-qtc2 .pqn-hd label{margin:0;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}'
            + '.aps-pq-qtc2 .pqn-side{position:sticky;top:70px}'
            + '.qc2-tabs{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:6px 0 16px;padding:0;border-bottom:2px solid #e2e8f0}'
            + '.qc2-tabs li{padding:10px 16px;cursor:pointer;font-weight:700;color:#475569;border-bottom:3px solid transparent;margin-bottom:-2px;border-radius:8px 8px 0 0}'
            + '.qc2-tabs li:hover{background:#f1f5f9}.qc2-tabs li.on{color:#1d4ed8;border-bottom-color:#2563eb;background:#eff6ff}'
            + '.qc2-tabs li span{font-weight:600;color:#64748b;margin-left:4px}'
            + '.qc2-f-btn{display:flex;align-items:flex-end;gap:6px}'
            + '.qc2-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}'
            + '.qc2-card{border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#fff;box-shadow:0 1px 2px rgba(15,23,42,.05);display:flex;flex-direction:column;gap:8px}'
            + '.qc2-card-h b{display:block;font-size:15px;color:#0f172a}.qc2-card-h .pq-sub{font-size:12px}'
            + '.qc2-card-n{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}'
            + '.qc2-card-n div{background:#f8fafc;border-radius:8px;padding:8px;text-align:center}.qc2-card-n b{display:block;font-size:18px;color:#0f172a}.qc2-card-n span{font-size:11px;color:#64748b}'
            + '.qc2-card-n .qc2-warn{background:#fffbeb}.qc2-card-n .qc2-warn b{color:#b45309}'
            + '.qc2-card-m{font-size:13px;color:#334155}.qc2-card-m .fa{width:16px;color:#64748b}'
            + '.qc2-card-b{display:flex;gap:8px;margin-top:auto;padding-top:6px}.qc2-card-b .btn{flex:1}'
            + '.qc2-nguoi,.qc2-dt{border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin:8px 0 12px;background:#fff}'
            + '.qc2-head{display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid #f1f5f9;margin-bottom:6px}'
            + '.qc2-head label{margin:0;font-weight:700;cursor:pointer}'
            + '.qc2-list{max-height:320px;overflow:auto}'
            + '.qc2-row{display:flex;align-items:center;gap:10px;padding:6px 6px;margin:0;border-radius:6px;font-weight:400;cursor:pointer;flex-wrap:wrap}'
            + '.qc2-row:hover{background:#f8fafc}.qc2-row-t{min-width:220px}'
            + '.qc2-tomtat{border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:14px;margin-bottom:12px}'
            + '.qc2-tt-h{font-weight:800;color:#3730a3;margin-bottom:8px;text-transform:uppercase;font-size:12px;letter-spacing:.05em}'
            + '.qc2-tt-r{display:flex;justify-content:space-between;gap:8px;padding:4px 0;font-size:13px}.qc2-tt-r span{color:#475569}.qc2-tt-r b{text-align:right}'
            + '.qc2-tt-tong{margin-top:8px;padding-top:8px;border-top:1px dashed #a5b4fc;font-size:14px}.qc2-tt-tong b{font-size:20px;color:#1e40af}'
            + '.qc2-kq{margin-top:10px;padding:10px;border-radius:8px;background:#f8fafc;font-size:13px}.qc2-kq.ok{background:#f0fdf4;color:#166534}.qc2-kq.loi{background:#fef2f2;color:#b91c1c}'
            + '</style>');
    }
};
