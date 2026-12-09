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
        $("#zoneKS_NgayNhanh").delegate("button", "click", function () {
            $("#txtKS_NgayThi").val(GSThi.ngayLech(parseInt(this.getAttribute("data-lech"), 10)));
            me.danhDauNgayNhanh();
            me.loadCaThi();
            me.getList_Phong();
        });
        $("#tblKS_Phong").delegate("tbody tr[data-id]", "click", function () { me.moPhong(this.getAttribute("data-id")); });
        $("#btnGSKS_ChonPhong").click(function () { me.chonNgauNhien(me.strPhong_Id); });
        $("#tblGSKS_SV").delegate(".btnXoaKS", "click", function () { me.delete_KhaoSat(this.getAttribute("data-id")); });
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
                + '<td class="phai"><span style="color:#2457d6;font-weight:600;font-size:13px;white-space:nowrap">Chi tiết <i class="fa fa-angle-right"></i></span></td></tr>';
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

    moPhong: function (strId) {
        var e = this.dtPhong.find(function (x) { return x.ID == strId; }) || {};
        this.strPhong_Id = strId;
        $("#lblGSKS_TieuDe").text('Phòng ' + (e.TENPHONGHOC || ''));
        $("#lblGSKS_Phu").text((e.NGAYTHI || '') + ' · ' + (e.TENCATHI || '') + ' (' + (e.THOIGIAN || '') + ') · ' + (e.TENHOCPHAN || ''));
        $("#tblGSKS_SV tbody").html('');
        $("#modalGSKS").modal("show");
        this.getList_SV();
    },

    getList_SV: function () {
        GSThi.goi('LayDSKhaoSat_SV_TheoPhong', { 'strThi_DanhSachThi_Id': this.strPhong_Id }, function (dt) {
            var html = '';
            (dt || []).forEach(function (e, i) {
                html += '<tr><td class="gs-mo">' + (i + 1) + '</td><td><b>' + GSThi.esc(e.MASINHVIEN) + '</b></td><td>' + GSThi.esc(e.HOTEN) + '</td>'
                    + '<td>' + (e.TRANGTHAI == 1 ? '<span class="gs-nhan n-luc">Đã trả lời</span> <span style="color:#6b7280;font-size:12px">' + GSThi.esc(e.NGAYTRALOI_HIENTHI || '') + '</span>' : '<span class="gs-nhan n-xam">Chưa trả lời</span>') + '</td>'
                    + '<td style="text-align:center">' + (e.SOCAUBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + e.SOCAUBATTHUONG + '</span>' : (e.TRANGTHAI == 1 ? '0' : '')) + '</td>'
                    + '<td style="text-align:right">' + (e.TRANGTHAI == 1 ? '' : '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho btnXoaKS" data-id="' + e.ID + '" title="Bỏ chọn"><i class="fa fa-trash-o"></i> Bỏ chọn</button>') + '</td></tr>';
            });
            $("#tblGSKS_SV tbody").html(html || '<tr><td colspan="6"><div class="gs-trong-nho"><i class="fa fa-user-o"></i> Chưa chọn sinh viên nào. Bấm "Chọn bổ sung cho phòng này".</div></td></tr>');
        });
    },

    delete_KhaoSat: function (strId) {
        var me = this;
        edu.system.confirm("Bỏ chọn sinh viên này khỏi khảo sát?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_KhaoSat_SV', { 'strId': strId }, function () { me.getList_SV(); });
        });
    }
};
