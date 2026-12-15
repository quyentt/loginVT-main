/*----------------------------------------------
--Phân quyền 2 cấp (admin root → admin con → người dùng) — Đông Á 14/12/2026
--Hàm gọi  : AICREATE_PQ_QT.* (CMS_AICreate_PQQT_MH/<mã>) + PKG_CORE_QUANTRI_05.LuuNhieuDong (giao / thu hồi hành động PQ)
--Phụ thuộc: pqcommon.js, pqb.js (nạp sau 2 file này)
--Dùng ở 3 trang:
--   nguoiquantri.html       → PQQT.Root      : root giao chức năng + dữ liệu (hành động PQ), vai trò được gán, phạm vi người nhận
--   phanquyennhieunguoi.html→ PQQT.locAdminCon: admin con chỉ thấy chức năng được giao, kiểm tra người nhận trước khi lưu
--   vaitrotheomau.html      → PQQT.VaiTro    : admin con gán / thu hồi vai trò (menu) cho người trong phạm vi
--Ghi chú  : Admin con = người có dòng hành động 'PQ' trên chức năng (PHANQUYEN_PHAMVI_HIEULUC); không thấy dữ liệu nếu
--           không có thêm quyền XEM. Mọi kiểm tra thật nằm ở CSDL (PKG_CORE_QUANTRI_04 + AICREATE_PQ_QT) — giao diện chỉ lọc sẵn.
----------------------------------------------*/
var PQQT = {
    API: {
        TRANGTHAI: { action: 'CMS_AICreate_PQQT_MH/DSA4FTMgLyYVKSAoAjQgFS4o', func: 'AICREATE_PQ_QT.LayTrangThaiCuaToi' },
        DS_ADMINCON: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIAJSwoLwIuLwPP', func: 'AICREATE_PQ_QT.LayDSAdminCon' },
        DS_PHAMVI_NN: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIRKSAsFygPJjQuKA8pIC8P', func: 'AICREATE_PQ_QT.LayDSPhamViNguoiNhan' },
        DS_VAITRO_GIAO: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIXICgVMy4FNC4iBiggLgPP', func: 'AICREATE_PQ_QT.LayDSVaiTroDuocGiao' },
        NHATKY_VT: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIPKSA1CjgXICgVMy4P', func: 'AICREATE_PQ_QT.LayDSNhatKyVaiTro' },
        CN_QUANTRI: { action: 'CMS_AICreate_PQQT_MH/DSA4BRICKTQiDyAvJhA0IC8VMygP', func: 'AICREATE_PQ_QT.LayDSChucNangQuanTri' },
        DT_ADMINCON: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIFLigVNC4vJgAlLCgvAi4v', func: 'AICREATE_PQ_QT.LayDSDoiTuongAdminCon' },
        NN_HOPLE: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIPJjQuKA8pIC8JLjENJAPP', func: 'AICREATE_PQ_QT.LayDSNguoiNhanHopLe' },
        LOC_NN: { action: 'CMS_AICreate_PQQT_MH/DS4iDyY0LigPKSAvCS4xDSQP', func: 'AICREATE_PQ_QT.LocNguoiNhanHopLe' },
        NGUOI_VT: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIPJjQuKBUpJC4XICgVMy4P', func: 'AICREATE_PQ_QT.LayDSNguoiTheoVaiTro' },
        NN_VT_HOPLE: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIPJjQuKA8pIC8XICgVMy4JLjENJAPP', func: 'AICREATE_PQ_QT.LayDSNguoiNhanVaiTroHopLe' },
        THEM_PHAMVI: { action: 'CMS_AICreate_PQQT_MH/FSkkLBEpICwXKA8mNC4oDykgLwPP', func: 'AICREATE_PQ_QT.ThemPhamViNguoiNhan' },
        XOA_PHAMVI: { action: 'CMS_AICreate_PQQT_MH/GS4gESkgLBcoDyY0LigPKSAv', func: 'AICREATE_PQ_QT.XoaPhamViNguoiNhan' },
        THEM_VT_GIAO: { action: 'CMS_AICreate_PQQT_MH/FSkkLBcgKBUzLgU0LiIGKCAu', func: 'AICREATE_PQ_QT.ThemVaiTroDuocGiao' },
        XOA_VT_GIAO: { action: 'CMS_AICreate_PQQT_MH/GS4gFyAoFTMuBTQuIgYoIC4P', func: 'AICREATE_PQ_QT.XoaVaiTroDuocGiao' },
        GAN_VT: { action: 'CMS_AICreate_PQQT_MH/BiAvFyAoFTMu', func: 'AICREATE_PQ_QT.GanVaiTro' },
        THUHOI_VT: { action: 'CMS_AICreate_PQQT_MH/FSk0CS4oFyAoFTMu', func: 'AICREATE_PQ_QT.ThuHoiVaiTro' }
    },
    KIEU: { TATCA: 'Tất cả tài khoản', LOAI: 'Theo loại tài khoản', DONVI: 'Theo đơn vị', VAITRO: 'Người đang giữ vai trò', DANHSACH: 'Từng người cụ thể' },
    LOAI_TK: [{ ID: 'GIANGVIEN', TEN: 'Giảng viên' }, { ID: 'CANBO', TEN: 'Cán bộ (có hồ sơ nhân sự)' }, { ID: 'SINHVIEN', TEN: 'Sinh viên' }],

    // Mã lỗi PQ-09xx của AICREATE_PQ_QT / bản vá PKG_CORE_QUANTRI_04 → câu cho người dùng
    LOI: {
        'PQ-0037': 'Người nhận hoặc dữ liệu nằm ngoài phạm vi bạn được giao — chỉ phân quyền được cho người và dữ liệu admin root đã giao cho bạn.',
        'PQ-0901': 'Chỉ admin root (phân quyền toàn trường) mới giao được quyền "Phân quyền (admin con)".',
        'PQ-0902': 'Chỉ admin root (phân quyền toàn trường) mới làm được việc này.',
        'PQ-0903': 'Thiếu hoặc sai thông tin phạm vi người nhận.',
        'PQ-0904': 'Không tìm thấy dòng cần xử lý (có thể đã bị xóa).',
        'PQ-0905': 'Bạn phải là admin root toàn trường ở mọi phân hệ có chức năng thuộc vai trò này.',
        'PQ-0906': 'Tài khoản người nhận đang bị khóa.',
        'PQ-0907': 'Vai trò này chưa được admin root giao cho bạn.',
        'PQ-0908': 'Bạn không thể tự gán / thu hồi vai trò cho chính mình.',
        'PQ-0909': 'Người nhận nằm ngoài phạm vi người nhận admin root đã giao cho bạn.'
    },
    dichLoi: function (s) {
        var m = /\[(PQ-\d{4})\]/.exec(String(s || ''));
        if (m && PQQT.LOI[m[1]]) { if (window.console) console.warn('[pqqt] lỗi gốc:', s); return PQQT.LOI[m[1]]; }
        return PQB.loi(s);
    },
    // Gọi hàm AICREATE_PQ_QT: thành công fnOk(rows, data); lỗi → fnErr(câu) hoặc hộp thông báo
    goi: function (api, params, fnOk, fnErr) {
        var bao = function (s) { if (fnErr) fnErr(s); else PQB.baoLoi(s); };
        PQ.call(api, $.extend({ 'strNguoiThucHien_Id': edu.system.userId }, params || {}), function (data) {
            if (data && data.Success) { fnOk(data.Data || [], data); return; }
            bao(PQQT.dichLoi(data ? data.Message : ''));
        }, function (er) { bao(PQQT.dichLoi(PQ.msgLoi(er))); });
    },
    // Lưu qua LuuNhieuDong nhưng dịch lỗi PQ-09xx
    luu: function (dsDong, strLyDo, fnOk, fnErr) {
        PQ.call(PQB.API.LUU, { 'strNguoiThucHien_Id': edu.system.userId, 'strDsDong': dsDong.join('\n'), 'strLyDo': strLyDo }, function (data) {
            if (data && data.Success) { fnOk(data); return; }
            (fnErr || PQB.baoLoi)(PQQT.dichLoi(data ? data.Message : ''));
        }, function (er) { (fnErr || PQB.baoLoi)(PQQT.dichLoi(PQ.msgLoi(er))); });
    },
    _tt: null, _ttCho: null,
    // Trạng thái người đang đăng nhập: {laRoot, soCN, soVT, laAdminCon}
    trangThai: function (fn) {
        if (PQQT._tt) { fn(PQQT._tt); return; }
        if (PQQT._ttCho) { PQQT._ttCho.push(fn); return; }
        PQQT._ttCho = [fn];
        PQQT.goi(PQQT.API.TRANGTHAI, {}, function (dt) {
            var r = dt[0] || {};
            var t = { laRoot: +PQ.g(r, 'LA_ROOT') > 0, soCN: +PQ.g(r, 'SO_CHUCNANG_PQ') || 0, soVT: +PQ.g(r, 'SO_VAITRO_GIAO') || 0 };
            t.laAdminCon = !t.laRoot && (t.soCN > 0 || t.soVT > 0);
            PQQT._tt = t;
            var ds = PQQT._ttCho; PQQT._ttCho = null;
            $.each(ds, function (i, f) { f(t); });
        }, function () {
            var t = { laRoot: false, soCN: 0, soVT: 0, laAdminCon: false, loi: true };
            var ds = PQQT._ttCho; PQQT._ttCho = null;
            $.each(ds, function (i, f) { f(t); });
        });
    },
    // Đơn vị (cơ cấu tổ chức) → [{ID, TEN}] nạp 1 lần
    _dv: null,
    napDonVi: function (fn) {
        if (PQQT._dv) { fn(PQQT._dv); return; }
        var src = PQ.nguonDoiTuong('DONVI');
        if (!src) { fn([]); return; }
        src(function (dt) {
            PQQT._dv = $.map(dt || [], function (r) { var o = PQ.cotDanhMuc(r); return { ID: o.ID, TEN: (o.MA && o.MA !== o.TEN ? o.MA + ' - ' : '') + o.TEN }; })
                .sort(function (a, b) { return String(a.TEN).localeCompare(String(b.TEN), 'vi'); });
            fn(PQQT._dv);
        }, function () { PQQT._dv = []; fn([]); });
    },
    pill: function (s, tone) { return '<span class="pq-pill pq-pill-' + (tone || 'blue') + '">' + PQ.esc(s) + '</span>'; },
    // Mô tả 1 dòng phạm vi người nhận (LayDSPhamViNguoiNhan)
    phamViNNHtml: function (r) {
        var k = PQ.g(r, 'KIEU');
        return '<b>' + PQ.esc(PQQT.KIEU[k] || k) + '</b>' + (k === 'TATCA' ? '' : ': ' + PQ.esc(PQ.g(r, 'GIATRI_TEN') || PQ.g(r, 'GIATRI')));
    },
    apChoHtml: function (r) {
        if (PQ.g(r, 'TENVAITRO')) return '<i class="fa fa-id-badge"></i> Vai trò ' + PQ.esc(PQ.g(r, 'TENVAITRO'));
        if (PQ.g(r, 'TENCHUCNANG')) return '<i class="fa fa-th-list"></i> ' + PQ.esc(PQ.g(r, 'TENCHUCNANG'));
        return '<span class="pq-sub">Mọi chức năng & vai trò được giao</span>';
    },
    tenND: function (ma, ten) { return PQ.esc(ten || '') + (ma ? ' <span class="pq-sub">(' + PQ.esc(ma) + ')</span>' : ''); },
    css: function () {
        if (document.getElementById('pqqt-css')) return;
        $('head').append('<style id="pqqt-css">'
            + '.pqqt-zone{margin-top:22px}'
            + '.pqqt-head{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:0 0 12px}'
            + '.pqqt-head h4{margin:0;font-size:16px;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:8px}'
            + '.pqqt-head h4 .fa{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:#ede9fe;color:#5b21b6}'
            + '.pqqt-head .pqqt-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}'
            + '.pqqt-sub{margin:18px 0 8px;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#475569;display:flex;align-items:center;gap:10px}'
            + '.pqqt-sub::after{content:"";flex:1;height:1px;background:#e2e8f0}'
            + '.pqqt-banner{display:flex;gap:10px;align-items:flex-start;margin:0 0 14px;padding:11px 15px;border:1px solid #ddd6fe;border-radius:8px;background:#f5f3ff;color:#4c1d95;line-height:1.55}'
            + '.pqqt-banner>i{margin-top:3px}'
            + '.pqqt-left{text-align:left!important}'
            + '.pqqt-act{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap}'
            + '.pqqt-ngoai{background:#fef2f2!important}'
            + '.pq-modal .pqqt-kv{display:none}.pq-modal .pqqt-kv.on{display:block}'
            + '</style>');
    }
};

