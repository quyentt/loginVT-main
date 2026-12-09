/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Can bo giam sat ghi bien ban phong thi + vi pham CBCT (PKG_THI_GIAMSAT)
----------------------------------------------*/
function GSPhongThi() { };
GSPhongThi.prototype = {
    dtPhong: [],
    dtTinhTrang: [],
    dtLoaiViPham: [],
    dtCBCT: [],
    dtSVPhong: [],
    dtLoaiViPhamSV: [],
    strPhong_Id: '',
    strBienBan_Id: '',
    strLoc: '',

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        if (edu.system.pickerdate) edu.system.pickerdate();
        $("#txtGS_NgayThi").val(GSThi.homNay());
        GSThi.loadDotThi("dropGS_DotThi", function () { me.loadCaThi(); me.getList_Phong(); });
        edu.system.loadToCombo_DanhMucDuLieu("THI.GIAMSAT.TINHTRANGPHONG", "", "", function (dt) {
            me.dtTinhTrang = dt || [];
            me.genTinhTrang();
        });
        edu.system.loadToCombo_DanhMucDuLieu("THI.GIAMSAT.VIPHAMCBCT", "", "", function (dt) { me.dtLoaiViPham = GSThi.xepThuTu(dt); });
        edu.system.loadToCombo_DanhMucDuLieu("THI.GIAMSAT.VIPHAMSV", "", "", function (dt) { me.dtLoaiViPhamSV = GSThi.xepThuTu(dt); });

        $("#dropGS_DotThi").change(function () { me.loadCaThi(); });
        $("#txtGS_NgayThi").change(function () { me.danhDauNgayNhanh(); me.loadCaThi(); });
        $("#btnGS_TimKiem, #btnGS_LamMoi").click(function () { me.getList_Phong(); });
        $("#txtGS_TuKhoa").keypress(function (e) {
            if (e.which === 13) { e.preventDefault(); me.getList_Phong(); }
        });
        $("#zoneGS_NgayNhanh").delegate("button", "click", function () {
            $("#txtGS_NgayThi").val(GSThi.ngayLech(parseInt(this.getAttribute("data-lech"), 10)));
            me.danhDauNgayNhanh();
            me.loadCaThi();
            me.getList_Phong();
        });
        $("#zoneGS_Tab").delegate("button", "click", function () {
            $("#zoneGS_Tab button").removeClass("on");
            $(this).addClass("on");
            me.strLoc = this.getAttribute("data-loc");
            me.genList_Phong(me.dtPhong);
        });
        $("#zoneGS_DSPhong").delegate(".gs-the", "click", function () { me.moPhong(this.getAttribute("data-id")); });
        $("#zoneGS_DSPhong").delegate(".gs-the", "keypress", function (e) {
            if (e.which === 13 || e.which === 32) { e.preventDefault(); me.moPhong(this.getAttribute("data-id")); }
        });
        $("#zoneGSPhong_TinhTrang").delegate("input", "change", function () { me.bNguoiDungChon = true; me.danhDauTinhTrang(); me.bNguoiDungChon = false; });
        $("#btnGSPhong_ThemVP").click(function () { me.themDongViPham(); });
        $("#zoneGSPhong_ViPham").delegate(".btnXoaDongVP", "click", function () { $(this).closest(".gs-vp-dong").remove(); });
        $("#btnGSPhong_ThemSV").click(function () { me.themDongSV(); });
        $("#zoneGSPhong_ViPhamSV").delegate(".btnXoaDongSV", "click", function () {
            var $d = $(this).closest(".gs-vpsv-dong");
            var $s = $d.find(".gs-vpsv-sv");
            if ($s.hasClass("select2-hidden-accessible")) $s.select2("destroy");
            $d.remove();
        });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaVPSV", "click", function () { me.delete_ViPhamSV(this.getAttribute("data-id")); });
        $("#btnGSPhong_Luu").click(function () { me.save_BienBan(); });
        $("#btnGSPhong_Huy").click(function () { me.rewrite(); });
        $("#zoneGSPhong_BienBan").delegate(".btnSuaBB", "click", function () { me.suaBienBan(this.getAttribute("data-id")); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaBB", "click", function () { me.delete_BienBan(this.getAttribute("data-id")); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaVP", "click", function () { me.delete_ViPham(this.getAttribute("data-id")); });
        $("#modalGSPhong").on("hidden.bs.modal", function () { me.getList_Phong(); });
    },

    loadCaThi: function () {
        var strNgay = $("#txtGS_NgayThi").val();
        if (!GSThi.ngayHopLe(strNgay)) return;
        GSThi.loadCaThi("dropGS_CaThi", $("#dropGS_DotThi").val(), strNgay);
    },

    danhDauNgayNhanh: function () {
        var strNgay = $("#txtGS_NgayThi").val();
        $("#zoneGS_NgayNhanh button").each(function () {
            $(this).toggleClass("on", GSThi.ngayLech(parseInt(this.getAttribute("data-lech"), 10)) === strNgay);
        });
    },

    /*------------------------------------------
    --Discription: Danh sach phong thi
    -------------------------------------------*/
    getList_Phong: function () {
        var me = this;
        var strNgay = $.trim($("#txtGS_NgayThi").val());
        if (!GSThi.ngayHopLe(strNgay)) { edu.system.alert("Ngày thi phải có dạng dd/mm/yyyy."); return; }
        if (!strNgay && !$("#dropGS_DotThi").val()) { edu.system.alert("Vui lòng chọn đợt thi hoặc ngày thi."); return; }
        $("#zoneGS_DSPhong").html('<div class="gs-luoi">' + new Array(7).join('<div class="gs-xuong"></div>') + '</div>');
        GSThi.goi('LayDSPhongThi', {
            'strThi_DotThi_Id': $("#dropGS_DotThi").val(),
            'strNgayThi': strNgay,
            'strThi_CaThi_Id': $("#dropGS_CaThi").val(),
            'strTuKhoa': $.trim($("#txtGS_TuKhoa").val())
        }, function (dt) {
            me.dtPhong = dt || [];
            me.genList_Phong(me.dtPhong);
        }, function (err) {
            $("#zoneGS_DSPhong").html(GSThi.trong('fa-exclamation-circle', 'Không tải được danh sách', GSThi.loi(err)));
        });
    },

    trangThai: function (e) {
        if (!(e.SOBIENBAN > 0)) return 'chua';
        return (e.BINHTHUONG == 1 && !(e.SOVIPHAM > 0)) ? 'ok' : 'bad';
    },

    genList_Phong: function (dt) {
        var me = this;
        var dem = { chua: 0, ok: 0, bad: 0 }, iVP = 0;
        dt.forEach(function (e) { dem[me.trangThai(e)]++; iVP += e.SOVIPHAM || 0; });
        var iDaGS = dem.ok + dem.bad;
        $("#lblGS_TongPhong").text(dt.length);
        $("#lblGS_DaGiamSat").text(iDaGS);
        $("#lblGS_PhanTram").text(dt.length ? '/ ' + dt.length : '');
        $("#barGS_DaGiamSat").css("width", (dt.length ? Math.round(100 * iDaGS / dt.length) : 0) + '%');
        $("#lblGS_BatThuong").text(dem.bad);
        $("#lblGS_ViPham").text(iVP);
        $("#tabGS_TatCa").text(dt.length); $("#tabGS_Chua").text(dem.chua); $("#tabGS_OK").text(dem.ok); $("#tabGS_Bad").text(dem.bad);

        var ds = dt.filter(function (e) { return !me.strLoc || me.trangThai(e) === me.strLoc; });
        if (!dt.length) { $("#zoneGS_DSPhong").html(GSThi.trong('fa-calendar-o', 'Không có phòng thi', 'Thử chọn ngày khác hoặc bỏ bớt điều kiện lọc.')); return; }
        if (!ds.length) { $("#zoneGS_DSPhong").html(GSThi.trong('fa-filter', 'Không có phòng nào ở trạng thái này', '')); return; }

        // Nhom theo ngay + ca
        var nhom = [], map = {};
        ds.forEach(function (e) {
            var k = (e.NGAYTHI || '') + '|' + (e.TENCATHI || '') + '|' + (e.THOIGIAN || '');
            if (!map[k]) { map[k] = { ngay: e.NGAYTHI, ca: e.TENCATHI, gio: e.THOIGIAN, ds: [] }; nhom.push(map[k]); }
            map[k].ds.push(e);
        });
        var nhieuNgay = nhom.some(function (g) { return g.ngay !== nhom[0].ngay; });
        var html = '';
        nhom.forEach(function (g) {
            var xong = g.ds.filter(function (e) { return me.trangThai(e) !== 'chua'; }).length;
            html += '<div class="gs-nhom"><div class="gs-nhom-dau">'
                + '<span class="gs-ca">' + (nhieuNgay ? GSThi.esc(g.ngay) + ' · ' : '') + GSThi.esc(g.ca || 'Ca thi') + '</span>'
                + (g.gio ? '<span class="gs-gio"><i class="fa fa-clock-o"></i> ' + GSThi.esc(g.gio) + '</span>' : '')
                + '<span class="gs-dem">' + g.ds.length + ' phòng · đã giám sát ' + xong + '</span><hr /></div>'
                + '<div class="gs-luoi">' + g.ds.map(function (e) { return me.genThe(e); }).join('') + '</div></div>';
        });
        $("#zoneGS_DSPhong").html(html);
    },

    genThe: function (e) {
        var tt = this.trangThai(e);
        var nhan = tt === 'chua' ? '<span class="gs-nhan n-xam">Chưa giám sát</span>'
            : '<span class="gs-nhan ' + (tt === 'ok' ? 'n-luc' : 'n-do') + '">' + GSThi.esc(e.TINHTRANGPHONG || (tt === 'ok' ? 'Bình thường' : 'Bất thường')) + '</span>';
        var phu = [];
        if (e.SOVIPHAM > 0) phu.push('<span class="gs-nhan n-cam">' + e.SOVIPHAM + ' vi phạm CBCT</span>');
        if (e.SOSVKHAOSAT > 0) phu.push('<span class="gs-nhan n-chinh">Khảo sát ' + (e.SOSVDATRALOI || 0) + '/' + e.SOSVKHAOSAT + '</span>');
        var arrCB = (e.CANBOCOITHI || '').split(',').map(function (s) { return $.trim(s); }).filter(Boolean);
        var cbct = arrCB.length ? arrCB.map(function (s) {
            return '<div class="gs-nguoi"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(s)) + '</span><span>' + GSThi.esc(s) + '</span></div>';
        }).join('') : '<div class="gs-nguoi" style="color:#c62828"><span class="gs-avatar" style="background:#fdecec;color:#c62828">!</span><span>Chưa phân cán bộ coi thi</span></div>';
        return '<div class="gs-the tt-' + (tt === 'ok' ? 'binhthuong' : tt === 'bad' ? 'batthuong' : 'chua') + '" tabindex="0" role="button" data-id="' + GSThi.esc(e.ID) + '" aria-label="Phòng ' + GSThi.esc(e.TENPHONGHOC || '') + '">'
            + '<div class="gs-the-dau"><div><div class="gs-phong">' + GSThi.esc(e.TENPHONGHOC || e.MAPHONGHOC || '(Chưa xếp phòng)') + '</div>'
            + (e.TENTOANHA ? '<div class="gs-toanha"><i class="fa fa-building-o"></i> ' + GSThi.esc(e.TENTOANHA) + '</div>' : '') + '</div>' + nhan + '</div>'
            + '<div class="gs-hocphan">' + GSThi.esc(e.TENHOCPHAN || '') + (e.MAHOCPHAN ? ' <span class="gs-ma">· ' + GSThi.esc(e.MAHOCPHAN) + '</span>' : '') + '</div>'
            + '<div class="gs-cbct">' + cbct + '</div>'
            + (phu.length ? '<div class="gs-nhan-hang">' + phu.join('') + '</div>' : '')
            + '<div class="gs-the-cuoi"><span class="gs-sv"><i class="fa fa-users"></i> ' + (e.SOSV || 0) + ' sinh viên</span>'
            + '<span class="gs-hanhdong">' + (tt === 'chua' ? 'Ghi biên bản' : 'Xem biên bản') + ' <i class="fa fa-arrow-right"></i></span></div></div>';
    },

    /*------------------------------------------
    --Discription: Tinh trang phong (o chon)
    -------------------------------------------*/
    genTinhTrang: function () {
        var lab = function (e) {
            var ok = e.HESO1 == 1;
            return '<label class="' + (ok ? 'ok' : 'bad') + '"><input type="radio" name="gsTinhTrang" value="' + GSThi.esc(e.ID) + '" />'
                + '<i class="fa ' + (ok ? 'fa-check-circle' : 'fa-exclamation-triangle') + '"></i><span>' + GSThi.esc(e.TEN) + '</span></label>';
        };
        var dsOK = this.dtTinhTrang.filter(function (e) { return e.HESO1 == 1; });
        var dsBad = this.dtTinhTrang.filter(function (e) { return e.HESO1 != 1; });
        var html = '';
        if (dsOK.length) html += '<div class="gs-tt-nhom"><div class="gs-tt-nhom-ten luc">Không có vấn đề</div><div class="gs-chon-tt">' + dsOK.map(lab).join('') + '</div></div>';
        if (dsBad.length) html += '<div class="gs-tt-nhom"><div class="gs-tt-nhom-ten do">Có bất thường – chọn loại phù hợp</div><div class="gs-chon-tt">' + dsBad.map(lab).join('') + '</div></div>';
        $("#zoneGSPhong_TinhTrang").html(html || '<div class="gs-trong-nho">Chưa khai báo danh mục THI.GIAMSAT.TINHTRANGPHONG.</div>');
    },

    getTinhTrang: function () { return $("#zoneGSPhong_TinhTrang input:checked").val() || ''; },

    setTinhTrang: function (strId) {
        $("#zoneGSPhong_TinhTrang input").each(function () { this.checked = this.value === strId; });
        this.danhDauTinhTrang();
    },

    danhDauTinhTrang: function () {
        $("#zoneGSPhong_TinhTrang label").each(function () { $(this).toggleClass("on", $(this).find("input")[0].checked); });
        var bad = $("#zoneGSPhong_TinhTrang label.on.bad").length > 0;
        $("#lblGSPhong_GhiChuGoiY").text(bad ? '(nên mô tả rõ bất thường)' : '(không bắt buộc)').css('color', bad ? '#c2560c' : '');
        var strTT = this.getTinhTrang();
        var objTT = (this.dtTinhTrang || []).find(function (x) { return x.ID == strTT; }) || {};
        var bSV = objTT.MA == 'SVVIPHAM';
        $("#zoneGSPhong_BuocSV").toggleClass("nhac", bSV);
        $("#lblGSPhong_SVGoiY").text(bSV ? '(chọn sinh viên vi phạm)' : '(nếu có)');
        if (bSV && this.bNguoiDungChon && !$("#zoneGSPhong_ViPhamSV .gs-vpsv-dong").length) this.themDongSV();
    },

    /*------------------------------------------
    --Discription: Mo phong -> thong tin, CBCT, bien ban
    -------------------------------------------*/
    moPhong: function (strId) {
        var me = this;
        me.strPhong_Id = strId;
        me.rewrite();
        $("#zoneGSPhong_ThongTin").html('<div class="gs-trong-nho"><i class="fa fa-spinner fa-spin"></i> Đang tải…</div>');
        $("#zoneGSPhong_BienBan").html('');
        $("#zoneGSPhong_Chip").html('');
        $("#lblGSPhong_TongSV").text('');
        $("#lblGSPhong_SoBB").text('');
        $("#modalGSPhong").modal("show");
        me.getDetail_Phong();
    },

    getDetail_Phong: function () {
        var me = this;
        GSThi.goi('LayTTPhongThi', { 'strThi_DanhSachThi_Id': me.strPhong_Id }, function (ds) {
            var tt = (ds.rsThongTin || [])[0] || {};
            me.dtCBCT = ds.rsCanBoCoiThi || [];
            var o = function (k, v) { return '<div><div class="k">' + k + '</div><div class="v">' + (v || '<span class="gs-mo">—</span>') + '</div></div>'; };
            $("#lblGSPhong_TieuDe").text('Phòng ' + (tt.TENPHONGHOC || tt.MAPHONGHOC || ''));
            $("#zoneGSPhong_Chip").html(
                (tt.NGAYTHI ? '<span><i class="fa fa-calendar-o"></i> ' + GSThi.esc(tt.NGAYTHI) + '</span>' : '')
                + (tt.TENCATHI ? '<span><i class="fa fa-th-list"></i> ' + GSThi.esc(tt.TENCATHI) + '</span>' : '')
                + (tt.THOIGIAN ? '<span><i class="fa fa-clock-o"></i> ' + GSThi.esc(tt.THOIGIAN) + '</span>' : '')
                + (tt.TENTOANHA ? '<span><i class="fa fa-building-o"></i> ' + GSThi.esc(tt.TENTOANHA) + '</span>' : ''));
            $("#lblGSPhong_TongSV").text('/ ' + (tt.SOSV || 0));
            $("#zoneGSPhong_ThongTin").html(
                o('Học phần', GSThi.esc(tt.TENHOCPHAN || '') + (tt.MAHOCPHAN ? ' <span class="gs-mo">(' + GSThi.esc(tt.MAHOCPHAN) + ')</span>' : ''))
                + o('Đợt thi', GSThi.esc(tt.TENDOTTHI || ''))
                + o('Phòng / tòa nhà', GSThi.esc(tt.TENPHONGHOC || '') + (tt.TENTOANHA ? ' – ' + GSThi.esc(tt.TENTOANHA) : ''))
                + o('Số sinh viên · Mã DS', (tt.SOSV || 0) + ' SV' + (tt.MADANHSACHTHI ? ' · ' + GSThi.esc(tt.MADANHSACHTHI) : ''))
                + '<div style="grid-column:1/-1"><div class="k">Cán bộ coi thi</div><div class="v">'
                + (me.dtCBCT.length ? '<div class="gs-cb-hang">' + me.dtCBCT.map(function (c) {
                    return '<span class="gs-cb"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(c.HOTEN)) + '</span><span><b>' + GSThi.esc(c.HOTEN) + '</b>'
                        + (c.TAIKHOAN ? '<small>' + GSThi.esc(c.TAIKHOAN) + '</small>' : '') + '</span></span>';
                }).join('') + '</div>' : '<span style="color:#c62828">Chưa phân cán bộ coi thi</span>')
                + '</div></div>');
            me.dtBB_Tam = ds.rsBienBan || [];
            me.dtVP_Tam = ds.rsViPham || [];
            me.genList_BienBan(me.dtBB_Tam, me.dtVP_Tam, me.dtVPSV || []);
            me.getList_ViPhamSV();
        });
        me.getList_SVPhong();
    },

    getList_SVPhong: function () {
        var me = this, strPhong = me.strPhong_Id;
        me.dtSVPhong = [];
        GSThi.goi('LayDSKhaoSat_SV_TheoPhong', { 'strThi_DanhSachThi_Id': strPhong }, function (dt) {
            if (strPhong != me.strPhong_Id) return;
            me.dtSVPhong = (dt || []).filter(function (e) { return e.QLSV_NGUOIHOC_ID; });
        });
    },

    getList_ViPhamSV: function () {
        var me = this, strPhong = me.strPhong_Id;
        GSThi.goi('LayDSViPhamSV_TheoPhong', { 'strThi_DanhSachThi_Id': strPhong }, function (dt) {
            if (strPhong != me.strPhong_Id) return;
            me.dtVPSV = dt || [];
            me.genList_BienBan(me.dtBB_Tam || [], me.dtVP_Tam || [], me.dtVPSV);
        }, function () { me.dtVPSV = []; });
    },

    genList_BienBan: function (dtBB, dtVP, dtSV) {
        var me = this;
        me.dtBienBan = dtBB;
        var html = '';
        dtBB.forEach(function (b) {
            var vps = dtVP.filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == b.ID; });
            var svs = (dtSV || []).filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == b.ID; });
            var laCuaToi = b.CANBOGIAMSAT_ID == edu.system.userId;
            html += '<div class="gs-bb"><div class="gs-bb-dau"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
                + '<span class="gs-nhan ' + (b.BINHTHUONG == 1 ? 'n-luc' : 'n-do') + '">' + GSThi.esc(b.TINHTRANGPHONG_TEN) + '</span>'
                + '<span class="gs-bb-meta"><i class="fa fa-clock-o"></i> ' + GSThi.esc(me.hienThiGio(b.THOIDIEMGIAMSAT)) + ' · <i class="fa fa-user-o"></i> ' + GSThi.esc(b.CANBOGIAMSAT_TEN || b.CANBOGIAMSAT_TAIKHOAN || '') + '</span></div>'
                + (laCuaToi ? '<div style="display:flex;gap:6px"><button type="button" class="gs-nut gs-nut-phu gs-nut-nho btnSuaBB" data-id="' + b.ID + '"><i class="fa fa-pencil"></i> Sửa</button>'
                    + '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho btnXoaBB" data-id="' + b.ID + '"><i class="fa fa-trash-o"></i> Xóa</button></div>' : '')
                + '</div>'
                + ((b.SOSVCOMAT != null || b.GHICHU) ? '<div style="margin-top:8px;color:#374151">'
                    + (b.SOSVCOMAT != null ? 'Có mặt: <b>' + b.SOSVCOMAT + '</b> SV' : '') + (b.SOSVCOMAT != null && b.GHICHU ? ' · ' : '')
                    + (b.GHICHU ? GSThi.esc(b.GHICHU) : '') + '</div>' : '')
                + (vps.length ? '<ul>' + vps.map(function (v) {
                    return '<li><i class="fa fa-exclamation-circle"></i><span style="flex:1"><b>' + GSThi.esc(v.CANBOCOITHI_TEN) + '</b> — ' + GSThi.esc(v.LOAIVIPHAM_TEN) + (v.MOTA ? ': ' + GSThi.esc(v.MOTA) : '') + '</span>'
                        + (laCuaToi ? '<a class="btnXoaVP" role="button" style="color:#c62828;cursor:pointer" data-id="' + v.ID + '" title="Xóa vi phạm"><i class="fa fa-times"></i></a>' : '') + '</li>';
                }).join('') + '</ul>' : '')
                + (svs.length ? '<ul>' + svs.map(function (v) {
                    return '<li class="sv"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(v.HOTEN)) + '</span><span style="flex:1"><b>' + GSThi.esc(v.HOTEN || '') + '</b>'
                        + (v.MASINHVIEN ? ' <span class="gs-mo">(' + GSThi.esc(v.MASINHVIEN) + ')</span>' : '') + ' — ' + GSThi.esc(v.LOAIVIPHAM_TEN || '') + (v.MOTA ? ': ' + GSThi.esc(v.MOTA) : '') + '</span>'
                        + (laCuaToi ? '<a class="btnXoaVPSV" role="button" style="color:#c62828;cursor:pointer" data-id="' + v.ID + '" title="Xóa sinh viên vi phạm"><i class="fa fa-times"></i></a>' : '') + '</li>';
                }).join('') + '</ul>' : '')
                + '</div>';
        });
        $("#lblGSPhong_SoBB").text(dtBB.length ? dtBB.length : '');
        $("#zoneGSPhong_BienBan").html(html || '<div class="gs-trong-nho"><i class="fa fa-file-text-o"></i> Chưa có biên bản nào cho phòng này.</div>');
    },

    hienThiGio: function (s) {
        // yyyymmddhh24miss -> dd/mm/yyyy hh:mi
        if (!s || s.length < 12) return s || '';
        return s.substr(8, 2) + ':' + s.substr(10, 2) + ' ' + s.substr(6, 2) + '/' + s.substr(4, 2) + '/' + s.substr(0, 4);
    },

    themDongViPham: function () {
        var me = this;
        if (!me.dtCBCT.length) { edu.system.alert("Phòng thi chưa có cán bộ coi thi."); return; }
        var optCB = '<option value="">-- Cán bộ coi thi --</option>' + me.dtCBCT.map(function (c) { return '<option value="' + GSThi.esc(c.ID) + '">' + GSThi.esc(c.HOTEN) + '</option>'; }).join('');
        var optVP = '<option value="">-- Loại vi phạm --</option>' + me.dtLoaiViPham.map(function (c) { return '<option value="' + GSThi.esc(c.ID) + '">' + GSThi.esc(c.TEN) + '</option>'; }).join('');
        $("#zoneGSPhong_ViPham").append('<div class="gs-vp-dong">'
            + '<select class="form-control gs-vp-cb" aria-label="Cán bộ coi thi">' + optCB + '</select>'
            + '<select class="form-control gs-vp-loai" aria-label="Loại vi phạm">' + optVP + '</select>'
            + '<input class="form-control gs-vp-mota" placeholder="Mô tả (không bắt buộc)" aria-label="Mô tả" />'
            + '<button type="button" class="gs-nut gs-nut-xoa btnXoaDongVP" title="Bỏ dòng" aria-label="Bỏ dòng"><i class="fa fa-times"></i></button></div>');
    },

    themDongSV: function () {
        var me = this;
        if (!me.dtSVPhong.length) { edu.system.alert("Chưa tải được danh sách sinh viên của phòng (hoặc phòng chưa có sinh viên)."); return; }
        var optSV = '<option value=""></option>' + me.dtSVPhong.map(function (s) {
            return '<option value="' + GSThi.esc(s.QLSV_NGUOIHOC_ID) + '" data-ma="' + GSThi.esc(s.MASINHVIEN || '') + '">' + GSThi.esc(s.HOTEN || '') + '</option>';
        }).join('');
        var optVP = '<option value="">-- Loại vi phạm --</option>' + me.dtLoaiViPhamSV.map(function (c) { return '<option value="' + GSThi.esc(c.ID) + '">' + GSThi.esc(c.TEN) + '</option>'; }).join('');
        var $d = $('<div class="gs-vpsv-dong">'
            + '<select class="form-control gs-vpsv-sv" aria-label="Sinh viên">' + optSV + '</select>'
            + '<select class="form-control gs-vpsv-loai" aria-label="Loại vi phạm">' + optVP + '</select>'
            + '<input class="form-control gs-vpsv-mota" placeholder="Mô tả (không bắt buộc)" aria-label="Mô tả" />'
            + '<button type="button" class="gs-nut gs-nut-xoa btnXoaDongSV" title="Bỏ dòng" aria-label="Bỏ dòng"><i class="fa fa-times"></i></button></div>');
        $("#zoneGSPhong_ViPhamSV").append($d);
        var $s = $d.find(".gs-vpsv-sv");
        if ($.fn.select2) {
            var fn = function (o, bChon) {
                if (!o.id) return $('<span class="gs-mo">' + (bChon ? 'Chọn sinh viên…' : '') + '</span>');
                var ma = $(o.element).attr('data-ma') || '';
                if (bChon) return $('<span>' + GSThi.esc(o.text) + (ma ? ' <span class="gs-mo">(' + GSThi.esc(ma) + ')</span>' : '') + '</span>');
                return $('<div class="gs-sv-opt"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(o.text)) + '</span><span><b>' + GSThi.esc(o.text) + '</b><small>' + GSThi.esc(ma) + '</small></span></div>');
            };
            $s.select2({
                width: '100%',
                placeholder: 'Chọn sinh viên…',
                dropdownParent: $("#modalGSPhong .modal-content"),
                language: { noResults: function () { return 'Không tìm thấy sinh viên'; } },
                templateResult: function (o) { return fn(o, false); },
                templateSelection: function (o) { return fn(o, true); },
                matcher: function (params, o) {
                    var q = GSThi.boDau($.trim(params.term || ''));
                    if (!q || !o.id) return q ? null : o;
                    var s = GSThi.boDau(o.text + ' ' + ($(o.element).attr('data-ma') || ''));
                    return q.split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; }) ? o : null;
                }
            });
            $s.on('select2:open', function () {
                setTimeout(function () { $('.select2-container--open .select2-search__field').attr('placeholder', 'Gõ tên hoặc mã sinh viên…').focus(); }, 0);
            });
        }
    },

    rewrite: function () {
        this.strBienBan_Id = '';
        this.setTinhTrang('');
        $("#txtGSPhong_SoSV").val('');
        $("#txtGSPhong_GhiChu").val('');
        $("#zoneGSPhong_ViPham").html('');
        this.xoaDongSV();
        $("#lblGSPhong_FormTieuDe").text('Ghi biên bản giám sát');
        $("#lblGSPhong_NutLuu").text('Lưu biên bản');
        $("#btnGSPhong_Huy").hide();
    },

    xoaDongSV: function () {
        $("#zoneGSPhong_ViPhamSV .gs-vpsv-sv.select2-hidden-accessible").select2("destroy");
        $("#zoneGSPhong_ViPhamSV").html('');
    },

    suaBienBan: function (strId) {
        var b = (this.dtBienBan || []).find(function (x) { return x.ID == strId; });
        if (!b) return;
        this.strBienBan_Id = strId;
        this.setTinhTrang(b.TINHTRANGPHONG_ID);
        $("#txtGSPhong_SoSV").val(b.SOSVCOMAT == null ? '' : b.SOSVCOMAT);
        $("#txtGSPhong_GhiChu").val(b.GHICHU || '');
        $("#zoneGSPhong_ViPham").html('');
        this.xoaDongSV();
        $("#lblGSPhong_FormTieuDe").text('Sửa biên bản (có thể thêm vi phạm)');
        $("#lblGSPhong_NutLuu").text('Cập nhật');
        $("#btnGSPhong_Huy").show();
        document.getElementById("lblGSPhong_FormTieuDe").scrollIntoView({ behavior: 'smooth', block: 'center' });
    },

    /*------------------------------------------
    --Discription: Luu bien ban + cac dong vi pham
    -------------------------------------------*/
    save_BienBan: function () {
        var me = this;
        var strTT = me.getTinhTrang();
        var strSoSV = $.trim($("#txtGSPhong_SoSV").val());
        if (!strTT) { edu.system.alert("Vui lòng chọn tình trạng phòng thi."); return; }
        if (strSoSV && !/^\d+$/.test(strSoSV)) { edu.system.alert("Số SV có mặt phải là số."); return; }
        var arrVP = [], bThieu = false;
        $("#zoneGSPhong_ViPham .gs-vp-dong").each(function () {
            var cb = $(this).find(".gs-vp-cb").val(), loai = $(this).find(".gs-vp-loai").val();
            if (!cb && !loai) return;
            if (!cb || !loai) { bThieu = true; return; }
            arrVP.push({ cb: cb, loai: loai, mota: $.trim($(this).find(".gs-vp-mota").val()) });
        });
        if (bThieu) { edu.system.alert("Mỗi dòng vi phạm cần chọn đủ cán bộ coi thi và loại vi phạm."); return; }
        var arrSV = [], bThieuSV = false, bTrung = false, daCo = {};
        $("#zoneGSPhong_ViPhamSV .gs-vpsv-dong").each(function () {
            var sv = $(this).find(".gs-vpsv-sv").val(), loai = $(this).find(".gs-vpsv-loai").val();
            if (!sv && !loai) return;
            if (!sv || !loai) { bThieuSV = true; return; }
            if (daCo[sv + '|' + loai]) { bTrung = true; return; }
            daCo[sv + '|' + loai] = 1;
            arrSV.push({ sv: sv, loai: loai, mota: $.trim($(this).find(".gs-vpsv-mota").val()) });
        });
        if (bThieuSV) { edu.system.alert("Mỗi dòng sinh viên vi phạm cần chọn đủ sinh viên và loại vi phạm."); return; }
        if (bTrung) { edu.system.alert("Có sinh viên bị ghi trùng cùng một loại vi phạm."); return; }
        var objTT = me.dtTinhTrang.find(function (x) { return x.ID == strTT; }) || {};
        if (objTT.HESO1 == 1 && arrSV.length) {
            edu.system.alert("Có sinh viên vi phạm nhưng tình trạng đang chọn là \"" + objTT.TEN + "\". Vui lòng chọn \"Có sinh viên vi phạm quy chế\" hoặc tình trạng phù hợp.");
            return;
        }
        if (objTT.MA == 'SVVIPHAM' && !arrSV.length && !me.strBienBan_Id) {
            edu.system.alert("Tình trạng \"" + objTT.TEN + "\": vui lòng chọn ít nhất một sinh viên vi phạm ở bước 4.");
            return;
        }
        if (objTT.HESO1 == 1 && arrVP.length) {
            edu.system.alert("Có vi phạm CBCT nhưng tình trạng đang chọn là \"" + objTT.TEN + "\". Vui lòng chọn lại tình trạng phù hợp.");
            return;
        }
        var $btn = $("#btnGSPhong_Luu").prop("disabled", true);
        var data = {
            'strTinhTrangPhong_Id': strTT,
            'dSoSVCoMat': strSoSV ? parseInt(strSoSV, 10) : -1,
            'strGhiChu': $.trim($("#txtGSPhong_GhiChu").val()),
            'strMinhChung': ''
        };
        var xong = function (strBB_Id) {
            me.save_ViPham(strBB_Id, arrVP, 0, function () { me.save_ViPhamSV(strBB_Id, arrSV, 0, function () {
                $btn.prop("disabled", false);
                edu.system.alert(me.strBienBan_Id ? "Cập nhật biên bản thành công!" : "Lưu biên bản thành công!");
                me.rewrite();
                me.getDetail_Phong();
            }); });
        };
        var loi = function (err) { $btn.prop("disabled", false); edu.system.alert(GSThi.loi(err), "w"); };
        if (me.strBienBan_Id) {
            data.strId = me.strBienBan_Id;
            GSThi.goi('Sua_Thi_GiamSat_BienBan', data, function () { xong(me.strBienBan_Id); }, loi);
        }
        else {
            data.strThi_DanhSachThi_Id = me.strPhong_Id;
            GSThi.goi('Them_Thi_GiamSat_BienBan', data, function (d, res) { xong(res.Id || d); }, loi);
        }
    },

    save_ViPham: function (strBB_Id, arrVP, i, cb) {
        var me = this;
        if (i >= arrVP.length) { cb(); return; }
        GSThi.goi('Them_Thi_GiamSat_ViPhamCBCT', {
            'strThi_GiamSat_BienBan_Id': strBB_Id,
            'strCanBoCoiThi_Id': arrVP[i].cb,
            'strLoaiViPham_Id': arrVP[i].loai,
            'strMoTa': arrVP[i].mota
        }, function () { me.save_ViPham(strBB_Id, arrVP, i + 1, cb); },
            function (err) { edu.system.alert(GSThi.loi(err), "w"); me.save_ViPham(strBB_Id, arrVP, i + 1, cb); });
    },

    save_ViPhamSV: function (strBB_Id, arrSV, i, cb) {
        var me = this;
        if (i >= arrSV.length) { cb(); return; }
        GSThi.goi('Them_Thi_GiamSat_ViPhamSV', {
            'strThi_GiamSat_BienBan_Id': strBB_Id,
            'strQLSV_NguoiHoc_Id': arrSV[i].sv,
            'strLoaiViPham_Id': arrSV[i].loai,
            'strMoTa': arrSV[i].mota
        }, function () { me.save_ViPhamSV(strBB_Id, arrSV, i + 1, cb); },
            function (err) { edu.system.alert(GSThi.loi(err), "w"); me.save_ViPhamSV(strBB_Id, arrSV, i + 1, cb); });
    },

    delete_ViPhamSV: function (strId) {
        var me = this;
        edu.system.confirm("Xóa sinh viên vi phạm này khỏi biên bản?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_ViPhamSV', { 'strId': strId }, function () { me.getDetail_Phong(); });
        });
    },

    delete_BienBan: function (strId) {
        var me = this;
        edu.system.confirm("Xóa biên bản này (kèm các vi phạm đã ghi)?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_BienBan', { 'strId': strId }, function () {
                edu.system.alert("Đã xóa biên bản.");
                if (me.strBienBan_Id == strId) me.rewrite();
                me.getDetail_Phong();
            });
        });
    },

    delete_ViPham: function (strId) {
        var me = this;
        edu.system.confirm("Xóa vi phạm này?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_ViPhamCBCT', { 'strId': strId }, function () { me.getDetail_Phong(); });
        });
    }
};
