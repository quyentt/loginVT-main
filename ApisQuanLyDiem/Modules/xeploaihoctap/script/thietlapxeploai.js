/*----------------------------------------------
--Màn: Thiết lập tham số xếp loại học tập (QLD.TLTSXLHT) - 11/12/2026
--  Chọn hệ + khóa (chưa chọn ngành): tham số mức khóa. Chọn ngành: tab 1 mức ngành (chương trình), tab 2 mức lớp. Mỗi dòng: học kỳ áp dụng, mức xếp loại, xâu công thức, thứ tự xét, ghi chú.
--  Kế thừa: chương trình -> chương trình khác (lọc hệ, khóa) / lớp -> lớp khác (lọc hệ, khóa, chương trình).
--  DB: AICREATE_DIEM_CHUNG [XLHT_TIEUCHUAN] ghi XLHT_TIEUCHUAN_AD (bảng PKG_XEPLOAIHOCTAP_CHUNG đọc khi xếp loại),
--      ghi chú AICREATE_XLHT_TIEUCHUAN_GHICHU, nhật ký AICREATE_XLHT_TIEUCHUAN_LOG.
--  API: D_AICreate_XLHTTieuChuan_MH (quanlydiemapi)
----------------------------------------------*/
function XepLoaiHocTap() { };
XepLoaiHocTap.prototype = {
    ACT: {
        BOLOC: ["D_AICreate_XLHTTieuChuan_MH/DSA4BRIDLg0uIh4ZDQkV", "AICREATE_DIEM_CHUNG.LayDSBoLoc_XLHT"],
        DS: ["D_AICreate_XLHTTieuChuan_MH/DSA4BRIZDQkVHhUoJDQCKTQgLwPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_TieuChuan"],
        DSKT: ["D_AICreate_XLHTTieuChuan_MH/DSA4BRIZDQkVHgokFSk0IAPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_KeThua"],
        LUU: ["D_AICreate_XLHTTieuChuan_MH/AiAxDykgNR4ZDQkVHhUoJDQCKTQgLwPP", "AICREATE_DIEM_CHUNG.CapNhat_XLHT_TieuChuan"],
        XOA: ["D_AICreate_XLHTTieuChuan_MH/GS4gHhkNCRUeFSgkNAIpNCAv", "AICREATE_DIEM_CHUNG.Xoa_XLHT_TieuChuan"],
        KETHUA: ["D_AICreate_XLHTTieuChuan_MH/CiQVKTQgHhkNCRUeFSgkNAIpNCAv", "AICREATE_DIEM_CHUNG.KeThua_XLHT_TieuChuan"],
        LOG: ["D_AICreate_XLHTTieuChuan_MH/DSA4BRIZDQkVHg0uJgPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_Log"],
        // Quy chế xếp loại (màn quychexeploai): chọn quy chế rồi áp dụng cho khóa / ngành / lớp
        QC_DS: ["D_AICreate_XLHTQuyChe_MH/DSA4BRIZDQkVHhA0OAIpJAPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_QuyChe"],
        QC_CT: ["D_AICreate_XLHTQuyChe_MH/DSA4BRIZDQkVHhA0OAIpJB4CFQPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_QuyChe_CT"],
        QC_APDUNG: ["D_AICreate_XLHTQuyChe_MH/ADEFNC8mHhkNCRUeEDQ4Aikk", "AICREATE_DIEM_CHUNG.ApDung_XLHT_QuyChe"]
    },
    qc: {},              // trạng thái popup áp dụng quy chế
    dtHocKy: [],
    dtXepLoai: [],
    dtTuKhoa: [],
    dtCT: [],
    dtLop: [],
    ct: null,            // chương trình (ngành) đang chọn
    khoa: null,          // khóa đang chọn (mức khóa)
    TEN_LOAI: { KHOA: "khóa", CHUONGTRINH: "ngành", LOP: "lớp" },
    lop: null,           // lớp đang chọn
    luoi: {},            // CHUONGTRINH / LOP -> { phamVi, ds }
    kt: {},              // trạng thái popup kế thừa
    phienCT: 0, phienLop: 0, phienLuoi: { KHOA: 0, CHUONGTRINH: 0, LOP: 0 }, phienKT: 0,
    oDangGo: null,       // ô xâu công thức vừa focus (để chèn từ khóa)

    init: function () {
        var me = this;
        me.ganModal();
        $(".xlht-trang select.select-opt").select2({ width: "100%" });
        $("#xlht_He").on("change", function () {
            me.napCombo("KHOA", "#xlht_Khoa", "-- Chọn khóa đào tạo --", { strDaoTao_HeDaoTao_Id: $(this).val() });
            $("#xlht_Khoa").prop("disabled", !$(this).val());
            me.timCT();
            me.hienKhoa();
        });
        $("#xlht_Khoa").on("change", function () { me.timCT(); me.hienKhoa(); });
        $("#xlht_btnVeKhoa").click(function () { me.hienKhoa(true); });
        $("#xlht_btnTim").click(function () { me.timCT(); });
        $("#xlht_TuKhoa").keypress(function (e) { if (e.which === 13) { e.preventDefault(); me.timCT(); } });
        $("#xlht_dsCT").on("click", ".xlht-muc", function () { me.chonCT($(this).data("id")); });
        $("#xlht_dsLop").on("click", ".xlht-muc", function () { me.chonLop($(this).data("id")); });
        $("#xlht_TuKhoaLop").on("keyup", function () {
            var v = me.boDau($(this).val());
            $("#xlht_dsLop .xlht-muc").each(function () { $(this).toggle(me.boDau($(this).text()).indexOf(v) > -1); });
        });
        $("#xlht_btnTab2").on("shown.bs.tab click", function () { if (me.ct && !me.dtLop.length) me.napLop(); });
        // Sự kiện của lưới (dùng chung 2 tab)
        $(document).off(".xlht");
        $(document).on("click.xlht", ".xlht-btnThem", function () { me.themDong($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnThemDu", function () { me.themDuMuc($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnLuu", function () { me.luu($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnKeThua", function () { me.moKeThua($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnQuyChe", function () { me.moQuyChe($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnLog", function () { me.moLog($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnTaiLai", function () { me.napLuoi($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-btnChep", function () { me.chepTuThamKhao($(this).data("loai")); });
        $(document).on("click.xlht", ".xlht-xoa", function () { me.xoaDong($(this).closest("tr")); });
        $(document).on("change.xlht", ".xlht-bang .xlht-chon", function () { me.demChon($(this).closest(".xlht-luoi").data("loai")); });
        $(document).on("change.xlht", ".xlht-bang .xlht-chonAll", function () {
            var $l = $(this).closest(".xlht-luoi");
            $l.find("tbody .xlht-chon").prop("checked", this.checked);
            me.demChon($l.data("loai"));
        });
        $(document).on("click.xlht", ".xlht-btnXoaChon", function () {
            if ($(this).hasClass("disabled")) { me.bao("Tích ô ở cột Xóa của các dòng cần xóa."); return; }
            me.xoaNhieu($(this).data("loai"));
        });
        $(document).on("focus.xlht", ".xlht-bang textarea", function () { me.oDangGo = this; });
        $(document).on("click.xlht", ".xlht-tk a", function () { me.chenTuKhoa($(this).data("tk"), $(this).closest(".xlht-luoi")); });
        $(document).on("input.xlht change.xlht", ".xlht-bang tbody input:not(.xlht-chon), .xlht-bang tbody textarea, .xlht-bang tbody select", function () {
            me.danhDauSua($(this).closest("tr"));
        });
        me.napNen();
    },

    /* ---------------- tiện ích ---------------- */
    e: function (s) {
        return (s === null || s === undefined) ? "" : String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    boDau: function (s) {
        return (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
    },
    bao: function (msg, loai) { edu.system.alert(msg, loai || "w"); },
    goi: function (act, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({
                action: act[0], func: act[1], iM: edu.system.iM,
                strNguoiThucHien_Id: edu.system.userId
            }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) {
                    reject(new Error(er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API"));
                },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },
    boLoc: function (loai, thamSo) {
        return this.goi(this.ACT.BOLOC, $.extend({
            strLoai: loai, strDaoTao_HeDaoTao_Id: "", strDaoTao_KhoaDaoTao_Id: "", strDaoTao_ToChucCT_Id: "", strTuKhoa: ""
        }, thamSo || {}));
    },
    napCombo: function (loai, sel, tieuDe, thamSo) {
        var me = this;
        $(sel).html('<option value="">' + me.e(tieuDe) + '</option>').val("").trigger("change.select2");
        if (loai === "KHOA" && !(thamSo && thamSo.strDaoTao_HeDaoTao_Id)) return Promise.resolve([]);
        return me.boLoc(loai, thamSo).then(function (ds) {
            var h = '<option value="">' + me.e(tieuDe) + '</option>';
            ds.forEach(function (x) { h += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
            $(sel).html(h).val("").trigger("change.select2");
            return ds;
        }).catch(function (er) { me.bao("Không lấy được danh sách: " + er.message); return []; });
    },
    napNen: function () {
        var me = this;
        me.napCombo("HE", "#xlht_He", "-- Chọn hệ đào tạo --");
        me.boLoc("HOCKY").then(function (ds) { me.dtHocKy = ds; }).catch(function (er) { me.bao("Không lấy được học kỳ: " + er.message); });
        me.boLoc("XEPLOAI").then(function (ds) { me.dtXepLoai = ds; }).catch(function (er) { me.bao("Không lấy được danh mục xếp loại: " + er.message); });
        me.boLoc("TUKHOA").then(function (ds) { me.dtTuKhoa = ds; }).catch(function () { });
    },

    /* ---------------- chương trình ---------------- */
    timCT: function () {
        var me = this, phien = ++me.phienCT;
        var he = $("#xlht_He").val(), khoa = $("#xlht_Khoa").val(), tk = $.trim($("#xlht_TuKhoa").val());
        if (!he && !khoa && !tk) {
            me.dtCT = [];
            $("#xlht_lblTongCT").text(0);
            $("#xlht_dsCT").html('<div class="xlht-trong">Chọn hệ, khóa hoặc nhập từ khóa rồi bấm Tìm kiếm.</div>');
            return;
        }
        $("#xlht_dsCT").html('<div class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        me.boLoc("CHUONGTRINH", { strDaoTao_HeDaoTao_Id: he, strDaoTao_KhoaDaoTao_Id: khoa, strTuKhoa: tk }).then(function (ds) {
            if (phien !== me.phienCT) return;
            me.dtCT = ds;
            $("#xlht_lblTongCT").text(ds.length);
            if (!ds.length) { $("#xlht_dsCT").html('<div class="xlht-trong">Không có chương trình phù hợp.</div>'); return; }
            var h = "";
            ds.forEach(function (x) {
                h += '<a class="xlht-muc' + (me.ct && me.ct.ID == x.ID ? " dang-chon" : "") + '" data-id="' + me.e(x.ID) + '">' +
                    '<div class="xlht-muc-ten"><span>' + me.e(x.TEN) + '</span><span class="xlht-dem' + (x.SOLUONG > 0 ? " co" : "") + '" title="Số dòng tiêu chuẩn đã khai">' + (x.SOLUONG || 0) + '</span></div>' +
                    '<div class="xlht-muc-phu">Khóa: ' + me.e(x.KHOA_TEN) + (x.HE_TEN ? ' · ' + me.e(x.HE_TEN) : '') + '</div></a>';
            });
            $("#xlht_dsCT").html(h);
        }).catch(function (er) { if (phien === me.phienCT) $("#xlht_dsCT").html('<div class="xlht-trong">Lỗi: ' + me.e(er.message) + '</div>'); });
    },
    chonCT: function (id) {
        var me = this;
        var ct = me.dtCT.find(function (x) { return x.ID == id; });
        if (!ct) return;
        if (me.coThayDoi("CHUONGTRINH") || me.coThayDoi("LOP")) {
            if (!confirm("Có dòng chưa lưu. Bỏ thay đổi và chuyển ngành?")) return;
        }
        me.ct = ct; me.lop = null; me.dtLop = [];
        $("#xlht_dsCT .xlht-muc").removeClass("dang-chon").filter('[data-id="' + id + '"]').addClass("dang-chon");
        $("#xlht_chuaChon, #xlht_vungKhoa").hide(); $("#xlht_vungSua").show();
        $("#xlht_btnVeKhoa").toggle(!!$("#xlht_Khoa").val());
        $("#xlht_lblCT").text(ct.TEN || "");
        $("#xlht_lblCTPhu").text("Khóa: " + (ct.KHOA_TEN || "") + (ct.HE_TEN ? " · Hệ: " + ct.HE_TEN : "") + (ct.MA ? " · Mã: " + ct.MA : ""));
        $("#xlht_dsLop").html(""); $("#xlht_lblTongLop").text(0);
        $("#xlht_luoiLop").hide().html(""); $("#xlht_lopChuaChon").show();
        me.luoi.CHUONGTRINH = { phamVi: ct.ID, ten: ct.TEN, khoaId: ct.DAOTAO_KHOADAOTAO_ID, ds: [] };
        me.veKhungLuoi("CHUONGTRINH");
        me.napLuoi("CHUONGTRINH");
        if ($("#xlht_tab2").hasClass("active")) me.napLop();
    },

    /* ---------------- mức khóa ---------------- */
    // Chọn hệ + khóa mà chưa chọn ngành: hiện tham số mức khóa (khai / sửa / kế thừa sang khóa khác)
    hienKhoa: function (veLai) {
        var me = this, khoaId = $("#xlht_Khoa").val();
        if (!veLai && me.ct && khoaId && me.ct.DAOTAO_KHOADAOTAO_ID == khoaId) return;   // đang xem ngành của chính khóa này
        if (me.coThayDoi("CHUONGTRINH") || me.coThayDoi("LOP") || me.coThayDoi("KHOA")) {
            if (!confirm("Có dòng chưa lưu. Bỏ thay đổi?")) return;
        }
        me.ct = null; me.lop = null; me.dtLop = [];
        $("#xlht_dsCT .xlht-muc").removeClass("dang-chon");
        $("#xlht_vungSua").hide();
        if (!khoaId) {
            me.khoa = null; me.luoi.KHOA = null;
            $("#xlht_vungKhoa").hide(); $("#xlht_chuaChon").show();
            return;
        }
        me.khoa = { ID: khoaId, TEN: $("#xlht_Khoa option:selected").text(), HE_ID: $("#xlht_He").val(), HE_TEN: $("#xlht_He option:selected").text() };
        $("#xlht_chuaChon").hide(); $("#xlht_vungKhoa").show();
        $("#xlht_lblKhoa").text("Khóa " + me.khoa.TEN);
        $("#xlht_lblKhoaPhu").text("Hệ: " + me.khoa.HE_TEN + " · chọn một ngành ở cột trái để khai riêng mức ngành / mức lớp");
        me.luoi.KHOA = { phamVi: khoaId, ten: me.khoa.TEN, ds: [] };
        me.veKhungLuoi("KHOA");
        me.napLuoi("KHOA");
    },

    /* ---------------- lớp ---------------- */
    napLop: function () {
        var me = this, phien = ++me.phienLop;
        if (!me.ct) return;
        $("#xlht_dsLop").html('<div class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        me.boLoc("LOP", { strDaoTao_ToChucCT_Id: me.ct.ID }).then(function (ds) {
            if (phien !== me.phienLop) return;
            me.dtLop = ds;
            $("#xlht_lblTongLop").text(ds.length);
            if (!ds.length) { $("#xlht_dsLop").html('<div class="xlht-trong">Chương trình chưa có lớp.</div>'); return; }
            var h = "";
            ds.forEach(function (x) {
                h += '<a class="xlht-muc' + (me.lop && me.lop.ID == x.ID ? " dang-chon" : "") + '" data-id="' + me.e(x.ID) + '">' +
                    '<div class="xlht-muc-ten"><span>' + me.e(x.TEN || x.MA) + '</span><span class="xlht-dem' + (x.SOLUONG > 0 ? " co" : "") + '">' + (x.SOLUONG || 0) + '</span></div>' +
                    (x.MA && x.MA != x.TEN ? '<div class="xlht-muc-phu">' + me.e(x.MA) + '</div>' : '') + '</a>';
            });
            $("#xlht_dsLop").html(h);
            $("#xlht_TuKhoaLop").trigger("keyup");
        }).catch(function (er) { if (phien === me.phienLop) $("#xlht_dsLop").html('<div class="xlht-trong">Lỗi: ' + me.e(er.message) + '</div>'); });
    },
    chonLop: function (id) {
        var me = this;
        var lop = me.dtLop.find(function (x) { return x.ID == id; });
        if (!lop) return;
        if (me.coThayDoi("LOP") && !confirm("Có dòng chưa lưu. Bỏ thay đổi và chuyển lớp?")) return;
        me.lop = lop;
        $("#xlht_dsLop .xlht-muc").removeClass("dang-chon").filter('[data-id="' + id + '"]').addClass("dang-chon");
        $("#xlht_lopChuaChon").hide(); $("#xlht_luoiLop").show();
        me.luoi.LOP = { phamVi: lop.ID, ten: lop.TEN || lop.MA, ds: [] };
        me.veKhungLuoi("LOP");
        me.napLuoi("LOP");
    },

    /* ---------------- lưới tiêu chuẩn ---------------- */
    vungLuoi: function (loai) { return loai === "LOP" ? $("#xlht_luoiLop") : (loai === "KHOA" ? $("#xlht_luoiKhoa") : $("#xlht_luoiCT")); },
    veKhungLuoi: function (loai) {
        var me = this, L = me.luoi[loai];
        var ten = loai === "LOP" ? "Lớp " + (L.ten || "") : (loai === "KHOA" ? "Mức khóa" : "Mức ngành");
        var tk = me.dtTuKhoa.map(function (x) {
            return '<a data-tk="' + me.e(x.MA) + '" title="' + me.e(x.TEN || x.MOTA) + '">' + me.e(x.MA) + '</a>';
        }).join("");
        var h = '' +
            '<div class="xlht-luoi" data-loai="' + loai + '">' +
            '<div class="xlht-luoi-dau"><div class="xlht-luoi-ten">' + me.e(ten) + ' <small class="xlht-lblDem"></small></div>' +
            '<div class="xlht-nut">' +
            '<a class="btn btn-default xlht-btnLog" data-loai="' + loai + '" title="Lịch sử thêm / sửa / xóa / kế thừa"><i class="fa fa-history"></i> Lịch sử</a>' +
            '<a class="btn btn-default xlht-btnTaiLai" data-loai="' + loai + '" title="Tải lại"><i class="fa fa-refresh"></i></a>' +
            '<a class="btn btn-info xlht-btnQuyChe" data-loai="' + loai + '" title="Chọn một quy chế xếp loại đã khai và áp dụng cho ' + me.TEN_LOAI[loai] + ' này (và ' + me.TEN_LOAI[loai] + ' khác nếu muốn)"><i class="fa fa-book"></i> Áp dụng quy chế</a>' +
            '<a class="btn btn-success xlht-btnKeThua" data-loai="' + loai + '"><i class="fa fa-clone"></i> Kế thừa sang ' + me.TEN_LOAI[loai] + ' khác</a>' +
            '<a class="btn btn-outline-primary xlht-btnThemDu" data-loai="' + loai + '" title="Thêm 1 dòng cho mỗi mức xếp loại"><i class="fa fa-list-ol"></i> Thêm đủ các mức</a>' +
            '<a class="btn btn-outline-primary xlht-btnThem" data-loai="' + loai + '"><i class="fa fa-plus"></i> Thêm dòng</a>' +
            '<a class="btn btn-danger disabled xlht-btnXoaChon" data-loai="' + loai + '" title="Xóa các dòng đang tích ở cột Xóa"><i class="fa fa-trash"></i> Xóa dòng đã chọn (<span>0</span>)</a>' +
            '<a class="btn btn-primary xlht-btnLuu" data-loai="' + loai + '"><i class="fa fa-save"></i> Lưu</a>' +
            '</div></div>' +
            '<div class="xlht-thamkhao"></div>' +
            '<div class="xlht-bang-khung"><table class="table table-bordered xlht-bang"><thead><tr>' +
            '<th style="width:44px">Stt</th>' +
            '<th style="width:150px">Học kỳ áp dụng</th>' +
            '<th style="width:160px">Mức xếp loại</th>' +
            '<th>Xâu công thức</th>' +
            '<th style="width:76px" title="Nhỏ xét trước">Thứ tự xét</th>' +
            '<th style="width:220px">Ghi chú</th>' +
            '<th style="width:64px" class="xlht-th-xoa">Xóa<br/><input type="checkbox" class="xlht-chonAll" title="Chọn tất cả dòng"></th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            (tk ? '<div class="xlht-tk"><span>Từ khóa (bấm để chèn vào ô xâu đang chọn):</span>' + tk + '<span>· ví dụ: <span class="xlht-ma">#DIEMCHUNGBINHCHUNGHE4#&gt;=3.0 and #DIEMCHUNGBINHCHUNGHE4#&lt;3.5</span></span></div>' : '') +
            '</div>';
        me.vungLuoi(loai).html(h);
    },
    napLuoi: function (loai) {
        var me = this, L = me.luoi[loai];
        if (!L) return;
        var phien = ++me.phienLuoi[loai];
        var $v = me.vungLuoi(loai);
        $v.find("tbody").html('<tr><td colspan="7" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        $v.find(".xlht-thamkhao").html("");
        me.goi(me.ACT.DS, { strLoai: loai, strPhamViApDung_Id: L.phamVi }).then(function (ds) {
            if (phien !== me.phienLuoi[loai]) return;
            L.ds = ds;
            me.veDong(loai, ds);
            me.capNhatDem(loai);
            if (!ds.length) {
                // Mức ngành / lớp chưa khai riêng: để trống (không hiện dữ liệu mức trên); mức khóa vẫn tra lên hệ
                if (loai === "KHOA") me.hienThamKhao(loai);
                else $v.find("tbody").html('<tr><td colspan="7" class="xlht-trong">Chưa khai tiêu chuẩn riêng cho ' + me.TEN_LOAI[loai] + ' này. Bấm "Thêm đủ các mức", "Thêm dòng", hoặc kế thừa từ ' + me.TEN_LOAI[loai] + ' khác.</td></tr>');
            }
        }).catch(function (er) {
            if (phien === me.phienLuoi[loai]) $v.find("tbody").html('<tr><td colspan="7" class="xlht-trong">Lỗi: ' + me.e(er.message) + '</td></tr>');
        });
    },
    // Phạm vi chưa khai riêng: hiện luôn trong bảng tiêu chuẩn đang được dùng khi xếp loại, lấy từ mức trên gần nhất có dữ liệu
    //   chương trình -> khóa -> hệ ; lớp -> chương trình -> khóa -> hệ (cuối cùng là loại lớp TC/NC)
    hienThamKhao: function (loai) {
        var me = this, L = me.luoi[loai], $v = me.vungLuoi(loai), ct = me.ct || {};
        var phien = me.phienLuoi[loai], heId = $("#xlht_He").val();
        var buoc = [];
        if (loai === "LOP" && ct.ID) buoc.push({ loai: "CHUONGTRINH", id: ct.ID, ten: "ngành " + (ct.TEN || "") });
        if (loai !== "KHOA" && ct.DAOTAO_KHOADAOTAO_ID) buoc.push({ loai: "KHOA", id: ct.DAOTAO_KHOADAOTAO_ID, ten: "khóa " + (ct.KHOA_TEN || "") });
        if (heId) buoc.push({ loai: "HE", id: heId, ten: "hệ " + (ct.HE_TEN || $("#xlht_He option:selected").text()) });
        var doiTuong = me.TEN_LOAI[loai];
        var trong = '<tr><td colspan="7" class="xlht-trong">Chưa khai tiêu chuẩn riêng cho ' + doiTuong + ' này và các mức trên (' +
            me.e(buoc.map(function (x) { return x.ten; }).join(", ")) + ') cũng chưa khai — khi xếp loại hệ thống dùng bộ theo loại lớp (TC/NC). Bấm "Thêm đủ các mức" hoặc "Thêm dòng".</td></tr>';
        $v.find("tbody").html('<tr><td colspan="7" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tìm tiêu chuẩn đang áp dụng...</td></tr>');
        var thu = function (i) {
            if (phien !== me.phienLuoi[loai]) return;
            if (i >= buoc.length) { $v.find("tbody").html(trong); return; }
            me.goi(me.ACT.DS, { strLoai: buoc[i].loai, strPhamViApDung_Id: buoc[i].id }).then(function (ds) {
                if (phien !== me.phienLuoi[loai]) return;
                if (!ds.length) { thu(i + 1); return; }
                L.thamKhao = ds;
                $v.find(".xlht-thamkhao").html('<div class="xlht-chuakhai"><i class="fa fa-info-circle"></i> ' +
                    (loai === "LOP" ? "Lớp" : (loai === "KHOA" ? "Khóa" : "Ngành")) + ' chưa khai riêng — bảng dưới đang hiện tiêu chuẩn của <b>' + me.e(buoc[i].ten) +
                    '</b>, là bộ đang được dùng khi xếp loại (chỉ xem). Muốn khai riêng cho ' + doiTuong + ' này: ' +
                    '<a href="javascript:void(0)" class="btn btn-xs btn-warning xlht-btnChep" data-loai="' + loai + '"><i class="fa fa-copy"></i> Chép để sửa riêng</a></div>');
                var h = "";
                ds.forEach(function (x, j) {
                    h += '<tr class="xlht-thua"><td class="td-center">' + (j + 1) + '</td><td>' + me.e(x.HOCKY_TEN) + '</td><td>' + me.e(x.XEPLOAI_TEN) + '</td>' +
                        '<td><span class="xlht-ma">' + me.e(x.XAUDIEUKIEN) + '</span></td><td class="td-center">' + me.e(x.THUBAC) + '</td>' +
                        '<td><span class="xlht-tt xlht-tt-lam">Theo ' + me.e(buoc[i].ten) + '</span></td><td></td></tr>';
                });
                $v.find("tbody").html(h);
                $v.find(".xlht-lblDem").text("(chưa khai riêng · đang dùng " + ds.length + " dòng của " + buoc[i].ten + ")");
            }).catch(function () { thu(i + 1); });
        };
        thu(0);
    },
    chepTuThamKhao: function (loai) {
        var me = this, L = me.luoi[loai];
        if (!L || !L.thamKhao) return;
        var $tb = me.vungLuoi(loai).find("tbody");
        if (!$tb.find("tr[data-id]").length) $tb.html("");
        L.thamKhao.forEach(function (x) {
            me.themDong(loai, { DAOTAO_THOIGIANDAOTAO_ID: x.DAOTAO_THOIGIANDAOTAO_ID, XEPLOAI_ID: x.XEPLOAI_ID, XAUDIEUKIEN: x.XAUDIEUKIEN, THUBAC: x.THUBAC, GHICHU: "" });
        });
        me.vungLuoi(loai).find(".xlht-thamkhao").html("");
        me.bao("Đã chép " + L.thamKhao.length + " dòng vào bảng. Sửa lại nếu cần rồi bấm Lưu.", "i");
    },
    opts: function (ds, val, tieuDe, truong) {
        var me = this, h = '<option value="">' + me.e(tieuDe) + '</option>', co = false;
        ds.forEach(function (x) {
            var s = x.ID == val; if (s) co = true;
            h += '<option value="' + me.e(x.ID) + '"' + (s ? " selected" : "") + '>' + me.e(x[truong || "TEN"]) + '</option>';
        });
        if (val && !co) h += '<option value="' + me.e(val) + '" selected>(' + me.e(val) + ')</option>';
        return h;
    },
    htmlDong: function (x, moi) {
        var me = this;
        var id = moi ? ("moi_" + Math.random().toString(36).slice(2, 12)) : x.ID;
        var goc = moi ? "" : JSON.stringify([x.DAOTAO_THOIGIANDAOTAO_ID || "", x.XEPLOAI_ID || "", x.XAUDIEUKIEN || "", (x.THUBAC === null || x.THUBAC === undefined) ? "" : String(x.THUBAC), x.GHICHU || ""]);
        var tip = moi ? "" : ("Tạo: " + (x.NGAYTAO_HT || "") + " " + (x.NGUOITAO_TAIKHOAN || "") + (x.NGAYCAPNHAT_HT ? " · Sửa: " + x.NGAYCAPNHAT_HT + " " + (x.NGUOICAPNHAT_TAIKHOAN || "") : ""));
        return '<tr data-id="' + me.e(id) + '" data-goc="' + me.e(goc) + '"' + (moi ? ' class="xlht-moi"' : '') + ' title="' + me.e(tip) + '">' +
            '<td class="td-center"><span class="xlht-stt"></span></td>' +
            '<td><select class="xlht-hk">' + me.opts(me.dtHocKy, x.DAOTAO_THOIGIANDAOTAO_ID, "-- Học kỳ --") + '</select></td>' +
            '<td><select class="xlht-xl">' + me.opts(me.dtXepLoai, x.XEPLOAI_ID, "-- Mức --") + '</select></td>' +
            '<td><textarea class="form-control xlht-xau" rows="1" placeholder="#DIEMCHUNGBINHCHUNGHE4#>=3.6">' + me.e(x.XAUDIEUKIEN) + '</textarea></td>' +
            '<td><input type="text" class="form-control xlht-tb td-center" value="' + me.e(x.THUBAC) + '" placeholder="tự động"></td>' +
            '<td><input type="text" class="form-control xlht-gc" value="' + me.e(x.GHICHU) + '" maxlength="2000"></td>' +
            '<td class="td-center"><input type="checkbox" class="xlht-chon" title="Tích để xóa dòng này"></td>' +
            '</tr>';
    },
    veDong: function (loai, ds) {
        var me = this, $tb = me.vungLuoi(loai).find("tbody");
        var h = "";
        ds.forEach(function (x) { h += me.htmlDong(x, false); });
        $tb.html(h);
        me.ganSelect2($tb);
        me.danhStt(loai);
    },
    ganSelect2: function ($vung) {
        $vung.find("select.xlht-hk, select.xlht-xl").each(function () {
            if (!$(this).hasClass("select2-hidden-accessible")) $(this).select2({ width: "100%" });
        });
    },
    danhStt: function (loai) {
        this.vungLuoi(loai).find("tbody tr[data-id]").each(function (i) { $(this).find(".xlht-stt").text(i + 1); });
        this.demChon(loai);
    },
    capNhatDem: function (loai) {
        var L = this.luoi[loai];
        var hk = {};
        (L.ds || []).forEach(function (x) { hk[x.DAOTAO_THOIGIANDAOTAO_ID] = 1; });
        this.vungLuoi(loai).find(".xlht-lblDem").text("(" + (L.ds || []).length + " dòng, " + Object.keys(hk).length + " học kỳ áp dụng)");
    },
    themDong: function (loai, x) {
        var me = this, $tb = me.vungLuoi(loai).find("tbody");
        if (!me.luoi[loai]) return;
        if (!$tb.find("tr[data-id]").length) { $tb.html(""); me.vungLuoi(loai).find(".xlht-thamkhao").html(""); }
        var $tr = $(me.htmlDong(x || {}, true));
        $tb.append($tr);
        me.ganSelect2($tr);
        me.danhStt(loai);
        return $tr;
    },
    themDuMuc: function (loai) {
        var me = this;
        if (!me.dtXepLoai.length) { me.bao("Chưa có danh mục xếp loại (XLHT.XELO)."); return; }
        // Học kỳ mặc định: học kỳ của dòng mới nhất đang có trong bảng (nếu có)
        var hk = me.vungLuoi(loai).find("tbody tr[data-id] .xlht-hk").first().val() || "";
        me.dtXepLoai.forEach(function (x) { me.themDong(loai, { DAOTAO_THOIGIANDAOTAO_ID: hk, XEPLOAI_ID: x.ID, THUBAC: x.SOLUONG }); });
        if (hk) me.bao("Đã thêm " + me.dtXepLoai.length + " dòng, học kỳ lấy theo dòng đầu bảng — đổi học kỳ nếu cần rồi nhập xâu công thức.", "i");
    },
    giaTriDong: function ($tr) {
        return [$tr.find(".xlht-hk").val() || "", $tr.find(".xlht-xl").val() || "", $.trim($tr.find(".xlht-xau").val() || ""), $.trim($tr.find(".xlht-tb").val() || ""), $.trim($tr.find(".xlht-gc").val() || "")];
    },
    danhDauSua: function ($tr) {
        if (!$tr.length || String($tr.data("id")).indexOf("moi_") === 0) return;
        var goc = $tr.attr("data-goc");
        $tr.toggleClass("xlht-sua", JSON.stringify(this.giaTriDong($tr)) !== goc);
        $tr.removeClass("xlht-loi");
    },
    coThayDoi: function (loai) {
        var $v = this.vungLuoi(loai);
        return $v.find("tr.xlht-sua").length > 0 || $v.find("tr.xlht-moi").filter(function () {
            var g = XepLoaiHocTap.prototype.giaTriDong($(this)); return g[0] || g[2] || g[4];
        }).length > 0;
    },
    chenTuKhoa: function (tk, $luoi) {
        var o = this.oDangGo;
        if (!o || !$.contains($luoi[0], o)) o = $luoi.find("textarea.xlht-xau").last()[0];
        if (!o) { this.bao("Thêm dòng trước rồi chọn ô xâu công thức."); return; }
        var s = o.selectionStart || o.value.length, e = o.selectionEnd || o.value.length;
        o.value = o.value.slice(0, s) + tk + o.value.slice(e);
        o.focus(); o.selectionStart = o.selectionEnd = s + tk.length;
        $(o).trigger("input");
    },
    luu: function (loai) {
        var me = this, L = me.luoi[loai];
        if (!L) return;
        var $v = me.vungLuoi(loai), viec = [], loi = [];
        $v.find("tbody tr[data-id]").each(function () {
            var $tr = $(this), id = String($tr.data("id")), moi = id.indexOf("moi_") === 0, g = me.giaTriDong($tr);
            if (moi && !g[0] && !g[2] && !g[4]) return;              // dòng mới bỏ trống: bỏ qua
            if (!moi && !$tr.hasClass("xlht-sua")) return;            // không đổi
            var stt = $tr.find(".xlht-stt").text();
            if (!g[0] || !g[1] || !g[2]) { loi.push("Dòng " + stt + ": thiếu học kỳ, mức xếp loại hoặc xâu công thức"); $tr.addClass("xlht-loi"); return; }
            if (g[3] && isNaN(Number(g[3]))) { loi.push("Dòng " + stt + ": thứ tự xét phải là số"); $tr.addClass("xlht-loi"); return; }
            viec.push({ $tr: $tr, stt: stt, ts: { strId: moi ? "" : id, strLoai: loai, strPhamViApDung_Id: L.phamVi, strDaoTao_ThoiGianDaoTao_Id: g[0], strXepLoai_Id: g[1], strXauDieuKien: g[2], strThuBac: g[3], strGhiChu: g[4] } });
        });
        // Trùng mức trong cùng học kỳ ngay trên bảng
        var gap = {};
        $v.find("tbody tr[data-id]").each(function () {
            var g = me.giaTriDong($(this)); if (!g[0] || !g[1]) return;
            var k = g[0] + "|" + g[1];
            if (gap[k]) { loi.push("Dòng " + $(this).find(".xlht-stt").text() + ": trùng mức xếp loại với dòng " + gap[k] + " trong cùng học kỳ"); $(this).addClass("xlht-loi"); }
            else gap[k] = $(this).find(".xlht-stt").text();
        });
        if (loi.length) { me.bao(loi.join("<br/>")); return; }
        if (!viec.length) { me.bao("Không có thay đổi để lưu.", "i"); return; }
        var $btn = $v.find(".xlht-btnLuu").addClass("disabled");
        var ok = 0, sai = [];
        // Lưu tuần tự để log đúng thứ tự và báo lỗi theo dòng
        var chay = viec.reduce(function (p, v) {
            return p.then(function () {
                return me.goi(me.ACT.LUU, v.ts).then(function () { ok++; }).catch(function (er) { sai.push("Dòng " + v.stt + ": " + er.message); v.$tr.addClass("xlht-loi"); });
            });
        }, Promise.resolve());
        chay.then(function () {
            $btn.removeClass("disabled");
            if (sai.length) {
                me.bao("Đã lưu " + ok + "/" + viec.length + " dòng. Lỗi:<br/>" + sai.map(me.e).join("<br/>"));
                if (ok) me.napLuoiGiuLoi(loai);
            } else {
                me.bao("Đã lưu " + ok + " dòng.", "s");
                me.napLuoi(loai);
                me.capNhatDemDS(loai);
            }
        });
    },
    // Có dòng lỗi: tải lại nhưng giữ các dòng mới bị lỗi để người dùng sửa
    napLuoiGiuLoi: function (loai) {
        var me = this, giu = [];
        me.vungLuoi(loai).find("tr.xlht-moi.xlht-loi").each(function () {
            var g = me.giaTriDong($(this));
            giu.push({ DAOTAO_THOIGIANDAOTAO_ID: g[0], XEPLOAI_ID: g[1], XAUDIEUKIEN: g[2], THUBAC: g[3], GHICHU: g[4] });
        });
        var L = me.luoi[loai], phien = ++me.phienLuoi[loai];
        me.goi(me.ACT.DS, { strLoai: loai, strPhamViApDung_Id: L.phamVi }).then(function (ds) {
            if (phien !== me.phienLuoi[loai]) return;
            L.ds = ds; me.veDong(loai, ds); me.capNhatDem(loai);
            giu.forEach(function (x) { me.themDong(loai, x).addClass("xlht-loi"); });
            me.capNhatDemDS(loai);
        });
    },
    capNhatDemDS: function (loai) {
        var me = this;
        if (loai === "LOP") me.napLop(); else if (loai === "CHUONGTRINH") me.timCT();
    },
    demChon: function (loai) {
        var $v = this.vungLuoi(loai), n = $v.find("tbody .xlht-chon:checked").length, tong = $v.find("tbody .xlht-chon").length;
        $v.find(".xlht-btnXoaChon").toggleClass("disabled", !n).find("span").text(n);
        $v.find(".xlht-chonAll").prop("checked", n > 0 && n === tong);
    },
    xoaNhieu: function (loai) {
        var me = this, $v = me.vungLuoi(loai), ids = [], moi = 0, tom = [];
        $v.find("tbody tr[data-id]").each(function () {
            var $tr = $(this);
            if (!$tr.find(".xlht-chon").is(":checked")) return;
            var id = String($tr.data("id"));
            if (id.indexOf("moi_") === 0) { moi++; return; }
            ids.push(id);
            var g = me.giaTriDong($tr);
            tom.push(((me.dtHocKy.find(function (x) { return x.ID == g[0]; }) || {}).TEN || "") + " · " + ((me.dtXepLoai.find(function (x) { return x.ID == g[1]; }) || {}).TEN || ""));
        });
        var boMoi = function () {
            $v.find("tbody tr[data-id]").filter(function () { return String($(this).data("id")).indexOf("moi_") === 0 && $(this).find(".xlht-chon").is(":checked"); }).remove();
            me.danhStt(loai); me.demChon(loai);
        };
        if (!ids.length) { boMoi(); return; }
        var sua = $v.find("tbody tr.xlht-sua, tbody tr.xlht-moi").filter(function () { return !$(this).find(".xlht-chon").is(":checked"); }).length;
        me.xacNhan("Xóa nhiều dòng tiêu chuẩn", "Xóa <b>" + ids.length + "</b> dòng đã lưu" + (moi ? " (và bỏ " + moi + " dòng mới chưa lưu)" : "") + "?<ul style='max-height:220px;overflow:auto'>" +
            tom.map(function (t) { return "<li>" + me.e(t) + "</li>"; }).join("") + "</ul>" +
            (sua ? "<div class='xlht-canh'>Có " + sua + " dòng khác đang sửa chưa lưu, sẽ bị tải lại (mất thay đổi). Muốn giữ thì Hủy, bấm Lưu trước.</div>" : "") +
            "Thao tác được ghi vào lịch sử.", "Xóa " + ids.length + " dòng", "btn-danger").then(function (dongY) {
            if (!dongY) return;
            me.goi(me.ACT.XOA, { strIds: ids.join(",") }).then(function () {
                me.bao("Đã xóa " + ids.length + " dòng.", "s");
                me.napLuoi(loai); me.capNhatDemDS(loai);
            }).catch(function (er) { me.bao("Xóa không được: " + er.message); });
        });
    },
    xoaDong: function ($tr) {
        var me = this, id = String($tr.data("id")), loai = $tr.closest(".xlht-luoi").data("loai");
        if (id.indexOf("moi_") === 0) { $tr.remove(); me.danhStt(loai); return; }
        var g = me.giaTriDong($tr);
        var hk = (me.dtHocKy.find(function (x) { return x.ID == g[0]; }) || {}).TEN || "";
        var xl = (me.dtXepLoai.find(function (x) { return x.ID == g[1]; }) || {}).TEN || "";
        me.xacNhan("Xóa dòng tiêu chuẩn", "Xóa dòng <b>" + me.e(xl) + "</b> học kỳ <b>" + me.e(hk) + "</b>?<br/>Xâu: <span class='xlht-ma'>" + me.e(g[2]) + "</span><br/><br/>Thao tác được ghi vào lịch sử.", "Xóa", "btn-danger").then(function (dongY) {
            if (!dongY) return;
            me.goi(me.ACT.XOA, { strIds: id }).then(function () {
                me.bao("Đã xóa.", "s");
                me.napLuoi(loai); me.capNhatDemDS(loai);
            }).catch(function (er) { me.bao("Xóa không được: " + er.message); });
        });
    },

    /* ---------------- hộp xác nhận dùng chung (trên trang) ---------------- */
    xacNhan: function (tieuDe, noiDung, nutDongY, lopNut) {
        var me = this;
        return new Promise(function (resolve) {
            $("#xlht_xnTrang").remove();
            var h = '<div id="xlht_xnTrang" class="modal fade xlht-modal" role="dialog"><div class="modal-dialog" style="max-width:620px"><div class="modal-content">' +
                '<div class="modal-header"><h4 class="modal-title"><i class="fa fa-question-circle"></i> ' + me.e(tieuDe) + '</h4></div>' +
                '<div class="modal-body">' + noiDung + '</div>' +
                '<div class="modal-footer"><button type="button" class="btn btn-default" data-kq="0"><i class="fa fa-times-circle"></i> Hủy</button>' +
                '<button type="button" class="btn ' + (lopNut || "btn-primary") + '" data-kq="1"><i class="fa fa-check"></i> ' + me.e(nutDongY || "Đồng ý") + '</button></div>' +
                '</div></div></div>';
            $("body").append(h);
            var kq = false;
            $("#xlht_xnTrang").on("click", "[data-kq]", function () { kq = $(this).data("kq") == 1; $("#xlht_xnTrang").modal("hide"); })
                .on("hidden.bs.modal", function () { $(this).remove(); resolve(kq); })
                .modal({ backdrop: "static" });
        });
    },

    /* ---------------- kế thừa ---------------- */
    ganModal: function () {
        $("#xlht_mdKeThua, #xlht_mdLog, #xlht_mdQuyChe").remove();
        var h = '' +
            '<div class="modal fade xlht-modal" id="xlht_mdKeThua" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content">' +
            '<div class="modal-header"><h4 class="modal-title"><i class="fa fa-clone"></i> <span id="xlhtkt_TieuDe">Kế thừa tiêu chuẩn xếp loại</span></h4>' +
            '<a href="javascript:void(0)" class="xlht-x" data-dismiss="modal" title="Đóng">&times;</a>' +
            '<div class="xlht-phu">Từ: <b id="xlhtkt_lblNguon"></b></div></div>' +
            '<div class="modal-body">' +
            '<div class="xlht-nguon"><div class="xlht-nguon-dau"><span class="xlht-nhan">NGUỒN</span> <span id="xlhtkt_lblNguonDem"></span>' +
            '<span>Học kỳ áp dụng kế thừa:</span><select id="xlhtkt_HocKy" class="select-opt"></select></div>' +
            '<div class="xlht-nguon-bang"><table class="table table-bordered table-condensed"><thead><tr><th style="width:110px">Học kỳ</th><th style="width:150px">Mức</th><th>Xâu công thức</th><th style="width:60px">Thứ tự</th><th>Ghi chú</th></tr></thead><tbody id="xlhtkt_tbNguon"></tbody></table></div></div>' +
            '<div class="xlht-loc-kt">' +
            '<div><label>Hệ đào tạo</label><select id="xlhtkt_He" class="select-opt"></select></div>' +
            '<div><label>Khóa đào tạo</label><select id="xlhtkt_Khoa" class="select-opt"></select></div>' +
            '<div id="xlhtkt_oCT" style="grid-column:span 2"><label>Chương trình</label><select id="xlhtkt_CT" class="select-opt"></select></div>' +
            '<div><label>Từ khóa</label><input type="text" id="xlhtkt_TuKhoa" class="form-control" placeholder="Tên / mã"></div>' +
            '<div><a id="xlhtkt_btnLoc" class="btn btn-primary"><i class="fa fa-search"></i> Lọc</a></div>' +
            '<label class="xlht-chk"><input type="checkbox" id="xlhtkt_chkChuaCo"> Chỉ hiện <span id="xlhtkt_lblDoiTuong">chương trình</span> chưa khai tiêu chuẩn</label>' +
            '</div>' +
            '<div id="xlhtkt_KetQua" class="xlht-kq" style="display:none"></div>' +
            '<div class="xlht-kt-khung"><table class="table table-bordered table-hover"><thead><tr>' +
            '<th class="td-center" style="width:34px"><input type="checkbox" id="xlhtkt_chkAll" title="Chọn tất cả"></th>' +
            '<th class="td-center" style="width:44px">Stt</th>' +
            '<th id="xlhtkt_thDich">Chương trình đích</th>' +
            '<th style="width:110px">Học kỳ</th><th style="width:140px">Mức xếp loại</th><th>Xâu công thức (đích hiện có)</th><th style="width:60px">Thứ tự</th><th>Ghi chú</th>' +
            '<th style="width:120px">Trạng thái</th>' +
            '</tr></thead><tbody id="xlhtkt_tb"><tr><td colspan="9" class="xlht-trong">Chọn bộ lọc rồi bấm Lọc.</td></tr></tbody></table></div>' +
            '</div>' +
            '<div class="modal-footer"><span id="xlhtkt_lblChon" class="xlht-dem-chon"></span>' +
            '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button>' +
            '<button type="button" id="xlhtkt_btnKeThua" class="btn btn-success" disabled><i class="fa fa-clone"></i> <span>Kế thừa</span></button></div>' +
            '<div id="xlhtkt_XN" class="xlht-xn" style="display:none"><div class="xlht-xn-hop">' +
            '<div class="xlht-xn-dau"><i class="fa fa-question-circle"></i> Xác nhận kế thừa</div>' +
            '<div class="xlht-xn-than" id="xlhtkt_xnThan"></div>' +
            '<div class="xlht-xn-chan"><button type="button" class="btn btn-default" id="xlhtkt_xnHuy"><i class="fa fa-times-circle"></i> Hủy</button>' +
            '<button type="button" class="btn btn-success" id="xlhtkt_xnDongY"><i class="fa fa-check"></i> <span>Đồng ý, kế thừa</span></button></div>' +
            '</div></div>' +
            '</div></div></div>' +
            '<div class="modal fade xlht-modal" id="xlht_mdLog" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content">' +
            '<div class="modal-header"><h4 class="modal-title"><i class="fa fa-history"></i> Lịch sử thao tác</h4><a href="javascript:void(0)" class="xlht-x" data-dismiss="modal">&times;</a>' +
            '<div class="xlht-phu" id="xlhtlog_lbl"></div></div>' +
            '<div class="modal-body"><div class="xlht-kt-khung"><table class="table table-bordered table-condensed"><thead><tr>' +
            '<th style="width:140px">Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Học kỳ</th><th>Mức</th><th>Xâu công thức</th><th>Ghi chú</th><th>Thứ tự</th><th>Nguồn / kết quả</th>' +
            '</tr></thead><tbody id="xlhtlog_tb"></tbody></table></div></div>' +
            '<div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button></div>' +
            '</div></div></div>';
        h += '' +
            '<div class="modal fade xlht-modal" id="xlht_mdQuyChe" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content">' +
            '<div class="modal-header"><h4 class="modal-title"><i class="fa fa-book"></i> <span id="xlhtqc_TieuDe">Áp dụng quy chế xếp loại học tập</span></h4>' +
            '<a href="javascript:void(0)" class="xlht-x" data-dismiss="modal" title="Đóng">&times;</a>' +
            '<div class="xlht-phu">Đang chọn: <b id="xlhtqc_lblHienTai"></b></div></div>' +
            '<div class="modal-body">' +
            '<div class="xlht-nguon"><div class="xlht-nguon-dau"><span class="xlht-nhan">QUY CHẾ</span>' +
            '<span style="flex:1 1 320px"><select id="xlhtqc_QuyChe" class="select-opt"></select></span>' +
            '<span>Áp dụng từ học kỳ:</span><span style="min-width:200px"><select id="xlhtqc_HocKy" class="select-opt"></select></span>' +
            '<a href="#" id="xlhtqc_lnkQL" class="xlht-muc-phu" title="Mở màn Quy chế xếp loại học tập để thêm / sửa quy chế"><i class="fa fa-external-link"></i> Quản lý quy chế</a></div>' +
            '<div class="xlht-muc-phu" id="xlhtqc_MoTa" style="margin-bottom:6px"></div>' +
            '<div class="xlht-nguon-bang"><table class="table table-bordered table-condensed"><thead><tr><th style="width:150px">Mức</th><th>Xâu công thức</th><th style="width:60px">Thứ tự</th><th>Ghi chú</th></tr></thead><tbody id="xlhtqc_tbQC"></tbody></table></div></div>' +
            '<div class="xlht-loc-kt">' +
            '<div><label>Hệ đào tạo</label><select id="xlhtqc_He" class="select-opt"></select></div>' +
            '<div><label>Khóa đào tạo</label><select id="xlhtqc_Khoa" class="select-opt"></select></div>' +
            '<div id="xlhtqc_oCT" style="grid-column:span 2"><label>Ngành (chương trình)</label><select id="xlhtqc_CT" class="select-opt"></select></div>' +
            '<div><label>Từ khóa</label><input type="text" id="xlhtqc_TuKhoa" class="form-control" placeholder="Tên / mã"></div>' +
            '<div><a id="xlhtqc_btnLoc" class="btn btn-primary"><i class="fa fa-search"></i> Lọc thêm</a></div>' +
            '<label class="xlht-chk"><input type="checkbox" id="xlhtqc_chkGhiDe"> Ghi đè nếu đã có tiêu chuẩn ở đúng học kỳ chọn (bỏ tích = giữ nguyên, bỏ qua)</label>' +
            '</div>' +
            '<div id="xlhtqc_KetQua" class="xlht-kq" style="display:none"></div>' +
            '<div class="xlht-kt-khung"><table class="table table-bordered table-hover"><thead><tr>' +
            '<th class="td-center" style="width:34px"><input type="checkbox" id="xlhtqc_chkAll" title="Chọn tất cả"></th>' +
            '<th class="td-center" style="width:44px">Stt</th><th id="xlhtqc_thDich">Áp dụng cho</th><th style="width:150px">Hiện có</th><th style="width:150px">Trạng thái</th>' +
            '</tr></thead><tbody id="xlhtqc_tb"></tbody></table></div>' +
            '</div>' +
            '<div class="modal-footer"><span id="xlhtqc_lblChon" class="xlht-dem-chon"></span>' +
            '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button>' +
            '<button type="button" id="xlhtqc_btnApDung" class="btn btn-success" disabled><i class="fa fa-check"></i> <span>Áp dụng</span></button></div>' +
            '<div id="xlhtqc_XN" class="xlht-xn" style="display:none"><div class="xlht-xn-hop">' +
            '<div class="xlht-xn-dau"><i class="fa fa-question-circle"></i> Xác nhận áp dụng quy chế</div>' +
            '<div class="xlht-xn-than" id="xlhtqc_xnThan"></div>' +
            '<div class="xlht-xn-chan"><button type="button" class="btn btn-default" id="xlhtqc_xnHuy"><i class="fa fa-times-circle"></i> Hủy</button>' +
            '<button type="button" class="btn btn-success" id="xlhtqc_xnDongY"><i class="fa fa-check"></i> Đồng ý, áp dụng</button></div>' +
            '</div></div>' +
            '</div></div></div>';
        $("body").append(h);
        $("#xlht_mdKeThua select.select-opt").select2({ dropdownParent: $("#xlht_mdKeThua"), width: "100%" });
        $("#xlht_mdQuyChe select.select-opt").select2({ dropdownParent: $("#xlht_mdQuyChe"), width: "100%" });
        var me = this;
        $("#xlhtkt_He").on("change", function () {
            me.napComboKT("KHOA", "#xlhtkt_Khoa", "Tất cả khóa", { strDaoTao_HeDaoTao_Id: $(this).val() });
            me.napComboKT("CHUONGTRINH", "#xlhtkt_CT", "Tất cả chương trình", null);
        });
        $("#xlhtkt_Khoa").on("change", function () {
            me.napComboKT("CHUONGTRINH", "#xlhtkt_CT", "Tất cả chương trình", { strDaoTao_HeDaoTao_Id: $("#xlhtkt_He").val(), strDaoTao_KhoaDaoTao_Id: $(this).val() });
        });
        $("#xlhtkt_HocKy").on("change", function () { me.veNguon(); if (me.kt.daLoc) me.locKT(); });
        $("#xlhtkt_btnLoc").click(function () { me.locKT(); });
        $("#xlhtkt_TuKhoa").keypress(function (e) { if (e.which === 13) { e.preventDefault(); me.locKT(); } });
        $("#xlhtkt_chkChuaCo").change(function () { if (me.kt.daLoc) me.locKT(); });
        $("#xlhtkt_tb").on("change", ".xlhtkt-chk", function () {
            var id = $(this).data("id");
            if (this.checked) me.kt.chon[id] = 1; else delete me.kt.chon[id];
            $('#xlhtkt_tb tr[data-dich="' + id + '"]').toggleClass("chon", this.checked);
            me.demChonKT();
        });
        $("#xlhtkt_chkAll").change(function () {
            var c = this.checked;
            $("#xlhtkt_tb .xlhtkt-chk:not(:disabled)").each(function () { if (this.checked !== c) $(this).prop("checked", c).trigger("change"); });
        });
        $("#xlhtkt_btnKeThua").click(function () { me.xacNhanKT(); });
        $("#xlhtkt_xnHuy").click(function () { $("#xlhtkt_XN").hide(); });
        $("#xlhtkt_xnDongY").click(function () { me.thucHienKT(); });
        $("#xlht_mdKeThua").on("hidden.bs.modal", function () { me.phienKT++; if (me.kt.daKeThua) { me.napLuoi(me.kt.loai); } });
        // Áp dụng quy chế
        $("#xlhtqc_He").on("change", function () {
            me.napComboKT("KHOA", "#xlhtqc_Khoa", "Tất cả khóa", { strDaoTao_HeDaoTao_Id: $(this).val() });
            me.napComboKT("CHUONGTRINH", "#xlhtqc_CT", "Tất cả ngành", null);
        });
        $("#xlhtqc_Khoa").on("change", function () {
            me.napComboKT("CHUONGTRINH", "#xlhtqc_CT", "Tất cả ngành", { strDaoTao_HeDaoTao_Id: $("#xlhtqc_He").val(), strDaoTao_KhoaDaoTao_Id: $(this).val() });
        });
        $("#xlhtqc_QuyChe").on("change", function () { me.veQuyChe(); });
        $("#xlhtqc_btnLoc").click(function () { me.locQC(); });
        $("#xlhtqc_TuKhoa").keypress(function (e) { if (e.which === 13) { e.preventDefault(); me.locQC(); } });
        $("#xlhtqc_tb").on("change", ".xlhtqc-chk", function () {
            var id = $(this).data("id");
            if (this.checked) me.qc.chon[id] = 1; else delete me.qc.chon[id];
            $(this).closest("tr").toggleClass("chon", this.checked);
            me.demChonQC();
        });
        $("#xlhtqc_chkAll").change(function () {
            var c = this.checked;
            $("#xlhtqc_tb .xlhtqc-chk").each(function () { if (this.checked !== c) $(this).prop("checked", c).trigger("change"); });
        });
        $("#xlhtqc_btnApDung").click(function () { me.xacNhanQC(); });
        $("#xlhtqc_xnHuy").click(function () { $("#xlhtqc_XN").hide(); });
        $("#xlhtqc_xnDongY").click(function () { me.thucHienQC(); });
        $("#xlhtqc_lnkQL").click(function (e) {
            e.preventDefault();
            me.bao("Thêm / sửa quy chế ở menu: Tham số học tập chung → Quy chế xếp loại học tập.", "i");
        });
        $("#xlht_mdQuyChe").on("hidden.bs.modal", function () {
            me.phienKT++;
            if (me.qc.daApDung) { me.napLuoi(me.qc.loai); me.capNhatDemDS(me.qc.loai); }
        });
    },
    napComboKT: function (loai, sel, tieuDe, thamSo) {
        var me = this;
        $(sel).html('<option value="">' + me.e(tieuDe) + '</option>').val("").trigger("change.select2");
        if (!thamSo || (loai === "KHOA" && !thamSo.strDaoTao_HeDaoTao_Id) || (loai === "CHUONGTRINH" && !thamSo.strDaoTao_HeDaoTao_Id && !thamSo.strDaoTao_KhoaDaoTao_Id)) return;
        var phien = me.phienKT;
        me.boLoc(loai, thamSo).then(function (ds) {
            if (phien !== me.phienKT) return;
            var h = '<option value="">' + me.e(tieuDe) + '</option>';
            ds.forEach(function (x) { h += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + (loai === "CHUONGTRINH" && x.KHOA_TEN ? " - " + me.e(x.KHOA_TEN) : "") + '</option>'; });
            $(sel).html(h).val("").trigger("change.select2");
        }).catch(function () { });
    },
    moKeThua: function (loai) {
        var me = this, L = me.luoi[loai];
        if (!L) return;
        if (me.coThayDoi(loai)) { me.bao("Có dòng chưa lưu. Hãy Lưu trước khi kế thừa (kế thừa lấy dữ liệu đã lưu)."); return; }
        if (!(L.ds || []).length) { me.bao("Nguồn chưa có tiêu chuẩn đã lưu để kế thừa."); return; }
        me.phienKT++;
        me.kt = { loai: loai, nguon: L.phamVi, chon: {}, ds: [], daLoc: false, daKeThua: false };
        var laLop = loai === "LOP", laKhoa = loai === "KHOA";
        $("#xlhtkt_TieuDe").text("Kế thừa tiêu chuẩn xếp loại sang " + me.TEN_LOAI[loai] + " khác");
        $("#xlhtkt_lblNguon").text(laLop ? ("Lớp " + (L.ten || "") + " · " + (me.ct ? me.ct.TEN : "")) : (laKhoa ? ("Khóa " + (L.ten || "") + (me.khoa ? " · " + me.khoa.HE_TEN : "")) : ((me.ct ? me.ct.TEN : "") + (me.ct && me.ct.KHOA_TEN ? " - " + me.ct.KHOA_TEN : ""))));
        $("#xlhtkt_thDich").text(laLop ? "Lớp đích / ngành" : (laKhoa ? "Khóa đích" : "Ngành đích"));
        $("#xlhtkt_lblDoiTuong").text(me.TEN_LOAI[loai]);
        $("#xlhtkt_oCT").toggle(laLop);
        // Học kỳ nguồn
        var hk = {}, hkDs = [];
        L.ds.forEach(function (x) { if (!hk[x.DAOTAO_THOIGIANDAOTAO_ID]) { hk[x.DAOTAO_THOIGIANDAOTAO_ID] = 1; hkDs.push({ ID: x.DAOTAO_THOIGIANDAOTAO_ID, TEN: x.HOCKY_TEN }); } });
        var h = '<option value="">Tất cả học kỳ áp dụng (' + hkDs.length + ')</option>';
        hkDs.forEach(function (x) { h += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
        $("#xlhtkt_HocKy").html(h).val("").trigger("change.select2");
        me.veNguon();
        // Bộ lọc: mặc định hệ + khóa của chương trình đang chọn
        $("#xlhtkt_TuKhoa").val(""); $("#xlhtkt_chkChuaCo").prop("checked", false);
        $("#xlhtkt_KetQua").hide().html(""); $("#xlhtkt_XN").hide();
        $("#xlhtkt_tb").html('<tr><td colspan="9" class="xlht-trong">Chọn bộ lọc rồi bấm Lọc.</td></tr>');
        me.demChonKT();
        var phien = me.phienKT;
        me.boLoc("HE").then(function (ds) {
            if (phien !== me.phienKT) return;
            var h2 = '<option value="">Tất cả hệ</option>';
            ds.forEach(function (x) { h2 += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
            $("#xlhtkt_He").html(h2).val($("#xlht_He").val() || "").trigger("change.select2");
            var heId = $("#xlhtkt_He").val();
            me.napComboKT("KHOA", "#xlhtkt_Khoa", "Tất cả khóa", { strDaoTao_HeDaoTao_Id: heId });
            if (laLop && me.ct) {
                // Lớp: mặc định trong cùng chương trình
                me.boLoc("KHOA", { strDaoTao_HeDaoTao_Id: heId }).then(function (dsK) {
                    if (phien !== me.phienKT) return;
                    var hk2 = '<option value="">Tất cả khóa</option>';
                    dsK.forEach(function (x) { hk2 += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
                    $("#xlhtkt_Khoa").html(hk2).val(me.ct.DAOTAO_KHOADAOTAO_ID || "").trigger("change.select2");
                    var hct = '<option value="">Tất cả chương trình</option>';
                    me.dtCT.forEach(function (x) { if (x.DAOTAO_KHOADAOTAO_ID == me.ct.DAOTAO_KHOADAOTAO_ID) hct += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
                    $("#xlhtkt_CT").html(hct).val(me.ct.ID).trigger("change.select2");
                    me.locKT();
                });
            } else if (laKhoa) {
                me.locKT();
            } else if (me.ct && heId) {
                me.boLoc("KHOA", { strDaoTao_HeDaoTao_Id: heId }).then(function (dsK) {
                    if (phien !== me.phienKT) return;
                    var hk2 = '<option value="">Tất cả khóa</option>';
                    dsK.forEach(function (x) { hk2 += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
                    $("#xlhtkt_Khoa").html(hk2).val(me.ct.DAOTAO_KHOADAOTAO_ID || "").trigger("change.select2");
                    me.locKT();
                });
            }
        });
        $("#xlht_mdKeThua").modal({ backdrop: "static" });
    },
    veNguon: function () {
        var me = this, L = me.luoi[me.kt.loai], hk = $("#xlhtkt_HocKy").val();
        var ds = (L.ds || []).filter(function (x) { return !hk || x.DAOTAO_THOIGIANDAOTAO_ID == hk; });
        $("#xlhtkt_lblNguonDem").text(ds.length + " dòng sẽ kế thừa");
        $("#xlhtkt_tbNguon").html(ds.map(function (x) {
            return '<tr><td>' + me.e(x.HOCKY_TEN) + '</td><td>' + me.e(x.XEPLOAI_TEN) + '</td><td><span class="xlht-ma">' + me.e(x.XAUDIEUKIEN) + '</span></td><td class="td-center">' + me.e(x.THUBAC) + '</td><td>' + me.e(x.GHICHU) + '</td></tr>';
        }).join(""));
    },
    locKT: function () {
        var me = this, phien = ++me.phienKT;
        var ts = {
            strLoai: me.kt.loai, strNguon_Id: me.kt.nguon, strDaoTao_ThoiGianDaoTao_Id: $("#xlhtkt_HocKy").val() || "",
            strDaoTao_HeDaoTao_Id: $("#xlhtkt_He").val() || "", strDaoTao_KhoaDaoTao_Id: $("#xlhtkt_Khoa").val() || "",
            strDaoTao_ToChucCT_Id: me.kt.loai === "LOP" ? ($("#xlhtkt_CT").val() || "") : "",
            strTuKhoa: $.trim($("#xlhtkt_TuKhoa").val()), strChiChuaCo: $("#xlhtkt_chkChuaCo").is(":checked") ? "1" : "0"
        };
        me.kt.chon = {}; me.demChonKT(); $("#xlhtkt_chkAll").prop("checked", false);
        $("#xlhtkt_tb").html('<tr><td colspan="9" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        me.goi(me.ACT.DSKT, ts).then(function (ds) {
            if (phien !== me.phienKT) return;
            me.kt.daLoc = true; me.kt.ds = ds;
            me.veKT(ds);
        }).catch(function (er) {
            if (phien === me.phienKT) $("#xlhtkt_tb").html('<tr><td colspan="9" class="xlht-trong">' + me.e(er.message) + '</td></tr>');
        });
    },
    nhanTT: function (tt) {
        return {
            CHUACO: '<span class="xlht-tt xlht-tt-xanh">Chưa khai</span>',
            BOSUNG: '<span class="xlht-tt xlht-tt-lam" title="Đích có học kỳ khác, sẽ thêm học kỳ của nguồn">Thêm học kỳ</span>',
            GIONG: '<span class="xlht-tt xlht-tt-xam">Đã giống nguồn</span>',
            KHAC: '<span class="xlht-tt xlht-tt-vang" title="Đích đã có cùng học kỳ nhưng khác nguồn">Khác nguồn</span>'
        }[tt] || this.e(tt);
    },
    veKT: function (ds) {
        var me = this, nhom = [], map = {};
        ds.forEach(function (x) {
            if (!map[x.DICH_ID]) { map[x.DICH_ID] = { d: x, dong: [] }; nhom.push(map[x.DICH_ID]); }
            if (x.TIEUCHUAN_ID) map[x.DICH_ID].dong.push(x);
        });
        me.kt.nhom = map;
        if (!nhom.length) { $("#xlhtkt_tb").html('<tr><td colspan="9" class="xlht-trong">Không có ' + me.TEN_LOAI[me.kt.loai] + ' phù hợp.</td></tr>'); return; }
        var h = "";
        nhom.forEach(function (n, i) {
            var d = n.d, so = Math.max(n.dong.length, 1), khoa = d.GIONG;
            var ten = me.kt.loai === "LOP"
                ? '<b>' + me.e(d.DICH_TEN || d.DICH_MA) + '</b><div class="xlht-muc-phu">' + me.e(d.CHUONGTRINH_TEN) + ' · ' + me.e(d.KHOA_TEN) + '</div>'
                : (me.kt.loai === "KHOA"
                    ? '<b>' + me.e(d.DICH_TEN) + '</b><div class="xlht-muc-phu">' + me.e(d.HE_TEN) + '</div>'
                    : '<b>' + me.e(d.DICH_TEN) + '</b><div class="xlht-muc-phu">' + me.e(d.KHOA_TEN) + (d.HE_TEN ? ' · ' + me.e(d.HE_TEN) : '') + '</div>');
            var dis = d.TRANGTHAI === "GIONG";
            for (var j = 0; j < so; j++) {
                var x = n.dong[j];
                h += '<tr data-dich="' + me.e(d.DICH_ID) + '">';
                if (j === 0) {
                    h += '<td class="td-center" rowspan="' + so + '"><input type="checkbox" class="xlhtkt-chk" data-id="' + me.e(d.DICH_ID) + '"' + (dis ? ' disabled title="Đã giống nguồn"' : '') + '></td>' +
                        '<td class="td-center" rowspan="' + so + '">' + (i + 1) + '</td><td rowspan="' + so + '">' + ten + '</td>';
                }
                if (x) h += '<td>' + me.e(x.HOCKY_TEN) + '</td><td>' + me.e(x.XEPLOAI_TEN) + '</td><td><span class="xlht-ma">' + me.e(x.XAUDIEUKIEN) + '</span></td><td class="td-center">' + me.e(x.THUBAC) + '</td><td>' + me.e(x.GHICHU) + '</td>';
                else h += '<td colspan="5" class="xlht-muc-phu">— chưa khai —</td>';
                if (j === 0) h += '<td rowspan="' + so + '">' + me.nhanTT(d.TRANGTHAI) + '</td>';
                h += '</tr>';
            }
        });
        $("#xlhtkt_tb").html(h);
    },
    demChonKT: function () {
        var n = Object.keys(this.kt.chon || {}).length;
        $("#xlhtkt_lblChon").text(n ? ("Đã chọn " + n + " " + this.TEN_LOAI[this.kt.loai]) : "");
        $("#xlhtkt_btnKeThua").prop("disabled", !n).find("span").text(n ? "Kế thừa (" + n + ")" : "Kế thừa");
    },
    xacNhanKT: function () {
        var me = this, ids = Object.keys(me.kt.chon);
        if (!ids.length) return;
        var dem = { CHUACO: 0, BOSUNG: 0, KHAC: 0, GIONG: 0 }, khac = [];
        ids.forEach(function (id) { var n = me.kt.nhom[id]; if (!n) return; dem[n.d.TRANGTHAI] = (dem[n.d.TRANGTHAI] || 0) + 1; if (n.d.TRANGTHAI === "KHAC") khac.push(n.d.DICH_TEN || n.d.DICH_MA); });
        var hk = $("#xlhtkt_HocKy option:selected").text();
        var h = '<p>Kế thừa <b>' + me.e($("#xlhtkt_lblNguonDem").text()) + '</b> (' + me.e(hk) + ') sang <b>' + ids.length + '</b> ' + me.TEN_LOAI[me.kt.loai] + ':</p><ul>' +
            (dem.CHUACO ? '<li>' + dem.CHUACO + ' chưa khai → thêm mới</li>' : '') +
            (dem.BOSUNG ? '<li>' + dem.BOSUNG + ' đã có học kỳ khác → thêm học kỳ của nguồn (giữ nguyên học kỳ khác)</li>' : '') +
            (dem.KHAC ? '<li>' + dem.KHAC + ' đã có <b>cùng học kỳ nhưng khác nguồn</b></li>' : '') + '</ul>';
        if (dem.KHAC) {
            h += '<label class="xlht-canh"><input type="checkbox" id="xlhtkt_xnGhiDe" checked> Ghi đè: xóa các dòng cùng học kỳ của đích rồi chép theo nguồn (bỏ tích = giữ nguyên, bỏ qua học kỳ đó). Đích bị ghi đè: ' +
                me.e(khac.slice(0, 15).join(", ")) + (khac.length > 15 ? " … (+" + (khac.length - 15) + ")" : "") + '</label>';
        }
        h += '<p>Mọi thao tác được ghi vào lịch sử. Bạn có chắc chắn thực hiện kế thừa?</p>';
        $("#xlhtkt_xnThan").html(h);
        $("#xlhtkt_XN").show();
    },
    thucHienKT: function () {
        var me = this, ids = Object.keys(me.kt.chon);
        var ghiDe = $("#xlhtkt_xnGhiDe").length ? ($("#xlhtkt_xnGhiDe").is(":checked") ? "1" : "0") : "0";
        var $b = $("#xlhtkt_xnDongY").prop("disabled", true);
        me.goi(me.ACT.KETHUA, {
            strLoai: me.kt.loai, strNguon_Id: me.kt.nguon, strDaoTao_ThoiGianDaoTao_Id: $("#xlhtkt_HocKy").val() || "",
            strDich_Ids: ids.join(","), strGhiDe: ghiDe
        }).then(function (kq) {
            $b.prop("disabled", false); $("#xlhtkt_XN").hide();
            me.kt.daKeThua = true;
            var dem = {};
            kq.forEach(function (x) { var k = String(x.KETQUA || "").split("|")[0]; dem[k] = (dem[k] || 0) + 1; });
            var ten = { THEM: "thêm mới", GHIDE: "ghi đè", GIONG: "đã giống", BOQUA: "bỏ qua (giữ nguyên)", LOI: "lỗi" };
            var loi = kq.filter(function (x) { return String(x.KETQUA || "").indexOf("LOI") === 0; });
            $("#xlhtkt_KetQua").show().html('<i class="fa fa-check-circle" style="color:#16a34a"></i> Đã kế thừa: ' +
                Object.keys(dem).map(function (k) { return '<b>' + dem[k] + '</b> lượt ' + (ten[k] || k); }).join(", ") + ' (mỗi lượt = 1 đích × 1 học kỳ).' +
                (loi.length ? '<br/><span style="color:#b91c1c">' + loi.map(function (x) { return me.e(x.KETQUA); }).join("<br/>") + '</span>' : ''));
            me.locKT();
            if (me.kt.loai === "CHUONGTRINH") me.timCT(); else if (me.kt.loai === "LOP") me.napLop();
        }).catch(function (er) {
            $b.prop("disabled", false); $("#xlhtkt_XN").hide();
            me.bao("Kế thừa không được: " + er.message);
        });
    },

    /* ---------------- áp dụng quy chế ---------------- */
    tenHienTai: function (loai) {
        var me = this, L = me.luoi[loai] || {};
        return loai === "LOP" ? ("Lớp " + (L.ten || "") + (me.ct ? " · " + me.ct.TEN : ""))
            : (loai === "KHOA" ? ("Khóa " + (L.ten || "") + (me.khoa ? " · " + me.khoa.HE_TEN : ""))
                : ((me.ct ? me.ct.TEN : "") + (me.ct && me.ct.KHOA_TEN ? " - " + me.ct.KHOA_TEN : "")));
    },
    moQuyChe: function (loai) {
        var me = this, L = me.luoi[loai];
        if (!L) return;
        if (me.coThayDoi(loai)) { me.bao("Có dòng chưa lưu. Hãy Lưu hoặc Tải lại trước khi áp dụng quy chế."); return; }
        me.phienKT++;
        var phien = me.phienKT;
        me.qc = { loai: loai, chon: {}, dich: {}, daApDung: false, ds: [], ct: [] };
        me.qc.dich[L.phamVi] = { DICH_ID: L.phamVi, DICH_TEN: me.tenHienTai(loai), SODONG: (L.ds || []).length, hienTai: true };
        me.qc.chon[L.phamVi] = 1;
        $("#xlhtqc_TieuDe").text("Áp dụng quy chế xếp loại học tập cho " + me.TEN_LOAI[loai]);
        $("#xlhtqc_lblHienTai").text(me.tenHienTai(loai));
        $("#xlhtqc_thDich").text("Áp dụng cho (" + me.TEN_LOAI[loai] + ")");
        $("#xlhtqc_oCT").toggle(loai === "LOP");
        $("#xlhtqc_KetQua").hide().html(""); $("#xlhtqc_XN").hide();
        $("#xlhtqc_TuKhoa").val(""); $("#xlhtqc_chkGhiDe").prop("checked", false);
        $("#xlhtqc_tbQC").html('<tr><td colspan="4" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        // Học kỳ: mặc định học kỳ mới nhất đang dùng ở phạm vi hiện tại, không có thì học kỳ đầu danh sách
        var hkMacDinh = (L.ds && L.ds.length) ? L.ds[0].DAOTAO_THOIGIANDAOTAO_ID : "";
        var h = '<option value="">-- Chọn học kỳ --</option>';
        me.dtHocKy.forEach(function (x) { h += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
        $("#xlhtqc_HocKy").html(h).val(hkMacDinh).trigger("change.select2");
        me.veDichQC();
        me.goi(me.ACT.QC_DS, { strTuKhoa: "", strTrangThai: "1" }).then(function (ds) {
            if (phien !== me.phienKT) return;
            me.qc.ds = ds;
            var h2 = '<option value="">-- Chọn quy chế --</option>';
            ds.forEach(function (x) { h2 += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + ' (' + me.e(x.MA) + (x.THANGDIEM ? ', thang ' + me.e(x.THANGDIEM) : '') + ', ' + me.e(x.SODONG) + ' mức)</option>'; });
            $("#xlhtqc_QuyChe").html(h2).val("").trigger("change.select2");
            me.veQuyChe();
            if (!ds.length) $("#xlhtqc_tbQC").html('<tr><td colspan="4" class="xlht-trong">Chưa có quy chế nào đang dùng. Bấm "Quản lý quy chế" để khai.</td></tr>');
        }).catch(function (er) { $("#xlhtqc_tbQC").html('<tr><td colspan="4" class="xlht-trong">' + me.e(er.message) + '</td></tr>'); });
        // Bộ lọc thêm đích: mặc định hệ/khóa đang chọn
        me.boLoc("HE").then(function (ds) {
            if (phien !== me.phienKT) return;
            var h3 = '<option value="">Tất cả hệ</option>';
            ds.forEach(function (x) { h3 += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
            $("#xlhtqc_He").html(h3).val($("#xlht_He").val() || "").trigger("change.select2");
            var heId = $("#xlhtqc_He").val();
            if (!heId) return;
            me.boLoc("KHOA", { strDaoTao_HeDaoTao_Id: heId }).then(function (dsK) {
                if (phien !== me.phienKT) return;
                var hk2 = '<option value="">Tất cả khóa</option>';
                dsK.forEach(function (x) { hk2 += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
                $("#xlhtqc_Khoa").html(hk2).val(loai === "KHOA" ? "" : ($("#xlht_Khoa").val() || "")).trigger("change.select2");
                if (loai === "LOP" && me.ct) {
                    var hct = '<option value="">Tất cả ngành</option>';
                    me.dtCT.forEach(function (x) { hct += '<option value="' + me.e(x.ID) + '">' + me.e(x.TEN) + '</option>'; });
                    $("#xlhtqc_CT").html(hct).val(me.ct.ID).trigger("change.select2");
                }
            });
        });
        $("#xlht_mdQuyChe").modal({ backdrop: "static" });
    },
    veQuyChe: function () {
        var me = this, id = $("#xlhtqc_QuyChe").val(), phien = me.phienKT;
        var q = (me.qc.ds || []).filter(function (x) { return x.ID == id; })[0];
        $("#xlhtqc_MoTa").text(q ? (q.MOTA || "") : "");
        me.qc.ct = [];
        me.demChonQC();
        if (!id) { $("#xlhtqc_tbQC").html('<tr><td colspan="4" class="xlht-trong">Chọn một quy chế để xem các mức xếp loại.</td></tr>'); return; }
        $("#xlhtqc_tbQC").html('<tr><td colspan="4" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        me.goi(me.ACT.QC_CT, { strQuyChe_Id: id }).then(function (ds) {
            if (phien !== me.phienKT || id !== $("#xlhtqc_QuyChe").val()) return;
            me.qc.ct = ds;
            $("#xlhtqc_tbQC").html(ds.length ? ds.map(function (x) {
                return '<tr><td>' + me.e(x.XEPLOAI_TEN) + '</td><td><span class="xlht-ma">' + me.e(x.XAUDIEUKIEN) + '</span></td><td class="td-center">' + me.e(x.THUBAC) + '</td><td>' + me.e(x.GHICHU) + '</td></tr>';
            }).join("") : '<tr><td colspan="4" class="xlht-trong">Quy chế chưa có mức xếp loại nào.</td></tr>');
            me.demChonQC();
        }).catch(function (er) { $("#xlhtqc_tbQC").html('<tr><td colspan="4" class="xlht-trong">' + me.e(er.message) + '</td></tr>'); });
    },
    locQC: function () {
        var me = this, loai = me.qc.loai, phien = me.phienKT;
        var ts = {
            strLoai: loai, strNguon_Id: "", strDaoTao_ThoiGianDaoTao_Id: "",
            strDaoTao_HeDaoTao_Id: $("#xlhtqc_He").val() || "", strDaoTao_KhoaDaoTao_Id: $("#xlhtqc_Khoa").val() || "",
            strDaoTao_ToChucCT_Id: loai === "LOP" ? ($("#xlhtqc_CT").val() || "") : "",
            strTuKhoa: $.trim($("#xlhtqc_TuKhoa").val()), strChiChuaCo: "0"
        };
        var $b = $("#xlhtqc_btnLoc").addClass("disabled");
        me.goi(me.ACT.DSKT, ts).then(function (ds) {
            $b.removeClass("disabled");
            if (phien !== me.phienKT) return;
            var moi = 0;
            ds.forEach(function (x) {
                if (me.qc.dich[x.DICH_ID]) return;
                var ten = loai === "LOP" ? (x.DICH_TEN || x.DICH_MA) + " · " + (x.CHUONGTRINH_TEN || "")
                    : (loai === "KHOA" ? (x.DICH_TEN || "") + " · " + (x.HE_TEN || "") : (x.DICH_TEN || "") + " - " + (x.KHOA_TEN || ""));
                me.qc.dich[x.DICH_ID] = { DICH_ID: x.DICH_ID, DICH_TEN: ten, SODONG: x.SODONG };
                moi++;
            });
            me.veDichQC();
            if (!moi) me.bao("Không có thêm " + me.TEN_LOAI[loai] + " nào phù hợp bộ lọc.");
        }).catch(function (er) { $b.removeClass("disabled"); me.bao(er.message); });
    },
    veDichQC: function () {
        var me = this, ds = Object.keys(me.qc.dich).map(function (k) { return me.qc.dich[k]; });
        $("#xlhtqc_tb").html(ds.map(function (d, i) {
            var c = !!me.qc.chon[d.DICH_ID];
            return '<tr class="' + (c ? 'chon' : '') + '"><td class="td-center"><input type="checkbox" class="xlhtqc-chk" data-id="' + me.e(d.DICH_ID) + '"' + (c ? ' checked' : '') + '></td>' +
                '<td class="td-center">' + (i + 1) + '</td><td><b>' + me.e(d.DICH_TEN) + '</b>' + (d.hienTai ? ' <span class="xlht-tt xlht-tt-lam">đang chọn</span>' : '') + '</td>' +
                '<td>' + (Number(d.SODONG) ? me.e(d.SODONG) + ' dòng tiêu chuẩn' : '<span class="xlht-muc-phu">chưa khai</span>') + '</td>' +
                '<td class="xlhtqc-kq">' + (d.KETQUA ? me.nhanKQ(d.KETQUA) : '') + '</td></tr>';
        }).join(""));
        me.demChonQC();
    },
    nhanKQ: function (kq) {
        var k = String(kq || "").split("|")[0];
        return {
            THEM: '<span class="xlht-tt xlht-tt-xanh">Đã thêm</span>', GHIDE: '<span class="xlht-tt xlht-tt-vang">Đã ghi đè</span>',
            GIONG: '<span class="xlht-tt xlht-tt-xam">Đã giống quy chế</span>',
            BOQUA: '<span class="xlht-tt xlht-tt-vang" title="Đã có tiêu chuẩn khác ở đúng học kỳ này; tích Ghi đè để thay">Bỏ qua (giữ nguyên)</span>',
            LOI: '<span class="xlht-tt xlht-tt-do" title="' + this.e(kq) + '">Lỗi</span>'
        }[k] || this.e(kq);
    },
    demChonQC: function () {
        var n = Object.keys(this.qc.chon || {}).length, coQC = !!$("#xlhtqc_QuyChe").val() && (this.qc.ct || []).length;
        $("#xlhtqc_lblChon").text(n ? ("Đã chọn " + n + " " + this.TEN_LOAI[this.qc.loai]) : "");
        $("#xlhtqc_btnApDung").prop("disabled", !n || !coQC).find("span").text(n ? "Áp dụng (" + n + ")" : "Áp dụng");
    },
    xacNhanQC: function () {
        var me = this, ids = Object.keys(me.qc.chon);
        if (!ids.length) return;
        if (!$("#xlhtqc_HocKy").val()) { me.bao("Hãy chọn học kỳ áp dụng."); return; }
        var co = ids.filter(function (id) { return Number((me.qc.dich[id] || {}).SODONG); }).length;
        var ghiDe = $("#xlhtqc_chkGhiDe").is(":checked");
        var h = '<p>Áp dụng quy chế <b>' + me.e($("#xlhtqc_QuyChe option:selected").text()) + '</b> từ học kỳ <b>' + me.e($("#xlhtqc_HocKy option:selected").text()) +
            '</b> cho <b>' + ids.length + '</b> ' + me.TEN_LOAI[me.qc.loai] + ':</p><ul>' +
            '<li>Chép ' + me.qc.ct.length + ' mức xếp loại của quy chế vào tham số xếp loại (bảng XLHT_TIEUCHUAN_AD) ở học kỳ đã chọn.</li>' +
            (co ? '<li>' + co + ' ' + me.TEN_LOAI[me.qc.loai] + ' đã có tiêu chuẩn: học kỳ khác giữ nguyên; nếu đã có ở <b>đúng học kỳ này</b> thì ' +
                (ghiDe ? '<b>xóa các dòng cũ của học kỳ đó rồi chép theo quy chế</b>' : '<b>bỏ qua</b> (giữ nguyên)') + '.</li>' : '') +
            '</ul><p>Mọi thao tác được ghi vào lịch sử. Bạn có chắc chắn áp dụng?</p>';
        $("#xlhtqc_xnThan").html(h);
        $("#xlhtqc_XN").show();
    },
    thucHienQC: function () {
        var me = this, ids = Object.keys(me.qc.chon);
        var $b = $("#xlhtqc_xnDongY").prop("disabled", true);
        me.goi(me.ACT.QC_APDUNG, {
            strQuyChe_Id: $("#xlhtqc_QuyChe").val(), strLoai: me.qc.loai, strDich_Ids: ids.join(","),
            strDaoTao_ThoiGianDaoTao_Id: $("#xlhtqc_HocKy").val(), strGhiDe: $("#xlhtqc_chkGhiDe").is(":checked") ? "1" : "0"
        }).then(function (kq) {
            $b.prop("disabled", false); $("#xlhtqc_XN").hide();
            me.qc.daApDung = true;
            var dem = {};
            kq.forEach(function (x) {
                var k = String(x.KETQUA || "").split("|")[0]; dem[k] = (dem[k] || 0) + 1;
                var d = me.qc.dich[x.DICH_ID];
                if (d) { d.KETQUA = x.KETQUA; if (k === "THEM") d.SODONG = Number(d.SODONG || 0) + Number(x.SODONG || 0); }
            });
            var ten = { THEM: "thêm mới", GHIDE: "ghi đè", GIONG: "đã giống", BOQUA: "bỏ qua (giữ nguyên)", LOI: "lỗi" };
            $("#xlhtqc_KetQua").show().html('<i class="fa fa-check-circle" style="color:#16a34a"></i> Đã áp dụng: ' +
                Object.keys(dem).map(function (k) { return '<b>' + dem[k] + '</b> ' + (ten[k] || k); }).join(", ") + '.' +
                (dem.BOQUA ? ' <span class="xlht-muc-phu">Muốn thay tiêu chuẩn đã có ở đúng học kỳ này: tích "Ghi đè" rồi áp dụng lại.</span>' : ''));
            me.veDichQC();
        }).catch(function (er) {
            $b.prop("disabled", false); $("#xlhtqc_XN").hide();
            me.bao("Áp dụng không được: " + er.message);
        });
    },

    /* ---------------- lịch sử ---------------- */
    moLog: function (loai) {
        var me = this, L = me.luoi[loai];
        if (!L) return;
        $("#xlhtlog_lbl").text(loai === "LOP" ? ("Lớp " + (L.ten || "")) : (loai === "KHOA" ? "Khóa " + (L.ten || "") : ((me.ct && me.ct.TEN) || "")));
        $("#xlhtlog_tb").html('<tr><td colspan="9" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        $("#xlht_mdLog").modal();
        var ten = { THEM: "Thêm", SUA: "Sửa", XOA: "Xóa", KETHUA_THEM: "Kế thừa - thêm", KETHUA_XOA: "Kế thừa - xóa (ghi đè)", QUYCHE_THEM: "Áp dụng quy chế - thêm", QUYCHE_XOA: "Áp dụng quy chế - xóa (ghi đè)" };
        var doi = function (cu, moi, ma) {
            if ((cu || "") === (moi || "")) return ma ? '<span class="xlht-ma">' + me.e(moi) + '</span>' : me.e(moi);
            var f = function (v) { return ma ? '<span class="xlht-ma">' + me.e(v) + '</span>' : me.e(v); };
            return (cu ? '<s style="color:#b91c1c">' + f(cu) + '</s>' : '') + (cu && moi ? ' → ' : '') + (moi ? '<span style="color:#15803d">' + f(moi) + '</span>' : '');
        };
        me.goi(me.ACT.LOG, { strPhamViApDung_Id: L.phamVi }).then(function (ds) {
            if (!ds.length) { $("#xlhtlog_tb").html('<tr><td colspan="9" class="xlht-trong">Chưa có lịch sử.</td></tr>'); return; }
            $("#xlhtlog_tb").html(ds.map(function (x) {
                return '<tr><td>' + me.e(x.THOIGIAN_HT) + '</td><td>' + me.e(x.NGUOITHUCHIEN_TAIKHOAN) + (x.NGUOITHUCHIEN_TEN ? '<div class="xlht-muc-phu">' + me.e(x.NGUOITHUCHIEN_TEN) + '</div>' : '') + '</td>' +
                    '<td>' + me.e(ten[x.HANHDONG] || x.HANHDONG) + '</td><td>' + me.e(x.HOCKY_TEN) + '</td>' +
                    '<td>' + doi(x.XEPLOAI_CU, x.XEPLOAI_MOI) + '</td><td>' + doi(x.XAUDIEUKIEN_CU, x.XAUDIEUKIEN_MOI, true) + '</td>' +
                    '<td>' + doi(x.GHICHU_CU, x.GHICHU_MOI) + '</td><td class="td-center">' + doi(x.THUBAC_CU == null ? "" : String(x.THUBAC_CU), x.THUBAC_MOI == null ? "" : String(x.THUBAC_MOI)) + '</td>' +
                    '<td>' + (x.NGUON_TEN ? 'Từ: ' + me.e(x.NGUON_TEN) : '') + (x.KETQUA ? '<div class="xlht-muc-phu">' + me.e(x.KETQUA) + '</div>' : '') + '</td></tr>';
            }).join(""));
        }).catch(function (er) { $("#xlhtlog_tb").html('<tr><td colspan="9" class="xlht-trong">' + me.e(er.message) + '</td></tr>'); });
    }
};
