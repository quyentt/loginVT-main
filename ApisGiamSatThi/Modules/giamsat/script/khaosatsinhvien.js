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
        $("#dropKS_DotThi, #txtKS_NgayThi").change(function () { me.loadCaThi(); });
        $("#btnKS_Xem").click(function () { me.getList_Phong(); });
        $("#btnKS_Chon").click(function () { me.chonNgauNhien(null); });
        $("#tblKS_Phong").delegate(".btnXemKS", "click", function () { me.moPhong(this.getAttribute("data-id")); });
        $("#btnGSKS_ChonPhong").click(function () { me.chonNgauNhien(me.strPhong_Id); });
        $("#tblGSKS_SV").delegate(".btnXoaKS", "click", function () { me.delete_KhaoSat(this.getAttribute("data-id")); });
        $("#modalGSKS").on("hidden.bs.modal", function () { me.getList_Phong(); });
    },

    loadCaThi: function () {
        var strNgay = $("#txtKS_NgayThi").val();
        if (!GSThi.ngayHopLe(strNgay)) return;
        GSThi.loadCaThi("dropKS_CaThi", $("#dropKS_DotThi").val(), strNgay);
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
        GSThi.goi('LayDSPhongThi', loc, function (dt) {
            me.dtPhong = dt || [];
            me.genTable_Phong(me.dtPhong);
        });
    },

    genTable_Phong: function (dt) {
        var html = '', iChon = 0, iTL = 0;
        dt.forEach(function (e, i) {
            iChon += e.SOSVKHAOSAT || 0; iTL += e.SOSVDATRALOI || 0;
            var pt = e.SOSVKHAOSAT ? Math.round(100 * e.SOSVDATRALOI / e.SOSVKHAOSAT) : 0;
            html += '<tr><td class="td-center">' + (i + 1) + '</td>'
                + '<td>' + GSThi.esc(e.NGAYTHI) + '<br/><span class="text-muted">' + GSThi.esc(e.TENCATHI || '') + ' ' + GSThi.esc(e.THOIGIAN) + '</span></td>'
                + '<td>' + GSThi.esc(e.TENPHONGHOC || '') + '</td>'
                + '<td>' + GSThi.esc(e.TENHOCPHAN || '') + '</td>'
                + '<td class="td-center">' + (e.SOSV || 0) + '</td>'
                + '<td class="td-center">' + (e.SOSVKHAOSAT || 0) + '</td>'
                + '<td class="td-center">' + (e.SOSVDATRALOI || 0) + '</td>'
                + '<td><div class="gs-tiendo" title="' + pt + '%"><div style="width:' + pt + '%"></div></div></td>'
                + '<td class="td-center"><a class="btn btn-default btn-xs btnXemKS" data-id="' + GSThi.esc(e.ID) + '"><i class="fa fa-eye"></i> Xem</a></td></tr>';
        });
        $("#tblKS_Phong tbody").html(html || '<tr><td colspan="9" class="text-center text-muted">Không có phòng thi phù hợp.</td></tr>');
        $("#lblKS_Tong").text(dt.length);
        $("#lblKS_TongKS").text(iChon ? ' · ' + iTL + '/' + iChon + ' SV đã trả lời' : '');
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
        $("#lblGSKS_TieuDe").text('Khảo sát – ' + (e.TENPHONGHOC || '') + ' · ' + (e.NGAYTHI || '') + ' ' + (e.THOIGIAN || ''));
        $("#tblGSKS_SV tbody").html('');
        $("#modalGSKS").modal("show");
        this.getList_SV();
    },

    getList_SV: function () {
        GSThi.goi('LayDSKhaoSat_SV_TheoPhong', { 'strThi_DanhSachThi_Id': this.strPhong_Id }, function (dt) {
            var html = '';
            (dt || []).forEach(function (e, i) {
                html += '<tr><td class="td-center">' + (i + 1) + '</td><td>' + GSThi.esc(e.MASINHVIEN) + '</td><td>' + GSThi.esc(e.HOTEN) + '</td>'
                    + '<td>' + (e.TRANGTHAI == 1 ? '<span class="text-success"><i class="fa fa-check"></i> Đã trả lời ' + GSThi.esc(e.NGAYTRALOI_HIENTHI || '') + '</span>' : '<span class="text-muted">Chưa trả lời</span>') + '</td>'
                    + '<td class="td-center">' + (e.SOCAUBATTHUONG > 0 ? '<b class="text-danger">' + e.SOCAUBATTHUONG + '</b>' : (e.TRANGTHAI == 1 ? '0' : '')) + '</td>'
                    + '<td class="td-center">' + (e.TRANGTHAI == 1 ? '' : '<a class="btnXoaKS text-danger" role="button" data-id="' + e.ID + '" title="Bỏ chọn"><i class="fa fa-trash"></i></a>') + '</td></tr>';
            });
            $("#tblGSKS_SV tbody").html(html || '<tr><td colspan="6" class="text-center text-muted">Chưa chọn sinh viên nào.</td></tr>');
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