/* =================================================================================================
   1) Trang "Phân quyền quản trị cho người dùng" — khối Admin con (chỉ admin root thấy)
   ================================================================================================= */
PQQT.Root = function (host) { this.host = host; };
PQQT.Root.prototype = {
    dsAC: [], dsVT: [], dsPV: [],
    init: function () {
        var me = this;
        PQQT.css();
        PQQT.trangThai(function (t) {
            if (!t.laRoot) return;
            me.taoHtml();
            me.ganSuKien();
            me.taiVT(); me.taiPV();
            if (me.host.strPH) me.taiAC();
        });
    },
    // gọi khi đổi phân hệ ở trang chính
    doiPhanHe: function () { if ($('#zonePQQT').length) this.taiAC(); },

    taoHtml: function () {
        var h = '<div class="pqqt-zone" id="zonePQQT">'
            + '<div class="pqqt-head"><h4><i class="fa fa-sitemap"></i> Admin con — phân quyền 2 cấp</h4>'
            + '<div class="pqqt-btns">'
            + '<a class="btn btn-primary" id="btnPQQT_GiaoCN" href="javascript:void(0)"><i class="fa fa-plus"></i> Giao chức năng & dữ liệu</a>'
            + '<a class="btn btn-default" id="btnPQQT_GiaoVT" href="javascript:void(0)"><i class="fa fa-id-badge"></i> Giao vai trò được gán</a>'
            + '<a class="btn btn-default" id="btnPQQT_ThemPV" href="javascript:void(0)"><i class="fa fa-users"></i> Thêm phạm vi người nhận</a>'
            + '</div></div>'
            + '<p class="pq-mota" style="margin-bottom:10px">Admin root giao cho <b>admin con</b>: (1) chức năng + phạm vi dữ liệu được phân quyền, (2) vai trò (menu) được gán, (3) <b>phạm vi người nhận</b> — admin con chỉ cấp quyền / gán vai trò cho người nằm trong phạm vi này. Admin con làm việc ở màn <b>Phân quyền cho người dùng</b> và <b>Gán vai trò theo mẫu</b>.</p>'
            + '<div class="pqqt-sub">Chức năng & dữ liệu đã giao <span class="pq-count" id="lblPQQT_AC"></span></div>'
            + '<div class="scroll-table-x"><table id="tblPQQT_AC" class="table table-hover table-bordered pq-table"><thead><tr>'
            + '<th class="td-center td-fixed">Stt</th><th class="td-center">Admin con</th><th class="td-center">Chức năng</th><th class="td-center">Phạm vi dữ liệu</th>'
            + '<th class="td-center">Thời hạn</th><th class="td-center">Phạm vi người nhận</th><th class="td-center">Đã cấp cho</th><th class="td-center">Xử lý</th>'
            + '</tr></thead><tbody></tbody></table></div>'
            + '<div class="pqqt-sub">Vai trò được gán <span class="pq-count" id="lblPQQT_VT"></span></div>'
            + '<div class="scroll-table-x"><table id="tblPQQT_VT" class="table table-hover table-bordered pq-table"><thead><tr>'
            + '<th class="td-center td-fixed">Stt</th><th class="td-center">Admin con</th><th class="td-center">Vai trò</th><th class="td-center">Phạm vi người nhận</th>'
            + '<th class="td-center">Người đang giữ vai trò</th><th class="td-center">Ngày giao</th><th class="td-center">Xử lý</th>'
            + '</tr></thead><tbody></tbody></table></div>'
            + '<div class="pqqt-sub">Phạm vi người nhận <span class="pq-count" id="lblPQQT_PV"></span></div>'
            + '<div class="scroll-table-x"><table id="tblPQQT_PV" class="table table-hover table-bordered pq-table"><thead><tr>'
            + '<th class="td-center td-fixed">Stt</th><th class="td-center">Admin con</th><th class="td-center">Áp cho</th><th class="td-center">Người nhận hợp lệ</th>'
            + '<th class="td-center">Ghi chú</th><th class="td-center">Ngày tạo</th><th class="td-center">Xử lý</th>'
            + '</tr></thead><tbody></tbody></table></div>'
            + '</div>';
        $('#zoneNQT_Chinh').parent().append(h);
        $('body').append(this.modalHtml());
    },
    modalHtml: function () {
        var o = function (id, lbl, input, req, extra) {
            return '<div class="row aps-form-item" id="' + id + '"' + (extra || '') + '><div class="col-sm-3 aps-form-lable"><label style="font-weight: normal">' + lbl + (req ? '<span class="pq-req">*</span>' : '') + '</label></div>'
                + '<div class="col-sm-9 aps-form-input">' + input + '</div><div class="clear"></div></div>';
        };
        var nguoi = function (p) {
            return '<div class="pq-picker"><input type="text" id="txt' + p + '_Tim" class="form-control" placeholder="Gõ tên / tài khoản rồi bấm Tìm (hoặc Enter)" />'
                + '<a class="btn btn-default" id="btn' + p + '_Tim" href="javascript:void(0)"><i class="fa fa-search"></i> Tìm</a></div>'
                + '<select id="drop' + p + '_ND" class="select-opt"><option value="">-- Chọn người dùng --</option></select><small class="pqb-hint" id="hint' + p + '_ND"></small>';
        };
        var pvNN = function (p) {   // khối chọn phạm vi người nhận
            return o('row' + p + '_Kieu', 'Người nhận hợp lệ', '<select id="drop' + p + '_Kieu" class="select-opt">'
                + '<option value="">-- Chưa khai (khai sau) --</option><option value="LOAI">Theo loại tài khoản</option><option value="DONVI">Theo đơn vị</option>'
                + '<option value="VAITRO">Người đang giữ vai trò</option><option value="DANHSACH">Từng người cụ thể</option><option value="TATCA">Tất cả tài khoản</option></select>'
                + '<small class="pqb-hint">Ví dụ: Nhập ĐRL → Theo loại "Giảng viên"; Thống kê ĐRL → Từng người cụ thể (vài chuyên viên).</small>', false)
                + '<div class="pqqt-kv" data-k="LOAI">' + o('', 'Loại tài khoản', '<select id="drop' + p + '_LoaiTK" class="select-opt"></select>', true) + '</div>'
                + '<div class="pqqt-kv" data-k="DONVI">' + o('', 'Đơn vị', '<select id="drop' + p + '_DonVi" class="select-opt"><option value="">-- Chọn đơn vị --</option></select>'
                    + '<label class="pq-check" style="margin-top:6px"><input type="checkbox" id="chk' + p + '_GomCon" checked /> Gồm đơn vị con</label>', true) + '</div>'
                + '<div class="pqqt-kv" data-k="VAITRO">' + o('', 'Vai trò', '<select id="drop' + p + '_VaiTroNN" class="select-opt"><option value="">-- Chọn vai trò --</option></select>', true) + '</div>'
                + '<div class="pqqt-kv" data-k="DANHSACH">' + o('', 'Người cụ thể', nguoi(p + 'X') + '<small class="pqb-hint">Mỗi lần lưu thêm 1 người; thêm tiếp bằng nút "Thêm phạm vi người nhận".</small>', true) + '</div>';
        };
        var modal = function (id, icon, title, body, btn) {
            return '<div class="modal fade pq-modal" id="' + id + '" role="dialog" aria-hidden="true"><div class="modal-dialog modal-860 modal-dialog-centered modal-dialog-scrollable"><div class="modal-content">'
                + '<div class="modal-header"><button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span></button><h3 class="box-title"><i class="fa ' + icon + '"></i> <span id="title' + id + '">' + title + '</span></h3></div>'
                + '<div class="modal-body aps-add-new"><div id="note' + id + '"></div><div class="row aps-form">' + body + '</div></div><div id="notify' + id + '"></div>'
                + '<div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle-o"></i> Đóng</button>'
                + '<a class="btn btn-primary" id="' + btn + '" href="javascript:void(0)"><i class="fa fa-check-circle"></i> Lưu</a></div></div></div></div>';
        };
        return modal('myModalPQQT_CN', 'fa-sitemap', 'Giao chức năng & dữ liệu cho admin con',
                o('', 'Admin con', nguoi('PQQTC'), true)
                + o('', 'Chức năng', '<select id="dropPQQTC_CN" class="select-opt" multiple="multiple"></select><small class="pqb-hint">Chức năng áp dụng phân quyền dữ liệu của phân hệ đang chọn; chọn được nhiều.</small>', true)
                + o('', 'Loại dữ liệu', '<select id="dropPQQTC_Loai" class="select-opt"><option value="">-- Chọn loại dữ liệu --</option></select>', true)
                + o('rowPQQTC_DT', 'Dữ liệu cụ thể', '<input type="text" id="txtPQQTC_DT" class="form-control" placeholder="Tick chọn một hoặc nhiều dòng bên dưới" />', true)
                + o('', 'Từ ngày', '<input type="text" id="txtPQQTC_TuNgay" class="form-control input-datepicker" placeholder="dd/mm/yyyy" />')
                + o('', 'Đến ngày', '<input type="text" id="txtPQQTC_DenNgay" class="form-control input-datepicker" placeholder="dd/mm/yyyy" /><small class="pqb-hint">Để trống = không giới hạn.</small>')
                + pvNN('PQQTC')
                + o('', 'Lý do', '<input type="text" id="txtPQQTC_LyDo" class="form-control" maxlength="1000" placeholder="Ví dụ: giao trưởng phòng CTSV phân quyền ĐRL" />', true),
                'btnPQQTC_Luu')
            + modal('myModalPQQT_VT', 'fa-id-badge', 'Giao vai trò được gán cho admin con',
                o('', 'Admin con', nguoi('PQQTV'), true)
                + o('', 'Vai trò', '<select id="dropPQQTV_VaiTro" class="select-opt" multiple="multiple"></select><small class="pqb-hint">Admin con được gán / thu hồi các vai trò này (menu) cho người trong phạm vi người nhận.</small>', true)
                + pvNN('PQQTV')
                + o('', 'Ghi chú', '<input type="text" id="txtPQQTV_GhiChu" class="form-control" maxlength="1000" />'),
                'btnPQQTV_Luu')
            + modal('myModalPQQT_PV', 'fa-users', 'Thêm phạm vi người nhận',
                o('', 'Admin con', '<select id="dropPQQTP_AC" class="select-opt"><option value="">-- Chọn admin con --</option></select>', true)
                + o('', 'Áp cho', '<select id="dropPQQTP_ApCho" class="select-opt"></select><small class="pqb-hint">"Chung" = mọi chức năng & vai trò đã giao cho người này.</small>', true)
                + pvNN('PQQTP')
                + o('', 'Ghi chú', '<input type="text" id="txtPQQTP_GhiChu" class="form-control" maxlength="1000" />'),
                'btnPQQTP_Luu');
    },
    ganSuKien: function () {
        var me = this;
        me.pkC = PQ.pickerNguoiDung({ txt: 'txtPQQTC_Tim', btn: 'btnPQQTC_Tim', drop: 'dropPQQTC_ND', hint: 'hintPQQTC_ND', notify: 'notifymyModalPQQT_CN' });
        me.pkV = PQ.pickerNguoiDung({ txt: 'txtPQQTV_Tim', btn: 'btnPQQTV_Tim', drop: 'dropPQQTV_ND', hint: 'hintPQQTV_ND', notify: 'notifymyModalPQQT_VT' });
        me.pkX = {};
        $.each(['PQQTC', 'PQQTV', 'PQQTP'], function (i, p) {
            me.pkX[p] = PQ.pickerNguoiDung({ txt: 'txt' + p + 'X_Tim', btn: 'btn' + p + 'X_Tim', drop: 'drop' + p + 'X_ND', hint: 'hint' + p + 'X_ND' });
            PQ.loadCombo(['drop' + p + '_LoaiTK'], PQQT.LOAI_TK, '-- Chọn loại tài khoản --');
            $('#drop' + p + '_Kieu').on('change', function () {
                var k = $(this).val();
                $(this).closest('.aps-form').find('.pqqt-kv').removeClass('on').filter('[data-k="' + k + '"]').addClass('on');
                if (k === 'DONVI') PQQT.napDonVi(function (ds) { if ($('#drop' + p + '_DonVi option').length <= 1) PQ.loadCombo(['drop' + p + '_DonVi'], ds, '-- Chọn đơn vị --'); });
            });
        });
        me.pickDT = PQ.pickerDoiTuong({ drop: 'dropPQQTC_Loai', txt: 'txtPQQTC_DT', multi: true });
        $('#dropPQQTC_Loai').on('change', function () { $('#rowPQQTC_DT').toggle(String($(this).val()).toUpperCase() !== 'TOANTRUONG'); });
        PQB.napVaiTro(function (ds) { me.dsVaiTroHT = ds; PQ.loadCombo(['dropPQQTV_VaiTro', 'dropPQQTC_VaiTroNN', 'dropPQQTV_VaiTroNN', 'dropPQQTP_VaiTroNN'], ds, '-- Chọn vai trò --'); });
        $('#btnPQQT_GiaoCN').click(function () { me.moCN(); });
        $('#btnPQQT_GiaoVT').click(function () { me.moVT(); });
        $('#btnPQQT_ThemPV').click(function () { me.moPV(); });
        $('#btnPQQTC_Luu').click(function () { me.luuCN(); });
        $('#btnPQQTV_Luu').click(function () { me.luuVT(); });
        $('#btnPQQTP_Luu').click(function () { me.luuPV(); });
        $('#tblPQQT_AC').on('click', '[data-thu]', function () { me.thuHoiCN($(this).attr('data-thu')); });
        $('#tblPQQT_AC').on('click', '[data-pv]', function () { me.moPV($(this).attr('data-pv'), 'CN:' + $(this).attr('data-cn')); });
        $('#tblPQQT_VT').on('click', '[data-xoa]', function () { me.xoaVT($(this).attr('data-xoa')); });
        $('#tblPQQT_VT').on('click', '[data-pv]', function () { me.moPV($(this).attr('data-pv'), 'VT:' + $(this).attr('data-vt')); });
        $('#tblPQQT_PV').on('click', '[data-xoa]', function () { me.xoaPV($(this).attr('data-xoa')); });
    },

    // ===== tải + vẽ =====
    taiAC: function () {
        var me = this, ph = me.host.strPH;
        if (!ph) { $('#tblPQQT_AC tbody').html(PQB.dongTrong(8, 'Chọn phân hệ ở trên để xem chức năng đã giao cho admin con.')); $('#lblPQQT_AC').text(''); return; }
        $('#tblPQQT_AC tbody').html(PQB.dangTai(8));
        PQQT.goi(PQQT.API.DS_ADMINCON, { 'strUngDung_Id': ph }, function (dt) {
            if (ph !== me.host.strPH) return;
            me.dsAC = dt;
            PQB.napTenDoiTuong($.map(dt, function (r) { return [[PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]]; }), function () { me.veAC(); });
        }, function (s) { $('#tblPQQT_AC tbody').html(PQB.dongTrong(8, PQ.esc(s))); });
    },
    veAC: function () {
        var h = '';
        $.each(this.dsAC, function (i, r) {
            var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY', so = +PQ.g(r, 'SO_PHAMVI_NGUOINHAN') || 0;
            h += '<tr' + (PQ.hetHan(PQ.g(r, 'DENNGAY')) ? ' style="opacity:.6"' : '') + '><td class="td-center">' + (i + 1) + '</td>'
                + '<td class="pqqt-left">' + PQQT.tenND(PQ.g(r, 'ADMINCON_MA'), PQ.g(r, 'ADMINCON_TEN')) + '</td>'
                + '<td class="pqqt-left">' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</td>'
                + '<td class="pqqt-left">' + (deny ? '⊘ ' : '') + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')) + '</td>'
                + '<td class="td-center" style="white-space:nowrap">' + PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY')) + '</td>'
                + '<td class="td-center">' + (so ? PQQT.pill(so + ' phạm vi', 'allow') : PQQT.pill('Chưa khai — chưa cấp được cho ai', 'warn')) + '</td>'
                + '<td class="td-center">' + PQB.soVN(PQ.g(r, 'SO_NGUOI_DA_GAN')) + ' người</td>'
                + '<td class="td-center"><div class="pqqt-act">'
                + '<a class="btn pqb-btn" href="javascript:void(0)" data-pv="' + PQ.esc(PQ.g(r, 'ADMINCON_ID')) + '" data-cn="' + PQ.esc(PQ.g(r, 'CHUCNANG_ID')) + '" title="Thêm phạm vi người nhận cho chức năng này"><i class="fa fa-users"></i> Người nhận</a>'
                + '<a class="btn pqb-btn pqb-btn-red" href="javascript:void(0)" data-thu="' + PQ.esc(PQ.g(r, 'DONG_ID')) + '"><i class="fa fa-trash"></i> Thu hồi</a>'
                + '</div></td></tr>';
        });
        $('#tblPQQT_AC tbody').html(h || PQB.dongTrong(8, 'Phân hệ này chưa giao chức năng nào cho admin con.'));
        $('#lblPQQT_AC').text(this.dsAC.length ? this.dsAC.length + ' dòng' : '');
    },
    taiVT: function () {
        var me = this;
        $('#tblPQQT_VT tbody').html(PQB.dangTai(7));
        PQQT.goi(PQQT.API.DS_VAITRO_GIAO, { 'strAdminCon_Id': '' }, function (dt) {
            me.dsVT = dt;
            var h = '';
            $.each(dt, function (i, r) {
                var so = +PQ.g(r, 'SO_PHAMVI_NGUOINHAN') || 0;
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqqt-left">' + PQQT.tenND(PQ.g(r, 'ADMINCON_MA'), PQ.g(r, 'ADMINCON_TEN')) + '</td>'
                    + '<td class="pqqt-left">' + PQ.esc(PQ.g(r, 'TENVAITRO')) + ' <span class="pq-sub">(' + PQ.esc(PQ.g(r, 'MAVAITRO')) + ')</span></td>'
                    + '<td class="td-center">' + (so ? PQQT.pill(so + ' phạm vi', 'allow') : PQQT.pill('Chưa khai', 'warn')) + '</td>'
                    + '<td class="td-center">' + PQB.soVN(PQ.g(r, 'SO_NGUOI_CO_VAITRO')) + '</td>'
                    + '<td class="td-center">' + PQ.esc(PQ.dmy(PQ.g(r, 'NGAYTAO'))) + '</td>'
                    + '<td class="td-center"><div class="pqqt-act">'
                    + '<a class="btn pqb-btn" href="javascript:void(0)" data-pv="' + PQ.esc(PQ.g(r, 'ADMINCON_ID')) + '" data-vt="' + PQ.esc(PQ.g(r, 'VAITRO_ID')) + '"><i class="fa fa-users"></i> Người nhận</a>'
                    + '<a class="btn pqb-btn pqb-btn-red" href="javascript:void(0)" data-xoa="' + PQ.esc(PQ.g(r, 'ID')) + '"><i class="fa fa-trash"></i> Bỏ giao</a></div></td></tr>';
            });
            $('#tblPQQT_VT tbody').html(h || PQB.dongTrong(7, 'Chưa giao vai trò nào cho admin con.'));
            $('#lblPQQT_VT').text(dt.length ? dt.length + ' dòng' : '');
        }, function (s) { $('#tblPQQT_VT tbody').html(PQB.dongTrong(7, PQ.esc(s))); });
    },
    taiPV: function () {
        var me = this;
        $('#tblPQQT_PV tbody').html(PQB.dangTai(7));
        PQQT.goi(PQQT.API.DS_PHAMVI_NN, { 'strAdminCon_Id': '', 'strChucNang_Id': '' }, function (dt) {
            me.dsPV = dt;
            var h = '';
            $.each(dt, function (i, r) {
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqqt-left">' + PQQT.tenND(PQ.g(r, 'ADMINCON_MA'), PQ.g(r, 'ADMINCON_TEN')) + '</td>'
                    + '<td class="pqqt-left">' + PQQT.apChoHtml(r) + '</td><td class="pqqt-left">' + PQQT.phamViNNHtml(r) + '</td>'
                    + '<td class="pqqt-left">' + PQ.esc(PQ.g(r, 'GHICHU')) + '</td><td class="td-center">' + PQ.esc(PQ.dmy(PQ.g(r, 'NGAYTAO'))) + '</td>'
                    + '<td class="td-center"><a class="btn btnDelete" href="javascript:void(0)" data-xoa="' + PQ.esc(PQ.g(r, 'ID')) + '" title="Xóa phạm vi"><i class="fa fa-trash"></i></a></td></tr>';
            });
            $('#tblPQQT_PV tbody').html(h || PQB.dongTrong(7, 'Chưa khai phạm vi người nhận nào.'));
            $('#lblPQQT_PV').text(dt.length ? dt.length + ' dòng' : '');
        }, function (s) { $('#tblPQQT_PV tbody').html(PQB.dongTrong(7, PQ.esc(s))); });
    },
    taiLai: function () { this.taiAC(); this.taiVT(); this.taiPV(); },

    // ===== phạm vi người nhận trong form (prefix p) → {kieu, giatri, gomcon} | null (chưa khai) | chuỗi lỗi
    layPV: function (p) {
        var k = $('#drop' + p + '_Kieu').val() || '';
        if (!k) return null;
        if (k === 'TATCA') return { kieu: k, giatri: '', gomcon: 0 };
        if (k === 'LOAI') { var l = $('#drop' + p + '_LoaiTK').val(); return l ? { kieu: k, giatri: l, gomcon: 0 } : 'Hãy chọn loại tài khoản.'; }
        if (k === 'DONVI') { var d = $('#drop' + p + '_DonVi').val(); return d ? { kieu: k, giatri: d, gomcon: $('#chk' + p + '_GomCon').is(':checked') ? 1 : 0 } : 'Hãy chọn đơn vị.'; }
        if (k === 'VAITRO') { var v = $('#drop' + p + '_VaiTroNN').val(); return v ? { kieu: k, giatri: v, gomcon: 0 } : 'Hãy chọn vai trò.'; }
        if (k === 'DANHSACH') { var n = this.pkX[p].layId(); return n ? { kieu: k, giatri: n, gomcon: 0 } : 'Hãy tìm và chọn người cụ thể.'; }
        return 'Kiểu người nhận không hợp lệ.';
    },
    resetPV: function (p) {
        $('#drop' + p + '_Kieu').val('').trigger('change');
        $('#drop' + p + '_LoaiTK, #drop' + p + '_DonVi, #drop' + p + '_VaiTroNN').val('').trigger('change');
        this.pkX[p].reset();
    },
    // Lưu tuần tự nhiều phạm vi: ds = [{ac, cn, vt}] × pv
    themPV: function (ds, pv, ghiChu, fnXong, fnLoi) {
        var i = 0;
        var tiep = function () {
            if (i >= ds.length) { fnXong(); return; }
            var x = ds[i++];
            PQQT.goi(PQQT.API.THEM_PHAMVI, { 'strAdminCon_Id': x.ac, 'strChucNang_Id': x.cn || '', 'strVaiTro_Id': x.vt || '', 'strKieu': pv.kieu, 'strGiaTri': pv.giatri, 'dGomCon': pv.gomcon, 'strGhiChu': ghiChu || '' }, tiep, fnLoi);
        };
        tiep();
    },
    bao: function (id, s) { edu.system.alertOnModal({ type: 'w', content: s, prePos: '#notify' + id }); },

    // ===== 1. giao chức năng + dữ liệu (hành động PQ) =====
    moCN: function () {
        var me = this, host = me.host;
        if (!host.strPH) { PQB.baoLoi('Hãy chọn phân hệ trước.'); return; }
        PQB.goi(PQB.API.CN_APDUNG, { 'strUngDung_Id': host.strPH }, function (dt) {
            var ds = $.map($.grep(dt, function (r) { return String(PQ.g(r, 'MACHUCNANG')).toUpperCase() !== 'CN_QT_PQ'; }),
                function (r) { return { ID: PQ.g(r, 'CHUCNANG_ID'), TEN: PQ.g(r, 'TENCHUCNANG') }; });
            if (!ds.length) { PQB.baoLoi('Phân hệ chưa có chức năng nào áp dụng phân quyền dữ liệu.'); return; }
            PQ.loadCombo(['dropPQQTC_CN'], ds, '');
            $('#dropPQQTC_CN option[value=""]').remove();
            var dsL = (host.dsLoai || []).slice(0);
            dsL.unshift({ MA: 'TOANTRUONG', TEN: 'Toàn trường (không giới hạn dữ liệu)' });
            $('#dropPQQTC_Loai').empty();
            edu.system.loadToCombo_data({ data: dsL, renderInfor: { id: 'MA', parentId: '', name: 'TEN', code: 'MA', mRender: function (j, r) { return PQ.esc(r.TEN); } }, renderPlace: ['dropPQQTC_Loai'], title: '-- Chọn loại dữ liệu --' });
            $('#dropPQQTC_Loai option[value=""]').slice(1).remove();
            me.pkC.reset(); me.resetPV('PQQTC');
            if (me.pickDT && me.pickDT.dong) me.pickDT.dong();
            $('#txtPQQTC_DT, #txtPQQTC_TuNgay, #txtPQQTC_DenNgay, #txtPQQTC_LyDo').val('');
            $('#rowPQQTC_DT').show();
            $('#titlemyModalPQQT_CN').text('Giao chức năng & dữ liệu cho admin con — ' + $.trim($('#dropNQT_PhanHe option:selected').text()));
            $('#notemyModalPQQT_CN').html('<div class="pq-note"><i class="fa fa-info-circle"></i><span>Admin con nhận quyền <b>Phân quyền (admin con)</b> trên các chức năng + dữ liệu dưới đây — tức được cấp quyền Xem/Thêm/Sửa/Xóa cho người khác, <b>không</b> tự thấy dữ liệu. Muốn admin con cũng xem được dữ liệu thì cấp thêm quyền Xem ở màn Phân quyền cho người dùng.</span></div>');
            $('#myModalPQQT_CN').modal('show');
        });
    },
    luuCN: function () {
        var me = this, id = 'myModalPQQT_CN', nd = me.pkC.layId(), cn = $('#dropPQQTC_CN').val() || [];
        var loai = $('#dropPQQTC_Loai').val() || '', dsDT = me.pickDT && me.pickDT.layDs ? me.pickDT.layDs() : [];
        var tu = $.trim($('#txtPQQTC_TuNgay').val()), den = $.trim($('#txtPQQTC_DenNgay').val()), lyDo = $.trim($('#txtPQQTC_LyDo').val());
        if (!nd) { me.bao(id, 'Hãy tìm và chọn admin con.'); return; }
        if (String(nd) === String(edu.system.userId)) { me.bao(id, 'Không tự giao cho chính mình.'); return; }
        if (!cn.length) { me.bao(id, 'Hãy chọn ít nhất một chức năng.'); return; }
        if (!loai) { me.bao(id, 'Hãy chọn loại dữ liệu.'); return; }
        if (String(loai).toUpperCase() === 'TOANTRUONG') { loai = 'TOANTRUONG'; dsDT = ['TOANTRUONG']; }
        dsDT = $.grep(dsDT, function (x) { return x !== ''; });
        if (!dsDT.length) { me.bao(id, 'Hãy chọn dữ liệu cụ thể.'); return; }
        if ((tu && !edu.util.dateValid(tu)) || (den && !edu.util.dateValid(den))) { me.bao(id, 'Ngày phải có dạng dd/mm/yyyy.'); return; }
        var pv = me.layPV('PQQTC');
        if (typeof pv === 'string') { me.bao(id, pv); return; }
        if (!lyDo) { me.bao(id, 'Vui lòng nhập lý do.'); return; }
        var dong = [];
        $.each(cn, function (i, c) { $.each(dsDT, function (j, x) { dong.push(['GAN', 'NGUOIDUNG', nd, c, loai, x, 'ALLOW', PQB.iso(tu), PQB.iso(den), 'PQ', '', ''].join('|')); }); });
        $('#btnPQQTC_Luu').addClass('disabled');
        PQQT.luu(dong, lyDo, function () {
            var xong = function () {
                $('#btnPQQTC_Luu').removeClass('disabled');
                $('#' + id).modal('hide');
                PQB.baoOk('Đã giao ' + dong.length + ' dòng quyền "Phân quyền (admin con)"' + (pv ? ' và phạm vi người nhận' : '') + '.'
                    + (pv ? '' : ' Admin con chưa cấp được cho ai cho đến khi bạn khai phạm vi người nhận.'));
                me.taiLai();
            };
            if (!pv) { xong(); return; }
            me.themPV($.map(cn, function (c) { return { ac: nd, cn: c }; }), pv, lyDo, xong, function (s) { $('#btnPQQTC_Luu').removeClass('disabled'); me.taiLai(); me.bao(id, 'Đã giao chức năng nhưng lỗi khi lưu phạm vi người nhận: ' + s); });
        }, function (s) { $('#btnPQQTC_Luu').removeClass('disabled'); me.bao(id, s); });
    },
    thuHoiCN: function (dongId) {
        var me = this, r = $.grep(me.dsAC, function (x) { return PQ.g(x, 'DONG_ID') === dongId; })[0];
        if (!r) return;
        edu.system.confirm('Thu hồi quyền admin con của <b>' + PQ.esc(PQ.g(r, 'ADMINCON_TEN')) + '</b> trên <b>' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</b>?'
            + '<div class="pq-sub" style="margin-top:6px">Quyền người này đã cấp cho người khác vẫn giữ nguyên.</div>'
            + '<div style="margin-top:10px"><input type="text" id="txtPQQT_LyDoThu" class="form-control" maxlength="1000" placeholder="Lý do (bắt buộc)" /></div>', 'q');
        $('#btnYes').off('click.pqb').on('click.pqb', function () {
            var lyDo = $.trim($('#txtPQQT_LyDoThu').val());
            if (!lyDo) { setTimeout(function () { $('#btnYes').show(); $('#txtPQQT_LyDoThu').focus(); }, 0); return; }
            PQQT.luu(['THUHOI|NGUOIDUNG|' + dongId], lyDo, function () { $('#myModalAlert').modal('hide'); PQB.baoOk('Đã thu hồi.'); me.taiLai(); });
        });
    },

    // ===== 2. giao vai trò được gán =====
    moVT: function () {
        this.pkV.reset(); this.resetPV('PQQTV');
        $('#dropPQQTV_VaiTro').val(null).trigger('change'); $('#dropPQQTV_VaiTro option[value=""]').remove();
        $('#txtPQQTV_GhiChu').val('');
        $('#notemyModalPQQT_VT').html('<div class="pq-note"><i class="fa fa-info-circle"></i><span>Chỉ giao được vai trò mà bạn là admin root toàn trường ở mọi phân hệ có chức năng thuộc vai trò đó.</span></div>');
        $('#myModalPQQT_VT').modal('show');
    },
    luuVT: function () {
        var me = this, id = 'myModalPQQT_VT', nd = me.pkV.layId(), vt = $('#dropPQQTV_VaiTro').val() || [], gc = $.trim($('#txtPQQTV_GhiChu').val());
        if (!nd) { me.bao(id, 'Hãy tìm và chọn admin con.'); return; }
        if (!vt.length) { me.bao(id, 'Hãy chọn ít nhất một vai trò.'); return; }
        var pv = me.layPV('PQQTV');
        if (typeof pv === 'string') { me.bao(id, pv); return; }
        var i = 0;
        $('#btnPQQTV_Luu').addClass('disabled');
        var loi = function (s) { $('#btnPQQTV_Luu').removeClass('disabled'); me.taiLai(); me.bao(id, s); };
        var tiep = function () {
            if (i >= vt.length) {
                var xong = function () { $('#btnPQQTV_Luu').removeClass('disabled'); $('#' + id).modal('hide'); PQB.baoOk('Đã giao ' + vt.length + ' vai trò cho admin con.'); me.taiLai(); };
                if (!pv) { xong(); return; }
                me.themPV($.map(vt, function (v) { return { ac: nd, vt: v }; }), pv, gc, xong, loi);
                return;
            }
            PQQT.goi(PQQT.API.THEM_VT_GIAO, { 'strAdminCon_Id': nd, 'strVaiTro_Id': vt[i++], 'strGhiChu': gc }, tiep, loi);
        };
        tiep();
    },
    xoaVT: function (strId) {
        var me = this;
        PQB.hoi('Bỏ giao vai trò này cho admin con? Người admin con đã gán vai trò vẫn giữ vai trò.', function () {
            PQQT.goi(PQQT.API.XOA_VT_GIAO, { 'strId': strId }, function () { $('#myModalAlert').modal('hide'); me.taiLai(); });
        });
    },

    // ===== 3. phạm vi người nhận riêng (apCho = 'CN:<id>' | 'VT:<id>' | '') =====
    moPV: function (strAC, apCho) {
        var me = this, ac = {}, ds = [];
        $.each(me.dsAC.concat(me.dsVT), function (i, r) {
            var id = PQ.g(r, 'ADMINCON_ID');
            if (id && !ac[id]) { ac[id] = 1; ds.push({ ID: id, TEN: PQ.g(r, 'ADMINCON_TEN') + ' (' + PQ.g(r, 'ADMINCON_MA') + ')' }); }
        });
        if (!ds.length) { PQB.baoLoi('Chưa có admin con nào — hãy giao chức năng hoặc vai trò trước.'); return; }
        PQ.loadCombo(['dropPQQTP_AC'], ds, '-- Chọn admin con --');
        var napApCho = function () {
            var a = $('#dropPQQTP_AC').val(), op = [{ ID: '', TEN: 'Chung (mọi chức năng & vai trò đã giao)' }], co = {};
            $.each(me.dsAC, function (i, r) { if (PQ.g(r, 'ADMINCON_ID') === a && !co['CN:' + PQ.g(r, 'CHUCNANG_ID')]) { co['CN:' + PQ.g(r, 'CHUCNANG_ID')] = 1; op.push({ ID: 'CN:' + PQ.g(r, 'CHUCNANG_ID'), TEN: 'Chức năng: ' + PQ.g(r, 'TENCHUCNANG') }); } });
            $.each(me.dsVT, function (i, r) { if (PQ.g(r, 'ADMINCON_ID') === a) op.push({ ID: 'VT:' + PQ.g(r, 'VAITRO_ID'), TEN: 'Vai trò: ' + PQ.g(r, 'TENVAITRO') }); });
            var $d = $('#dropPQQTP_ApCho').empty();
            $.each(op, function (i, o) { $d.append($('<option>').val(o.ID).text(o.TEN)); });
        };
        $('#dropPQQTP_AC').off('change.pqqt').on('change.pqqt', napApCho);
        $('#dropPQQTP_AC').val(strAC || '').trigger('change');
        napApCho();
        if (apCho) $('#dropPQQTP_ApCho').val(apCho).trigger('change');
        me.resetPV('PQQTP');
        $('#txtPQQTP_GhiChu').val('');
        $('#myModalPQQT_PV').modal('show');
    },
    luuPV: function () {
        var me = this, id = 'myModalPQQT_PV', ac = $('#dropPQQTP_AC').val(), ap = $('#dropPQQTP_ApCho').val() || '';
        if (!ac) { me.bao(id, 'Hãy chọn admin con.'); return; }
        var pv = me.layPV('PQQTP');
        if (pv === null) { me.bao(id, 'Hãy chọn người nhận hợp lệ.'); return; }
        if (typeof pv === 'string') { me.bao(id, pv); return; }
        var x = { ac: ac, cn: ap.indexOf('CN:') === 0 ? ap.substring(3) : '', vt: ap.indexOf('VT:') === 0 ? ap.substring(3) : '' };
        me.themPV([x], pv, $.trim($('#txtPQQTP_GhiChu').val()), function () { $('#' + id).modal('hide'); PQB.baoOk('Đã thêm phạm vi người nhận.'); me.taiLai(); }, function (s) { me.bao(id, s); });
    },
    xoaPV: function (strId) {
        var me = this;
        PQB.hoi('Xóa phạm vi người nhận này? Quyền admin con đã cấp trước đó vẫn giữ nguyên.', function () {
            PQQT.goi(PQQT.API.XOA_PHAMVI, { 'strId': strId }, function () { $('#myModalAlert').modal('hide'); me.taiLai(); });
        });
    }
};

