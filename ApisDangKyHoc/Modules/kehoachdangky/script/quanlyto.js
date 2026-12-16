/*----------------------------------------------
--Author: AI (Claude)
--Date of created: 16/12/2026
--Note: [AICREATE] Quan ly to sinh vien thuoc CTDT (CMC). Package AICREATE_DKH_TO,
--  API dangkyhocapi DKH_AICreate_To_MH (dll rieng Apis.AICreate.DKHTo).
--  To = CHUNG_DULIEUDANHMUC (QLSV.HOSO.TO, THONGTIN1 = CTDT), SV thuoc to = CORE_PERSON_STUDY_CLASS.TO_ID.
--  Dung to o ĐKH: man Phan cong pham vi / Phan cong lop -> o "To" -> Them.
----------------------------------------------*/
function QuanLyTo() { };
QuanLyTo.prototype = {
    API: {
        LayDSTo: ["DKH_AICreate_To_MH/DSA4BRIVLgPP", "AICREATE_DKH_TO.LayDSTo"],
        LayDSSV: ["DKH_AICreate_To_MH/DSA4BRIPJjQuKAkuIhUpJC4VLgPP", "AICREATE_DKH_TO.LayDSNguoiHocTheoTo"],
        LayDSChuaCo: ["DKH_AICreate_To_MH/DSA4BRIPJjQuKAkuIgIpNCACLhUu", "AICREATE_DKH_TO.LayDSNguoiHocChuaCoTo"],
        Gan: ["DKH_AICreate_To_MH/BiAvDyY0LigJLiIXIC4VLgPP", "AICREATE_DKH_TO.GanNguoiHocVaoTo"],
        Them: ["DKH_AICreate_To_MH/FSkkLB4VLgPP", "AICREATE_DKH_TO.Them_To"],
        Sua: ["DKH_AICreate_To_MH/EjQgHhUu", "AICREATE_DKH_TO.Sua_To"],
        Xoa: ["DKH_AICreate_To_MH/GS4gHhUu", "AICREATE_DKH_TO.Xoa_To"],
        BoKhoi: ["DKH_AICreate_To_MH/Ay4PJjQuKAkuIgopLigVLgPP", "AICREATE_DKH_TO.BoNguoiHocKhoiTo"]
    },
    dtTo: [],
    dtSV: [],
    strTo_Id: "",
    strToSua_Id: "",
    cheDoChuaCo: false,

    init: function () {
        var me = this;
        me.getList_HeDaoTao();
        $('#dropHeDaoTao').on('select2:select', function () { me.getList_KhoaDaoTao(); });
        $('#dropKhoaDaoTao').on('select2:select', function () { me.getList_ChuongTrinhDaoTao(); });
        $('#dropChuongTrinh').on('select2:select', function () { me.getList_To(); });
        $("#btnSearch").click(function () { me.getList_To(); });
        $("#btnThemTo").click(function () { me.moModalTo(null); });
        $("#btnLuuTo").click(function () { me.luuTo(); });
        $("#tblTo").delegate("tbody tr[data-id]", "click", function (e) {
            if ($(e.target).closest(".btnSuaTo, .btnXoaTo").length) return;
            me.chonTo($(this).attr("data-id"));
        });
        $("#tblTo").delegate(".btnSuaTo", "click", function () { me.moModalTo($(this).closest("tr").attr("data-id")); });
        $("#tblTo").delegate(".btnXoaTo", "click", function () { me.xoaTo($(this).closest("tr").attr("data-id")); });
        $("#btnGanMa").click(function () { me.ganTheoMa($("#txtDSMa").val()); });
        $("#btnChuaCoTo").click(function () { me.getList_ChuaCoTo(); });
        $("#btnGanChon").click(function () {
            var arrMa = me.layChon().map(function (x) { return x.MASO; });
            if (arrMa.length == 0) { edu.system.alert("Vui lòng tích chọn sinh viên!"); return; }
            me.ganTheoMa(arrMa.join(","));
        });
        $("#btnBoKhoiTo").click(function () { me.boKhoiTo(); });
        $("#btnXuat").click(function () { me.xuatExcel(); });
        $("#chkAllSV").on("click", function () { $("#tblSinhVien tbody .chkSV").prop("checked", this.checked); });
    },

    /*------------------------------------------
    --Goi API
    -------------------------------------------*/
    goi: function (api, thamSo, fnXong) {
        var obj = $.extend({ action: api[0], func: api[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId }, thamSo);
        edu.system.makeRequest({
            success: function (data) {
                if (data && data.Success) fnXong(data.Data, data);
                else edu.system.alert("Lỗi: " + ((data && data.Message) || "API trả lỗi"));
            },
            error: function (er) { edu.system.alert("Không gọi được API tổ (" + ((er && er.status) || "") + ")"); },
            type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
        }, false, false, false, null);
    },
    e: function (s) { return $("<div>").text(s == null ? "" : String(s)).html(); },

    /*------------------------------------------
    --Bo loc He -> Khoa -> CTDT
    -------------------------------------------*/
    getList_HeDaoTao: function () {
        edu.system.getList_HeDaoTao({ strHinhThucDaoTao_Id: "", strBacDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000000 }, "", "", function (data) {
            edu.system.loadToCombo_data({ data: data, renderInfor: { id: "ID", parentId: "", name: "TENHEDAOTAO", code: "", avatar: "" }, renderPlace: ["dropHeDaoTao"], type: "", title: "Chọn hệ đào tạo" });
        });
    },
    getList_KhoaDaoTao: function () {
        var strHe = edu.util.getValCombo("dropHeDaoTao");
        if (!strHe) return;
        edu.system.getList_KhoaDaoTao({ strHeDaoTao_Id: strHe, strCoSoDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000000 }, "", "", function (data) {
            edu.system.loadToCombo_data({ data: data, renderInfor: { id: "ID", parentId: "", name: "TENKHOA", code: "", avatar: "" }, renderPlace: ["dropKhoaDaoTao"], type: "", title: "Chọn khóa đào tạo" });
        });
    },
    getList_ChuongTrinhDaoTao: function () {
        var strKhoa = edu.util.getValCombo("dropKhoaDaoTao");
        if (!strKhoa) return;
        edu.system.getList_ChuongTrinhDaoTao({ strKhoaDaoTao_Id: strKhoa, strN_CN_LOP_Id: "", strKhoaQuanLy_Id: "", strToChucCT_Cha_Id: "", strNguoiThucHien_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000000 }, "", "", function (data) {
            edu.system.loadToCombo_data({ data: data, renderInfor: { id: "ID", parentId: "", name: "TENCHUONGTRINH", code: "", avatar: "" }, renderPlace: ["dropChuongTrinh"], type: "", title: "Chọn chương trình đào tạo" });
        });
    },

    /*------------------------------------------
    --To
    -------------------------------------------*/
    getList_To: function (strChonLai_Id) {
        var me = this;
        var strCT = edu.util.getValCombo("dropChuongTrinh");
        if (!strCT) {
            me.dtTo = []; me.genTable_To();
            return;
        }
        me.goi(me.API.LayDSTo, { strDaoTao_ChuongTrinh_Id: strCT, strDaoTao_LopQuanLy_Id: "", strTuKhoa: "" }, function (data) {
            me.dtTo = data || [];
            me.genTable_To();
            var id = strChonLai_Id || me.strTo_Id;
            if (id && me.dtTo.find(function (x) { return x.ID === id; })) me.chonTo(id);
            else { me.strTo_Id = ""; me.hienSV([], "Sinh viên trong tổ"); $("#lblToDangChon").text(""); }
        });
    },
    genTable_To: function () {
        var me = this, h = "";
        me.dtTo.forEach(function (x, i) {
            h += '<tr data-id="' + me.e(x.ID) + '"' + (x.ID === me.strTo_Id ? ' class="qlt-chon"' : '') + '>' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td class="td-left"><b>' + me.e(x.TEN) + '</b></td>' +
                '<td class="td-left">' + me.e(x.MOTA) + '</td>' +
                '<td class="td-center">' + (x.SOSV || 0) + '</td>' +
                '<td class="td-center"><a class="btn btn-soft-primary btnSuaTo" title="Sửa tên / mô tả"><i class="fa fa-edit"></i></a> ' +
                '<a class="btn btn-soft-danger btnXoaTo" title="Xóa tổ (chỉ khi không còn sinh viên)"><i class="fa fa-trash"></i></a></td></tr>';
        });
        if (!h) h = '<tr><td colspan="5" class="qlt-empty">' + (edu.util.getValCombo("dropChuongTrinh") ? 'Chương trình này chưa có tổ — bấm "Thêm tổ"' : 'Chọn chương trình đào tạo rồi bấm Tìm kiếm') + '</td></tr>';
        $("#tblTo tbody").html(h);
        $("#lblTongTo").text(me.dtTo.length);
    },
    chonTo: function (strId) {
        var me = this;
        me.strTo_Id = strId;
        me.cheDoChuaCo = false;
        $("#tblTo tbody tr").removeClass("qlt-chon");
        $('#tblTo tbody tr[data-id="' + strId + '"]').addClass("qlt-chon");
        var to = me.dtTo.find(function (x) { return x.ID === strId; }) || {};
        $("#lblToDangChon").text("— " + (to.TEN || ""));
        me.goi(me.API.LayDSSV, { strDSTo_Id: strId }, function (data) {
            me.hienSV(data || [], "Sinh viên trong tổ " + (to.TEN || ""));
        });
    },
    moModalTo: function (strId) {
        var me = this;
        var strCT = edu.util.getValCombo("dropChuongTrinh");
        if (!strId && !strCT) { edu.system.alert("Vui lòng chọn chương trình đào tạo trước!"); return; }
        me.strToSua_Id = strId || "";
        var to = strId ? (me.dtTo.find(function (x) { return x.ID === strId; }) || {}) : {};
        $("#lblModalTo").text(strId ? "Sửa tổ" : "Thêm tổ");
        $("#lblModalCT").text(strId ? (to.TENCHUONGTRINH || to.MACHUONGTRINH || "") : $("#dropChuongTrinh option:selected").text());
        $("#txtTenTo").val(to.TEN || "");
        $("#txtMoTaTo").val(to.MOTA || "");
        $("#myModalTo").modal("show");
        setTimeout(function () { $("#txtTenTo").focus(); }, 300);
    },
    luuTo: function () {
        var me = this;
        var strTen = $.trim($("#txtTenTo").val());
        if (!strTen) { edu.system.alert("Vui lòng nhập tên tổ!"); return; }
        var xong = function (id) {
            $("#myModalTo").modal("hide");
            edu.system.alert("Đã lưu tổ " + strTen);
            me.getList_To(id);
        };
        if (me.strToSua_Id) {
            me.goi(me.API.Sua, { strId: me.strToSua_Id, strTen: strTen, strMoTa: $("#txtMoTaTo").val() }, function () { xong(me.strToSua_Id); });
        } else {
            me.goi(me.API.Them, {
                strDaoTao_ChuongTrinh_Id: edu.util.getValCombo("dropChuongTrinh"), strDaoTao_LopQuanLy_Id: "",
                strTen: strTen, strMoTa: $("#txtMoTaTo").val()
            }, function (d, kq) { xong(kq && kq.Id); });
        }
    },
    xoaTo: function (strId) {
        var me = this;
        var to = me.dtTo.find(function (x) { return x.ID === strId; }) || {};
        if ((to.SOSV || 0) > 0) { edu.system.alert("Tổ " + to.TEN + " còn " + to.SOSV + " sinh viên. Bỏ hết sinh viên khỏi tổ trước khi xóa."); return; }
        edu.system.confirm("Bạn có chắc chắn xóa tổ " + me.e(to.TEN) + " không?");
        $("#btnYes").click(function () {
            me.goi(me.API.Xoa, { strId: strId }, function () {
                if (me.strTo_Id === strId) me.strTo_Id = "";
                edu.system.alert("Đã xóa tổ " + to.TEN);
                me.getList_To();
            });
        });
    },

    /*------------------------------------------
    --Sinh vien
    -------------------------------------------*/
    hienSV: function (data, strTieuDe) {
        var me = this, h = "";
        me.dtSV = data;
        data.forEach(function (x, i) {
            h += '<tr><td class="td-center"><input type="checkbox" class="chkSV" data-i="' + i + '"></td>' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td class="td-left">' + me.e(x.MASO) + '</td>' +
                '<td class="td-left">' + me.e(x.HOTEN) + '</td>' +
                '<td class="td-left">' + me.e(x.MALOP) + '</td>' +
                '<td class="td-left">' + me.e(x.TENTO || "") + '</td></tr>';
        });
        if (!h) h = '<tr><td colspan="6" class="qlt-empty">' + (me.cheDoChuaCo ? "Mọi sinh viên của chương trình đã có tổ" : (me.strTo_Id ? "Tổ chưa có sinh viên — dán mã SV ở khung trên" : "Chưa chọn tổ")) + '</td></tr>';
        $("#tblSinhVien tbody").html(h);
        $("#chkAllSV").prop("checked", false);
        $("#lblTieuDeSV").text(strTieuDe);
        $("#lblTongSV").text(data.length);
        $("#btnGanChon").toggle(me.cheDoChuaCo && !!me.strTo_Id);
        $("#btnBoKhoiTo").toggle(!me.cheDoChuaCo);
    },
    layChon: function () {
        var me = this;
        return $("#tblSinhVien tbody .chkSV:checked").map(function () { return me.dtSV[+$(this).attr("data-i")]; }).get();
    },
    getList_ChuaCoTo: function () {
        var me = this;
        var strCT = edu.util.getValCombo("dropChuongTrinh");
        if (!strCT) { edu.system.alert("Vui lòng chọn chương trình đào tạo!"); return; }
        me.goi(me.API.LayDSChuaCo, { strDaoTao_ChuongTrinh_Id: strCT, strDaoTao_LopQuanLy_Id: "" }, function (data) {
            me.cheDoChuaCo = true;
            me.hienSV(data || [], "Sinh viên chưa có tổ" + (me.strTo_Id ? " (tích chọn rồi bấm Gán vào tổ đang chọn)" : " (chọn một tổ để gán)"));
        });
    },
    ganTheoMa: function (strDS) {
        var me = this;
        if (!me.strTo_Id) { edu.system.alert("Vui lòng bấm chọn một tổ ở danh sách bên trái!"); return; }
        var arr = (strDS || "").split(/[\s,;]+/).filter(function (x) { return x; });
        if (arr.length == 0) { edu.system.alert("Vui lòng nhập mã sinh viên!"); return; }
        var to = me.dtTo.find(function (x) { return x.ID === me.strTo_Id; }) || {};
        // Gui theo lo 300 ma (gioi han do dai tham so)
        var lo = [], kq = [], i;
        for (i = 0; i < arr.length; i += 300) lo.push(arr.slice(i, i + 300));
        var chay = function (k) {
            if (k >= lo.length) { me.hienKetQua(kq, to.TEN); me.getList_To(me.strTo_Id); return; }
            me.goi(me.API.Gan, { strTo_Id: me.strTo_Id, strDSMaNguoiHoc: lo[k].join(",") }, function (data) {
                kq = kq.concat(data || []);
                chay(k + 1);
            });
        };
        chay(0);
    },
    hienKetQua: function (kq, strTenTo) {
        var me = this;
        var dem = { DA_GAN: 0, CHUYEN_TO: 0, DA_O_TO: 0 }, loi = [];
        var ten = { KHONG_TIM_THAY: "không tìm thấy mã", KHONG_THUOC_CTDT: "không học chương trình của tổ", CHUA_CO_LOP: "chưa có lớp hiện tại" };
        kq.forEach(function (x) {
            if (dem[x.KETQUA] !== undefined) dem[x.KETQUA]++;
            else loi.push(me.e(x.MA) + " (" + (ten[x.KETQUA] || x.KETQUA) + ")");
        });
        var h = "<div>Tổ <b>" + me.e(strTenTo) + "</b>: gán mới <b>" + dem.DA_GAN + "</b>, chuyển từ tổ khác <b>" + dem.CHUYEN_TO + "</b>, đã ở tổ <b>" + dem.DA_O_TO + "</b>.</div>";
        if (loi.length) h += '<div class="text-danger">Không gán được ' + loi.length + ': ' + loi.join(", ") + '</div>';
        $("#zoneKetQua").html(h);
        if (!loi.length) $("#txtDSMa").val("");
    },
    boKhoiTo: function () {
        var me = this;
        var arr = me.layChon();
        if (!me.strTo_Id || arr.length == 0) { edu.system.alert("Vui lòng tích chọn sinh viên cần bỏ khỏi tổ!"); return; }
        edu.system.confirm("Bỏ " + arr.length + " sinh viên khỏi tổ này?");
        $("#btnYes").click(function () {
            me.goi(me.API.BoKhoi, { strTo_Id: me.strTo_Id, strDSNguoiHoc_Id: arr.map(function (x) { return x.QLSV_NGUOIHOC_ID; }).join(",") }, function () {
                edu.system.alert("Đã bỏ " + arr.length + " sinh viên khỏi tổ");
                me.getList_To(me.strTo_Id);
            });
        });
    },
    xuatExcel: function () {
        var me = this;
        if (!me.dtSV.length) { edu.system.alert("Không có dữ liệu để xuất!"); return; }
        var h = '<table border="1"><tr><th>STT</th><th>Mã SV</th><th>Họ tên</th><th>Lớp</th><th>Tổ</th></tr>';
        me.dtSV.forEach(function (x, i) {
            h += "<tr><td>" + (i + 1) + "</td><td style=\"mso-number-format:'\\@'\">" + me.e(x.MASO) + "</td><td>" + me.e(x.HOTEN) + "</td><td>" + me.e(x.MALOP) + "</td><td>" + me.e(x.TENTO || "") + "</td></tr>";
        });
        h += "</table>";
        var blob = new Blob(['\ufeff<html><head><meta charset="utf-8"></head><body>' + h + '</body></html>'], { type: "application/vnd.ms-excel" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = ($("#lblTieuDeSV").text() || "DanhSachTo").replace(/[\\\/:*?"<>|()]/g, "").trim() + ".xls";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }
};
