/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Trang Khao sat sinh vien (PKG_THI_GIAMSAT): 1. chon SV, 2. ket qua tra loi, 3. mau phieu, 4. mau bao cao
----------------------------------------------*/
function GSKhaoSat() { };
GSKhaoSat.prototype = {
    dtPhong: [],
    strPhong_Id: '',
    strTab: 'chon',
    daTai: {},

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        if (edu.system.pickerdate) edu.system.pickerdate();
        $("#zoneKS_TrangTab").delegate("button", "click", function () { me.chuyenTab(this.getAttribute("data-tab")); });
        // Can bo giam sat theo dot: khong sua mau phieu / cau hinh bao cao (chi phong khao thi)
        GSThi.hienPhamVi("gsKhaoSat");
        GSThi.layQuyen(function (q) {
            if (q.laQuanLy) return;
            $('#zoneKS_TrangTab button[data-tab="mau"], #zoneKS_TrangTab button[data-tab="bc"]').remove();
        });

        // 1. Chon SV
        $("#txtKS_NgayThi").val(GSThi.homNay());
        GSThi.loadDotThi("dropKS_DotThi", function (dt) {
            me.dtDotThi = dt || [];
            me.loadCaThi(); me.getList_Phong();
        });
        $("#dropKS_DotThi").change(function () { me.loadCaThi(); });
        $("#txtKS_NgayThi").change(function () { me.danhDauNgayNhanh(); me.loadCaThi(); });
        $("#btnKS_Xem").click(function () { me.getList_Phong(); });
        $("#btnKS_Chon").click(function () { me.chonNgauNhien(null); });
        $("#btnKS_Excel").click(function () {
            var tt = [];
            if ($("#dropKS_DotThi").val()) tt.push('Đợt thi: ' + $("#dropKS_DotThi option:selected").text());
            tt.push('Ngày thi: ' + $("#txtKS_NgayThi").val() + ($("#dropKS_CaThi").val() ? ' · ' + $("#dropKS_CaThi option:selected").text() : ''));
            tt.push('Tổng: ' + $("#lblKS_Tong").text() + ' phòng · ' + $("#lblKS_DaChonPhong").text() + ' phòng đã chọn SV · SV được chọn ' + $("#lblKS_SVChon").text() + ' · đã trả lời ' + $("#lblKS_SVTL").text());
            tt.push('Ngày xuất: ' + GSThi.homNay());
            GSThi.xuatChuan({ tieuDe: 'DANH SÁCH PHÒNG THI KHẢO SÁT SINH VIÊN', thongTin: tt, bang: [{ id: 'tblKS_Phong', ten: 'Danh sách phòng thi' }] });
        });
        $("#zoneKS_NgayNhanh").delegate("button", "click", function () {
            $("#txtKS_NgayThi").val(GSThi.ngayLech(parseInt(this.getAttribute("data-lech"), 10)));
            me.danhDauNgayNhanh();
            me.loadCaThi();
            me.getList_Phong();
        });
        $("#tblKS_Phong").delegate("tbody tr[data-id]", "click", function () { me.moPhong(this.getAttribute("data-id")); });
        $("#btnGSKS_ChonPhong").click(function () { me.chonNgauNhien(me.strPhong_Id); });
        $("#tblGSKS_SV").delegate(".btnXoaKS", "click", function () { me.delete_KhaoSat(this.getAttribute("data-id")); });
        $("#tblGSKS_SV").delegate(".btnChonKS", "click", function () { me.save_ChonTay(this.getAttribute("data-sv"), this); });
        $("#txtGSKS_Tim").on("input", function () { me.genTable_SV(); });
        $("#zoneGSKS_Tab").delegate("button", "click", function () {
            $("#zoneGSKS_Tab button").removeClass("on"); $(this).addClass("on");
            me.strLocSV = this.getAttribute("data-loc"); me.genTable_SV();
        });
        $("#modalGSKS").on("hidden.bs.modal", function (e) { if (e.target === this) me.getList_Phong(); });

        // 2. Ket qua
        $("#btnKQ_Xem").click(function () { me.getList_KetQua(); });
        $("#txtKQ_TuKhoa").on("keydown", function (e) { if (e.key === "Enter") me.getList_KetQua(); });
        $("#dropKQ_TrangThai").change(function () { me.getList_KetQua(); });
        $("#zoneKQ_Nhanh").delegate("button", "click", function () {
            $("#zoneKQ_Nhanh button").removeClass("on"); $(this).addClass("on");
            me.datNgayNhanh(this.getAttribute("data-ngay"), "txtKQ_TuNgay", "txtKQ_DenNgay");
            me.getList_KetQua();
        });
        $("#txtKQ_TuNgay, #txtKQ_DenNgay").change(function () { $("#zoneKQ_Nhanh button").removeClass("on"); });
        $("#tblKQ_Phieu").delegate(".btnXemPhieu", "click", function () { me.xemPhieu(this.getAttribute("data-id")); });
        $("#btnKQ_Excel").click(function () { me.xuatExcel_KetQua(); });
        $("#btnKQ_BaoCao").click(function () {
            var strDot = $("#dropKQ_DotThi").val(), strTu = $("#txtKQ_TuNgay").val(), strDen = $("#txtKQ_DenNgay").val();
            me.chuyenTab('bc');
            $("#dropBC_DotThi").val(strDot).trigger("change.select2");
            $("#txtBC_TuNgay").val(strTu);
            $("#txtBC_DenNgay").val(strDen);
            if (me.cfg) me.getBaoCao();
        });

        // 3. Mau phieu
        $("#zoneKSM_DS").delegate(".gs-mau-the", "click", function () { me.chonMau(this.getAttribute("data-id")); });
        $("#btnKSM_Them").click(function () { me.moThemMau(null); });
        $("#btnKSM_SaoChep").click(function () { if (me.strMau_Id) me.moThemMau(me.strMau_Id); });
        $("#btnGSKSM_Luu").click(function () { me.save_ThemMau(); });
        $("#btnKSM_Luu").click(function () { me.save_Mau(); });
        $("#btnKSM_Xoa").click(function () { me.delete_Mau(); });
        $("#btnKSM_GanDot").click(function () { me.save_GanDot(); });
        $("#btnKSM_ThemCau").click(function () { me.moCauHoi(null); });
        $("#zoneKSM_CauHoi").delegate(".btnSuaCH", "click", function () { me.moCauHoi(this.getAttribute("data-id")); });
        $("#zoneKSM_CauHoi").delegate(".btnXoaCH", "click", function () { me.delete_CauHoi(this.getAttribute("data-id")); });
        $("#zoneKSM_CauHoi").delegate(".btnDoiCH", "click", function () { me.doiThuTu(this.getAttribute("data-id"), parseInt(this.getAttribute("data-huong"), 10), this); });
        $("#zoneGSKSCH_Loai").delegate("input", "change", function () { me.hienLoai(); });
        $("#btnGSKSCH_Luu").click(function () { me.save_CauHoi(); });

        // 4. Mau bao cao
        $("#paneKS_bc").delegate("[data-cfg]", "input change", function () { me.docCauHinh(); me.veBaoCao(); });
        $("#btnBC_Luu").click(function () { me.save_CauHinh(); });
        $("#btnBC_MacDinh").click(function () {
            GSThi.xacNhan("Đưa nội dung mẫu báo cáo về mặc định? (chưa lưu cho tới khi bấm Lưu mẫu báo cáo)", function () {
                me.cfg = $.extend({}, me.cfgMacDinh());
                me.ganCauHinh(); me.veBaoCao();
            });
        });
        $("#btnBC_Xem").click(function () { me.getBaoCao(); });
        $("#dropBC_DotThi, #txtBC_TuNgay, #txtBC_DenNgay").change(function () { if (me.cfg) me.getBaoCao(); });
        $("#btnBC_In").click(function () { GSThi.inIframe("ifrBC_Xem", me.tenFileBC()); });
        $("#btnBC_Word").click(function () { GSThi.taiWord(me.htmlBC, me.tenFileBC()); });
    },

    /*------------------------------------------
    --Discription: The trang
    -------------------------------------------*/
    chuyenTab: function (strTab) {
        var me = this;
        me.strTab = strTab;
        $("#zoneKS_TrangTab button").each(function () {
            var on = this.getAttribute("data-tab") === strTab;
            $(this).toggleClass("on", on).attr("aria-selected", on ? "true" : "false");
        });
        ['chon', 'kq', 'mau', 'bc'].forEach(function (t) { $("#paneKS_" + t).toggle(t === strTab); });
        if (me.daTai[strTab]) return;
        me.daTai[strTab] = true;
        if (strTab === 'kq') {
            me.napDotThi("dropKQ_DotThi");
            me.datNgayNhanh('7', "txtKQ_TuNgay", "txtKQ_DenNgay");
            me.getList_KetQua();
        }
        else if (strTab === 'mau') {
            me.napDotThiNhieu();
            me.getList_Mau();
        }
        else if (strTab === 'bc') {
            me.napDotThi("dropBC_DotThi");
            me.datNgayNhanh('30', "txtBC_TuNgay", "txtBC_DenNgay");
            me.getCauHinh(function () { me.getBaoCao(); });
        }
    },

    // Combo dot thi (dung lai danh sach da tai o the 1)
    napDotThi: function (strSelect_Id) {
        var $sel = $("#" + strSelect_Id);
        if ($sel.children().length) return;
        var html = '<option value="">-- Tất cả đợt thi --</option>';
        (this.dtDotThi || []).forEach(function (e) {
            html += '<option value="' + GSThi.esc(e.ID) + '" data-dang="' + (e.DANGDIENRA == 1 ? 1 : 0) + '" data-ngay="'
                + GSThi.esc(e.NGAYBATDAU ? e.NGAYBATDAU + ' – ' + (e.NGAYKETTHUC || '') : '') + '">' + GSThi.esc(e.TENDOTTHI) + '</option>';
        });
        $sel.html(html);
        GSThi.chonTimKiem($sel, 'Gõ tên đợt thi để tìm (không cần dấu)…');
    },

    napDotThiNhieu: function () {
        var $sel = $("#dropKSM_DotThi");
        var html = '';
        (this.dtDotThi || []).forEach(function (e) { html += '<option value="' + GSThi.esc(e.ID) + '">' + GSThi.esc(e.TENDOTTHI) + '</option>'; });
        $sel.html(html);
        if ($.fn.select2) {
            $sel.select2({
                width: '100%', placeholder: 'Chọn các đợt thi dùng mẫu này…', closeOnSelect: false,
                language: { noResults: function () { return 'Không tìm thấy đợt thi'; } },
                matcher: function (p, o) {
                    var q = GSThi.boDau($.trim(p.term || ''));
                    if (!q) return o;
                    var s = GSThi.boDau(o.text);
                    return q.split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; }) ? o : null;
                }
            });
        }
    },

    // n: '0' hom nay, '7', '30' ngay qua, 'tat' bo trong
    datNgayNhanh: function (n, strTu, strDen) {
        if (n === 'tat') { $("#" + strTu).val(''); $("#" + strDen).val(''); return; }
        $("#" + strTu).val(GSThi.ngayLech(-parseInt(n, 10)));
        $("#" + strDen).val(GSThi.homNay());
    },

    // Loc dot/ngay: khong chon dot va khong co tu ngay -> lay tat ca (tu 01/01/2000)
    locNgay: function (strDot, strTu, strDen) {
        var o = { 'strThi_DotThi_Id': $("#" + strDot).val() || '', 'strTuNgay': $.trim($("#" + strTu).val()), 'strDenNgay': $.trim($("#" + strDen).val()) };
        if (!GSThi.ngayHopLe(o.strTuNgay) || !GSThi.ngayHopLe(o.strDenNgay)) { edu.system.alert("Ngày phải có dạng dd/mm/yyyy."); return null; }
        o.tuNgayHienThi = o.strTuNgay; o.denNgayHienThi = o.strDenNgay;
        if (!o.strThi_DotThi_Id && !o.strTuNgay) o.strTuNgay = '01/01/2000';
        return o;
    },

    /*------------------------------------------
    --Discription: 1. Chon SV khao sat
    -------------------------------------------*/
    loadCaThi: function () {
        var strNgay = $("#txtKS_NgayThi").val();
        if (!GSThi.ngayHopLe(strNgay)) return;
        GSThi.loadCaThi("dropKS_CaThi", $("#dropKS_DotThi").val(), strNgay);
    },

    danhDauNgayNhanh: function () {
        var strNgay = $("#txtKS_NgayThi").val();
        $("#zoneKS_NgayNhanh button").each(function () {
            $(this).toggleClass("on", GSThi.ngayLech(parseInt(this.getAttribute("data-lech"), 10)) === strNgay);
        });
    },

    getLoc: function () {
        var strNgay = $.trim($("#txtKS_NgayThi").val());
        if (!GSThi.ngayHopLe(strNgay)) { edu.system.alert("Ngày thi phải có dạng dd/mm/yyyy."); return null; }
        return { 'strThi_DotThi_Id': $("#dropKS_DotThi").val(), 'strNgayThi': strNgay, 'strThi_CaThi_Id': $("#dropKS_CaThi").val() };
    },

    getList_Phong: function () {
        var me = this;
        var loc = me.getLoc();
        if (!loc) return;
        if (!loc.strNgayThi && !loc.strThi_DotThi_Id) { edu.system.alert("Vui lòng chọn đợt thi hoặc ngày thi."); return; }
        loc.strTuKhoa = '';
        $("#tblKS_Phong tbody").html('<tr><td colspan="8" class="so gs-mo" style="padding:28px"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        GSThi.goi('LayDSPhongThi', loc, function (dt) {
            me.dtPhong = dt || [];
            me.genTable_Phong(me.dtPhong);
        });
    },

    genTable_Phong: function (dt) {
        var html = '', iChon = 0, iTL = 0, iPhong = 0;
        dt.forEach(function (e, i) {
            var chon = e.SOSVKHAOSAT || 0, tl = e.SOSVDATRALOI || 0;
            iChon += chon; iTL += tl; if (chon > 0) iPhong++;
            var pt = chon ? Math.round(100 * tl / chon) : 0;
            html += '<tr data-id="' + GSThi.esc(e.ID) + '" style="cursor:pointer" tabindex="0">'
                + '<td class="so gs-mo">' + (i + 1) + '</td>'
                + '<td><b>' + GSThi.esc(e.TENCATHI || '') + '</b><div class="gs-mo" style="font-size:12px">' + GSThi.esc(e.NGAYTHI) + ' · ' + GSThi.esc(e.THOIGIAN) + '</div></td>'
                + '<td><b>' + GSThi.esc(e.TENPHONGHOC || '') + '</b>' + (e.TENTOANHA ? '<div class="gs-mo" style="font-size:12px">' + GSThi.esc(e.TENTOANHA) + '</div>' : '') + '</td>'
                + '<td>' + GSThi.esc(e.TENHOCPHAN || '') + '</td>'
                + '<td class="so">' + (e.SOSV || 0) + '</td>'
                + '<td class="so">' + (chon ? '<span class="gs-nhan n-cam">' + chon + '</span>' : '<span class="gs-mo">—</span>') + '</td>'
                + '<td>' + (chon ? '<div class="gs-tiendo"><div class="gs-tiendo-thanh"><div style="width:' + pt + '%"></div></div><span>' + tl + '/' + chon + '</span></div>' : '<span class="gs-mo">Chưa chọn</span>') + '</td>'
                + '<td class="phai gs-khongxuat"><span style="color:#2457d6;font-weight:600;font-size:13px;white-space:nowrap">Chi tiết <i class="fa fa-angle-right"></i></span></td></tr>';
        });
        $("#tblKS_Phong tbody").html(html || '<tr><td colspan="8"><div class="gs-trong" style="border:0"><i class="fa fa-calendar-o"></i><b>Không có phòng thi</b>Thử chọn ngày hoặc đợt thi khác.</div></td></tr>');
        $("#lblKS_Tong").text(dt.length);
        $("#lblKS_DaChonPhong").text(iPhong);
        $("#lblKS_SVChon").text(iChon);
        $("#lblKS_SVTL").text(iTL);
        $("#barKS_TL").css("width", (iChon ? Math.round(100 * iTL / iChon) : 0) + '%');
    },

    // strPhong_Id null = tat ca phong dang loc
    chonNgauNhien: function (strPhong_Id) {
        var me = this;
        var strSL = $.trim($("#txtKS_SoLuong").val());
        if (!/^\d+$/.test(strSL) || parseInt(strSL, 10) < 1 || parseInt(strSL, 10) > 100) { edu.system.alert("Số SV / phòng phải là số từ 1 đến 100."); return; }
        var loc = strPhong_Id ? { 'strThi_DotThi_Id': '', 'strNgayThi': '', 'strThi_CaThi_Id': '' } : me.getLoc();
        if (!loc) return;
        if (!strPhong_Id && !loc.strNgayThi) { edu.system.alert("Chọn ngẫu nhiên cho nhiều phòng cần chọn ngày thi."); return; }
        loc.strThi_DanhSachThi_Id = strPhong_Id || '';
        loc.dSoLuong = parseInt(strSL, 10);
        var strXN = strPhong_Id ? "Chọn bổ sung cho đủ " + strSL + " SV của phòng này?"
            : "Chọn ngẫu nhiên " + strSL + " SV cho mỗi phòng thi ngày " + loc.strNgayThi + ($("#dropKS_CaThi").val() ? " (ca đang chọn)" : " (tất cả ca)") + "?";
        GSThi.xacNhan(strXN, function () {
            GSThi.goi('ChonNgauNhien_KhaoSat_SV', loc, function () {
                edu.system.alert("Đã chọn sinh viên khảo sát.");
                if (strPhong_Id) me.getList_SV(); else me.getList_Phong();
            });
        });
    },

    dtSV: [],
    strLocSV: '',

    moPhong: function (strId) {
        var e = this.dtPhong.find(function (x) { return x.ID == strId; }) || {};
        this.strPhong_Id = strId;
        this.dtSV = [];
        this.strLocSV = '';
        $("#txtGSKS_Tim").val('');
        $("#zoneGSKS_Tab button").removeClass("on").first().addClass("on");
        $("#lblGSKS_TieuDe").text('Phòng ' + (e.TENPHONGHOC || ''));
        var chip = '';
        if (e.NGAYTHI) chip += '<span><i class="fa fa-calendar-o"></i>' + GSThi.esc(e.NGAYTHI) + '</span>';
        if (e.TENCATHI) chip += '<span><i class="fa fa-th-list"></i>' + GSThi.esc(e.TENCATHI) + '</span>';
        if (e.THOIGIAN) chip += '<span><i class="fa fa-clock-o"></i>' + GSThi.esc(e.THOIGIAN) + '</span>';
        if (e.TENHOCPHAN) chip += '<span><i class="fa fa-book"></i>' + GSThi.esc(e.TENHOCPHAN) + '</span>';
        $("#zoneGSKS_Chip").html(chip);
        $("#tblGSKS_SV tbody").html('<tr><td colspan="5" class="gs-mo" style="text-align:center;padding:28px"><i class="fa fa-spinner fa-spin"></i> Đang tải danh sách sinh viên…</td></tr>');
        $("#modalGSKS").modal("show");
        this.getList_SV();
    },

    getList_SV: function () {
        var me = this;
        GSThi.goi('LayDSKhaoSat_SV_TheoPhong', { 'strThi_DanhSachThi_Id': this.strPhong_Id }, function (dt) {
            me.dtSV = dt || [];
            me.genTable_SV();
        });
    },

    genTable_SV: function () {
        var me = this, dt = me.dtSV;
        var iChon = 0, iTL = 0;
        dt.forEach(function (e) { if (e.DACHON == 1) { iChon++; if (e.TRANGTHAI == 1) iTL++; } });
        $("#lblGSKS_SoSV, #lblGSKS_TabTat").text(dt.length);
        $("#lblGSKS_SoChon, #lblGSKS_TabChon").text(iChon);
        $("#lblGSKS_TabChua").text(dt.length - iChon);
        $("#lblGSKS_SoTL").text(iTL + (iChon ? '/' + iChon : ''));
        var q = GSThi.boDau($.trim($("#txtGSKS_Tim").val() || ''));
        var html = '', n = 0;
        dt.forEach(function (e) {
            if (me.strLocSV !== '' && String(e.DACHON) !== me.strLocSV) return;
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
        $("#tblGSKS_SV tbody").html(html || '<tr><td colspan="5"><div class="gs-trong-nho">' + trong + '</div></td></tr>');
    },

    save_ChonTay: function (strSV, btn) {
        var me = this;
        $(btn).prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i>');
        GSThi.goi('Them_Thi_GiamSat_KhaoSat_SV', { 'strThi_DanhSachThi_Id': me.strPhong_Id, 'strQLSV_NguoiHoc_Id': strSV }, function () { me.getList_SV(); },
            function (strLoi) { edu.system.alert(GSThi.loi(strLoi), "w"); me.getList_SV(); });
    },

    delete_KhaoSat: function (strId) {
        var me = this;
        GSThi.xacNhan("Bỏ chọn sinh viên này khỏi khảo sát?", function () {
            GSThi.goi('Xoa_Thi_GiamSat_KhaoSat_SV', { 'strId': strId }, function () { me.getList_SV(); });
        });
    },

    /*------------------------------------------
    --Discription: 2. Ket qua tra loi
    -------------------------------------------*/
    dtKQ: [],

    getList_KetQua: function () {
        var me = this;
        var o = me.locNgay("dropKQ_DotThi", "txtKQ_TuNgay", "txtKQ_DenNgay");
        if (!o) return;
        me.locKQ = o;
        $("#tblKQ_Phieu tbody").html('<tr><td colspan="9" class="so gs-mo" style="padding:28px;text-align:center"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        GSThi.goi('LayDSKetQuaKhaoSat', {
            'strThi_DotThi_Id': o.strThi_DotThi_Id, 'strTuNgay': o.strTuNgay, 'strDenNgay': o.strDenNgay,
            'strTrangThai': $("#dropKQ_TrangThai").val(), 'strTuKhoa': $.trim($("#txtKQ_TuKhoa").val())
        }, function (dt) {
            me.dtKQ = dt || [];
            me.genTable_KetQua();
        }, function (strLoi) {
            $("#tblKQ_Phieu tbody").html('<tr><td colspan="9"><div class="gs-trong-nho" style="color:#c62828"><i class="fa fa-exclamation-circle"></i> ' + GSThi.esc(GSThi.loi(strLoi)) + '</div></td></tr>');
        });
    },

    genTable_KetQua: function () {
        var dt = this.dtKQ, html = '', iTL = 0, iBT = 0, tong = 0, soDiem = 0;
        dt.forEach(function (e, i) {
            var tl = e.TRANGTHAI == 1;
            if (tl) iTL++;
            if (e.SOCAUBATTHUONG > 0) iBT++;
            if (e.DIEMTB != null && e.DIEMTB !== '') { tong += parseFloat(e.DIEMTB); soDiem++; }
            var tt = tl ? '<span class="gs-nhan n-luc">Đã trả lời</span>' + (e.NGAYTRALOI_HIENTHI ? '<div class="gs-mo" style="font-size:11.5px;margin-top:2px">' + GSThi.esc(e.NGAYTRALOI_HIENTHI) + '</div>' : '')
                : (e.DAKETTHUC == 1 ? '<span class="gs-nhan n-cam">Chờ trả lời</span>' : '<span class="gs-nhan n-xam">Chưa hết ca thi</span>');
            html += '<tr' + (e.SOCAUBATTHUONG > 0 ? ' style="background:#fffafa"' : '') + '>'
                + '<td class="so gs-mo">' + (i + 1) + '</td>'
                + '<td><div class="gs-sv"><span class="gs-avatar">' + GSThi.esc(GSThi.vietTat(e.HOTEN || '')) + '</span><span><b>' + GSThi.esc(e.HOTEN || '') + '</b><small>' + GSThi.esc(e.MASINHVIEN || '') + '</small></span></div></td>'
                + '<td><b>' + GSThi.esc(e.NGAYTHI || '') + '</b><div class="gs-mo" style="font-size:12px">' + GSThi.esc(e.TENCATHI || '') + '</div></td>'
                + '<td>' + GSThi.esc(e.TENPHONGHOC || '') + (e.SOBIENBAN > 0 ? '<div class="gs-mo" style="font-size:12px"><i class="fa fa-clipboard"></i> ' + e.SOBIENBAN + ' biên bản</div>' : '') + '</td>'
                + '<td>' + GSThi.esc(e.TENHOCPHAN || '') + (e.TENMAU ? '<div class="gs-mo" style="font-size:12px"><i class="fa fa-list-alt"></i> ' + GSThi.esc(e.TENMAU) + '</div>' : '') + '</td>'
                + '<td>' + tt + '</td>'
                + '<td class="so">' + (e.SOCAUBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + e.SOCAUBATTHUONG + '</span>' : (tl ? '0' : '<span class="gs-mo">—</span>')) + '</td>'
                + '<td class="so">' + (e.DIEMTB != null && e.DIEMTB !== '' ? '<b>' + (+e.DIEMTB).toFixed(2) + '</b>' : '<span class="gs-mo">—</span>') + '</td>'
                + '<td class="phai gs-khongxuat">' + (tl ? '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho btnXemPhieu" data-id="' + GSThi.esc(e.ID) + '"><i class="fa fa-eye"></i> Xem phiếu</button>' : '') + '</td></tr>';
        });
        $("#tblKQ_Phieu tbody").html(html || '<tr><td colspan="9"><div class="gs-trong" style="border:0"><i class="fa fa-inbox"></i><b>Không có phiếu khảo sát</b>Thử chọn khoảng ngày rộng hơn hoặc đợt thi khác.</div></td></tr>');
        $("#lblKQ_Phieu").text(dt.length);
        $("#lblKQ_TraLoi").text(iTL + (dt.length ? '/' + dt.length : ''));
        $("#barKQ_TraLoi").css("width", (dt.length ? Math.round(100 * iTL / dt.length) : 0) + '%');
        $("#lblKQ_BatThuong").text(iBT);
        $("#lblKQ_Diem").text(soDiem ? (tong / soDiem).toFixed(2) : '—');
    },

    xemPhieu: function (strId) {
        var e = this.dtKQ.find(function (x) { return x.ID == strId; }) || {};
        $("#lblGSKSP_TieuDe").text(e.HOTEN ? e.HOTEN + ' · ' + (e.MASINHVIEN || '') : 'Phiếu khảo sát');
        $("#zoneGSKSP_Chip").html((e.NGAYTHI ? '<span><i class="fa fa-calendar-o"></i> ' + GSThi.esc(e.NGAYTHI) + '</span>' : '')
            + (e.TENCATHI ? '<span><i class="fa fa-th-list"></i> ' + GSThi.esc(e.TENCATHI) + '</span>' : '')
            + (e.TENPHONGHOC ? '<span><i class="fa fa-building-o"></i> ' + GSThi.esc(e.TENPHONGHOC) + '</span>' : '')
            + (e.NGAYTRALOI_HIENTHI ? '<span><i class="fa fa-check"></i> Trả lời ' + GSThi.esc(e.NGAYTRALOI_HIENTHI) + '</span>' : ''));
        $("#zoneGSKSP_NoiDung").html('<div class="gs-trong-nho"><i class="fa fa-spinner fa-spin"></i> Đang tải phiếu…</div>');
        $("#modalGSKSPhieu").modal("show");
        GSThi.goi('LayChiTietPhieuKhaoSat', { 'strThi_GiamSat_KhaoSat_SV_Id': strId }, function (dt) {
            var html = '';
            (dt || []).forEach(function (q, i) {
                var tl;
                if (q.LOAICAUHOI == 1) {
                    tl = q.GIATRI == null || q.GIATRI === '' ? '<span class="gs-mo">Không trả lời</span>'
                        : (q.GIATRI == 1 ? '<span class="gs-nhan ' + (q.BATTHUONG == 1 ? 'n-do' : 'n-chinh') + '">Có</span>' : '<span class="gs-nhan n-xam">Không</span>');
                    if (q.BATTHUONG == 1) tl += ' <span style="color:#c62828;font-size:12.5px;font-weight:600"><i class="fa fa-exclamation-triangle"></i> Bất thường</span>';
                }
                else if (q.LOAICAUHOI == 2) {
                    tl = '<span class="gs-diem">' + [1, 2, 3, 4, 5].map(function (d) { return '<span class="' + (q.GIATRI == d ? 'on' : '') + '">' + d + '</span>'; }).join('') + '</span>';
                    if (q.GIATRI == null || q.GIATRI === '') tl += ' <span class="gs-mo">Không trả lời</span>';
                }
                else tl = q.TRALOI ? '<div class="gs-ykien">' + GSThi.esc(q.TRALOI) + '</div>' : '<span class="gs-mo">Không có ý kiến</span>';
                html += '<div class="gs-pq' + (q.BATTHUONG == 1 ? ' bt' : '') + '"><div class="gs-pq-nd">' + (i + 1) + '. ' + GSThi.esc(q.NOIDUNG) + '</div><div class="gs-pq-tl">' + tl + '</div></div>';
            });
            $("#zoneGSKSP_NoiDung").html(html || '<div class="gs-trong-nho">Phiếu chưa có câu trả lời.</div>');
        });
    },

    xuatExcel_KetQua: function () {
        var o = this.locKQ || {};
        var tt = [];
        if (o.strThi_DotThi_Id) tt.push('Đợt thi: ' + $("#dropKQ_DotThi option:selected").text());
        if (o.tuNgayHienThi || o.denNgayHienThi) tt.push('Ngày thi: ' + (o.tuNgayHienThi || '…') + ' – ' + (o.denNgayHienThi || '…'));
        tt.push('Phiếu: ' + $("#lblKQ_Phieu").text() + ' · đã trả lời ' + $("#lblKQ_TraLoi").text() + ' · báo bất thường ' + $("#lblKQ_BatThuong").text() + ' · điểm TB ' + $("#lblKQ_Diem").text());
        tt.push('Ngày xuất: ' + GSThi.homNay());
        GSThi.xuatChuan({ tieuDe: 'KẾT QUẢ KHẢO SÁT SINH VIÊN SAU CA THI', thongTin: tt, bang: [{ id: 'tblKQ_Phieu', ten: 'Phiếu khảo sát' }] });
    },

    /*------------------------------------------
    --Discription: 3. Mau phieu
    -------------------------------------------*/
    dtMau: [],
    dtCH: [],
    strMau_Id: '',

    // strTenMoi: vua tao mau moi -> chon mau co ten do (tao gan nhat = cuoi danh sach cung trang thai)
    getList_Mau: function (strTenMoi) {
        var me = this;
        GSThi.goi('LayDSMauKhaoSat', {}, function (dt) {
            me.dtMau = dt || [];
            if (strTenMoi) {
                var arr = me.dtMau.filter(function (x) { return x.TEN == strTenMoi; });
                if (arr.length) me.strMau_Id = arr[arr.length - 1].ID;
            }
            if (!me.dtMau.some(function (x) { return x.ID == me.strMau_Id; })) me.strMau_Id = me.dtMau.length ? me.dtMau[0].ID : '';
            me.genList_Mau();
            me.chonMau(me.strMau_Id);
        });
    },

    genList_Mau: function () {
        var me = this;
        var html = me.dtMau.map(function (m) {
            return '<button type="button" class="gs-mau-the' + (m.ID == me.strMau_Id ? ' on' : '') + '" data-id="' + GSThi.esc(m.ID) + '">'
                + '<b>' + GSThi.esc(m.TEN) + '</b>'
                + '<small>' + (m.SOCAUHOI || 0) + ' câu hỏi · ' + (m.SOPHIEUDATRALOI || 0) + '/' + (m.SOPHIEU || 0) + ' phiếu đã trả lời</small>'
                + (m.MACDINH == 1 ? '<span class="gs-nhan n-chinh">Mặc định</span>' : '')
                + (m.TRANGTHAI == 0 ? '<span class="gs-nhan n-xam">Ngừng dùng</span>' : '')
                + (m.DSTENDOTTHI ? '<small title="' + GSThi.esc(m.DSTENDOTTHI) + '"><i class="fa fa-link"></i> ' + GSThi.esc(m.DSTENDOTTHI.length > 80 ? m.DSTENDOTTHI.substr(0, 80) + '…' : m.DSTENDOTTHI) + '</small>' : '')
                + '</button>';
        }).join('');
        $("#zoneKSM_DS").html(html || '<div class="gs-trong-nho"><i class="fa fa-clone"></i> Chưa có mẫu phiếu. Bấm "Thêm mẫu".</div>');
    },

    chonMau: function (strId) {
        var me = this;
        me.strMau_Id = strId || '';
        $("#zoneKSM_DS .gs-mau-the").each(function () { $(this).toggleClass("on", this.getAttribute("data-id") == me.strMau_Id); });
        var m = me.dtMau.find(function (x) { return x.ID == me.strMau_Id; });
        $("#zoneKSM_ChiTiet input, #zoneKSM_ChiTiet textarea, #zoneKSM_ChiTiet select, #zoneKSM_ChiTiet button, #btnKSM_ThemCau").prop("disabled", !m);
        if (!m) {
            $("#lblKSM_Ten").text('Thông tin mẫu');
            $("#txtKSM_Ten, #txtKSM_MoTa").val('');
            $("#zoneKSM_CauHoi").html('<div class="gs-trong-nho">Chưa có mẫu phiếu.</div>');
            $("#lblKSM_SoCau").text(0);
            return;
        }
        $("#lblKSM_Ten").text(m.TEN);
        $("#txtKSM_Ten").val(m.TEN || '');
        $("#txtKSM_MoTa").val(m.MOTA || '');
        $("#chkKSM_MacDinh").prop("checked", m.MACDINH == 1);
        $("#dropKSM_TrangThai").val(String(m.TRANGTHAI == 0 ? 0 : 1));
        $("#dropKSM_DotThi").val(m.DSTHI_DOTTHI_ID ? m.DSTHI_DOTTHI_ID.split(',') : []).trigger("change");
        $("#btnKSM_Xoa").prop("disabled", m.SOPHIEU > 0).attr("title", m.SOPHIEU > 0 ? 'Mẫu đã dùng cho phiếu khảo sát — chuyển sang Ngừng dùng thay vì xóa' : '');
        me.getList_CauHoi();
    },

    getList_CauHoi: function () {
        var me = this, strMau = me.strMau_Id;
        if (!me.dtCH.length) $("#zoneKSM_CauHoi").html('<div class="gs-trong-nho"><i class="fa fa-spinner fa-spin"></i> Đang tải câu hỏi…</div>');
        GSThi.goi('LayDSCauHoi_KS_Mau', { 'strThi_GiamSat_KS_Mau_Id': strMau }, function (dt) {
            if (strMau != me.strMau_Id) return;
            me.dtCH = dt || [];
            me.genList_CauHoi();
        });
    },

    tenLoai: { 1: 'Có / Không', 2: 'Thang điểm 1–5', 3: 'Tự luận' },

    genList_CauHoi: function () {
        var me = this, dt = me.dtCH, n = dt.length;
        $("#lblKSM_SoCau").text(n);
        var html = dt.map(function (q, i) {
            var xem = q.LOAICAUHOI == 1 ? '<span>○ Có</span><span>○ Không</span>'
                : (q.LOAICAUHOI == 2 ? [1, 2, 3, 4, 5].map(function (d) { return '<span>' + d + '</span>'; }).join('') : '<span class="gs-ch-tl">Sinh viên ghi ý kiến…</span>');
            return '<div class="gs-ch">'
                + '<div class="gs-ch-so">' + (i + 1) + '</div>'
                + '<div><div class="gs-ch-nd">' + GSThi.esc(q.NOIDUNG) + '</div>'
                + '<div class="gs-ch-phu"><span class="gs-nhan n-chinh">' + me.tenLoai[q.LOAICAUHOI] + '</span>'
                + (q.BATBUOC == 1 ? '<span class="gs-nhan n-cam">Bắt buộc</span>' : '<span class="gs-nhan n-xam">Không bắt buộc</span>')
                + (q.BATTHUONGKHICO == 1 ? '<span class="gs-nhan n-do">"Có" = bất thường</span>' : '')
                + (q.SOTRALOI > 0 ? '<span class="gs-nhan n-luc">' + q.SOTRALOI + ' trả lời</span>' : '') + '</div>'
                + '<div class="gs-ch-xem">' + xem + '</div></div>'
                + '<div class="gs-ch-nut">'
                + '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho btnDoiCH" data-id="' + GSThi.esc(q.ID) + '" data-huong="-1" title="Lên" aria-label="Chuyển câu lên"' + (i === 0 ? ' disabled' : '') + '><i class="fa fa-arrow-up"></i></button>'
                + '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho btnDoiCH" data-id="' + GSThi.esc(q.ID) + '" data-huong="1" title="Xuống" aria-label="Chuyển câu xuống"' + (i === n - 1 ? ' disabled' : '') + '><i class="fa fa-arrow-down"></i></button>'
                + '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho btnSuaCH" data-id="' + GSThi.esc(q.ID) + '" title="Sửa" aria-label="Sửa câu hỏi"><i class="fa fa-pencil"></i></button>'
                + '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho btnXoaCH" data-id="' + GSThi.esc(q.ID) + '" title="Xóa" aria-label="Xóa câu hỏi"><i class="fa fa-trash-o"></i></button>'
                + '</div></div>';
        }).join('');
        $("#zoneKSM_CauHoi").html(html || '<div class="gs-trong" style="border:0"><i class="fa fa-question-circle-o"></i><b>Mẫu chưa có câu hỏi</b>Bấm "Thêm câu hỏi" để soạn phiếu.</div>');
    },

    moThemMau: function (strSaoChep) {
        var html = '<option value="">— Phiếu trống —</option>' + this.dtMau.map(function (m) { return '<option value="' + GSThi.esc(m.ID) + '">' + GSThi.esc(m.TEN) + '</option>'; }).join('');
        $("#dropGSKSM_SaoChep").html(html).val(strSaoChep || '');
        var m = this.dtMau.find(function (x) { return x.ID == strSaoChep; });
        $("#lblGSKSM_TieuDe").text(m ? 'Sao chép mẫu phiếu' : 'Thêm mẫu phiếu');
        $("#txtGSKSM_Ten").val(m ? m.TEN + ' (bản sao)' : '');
        $("#chkGSKSM_MacDinh").prop("checked", false);
        $("#modalGSKSMau").modal("show");
        setTimeout(function () { $("#txtGSKSM_Ten").trigger("focus"); }, 400);
    },

    save_ThemMau: function () {
        var me = this;
        var strTen = $.trim($("#txtGSKSM_Ten").val());
        if (!strTen) { edu.system.alert("Vui lòng nhập tên mẫu phiếu."); return; }
        var $b = $("#btnGSKSM_Luu").prop("disabled", true);
        GSThi.goi('Them_Thi_GiamSat_KS_Mau', {
            'strTen': strTen, 'strMoTa': '', 'dMacDinh': $("#chkGSKSM_MacDinh").is(":checked") ? 1 : 0, 'strSaoChepTu_Id': $("#dropGSKSM_SaoChep").val() || ''
        }, function () {
            $b.prop("disabled", false);
            $("#modalGSKSMau").modal("hide");
            me.dtCH = [];
            me.getList_Mau(strTen);
        }, function (strLoi) { $b.prop("disabled", false); edu.system.alert(GSThi.loi(strLoi), "w"); });
    },

    save_Mau: function () {
        var me = this;
        var strTen = $.trim($("#txtKSM_Ten").val());
        if (!strTen) { edu.system.alert("Vui lòng nhập tên mẫu phiếu."); return; }
        var $b = $("#btnKSM_Luu").prop("disabled", true);
        GSThi.goi('Sua_Thi_GiamSat_KS_Mau', {
            'strId': me.strMau_Id, 'strTen': strTen, 'strMoTa': $("#txtKSM_MoTa").val(),
            'dMacDinh': $("#chkKSM_MacDinh").is(":checked") ? 1 : 0, 'dTrangThai': parseInt($("#dropKSM_TrangThai").val(), 10)
        }, function () {
            $b.prop("disabled", false);
            edu.system.alert("Đã lưu thông tin mẫu phiếu.");
            me.getList_Mau();
        }, function (strLoi) { $b.prop("disabled", false); edu.system.alert(GSThi.loi(strLoi), "w"); });
    },

    delete_Mau: function () {
        var me = this;
        var m = me.dtMau.find(function (x) { return x.ID == me.strMau_Id; });
        if (!m) return;
        GSThi.xacNhan('Xóa mẫu phiếu "' + m.TEN + '" cùng ' + (m.SOCAUHOI || 0) + ' câu hỏi?', function () {
            GSThi.goi('Xoa_Thi_GiamSat_KS_Mau', { 'strId': m.ID }, function () {
                edu.system.alert("Đã xóa mẫu phiếu.");
                me.strMau_Id = '';
                me.dtCH = [];
                me.getList_Mau();
            });
        });
    },

    save_GanDot: function () {
        var me = this;
        var arr = $("#dropKSM_DotThi").val() || [];
        var $b = $("#btnKSM_GanDot").prop("disabled", true);
        GSThi.goi('Gan_Thi_GiamSat_KS_Mau_DotThi', { 'strThi_GiamSat_KS_Mau_Id': me.strMau_Id, 'strDSThi_DotThi_Id': arr.join(',') }, function () {
            $b.prop("disabled", false);
            edu.system.alert(arr.length ? "Đã áp dụng mẫu cho " + arr.length + " đợt thi." : "Đã bỏ áp dụng mẫu cho các đợt thi.");
            me.getList_Mau();
        }, function (strLoi) { $b.prop("disabled", false); edu.system.alert(GSThi.loi(strLoi), "w"); });
    },

    moCauHoi: function (strId) {
        var q = strId ? this.dtCH.find(function (x) { return x.ID == strId; }) : null;
        this.strCH_Id = q ? q.ID : '';
        $("#lblGSKSCH_TieuDe").text(q ? 'Sửa câu hỏi' : 'Thêm câu hỏi');
        $("#txtGSKSCH_NoiDung").val(q ? q.NOIDUNG : '');
        var loai = q ? String(q.LOAICAUHOI) : '1';
        $("input[name=radGSKSCH_Loai]").prop("disabled", false).filter("[value=" + loai + "]").prop("checked", true);
        var khoa = q && q.SOTRALOI > 0;
        if (khoa) $("input[name=radGSKSCH_Loai]").not(":checked").prop("disabled", true);
        $("#lblGSKSCH_KhoaLoai").toggle(!!khoa);
        $("#chkGSKSCH_BatThuong").prop("checked", q ? q.BATTHUONGKHICO == 1 : false);
        $("#chkGSKSCH_BatBuoc").prop("checked", q ? q.BATBUOC == 1 : true);
        this.hienLoai();
        $("#modalGSKSCH").modal("show");
        setTimeout(function () { $("#txtGSKSCH_NoiDung").trigger("focus"); }, 400);
    },

    hienLoai: function () {
        var loai = $("input[name=radGSKSCH_Loai]:checked").val();
        $("#zoneGSKSCH_Loai label").each(function () { $(this).toggleClass("on", $(this).find("input").is(":checked")); });
        $("#zoneGSKSCH_BT").toggle(loai === '1');
    },

    save_CauHoi: function () {
        var me = this;
        var strND = $.trim($("#txtGSKSCH_NoiDung").val());
        if (!strND) { edu.system.alert("Vui lòng nhập nội dung câu hỏi."); return; }
        var loai = parseInt($("input[name=radGSKSCH_Loai]:checked").val(), 10) || 1;
        var obj = {
            'strNoiDung': strND, 'dLoaiCauHoi': loai,
            'dBatThuongKhiCo': loai === 1 && $("#chkGSKSCH_BatThuong").is(":checked") ? 1 : 0,
            'dBatBuoc': $("#chkGSKSCH_BatBuoc").is(":checked") ? 1 : 0
        };
        var strFunc = me.strCH_Id ? 'Sua_Thi_GiamSat_KS_CauHoi' : 'Them_Thi_GiamSat_KS_CauHoi';
        if (me.strCH_Id) obj.strId = me.strCH_Id; else obj.strThi_GiamSat_KS_Mau_Id = me.strMau_Id;
        var $b = $("#btnGSKSCH_Luu").prop("disabled", true);
        GSThi.goi(strFunc, obj, function () {
            $b.prop("disabled", false);
            $("#modalGSKSCH").modal("hide");
            me.getList_CauHoi();
            me.capNhatSoCau();
        }, function (strLoi) { $b.prop("disabled", false); edu.system.alert(GSThi.loi(strLoi), "w"); });
    },

    // Cap nhat so cau tren the mau ma khong chon lai mau
    capNhatSoCau: function () {
        var me = this;
        GSThi.goi('LayDSMauKhaoSat', {}, function (dt) { me.dtMau = dt || []; me.genList_Mau(); });
    },

    doiThuTu: function (strId, iHuong, btn) {
        var me = this;
        $(btn).prop("disabled", true);
        GSThi.goi('DoiThuTu_Thi_GiamSat_KS_CauHoi', { 'strId': strId, 'dHuong': iHuong }, function () { me.getList_CauHoi(); },
            function (strLoi) { edu.system.alert(GSThi.loi(strLoi), "w"); me.getList_CauHoi(); });
    },

    delete_CauHoi: function (strId) {
        var me = this;
        var q = me.dtCH.find(function (x) { return x.ID == strId; }) || {};
        var strXN = q.SOTRALOI > 0 ? 'Câu hỏi đã có ' + q.SOTRALOI + ' câu trả lời: câu sẽ được ẩn khỏi phiếu, kết quả cũ vẫn giữ trong báo cáo. Tiếp tục?' : 'Xóa câu hỏi này?';
        GSThi.xacNhan(strXN, function () {
            GSThi.goi('Xoa_Thi_GiamSat_KS_CauHoi', { 'strId': strId }, function () { me.getList_CauHoi(); me.capNhatSoCau(); });
        });
    },

    /*------------------------------------------
    --Discription: 4. Mau bao cao (cau hinh JSON luu o THI_GIAMSAT_KS_CAUHINH ma MAUBAOCAO_KHAOSAT)
    -------------------------------------------*/
    MA_CFG: 'MAUBAOCAO_KHAOSAT',

    cfgMacDinh: function () {
        return {
            capTren: GSThi.tenTruong, donVi: GSThi.tenDonVi, diaDanh: GSThi.diaDanh, soHieu: '',
            tieuDe: 'BÁO CÁO KẾT QUẢ KHẢO SÁT SINH VIÊN SAU CA THI',
            moDau: 'Thực hiện kế hoạch giám sát công tác tổ chức thi, {donVi} đã khảo sát ngẫu nhiên sinh viên sau mỗi ca thi {dotThi}. Kết quả tổng hợp như sau:',
            hienPhanBo: 1, hienPhong: 1, hienYKien: 1, ketLuan: '',
            nguoiLapCD: 'NGƯỜI LẬP BÁO CÁO', nguoiLapTen: '', nguoiDuyetCD: 'TRƯỞNG BAN GIÁM SÁT', nguoiDuyetTen: ''
        };
    },

    getCauHinh: function (cb) {
        var me = this;
        var cfg = me.cfgMacDinh();
        GSThi.goi('LayCauHinhKhaoSat', {}, function (dt) {
            var r = (dt || []).find(function (x) { return x.MA == me.MA_CFG; });
            if (r && r.GIATRI) {
                try { cfg = $.extend(cfg, JSON.parse(r.GIATRI)); } catch (e) { }
                $("#lblBC_CapNhat").text(r.NGAYCAPNHAT ? 'Lưu lần cuối: ' + me.hienNgay(r.NGAYCAPNHAT) : '');
            }
            me.cfg = cfg;
            me.ganCauHinh();
            if (cb) cb();
        }, function () { me.cfg = cfg; me.ganCauHinh(); if (cb) cb(); });
    },

    hienNgay: function (s) {
        s = String(s || '');
        return s.length >= 12 ? s.substr(6, 2) + '/' + s.substr(4, 2) + '/' + s.substr(0, 4) + ' ' + s.substr(8, 2) + ':' + s.substr(10, 2) : s;
    },

    ganCauHinh: function () {
        var cfg = this.cfg;
        $("#paneKS_bc [data-cfg]").each(function () {
            var k = this.getAttribute("data-cfg");
            if (this.type === 'checkbox') this.checked = cfg[k] == 1; else $(this).val(cfg[k] == null ? '' : cfg[k]);
        });
    },

    docCauHinh: function () {
        var cfg = this.cfg || this.cfgMacDinh();
        $("#paneKS_bc [data-cfg]").each(function () {
            var k = this.getAttribute("data-cfg");
            cfg[k] = this.type === 'checkbox' ? (this.checked ? 1 : 0) : $(this).val();
        });
        this.cfg = cfg;
    },

    save_CauHinh: function () {
        var me = this;
        me.docCauHinh();
        var s = JSON.stringify(me.cfg);
        if (s.length > 3900) { edu.system.alert("Nội dung mẫu báo cáo quá dài (tối đa khoảng 3.900 ký tự). Hãy rút gọn lời mở đầu hoặc nhận xét."); return; }
        var $b = $("#btnBC_Luu").prop("disabled", true);
        GSThi.goi('Luu_CauHinhKhaoSat', { 'strMa': me.MA_CFG, 'strGiaTri': s }, function () {
            $b.prop("disabled", false);
            $("#lblBC_CapNhat").text('Lưu lần cuối: ' + GSThi.homNay() + ' ' + new Date().toTimeString().substr(0, 5));
            edu.system.alert("Đã lưu mẫu báo cáo — lần sau mở sẽ dùng nội dung này.");
        }, function (strLoi) { $b.prop("disabled", false); edu.system.alert(GSThi.loi(strLoi), "w"); });
    },

    getBaoCao: function () {
        var me = this;
        var o = me.locNgay("dropBC_DotThi", "txtBC_TuNgay", "txtBC_DenNgay");
        if (!o) return;
        o.tenDot = o.strThi_DotThi_Id ? $("#dropBC_DotThi option:selected").text() : '';
        GSThi.goi('LayBaoCaoKhaoSat', { 'strThi_DotThi_Id': o.strThi_DotThi_Id, 'strTuNgay': o.strTuNgay, 'strDenNgay': o.strDenNgay }, function (ds) {
            me.locBC = o;
            me.dsBC = ds || {};
            me.veBaoCao();
        });
    },

    veBaoCao: function () {
        var me = this;
        if (!me.dsBC || !me.cfg) return;
        me.htmlBC = me.taoBaoCao();
        var f = document.getElementById("ifrBC_Xem");
        var y = 0;
        try { y = f.contentWindow ? f.contentWindow.scrollY : 0; } catch (e) { }
        f.onload = function () { try { f.contentWindow.scrollTo(0, y); } catch (e) { } };
        f.srcdoc = me.htmlBC;
    },

    tenFileBC: function () {
        var o = this.locBC || {};
        return GSThi.tenFile('BaoCaoKhaoSat_' + (o.tenDot || ((o.tuNgayHienThi || '') + '_' + (o.denNgayHienThi || ''))).replace(/\//g, ''));
    },

    taoBaoCao: function () {
        var me = this, e = GSThi.esc, cfg = me.cfg, ds = me.dsBC, o = me.locBC || {};
        var tq = (ds.rsTongQuan || [])[0] || {};
        var dsCH = ds.rsCauHoi || [], dsPhong = ds.rsPhong || [], dsYK = ds.rsYKien || [];
        var pt = function (a, b) { return b ? (Math.round(1000 * a / b) / 10).toString().replace('.', ',') + '%' : '—'; };
        var so = function (x) { return x == null || x === '' ? '—' : (+x).toFixed(2).replace('.', ','); };
        var cham = '<span class="cham">……………………</span>';
        var d = new Date();
        var tuNgay = o.tuNgayHienThi || tq.TUNGAY || '', denNgay = o.denNgayHienThi || tq.DENNGAY || '';
        var phamVi = o.tenDot ? o.tenDot : '';
        if (tuNgay || denNgay) phamVi += (phamVi ? ', ' : '') + 'từ ngày ' + (tuNgay || '…') + ' đến ngày ' + (denNgay || '…');
        var moDau = e(cfg.moDau || '').replace(/\{donVi\}/g, e(cfg.donVi || '')).replace(/\{dotThi\}/g, e(o.tenDot ? o.tenDot : (phamVi ? '(' + phamVi + ')' : '')))
            .replace(/\{tuNgay\}/g, e(tuNgay)).replace(/\{denNgay\}/g, e(denNgay)).replace(/\n/g, '<br/>');
        var bang = function (cot, dong, trong) {
            if (!dong.length) return '<p class="trong">' + trong + '</p>';
            return '<table class="bang"><thead><tr>' + cot.map(function (c) { return '<th' + (c[1] ? ' style="width:' + c[1] + '"' : '') + '>' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>'
                + dong.map(function (r) { return '<tr' + (r.bt ? ' class="bt"' : '') + '>' + r.o.map(function (x, i) { return '<td' + (r.giua && r.giua.indexOf(i) >= 0 ? ' class="giua"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
        };
        var muc = 0, la = ['I', 'II', 'III', 'IV', 'V', 'VI'];
        var tieuMuc = function (s) { return '<h2>' + la[muc++] + '. ' + s + '</h2>'; };

        var body = '<table class="dau"><tr>'
            + '<td style="width:44%"><div>' + e(cfg.capTren || '') + '</div><div><b>' + e(cfg.donVi || '') + '</b></div><div class="gach"></div>' + (cfg.soHieu ? '<div class="sohieu">' + e(cfg.soHieu) + '</div>' : '') + '</td>'
            + '<td><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b></div><div><b>Độc lập - Tự do - Hạnh phúc</b></div><div class="gach dai"></div>'
            + '<div class="ngay"><i>' + e(cfg.diaDanh || '') + ', ngày ' + ('0' + d.getDate()).slice(-2) + ' tháng ' + ('0' + (d.getMonth() + 1)).slice(-2) + ' năm ' + d.getFullYear() + '</i></div></td>'
            + '</tr></table>'
            + '<h1>' + e(cfg.tieuDe || 'BÁO CÁO') + '</h1>'
            + (phamVi ? '<div class="phu">' + e(phamVi.charAt(0).toUpperCase() + phamVi.substr(1)) + '</div>' : '')
            + '<p>' + moDau + '</p>';

        body += tieuMuc('TỔNG QUAN')
            + '<table class="bang"><tbody>'
            + '<tr><td>Số phòng thi có khảo sát</td><td class="giua"><b>' + (tq.SOPHONG || 0) + '</b></td><td>Số phiếu khảo sát phát ra</td><td class="giua"><b>' + (tq.SOPHIEU || 0) + '</b></td></tr>'
            + '<tr><td>Số phiếu đã trả lời</td><td class="giua"><b>' + (tq.SODATRALOI || 0) + '</b> (' + pt(tq.SODATRALOI || 0, tq.SOPHIEU) + ')</td><td>Số phiếu báo bất thường</td><td class="giua"><b>' + (tq.SOPHIEUBATTHUONG || 0) + '</b> (' + pt(tq.SOPHIEUBATTHUONG || 0, tq.SODATRALOI) + ')</td></tr>'
            + '</tbody></table>';

        var dongCH = dsCH.map(function (q, i) {
            var kq;
            if (q.LOAICAUHOI == 1) kq = 'Có: <b>' + (q.SOCO || 0) + '</b> (' + pt(q.SOCO || 0, q.SOTRALOI) + ') &nbsp;·&nbsp; Không: <b>' + (q.SOKHONG || 0) + '</b> (' + pt(q.SOKHONG || 0, q.SOTRALOI) + ')';
            else if (q.LOAICAUHOI == 2) {
                kq = 'Điểm TB: <b>' + so(q.DIEMTB) + '</b>/5';
                if (cfg.hienPhanBo == 1) kq += '<br/><span class="nho">' + [1, 2, 3, 4, 5].map(function (k) { return k + ' điểm: ' + (q['SO' + k] || 0); }).join(' · ') + '</span>';
            }
            else kq = '<b>' + (q.SOYKIEN || 0) + '</b> ý kiến' + (cfg.hienYKien == 1 && q.SOYKIEN > 0 ? ' (xem mục ý kiến)' : '');
            return {
                o: [i + 1, e(q.TEN) + (q.BATTHUONGKHICO == 1 ? ' <i class="nho">(trả lời "Có" là bất thường)</i>' : ''), me.tenLoai[q.LOAICAUHOI] || '', q.SOTRALOI || 0, kq],
                giua: [0, 2, 3], bt: q.LOAICAUHOI == 1 && q.BATTHUONGKHICO == 1 && q.SOCO > 0
            };
        });
        body += tieuMuc('KẾT QUẢ THEO CÂU HỎI')
            + bang([['STT', '38px'], ['Câu hỏi', ''], ['Loại', '78px'], ['Số trả lời', '62px'], ['Kết quả', '34%']], dongCH, 'Chưa có câu trả lời trong phạm vi đã chọn.');

        if (cfg.hienPhong == 1) {
            var dongP = dsPhong.map(function (p, i) {
                return {
                    o: [i + 1, e(p.NGAYTHI || '') + '<br/><span class="nho">' + e(p.TENCATHI || '') + '</span>', '<b>' + e(p.TENPHONGHOC || '') + '</b>', e(p.TENHOCPHAN || '') + (p.CANBOCOITHI ? '<br/><span class="nho">CBCT: ' + e(p.CANBOCOITHI) + '</span>' : ''),
                        (p.SODATRALOI || 0) + '/' + (p.SOPHIEU || 0), p.SOLUOTBATTHUONG || 0, so(p.DIEMTB), e(p.TINHTRANGPHONG || '')],
                    giua: [0, 4, 5, 6], bt: p.SOLUOTBATTHUONG > 0
                };
            });
            body += tieuMuc('TỔNG HỢP THEO PHÒNG THI')
                + bang([['STT', '34px'], ['Ngày · ca', '76px'], ['Phòng', '62px'], ['Học phần · CBCT', ''], ['Đã TL', '50px'], ['Lượt BT', '50px'], ['Điểm TB', '52px'], ['Biên bản giám sát', '18%']], dongP, 'Không có phòng thi nào được khảo sát.');
        }

        if (cfg.hienYKien == 1) {
            body += tieuMuc('Ý KIẾN CỦA SINH VIÊN');
            if (!dsYK.length) body += '<p class="trong">Không có ý kiến.</p>';
            else {
                var nhom = {}, thuTu = [];
                dsYK.forEach(function (y) { if (!nhom[y.CAUHOI]) { nhom[y.CAUHOI] = []; thuTu.push(y.CAUHOI); } nhom[y.CAUHOI].push(y); });
                thuTu.forEach(function (k) {
                    body += '<p><b>' + e(k) + '</b></p><ol class="yk">' + nhom[k].map(function (y) {
                        return '<li>' + e(y.YKIEN) + ' <span class="nho">(' + e([y.TENPHONGHOC, y.TENCATHI, y.NGAYTHI].filter(Boolean).join(', ')) + ')</span></li>';
                    }).join('') + '</ol>';
                });
            }
        }

        body += tieuMuc('NHẬN XÉT, KIẾN NGHỊ')
            + (cfg.ketLuan ? '<p>' + e(cfg.ketLuan).replace(/\n/g, '<br/>') + '</p>'
                : '<p class="dong">' + new Array(4).join('<span class="cham dai">' + new Array(110).join('.') + '</span><br/>') + '</p>');

        var ky = function (cd, ten) { return '<td style="width:50%"><b>' + e(cd || '') + '</b><br/><i>(Ký, ghi rõ họ tên)</i><div class="cho-ky"></div>' + (ten ? '<b>' + e(ten) + '</b>' : cham) + '</td>'; };
        body += '<table class="ky"><tr>' + ky(cfg.nguoiLapCD, cfg.nguoiLapTen) + ky(cfg.nguoiDuyetCD, cfg.nguoiDuyetTen) + '</tr></table>'
            + '<div class="chan">In từ hệ thống quản lý đào tạo lúc ' + GSThi.homNay() + ' ' + d.toTimeString().substr(0, 5) + '</div>';

        var css = '@page{size:A4;margin:18mm 15mm 18mm 22mm}'
            + 'body{font-family:"Times New Roman",Times,serif;font-size:13pt;line-height:1.45;color:#000;margin:0}'
            + '.trang{background:#fff}table{border-collapse:collapse;width:100%}'
            + '.dau td{text-align:center;vertical-align:top;font-size:12.5pt;line-height:1.35}'
            + '.gach{width:38%;margin:3px auto 0;border-top:1px solid #000}.gach.dai{width:55%}.sohieu{margin-top:6px}'
            + '.ngay{margin-top:8px;font-size:12.5pt}'
            + 'h1{text-align:center;font-size:16pt;margin:22px 0 2px;letter-spacing:.3px}'
            + '.phu{text-align:center;font-style:italic;margin-bottom:12px}'
            + 'h2{font-size:13pt;margin:14px 0 6px}p{margin:6px 0;text-align:justify}'
            + '.bang th,.bang td{border:1px solid #000;padding:4px 6px;font-size:12pt;vertical-align:top}.bang th{background:#f2f2f2;text-align:center}.giua{text-align:center}'
            + '.bang tr.bt td{background:#fdeaea}'
            + '.nho{font-size:11pt;color:#333}.trong{font-style:italic}.cham{color:#555}.cham.dai{letter-spacing:1px}'
            + '.yk{margin:2px 0 8px;padding-left:26px}.yk li{margin:2px 0}'
            + '.ky{margin-top:22px;page-break-inside:avoid}.ky td{text-align:center;vertical-align:top;font-size:12.5pt}.cho-ky{height:80px}'
            + '.chan{margin-top:26px;font-size:9.5pt;color:#555;border-top:1px dashed #aaa;padding-top:4px}';
        return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bao cao khao sat sinh vien</title><style>' + css + '</style><style id="gs-xem">@media screen{html{background:#e5e7eb}body{padding:0}.trang{width:210mm;min-height:297mm;margin:0 auto;padding:18mm 15mm 18mm 22mm;box-sizing:border-box;box-shadow:0 4px 18px rgba(0,0,0,.18)}}</style></head><body><div class="trang">' + body + '</div></body></html>';
    }
};
