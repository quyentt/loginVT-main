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
        GSThi.hienPhamVi("gsPhongThi");
        GSThi.loadDotThi("dropGS_DotThi", function () { me.loadCaThi(); me.getList_Phong(); });
        edu.system.loadToCombo_DanhMucDuLieu("THI.GIAMSAT.TINHTRANGPHONG", "", "", function (dt) {
            me.dtTinhTrang = GSThi.xepThuTu(dt);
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
        $("#zoneGSPhong_TinhTrang").delegate("input", "change", function () {
            // "Binh thuong" va cac loai bat thuong loai tru nhau; cac loai bat thuong chon duoc nhieu
            if (this.checked) {
                var bOk = $(this).closest("label").hasClass("ok");
                $("#zoneGSPhong_TinhTrang input").not(this).each(function () {
                    if (bOk || $(this).closest("label").hasClass("ok")) this.checked = false;
                });
            }
            me.bNguoiDungChon = true; me.danhDauTinhTrang(); me.bNguoiDungChon = false;
        });
        $("#btnGSPhong_ThemVP").click(function () { me.themDongViPham(); });
        $("#zoneGSPhong_ViPham").delegate(".btnXoaDongVP", "click", function () { $(this).closest(".gs-vp-dong").remove(); });
        $("#btnGSPhong_ThemSV").click(function () { me.themDongSV(); });
        $("#zoneGSPhong_ViPhamSV").delegate(".btnXoaDongSV", "click", function () {
            var $d = $(this).closest(".gs-vpsv-dong");
            var $s = $d.find(".gs-vpsv-sv");
            if ($s.hasClass("select2-hidden-accessible")) $s.select2("destroy");
            $d.remove();
        });
        $("#zoneGSPhong_BienBan").delegate(".btnXemBB", "click", function () { me.xemBienBan(this.getAttribute("data-id")); });
        $("#btnGSBB_In").click(function () { me.inBienBan(); });
        $("#btnGSBB_Word").click(function () { me.taiWord(); });
        $("#btnGSBB_ZoomGiam").click(function () { me.zoomBienBan(-0.2); });
        $("#btnGSBB_ZoomTang").click(function () { me.zoomBienBan(0.2); });
        $("#lblGSBB_Zoom").click(function () { me.zoomBienBan(0); });
        $("#modalGSBB").on("shown.bs.modal", function () { $(".modal-backdrop").last().css("z-index", 1065); });
        $("#modalGSBB").on("hidden.bs.modal", function () { if ($("#modalGSPhong").hasClass("show") || $("#modalGSPhong").hasClass("in")) $("body").addClass("modal-open"); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaVPSV", "click", function () { me.delete_ViPhamSV(this.getAttribute("data-id")); });
        $("#btnGSPhong_Luu").click(function () { me.save_BienBan(); });
        $("#btnGSPhong_Huy").click(function () { me.rewrite(); });
        $("#zoneGSPhong_BienBan").delegate(".btnSuaBB", "click", function () { me.suaBienBan(this.getAttribute("data-id")); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaBB", "click", function () { me.delete_BienBan(this.getAttribute("data-id")); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaVP", "click", function () { me.delete_ViPham(this.getAttribute("data-id")); });
        $("#modalGSPhong").on("hidden.bs.modal", function (e) { if (e.target === this) me.getList_Phong(true); });
        // Khao sat SV ngay trong popup phong
        $("#zoneGSPhong_Tab").delegate("button", "click", function () { me.chuyenTab(this.getAttribute("data-tab")); });
        $("#txtGSPKS_Tim").on("input", function () { me.genTable_KS(); });
        $("#zoneGSPKS_Tab").delegate("button", "click", function () {
            $("#zoneGSPKS_Tab button").removeClass("on"); $(this).addClass("on");
            me.strLocKS = this.getAttribute("data-loc"); me.genTable_KS();
        });
        $("#tblGSPKS_SV").delegate(".btnChonKS", "click", function () { me.save_ChonKS(this.getAttribute("data-sv"), this); });
        $("#tblGSPKS_SV").delegate(".btnXoaKS", "click", function () { me.delete_KS(this.getAttribute("data-id")); });
        $("#btnGSPKS_Chon").click(function () { me.chonNgauNhien(me.strPhong_Id); });
        $("#btnGS_ChonKS").click(function () { me.chonNgauNhien(null); });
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
    getList_Phong: function (bAm) {
        var me = this;
        var strNgay = $.trim($("#txtGS_NgayThi").val());
        if (!GSThi.ngayHopLe(strNgay)) { edu.system.alert("Ngày thi phải có dạng dd/mm/yyyy."); return; }
        if (!strNgay && !$("#dropGS_DotThi").val()) { edu.system.alert("Vui lòng chọn đợt thi hoặc ngày thi."); return; }
        // bAm = tai lai ngam (vd dong popup phong) -> khong hien khung cho, giu nguyen danh sach dang xem
        if (!bAm) $("#zoneGS_DSPhong").html('<div class="gs-luoi">' + new Array(7).join('<div class="gs-xuong"></div>') + '</div>');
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
        var iKSChon = 0, iKSTL = 0;
        dt.forEach(function (e) { iKSChon += e.SOSVKHAOSAT || 0; iKSTL += e.SOSVDATRALOI || 0; });
        $("#lblGS_KhaoSat").text(iKSTL + '/' + iKSChon);
        $("#barGS_KhaoSat").css("width", (iKSChon ? Math.round(100 * iKSTL / iKSChon) : 0) + '%');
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
        phu.push(e.SOSVKHAOSAT > 0 ? '<span class="gs-nhan n-chinh"><i class="fa fa-comments-o"></i> Khảo sát ' + (e.SOSVDATRALOI || 0) + '/' + e.SOSVKHAOSAT + '</span>'
            : '<span class="gs-nhan n-xam"><i class="fa fa-comments-o"></i> Chưa chọn SV khảo sát</span>');
        var arrCB = (e.CANBOCOITHI || '').split(',').map(function (s) { return $.trim(s); }).filter(Boolean);
        var cbct = arrCB.length ? arrCB.map(function (s) {
            return '<div class="gs-nguoi"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(s)) + '</span><span>' + GSThi.esc(s) + '</span></div>';
        }).join('') : '<div class="gs-nguoi" style="color:#c62828"><span class="gs-avatar" style="background:#fdecec;color:#c62828">!</span><span>Chưa phân cán bộ coi thi</span></div>';
        //[15/12/2026] UTT: hien ten dot thi tren the phong (lay tu danh sach dot thi da nap o o loc)
        var tenDot = e.TENDOTTHI || (e.IDDOTTHI ? $.trim($('#dropGS_DotThi option[value="' + e.IDDOTTHI + '"]').text()) : '');
        return '<div class="gs-the tt-' + (tt === 'ok' ? 'binhthuong' : tt === 'bad' ? 'batthuong' : 'chua') + '" tabindex="0" role="button" data-id="' + GSThi.esc(e.ID) + '" aria-label="Phòng ' + GSThi.esc(e.TENPHONGHOC || '') + '">'
            + '<div class="gs-the-dau"><div><div class="gs-phong">' + GSThi.esc(e.TENPHONGHOC || e.MAPHONGHOC || '(Chưa xếp phòng)') + '</div>'
            + (e.TENTOANHA ? '<div class="gs-toanha"><i class="fa fa-building-o"></i> ' + GSThi.esc(e.TENTOANHA) + '</div>' : '') + '</div>' + nhan + '</div>'
            + (tenDot ? '<div class="gs-dotthi" title="Đợt thi"><i class="fa fa-calendar-o"></i> ' + GSThi.esc(tenDot) + '</div>' : '')
            + '<div class="gs-hocphan">' + GSThi.esc(e.TENHOCPHAN || '') + (e.MAHOCPHAN ? ' <span class="gs-ma">· ' + GSThi.esc(e.MAHOCPHAN) + '</span>' : '') + '</div>'
            + (e.TENHINHTHUCTHI ? '<div class="gs-hinhthuc"><i class="fa fa-pencil-square-o"></i> Hình thức thi: <b>' + GSThi.esc(e.TENHINHTHUCTHI) + '</b></div>' : '')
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
            return '<label class="' + (ok ? 'ok' : 'bad') + '"><input type="checkbox" name="gsTinhTrang" value="' + GSThi.esc(e.ID) + '" />'
                + '<i class="fa ' + (ok ? 'fa-check-circle' : 'fa-exclamation-triangle') + '"></i><span>' + GSThi.esc(e.TEN) + '</span></label>';
        };
        var dsOK = this.dtTinhTrang.filter(function (e) { return e.HESO1 == 1; });
        var dsBad = this.dtTinhTrang.filter(function (e) { return e.HESO1 != 1; });
        var html = '';
        if (dsOK.length) html += '<div class="gs-tt-nhom"><div class="gs-tt-nhom-ten luc">Không có vấn đề</div><div class="gs-chon-tt">' + dsOK.map(lab).join('') + '</div></div>';
        if (dsBad.length) html += '<div class="gs-tt-nhom"><div class="gs-tt-nhom-ten do">Có bất thường – chọn một hoặc nhiều loại</div><div class="gs-chon-tt">' + dsBad.map(lab).join('') + '</div></div>';
        $("#zoneGSPhong_TinhTrang").html(html || '<div class="gs-trong-nho">Chưa khai báo danh mục THI.GIAMSAT.TINHTRANGPHONG.</div>');
    },

    // Danh sach id tinh trang da chon, ngan cach dau phay (muc dau = tinh trang chinh)
    getTinhTrang: function () { return $("#zoneGSPhong_TinhTrang input:checked").map(function () { return this.value; }).get().join(','); },

    dsTinhTrangChon: function () {
        var arr = this.getTinhTrang().split(',');
        return (this.dtTinhTrang || []).filter(function (x) { return arr.indexOf(String(x.ID)) >= 0; });
    },

    setTinhTrang: function (strDS) {
        var arr = String(strDS || '').split(',');
        $("#zoneGSPhong_TinhTrang input").each(function () { this.checked = arr.indexOf(this.value) >= 0; });
        this.danhDauTinhTrang();
    },

    danhDauTinhTrang: function () {
        $("#zoneGSPhong_TinhTrang label").each(function () { $(this).toggleClass("on", $(this).find("input")[0].checked); });
        var bad = $("#zoneGSPhong_TinhTrang label.on.bad").length > 0;
        $("#lblGSPhong_GhiChuGoiY").text(bad ? '(nên mô tả rõ bất thường)' : '(không bắt buộc)').css('color', bad ? '#c2560c' : '');
        var bSV = this.dsTinhTrangChon().some(function (x) { return x.MA == 'SVVIPHAM'; });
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
        $("#lblGSPhong_TabBB, #lblGSPhong_TabKS").text('0');
        me.strLocKS = '';
        $("#txtGSPKS_Tim").val('');
        $("#zoneGSPKS_Tab button").removeClass("on").first().addClass("on");
        $("#tblGSPKS_SV tbody").html('<tr><td colspan="5" class="gs-mo" style="text-align:center;padding:28px"><i class="fa fa-spinner fa-spin"></i> Đang tải danh sách sinh viên…</td></tr>');
        $("#txtGSPKS_SoLuong").val($("#txtGS_SoKS").val() || '3');
        me.chuyenTab(me.strTabMo || 'bb');
        me.strTabMo = '';
        $("#modalGSPhong").modal("show");
        me.getDetail_Phong();
    },

    getDetail_Phong: function () {
        var me = this;
        GSThi.goi('LayTTPhongThi', { 'strThi_DanhSachThi_Id': me.strPhong_Id }, function (ds) {
            var tt = (ds.rsThongTin || [])[0] || {};
            me.ttPhong = tt;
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
                + o('Hình thức thi', GSThi.esc(tt.TENHINHTHUCTHI || '—'))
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
            me.dtKS = dt || [];
            me.dtSVPhong = me.dtKS.filter(function (e) { return e.QLSV_NGUOIHOC_ID; });
            me.genTable_KS();
        });
    },

    /*------------------------------------------
    --Discription: Tab trong popup phong (bien ban / khao sat SV)
    -------------------------------------------*/
    chuyenTab: function (strTab) {
        var ks = strTab === 'ks';
        $("#zoneGSPhong_Tab button").each(function () {
            var on = this.getAttribute("data-tab") === strTab;
            $(this).toggleClass("on", on).attr("aria-selected", on ? "true" : "false");
        });
        $("#paneGSPhong_BB").toggle(!ks);
        $("#paneGSPhong_KS").toggle(ks);
        $("#modalGSPhong .gs-chi-ks").toggle(ks);
        $("#modalGSPhong .gs-chi-bb").not("#btnGSPhong_Huy").toggle(!ks);
        $("#btnGSPhong_Huy").toggle(!ks && !!this.strBienBan_Id);
    },

    dtKS: [],
    strLocKS: '',

    genTable_KS: function () {
        var me = this, dt = me.dtKS || [];
        var iChon = 0, iTL = 0;
        dt.forEach(function (e) { if (e.DACHON == 1) { iChon++; if (e.TRANGTHAI == 1) iTL++; } });
        $("#lblGSPKS_SoSV, #lblGSPKS_TabTat").text(dt.length);
        $("#lblGSPKS_SoChon, #lblGSPKS_TabChon").text(iChon);
        $("#lblGSPKS_TabChua").text(dt.length - iChon);
        $("#lblGSPKS_SoTL").text(iTL + (iChon ? '/' + iChon : ''));
        $("#lblGSPhong_TabKS").text(iChon ? iTL + '/' + iChon : '0');
        var q = GSThi.boDau($.trim($("#txtGSPKS_Tim").val() || ''));
        var html = '', n = 0;
        dt.forEach(function (e) {
            if (me.strLocKS !== '' && String(e.DACHON) !== me.strLocKS) return;
            if (q && GSThi.boDau((e.MASINHVIEN || '') + ' ' + (e.HOTEN || '')).indexOf(q) < 0) return;
            n++;
            var chon = e.DACHON == 1, tl = e.TRANGTHAI == 1;
            var tt = !chon ? '<span class="gs-mo">—</span>'
                : (tl ? '<span class="gs-nhan n-luc"><i class="fa fa-check"></i> Đã trả lời</span>' + (e.NGAYTRALOI_HIENTHI ? '<div class="gs-mo" style="font-size:11.5px;margin-top:2px">' + GSThi.esc(e.NGAYTRALOI_HIENTHI) + '</div>' : '')
                    : '<span class="gs-nhan n-cam">Chờ trả lời</span>');
            var nut = !chon ? '<button type="button" class="gs-nut gs-nut-nho gs-nut-chon btnChonKS" data-sv="' + GSThi.esc(e.QLSV_NGUOIHOC_ID) + '"><i class="fa fa-plus"></i> Chọn</button>'
                : (tl ? '<span class="gs-mo" style="font-size:12px">Đã khóa</span>' : '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho btnXoaKS" data-id="' + GSThi.esc(e.ID) + '"><i class="fa fa-times"></i> Bỏ chọn</button>');
            html += '<tr' + (chon ? ' class="gs-dong-chon"' : '') + '><td class="gs-mo">' + n + '</td>'
                + '<td><div class="gs-sv"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(e.HOTEN || '')) + '</span><span><b>' + GSThi.esc(e.HOTEN || '') + '</b><small>' + GSThi.esc(e.MASINHVIEN || '') + '</small></span></div></td>'
                + '<td>' + tt + '</td>'
                + '<td style="text-align:center">' + (e.SOCAUBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + e.SOCAUBATTHUONG + '</span>' : (tl ? '0' : '')) + '</td>'
                + '<td style="text-align:right;white-space:nowrap">' + nut + '</td></tr>';
        });
        var trong = dt.length ? '<i class="fa fa-search"></i> Không có sinh viên khớp bộ lọc.' : '<i class="fa fa-user-o"></i> Phòng thi chưa có danh sách sinh viên.';
        $("#tblGSPKS_SV tbody").html(html || '<tr><td colspan="5"><div class="gs-trong-nho">' + trong + '</div></td></tr>');
    },

    save_ChonKS: function (strSV, btn) {
        var me = this;
        $(btn).prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i>');
        GSThi.goi('Them_Thi_GiamSat_KhaoSat_SV', { 'strThi_DanhSachThi_Id': me.strPhong_Id, 'strQLSV_NguoiHoc_Id': strSV }, function () { me.getList_SVPhong(); },
            function (strLoi) { edu.system.alert(GSThi.loi(strLoi), "w"); me.getList_SVPhong(); });
    },

    delete_KS: function (strId) {
        var me = this;
        GSThi.xacNhan("Bỏ chọn sinh viên này khỏi khảo sát?", function () {
            GSThi.goi('Xoa_Thi_GiamSat_KhaoSat_SV', { 'strId': strId }, function () { me.getList_SVPhong(); });
        });
    },

    /*------------------------------------------
    --Discription: Chon ngau nhien SV khao sat (strPhong_Id null = cac phong dang loc)
    -------------------------------------------*/
    chonNgauNhien: function (strPhong_Id) {
        var me = this;
        var strSL = $.trim($(strPhong_Id ? "#txtGSPKS_SoLuong" : "#txtGS_SoKS").val());
        if (!/^\d+$/.test(strSL) || parseInt(strSL, 10) < 1 || parseInt(strSL, 10) > 100) { edu.system.alert("Số SV khảo sát phải là số từ 1 đến 100."); return; }
        var strNgay = $.trim($("#txtGS_NgayThi").val());
        if (!strPhong_Id && !GSThi.ngayHopLe(strNgay)) { edu.system.alert("Ngày thi phải có dạng dd/mm/yyyy."); return; }
        if (!strPhong_Id && !strNgay) { edu.system.alert("Chọn ngẫu nhiên cho nhiều phòng cần chọn ngày thi."); return; }
        var loc = strPhong_Id ? { 'strThi_DotThi_Id': '', 'strNgayThi': '', 'strThi_CaThi_Id': '' }
            : { 'strThi_DotThi_Id': $("#dropGS_DotThi").val(), 'strNgayThi': strNgay, 'strThi_CaThi_Id': $("#dropGS_CaThi").val() };
        loc.strThi_DanhSachThi_Id = strPhong_Id || '';
        loc.dSoLuong = parseInt(strSL, 10);
        var strXN = strPhong_Id ? "Chọn ngẫu nhiên bổ sung cho đủ " + strSL + " sinh viên khảo sát của phòng này?"
            : "Chọn ngẫu nhiên " + strSL + " sinh viên khảo sát cho mỗi phòng thi ngày " + strNgay + ($("#dropGS_CaThi").val() ? " (" + $("#dropGS_CaThi option:selected").text() + ")" : " (tất cả ca)")
              + "? Phòng đã đủ số sinh viên sẽ được giữ nguyên.";
        GSThi.xacNhan(strXN, function () {
            GSThi.goi('ChonNgauNhien_KhaoSat_SV', loc, function () {
                edu.system.alert("Đã chọn sinh viên khảo sát.");
                if (strPhong_Id) me.getList_SVPhong(); else me.getList_Phong();
            });
        });
    },

    getList_ViPhamSV: function () {
        var me = this, strPhong = me.strPhong_Id;
        GSThi.goi('LayDSViPhamSV_TheoPhong', { 'strThi_DanhSachThi_Id': strPhong }, function (dt) {
            if (strPhong != me.strPhong_Id) return;
            me.dtVPSV = dt || [];
            me.genList_BienBan(me.dtBB_Tam || [], me.dtVP_Tam || [], me.dtVPSV);
            if (me.strMoSauLuu) { var s = me.strMoSauLuu; me.strMoSauLuu = ''; me.xemBienBan(s); }
        }, function () { me.dtVPSV = []; });
    },

    genList_BienBan: function (dtBB, dtVP, dtSV) {
        var me = this;
        me.dtBienBan = dtBB;
        $("#lblGSPhong_TabBB").text(dtBB.length);
        var html = '';
        dtBB.forEach(function (b) {
            var vps = dtVP.filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == b.ID; });
            var svs = (dtSV || []).filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == b.ID; });
            var laCuaToi = b.CANBOGIAMSAT_ID == edu.system.userId;
            html += '<div class="gs-bb"><div class="gs-bb-dau"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
                + '<span class="gs-nhan ' + (b.BINHTHUONG == 1 ? 'n-luc' : 'n-do') + '">' + GSThi.esc(b.TINHTRANGPHONG_TEN) + '</span>'
                + '<span class="gs-bb-meta"><i class="fa fa-clock-o"></i> ' + GSThi.esc(me.hienThiGio(b.THOIDIEMGIAMSAT)) + ' · <i class="fa fa-user-o"></i> ' + GSThi.esc(b.CANBOGIAMSAT_TEN || b.CANBOGIAMSAT_TAIKHOAN || '') + '</span></div>'
                + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="gs-nut gs-nut-phu gs-nut-nho gs-bb-nut-xem btnXemBB" data-id="' + b.ID + '"><i class="fa fa-file-pdf-o"></i> Xem / In biên bản</button>'
                + (laCuaToi ? '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho btnSuaBB" data-id="' + b.ID + '"><i class="fa fa-pencil"></i> Sửa</button>'
                    + '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho btnXoaBB" data-id="' + b.ID + '"><i class="fa fa-trash-o"></i> Xóa</button>' : '') + '</div>'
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
        this.setTinhTrang(b.DSTINHTRANGPHONG_ID || b.TINHTRANGPHONG_ID);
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
        var dsChon = me.dsTinhTrangChon();
        var objTT = dsChon[0] || {};
        var bCoSVVP = dsChon.some(function (x) { return x.MA == 'SVVIPHAM'; });
        if (objTT.HESO1 == 1 && arrSV.length) {
            edu.system.alert("Có sinh viên vi phạm nhưng tình trạng đang chọn là \"" + objTT.TEN + "\". Vui lòng chọn \"Có sinh viên vi phạm quy chế\" hoặc tình trạng phù hợp.");
            return;
        }
        if (bCoSVVP && !arrSV.length && !me.strBienBan_Id) {
            edu.system.alert("Tình trạng \"" + dsChon.filter(function (x) { return x.MA == 'SVVIPHAM'; })[0].TEN + "\": vui lòng chọn ít nhất một sinh viên vi phạm ở bước 4.");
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
            me.strMoSauLuu = strBB_Id;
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
        GSThi.xacNhan("Xóa sinh viên vi phạm này khỏi biên bản?", function () {
            GSThi.goi('Xoa_Thi_GiamSat_ViPhamSV', { 'strId': strId }, function () { me.getDetail_Phong(); });
        });
    },

    /*------------------------------------------
    --Discription: Bien ban dang van ban A4 -> xem, in / luu PDF, tai Word
    -------------------------------------------*/
    taoBienBan: function (strId) {
        var me = this, e = GSThi.esc;
        var b = (me.dtBienBan || []).find(function (x) { return x.ID == strId; });
        if (!b) return '';
        var tt = me.ttPhong || {};
        var vps = (me.dtVP_Tam || []).filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == strId; });
        var svs = (me.dtVPSV || []).filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == strId; });
        var s = b.THOIDIEMGIAMSAT || '';
        var gio = s.length >= 12 ? s.substr(8, 2) + ' giờ ' + s.substr(10, 2) : '';
        var ngay = s.length >= 8 ? s.substr(6, 2) : '...', thang = s.length >= 8 ? s.substr(4, 2) : '...', nam = s.length >= 8 ? s.substr(0, 4) : '......';
        var o = function (v) { return v ? e(v) : '<span class="cham">……………………</span>'; };
        var arrTTBB = String(b.DSTINHTRANGPHONG_ID || b.TINHTRANGPHONG_ID || '').split(',');
        var dsTT = (me.dtTinhTrang || []).map(function (x) {
            return '<span class="tt"><span class="hop">' + (arrTTBB.indexOf(String(x.ID)) >= 0 ? '&#10004;' : '') + '</span> ' + e(x.TEN) + '</span>';
        }).join('');
        var bang = function (cot, dong, trong) {
            if (!dong.length) return '<p class="trong">' + trong + '</p>';
            return '<table class="bang"><thead><tr>' + cot.map(function (c) { return '<th' + (c[1] ? ' style="width:' + c[1] + '"' : '') + '>' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>'
                + dong.map(function (d) { return '<tr>' + d.map(function (x, i) { return '<td' + (i === 0 ? ' class="giua"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
        };
        // Ten that cua can bo giam sat; tai khoan chua khai ho ten (ten = ma tai khoan) thi de trong cho ky tay
        var tenGS = $.trim(b.CANBOGIAMSAT_TEN || '');
        if (tenGS === $.trim(b.CANBOGIAMSAT_TAIKHOAN || '')) tenGS = '';
        var ky = [{ c: 'CÁN BỘ GIÁM SÁT', t: tenGS }];
        (me.dtCBCT || []).slice(0, 2).forEach(function (c, i) { ky.push({ c: 'CÁN BỘ COI THI ' + (i + 1), t: c.HOTEN || '' }); });
        var htmlKy = '<table class="ky"><tr>' + ky.map(function (k) {
            return '<td style="width:' + Math.floor(100 / ky.length) + '%"><b>' + k.c + '</b><br/><i>(Ký, ghi rõ họ tên)</i><div class="cho-ky"></div>' + (k.t ? '<b>' + e(k.t) + '</b>' : '<span class="cham">……………………………</span>') + '</td>';
        }).join('') + '</tr></table>';
        var body = ''
            + '<table class="dau"><tr>'
            + '<td style="width:44%"><div>' + e(GSThi.tenTruong) + '</div><div><b>' + e(GSThi.tenDonVi) + '</b></div><div class="gach"></div></td>'
            + '<td><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b></div><div><b>Độc lập - Tự do - Hạnh phúc</b></div><div class="gach dai"></div>'
            + '<div class="ngay"><i>' + e(GSThi.diaDanh) + ', ngày ' + ngay + ' tháng ' + thang + ' năm ' + nam + '</i></div></td>'
            + '</tr></table>'
            + '<h1>BIÊN BẢN GIÁM SÁT PHÒNG THI</h1>'
            + '<div class="phu">' + o(tt.TENDOTTHI) + '</div>'
            + '<p>Vào lúc <b>' + (gio || '……') + '</b> ngày <b>' + ngay + '/' + thang + '/' + nam + '</b>, cán bộ giám sát <b>' + o(tenGS) + '</b> đã tiến hành giám sát phòng thi với các thông tin sau:</p>'
            + '<h2>I. THÔNG TIN PHÒNG THI</h2>'
            + '<table class="tt2">'
            + '<tr><td class="k">Học phần:</td><td colspan="3"><b>' + o(tt.TENHOCPHAN) + '</b>' + (tt.MAHOCPHAN ? ' (' + e(tt.MAHOCPHAN) + ')' : '') + '</td></tr>'
            + (tt.TENLOPHOCPHAN ? '<tr><td class="k">Lớp học phần:</td><td colspan="3">' + e(tt.TENLOPHOCPHAN) + '</td></tr>' : '')
            + '<tr><td class="k">Ngày thi:</td><td>' + o(tt.NGAYTHI) + '</td><td class="k">Ca thi:</td><td>' + o(tt.TENCATHI) + (tt.THOIGIAN ? ' (' + e(tt.THOIGIAN) + ')' : '') + '</td></tr>'
            + '<tr><td class="k">Phòng thi:</td><td>' + o(tt.TENPHONGHOC || tt.MAPHONGHOC) + '</td><td class="k">Tòa nhà:</td><td>' + o(tt.TENTOANHA) + '</td></tr>'
            + '<tr><td class="k">Mã danh sách thi:</td><td colspan="3">' + o(tt.MADANHSACHTHI) + '</td></tr>'
            + '<tr><td class="k">Số SV theo danh sách:</td><td><b>' + (tt.SOSV || 0) + '</b></td><td class="k">Số SV có mặt:</td><td><b>' + (b.SOSVCOMAT != null ? b.SOSVCOMAT : '……') + '</b>'
            + (b.SOSVCOMAT != null && tt.SOSV ? ' &nbsp;(vắng: ' + Math.max(0, tt.SOSV - b.SOSVCOMAT) + ')' : '') + '</td></tr>'
            + '<tr><td class="k">Cán bộ coi thi:</td><td colspan="3">' + ((me.dtCBCT || []).length ? me.dtCBCT.map(function (c, i) { return (i + 1) + '. ' + e(c.HOTEN) + (c.TAIKHOAN ? ' (' + e(c.TAIKHOAN) + ')' : ''); }).join('; ') : '<i>Chưa phân cán bộ coi thi</i>') + '</td></tr>'
            + '</table>'
            + '<h2>II. TÌNH TRẠNG PHÒNG THI</h2>'
            + '<div class="dstt">' + dsTT + '</div>'
            + '<p><b>Ghi chú / mô tả:</b> ' + (b.GHICHU ? e(b.GHICHU) : '<span class="cham">……………………………………………………………………………</span>') + '</p>'
            + '<h2>III. CÁN BỘ COI THI VI PHẠM</h2>'
            + bang([['STT', '42px'], ['Cán bộ coi thi', '30%'], ['Hình thức vi phạm', '32%'], ['Mô tả', '']],
                vps.map(function (v, i) { return [i + 1, '<b>' + e(v.CANBOCOITHI_TEN || '') + '</b>', e(v.LOAIVIPHAM_TEN || ''), e(v.MOTA || '')]; }), 'Không có cán bộ coi thi vi phạm.')
            + '<h2>IV. SINH VIÊN VI PHẠM QUY CHẾ THI</h2>'
            + bang([['STT', '42px'], ['Mã sinh viên', '16%'], ['Họ và tên', '24%'], ['Hình thức vi phạm', '28%'], ['Mô tả', '']],
                svs.map(function (v, i) { return [i + 1, e(v.MASINHVIEN || ''), '<b>' + e(v.HOTEN || '') + '</b>', e(v.LOAIVIPHAM_TEN || ''), e(v.MOTA || '')]; }), 'Không có sinh viên vi phạm quy chế thi.')
            + '<p style="margin-top:10px">Biên bản được lập xong vào lúc ' + (gio || '……') + ' cùng ngày, các bên đã thống nhất nội dung trên.</p>'
            + htmlKy
            + '<div class="chan">In từ hệ thống quản lý đào tạo lúc ' + GSThi.homNay() + ' ' + new Date().toTimeString().substr(0, 5) + ' · Mã biên bản: ' + e(String(b.ID).substr(0, 8)) + '</div>';
        var css = ''
            + '@page{size:A4;margin:18mm 15mm 18mm 22mm}'
            + 'body{font-family:"Times New Roman",Times,serif;font-size:13pt;line-height:1.45;color:#000;margin:0}'
            + '.trang{background:#fff}'
            + 'table{border-collapse:collapse;width:100%}'
            + '.dau td{text-align:center;vertical-align:top;font-size:12.5pt;line-height:1.35}'
            + '.gach{width:38%;margin:3px auto 0;border-top:1px solid #000}.gach.dai{width:55%}'
            + '.ngay{margin-top:8px;font-size:12.5pt}'
            + 'h1{text-align:center;font-size:16pt;margin:22px 0 2px;letter-spacing:.3px}'
            + '.phu{text-align:center;font-style:italic;margin-bottom:12px}'
            + 'h2{font-size:13pt;margin:14px 0 6px}'
            + 'p{margin:6px 0;text-align:justify}'
            + '.tt2 td{padding:3px 4px;vertical-align:top}.tt2 .k{white-space:nowrap;width:1%;padding-right:10px}'
            + '.dstt{display:flex;flex-wrap:wrap;gap:4px 22px;margin:4px 0 6px}.tt{white-space:nowrap}'
            + '.hop{display:inline-block;width:14px;height:14px;border:1px solid #000;text-align:center;line-height:13px;font-size:11pt;vertical-align:-2px}'
            + '.bang th,.bang td{border:1px solid #000;padding:4px 6px;font-size:12pt;vertical-align:top}.bang th{background:#f2f2f2;text-align:center}.giua{text-align:center}'
            + '.trong{font-style:italic}'
            + '.cham{color:#555}'
            + '.ky{margin-top:22px;page-break-inside:avoid}.ky td{text-align:center;vertical-align:top;font-size:12.5pt}.cho-ky{height:80px}'
            + '.chan{margin-top:26px;font-size:9.5pt;color:#555;border-top:1px dashed #aaa;padding-top:4px}';
        return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bien ban giam sat phong thi</title><style>' + css + '</style><style id="gs-xem">@media screen{html{background:#e5e7eb;-webkit-text-size-adjust:100%}body{padding:0}.trang{width:210mm;min-height:297mm;margin:0 auto;padding:18mm 15mm 18mm 22mm;box-sizing:border-box;box-shadow:0 4px 18px rgba(0,0,0,.18)}}'
            // Dien thoai: trang co theo be rong khung, chu nho lai, khong bi cat ngang
            + (me.laDienThoai() ? '@media screen{' : '@media screen and (max-width:820px){') + 'html{background:#fff}body{font-size:11.5pt}.trang{width:auto;min-height:0;padding:14px 12px 20px;box-shadow:none}'
            + 'h1{font-size:14pt;margin-top:14px}.dau td,.ngay{font-size:10.5pt}.dau td{display:block;width:auto!important}.dau td+td{margin-top:8px}'
            + '.tt2 .k{white-space:normal;width:34%}.dstt{gap:4px 14px}.tt{white-space:normal}'
            + '.bang{display:block;overflow-x:auto;-webkit-overflow-scrolling:touch}.bang th,.bang td{font-size:10.5pt;padding:3px 4px}.ky td{font-size:11pt}}</style></head><body><div class="trang">' + body + '</div></body></html>';
    },

    // iPhone tu noi iframe theo noi dung nen media query trong iframe khong dung -> xet theo man hinh cha
    laDienThoai: function () { return Math.min(window.innerWidth || 9999, (window.screen && window.screen.width) || 9999) <= 820; },

    // Phong to / thu nho noi dung bien ban (dien thoai khong pinch-zoom trong iframe duoc)
    zoomBienBan: function (d) {
        this.bbZoom = d === 0 ? 1 : Math.max(0.6, Math.min(2.5, Math.round(((this.bbZoom || 1) + d) * 10) / 10));
        $("#lblGSBB_Zoom").text(Math.round(this.bbZoom * 100) + '%');
        try {
            var t = document.getElementById("ifrGSBB").contentWindow.document.querySelector(".trang");
            if (t) t.style.zoom = this.bbZoom;
        } catch (ex) { }
    },

    xemBienBan: function (strId) {
        var me = this;
        var html = me.taoBienBan(strId);
        if (!html) return;
        var b = (me.dtBienBan || []).find(function (x) { return x.ID == strId; }) || {};
        var tt = me.ttPhong || {};
        me.strBBXem = strId;
        me.htmlBBXem = html;
        $("#lblGSBB_TieuDe").text('Biên bản giám sát · Phòng ' + (tt.TENPHONGHOC || tt.MAPHONGHOC || ''));
        $("#zoneGSBB_Chip").html('<span class="' + (b.BINHTHUONG == 1 ? '' : '') + '"><i class="fa fa-clipboard"></i> ' + GSThi.esc(b.TINHTRANGPHONG_TEN || '') + '</span>'
            + '<span><i class="fa fa-clock-o"></i> ' + GSThi.esc(me.hienThiGio(b.THOIDIEMGIAMSAT)) + '</span>');
        $("#modalGSBB").modal("show");
        var f = document.getElementById("ifrGSBB");
        me.bbZoom = 1; $("#lblGSBB_Zoom").text('100%');
        f.srcdoc = html;
    },

    tenFileBB: function () {
        var tt = this.ttPhong || {};
        var b = (this.dtBienBan || []).find(function (x) { return x.ID == this.strBBXem; }, this) || {};
        return ('BienBanGiamSat_' + (tt.TENPHONGHOC || tt.MAPHONGHOC || 'Phong') + '_' + String(b.THOIDIEMGIAMSAT || '').substr(0, 12))
            .replace(/[\\\/:*?"<>|\s()]+/g, '_');
    },

    inBienBan: function () {
        var f = document.getElementById("ifrGSBB");
        if (!f || !f.contentWindow) return;
        var doc = f.contentWindow.document, cu = doc.title;
        doc.title = this.tenFileBB();
        f.contentWindow.focus();
        f.contentWindow.print();
        setTimeout(function () { doc.title = cu; }, 1000);
    },

    taiWord: function () {
        if (!this.htmlBBXem) return;
        var html = this.htmlBBXem.replace('<html>', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">')
            .replace(/<style id="gs-xem">[\s\S]*?<\/style>/, '');
        var blob = new Blob(['\ufeff', html], { type: 'application/msword' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = this.tenFileBB() + '.doc';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },

    delete_BienBan: function (strId) {
        var me = this;
        GSThi.xacNhan("Xóa biên bản này (kèm các vi phạm đã ghi)?", function () {
            GSThi.goi('Xoa_Thi_GiamSat_BienBan', { 'strId': strId }, function () {
                edu.system.alert("Đã xóa biên bản.");
                if (me.strBienBan_Id == strId) me.rewrite();
                me.getDetail_Phong();
            });
        });
    },

    delete_ViPham: function (strId) {
        var me = this;
        GSThi.xacNhan("Xóa vi phạm này?", function () {
            GSThi.goi('Xoa_Thi_GiamSat_ViPhamCBCT', { 'strId': strId }, function () { me.getDetail_Phong(); });
        });
    }
};
