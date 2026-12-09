/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Chon ngau nhien SV theo phong thi de khao sat (PKG_THI_GIAMSAT)
----------------------------------------------*/
function GSKhaoSat() { };
GSKhaoSat.prototype = {
    dtPhong: [],
    strPhong_Id: '',

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        if (edu.system.pickerdate) edu.system.pickerdate();
        $("#txtKS_NgayThi").val(GSThi.homNay());
        GSThi.loadDotThi("dropKS_DotThi", function () { me.loadCaThi(); me.getList_Phong(); });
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
        $("#modalGSKS").on("hidden.bs.modal", function () { me.getList_Phong(); });
    },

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

    /*------------------------------------------
    --Discription: Chon ngau nhien (strPhong_Id null = tat ca phong dang loc)
    -------------------------------------------*/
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
        edu.system.confirm(strXN);
        $("#btnYes").off("click").click(function () {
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
        edu.system.confirm("Bỏ chọn sinh viên này khỏi khảo sát?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_KhaoSat_SV', { 'strId': strId }, function () { me.getList_SV(); });
        });
    }
};
