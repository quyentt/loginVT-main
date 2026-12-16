/*----------------------------------------------
--Author: AI (Claude)
--Date of created: 16/12/2026 (v2: import/xuat Excel, chuyen to hang loat)
--Note: [AICREATE] Quan ly to sinh vien thuoc CTDT (CMC). Package AICREATE_DKH_TO,
--  API dangkyhocapi DKH_AICreate_To_MH (dll rieng Apis.AICreate.DKHTo).
--  To = CHUNG_DULIEUDANHMUC (QLSV.HOSO.TO, THONGTIN1 = CTDT), SV thuoc to = CORE_PERSON_STUDY_CLASS.TO_ID.
--  Excel: xlsx-js-style nap luoi tu CDN (giong kehoachdangky.html).
--  Dung to o DKH: man Phan cong pham vi / Phan cong lop -> o "To" -> Them.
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
    KETQUA: {
        DA_GAN: "Đã gán vào tổ", CHUYEN_TO: "Đã chuyển tổ", DA_O_TO: "Đã ở tổ này",
        KHONG_THUOC_CTDT: "Không học chương trình của tổ", KHONG_TIM_THAY: "Không tìm thấy mã", CHUA_CO_LOP: "Chưa có lớp hiện tại"
    },
    dtTo: [],
    dtAll: [],
    dtView: [],
    xem: "ALL",          // ALL | CO | CHUA | <id to>
    chon: {},            // QLSV_NGUOIHOC_ID -> true
    dtImport: [],
    strToSua_Id: "",

    init: function () {
        var me = this;
        me.napThuVienExcel();
        me.getList_HeDaoTao();
        $('#dropHeDaoTao').on('select2:select', function () { me.getList_KhoaDaoTao(); });
        $('#dropKhoaDaoTao').on('select2:select', function () { me.getList_ChuongTrinhDaoTao(); });
        $('#dropChuongTrinh').on('select2:select', function () { me.xem = "ALL"; me.taiDuLieu(); });
        $("#btnSearch").click(function () { me.taiDuLieu(); });
        $("#btnThemTo").click(function () { me.moModalTo(null); });
        $("#btnLuuTo").click(function () { me.luuTo(); });
        $("#txtTenTo, #txtMoTaTo").on("keydown", function (e) { if (e.key === "Enter") me.luuTo(); });

        $("#zoneTo").delegate(".qlt-to", "click", function (e) {
            if ($(e.target).closest(".btnSuaTo, .btnXoaTo").length) return;
            me.doiXem($(this).attr("data-xem"));
        });
        $("#zoneTo").delegate(".btnSuaTo", "click", function () { me.moModalTo($(this).closest(".qlt-to").attr("data-xem")); });
        $("#zoneTo").delegate(".btnXoaTo", "click", function () { me.xoaTo($(this).closest(".qlt-to").attr("data-xem")); });
        $(".aps-quanlyto .qlt-stat").click(function () {
            var x = $(this).attr("data-xem");
            me.doiXem(x === "TO" ? "CO" : x);
        });

        $("#txtTimSV").on("input", function () { me.veBangSV(); });
        $("#chkAllSV").on("click", function () {
            var on = this.checked;
            me.dtView.forEach(function (x) { if (on) me.chon[x.QLSV_NGUOIHOC_ID] = true; else delete me.chon[x.QLSV_NGUOIHOC_ID]; });
            me.veBangSV();
        });
        $("#tblSinhVien").delegate("tbody tr[data-id]", "click", function (e) {
            var id = $(this).attr("data-id");
            if (me.chon[id]) delete me.chon[id]; else me.chon[id] = true;
            me.veBangSV();
        });
        $("#btnChuyen").click(function () { me.chuyenChon(); });
        $("#btnBoKhoiTo").click(function () { me.boKhoiTo(); });
        $("#btnGanMa").click(function () { me.ganTheoMa($("#txtDSMa").val()); });
        $("#btnXuatDS").click(function () { me.xuatDangXem(); });
        $("#btnXuatTatCa").click(function () { me.xuatTatCa(); });
        $("#btnTaiMau, #lnkTaiMau").click(function () { me.taiFileMau(); });

        $("#btnImport").click(function () { me.moImport(); });
        $("#zoneDrop").on("click", function () { $("#fileImport").val("").trigger("click"); });
        $("#zoneDrop").on("dragover", function (e) { e.preventDefault(); $(this).addClass("qlt-over"); });
        $("#zoneDrop").on("dragleave drop", function () { $(this).removeClass("qlt-over"); });
        $("#zoneDrop").on("drop", function (e) {
            e.preventDefault();
            var f = e.originalEvent.dataTransfer.files[0];
            if (f) me.docFile(f);
        });
        $("#fileImport").on("change", function () { if (this.files[0]) me.docFile(this.files[0]); });
        $("#chkTaoToMoi").on("change", function () { me.danhGiaImport(); me.veXemTruoc(); });
        $("#btnThucHienImport").click(function () { me.thucHienImport(); });
        $("#btnTaiKetQua").click(function () { me.taiKetQuaImport(); });
    },

    /*------------------------------------------
    --Tien ich
    -------------------------------------------*/
    goi: function (api, thamSo, fnXong, fnLoi) {
        var obj = $.extend({ action: api[0], func: api[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId }, thamSo);
        var loi = function (msg) {
            if (fnLoi) fnLoi(msg); else edu.system.alert("Lỗi: " + msg);
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data && data.Success) fnXong(data.Data, data);
                else loi((data && data.Message) || "API trả lỗi");
            },
            error: function (er) { loi("Không gọi được API tổ (" + ((er && er.status) || "") + ")"); },
            type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
        }, false, false, false, null);
    },
    e: function (s) { return $("<div>").text(s == null ? "" : String(s)).html(); },
    khongDau: function (s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
    },
    layCT: function () { return edu.util.getValCombo("dropChuongTrinh"); },
    tenCT: function () { return $.trim($("#dropChuongTrinh option:selected").text()); },
    timTo: function (id) { return this.dtTo.find(function (x) { return x.ID === id; }); },
    timToTheoTen: function (ten) {
        var k = this.khongDau(ten);
        return this.dtTo.find(function (x) { return x.TEN && x.TEN.trim().toLowerCase() === String(ten).trim().toLowerCase(); })
            || this.dtTo.find(function (x) { return this.khongDau(x.TEN) === k; }, this);
    },
    canCT: function () {
        if (!this.layCT()) { edu.system.alert("Vui lòng chọn chương trình đào tạo!"); return false; }
        return true;
    },
    hienKQ: function (html) { $("#zoneKetQua").html(html ? "<div>" + html + "</div>" : ""); },

    /*------------------------------------------
    --Bo loc He -> Khoa -> CTDT
    -------------------------------------------*/
    getList_HeDaoTao: function () {
        var me = this;
        edu.system.getList_HeDaoTao({ strHinhThucDaoTao_Id: "", strBacDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000000 }, "", "", function (data) {
            edu.system.loadToCombo_data({ data: data, renderInfor: { id: "ID", parentId: "", name: "TENHEDAOTAO", code: "", avatar: "" }, renderPlace: ["dropHeDaoTao"], type: "", title: "Chọn hệ đào tạo" });
            if (edu.util.getValCombo("dropHeDaoTao")) me.getList_KhoaDaoTao();
        });
    },
    getList_KhoaDaoTao: function () {
        var me = this;
        var strHe = edu.util.getValCombo("dropHeDaoTao");
        if (!strHe) return;
        edu.system.getList_KhoaDaoTao({ strHeDaoTao_Id: strHe, strCoSoDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000000 }, "", "", function (data) {
            edu.system.loadToCombo_data({ data: data, renderInfor: { id: "ID", parentId: "", name: "TENKHOA", code: "", avatar: "" }, renderPlace: ["dropKhoaDaoTao"], type: "", title: "Chọn khóa đào tạo" });
            if (edu.util.getValCombo("dropKhoaDaoTao")) me.getList_ChuongTrinhDaoTao();
        });
    },
    getList_ChuongTrinhDaoTao: function () {
        var me = this;
        var strKhoa = edu.util.getValCombo("dropKhoaDaoTao");
        if (!strKhoa) return;
        edu.system.getList_ChuongTrinhDaoTao({ strKhoaDaoTao_Id: strKhoa, strN_CN_LOP_Id: "", strKhoaQuanLy_Id: "", strToChucCT_Cha_Id: "", strNguoiThucHien_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000000 }, "", "", function (data) {
            edu.system.loadToCombo_data({ data: data, renderInfor: { id: "ID", parentId: "", name: "TENCHUONGTRINH", code: "", avatar: "" }, renderPlace: ["dropChuongTrinh"], type: "", title: "Chọn chương trình đào tạo" });
            if (me.layCT()) me.taiDuLieu();
        });
    },

    /*------------------------------------------
    --Nap du lieu: to + toan bo SV cua CTDT (co to + chua co to)
    -------------------------------------------*/
    taiDuLieu: function (fnXong) {
        var me = this;
        var strCT = me.layCT();
        me.chon = {};
        if (!strCT) { me.dtTo = []; me.dtAll = []; me.veTatCa(); return; }
        me.goi(me.API.LayDSTo, { strDaoTao_ChuongTrinh_Id: strCT, strDaoTao_LopQuanLy_Id: "", strTuKhoa: "" }, function (dsTo) {
            me.dtTo = dsTo || [];
            var buoc2 = function (dsCo) {
                me.goi(me.API.LayDSChuaCo, { strDaoTao_ChuongTrinh_Id: strCT, strDaoTao_LopQuanLy_Id: "" }, function (dsChua) {
                    (dsChua || []).forEach(function (x) { x.TO_ID = ""; x.TENTO = ""; });
                    me.dtAll = (dsCo || []).concat(dsChua || []);
                    if (me.xem !== "ALL" && me.xem !== "CO" && me.xem !== "CHUA" && !me.timTo(me.xem)) me.xem = "ALL";
                    me.veTatCa();
                    if (fnXong) fnXong();
                });
            };
            if (me.dtTo.length) me.goi(me.API.LayDSSV, { strDSTo_Id: me.dtTo.map(function (x) { return x.ID; }).join(",") }, buoc2);
            else buoc2([]);
        });
    },
    veTatCa: function () {
        var me = this;
        var co = me.dtAll.filter(function (x) { return x.TO_ID; }).length;
        $("#stSV").text(me.dtAll.length);
        $("#stTo").text(me.dtTo.length);
        $("#stCo").text(co);
        $("#stChua").text(me.dtAll.length - co);
        $("#lblCT").html(me.layCT()
            ? "Chương trình: <b>" + me.e(me.tenCT()) + "</b> — " + me.dtTo.length + " tổ, " + co + "/" + me.dtAll.length + " sinh viên đã có tổ"
            : "Chọn Hệ → Khóa → Chương trình đào tạo để quản lý tổ.");
        var opt = '<option value="">-- Chọn tổ đích --</option>';
        me.dtTo.forEach(function (x) { opt += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + ' (' + (x.SOSV || 0) + ')</option>'; });
        var giu = $("#dropToDich").val();
        $("#dropToDich").html(opt);
        if (giu && me.timTo(giu)) $("#dropToDich").val(giu);
        else if (me.timTo(me.xem)) $("#dropToDich").val(me.xem);
        me.veDSTo();
        me.veBangSV();
    },
    veDSTo: function () {
        var me = this;
        if (!me.layCT()) { $("#zoneTo").html('<div class="qlt-empty"><i class="fa fa-filter"></i>Chưa chọn chương trình đào tạo</div>'); return; }
        var co = me.dtAll.filter(function (x) { return x.TO_ID; }).length;
        var o = function (xem, ten, mota, so, cls, nut) {
            return '<div class="qlt-to ' + cls + (me.xem === xem ? ' qlt-chon' : '') + '" data-xem="' + me.e(xem) + '">' +
                '<div class="qlt-to-main"><div class="qlt-to-ten">' + ten + '</div>' + (mota ? '<div class="qlt-to-mota" title="' + me.e(mota) + '">' + me.e(mota) + '</div>' : '') + '</div>' +
                (nut ? '<div class="qlt-to-btn"><a class="btnSuaTo" title="Sửa tên / mô tả"><i class="fa fa-pen"></i></a><a class="btnXoaTo" title="Xóa tổ (khi không còn sinh viên)"><i class="fa fa-trash"></i></a></div>' : '') +
                '<span class="qlt-to-so">' + so + '</span></div>';
        };
        var h = o("ALL", '<i class="fa fa-users"></i> Tất cả sinh viên', "", me.dtAll.length, "qlt-ao", false) +
            o("CHUA", '<i class="fa fa-user-clock"></i> Chưa có tổ', "", me.dtAll.length - co, "qlt-ao qlt-chuaco", false) +
            '<div class="qlt-sep"></div>';
        if (!me.dtTo.length) h += '<div class="qlt-empty"><i class="fa fa-layer-group"></i>Chương trình chưa có tổ.<br>Bấm <b>Thêm tổ</b> hoặc <b>Import Excel</b> (tự tạo tổ).</div>';
        me.dtTo.forEach(function (x) { h += o(x.ID, me.e(x.TEN), x.MOTA, x.SOSV || 0, "", true); });
        $("#zoneTo").html(h);
        $(".aps-quanlyto .qlt-stat").removeClass("qlt-chon");
        $('.aps-quanlyto .qlt-stat[data-xem="' + (me.timTo(me.xem) ? "" : me.xem) + '"]').addClass("qlt-chon");
    },
    doiXem: function (xem) {
        var me = this;
        if (!me.layCT()) { me.canCT(); return; }
        me.xem = xem;
        me.chon = {};
        $("#txtTimSV").val("");
        if (me.timTo(xem)) $("#dropToDich").val(xem);
        me.veDSTo();
        me.veBangSV();
    },
    locXem: function () {
        var me = this;
        if (me.xem === "ALL") return me.dtAll;
        if (me.xem === "CO") return me.dtAll.filter(function (x) { return x.TO_ID; });
        if (me.xem === "CHUA") return me.dtAll.filter(function (x) { return !x.TO_ID; });
        return me.dtAll.filter(function (x) { return x.TO_ID === me.xem; });
    },
    tieuDeXem: function () {
        var to = this.timTo(this.xem);
        return to ? "Tổ " + to.TEN : ({ ALL: "Tất cả sinh viên", CO: "Sinh viên đã có tổ", CHUA: "Sinh viên chưa có tổ" }[this.xem] || "Sinh viên");
    },
    veBangSV: function () {
        var me = this;
        var tk = me.khongDau($("#txtTimSV").val());
        var ds = me.locXem();
        if (tk) ds = ds.filter(function (x) { return me.khongDau([x.MASO, x.HOTEN, x.MALOP, x.TENTO].join(" ")).indexOf(tk) >= 0; });
        me.dtView = ds;
        var h = "";
        ds.forEach(function (x, i) {
            var on = !!me.chon[x.QLSV_NGUOIHOC_ID];
            h += '<tr data-id="' + me.e(x.QLSV_NGUOIHOC_ID) + '"' + (on ? ' class="qlt-tick"' : '') + '>' +
                '<td class="td-center"><input type="checkbox" class="chkSV"' + (on ? ' checked' : '') + '></td>' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td class="td-left">' + me.e(x.MASO) + '</td>' +
                '<td class="td-left">' + me.e(x.HOTEN) + '</td>' +
                '<td class="td-left">' + me.e(x.MALOP) + '</td>' +
                '<td class="td-left">' + (x.TENTO ? '<span class="qlt-tag">' + me.e(x.TENTO) + '</span>' : '<span class="qlt-tag qlt-none">Chưa có tổ</span>') + '</td></tr>';
        });
        if (!h) {
            var msg = !me.layCT() ? "Chọn chương trình đào tạo" : (tk ? "Không có sinh viên khớp từ khóa" :
                (me.timTo(me.xem) ? "Tổ chưa có sinh viên — tích chọn SV ở mục Chưa có tổ, hoặc dán mã / import Excel" : "Không có sinh viên"));
            h = '<tr><td colspan="6" class="qlt-empty"><i class="fa fa-users"></i>' + msg + '</td></tr>';
        }
        $("#tblSinhVien tbody").html(h);
        $("#lblTieuDeSV").text(me.tieuDeXem());
        $("#lblTongSV").text(ds.length);
        var n = me.layChon().length;
        $("#chkAllSV").prop("checked", ds.length > 0 && ds.every(function (x) { return me.chon[x.QLSV_NGUOIHOC_ID]; }));
        $("#lblChon").html(n ? "Đã chọn <b>" + n + "</b> sinh viên" : "Tích chọn sinh viên (bấm vào dòng) để chuyển tổ");
    },
    layChon: function () {
        var me = this;
        return me.dtAll.filter(function (x) { return me.chon[x.QLSV_NGUOIHOC_ID]; });
    },

    /*------------------------------------------
    --Them / sua / xoa to
    -------------------------------------------*/
    moModalTo: function (strId) {
        var me = this;
        if (!strId && !me.canCT()) return;
        me.strToSua_Id = strId || "";
        var to = strId ? (me.timTo(strId) || {}) : {};
        $("#lblModalTo").text(strId ? "Sửa tổ" : "Thêm tổ");
        $("#lblModalCT").text(me.tenCT());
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
            me.taiDuLieu(function () {
                var to = id ? me.timTo(id) : me.timToTheoTen(strTen);
                if (to) me.doiXem(to.ID);
            });
            me.hienKQ("Đã lưu tổ <b>" + me.e(strTen) + "</b>.");
        };
        if (me.strToSua_Id) {
            me.goi(me.API.Sua, { strId: me.strToSua_Id, strTen: strTen, strMoTa: $("#txtMoTaTo").val() }, function () { xong(me.strToSua_Id); });
        } else {
            me.goi(me.API.Them, { strDaoTao_ChuongTrinh_Id: me.layCT(), strDaoTao_LopQuanLy_Id: "", strTen: strTen, strMoTa: $("#txtMoTaTo").val() },
                function (d, kq) { xong(kq && kq.Id); });
        }
    },
    xoaTo: function (strId) {
        var me = this;
        var to = me.timTo(strId) || {};
        if ((to.SOSV || 0) > 0) { edu.system.alert("Tổ " + to.TEN + " còn " + to.SOSV + " sinh viên. Bỏ hết sinh viên khỏi tổ trước khi xóa."); return; }
        edu.system.confirm("Bạn có chắc chắn xóa tổ " + me.e(to.TEN) + " không?");
        $("#btnYes").click(function () {
            me.goi(me.API.Xoa, { strId: strId }, function () {
                if (me.xem === strId) me.xem = "ALL";
                me.hienKQ("Đã xóa tổ <b>" + me.e(to.TEN) + "</b>.");
                me.taiDuLieu();
            });
        });
    },

    /*------------------------------------------
    --Gan / chuyen / bo khoi to
    -------------------------------------------*/
    // Gan danh sach ma vao 1 to (lo 300 ma/lan). fnXong(mang {MA, KETQUA})
    ganMa: function (strTo_Id, arrMa, fnXong) {
        var me = this, kq = [], lo = [], i;
        for (i = 0; i < arrMa.length; i += 300) lo.push(arrMa.slice(i, i + 300));
        var chay = function (k) {
            if (k >= lo.length) { fnXong(kq); return; }
            me.goi(me.API.Gan, { strTo_Id: strTo_Id, strDSMaNguoiHoc: lo[k].join(",") }, function (data) {
                kq = kq.concat(data || []);
                chay(k + 1);
            }, function (msg) {
                lo[k].forEach(function (m) { kq.push({ MA: m, KETQUA: "LOI", LOI: msg }); });
                chay(k + 1);
            });
        };
        chay(0);
    },
    tomTatKQ: function (kq, strTenTo) {
        var me = this;
        var dem = { DA_GAN: 0, CHUYEN_TO: 0, DA_O_TO: 0 }, loi = [];
        kq.forEach(function (x) {
            if (dem[x.KETQUA] !== undefined) dem[x.KETQUA]++;
            else loi.push(me.e(x.MA) + " (" + (me.KETQUA[x.KETQUA] || x.LOI || x.KETQUA) + ")");
        });
        var h = "Tổ <b>" + me.e(strTenTo) + "</b>: gán mới <b>" + dem.DA_GAN + "</b>, chuyển từ tổ khác <b>" + dem.CHUYEN_TO + "</b>, đã ở tổ <b>" + dem.DA_O_TO + "</b>.";
        if (loi.length) h += '<div class="text-danger">Không gán được ' + loi.length + ': ' + loi.join(", ") + '</div>';
        return { html: h, coLoi: loi.length > 0 };
    },
    layToDich: function () {
        var strTo = $("#dropToDich").val();
        if (!strTo) { edu.system.alert("Vui lòng chọn tổ đích ở ô \"Chọn tổ đích\"!"); return null; }
        return this.timTo(strTo);
    },
    chuyenChon: function () {
        var me = this;
        var arr = me.layChon();
        if (!arr.length) { edu.system.alert("Vui lòng tích chọn sinh viên!"); return; }
        var to = me.layToDich();
        if (!to) return;
        me.ganMa(to.ID, arr.map(function (x) { return x.MASO; }), function (kq) {
            me.hienKQ(me.tomTatKQ(kq, to.TEN).html);
            me.taiDuLieu();
        });
    },
    ganTheoMa: function (strDS) {
        var me = this;
        if (!me.canCT()) return;
        var arr = (strDS || "").split(/[\s,;]+/).filter(function (x) { return x; });
        if (!arr.length) { edu.system.alert("Vui lòng dán mã sinh viên!"); return; }
        var to = me.layToDich();
        if (!to) return;
        me.ganMa(to.ID, arr, function (kq) {
            var t = me.tomTatKQ(kq, to.TEN);
            me.hienKQ(t.html);
            if (!t.coLoi) $("#txtDSMa").val("");
            me.taiDuLieu();
        });
    },
    boKhoiTo: function () {
        var me = this;
        var arr = me.layChon().filter(function (x) { return x.TO_ID; });
        if (!arr.length) { edu.system.alert("Vui lòng tích chọn sinh viên đang ở trong tổ!"); return; }
        edu.system.confirm("Bỏ " + arr.length + " sinh viên khỏi tổ hiện tại của họ?");
        $("#btnYes").click(function () {
            var nhom = {};
            arr.forEach(function (x) { (nhom[x.TO_ID] = nhom[x.TO_ID] || []).push(x.QLSV_NGUOIHOC_ID); });
            var ds = Object.keys(nhom);
            var chay = function (k) {
                if (k >= ds.length) { me.hienKQ("Đã bỏ <b>" + arr.length + "</b> sinh viên khỏi tổ."); me.taiDuLieu(); return; }
                me.goi(me.API.BoKhoi, { strTo_Id: ds[k], strDSNguoiHoc_Id: nhom[ds[k]].join(",") }, function () { chay(k + 1); });
            };
            chay(0);
        });
    },

    /*------------------------------------------
    --Excel: thu vien + ghi file
    -------------------------------------------*/
    napThuVienExcel: function (fnXong) {
        if (typeof XLSX !== "undefined" && XLSX.utils) { if (fnXong) fnXong(); return; }
        var cho = window.__qltXlsxCho = window.__qltXlsxCho || [];
        if (fnXong) cho.push(fnXong);
        if (window.__qltXlsxDangNap) return;
        window.__qltXlsxDangNap = true;
        var ds = [
            "https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js",
            "https://unpkg.com/xlsx-js-style@1.2.0/dist/xlsx.bundle.js",
            "https://cdnjs.cloudflare.com/ajax/libs/xlsx-js-style/1.2.0/xlsx.bundle.js"
        ];
        var i = 0;
        var thu = function () {
            if (i >= ds.length) { window.__qltXlsxDangNap = false; console.error("[QuanLyTo] không nạp được thư viện Excel"); return; }
            var s = document.createElement("script");
            s.src = ds[i];
            s.onload = function () { window.__qltXlsxDangNap = false; var c = window.__qltXlsxCho.splice(0); c.forEach(function (f) { f(); }); };
            s.onerror = function () { i++; thu(); };
            document.head.appendChild(s);
        };
        thu();
    },
    canExcel: function (fn) {
        if (typeof XLSX !== "undefined" && XLSX.utils) { fn(); return; }
        edu.system.alert("Đang tải thư viện Excel, vui lòng đợi vài giây...");
        this.napThuVienExcel(fn);
    },
    // aoa: mang 2 chieu, dong 0 = tieu de. cotChu: chi so cot de dang text
    taoSheet: function (aoa, rong, cotChu) {
        var ws = XLSX.utils.aoa_to_sheet(aoa);
        var vien = { style: "thin", color: { rgb: "C9D3E0" } };
        var b = { top: vien, bottom: vien, left: vien, right: vien };
        var r, c;
        for (r = 0; r < aoa.length; r++) {
            for (c = 0; c < aoa[0].length; c++) {
                var a = XLSX.utils.encode_cell({ r: r, c: c });
                if (!ws[a]) ws[a] = { t: "s", v: "" };
                if (r > 0 && cotChu && cotChu.indexOf(c) >= 0) { ws[a].t = "s"; ws[a].v = String(ws[a].v == null ? "" : ws[a].v); ws[a].z = "@"; }
                ws[a].s = r === 0
                    ? { font: { bold: true, color: { rgb: "FFFFFF" }, name: "Times New Roman", sz: 12 }, fill: { fgColor: { rgb: "1D4F91" } }, alignment: { horizontal: "center", vertical: "center", wrapText: true }, border: b }
                    : { font: { name: "Times New Roman", sz: 12 }, border: b, alignment: { vertical: "center" } };
            }
        }
        ws["!cols"] = (rong || []).map(function (w) { return { wch: w }; });
        ws["!rows"] = [{ hpt: 24 }];
        ws["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(aoa.length - 1, 0), c: aoa[0].length - 1 } }) };
        return ws;
    },
    tenSheet: function (s, daDung) {
        var t = String(s || "Sheet").replace(/[\\\/\?\*\[\]:]/g, "_").substring(0, 31) || "Sheet", g = t, n = 2;
        while (daDung[t.toLowerCase()]) { t = g.substring(0, 28) + "_" + n; n++; }
        daDung[t.toLowerCase()] = true;
        return t;
    },
    tenFile: function (tien) {
        var d = new Date(), p = function (x) { return (x < 10 ? "0" : "") + x; };
        var ct = this.tenCT().replace(/[\\\/:*?"<>|]/g, "").replace(/\s+/g, "_").substring(0, 60);
        return tien + "_" + ct + "_" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "_" + p(d.getHours()) + p(d.getMinutes()) + ".xlsx";
    },
    dongSV: function (ds) {
        return ds.map(function (x, i) { return [i + 1, x.MASO || "", x.HOTEN || "", x.MALOP || "", x.TENTO || ""]; });
    },
    TIEUDE_SV: ["STT", "Mã SV", "Họ tên", "Lớp", "Tổ"],
    RONG_SV: [6, 16, 30, 14, 18],
    sapXep: function (ds) {
        return ds.slice().sort(function (a, b) {
            return String(a.TENTO || "~").localeCompare(String(b.TENTO || "~"), "vi") || String(a.TEN || "").localeCompare(String(b.TEN || ""), "vi") || String(a.HOTEN || "").localeCompare(String(b.HOTEN || ""), "vi");
        });
    },
    xuatDangXem: function () {
        var me = this;
        if (!me.dtView.length) { edu.system.alert("Không có dữ liệu để xuất!"); return; }
        me.canExcel(function () {
            var wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, me.taoSheet([me.TIEUDE_SV].concat(me.dongSV(me.dtView)), me.RONG_SV, [1]), me.tenSheet(me.tieuDeXem(), {}));
            XLSX.writeFile(wb, me.tenFile(me.tieuDeXem().replace(/\s+/g, "_")));
        });
    },
    xuatTatCa: function () {
        var me = this;
        if (!me.canCT()) return;
        if (!me.dtAll.length) { edu.system.alert("Chương trình chưa có sinh viên!"); return; }
        me.canExcel(function () {
            var wb = XLSX.utils.book_new(), dd = {};
            var tong = [["STT", "Tổ", "Mô tả", "Số SV"]];
            me.dtTo.forEach(function (x, i) { tong.push([i + 1, x.TEN, x.MOTA || "", x.SOSV || 0]); });
            var chua = me.dtAll.filter(function (x) { return !x.TO_ID; });
            tong.push(["", "Chưa có tổ", "", chua.length]);
            tong.push(["", "Tổng", "", me.dtAll.length]);
            XLSX.utils.book_append_sheet(wb, me.taoSheet(tong, [6, 22, 40, 10]), me.tenSheet("Thống kê", dd));
            XLSX.utils.book_append_sheet(wb, me.taoSheet([me.TIEUDE_SV].concat(me.dongSV(me.sapXep(me.dtAll))), me.RONG_SV, [1]), me.tenSheet("Tất cả", dd));
            me.dtTo.forEach(function (to) {
                var ds = me.dtAll.filter(function (x) { return x.TO_ID === to.ID; });
                XLSX.utils.book_append_sheet(wb, me.taoSheet([me.TIEUDE_SV].concat(me.dongSV(ds)), me.RONG_SV, [1]), me.tenSheet(to.TEN, dd));
            });
            if (chua.length) XLSX.utils.book_append_sheet(wb, me.taoSheet([me.TIEUDE_SV].concat(me.dongSV(chua)), me.RONG_SV, [1]), me.tenSheet("Chưa có tổ", dd));
            XLSX.writeFile(wb, me.tenFile("DanhSachTo"));
        });
    },
    taiFileMau: function () {
        var me = this;
        if (!me.canCT()) return;
        me.canExcel(function () {
            var wb = XLSX.utils.book_new();
            var aoa = [me.TIEUDE_SV].concat(me.dongSV(me.sapXep(me.dtAll)));
            if (aoa.length === 1) aoa.push(["", "", "", "", ""]);
            var ws = me.taoSheet(aoa, me.RONG_SV, [1]);
            // To mau o cot "To" de nguoi dung biet cho can ghi
            for (var r = 1; r < aoa.length; r++) {
                var a = XLSX.utils.encode_cell({ r: r, c: 4 });
                ws[a].s = $.extend(true, {}, ws[a].s, { fill: { fgColor: { rgb: "FFF7E0" } }, font: { bold: true } });
            }
            XLSX.utils.book_append_sheet(wb, ws, "Phân tổ");
            var hd = [["Hướng dẫn import phân tổ"],
                ["1. Sheet \"Phân tổ\" đã có sẵn toàn bộ sinh viên của chương trình: " + me.tenCT()],
                ["2. Chỉ cần ghi / sửa tên tổ ở cột \"Tổ\" (ô tô màu vàng). Ô trống = giữ nguyên tổ hiện tại."],
                ["3. Tên tổ chưa có sẽ được tự tạo khi import (có thể bỏ chọn ở bước xem trước)."],
                ["4. Có thể xóa bớt dòng, chỉ giữ những sinh viên cần gán / chuyển tổ."],
                ["5. Vào màn Quản lý tổ → Import Excel → chọn file → kiểm tra → Thực hiện."],
                [""], ["Các tổ hiện có:"]];
            me.dtTo.forEach(function (x) { hd.push(["- " + x.TEN + (x.MOTA ? " (" + x.MOTA + ")" : "") + ": " + (x.SOSV || 0) + " SV"]); });
            var ws2 = XLSX.utils.aoa_to_sheet(hd);
            ws2["!cols"] = [{ wch: 110 }];
            if (ws2.A1) ws2.A1.s = { font: { bold: true, sz: 14, color: { rgb: "1D4F91" } } };
            XLSX.utils.book_append_sheet(wb, ws2, "Hướng dẫn");
            XLSX.writeFile(wb, me.tenFile("MauImportTo"));
        });
    },

    /*------------------------------------------
    --Import Excel
    -------------------------------------------*/
    moImport: function () {
        var me = this;
        if (!me.canCT()) return;
        me.napThuVienExcel();
        me.dtImport = [];
        $("#lblFile").html("");
        $("#zoneXemTruoc").hide();
        $("#btnThucHienImport, #btnTaiKetQua").hide();
        $("#chkTaoToMoi").prop("checked", true);
        $("#myModalImport").modal("show");
    },
    docFile: function (f) {
        var me = this;
        me.canExcel(function () {
            var rd = new FileReader();
            rd.onload = function (ev) {
                try {
                    var wb = XLSX.read(new Uint8Array(ev.target.result), { type: "array" });
                    var tenSh = wb.SheetNames.find(function (s) { return me.khongDau(s) === "phan to"; }) || wb.SheetNames[0];
                    var rows = XLSX.utils.sheet_to_json(wb.Sheets[tenSh], { header: 1, raw: false, defval: "" });
                    me.phanTichFile(rows, f.name);
                } catch (er) {
                    edu.system.alert("Không đọc được file Excel: " + er.message);
                }
            };
            rd.readAsArrayBuffer(f);
        });
    },
    phanTichFile: function (rows, tenFile) {
        var me = this;
        var hd = -1, cMa = -1, cTo = -1, cTen = -1, r, c;
        for (r = 0; r < Math.min(rows.length, 15) && hd < 0; r++) {
            var m = -1, t = -1, n = -1;
            for (c = 0; c < rows[r].length; c++) {
                var k = me.khongDau(rows[r][c]);
                if (m < 0 && /^(ma sv|ma sinh vien|ma so sinh vien|ma so|mssv|ma nguoi hoc|ma hoc vien|ma)$/.test(k)) m = c;
                else if (t < 0 && /^(to|ten to|to moi|to sinh vien|nhom to)$/.test(k)) t = c;
                else if (n < 0 && /^(ho ten|ho va ten|ho ten sinh vien)$/.test(k)) n = c;
            }
            if (m >= 0 && t >= 0) { hd = r; cMa = m; cTo = t; cTen = n; }
        }
        if (hd < 0) {
            edu.system.alert("Không tìm thấy dòng tiêu đề có cột \"Mã SV\" và cột \"Tổ\". Hãy dùng file mẫu (nút Tải file mẫu).");
            return;
        }
        var ds = [];
        for (r = hd + 1; r < rows.length; r++) {
            var ma = $.trim(rows[r][cMa] || "");
            if (!ma) continue;
            ds.push({ dong: r + 1, ma: ma, toFile: $.trim(rows[r][cTo] || ""), tenFile: cTen >= 0 ? $.trim(rows[r][cTen] || "") : "" });
        }
        if (!ds.length) { edu.system.alert("File không có dòng dữ liệu nào."); return; }
        me.dtImport = ds;
        $("#lblFile").html('<b>' + me.e(tenFile) + '</b> — ' + ds.length + ' dòng');
        me.danhGiaImport();
        me.veXemTruoc();
        $("#zoneXemTruoc").show();
        $("#btnTaiKetQua").hide();
    },
    // Tinh ket qua du kien cho tung dong (chua ghi gi)
    danhGiaImport: function () {
        var me = this;
        var map = {}, cuoi = {};
        me.dtAll.forEach(function (x) { map[String(x.MASO).toUpperCase()] = x; });
        me.dtImport.forEach(function (x, i) { cuoi[x.ma.toUpperCase()] = i; });
        var taoMoi = $("#chkTaoToMoi").is(":checked");
        me.dtImport.forEach(function (x, i) {
            if (x.daChay) return;
            var sv = map[x.ma.toUpperCase()];
            x.sv = sv;
            x.hoten = sv ? sv.HOTEN : x.tenFile;
            x.toCu = sv ? (sv.TENTO || "") : "";
            x.toMoiId = ""; x.toMoiTen = x.toFile;
            if (cuoi[x.ma.toUpperCase()] !== i) { x.tt = "BOQUA"; x.ghichu = "Trùng mã — lấy dòng " + me.dtImport[cuoi[x.ma.toUpperCase()]].dong; return; }
            if (!sv) { x.tt = "LOI"; x.ghichu = "Không thuộc chương trình đang chọn (hoặc sai mã)"; return; }
            if (!x.toFile) { x.tt = "GIU"; x.ghichu = "Ô tổ trống — giữ nguyên"; return; }
            var to = me.timToTheoTen(x.toFile);
            if (!to) {
                if (taoMoi) { x.tt = x.toCu ? "CHUYEN" : "MOI"; x.toMoi = true; x.ghichu = (x.toCu ? "Chuyển từ " + x.toCu + " → " : "Gán vào ") + x.toFile + " (tổ mới)"; }
                else { x.tt = "LOI"; x.ghichu = "Tổ \"" + x.toFile + "\" chưa có"; }
                return;
            }
            x.toMoi = false; x.toMoiId = to.ID; x.toMoiTen = to.TEN;
            if (sv.TO_ID === to.ID) { x.tt = "GIU"; x.ghichu = "Đã ở tổ " + to.TEN; return; }
            x.tt = sv.TO_ID ? "CHUYEN" : "MOI";
            x.ghichu = sv.TO_ID ? "Chuyển từ " + sv.TENTO + " → " + to.TEN : "Gán vào " + to.TEN;
        });
    },
    veXemTruoc: function () {
        var me = this;
        var dem = { MOI: 0, CHUYEN: 0, GIU: 0, LOI: 0, BOQUA: 0, XONG: 0 }, toMoi = {};
        me.dtImport.forEach(function (x) {
            dem[x.tt] = (dem[x.tt] || 0) + 1;
            if (x.toMoi && (x.tt === "MOI" || x.tt === "CHUYEN")) toMoi[x.toFile.toLowerCase()] = x.toFile;
        });
        var nTo = Object.keys(toMoi).length;
        var daChay = me.dtImport.some(function (x) { return x.daChay; });
        $("#zoneTongHop").html(
            (daChay ? '<span class="s-ok">Đã thực hiện: ' + dem.XONG + '</span>' :
                '<span class="s-ok">Gán mới: ' + dem.MOI + '</span><span class="s-mv">Chuyển tổ: ' + dem.CHUYEN + '</span>') +
            '<span>Giữ nguyên: ' + dem.GIU + '</span>' +
            (dem.BOQUA ? '<span>Bỏ qua (trùng): ' + dem.BOQUA + '</span>' : '') +
            (dem.LOI ? '<span class="s-err">Lỗi: ' + dem.LOI + '</span>' : '') +
            (nTo && !daChay ? '<span class="s-new">Tạo ' + nTo + ' tổ mới: ' + me.e(Object.keys(toMoi).map(function (k) { return toMoi[k]; }).join(", ")) + '</span>' : ''));
        // Dong loi + thay doi len truoc
        var thuTu = { LOI: 0, XONG: 1, MOI: 2, CHUYEN: 2, BOQUA: 3, GIU: 4 };
        var ds = me.dtImport.slice().sort(function (a, b) { return (thuTu[a.tt] - thuTu[b.tt]) || (a.dong - b.dong); });
        var h = "";
        ds.forEach(function (x) {
            var cls = x.tt === "LOI" ? "r-err" : (x.tt === "GIU" || x.tt === "BOQUA" ? "r-keep" : (x.tt === "XONG" ? "r-done" : ""));
            h += '<tr class="' + cls + '"><td class="td-center">' + x.dong + '</td><td>' + me.e(x.ma) + '</td><td>' + me.e(x.hoten) + '</td><td>' + me.e(x.toCu) +
                '</td><td>' + me.e(x.toFile) + '</td><td>' + me.e(x.ghichu) + '</td></tr>';
        });
        $("#tblXemTruoc tbody").html(h);
        $("#btnThucHienImport").toggle(!daChay && (dem.MOI + dem.CHUYEN) > 0);
    },
    thucHienImport: function () {
        var me = this;
        var lam = me.dtImport.filter(function (x) { return x.tt === "MOI" || x.tt === "CHUYEN"; });
        if (!lam.length) return;
        var can = {};
        lam.forEach(function (x) { if (x.toMoi) can[x.toFile.toLowerCase()] = x.toFile; });
        var dsTao = Object.keys(can).map(function (k) { return can[k]; });
        $("#btnThucHienImport").hide();
        $("#zoneTongHop").prepend('<span class="s-mv" id="lblDangChay"><i class="fa fa-spinner fa-spin"></i> Đang thực hiện...</span>');
        var loiTao = {};
        var taoTo = function (k) {
            if (k >= dsTao.length) { me.taiDuLieu(ganVao); return; }
            me.goi(me.API.Them, { strDaoTao_ChuongTrinh_Id: me.layCT(), strDaoTao_LopQuanLy_Id: "", strTen: dsTao[k], strMoTa: "" },
                function () { taoTo(k + 1); },
                function (msg) { loiTao[dsTao[k].toLowerCase()] = msg; taoTo(k + 1); });
        };
        var ganVao = function () {
            var nhom = {};
            lam.forEach(function (x) {
                var to = me.timToTheoTen(x.toFile);
                if (!to) { x.tt = "LOI"; x.daChay = true; x.ghichu = "Không tạo được tổ \"" + x.toFile + "\": " + (loiTao[x.toFile.toLowerCase()] || "lỗi"); return; }
                (nhom[to.ID] = nhom[to.ID] || []).push(x);
            });
            var ids = Object.keys(nhom);
            var chay = function (k) {
                if (k >= ids.length) {
                    $("#lblDangChay").remove();
                    me.veXemTruoc();
                    $("#btnTaiKetQua").show();
                    me.taiDuLieu();
                    return;
                }
                var dsx = nhom[ids[k]];
                me.ganMa(ids[k], dsx.map(function (x) { return x.ma; }), function (kq) {
                    var m = {};
                    kq.forEach(function (y) { m[String(y.MA).toUpperCase()] = y; });
                    dsx.forEach(function (x) {
                        var y = m[x.ma.toUpperCase()];
                        x.daChay = true;
                        var ok = y && (y.KETQUA === "DA_GAN" || y.KETQUA === "CHUYEN_TO" || y.KETQUA === "DA_O_TO");
                        x.tt = ok ? "XONG" : "LOI";
                        x.ghichu = y ? (me.KETQUA[y.KETQUA] || y.LOI || y.KETQUA) + (ok ? ": " + x.toFile : "") : "Không có kết quả trả về";
                    });
                    chay(k + 1);
                });
            };
            chay(0);
        };
        taoTo(0);
    },
    taiKetQuaImport: function () {
        var me = this;
        me.canExcel(function () {
            var aoa = [["Dòng", "Mã SV", "Họ tên", "Tổ trước", "Tổ trong file", "Kết quả"]];
            me.dtImport.forEach(function (x) { aoa.push([x.dong, x.ma, x.hoten || "", x.toCu, x.toFile, x.ghichu]); });
            var wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, me.taoSheet(aoa, [7, 16, 30, 16, 16, 50], [1]), "Kết quả");
            XLSX.writeFile(wb, me.tenFile("KetQuaImportTo"));
        });
    }
};