/* =================================================================================================
   2) Trang "Phân quyền cho người dùng" — chế độ admin con
   ================================================================================================= */
PQQT.locAdminCon = function (page) {
    PQQT.css();
    PQQT.trangThai(function (t) {
        if (!t.laAdminCon) return;
        page.pqqt = { cn: null };
        $('.aps-phanquyen .box-body').first().prepend('<div class="pqqt-banner"><i class="fa fa-sitemap"></i><span>Bạn đang phân quyền với tư cách <b>admin con</b>: chỉ hiện chức năng admin root đã giao; người nhận và dữ liệu phải nằm trong phạm vi được giao — người ngoài phạm vi sẽ được báo trước khi lưu.</span></div>');
        PQQT.goi(PQQT.API.CN_QUANTRI, {}, function (dt) {
            var m = {};
            $.each(dt, function (i, r) { m[PQ.g(r, 'CHUCNANG_ID')] = 1; });
            page.pqqt.cn = m;
            if ($('#dropPQN_PhanHe').val()) page.napCN($('#dropPQN_PhanHe').val());
        });
        // Lọc danh sách chức năng của phân hệ theo chức năng được giao
        var napCN = page.napCN;
        page.napCN = function (ph) {
            var me = this;
            napCN.call(me, ph);
            if (!ph) return;
            var cho = setInterval(function () {
                if (!me.dsCN.length && $('#zonePQN_CN .fa-spinner').length) return;
                clearInterval(cho);
                if (!me.pqqt.cn) return;
                $('#zonePQN_CN input[data-cn]').each(function () { if (!me.pqqt.cn[$(this).attr('data-cn')]) $(this).closest('.pqn-cn').remove(); });
                var n = $('#zonePQN_CN input[data-cn]').length;
                if (!n) $('#zonePQN_CN').html('<span class="pq-sub">Bạn chưa được giao chức năng nào trong phân hệ này.</span>');
                else if ($('#zonePQN_CN .pqn-dem').length) $('#zonePQN_CN .pqn-dem').text(n + ' được giao'); else $('#zonePQN_CN .pqn-cn-all .pqn-cn-t').text('Chọn tất cả (' + n + ' chức năng được giao)');
            }, 150);
        };
        // Kiểm tra người nhận theo từng chức năng đã chọn trước khi lưu
        var luu = page.luu;
        page.luu = function () {
            var me = this, cn = [], k;
            for (k in me.cnChon) cn.push(k);
            if (!me.nguoi.length || !cn.length) { luu.call(me); return; }
            var ids = $.map(me.nguoi, function (n) { return n.ID; }).join(','), conLai = cn.length, ngoai = {}, loi = '';
            $.each(cn, function (i, c) {
                PQQT.goi(PQQT.API.LOC_NN, { 'strChucNang_Id': c, 'strVaiTro_Id': '', 'strDsNguoiNhan': ids }, function (dt) {
                    $.each(dt, function (j, r) { if (+PQ.g(r, 'TRONG_PHAMVI') !== 1) (ngoai[PQ.g(r, 'ID')] = ngoai[PQ.g(r, 'ID')] || []).push(me.cnChon[c]); });
                    xong();
                }, function (s) { loi = s; xong(); });
            });
            function xong() {
                if (--conLai > 0) return;
                if (loi) { PQB.baoLoi(loi); return; }
                var ds = [];
                $.each(me.nguoi, function (i, n) { if (ngoai[n.ID]) ds.push('<li><b>' + PQ.esc(n.NHAN) + '</b> — ' + PQ.esc(ngoai[n.ID].join(', ')) + '</li>'); });
                if (!ds.length) { luu.call(me); return; }
                edu.system.afterComfirm({ title: '', code: 'w', content: 'Các người sau nằm ngoài phạm vi người nhận admin root giao cho bạn (theo chức năng):<ul style="text-align:left;margin:8px 0 0">' + ds.join('') + '</ul>Hãy bỏ họ khỏi danh sách rồi lưu lại.' });
            }
        };
    });
};

