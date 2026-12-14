/*----------------------------------------------
--Màn: Mở kế hoạch đăng ký cơ sở đào tạo + Kết quả đăng ký (Đông Á) - 14/12/2026
--  Theo file thiết kế ThietKe_GiaoDien_MoKeHoach_DangKyCoSo (MH01-MH06). MH07 (SV đăng ký) đã có ở cổng SV.
--  kehoach.html : danh sách kế hoạch (MH01), form thêm/sửa (MH02), tab Cơ sở (MH03), Phạm vi (MH04),
--                 Kết quả (MH05), Lịch sử (MH06)
--  ketqua.html  : chỉ chọn kế hoạch + xem kết quả (MH05) + lịch sử
--  DB : PKG_CORE_DK_COSO (bảng DANGKY_COSO_*). Mọi luật nghiệp vụ kiểm tra trong PKG, giao diện chỉ ẩn/khóa nút.
--  API: KHCT_DKCoSo_MH (kehoachchuongtrinhapi). Danh mục cơ sở: KHCT_CoSoDaoTao/LayDanhSach
----------------------------------------------*/
// Nạp CSS: khung chỉ thêm tiền tố ứng dụng cho <script>, không cho <link> → tự gắn theo thư mục của trang (vd /qtdh/)
(function () {
    if (document.getElementById('dkcs-css')) return;
    var l = document.createElement('link'); l.id = 'dkcs-css'; l.rel = 'stylesheet';
    l.href = location.pathname.replace(/[^\/]*$/, '') + 'ApisKeHoachChuongTrinh/Modules/dangkycoso/css/dangkycoso.css?v=1.0.0.2';
    document.head.appendChild(l);
})();
function DangKyCoSo() { };
DangKyCoSo.prototype = {
    ACT: {
        DS_KH: ["KHCT_DKCoSo_MH/BRIeCgkP", "PKG_CORE_DK_COSO.DS_KH"],
        LAY_KH: ["KHCT_DKCoSo_MH/DSA4HgoJ", "PKG_CORE_DK_COSO.Lay_KH"],
        THEM_KH: ["KHCT_DKCoSo_MH/FSkkLB4KCQPP", "PKG_CORE_DK_COSO.Them_KH"],
        SUA_KH: ["KHCT_DKCoSo_MH/EjQgHgoJ", "PKG_CORE_DK_COSO.Sua_KH"],
        XOA_KH: ["KHCT_DKCoSo_MH/GS4gHgoJ", "PKG_CORE_DK_COSO.Xoa_KH"],
        DS_KHCS: ["KHCT_DKCoSo_MH/BRIeCgkCEgPP", "PKG_CORE_DK_COSO.DS_KHCS"],
        LAY_KHCS: ["KHCT_DKCoSo_MH/DSA4HgoJAhIP", "PKG_CORE_DK_COSO.Lay_KHCS"],
        THEM_KHCS: ["KHCT_DKCoSo_MH/FSkkLB4KCQIS", "PKG_CORE_DK_COSO.Them_KHCS"],
        SUA_KHCS: ["KHCT_DKCoSo_MH/EjQgHgoJAhIP", "PKG_CORE_DK_COSO.Sua_KHCS"],
        XOA_KHCS: ["KHCT_DKCoSo_MH/GS4gHgoJAhIP", "PKG_CORE_DK_COSO.Xoa_KHCS"],
        DS_PV: ["KHCT_DKCoSo_MH/BRIeERcP", "PKG_CORE_DK_COSO.DS_PV"],
        THEM_PV: ["KHCT_DKCoSo_MH/FSkkLB4RFwPP", "PKG_CORE_DK_COSO.Them_PV"],
        SUA_PV: ["KHCT_DKCoSo_MH/EjQgHhEX", "PKG_CORE_DK_COSO.Sua_PV"],
        XOA_PV: ["KHCT_DKCoSo_MH/GS4gHhEX", "PKG_CORE_DK_COSO.Xoa_PV"],
        DS_PHAMVI_CHON: ["KHCT_DKCoSo_MH/BRIeEQkADBcIHgIJDg8P", "PKG_CORE_DK_COSO.DS_PHAMVI_CHON"],
        DS_KQ: ["KHCT_DKCoSo_MH/BRIeChAP", "PKG_CORE_DK_COSO.DS_KQ"],
        LAY_KQ: ["KHCT_DKCoSo_MH/DSA4HgoQ", "PKG_CORE_DK_COSO.Lay_KQ"],
        DS_SV_CHUADANGKY: ["KHCT_DKCoSo_MH/BRIeEhceAgkUAAUADwYKGAPP", "PKG_CORE_DK_COSO.DS_SV_CHUADANGKY"],
        THEM_KQ: ["KHCT_DKCoSo_MH/FSkkLB4KEAPP", "PKG_CORE_DK_COSO.Them_KQ"],
        SUA_KQ: ["KHCT_DKCoSo_MH/EjQgHgoQ", "PKG_CORE_DK_COSO.Sua_KQ"],
        XOA_KQ: ["KHCT_DKCoSo_MH/GS4gHgoQ", "PKG_CORE_DK_COSO.Xoa_KQ"],
        DS_LOG: ["KHCT_DKCoSo_MH/BRIeDQ4G", "PKG_CORE_DK_COSO.DS_LOG"],
        LAY_LOG: ["KHCT_DKCoSo_MH/DSA4Hg0OBgPP", "PKG_CORE_DK_COSO.Lay_LOG"]
    },
    TT: {
        NHAP: ["Nháp", "dkcs-tt-xam"], DANG_MO: ["Đang mở", "dkcs-tt-xanh"],
        TAM_DUNG: ["Tạm dừng", "dkcs-tt-vang"], DA_DONG: ["Đã đóng", "dkcs-tt-do"]
    },
    chiKetQua: false,    // true = trang Kết quả (ketqua.html)
    dsKH: [],
    kh: null,            // kế hoạch đang chọn (bản Lay_KH)
    dsCoSoDM: [],        // danh mục cơ sở đào tạo
    dsKHCS: [],
    dsKQ: [],
    dsChua: [],
    tab: "coso",
    phien: 0,

    init: function (chiKetQua) {
        var me = this;
        me.chiKetQua = !!chiKetQua;
        me.ganModal();
        $(document).off(".dkcs");
        var on = function (ev, sel, fn) { $(document).on(ev + ".dkcs", sel, fn); };
        on("click", "#dkcs_btnTim", function () { me.napDS(); });
        on("click", "#dkcs_btnLamMoi", function () { $("#dkcs_locMa,#dkcs_locTen,#dkcs_locTu,#dkcs_locDen").val(""); $("#dkcs_locTT,#dkcs_locHL").val(""); me.napDS(); });
        on("keypress", "#dkcs_locMa,#dkcs_locTen", function (e) { if (e.which === 13) { e.preventDefault(); me.napDS(); } });
        on("click", "#dkcs_bangKH tbody tr[data-id]", function (e) { if ($(e.target).closest("a,button,input").length) return; me.chon($(this).data("id")); });
        on("click", ".dkcs-moKH", function () { me.chon($(this).data("id")); });
        on("click", "#dkcs_btnThem", function () { me.moForm(null); });
        on("click", ".dkcs-suaKH", function () { me.moFormId($(this).data("id")); });
        on("click", ".dkcs-xoaKH", function () { me.xoaKH($(this).data("id")); });
        on("click", ".dkcs-lsKH", function () { me.moLog({ strKeHoach_Id: $(this).data("id") }, "Kế hoạch " + $(this).data("ma")); });
        on("click", "#dkcs_btnLuuKH,#dkcs_btnLuuKHCS", function () { me.luuKH($(this).attr("id") === "dkcs_btnLuuKHCS"); });
        on("change", "#dkcsf_ChoPhepThayDoi", function () { $("#dkcsf_SoLan").prop("disabled", !this.checked); });
        on("click", ".dkcs-doiTT", function () { me.doiTrangThai($(this).data("tt")); });
        on("click", "#dkcs_tabs a[data-tab]", function (e) { e.preventDefault(); me.moTab($(this).data("tab")); });
        on("click", "#dkcs_btnDongCT", function () { me.kh = null; $("#dkcs_chitiet").hide(); $("#dkcs_bangKH tbody tr").removeClass("dang-chon"); });
        // Cơ sở
        on("click", "#dkcs_btnThemCS", function () { me.moFormCS(null); });
        on("click", ".dkcs-suaCS", function () { me.moFormCS($(this).data("id")); });
        on("click", ".dkcs-xoaCS", function () { me.xoaCS($(this).data("id")); });
        on("click", "#dkcs_btnLuuCS", function () { me.luuCS(); });
        on("change", "#dkcs_locHLCS", function () { me.napCS(); });
        // Phạm vi
        on("click", "#dkcs_btnThemPV", function () { me.moFormPV(null); });
        on("click", ".dkcs-suaPV", function () { me.moFormPV($(this).data("id")); });
        on("click", ".dkcs-xoaPV", function () { me.xoaPV($(this).data("id")); });
        on("click", "#dkcs_btnLuuPV", function () { me.luuPV(); });
        on("change", "#dkcs_locLoaiPV,#dkcs_locHLPV", function () { me.napPV(); });
        on("change", "#dkcspv_Loai", function () { me.vePVChon(); });
        on("input", "#dkcspv_Tim", function () { me.vePVChon(); });
        // Kết quả
        on("change", "#dkcs_chonKH", function () { me.chon($(this).val()); });
        on("click", "#dkcs_btnTimKQ", function () { me.napKQ(); });
        on("keypress", "#dkcs_kqMaSV", function (e) { if (e.which === 13) { e.preventDefault(); me.napKQ(); } });
        on("input", "#dkcs_kqLoc", function () { me.veKQ(); });
        on("change", "#dkcs_kqCoSo", function () { me.napKQ(); });
        on("click", "#dkcs_kqTabs a[data-kq]", function (e) { e.preventDefault(); me.moTabKQ($(this).data("kq")); });
        on("click", ".dkcs-doiCS", function () { me.moDoiCS($(this).data("id")); });
        on("click", ".dkcs-huyKQ", function () { me.moHuy($(this).data("id")); });
        on("click", ".dkcs-ghiHo", function () { me.moGhiHo($(this).data("id")); });
        on("click", ".dkcs-lsSV", function () { me.moLog({ strKeHoach_Id: me.kh.ID, strCorePerson_Id: $(this).data("person") }, "Người học " + $(this).data("ma")); });
        on("click", "#dkcs_btnLuuKQ", function () { me.luuKQ(); });
        on("click", "#dkcs_btnLuuHuy", function () { me.luuHuy(); });
        on("click", "#dkcs_btnXuatKQ", function () { me.xuat(me.tabKQ === "chua" ? "#dkcs_bangChua" : "#dkcs_bangKQ", "KetQuaDangKyCoSo"); });
        on("click", "#dkcs_btnXuatKH", function () { me.xuat("#dkcs_bangKH", "KeHoachDangKyCoSo"); });
        on("click", "#dkcs_btnLogKH", function () { if (me.kh) me.moLog({ strKeHoach_Id: me.kh.ID }, "Kế hoạch " + me.kh.MA); });
        on("click", "#dkcslog_btnTim", function () { me.napLog(); });
        on("dblclick", "#dkcslog_tb tr[data-id]", function () { me.xemLog($(this).data("id")); });
        on("click", ".dkcs-xemLog", function () { me.xemLog($(this).data("id")); });
        me.napCoSoDM();
        if (me.chiKetQua) me.napDSChon(); else me.napDS();
    },

    /* ---------------- tiện ích ---------------- */
    e: function (s) {
        return (s === null || s === undefined) ? "" : String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    bao: function (msg, loai) { edu.system.alert(msg, loai || "w"); },
    goi: function (act, thamSo, layCa) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({ action: act[0], func: act[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId, strChucNang_Id: edu.system.strChucNang_Id || "" }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(layCa ? data : (data.Data || []));
                },
                error: function (er) {
                    var m = er && er.responseJSON && er.responseJSON.Message;
                    reject(new Error(m || (er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API")));
                },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },
    so: function (v) { return (v === null || v === undefined || v === "") ? null : Number(v); },
    dinhSo: function (v) { return (v === null || v === undefined || v === "") ? "" : Number(v).toLocaleString("vi-VN"); },
    // Chuỗi ngày trong DB có thể là dd/mm/yyyy[ hh:mi[:ss]], dd-MON-rr, ISO (cột DATE) -> Date
    docNgay: function (s) {
        if (!s) return null;
        s = String(s).trim();
        var m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
        if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
        m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
        if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
        m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{2,4})(?:\s+(\d{1,2}):(\d{2}))?/);
        if (m) {
            var th = "JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC".indexOf(m[2].toUpperCase()) / 3;
            var y = +m[3]; if (y < 100) y += (y < 50 ? 2000 : 1900);
            if (th >= 0) return new Date(y, th, +m[1], +(m[4] || 0), +(m[5] || 0));
        }
        var d = new Date(s); return isNaN(d) ? null : d;
    },
    p2: function (n) { return (n < 10 ? "0" : "") + n; },
    hienNgay: function (s, coGio) {
        var d = this.docNgay(s); if (!d) return this.e(s || "");
        var t = this.p2(d.getDate()) + "/" + this.p2(d.getMonth() + 1) + "/" + d.getFullYear();
        if (coGio !== false && (d.getHours() || d.getMinutes())) t += " " + this.p2(d.getHours()) + ":" + this.p2(d.getMinutes());
        return t;
    },
    // giá trị cho <input type=datetime-local>
    ngayInput: function (s) {
        var d = this.docNgay(s); if (!d) return "";
        return d.getFullYear() + "-" + this.p2(d.getMonth() + 1) + "-" + this.p2(d.getDate()) + "T" + this.p2(d.getHours()) + ":" + this.p2(d.getMinutes());
    },
    // giá trị input -> chuỗi gửi API "dd/MM/yyyy HH:mm" (DAL đổi sang DATE)
    ngayGui: function (v) {
        var d = this.docNgay(v); if (!d) return "";
        return this.p2(d.getDate()) + "/" + this.p2(d.getMonth() + 1) + "/" + d.getFullYear() + " " + this.p2(d.getHours()) + ":" + this.p2(d.getMinutes());
    },
    badgeTT: function (c) { var t = this.TT[c] || [c || "", "dkcs-tt-xam"]; return '<span class="dkcs-tt ' + t[1] + '">' + this.e(t[0]) + '</span>'; },
    xuat: function (sel, ten) {
        var $t = $(sel); if (!$t.find("tbody tr").length) { this.bao("Không có dữ liệu để xuất."); return; }
        var $c = $t.clone(); $c.find(".dkcs-khongxuat").remove();
        var html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>' + $c[0].outerHTML + '</body></html>';
        var a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["﻿" + html], { type: "application/vnd.ms-excel" }));
        a.download = ten + ".xls"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    trong: function (cot, msg) { return '<tr><td colspan="' + cot + '" class="dkcs-trong">' + msg + '</td></tr>'; },
    dangTai: function (cot) { return this.trong(cot, '<i class="fa fa-spinner fa-spin"></i> Đang tải...'); },

    /* ---------------- danh mục cơ sở ---------------- */
    napCoSoDM: function () {
        var me = this;
        edu.system.makeRequest({
            success: function (data) { if (data && data.Success) me.dsCoSoDM = data.Data || []; },
            error: function () { },
            type: "GET", action: "KHCT_CoSoDaoTao/LayDanhSach", contentType: true,
            data: { action: "KHCT_CoSoDaoTao/LayDanhSach", type: "GET", pageIndex: 1, pageSize: 10000 }, fakedb: []
        }, false, false, false, null);
    },

    /* ---------------- MH01: danh sách kế hoạch ---------------- */
    napDS: function (chonId) {
        var me = this, ph = ++me.phien;
        $("#dkcs_bangKH tbody").html(me.dangTai(12));
        return me.goi(me.ACT.DS_KH, {
            strMa: $.trim($("#dkcs_locMa").val()), strTen: $.trim($("#dkcs_locTen").val()),
            strTrangThaiCode: $("#dkcs_locTT").val() || "", dHieuLuc: me.so($("#dkcs_locHL").val()),
            strTuNgay: me.ngayGui($("#dkcs_locTu").val()), strDenNgay: me.ngayGui($("#dkcs_locDen").val())
        }).then(function (ds) {
            if (ph !== me.phien) return;
            me.dsKH = ds; me.veDS();
            var id = chonId || (me.kh && me.kh.ID);
            if (id) me.chon(id, true);
        }).catch(function (er) { $("#dkcs_bangKH tbody").html(me.trong(12, '<span class="text-danger">' + me.e(er.message) + '</span>')); });
    },
    veDS: function () {
        var me = this, ds = me.dsKH;
        $("#dkcs_lblTong").text(ds.length);
        if (!ds.length) { $("#dkcs_bangKH tbody").html(me.trong(12, 'Chưa có kế hoạch. Bấm <b>Thêm mới</b>.')); return; }
        $("#dkcs_bangKH tbody").html(ds.map(function (x, i) {
            var xoaDuoc = x.TRANGTHAI_CODE === "NHAP" && !Number(x.SO_KETQUA);
            return '<tr data-id="' + me.e(x.ID) + '"' + (me.kh && me.kh.ID === x.ID ? ' class="dang-chon"' : '') + '>' +
                '<td class="text-center">' + (i + 1) + '</td>' +
                '<td><a class="dkcs-moKH dkcs-ma" data-id="' + me.e(x.ID) + '">' + me.e(x.MA) + '</a></td>' +
                '<td title="' + me.e(x.MOTA) + '">' + me.e(x.TEN) + '</td>' +
                '<td class="text-nowrap">' + me.hienNgay(x.TU_NGAY) + '</td><td class="text-nowrap">' + me.hienNgay(x.DEN_NGAY) + '</td>' +
                '<td class="text-center">' + me.badgeTT(x.TRANGTHAI_CODE) + '</td>' +
                '<td class="text-center">' + (Number(x.DANG_TRONG_HAN) ? '<span class="dkcs-cham" title="Đang trong thời gian đăng ký">●</span>' : '') + '</td>' +
                '<td class="text-center' + (Number(x.SO_COSO) ? '' : ' dkcs-so0') + '">' + me.e(x.SO_COSO || 0) + '</td>' +
                '<td class="text-center' + (Number(x.SO_PHAMVI) ? '' : ' dkcs-so0') + '">' + me.e(x.SO_PHAMVI || 0) + '</td>' +
                '<td class="text-end">' + me.dinhSo(x.SO_KETQUA || 0) + '</td>' +
                '<td class="text-center">' + (Number(x.HIEULUC) ? '<i class="fa fa-check-square-o dkcs-xanh"></i>' : '<i class="fa fa-square-o"></i>') + '</td>' +
                '<td class="text-nowrap text-center dkcs-khongxuat">' +
                '<a class="dkcs-icon dkcs-suaKH" data-id="' + me.e(x.ID) + '" title="Sửa"><i class="fa fa-pencil"></i></a>' +
                (xoaDuoc ? '<a class="dkcs-icon dkcs-do dkcs-xoaKH" data-id="' + me.e(x.ID) + '" title="Xóa"><i class="fa fa-trash"></i></a>' : '') +
                '<a class="dkcs-icon dkcs-lsKH" data-id="' + me.e(x.ID) + '" data-ma="' + me.e(x.MA) + '" title="Lịch sử"><i class="fa fa-history"></i></a></td></tr>';
        }).join(""));
    },
    // Trang Kết quả: chỉ cần combo chọn kế hoạch
    napDSChon: function () {
        var me = this;
        me.goi(me.ACT.DS_KH, { strMa: "", strTen: "", strTrangThaiCode: "", dHieuLuc: null, strTuNgay: "", strDenNgay: "" }).then(function (ds) {
            me.dsKH = ds.filter(function (x) { return x.TRANGTHAI_CODE !== "NHAP"; }).concat(ds.filter(function (x) { return x.TRANGTHAI_CODE === "NHAP"; }));
            $("#dkcs_chonKH").html('<option value="">-- Chọn kế hoạch --</option>' + me.dsKH.map(function (x) {
                return '<option value="' + me.e(x.ID) + '">' + me.e(x.MA + " – " + x.TEN) + ' (' + me.e((me.TT[x.TRANGTHAI_CODE] || [x.TRANGTHAI_CODE])[0]) + ')</option>';
            }).join(""));
            var dm = me.dsKH.filter(function (x) { return x.TRANGTHAI_CODE === "DANG_MO"; })[0] || me.dsKH[0];
            if (dm) { $("#dkcs_chonKH").val(dm.ID); me.chon(dm.ID); }
        }).catch(function (er) { me.bao("Không lấy được danh sách kế hoạch: " + er.message); });
    },
    chon: function (id, giuTab) {
        var me = this;
        if (!id) { me.kh = null; $("#dkcs_chitiet").hide(); return; }
        $("#dkcs_bangKH tbody tr").removeClass("dang-chon").filter('[data-id="' + id + '"]').addClass("dang-chon");
        return me.goi(me.ACT.LAY_KH, { strId: id }).then(function (ds) {
            if (!ds.length) { me.bao("Không tìm thấy kế hoạch."); return; }
            if (!me.kh || me.kh.ID !== ds[0].ID) { me.dsChuaDaNap = null; me.dsChua = []; me.dsKQ = []; $("#dkcs_lblSoChua").text("…"); }
            me.kh = ds[0];
            me.veDau();
            $("#dkcs_chitiet").show();
            me.moTab(me.chiKetQua ? "ketqua" : (giuTab ? me.tab : "coso"));
        }).catch(function (er) { me.bao(er.message); });
    },
    veDau: function () {
        var me = this, k = me.kh, tt = k.TRANGTHAI_CODE;
        var nut = '';
        if (!me.chiKetQua) {
            if (tt === "NHAP" || tt === "TAM_DUNG") nut += '<a class="btn btn-success dkcs-doiTT" data-tt="DANG_MO"><i class="fa fa-play"></i> Mở đăng ký</a>';
            if (tt === "DANG_MO") nut += '<a class="btn btn-warning dkcs-doiTT" data-tt="TAM_DUNG"><i class="fa fa-pause"></i> Tạm dừng</a>';
            if (tt === "DANG_MO" || tt === "TAM_DUNG") nut += '<a class="btn btn-danger dkcs-doiTT" data-tt="DA_DONG"><i class="fa fa-stop"></i> Đóng đăng ký</a>';
            if (tt === "DA_DONG") nut += '<a class="btn btn-default dkcs-doiTT" data-tt="DANG_MO"><i class="fa fa-undo"></i> Mở lại</a>';
            nut += '<a class="btn btn-default dkcs-suaKH" data-id="' + me.e(k.ID) + '"><i class="fa fa-pencil"></i> Sửa</a>';
        }
        nut += '<a class="btn btn-default" id="dkcs_btnLogKH"><i class="fa fa-history"></i> Lịch sử</a>';
        if (!me.chiKetQua) nut += '<a class="btn btn-default" id="dkcs_btnDongCT" title="Đóng chi tiết"><i class="fa fa-times"></i></a>';
        $("#dkcs_dau").html(
            '<div class="dkcs-dau-trai"><div class="dkcs-dau-ten"><span class="dkcs-ma">' + me.e(k.MA) + '</span> ' + me.e(k.TEN) + '</div>' +
            '<div class="dkcs-dau-phu"><i class="fa fa-clock-o"></i> ' + me.hienNgay(k.TU_NGAY) + ' → ' + me.hienNgay(k.DEN_NGAY) +
            ' &nbsp;|&nbsp; ' + me.badgeTT(tt) + (Number(k.DANG_TRONG_HAN) ? ' <span class="dkcs-tt dkcs-tt-xanh">● Trong hạn</span>' : '') +
            (Number(k.HIEULUC) ? '' : ' <span class="dkcs-tt dkcs-tt-do">Hết hiệu lực</span>') +
            ' &nbsp;|&nbsp; Chốt: ' + (k.NGAY_CHOT ? me.hienNgay(k.NGAY_CHOT) : '<i>không khóa sổ</i>') +
            ' &nbsp;|&nbsp; Số CS: <b class="' + (Number(k.SO_COSO) ? '' : 'text-danger') + '">' + me.e(k.SO_COSO || 0) + '</b>' +
            ' · Số PV: <b class="' + (Number(k.SO_PHAMVI) ? '' : 'text-danger') + '">' + me.e(k.SO_PHAMVI || 0) + '</b>' +
            ' · Số KQ: <b>' + me.dinhSo(k.SO_KETQUA || 0) + '</b></div>' +
            '<div class="dkcs-dau-phu">Đổi cơ sở: ' + (Number(k.CHO_PHEP_THAYDOI) ? 'có' + (k.SO_LAN_THAYDOI_TOIDA !== null && k.SO_LAN_THAYDOI_TOIDA !== "" && k.SO_LAN_THAYDOI_TOIDA !== undefined ? ' (tối đa ' + me.e(k.SO_LAN_THAYDOI_TOIDA) + ' lần)' : ' (không giới hạn)') : 'không') +
            ' · Hủy: ' + (Number(k.CHO_PHEP_HUY) ? 'có' : 'không') + ' · Bắt buộc chọn: ' + (Number(k.BATBUOC_CHON) ? 'có' : 'không') + '</div></div>' +
            '<div class="dkcs-nut">' + nut + '</div>');
        $("#dkcs_tabs").toggle(!me.chiKetQua);
    },
    moTab: function (t) {
        var me = this; me.tab = t;
        $("#dkcs_tabs a").removeClass("active").filter('[data-tab="' + t + '"]').addClass("active");
        $(".dkcs-tabnd").hide(); $("#dkcs_tab_" + t).show();
        if (t === "coso") me.napCS();
        else if (t === "phamvi") me.napPV();
        else if (t === "ketqua") me.vaoKQ();
    },

    /* ---------------- MH02: form kế hoạch ---------------- */
    moFormId: function (id) {
        var me = this;
        me.goi(me.ACT.LAY_KH, { strId: id }).then(function (ds) { if (ds.length) me.moForm(ds[0]); }).catch(function (er) { me.bao(er.message); });
    },
    moForm: function (k) {
        var me = this, moi = !k; k = k || { TRANGTHAI_CODE: "NHAP", HIEULUC: 1, CHO_PHEP_THAYDOI: 1, CHO_PHEP_HUY: 1, BATBUOC_CHON: 0 };
        me.khForm = moi ? null : k;
        $("#dkcsf_tieude").text(moi ? "Thêm mới kế hoạch" : "Sửa kế hoạch: " + k.MA);
        $("#dkcsf_canhbao").toggle(!moi && Number(k.SO_KETQUA) > 0).html('<i class="fa fa-exclamation-triangle"></i> Kế hoạch đã có ' + me.dinhSo(k.SO_KETQUA) + ' kết quả đăng ký — thay đổi thời gian / cấu hình ảnh hưởng tới sinh viên.');
        $("#dkcsf_Ma").val(k.MA || ""); $("#dkcsf_Ten").val(k.TEN || ""); $("#dkcsf_MoTa").val(k.MOTA || "");
        $("#dkcsf_TuNgay").val(me.ngayInput(k.TU_NGAY)); $("#dkcsf_DenNgay").val(me.ngayInput(k.DEN_NGAY)); $("#dkcsf_NgayChot").val(me.ngayInput(k.NGAY_CHOT));
        $("#dkcsf_TrangThai").html(me.badgeTT(k.TRANGTHAI_CODE));
        $("#dkcsf_HieuLuc").prop("checked", Number(k.HIEULUC) === 1);
        $("#dkcsf_ChoPhepThayDoi").prop("checked", Number(k.CHO_PHEP_THAYDOI) === 1);
        $("#dkcsf_SoLan").val(k.SO_LAN_THAYDOI_TOIDA === null || k.SO_LAN_THAYDOI_TOIDA === undefined ? "" : k.SO_LAN_THAYDOI_TOIDA).prop("disabled", Number(k.CHO_PHEP_THAYDOI) !== 1);
        $("#dkcsf_ChoPhepHuy").prop("checked", Number(k.CHO_PHEP_HUY) === 1);
        $("#dkcsf_BatBuoc").prop("checked", Number(k.BATBUOC_CHON) === 1);
        $("#dkcsf_GhiChu").val(k.GHICHU || "");
        $("#dkcs_btnLuuKHCS").toggle(moi);
        $("#dkcs_mdKH").modal("show");
    },
    thamSoKH: function (k, ttMoi) {
        // Sua_KH ghi đè mọi cột: luôn gửi đủ trường từ bản Lay_KH
        var me = this;
        return {
            strId: k.ID, strMa: k.MA, strTen: k.TEN, strMoTa: k.MOTA || "",
            strTuNgay: me.ngayGui(k.TU_NGAY), strDenNgay: me.ngayGui(k.DEN_NGAY),
            strTrangThaiCode: ttMoi || k.TRANGTHAI_CODE, dHieuLuc: me.so(k.HIEULUC),
            dChoPhepThayDoi: me.so(k.CHO_PHEP_THAYDOI), dChoPhepHuy: me.so(k.CHO_PHEP_HUY),
            dSoLanThayDoiToiDa: me.so(k.SO_LAN_THAYDOI_TOIDA), dBatBuocChon: me.so(k.BATBUOC_CHON),
            strNgayChot: me.ngayGui(k.NGAY_CHOT), strGhiChu: k.GHICHU || ""
        };
    },
    luuKH: function (sangCoSo) {
        var me = this, k = me.khForm;
        var ts = {
            strMa: $.trim($("#dkcsf_Ma").val()), strTen: $.trim($("#dkcsf_Ten").val()), strMoTa: $("#dkcsf_MoTa").val(),
            strTuNgay: me.ngayGui($("#dkcsf_TuNgay").val()), strDenNgay: me.ngayGui($("#dkcsf_DenNgay").val()),
            strNgayChot: me.ngayGui($("#dkcsf_NgayChot").val()),
            dHieuLuc: $("#dkcsf_HieuLuc").is(":checked") ? 1 : 0,
            dChoPhepThayDoi: $("#dkcsf_ChoPhepThayDoi").is(":checked") ? 1 : 0,
            dSoLanThayDoiToiDa: $("#dkcsf_ChoPhepThayDoi").is(":checked") ? me.so($("#dkcsf_SoLan").val()) : null,
            dChoPhepHuy: $("#dkcsf_ChoPhepHuy").is(":checked") ? 1 : 0,
            dBatBuocChon: $("#dkcsf_BatBuoc").is(":checked") ? 1 : 0,
            strGhiChu: $("#dkcsf_GhiChu").val()
        };
        if (!ts.strMa) { me.bao("Nhập mã kế hoạch."); $("#dkcsf_Ma").focus(); return; }
        if (!ts.strTen) { me.bao("Nhập tên kế hoạch."); $("#dkcsf_Ten").focus(); return; }
        if (!ts.strTuNgay || !ts.strDenNgay) { me.bao("Nhập Từ ngày và Đến ngày."); return; }
        if (me.docNgay($("#dkcsf_DenNgay").val()) <= me.docNgay($("#dkcsf_TuNgay").val())) { me.bao("Đến ngày phải sau Từ ngày."); return; }
        if (ts.strNgayChot && me.docNgay($("#dkcsf_NgayChot").val()) < me.docNgay($("#dkcsf_DenNgay").val()) && !confirm("Ngày chốt đang trước Đến ngày. Sau ngày chốt mọi thay đổi kết quả bị khóa. Vẫn lưu?")) return;
        if (ts.dSoLanThayDoiToiDa !== null && (isNaN(ts.dSoLanThayDoiToiDa) || ts.dSoLanThayDoiToiDa < 0)) { me.bao("Số lần đổi tối đa phải ≥ 0 (để trống = không giới hạn)."); return; }
        var act, p;
        if (k) { act = me.ACT.SUA_KH; p = $.extend({}, ts, { strId: k.ID, strTrangThaiCode: k.TRANGTHAI_CODE }); }
        else { act = me.ACT.THEM_KH; p = $.extend({}, ts, { strId: "", strTrangThaiCode: "NHAP" }); }
        me.goi(act, p, true).then(function (data) {
            var id = k ? k.ID : data.Id;
            $("#dkcs_mdKH").modal("hide");
            me.bao(k ? "Đã lưu kế hoạch." : "Đã thêm kế hoạch (trạng thái Nháp).", "s");
            if (me.chiKetQua) { me.chon(id, true); return; }
            me.napDS(id).then(function () { if (sangCoSo && id) setTimeout(function () { me.moTab("coso"); me.moFormCS(null); }, 300); });
        }).catch(function (er) { me.bao(er.message); });
    },
    xoaKH: function (id) {
        var me = this, x = me.dsKH.filter(function (k) { return k.ID === id; })[0];
        if (!confirm("Xóa kế hoạch " + (x ? x.MA + " – " + x.TEN : "") + "?")) return;
        me.goi(me.ACT.XOA_KH, { strId: id }).then(function () {
            me.bao("Đã xóa kế hoạch.", "s");
            if (me.kh && me.kh.ID === id) { me.kh = null; $("#dkcs_chitiet").hide(); }
            me.napDS();
        }).catch(function (er) { me.bao(er.message); });
    },
    doiTrangThai: function (tt) {
        var me = this, k = me.kh; if (!k) return;
        var hoi = {
            DANG_MO: "Mở đăng ký cho kế hoạch " + k.MA + "?\nSinh viên thuộc phạm vi sẽ đăng ký được trong khoảng " + me.hienNgay(k.TU_NGAY) + " → " + me.hienNgay(k.DEN_NGAY) + ".",
            TAM_DUNG: "Tạm dừng kế hoạch " + k.MA + "?\nSinh viên sẽ không thao tác được cho tới khi mở lại.",
            DA_DONG: "Đóng đăng ký kế hoạch " + k.MA + "?" + (k.NGAY_CHOT ? "" : "\n(Kế hoạch chưa có Ngày chốt: cán bộ vẫn sửa được kết quả. Muốn khóa sổ hãy Sửa kế hoạch và nhập Ngày chốt.)")
        }[tt];
        if (!confirm(hoi)) return;
        // Lay_KH lại cho chắc rồi Sua_KH giữ nguyên mọi trường, chỉ đổi trạng thái
        me.goi(me.ACT.LAY_KH, { strId: k.ID }).then(function (ds) {
            if (!ds.length) throw new Error("Không tìm thấy kế hoạch.");
            return me.goi(me.ACT.SUA_KH, me.thamSoKH(ds[0], tt));
        }).then(function () {
            me.bao("Đã chuyển trạng thái: " + me.TT[tt][0] + ".", "s");
            if (me.chiKetQua) me.chon(k.ID, true); else me.napDS(k.ID);
        }).catch(function (er) { me.bao(er.message); });
    },

    /* ---------------- MH03: cơ sở của kế hoạch ---------------- */
    napCS: function () {
        var me = this; if (!me.kh) return;
        $("#dkcs_bangCS tbody").html(me.dangTai(10));
        return me.goi(me.ACT.DS_KHCS, { strKeHoach_Id: me.kh.ID, strCoSoDaoTao_Id: "", dHieuLuc: me.so($("#dkcs_locHLCS").val()) }).then(function (ds) {
            me.dsKHCS = ds;
            if (!ds.length) { $("#dkcs_bangCS tbody").html(me.trong(10, 'Chưa gắn cơ sở nào. Bấm <b>Thêm cơ sở</b>.')); return; }
            $("#dkcs_bangCS tbody").html(ds.map(function (x, i) {
                var conLai = x.SO_CON_LAI === null || x.SO_CON_LAI === undefined || x.SO_CON_LAI === "" ? "" : Number(x.SO_CON_LAI);
                return '<tr' + (Number(x.HIEULUC) ? '' : ' class="dkcs-mo"') + '><td class="text-center">' + me.e(x.THU_TU || (i + 1)) + '</td>' +
                    '<td><span class="dkcs-ma">' + me.e(x.COSO_MA) + '</span></td><td>' + me.e(x.COSO_TEN) + '</td><td>' + me.e(x.DIA_CHI) + '</td>' +
                    '<td class="text-end">' + (x.SO_LUONG_TOI_DA === null || x.SO_LUONG_TOI_DA === undefined || x.SO_LUONG_TOI_DA === "" ? '<i class="dkcs-nhat">không giới hạn</i>' : me.dinhSo(x.SO_LUONG_TOI_DA)) + '</td>' +
                    '<td class="text-end">' + me.dinhSo(x.SO_DA_CHON || 0) + '</td>' +
                    '<td class="text-end' + (conLai !== "" && conLai <= 0 ? ' text-danger fw-bold' : '') + '">' + (conLai === "" ? "" : me.dinhSo(conLai)) + '</td>' +
                    '<td class="text-center">' + (Number(x.HIEULUC) ? '<i class="fa fa-check-square-o dkcs-xanh"></i>' : '<i class="fa fa-square-o"></i>') + '</td>' +
                    '<td>' + me.e(x.GHICHU) + '</td>' +
                    '<td class="text-center text-nowrap dkcs-khongxuat"><a class="dkcs-icon dkcs-suaCS" data-id="' + me.e(x.ID) + '" title="Sửa"><i class="fa fa-pencil"></i></a>' +
                    (Number(x.SO_DA_CHON) ? '' : '<a class="dkcs-icon dkcs-do dkcs-xoaCS" data-id="' + me.e(x.ID) + '" title="Xóa"><i class="fa fa-trash"></i></a>') + '</td></tr>';
            }).join(""));
        }).catch(function (er) { $("#dkcs_bangCS tbody").html(me.trong(10, '<span class="text-danger">' + me.e(er.message) + '</span>')); });
    },
    moFormCS: function (id) {
        var me = this, x = id ? me.dsKHCS.filter(function (c) { return c.ID === id; })[0] : null;
        me.csForm = x || null;
        var daDung = {}; me.dsKHCS.forEach(function (c) { if (!x || c.ID !== x.ID) daDung[c.COSODAOTAO_ID] = 1; });
        var opt = '<option value="">-- Chọn cơ sở --</option>' + me.dsCoSoDM.filter(function (c) { return !daDung[c.ID]; }).map(function (c) {
            return '<option value="' + me.e(c.ID) + '">' + me.e((c.MA ? c.MA + " – " : "") + c.TEN) + '</option>';
        }).join("");
        if (!me.dsCoSoDM.length && x) opt += '<option value="' + me.e(x.COSODAOTAO_ID) + '">' + me.e(x.COSO_TEN) + '</option>';
        $("#dkcscs_CoSo").html(opt).val(x ? x.COSODAOTAO_ID : "").prop("disabled", !!(x && Number(x.SO_DA_CHON) > 0));
        $("#dkcscs_khoa").toggle(!!(x && Number(x.SO_DA_CHON) > 0));
        $("#dkcscs_ThuTu").val(x ? (x.THU_TU || "") : (me.dsKHCS.length + 1));
        $("#dkcscs_ChiTieu").val(x ? (x.SO_LUONG_TOI_DA === null || x.SO_LUONG_TOI_DA === undefined ? "" : x.SO_LUONG_TOI_DA) : "");
        $("#dkcscs_HieuLuc").prop("checked", x ? Number(x.HIEULUC) === 1 : true);
        $("#dkcscs_GhiChu").val(x ? (x.GHICHU || "") : "");
        $("#dkcscs_tieude").text(x ? "Sửa cơ sở: " + (x.COSO_TEN || "") : "Thêm cơ sở vào kế hoạch");
        $("#dkcs_mdCS").modal("show");
    },
    luuCS: function () {
        var me = this, x = me.csForm;
        var p = {
            strId: x ? x.ID : "", strKeHoach_Id: me.kh.ID, strCoSoDaoTao_Id: $("#dkcscs_CoSo").val() || "",
            dThuTu: me.so($("#dkcscs_ThuTu").val()), dSoLuongToiDa: me.so($("#dkcscs_ChiTieu").val()),
            dHieuLuc: $("#dkcscs_HieuLuc").is(":checked") ? 1 : 0, strGhiChu: $("#dkcscs_GhiChu").val()
        };
        if (!p.strCoSoDaoTao_Id) { me.bao("Chọn cơ sở đào tạo."); return; }
        if (p.dSoLuongToiDa !== null && (isNaN(p.dSoLuongToiDa) || p.dSoLuongToiDa < 0)) { me.bao("Chỉ tiêu phải ≥ 0 (để trống = không giới hạn)."); return; }
        if (x && p.dSoLuongToiDa !== null && p.dSoLuongToiDa < Number(x.SO_DA_CHON || 0) &&
            !confirm("Chỉ tiêu mới (" + p.dSoLuongToiDa + ") nhỏ hơn số đã chọn (" + x.SO_DA_CHON + "). Sinh viên đã chọn giữ nguyên, cơ sở chỉ ngừng nhận thêm. Tiếp tục?")) return;
        me.goi(x ? me.ACT.SUA_KHCS : me.ACT.THEM_KHCS, p).then(function () {
            $("#dkcs_mdCS").modal("hide"); me.bao("Đã lưu cơ sở.", "s"); me.napCS(); me.capNhatDau();
        }).catch(function (er) { me.bao(er.message); });
    },
    xoaCS: function (id) {
        var me = this, x = me.dsKHCS.filter(function (c) { return c.ID === id; })[0];
        if (!confirm("Xóa cơ sở " + (x ? x.COSO_TEN : "") + " khỏi kế hoạch?")) return;
        me.goi(me.ACT.XOA_KHCS, { strId: id }).then(function () { me.bao("Đã xóa.", "s"); me.napCS(); me.capNhatDau(); }).catch(function (er) { me.bao(er.message); });
    },
    capNhatDau: function () {
        var me = this; if (!me.kh) return;
        me.goi(me.ACT.LAY_KH, { strId: me.kh.ID }).then(function (ds) {
            if (!ds.length) return; me.kh = ds[0]; me.veDau();
            var i = me.dsKH.map(function (k) { return k.ID; }).indexOf(me.kh.ID);
            if (i >= 0 && !me.chiKetQua) { me.dsKH[i] = me.kh; me.veDS(); }
        }).catch(function () { });
    },

    /* ---------------- MH04: phạm vi ---------------- */
    napPV: function () {
        var me = this; if (!me.kh) return;
        $("#dkcs_bangPV tbody").html(me.dangTai(8));
        var hl = $("#dkcs_locHLPV").val(), loai = $("#dkcs_locLoaiPV").val();
        return me.goi(me.ACT.DS_PV, { strKeHoach_Id: me.kh.ID, strPhamViApDung_Id: "", dIsAllowed: null, dHieuLuc: me.so(hl) }).then(function (ds) {
            me.dsPV = ds;
            var v = ds.filter(function (x) { return !loai || x.LOAI_PHAMVI === loai; });
            if (!v.length) { $("#dkcs_bangPV tbody").html(me.trong(8, 'Chưa khai phạm vi. Cần ít nhất 1 phạm vi <b>Cho phép</b> thì mới mở đăng ký được.')); return; }
            $("#dkcs_bangPV tbody").html(v.map(function (x) {
                return '<tr' + (Number(x.HIEULUC) ? '' : ' class="dkcs-mo"') + '><td class="text-center">' + me.e(x.PRIORITY_NO === null || x.PRIORITY_NO === undefined ? "" : x.PRIORITY_NO) + '</td>' +
                    '<td>' + (x.LOAI_PHAMVI === "HE" ? "Hệ" : x.LOAI_PHAMVI === "KHOA" ? "Khóa" : '<span class="text-danger">?</span>') + '</td>' +
                    '<td><span class="dkcs-ma">' + me.e(x.PHAMVI_MA) + '</span></td><td>' + me.e(x.PHAMVI_TEN || x.PHAMVIAPDUNG_ID) + '</td>' +
                    '<td class="text-center">' + (Number(x.IS_ALLOWED) ? '<span class="dkcs-tt dkcs-tt-xanh">Cho phép</span>' : '<span class="dkcs-tt dkcs-tt-do">Loại trừ</span>') + '</td>' +
                    '<td class="text-center">' + (Number(x.HIEULUC) ? '<i class="fa fa-check-square-o dkcs-xanh"></i>' : '<i class="fa fa-square-o"></i>') + '</td>' +
                    '<td>' + me.e(x.GHICHU) + '</td>' +
                    '<td class="text-center text-nowrap dkcs-khongxuat"><a class="dkcs-icon dkcs-suaPV" data-id="' + me.e(x.ID) + '" title="Sửa"><i class="fa fa-pencil"></i></a>' +
                    '<a class="dkcs-icon dkcs-do dkcs-xoaPV" data-id="' + me.e(x.ID) + '" title="Xóa"><i class="fa fa-trash"></i></a></td></tr>';
            }).join(""));
        }).catch(function (er) { $("#dkcs_bangPV tbody").html(me.trong(8, '<span class="text-danger">' + me.e(er.message) + '</span>')); });
    },
    napPVChon: function () {
        var me = this;
        if (me.dsPVChon) return Promise.resolve(me.dsPVChon);
        return me.goi(me.ACT.DS_PHAMVI_CHON, { strLoai: "" }).then(function (ds) { me.dsPVChon = ds; return ds; });
    },
    vePVChon: function (chonId) {
        var me = this, loai = $("#dkcspv_Loai").val(), tk = $.trim($("#dkcspv_Tim").val() || "").toLowerCase();
        var cu = chonId || $("#dkcspv_PhamVi").val();
        var heTen = {}; (me.dsPVChon || []).forEach(function (x) { if (x.LOAI_PHAMVI === "HE") heTen[x.ID] = x.TEN; });
        var ds = (me.dsPVChon || []).filter(function (x) {
            return (!loai || x.LOAI_PHAMVI === loai) && (!tk || ((x.MA || "") + " " + (x.TEN || "")).toLowerCase().indexOf(tk) >= 0 || x.ID === cu);
        });
        var html = '<option value="">-- Chọn phạm vi --</option>', nhom = null;
        ds.forEach(function (x) {
            var g = x.LOAI_PHAMVI === "HE" ? "Hệ đào tạo" : ("Khóa" + (x.CHA_ID && heTen[x.CHA_ID] ? " – " + heTen[x.CHA_ID] : ""));
            if (g !== nhom) { if (nhom !== null) html += '</optgroup>'; html += '<optgroup label="' + me.e(g) + '">'; nhom = g; }
            html += '<option value="' + me.e(x.ID) + '">' + me.e((x.MA ? x.MA + " – " : "") + x.TEN) + '</option>';
        });
        if (nhom !== null) html += '</optgroup>';
        $("#dkcspv_PhamVi").html(html).val(cu || "");
    },
    moFormPV: function (id) {
        var me = this, x = id ? (me.dsPV || []).filter(function (p) { return p.ID === id; })[0] : null;
        me.pvForm = x || null;
        $("#dkcspv_tieude").text(x ? "Sửa phạm vi" : "Thêm phạm vi áp dụng");
        $("#dkcspv_Loai").val(x ? (x.LOAI_PHAMVI || "") : ""); $("#dkcspv_Tim").val("");
        $("#dkcspv_PhamVi").html('<option value="">Đang tải...</option>');
        $("input[name=dkcspv_Kieu][value=" + (x && !Number(x.IS_ALLOWED) ? "0" : "1") + "]").prop("checked", true);
        $("#dkcspv_ThuTu").val(x ? (x.PRIORITY_NO === null || x.PRIORITY_NO === undefined ? "" : x.PRIORITY_NO) : ((me.dsPV || []).length + 1));
        $("#dkcspv_HieuLuc").prop("checked", x ? Number(x.HIEULUC) === 1 : true);
        $("#dkcspv_GhiChu").val(x ? (x.GHICHU || "") : "");
        $("#dkcs_mdPV").modal("show");
        me.napPVChon().then(function () { me.vePVChon(x ? x.PHAMVIAPDUNG_ID : ""); }).catch(function (er) { me.bao("Không lấy được danh mục Hệ/Khóa: " + er.message); });
    },
    luuPV: function () {
        var me = this, x = me.pvForm;
        var p = {
            strId: x ? x.ID : "", strKeHoach_Id: me.kh.ID, strPhamViApDung_Id: $("#dkcspv_PhamVi").val() || "",
            dIsAllowed: Number($("input[name=dkcspv_Kieu]:checked").val() || 1), dIncludeChildren: 0,
            dPriorityNo: me.so($("#dkcspv_ThuTu").val()), dHieuLuc: $("#dkcspv_HieuLuc").is(":checked") ? 1 : 0, strGhiChu: $("#dkcspv_GhiChu").val()
        };
        if (!p.strPhamViApDung_Id) { me.bao("Chọn Hệ hoặc Khóa đào tạo."); return; }
        me.goi(x ? me.ACT.SUA_PV : me.ACT.THEM_PV, p).then(function () {
            $("#dkcs_mdPV").modal("hide"); me.bao("Đã lưu phạm vi.", "s"); me.napPV(); me.capNhatDau();
        }).catch(function (er) { me.bao(er.message); });
    },
    xoaPV: function (id) {
        var me = this, x = (me.dsPV || []).filter(function (p) { return p.ID === id; })[0];
        var msg = "Xóa phạm vi " + (x ? (x.PHAMVI_TEN || "") : "") + "?";
        if (me.kh.TRANGTHAI_CODE === "DANG_MO" && x && Number(x.IS_ALLOWED)) msg += "\nKế hoạch đang mở: sinh viên thuộc phạm vi này sẽ không thấy kế hoạch nữa.";
        if (!confirm(msg)) return;
        me.goi(me.ACT.XOA_PV, { strId: id }).then(function () { me.bao("Đã xóa.", "s"); me.napPV(); me.capNhatDau(); }).catch(function (er) { me.bao(er.message); });
    },

    /* ---------------- MH05: kết quả đăng ký ---------------- */
    tabKQ: "da",
    vaoKQ: function () {
        var me = this;
        $("#dkcs_kqCoSo").html('<option value="">Tất cả cơ sở</option>');
        me.goi(me.ACT.DS_KHCS, { strKeHoach_Id: me.kh.ID, strCoSoDaoTao_Id: "", dHieuLuc: null }).then(function (ds) {
            me.dsKHCS = ds;
            $("#dkcs_kqCoSo").html('<option value="">Tất cả cơ sở</option>' + ds.map(function (x) { return '<option value="' + me.e(x.COSODAOTAO_ID) + '">' + me.e(x.COSO_TEN) + '</option>'; }).join(""));
            me.veTheCS();
        }).catch(function () { });
        me.moTabKQ(me.tabKQ);
    },
    veTheCS: function () {
        var me = this, ds = me.dsKHCS || [];
        var tong = ds.reduce(function (s, x) { return s + Number(x.SO_DA_CHON || 0); }, 0);
        $("#dkcs_theCS").html(ds.map(function (x) {
            var ct = x.SO_LUONG_TOI_DA === null || x.SO_LUONG_TOI_DA === undefined || x.SO_LUONG_TOI_DA === "" ? null : Number(x.SO_LUONG_TOI_DA);
            var da = Number(x.SO_DA_CHON || 0), pt = ct ? Math.min(100, Math.round(da * 100 / ct)) : 0;
            return '<div class="dkcs-the' + (Number(x.HIEULUC) ? '' : ' dkcs-mo') + '"><div class="dkcs-the-ten">' + me.e(x.COSO_TEN) + '</div>' +
                '<div class="dkcs-the-so"><b>' + me.dinhSo(da) + '</b>' + (ct !== null ? ' / ' + me.dinhSo(ct) : '') + '</div>' +
                '<div class="dkcs-the-phu">' + (ct !== null ? 'Còn ' + me.dinhSo(ct - da) + ' chỗ' : 'Không giới hạn chỉ tiêu') + '</div>' +
                (ct ? '<div class="dkcs-thanh"><span style="width:' + pt + '%"' + (pt >= 100 ? ' class="day"' : '') + '></span></div>' : '') + '</div>';
        }).join("") + '<div class="dkcs-the dkcs-the-tong"><div class="dkcs-the-ten">Tổng</div><div class="dkcs-the-so"><b>' + me.dinhSo(tong) + '</b> đã đăng ký</div>' +
            '<div class="dkcs-the-phu" id="dkcs_lblChua">' + (me.dsChuaDaNap ? me.dinhSo(me.dsChua.length) + ' chưa đăng ký' : '&nbsp;') + '</div></div>');
    },
    moTabKQ: function (t) {
        var me = this; me.tabKQ = t;
        $("#dkcs_kqTabs a").removeClass("active").filter('[data-kq="' + t + '"]').addClass("active");
        $("#dkcs_kqDa").toggle(t === "da"); $("#dkcs_kqChua").toggle(t === "chua");
        $(".dkcs-chiDa").toggle(t === "da");
        if (t === "da") me.napKQ(); else me.napChua();
    },
    napKQ: function () {
        var me = this; if (!me.kh) return;
        var ph = ++me.phien;
        $("#dkcs_bangKQ tbody").html(me.dangTai(12));
        me.goi(me.ACT.DS_KQ, {
            strKeHoach_Id: me.kh.ID, strCorePerson_Id: "", strCorePersonStudy_Id: "", strMaNguoiHoc: $.trim($("#dkcs_kqMaSV").val()),
            strCoSoDaoTao_Id: $("#dkcs_kqCoSo").val() || "", strDaoTao_ToChucCT_Id: "", strDaoTao_LopQuanLy_Id: ""
        }).then(function (ds) { if (ph !== me.phien) return; me.dsKQ = ds; me.veKQ(); })
            .catch(function (er) { $("#dkcs_bangKQ tbody").html(me.trong(12, '<span class="text-danger">' + me.e(er.message) + '</span>')); });
        if (!me.dsChuaDaNap) me.napChua(true);
    },
    locChu: function (x, tk) {
        if (!tk) return true;
        return [x.MA_NGUOIHOC, x.HO_TEN, x.LOP_MA, x.LOP_TEN, x.TENCHUONGTRINH, x.MACHUONGTRINH, x.TENKHOA, x.TENHEDAOTAO, x.COSO_TEN].join(" ").toLowerCase().indexOf(tk) >= 0;
    },
    veKQ: function () {
        var me = this, tk = $.trim($("#dkcs_kqLoc").val() || "").toLowerCase();
        if (me.tabKQ === "chua") { me.veChua(); return; }
        var ds = (me.dsKQ || []).filter(function (x) { return me.locChu(x, tk); });
        $("#dkcs_lblKQ").text(me.dinhSo(ds.length) + (ds.length !== (me.dsKQ || []).length ? " / " + me.dinhSo(me.dsKQ.length) : ""));
        if (!ds.length) { $("#dkcs_bangKQ tbody").html(me.trong(12, 'Không có kết quả đăng ký.')); return; }
        var khoa = me.kh.TRANGTHAI_CODE === "NHAP";
        var gioi = 3000, html = ds.slice(0, gioi).map(function (x, i) {
            return '<tr><td class="text-center">' + (i + 1) + '</td><td><span class="dkcs-ma">' + me.e(x.MA_NGUOIHOC) + '</span></td><td class="text-nowrap">' + me.e(x.HO_TEN) + '</td>' +
                '<td>' + me.e(x.TENHEDAOTAO) + (x.TENKHOA ? ' / ' + me.e(x.TENKHOA) : '') + '</td>' +
                '<td>' + me.e(x.TENCHUONGTRINH || x.MACHUONGTRINH) + '</td><td>' + me.e(x.LOP_TEN || x.LOP_MA) + '</td>' +
                '<td><b>' + me.e(x.COSO_TEN) + '</b></td><td class="text-center">' + me.e(x.LAN_THAYDOI || 0) + '</td>' +
                '<td class="text-center">' + (x.NGUOITHUCHIEN_ID && x.NGUOITHUCHIEN_ID === x.CORE_PERSON_ID ? '<span class="dkcs-tt dkcs-tt-xanh">SV</span>' : '<span class="dkcs-tt dkcs-tt-vang" title="' + me.e(x.NGUOITHUCHIEN_ID) + '">Cán bộ</span>') + '</td>' +
                '<td class="text-nowrap">' + me.hienNgay(x.NGAYCAPNHATCUOI || x.NGAY_XACNHAN) + '</td>' +
                '<td>' + me.e(x.GHICHU) + '</td>' +
                '<td class="text-center text-nowrap dkcs-khongxuat">' + (khoa ? '' :
                    '<a class="dkcs-icon dkcs-doiCS" data-id="' + me.e(x.ID) + '" title="Đổi cơ sở"><i class="fa fa-exchange"></i></a>' +
                    '<a class="dkcs-icon dkcs-do dkcs-huyKQ" data-id="' + me.e(x.ID) + '" title="Hủy hộ"><i class="fa fa-trash"></i></a>') +
                '<a class="dkcs-icon dkcs-lsSV" data-person="' + me.e(x.CORE_PERSON_ID) + '" data-ma="' + me.e(x.MA_NGUOIHOC) + '" title="Lịch sử của SV"><i class="fa fa-history"></i></a></td></tr>';
        }).join("");
        if (ds.length > gioi) html += me.trong(12, 'Đang hiện ' + gioi + ' dòng đầu. Gõ ô lọc hoặc chọn cơ sở để thu hẹp; Xuất Excel lấy các dòng đang hiện.');
        $("#dkcs_bangKQ tbody").html(html);
    },
    napChua: function (ngam) {
        var me = this; if (!me.kh) return;
        if (!ngam) $("#dkcs_bangChua tbody").html(me.dangTai(8));
        me.goi(me.ACT.DS_SV_CHUADANGKY, { strKeHoach_Id: me.kh.ID }).then(function (ds) {
            me.dsChua = ds; me.dsChuaDaNap = me.kh.ID;
            $("#dkcs_lblChua").text(me.dinhSo(ds.length) + " chưa đăng ký");
            $("#dkcs_lblSoChua").text(me.dinhSo(ds.length));
            if (me.tabKQ === "chua") me.veChua();
        }).catch(function (er) { if (!ngam) $("#dkcs_bangChua tbody").html(me.trong(8, '<span class="text-danger">' + me.e(er.message) + '</span>')); });
    },
    veChua: function () {
        var me = this, tk = $.trim($("#dkcs_kqLoc").val() || "").toLowerCase();
        var ds = (me.dsChua || []).filter(function (x) { return me.locChu(x, tk); });
        $("#dkcs_lblKQ").text(me.dinhSo(ds.length));
        if (!ds.length) { $("#dkcs_bangChua tbody").html(me.trong(8, 'Không có sinh viên chưa đăng ký (theo phạm vi của kế hoạch).')); return; }
        var khoa = me.kh.TRANGTHAI_CODE === "NHAP", gioi = 3000;
        var html = ds.slice(0, gioi).map(function (x, i) {
            return '<tr><td class="text-center">' + (i + 1) + '</td><td><span class="dkcs-ma">' + me.e(x.MA_NGUOIHOC) + '</span></td><td class="text-nowrap">' + me.e(x.HO_TEN) + '</td>' +
                '<td>' + me.e(x.TENHEDAOTAO) + '</td><td>' + me.e(x.TENKHOA) + '</td><td>' + me.e(x.TENCHUONGTRINH || x.MACHUONGTRINH) + '</td>' +
                '<td class="text-center dkcs-khongxuat">' + (khoa ? '' : '<a class="btn btn-xs btn-success dkcs-ghiHo" data-id="' + me.e(x.CORE_PERSON_STUDY_ID) + '"><i class="fa fa-plus"></i> Ghi nhận hộ</a>') + '</td>' +
                '<td class="text-center dkcs-khongxuat"><a class="dkcs-icon dkcs-lsSV" data-person="' + me.e(x.CORE_PERSON_ID) + '" data-ma="' + me.e(x.MA_NGUOIHOC) + '" title="Lịch sử"><i class="fa fa-history"></i></a></td></tr>';
        }).join("");
        if (ds.length > gioi) html += me.trong(8, 'Đang hiện ' + gioi + ' dòng đầu. Gõ ô lọc để thu hẹp.');
        $("#dkcs_bangChua tbody").html(html);
    },
    optCoSo: function (boId) {
        var me = this;
        return '<option value="">-- Chọn cơ sở --</option>' + (me.dsKHCS || []).filter(function (x) { return Number(x.HIEULUC) && x.COSODAOTAO_ID !== boId; }).map(function (x) {
            var ct = x.SO_CON_LAI === null || x.SO_CON_LAI === undefined || x.SO_CON_LAI === "" ? "" : " (còn " + x.SO_CON_LAI + ")";
            return '<option value="' + me.e(x.COSODAOTAO_ID) + '">' + me.e(x.COSO_TEN + ct) + '</option>';
        }).join("");
    },
    moGhiHo: function (studyId) {
        var me = this, x = (me.dsChua || []).filter(function (s) { return s.CORE_PERSON_STUDY_ID === studyId; })[0];
        if (!x) return;
        me.kqForm = { loai: "THEM", sv: x };
        $("#dkcskq_tieude").text("Ghi nhận hộ");
        $("#dkcskq_sv").html('<b>' + me.e(x.MA_NGUOIHOC) + ' – ' + me.e(x.HO_TEN) + '</b><div class="dkcs-nhat">' + me.e([x.TENHEDAOTAO, x.TENKHOA, x.TENCHUONGTRINH].filter(Boolean).join(" · ")) + '</div>');
        $("#dkcskq_CoSo").html(me.optCoSo());
        $("#dkcskq_lblGhiChu").text("Ghi chú"); $("#dkcskq_GhiChu").val("");
        $("#dkcs_mdKQ").modal("show");
    },
    moDoiCS: function (id) {
        var me = this;
        me.goi(me.ACT.LAY_KQ, { strId: id }).then(function (ds) {
            var x = ds[0]; if (!x) throw new Error("Không tìm thấy kết quả.");
            me.kqForm = { loai: "SUA", kq: x };
            $("#dkcskq_tieude").text("Đổi cơ sở");
            $("#dkcskq_sv").html('<b>' + me.e(x.MA_NGUOIHOC) + ' – ' + me.e(x.HO_TEN) + '</b><div class="dkcs-nhat">Đang ở: <b>' + me.e(x.COSO_TEN) + '</b> · đã đổi ' + me.e(x.LAN_THAYDOI || 0) + ' lần</div>');
            $("#dkcskq_CoSo").html(me.optCoSo(x.COSODAOTAO_ID));
            $("#dkcskq_lblGhiChu").text("Lý do đổi"); $("#dkcskq_GhiChu").val("");
            $("#dkcs_mdKQ").modal("show");
        }).catch(function (er) { me.bao(er.message); });
    },
    luuKQ: function () {
        var me = this, f = me.kqForm, cs = $("#dkcskq_CoSo").val(), gc = $.trim($("#dkcskq_GhiChu").val());
        if (!cs) { me.bao("Chọn cơ sở."); return; }
        var pr;
        if (f.loai === "THEM") {
            pr = me.goi(me.ACT.THEM_KQ, {
                strId: "", strKeHoach_Id: me.kh.ID, strCorePerson_Id: f.sv.CORE_PERSON_ID, strCorePersonStudy_Id: f.sv.CORE_PERSON_STUDY_ID,
                strMaNguoiHoc: "", strCoSoDaoTao_Id: cs, strDaoTao_ToChucCT_Id: "", strDaoTao_LopQuanLy_Id: "", strNgayXacNhan: "", strGhiChu: gc
            });
        } else {
            if (!gc) { me.bao("Nhập lý do đổi cơ sở."); return; }
            var k = f.kq;   // Sua_KQ: giữ nguyên mọi trường từ Lay_KQ, chỉ đổi cơ sở
            pr = me.goi(me.ACT.SUA_KQ, {
                strId: k.ID, strKeHoach_Id: k.KEHOACH_ID, strCorePerson_Id: k.CORE_PERSON_ID, strCorePersonStudy_Id: k.CORE_PERSON_STUDY_ID,
                strMaNguoiHoc: k.MA_NGUOIHOC || "", strCoSoDaoTao_Id: cs, strDaoTao_ToChucCT_Id: k.DAOTAO_TOCHUCCHUONGTRINH_ID || "",
                strDaoTao_LopQuanLy_Id: k.DAOTAO_LOPQUANLY_ID || "", strNgayXacNhan: k.NGAY_XACNHAN || "", strGhiChu: gc
            });
        }
        pr.then(function () {
            $("#dkcs_mdKQ").modal("hide"); me.bao(f.loai === "THEM" ? "Đã ghi nhận hộ." : "Đã đổi cơ sở.", "s");
            me.dsChuaDaNap = null; me.vaoKQ(); me.capNhatDau();
        }).catch(function (er) { me.bao(er.message); });
    },
    moHuy: function (id) {
        var me = this, x = (me.dsKQ || []).filter(function (k) { return k.ID === id; })[0];
        if (!x) return;
        me.huyForm = x;
        $("#dkcshuy_sv").html('<b>' + me.e(x.MA_NGUOIHOC) + ' – ' + me.e(x.HO_TEN) + '</b><div class="dkcs-nhat">' + me.e(x.TENCHUONGTRINH || "") + ' · cơ sở <b>' + me.e(x.COSO_TEN) + '</b></div>');
        $("#dkcshuy_LyDo").val("");
        $("#dkcs_mdHuy").modal("show");
    },
    luuHuy: function () {
        var me = this, x = me.huyForm, ld = $.trim($("#dkcshuy_LyDo").val());
        if (!ld) { me.bao("Nhập lý do hủy (bắt buộc)."); $("#dkcshuy_LyDo").focus(); return; }
        me.goi(me.ACT.XOA_KQ, { strCorePerson_Id: x.CORE_PERSON_ID, strKeHoach_Id: me.kh.ID, strCorePersonStudy_Id: x.CORE_PERSON_STUDY_ID, strLyDo: ld }).then(function () {
            $("#dkcs_mdHuy").modal("hide"); me.bao("Đã hủy kết quả đăng ký.", "s");
            me.dsChuaDaNap = null; me.vaoKQ(); me.capNhatDau();
        }).catch(function (er) { me.bao(er.message); });
    },

    /* ---------------- MH06: lịch sử ---------------- */
    moLog: function (loc, nhan) {
        var me = this;
        me.logLoc = loc || {};
        $("#dkcslog_lbl").text(nhan ? "Lọc sẵn: " + nhan : "");
        $("#dkcslog_Bang,#dkcslog_HanhDong,#dkcslog_KetQua").val("");
        $("#dkcslog_Tu,#dkcslog_Den").val("");
        $("#dkcs_mdLog").modal("show");
        me.napLog();
    },
    napLog: function () {
        var me = this, l = me.logLoc || {};
        $("#dkcslog_tb").html(me.dangTai(8));
        var tu = $("#dkcslog_Tu").val(), den = $("#dkcslog_Den").val();
        me.goi(me.ACT.DS_LOG, {
            strBang: $("#dkcslog_Bang").val() || "", strBanGhi_Id: "", strKeHoach_Id: l.strKeHoach_Id || "", strCorePerson_Id: l.strCorePerson_Id || "",
            strHanhDong: $("#dkcslog_HanhDong").val() || "", dKetQua: me.so($("#dkcslog_KetQua").val()), strNguoiThucHien_Id: "",
            strTuNgay: tu ? me.ngayGui(tu + "T00:00") : "", strDenNgay: den ? me.ngayGui(den + "T23:59") : "", dSoDongToiDa: 1000
        }).then(function (ds) {
            $("#dkcslog_dem").text(ds.length >= 1000 ? "Hiển thị 1000 dòng mới nhất" : ds.length + " dòng");
            if (!ds.length) { $("#dkcslog_tb").html(me.trong(8, "Không có thao tác.")); return; }
            var bang = { DANGKY_COSO_KEHOACH: "Kế hoạch", DANGKY_COSO_KH_COSO: "Cơ sở", DANGKY_COSO_PHAMVI: "Phạm vi", DANGKY_COSO_KETQUA: "Kết quả ĐK" };
            $("#dkcslog_tb").html(ds.map(function (x) {
                return '<tr data-id="' + me.e(x.ID) + '"><td class="text-nowrap">' + me.hienNgay(x.NGAYTAO) + (x.NGAYTAO_YYYYMMDDHH24MISSFF3 ? '<div class="dkcs-nhat">' + me.e(String(x.NGAYTAO_YYYYMMDDHH24MISSFF3).replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d).*/, "$4:$5:$6")) + '</div>' : '') + '</td>' +
                    '<td>' + me.e(bang[x.BANG] || x.BANG) + '</td><td>' + me.e(x.HANHDONG) + '</td><td><span class="dkcs-ma">' + me.e(x.TEN_HAM) + '</span></td>' +
                    '<td class="text-center">' + (Number(x.KETQUA) ? '<i class="fa fa-check dkcs-xanh"></i>' : '<i class="fa fa-times text-danger"></i>') + '</td>' +
                    '<td class="dkcs-nd">' + me.e(x.TRUONG_THAYDOI_TOMTAT) + '</td>' +
                    '<td class="text-danger">' + me.e(x.THONGBAO_LOI) + '</td>' +
                    '<td class="text-center"><a class="dkcs-icon dkcs-xemLog" data-id="' + me.e(x.ID) + '" title="Xem chi tiết"><i class="fa fa-eye"></i></a></td></tr>';
            }).join(""));
        }).catch(function (er) { $("#dkcslog_tb").html(me.trong(8, '<span class="text-danger">' + me.e(er.message) + '</span>')); });
    },
    xemLog: function (id) {
        var me = this;
        me.goi(me.ACT.LAY_LOG, { strId: id }).then(function (ds) {
            var x = ds[0]; if (!x) return;
            var o = function (t, v) { return '<div class="dkcs-logo"><div class="dkcs-logo-t">' + t + '</div><pre>' + me.e(v || "") + '</pre></div>'; };
            $("#dkcslogct_nd").html(
                '<div class="dkcs-nhat">' + me.hienNgay(x.NGAYTAO) + ' · ' + me.e(x.HANHDONG) + ' · ' + me.e(x.TEN_HAM) + ' · ' + (Number(x.KETQUA) ? 'Thành công' : 'Thất bại') +
                ' · Người TH: ' + me.e(x.NGUOITHUCHIEN_ID) + (x.IP_ADDRESS ? ' · IP ' + me.e(x.IP_ADDRESS) : '') + '</div>' +
                (x.THONGBAO_LOI ? '<div class="alert alert-danger" style="margin:8px 0">' + me.e(x.THONGBAO_LOI) + '</div>' : '') +
                o("Trường thay đổi", x.TRUONG_THAYDOI) + '<div class="dkcs-logo-hang">' + o("Dữ liệu cũ", x.DULIEU_CU) + o("Dữ liệu mới", x.DULIEU_MOI) + '</div>' + o("Tham số vào", x.THAMSO_VAO));
            $("#dkcs_mdLogCT").modal("show");
        }).catch(function (er) { me.bao(er.message); });
    },

    /* ---------------- modal ---------------- */
    ganModal: function () {
        $("#dkcs_mdKH,#dkcs_mdCS,#dkcs_mdPV,#dkcs_mdKQ,#dkcs_mdHuy,#dkcs_mdLog,#dkcs_mdLogCT").remove();
        var md = function (id, cls, tieu, than, chan) {
            return '<div class="modal fade dkcs-modal ' + (cls || '') + '" id="' + id + '" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content">' +
                '<div class="modal-header"><h4 class="modal-title">' + tieu + '</h4><a href="javascript:void(0)" class="dkcs-x" data-dismiss="modal" data-bs-dismiss="modal">&times;</a></div>' +
                '<div class="modal-body">' + than + '</div><div class="modal-footer">' + chan +
                '<button type="button" class="btn btn-default" data-dismiss="modal" data-bs-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button></div></div></div></div>';
        };
        var h = '';
        h += md("dkcs_mdKH", "dkcs-md-vua", '<i class="fa fa-calendar"></i> <span id="dkcsf_tieude"></span>',
            '<div id="dkcsf_canhbao" class="dkcs-canhbao" style="display:none"></div>' +
            '<div class="dkcs-form">' +
            '<div><label>Mã kế hoạch <span class="dkcs-bb">*</span></label><input type="text" id="dkcsf_Ma" class="form-control" maxlength="100"></div>' +
            '<div><label>Trạng thái</label><div id="dkcsf_TrangThai" class="dkcs-o-xem"></div></div>' +
            '<div class="dkcs-rong"><label>Tên kế hoạch <span class="dkcs-bb">*</span></label><input type="text" id="dkcsf_Ten" class="form-control" maxlength="500"></div>' +
            '<div class="dkcs-rong"><label>Mô tả</label><textarea id="dkcsf_MoTa" class="form-control" rows="2" maxlength="2000"></textarea></div>' +
            '<div><label>Từ ngày <span class="dkcs-bb">*</span></label><input type="datetime-local" id="dkcsf_TuNgay" class="form-control"></div>' +
            '<div><label>Đến ngày <span class="dkcs-bb">*</span></label><input type="datetime-local" id="dkcsf_DenNgay" class="form-control"></div>' +
            '<div><label>Ngày chốt (khóa sổ)</label><input type="datetime-local" id="dkcsf_NgayChot" class="form-control"><small class="dkcs-nhat">Để trống = không khóa. Sau ngày chốt mọi thay đổi kết quả bị chặn.</small></div>' +
            '<div><label>&nbsp;</label><label class="dkcs-chk"><input type="checkbox" id="dkcsf_HieuLuc"> Hiệu lực</label></div>' +
            '</div><div class="dkcs-nhom">Cấu hình đăng ký</div><div class="dkcs-form">' +
            '<div><label class="dkcs-chk"><input type="checkbox" id="dkcsf_ChoPhepThayDoi"> Cho phép đổi cơ sở</label></div>' +
            '<div><label>Số lần đổi tối đa</label><input type="number" min="0" id="dkcsf_SoLan" class="form-control" placeholder="Trống = không giới hạn"></div>' +
            '<div><label class="dkcs-chk"><input type="checkbox" id="dkcsf_ChoPhepHuy"> Cho phép hủy</label></div>' +
            '<div><label class="dkcs-chk"><input type="checkbox" id="dkcsf_BatBuoc"> Bắt buộc chọn</label><small class="dkcs-nhat">SV không được tự hủy, chỉ được đổi.</small></div>' +
            '<div class="dkcs-rong"><label>Ghi chú</label><textarea id="dkcsf_GhiChu" class="form-control" rows="2" maxlength="2000"></textarea></div></div>',
            '<a class="btn btn-default" id="dkcs_btnLuuKHCS"><i class="fa fa-arrow-right"></i> Lưu &amp; thêm cơ sở</a><a class="btn btn-primary" id="dkcs_btnLuuKH"><i class="fa fa-save"></i> Lưu</a>');
        h += md("dkcs_mdCS", "dkcs-md-nho", '<i class="fa fa-building"></i> <span id="dkcscs_tieude"></span>',
            '<div class="dkcs-form dkcs-form-1">' +
            '<div><label>Cơ sở đào tạo <span class="dkcs-bb">*</span></label><select id="dkcscs_CoSo" class="form-control"></select><small class="dkcs-nhat" id="dkcscs_khoa" style="display:none">Đã có sinh viên chọn cơ sở này nên không đổi được.</small></div>' +
            '<div class="dkcs-form"><div><label>Thứ tự</label><input type="number" id="dkcscs_ThuTu" class="form-control"></div>' +
            '<div><label>Chỉ tiêu</label><input type="number" min="0" id="dkcscs_ChiTieu" class="form-control" placeholder="Trống = không giới hạn"></div></div>' +
            '<div><label class="dkcs-chk"><input type="checkbox" id="dkcscs_HieuLuc"> Hiệu lực</label><small class="dkcs-nhat">Bỏ chọn = SV mới không chọn được; SV đã chọn giữ nguyên.</small></div>' +
            '<div><label>Ghi chú</label><textarea id="dkcscs_GhiChu" class="form-control" rows="2" maxlength="1000"></textarea></div></div>',
            '<a class="btn btn-primary" id="dkcs_btnLuuCS"><i class="fa fa-save"></i> Lưu</a>');
        h += md("dkcs_mdPV", "dkcs-md-nho", '<i class="fa fa-sitemap"></i> <span id="dkcspv_tieude"></span>',
            '<div class="dkcs-form dkcs-form-1">' +
            '<div class="dkcs-form"><div><label>Loại</label><select id="dkcspv_Loai" class="form-control"><option value="">Hệ và Khóa</option><option value="HE">Hệ đào tạo</option><option value="KHOA">Khóa đào tạo</option></select></div>' +
            '<div><label>Tìm</label><input type="text" id="dkcspv_Tim" class="form-control" placeholder="Mã / tên"></div></div>' +
            '<div><label>Phạm vi <span class="dkcs-bb">*</span></label><select id="dkcspv_PhamVi" class="form-control" size="8"></select></div>' +
            '<div><label>Kiểu</label><div class="dkcs-radio"><label><input type="radio" name="dkcspv_Kieu" value="1" checked> Cho phép</label><label><input type="radio" name="dkcspv_Kieu" value="0"> Loại trừ</label></div>' +
            '<small class="dkcs-nhat">SV thuộc ≥1 phạm vi Cho phép và không thuộc phạm vi Loại trừ nào mới thấy kế hoạch (Loại trừ luôn thắng).</small></div>' +
            '<div class="dkcs-form"><div><label>Thứ tự hiển thị</label><input type="number" id="dkcspv_ThuTu" class="form-control"></div>' +
            '<div><label>&nbsp;</label><label class="dkcs-chk"><input type="checkbox" id="dkcspv_HieuLuc"> Hiệu lực</label></div></div>' +
            '<div><label>Ghi chú</label><textarea id="dkcspv_GhiChu" class="form-control" rows="2"></textarea></div></div>',
            '<a class="btn btn-primary" id="dkcs_btnLuuPV"><i class="fa fa-save"></i> Lưu</a>');
        h += md("dkcs_mdKQ", "dkcs-md-nho", '<i class="fa fa-user"></i> <span id="dkcskq_tieude"></span>',
            '<div class="dkcs-form dkcs-form-1"><div id="dkcskq_sv" class="dkcs-sv"></div>' +
            '<div><label>Cơ sở <span class="dkcs-bb">*</span></label><select id="dkcskq_CoSo" class="form-control"></select><small class="dkcs-nhat">Được làm sau hạn đăng ký nhưng không vượt chỉ tiêu và không làm được sau Ngày chốt.</small></div>' +
            '<div><label id="dkcskq_lblGhiChu">Ghi chú</label><textarea id="dkcskq_GhiChu" class="form-control" rows="2"></textarea></div></div>',
            '<a class="btn btn-primary" id="dkcs_btnLuuKQ"><i class="fa fa-save"></i> Lưu</a>');
        h += md("dkcs_mdHuy", "dkcs-md-nho", '<i class="fa fa-trash"></i> Hủy kết quả đăng ký (hủy hộ)',
            '<div class="dkcs-form dkcs-form-1"><div id="dkcshuy_sv" class="dkcs-sv"></div>' +
            '<div><label>Lý do hủy <span class="dkcs-bb">*</span></label><textarea id="dkcshuy_LyDo" class="form-control" rows="3"></textarea><small class="dkcs-nhat">Lý do được lưu vào lịch sử thao tác.</small></div></div>',
            '<a class="btn btn-danger" id="dkcs_btnLuuHuy"><i class="fa fa-trash"></i> Hủy đăng ký</a>');
        h += md("dkcs_mdLog", "dkcs-md-lon", '<i class="fa fa-history"></i> Lịch sử thao tác – Đăng ký cơ sở <small id="dkcslog_lbl" class="dkcs-md-phu"></small>',
            '<div class="dkcs-loc dkcs-loc-log">' +
            '<select id="dkcslog_Bang" class="form-control"><option value="">Mọi đối tượng</option><option value="DANGKY_COSO_KEHOACH">Kế hoạch</option><option value="DANGKY_COSO_KH_COSO">Cơ sở</option><option value="DANGKY_COSO_PHAMVI">Phạm vi</option><option value="DANGKY_COSO_KETQUA">Kết quả ĐK</option></select>' +
            '<select id="dkcslog_HanhDong" class="form-control"><option value="">Mọi hành động</option><option value="THEM">THEM</option><option value="SUA">SUA</option><option value="XOA">XOA</option></select>' +
            '<select id="dkcslog_KetQua" class="form-control"><option value="">Mọi kết quả</option><option value="1">Thành công</option><option value="0">Thất bại</option></select>' +
            '<input type="date" id="dkcslog_Tu" class="form-control" title="Từ ngày"><input type="date" id="dkcslog_Den" class="form-control" title="Đến ngày">' +
            '<a class="btn btn-primary" id="dkcslog_btnTim"><i class="fa fa-search"></i> Tìm</a><span id="dkcslog_dem" class="dkcs-nhat"></span></div>' +
            '<div class="dkcs-bang-khung"><table class="table table-bordered table-condensed dkcs-bang"><thead><tr>' +
            '<th style="width:110px">Thời gian</th><th style="width:90px">Đối tượng</th><th style="width:70px">Hành động</th><th style="width:120px">Hàm</th><th style="width:40px">KQ</th><th>Trường thay đổi</th><th style="width:220px">Lỗi</th><th style="width:40px"></th>' +
            '</tr></thead><tbody id="dkcslog_tb"></tbody></table></div>', '');
        h += md("dkcs_mdLogCT", "dkcs-md-lon", '<i class="fa fa-eye"></i> Chi tiết thao tác', '<div id="dkcslogct_nd"></div>', '');
        $("body").append(h);
    }
};