/* =================================================================================================
   3) Trang "Gán vai trò theo mẫu" — admin con gán vai trò (menu) cho người trong phạm vi
   ================================================================================================= */
PQQT.VaiTro = function () { };
PQQT.VaiTro.prototype = {
    vt: '', dsVT: [],
    init: function () {
        var me = this;
        PQQT.css();
        PQQT.trangThai(function (t) {
            if (!t.soVT) return;
            me.taoHtml();
            me.pk = PQ.pickerNguoiDung({ txt: 'txtPQQTG_Tim', btn: 'btnPQQTG_Tim', drop: 'dropPQQTG_ND', hint: 'hintPQQTG_ND' });
            me.pk.reset();
            $('#dropPQQTG_VaiTro').on('change', function () { me.vt = $(this).val() || ''; me.tai(); });
            $('#btnPQQTG_Gan').click(function () { me.gan(); });
            $('#tblPQQTG tbody').on('click', '[data-thu]', function () { me.thuHoi($(this).attr('data-thu'), $(this).attr('data-ten')); });
            $('#btnPQQTG_NK').click(function () { me.nhatKy(); });
            PQQT.goi(PQQT.API.DS_VAITRO_GIAO, { 'strAdminCon_Id': edu.system.userId }, function (dt) {
                me.dsVT = dt;
                PQ.loadCombo(['dropPQQTG_VaiTro'], $.map(dt, function (r) { return { ID: PQ.g(r, 'VAITRO_ID'), TEN: PQ.g(r, 'TENVAITRO') }; }), '-- Chọn vai trò được giao --');
                if (dt.length === 1) $('#dropPQQTG_VaiTro').val(PQ.g(dt[0], 'VAITRO_ID')).trigger('change');
            });
        });
    },
    taoHtml: function () {
        var h = '<div class="pqqt-zone" id="zonePQQTG" style="margin:0 0 22px">'
            + '<div class="pqqt-head"><h4><i class="fa fa-id-badge"></i> Gán vai trò (admin con)</h4><div class="pqqt-btns"><a class="btn btn-default" id="btnPQQTG_NK" href="javascript:void(0)"><i class="fa fa-history"></i> Nhật ký gán vai trò</a></div></div>'
            + '<div class="pqqt-banner"><i class="fa fa-info-circle"></i><span>Admin root đã giao cho bạn các vai trò dưới đây. Gán vai trò = người nhận thấy các menu (chức năng) của vai trò; chỉ gán được cho người trong <b>phạm vi người nhận</b> được giao. Muốn người nhận thấy dữ liệu thì cấp thêm ở màn <b>Phân quyền cho người dùng</b>.</span></div>'
            + '<div class="pq-filter"><div class="pq-f pq-f-wide"><label for="dropPQQTG_VaiTro">Vai trò được giao</label><select id="dropPQQTG_VaiTro" class="select-opt"><option value="">-- Chọn vai trò được giao --</option></select></div>'
            + '<div class="pq-f pq-f-wide" style="max-width:none"><label>Thêm người vào vai trò</label><div class="pq-picker" style="margin:0"><input type="text" id="txtPQQTG_Tim" class="form-control" placeholder="Gõ tên / tài khoản rồi bấm Tìm" />'
            + '<a class="btn btn-default" id="btnPQQTG_Tim" href="javascript:void(0)"><i class="fa fa-search"></i> Tìm</a></div>'
            + '<div class="pq-picker" style="margin:6px 0 0"><select id="dropPQQTG_ND" class="select-opt"><option value="">-- Chọn người dùng --</option></select>'
            + '<a class="btn btn-primary" id="btnPQQTG_Gan" href="javascript:void(0)"><i class="fa fa-plus"></i> Gán vai trò</a></div><small class="pqb-hint" id="hintPQQTG_ND"></small></div></div>'
            + '<div class="pq-tablebar"><div class="pq-tablebar-l"><span class="pq-tablebar-title"><i class="fa fa-users"></i> Người đang giữ vai trò (trong phạm vi của bạn)</span><span class="pq-count" id="lblPQQTG"></span></div></div>'
            + '<div class="scroll-table-x"><table id="tblPQQTG" class="table table-hover table-bordered pq-table"><thead><tr><th class="td-center td-fixed">Stt</th><th class="td-center">Người dùng</th><th class="td-center">Ghi chú</th><th class="td-center">Ngày gán</th><th class="td-center">Xử lý</th></tr></thead><tbody></tbody></table></div>'
            + '</div>';
        $('.aps-phanquyen .box-body').first().prepend(h);
        $('body').append('<div class="modal fade pq-modal" id="myModalPQQTG_NK" role="dialog" aria-hidden="true"><div class="modal-dialog modal-860 modal-dialog-centered modal-dialog-scrollable"><div class="modal-content">'
            + '<div class="modal-header"><button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span></button><h3 class="box-title"><i class="fa fa-history"></i> Nhật ký gán vai trò</h3></div>'
            + '<div class="modal-body"><div class="scroll-table-x"><table id="tblPQQTG_NK" class="table table-hover table-bordered pq-table"><thead><tr><th class="td-center">Stt</th><th class="td-center">Thời điểm</th><th class="td-center">Nội dung</th><th class="td-center">Ghi chú</th></tr></thead><tbody></tbody></table></div></div>'
            + '<div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle-o"></i> Đóng</button></div></div></div></div>');
        if ($.fn.select2) $('#dropPQQTG_VaiTro, #dropPQQTG_ND').select2({ width: '100%' });
    },
    tai: function () {
        var me = this, vt = me.vt;
        if (!vt) { $('#tblPQQTG tbody').html(PQB.dongTrong(5, 'Chọn vai trò được giao.')); $('#lblPQQTG').text(''); return; }
        $('#tblPQQTG tbody').html(PQB.dangTai(5));
        PQQT.goi(PQQT.API.NGUOI_VT, { 'strVaiTro_Id': vt }, function (dt) {
            if (vt !== me.vt) return;
            var h = '';
            $.each(dt, function (i, r) {
                var ten = PQ.g(r, 'TEN') + ' (' + PQ.g(r, 'MA') + ')';
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqqt-left">' + PQQT.tenND(PQ.g(r, 'MA'), PQ.g(r, 'TEN')) + '</td>'
                    + '<td class="pqqt-left">' + PQ.esc(PQ.g(r, 'NOTE')) + '</td><td class="td-center">' + PQ.esc(PQ.g(r, 'CREATED_DATE')) + '</td>'
                    + '<td class="td-center"><a class="btn pqb-btn pqb-btn-red" href="javascript:void(0)" data-thu="' + PQ.esc(PQ.g(r, 'PERSON_ID')) + '" data-ten="' + PQ.esc(ten) + '"><i class="fa fa-trash"></i> Thu hồi</a></td></tr>';
            });
            $('#tblPQQTG tbody').html(h || PQB.dongTrong(5, 'Chưa có ai (trong phạm vi của bạn) giữ vai trò này.'));
            $('#lblPQQTG').text(dt.length ? dt.length + ' người' : '');
        }, function (s) { $('#tblPQQTG tbody').html(PQB.dongTrong(5, PQ.esc(s))); });
    },
    gan: function () {
        var me = this, nd = me.pk.layId();
        if (!me.vt) { PQB.baoLoi('Hãy chọn vai trò được giao.'); return; }
        if (!nd) { PQB.baoLoi('Hãy tìm và chọn người nhận.'); return; }
        var ten = $('#dropPQQTG_ND option:selected').text(), tvt = $('#dropPQQTG_VaiTro option:selected').text();
        PQB.hoi('Gán vai trò <b>' + PQ.esc(tvt) + '</b> cho <b>' + PQ.esc(ten) + '</b>?', function () {
            PQQT.goi(PQQT.API.GAN_VT, { 'strNguoiNhan_Id': nd, 'strVaiTro_Id': me.vt, 'strGhiChu': '' }, function () {
                $('#myModalAlert').modal('hide'); PQB.baoOk('Đã gán vai trò. Người nhận đăng nhập lại để thấy menu mới.'); me.pk.reset(); me.tai();
            });
        });
    },
    thuHoi: function (nd, ten) {
        var me = this, tvt = $('#dropPQQTG_VaiTro option:selected').text();
        PQB.hoi('Thu hồi vai trò <b>' + PQ.esc(tvt) + '</b> của <b>' + PQ.esc(ten) + '</b>?', function () {
            PQQT.goi(PQQT.API.THUHOI_VT, { 'strNguoiNhan_Id': nd, 'strVaiTro_Id': me.vt, 'strGhiChu': '' }, function () {
                $('#myModalAlert').modal('hide'); PQB.baoOk('Đã thu hồi vai trò.'); me.tai();
            });
        });
    },
    nhatKy: function () {
        $('#tblPQQTG_NK tbody').html(PQB.dangTai(4));
        $('#myModalPQQTG_NK').modal('show');
        var TT = { GAN: ['Gán vai trò', '#166534'], THUHOI: ['Thu hồi vai trò', '#b91c1c'], GIAO_ADMINCON: ['Root giao vai trò', '#1e3a8a'], BO_ADMINCON: ['Root bỏ giao', '#92400e'] };
        PQQT.goi(PQQT.API.NHATKY_VT, { 'strAdminCon_Id': edu.system.userId }, function (dt) {
            var h = '';
            $.each(dt.slice(0, 300), function (i, r) {
                var t = TT[PQ.g(r, 'THAOTAC')] || [PQ.g(r, 'THAOTAC'), '#334155'];
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="td-center">' + PQ.esc(PQ.dmyHms(PQ.g(r, 'THOIDIEM'))) + '</td>'
                    + '<td class="pqqt-left"><b style="color:' + t[1] + '">' + t[0] + '</b> “' + PQ.esc(PQ.g(r, 'TENVAITRO')) + '” — ' + PQQT.tenND(PQ.g(r, 'NGUOINHAN_MA'), PQ.g(r, 'NGUOINHAN_TEN'))
                    + ' <span class="pq-sub">bởi ' + PQ.esc(PQ.g(r, 'NGUOITHUCHIEN_TEN')) + '</span></td><td class="pqqt-left">' + PQ.esc(PQ.g(r, 'GHICHU')) + '</td></tr>';
            });
            $('#tblPQQTG_NK tbody').html(h || PQB.dongTrong(4, 'Chưa có thao tác nào.'));
        }, function (s) { $('#tblPQQTG_NK tbody').html(PQB.dongTrong(4, PQ.esc(s))); });
    }
};
