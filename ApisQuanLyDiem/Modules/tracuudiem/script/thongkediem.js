/*----------------------------------------------
--Thống kê điểm theo CTĐT / học phần / học kỳ / lần thi (UTT)
--Package: AICREATE_DIEM_THONGKE (chỉ đọc)
--API    : QuanLyDiemAPI D_AICreate_DiemThongKe_MH
--Date   : 14/12/2026
--18/12/2026: chế độ "Nhập điểm muộn" — AICREATE_DIEM_MUON.LayNhapDiemMuon, API D_AICreate_DiemMuon_MH
--  (dll riêng Apis.AICreate.DiemMuon.dll trong bin QuanLyDiemAPI); quy tắc muộn giống Cảnh báo nhập điểm (CCB.CBSPCT)
----------------------------------------------*/
function ThongKeDiem() { };
ThongKeDiem.prototype = {
    ACT: {
        BOLOC: ["D_AICreate_DiemThongKe_MH/DSA4BRIDLg0uIgPP", "AICREATE_DIEM_THONGKE.LayDSBoLoc"],
        BANGDIEM: ["D_AICreate_DiemThongKe_MH/DSA4AyAvJgUoJCwP", "AICREATE_DIEM_THONGKE.LayBangDiem"],
        GANQUYEN: ["D_AICreate_DiemThongKe_MH/BiAvEDQ4JC8P", "AICREATE_DIEM_THONGKE.GanQuyen"],
        XOAQUYEN: ["D_AICreate_DiemThongKe_MH/GS4gEDQ4JC8P", "AICREATE_DIEM_THONGKE.XoaQuyen"],
        MUON: ["D_AICreate_DiemMuon_MH/DSA4DykgMQUoJCwMNC4v", "AICREATE_DIEM_MUON.LayNhapDiemMuon"],
        MUONLOC: ["D_AICreate_DiemMuon_MH/DSA4BRIDLg0uIgPP", "AICREATE_DIEM_MUON.LayDSBoLoc"]
    },
    kieu: "DIEM",
    TT: { MUON: "Nhập muộn", MUON_CHUANHAP: "Quá hạn, chưa xong", DUNGHAN: "Đúng hạn", CHUADENHAN: "Chưa đến hạn", CHUACOHAN: "Chưa có hạn" },
    ms: {}, ds: [], dsLoc: [], soHien: 0, BUOC: 300, lan: "", coKhac: false,
    cheDo: "", quanTri: false, dsPQ: [], pqUser: {},

    init: function () {
        var me = this;
        edu.system.page_load();
        me.taoMS("KHOA", "-- Chọn hệ trước --");
        me.taoMS("CTDT", "-- Chọn khóa trước --");
        me.taoMS("HOCKY", "-- Chọn học kỳ --");
        me.taoMS("HOCPHAN", "-- Chọn CTĐT và học kỳ trước --");
        me.taoMS("DVKHOA", "-- Tất cả khoa --");
        me.taoMS("NGANH", "-- Tất cả ngành --");
        me.ms.DVKHOA.onDoi = function () { me.napNganh(); me.napHocPhan(); };
        me.ms.NGANH.onDoi = function () { me.napHocPhan(); };
        me.napQuyen();
        me.napHocKy();
        $("#dropTKD_He").on("change", function () { me.napKhoa(); });
        me.ms.KHOA.onDoi = function () { me.napCTDT(); };
        me.ms.CTDT.onDoi = function () { me.napHocPhan(); };
        me.ms.HOCKY.onDoi = function () { me.napHocPhan(); };
        $("#btnTKD_Xem").on("click", function () { me.xem(); });
        $("#dropTKD_Kieu").on("change", function () { me.doiKieu(); });
        $("#dropTKD_TT").on("change", function () { me.locLai(); });
        $("#dropTKD_NamHoc").on("change", function () { me.chonNamHoc(); });
        $("#btnTKD_Excel").on("click", function () { me.xuatExcel(); });
        $("#btnTKD_XoaLoc").on("click", function () { me.xoaLoc(); });
        $("#txtTKD_LocNhanh").on("input", function () { me.locLai(); });
        $("#zoneTKD_More").on("click", "button", function () { me.ve(me.soHien + me.BUOC); });
        $("#btnTKD_PQ").on("click", function () { me.moPQ(); });
        $("#btnTKD_PQTim").on("click", function () { me.timNguoiDung(); });
        $("#txtTKD_PQTim").on("keydown", function (e) { if (e.which === 13) me.timNguoiDung(); });
        $("#zoneTKD_PQUser").on("change", "input", function () { if (this.checked) me.pqUser[this.value] = 1; else delete me.pqUser[this.value]; });
        $("input[name=rdTKD_PQLoai]").on("change", function () { $("#zoneTKD_PQCT").toggle($("input[name=rdTKD_PQLoai]:checked").val() === "CTDT"); });
        $("#dropTKD_PQHe").on("change", function () { me.napPQKhoa(); });
        $("#btnTKD_PQGan").on("click", function () { me.ganQuyen(); });
        $("#btnTKD_PQXoa").on("click", function () { me.xoaQuyen(); });
        $("#txtTKD_PQLoc").on("input", function () { me.vePQ(); });
        $("#chkTKD_PQAll").on("change", function () { $("#tblTKD_PQ tbody input[type=checkbox]:visible").prop("checked", this.checked); });
        $(document).on("mousedown.tkd", function (e) {
            if (!$(e.target).closest("#zoneTKD .l-f[data-ms]").length) $("#zoneTKD .ms-pop").removeClass("on");
        });
    },

    /* ---------- gọi API ---------- */
    goi: function (act, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({ action: act[0], func: act[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) { reject(new Error(er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API")); },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },
    boLoc: function (loai, cha, tg) {
        return this.goi(this.ACT.BOLOC, { strLoai: loai, strCha_Id: cha || "", strDSThoiGian_Id: tg || "" });
    },
    dichLoi: function (s) {
        s = String(s || "");
        if (/Hay chon chuong trinh/i.test(s)) return "Hãy chọn chương trình đào tạo hoặc học phần.";
        if (/Hay chon hoc ky/i.test(s)) return "Hãy chọn ít nhất một học kỳ.";
        if (/khong co quyen phan quyen/i.test(s)) return "Bạn không có quyền phân quyền xem màn này.";
        if (/Hay chon nguoi dung/i.test(s)) return "Hãy chọn người được gán quyền.";
        if (/Hay chon chuong trinh dao tao$/i.test(s)) return "Hãy chọn chương trình đào tạo cần gán.";
        if (/Hay chon dong/i.test(s)) return "Hãy chọn dòng quyền cần xóa.";
        return s;
    },

    /* ---------- ô chọn nhiều ---------- */
    taoMS: function (k, ph) {
        var me = this, $f = $('#zoneTKD .l-f[data-ms="' + k + '"]');
        $f.append('<button type="button" class="ms-btn ph" disabled>' + me.e(ph) + '</button>'
            + '<div class="ms-pop"><div class="ms-top"><input type="text" placeholder="Tìm…" />'
            + '<button type="button" data-x="all">Chọn hết</button><button type="button" data-x="none">Bỏ chọn</button></div>'
            + '<div class="ms-list"></div><div class="ms-foot"></div></div>');
        var o = { k: k, $f: $f, ph: ph, items: [], chon: {}, onDoi: null };
        me.ms[k] = o;
        $f.find(".ms-btn").on("click", function () {
            var $p = $f.find(".ms-pop"), mo = !$p.hasClass("on");
            $("#zoneTKD .ms-pop").removeClass("on");
            if (mo) { $p.addClass("on"); $f.find(".ms-top input").val("").trigger("focus"); me.veMS(o); }
        });
        $f.find(".ms-top input").on("input", function () { me.veMS(o); });
        $f.find(".ms-top button").on("click", function () {
            var all = $(this).attr("data-x") === "all", q = me.boDau($f.find(".ms-top input").val());
            o.items.forEach(function (it) { if (!q || it.tim.indexOf(q) >= 0) { if (all) o.chon[it.id] = 1; else delete o.chon[it.id]; } });
            me.veMS(o); me.doiMS(o);
        });
        $f.find(".ms-list").on("change", "input", function () {
            if (this.checked) o.chon[this.value] = 1; else delete o.chon[this.value];
            me.capNutMS(o); me.doiMS(o);
        });
    },
    datMS: function (k, items, ph) {
        var me = this, o = me.ms[k], cu = o.chon;
        o.items = (items || []).map(function (it) { it.tim = me.boDau(it.nhan + " " + (it.phu || "")); return it; });
        o.chon = {};
        o.items.forEach(function (it) { if (cu[it.id]) o.chon[it.id] = 1; });
        if (ph) o.ph = ph;
        o.$f.find(".ms-btn").prop("disabled", o.items.length === 0);
        me.capNutMS(o);
        if (o.$f.find(".ms-pop").hasClass("on")) me.veMS(o);
    },
    veMS: function (o) {
        var me = this, q = me.boDau(o.$f.find(".ms-top input").val()), h = "", n = 0;
        o.items.forEach(function (it) {
            if (q && it.tim.indexOf(q) < 0) return;
            n++;
            if (n > 1000) return;
            h += '<label class="ms-it"><input type="checkbox" value="' + me.e(it.id) + '"' + (o.chon[it.id] ? " checked" : "") + ' /><span>'
                + me.e(it.nhan) + (it.phu ? ' <span class="m">' + me.e(it.phu) + '</span>' : '') + '</span></label>';
        });
        o.$f.find(".ms-list").html(h || '<div class="ms-empty">Không có mục phù hợp</div>');
        o.$f.find(".ms-foot").text(me.dsChon(o).length + " / " + o.items.length + " đã chọn" + (n > 1000 ? " — gõ để tìm, đang hiện 1.000 mục đầu" : ""));
    },
    capNutMS: function (o) {
        var me = this, ids = me.dsChon(o), $b = o.$f.find(".ms-btn"), t;
        if (!ids.length) t = o.items.length ? "-- Chưa chọn (" + o.items.length + ") --" : o.ph;
        else if (ids.length === 1) { var it = o.items.filter(function (x) { return x.id === ids[0]; })[0]; t = it ? it.nhan : "1 mục"; }
        else t = "Đã chọn " + ids.length + " / " + o.items.length;
        $b.text(t).toggleClass("ph", !ids.length).attr("title", t);
        o.$f.find(".ms-foot").text(ids.length + " / " + o.items.length + " đã chọn");
    },
    doiMS: function (o) {
        var me = this;
        clearTimeout(o.tmr);
        o.tmr = setTimeout(function () { if (o.onDoi) o.onDoi(); }, 350);
    },
    dsChon: function (o) { return o.items.filter(function (it) { return o.chon[it.id]; }).map(function (it) { return it.id; }); },
    chon: function (k) { return this.dsChon(this.ms[k]).join(","); },

    /* ---------- phạm vi xem: TATCA | CTDT | GIAOVIEN ---------- */
    napQuyen: function () {
        var me = this;
        me.boLoc("QUYEN").then(function (ds) {
            var r = (ds || [])[0] || {};
            me.cheDo = r.CHEDO || "GIAOVIEN";
            me.quanTri = String(r.QUANTRI) === "1";
            me.apCheDo(r);
        }).catch(function () { me.cheDo = "GIAOVIEN"; me.apCheDo({}); });
    },
    apCheDo: function (r) {
        var me = this, $b = $("#lblTKD_PhamVi").show();
        if (me.cheDo === "TATCA") $b.attr("class", "l-badge b-all").html('<i class="fa fa-globe"></i> Phạm vi xem: tất cả chương trình đào tạo');
        else if (me.cheDo === "CTDT") $b.attr("class", "l-badge b-ct").html('<i class="fa fa-sitemap"></i> Phạm vi xem: ' + me.soDep(r.SOCTDT) + ' chương trình đào tạo được phân quyền');
        else $b.attr("class", "l-badge b-gv").html('<i class="fa fa-user"></i> Phạm vi xem: các lớp học phần bạn dạy');
        $("#btnTKD_PQ").toggle(me.quanTri);
        if (me.cheDo === "GIAOVIEN") {
            $("#zoneTKD .tkd-ct").hide();
            $("#lblTKD_Hint").text("Chọn ít nhất một học kỳ. Bảng điểm chỉ gồm các lớp học phần bạn được phân giảng dạy.");
            me.datMS("HOCPHAN", [], "-- Chọn học kỳ trước --");
        } else {
            me.napHe();
        }
    },
    moPQ: function () {
        var me = this, $z = $("#zoneTKD_PQ");
        if ($z.is(":visible")) { $z.hide(); return; }
        $z.show();
        if (!me.pqInit) {
            me.pqInit = true;
            me.taoMS("PQKHOA", "-- Chọn hệ trước --");
            me.taoMS("PQCTDT", "-- Chọn khóa trước --");
            me.ms.PQKHOA.onDoi = function () { me.napPQCTDT(); };
            me.boLoc("HE").then(function (ds) {
                var h = '<option value="">-- Chọn hệ --</option>';
                (ds || []).forEach(function (r) { h += '<option value="' + me.e(r.ID) + '">' + me.e(r.TEN) + '</option>'; });
                $("#dropTKD_PQHe").html(h);
            });
        }
        me.napPQ();
    },
    napPQKhoa: function () {
        var me = this, he = $("#dropTKD_PQHe").val() || "";
        me.ms.PQKHOA.chon = {}; me.ms.PQCTDT.chon = {};
        me.datMS("PQCTDT", [], "-- Chọn khóa trước --");
        if (!he) { me.datMS("PQKHOA", [], "-- Chọn hệ trước --"); return; }
        me.datMS("PQKHOA", [], "Đang tải…");
        me.boLoc("KHOA", he).then(function (ds) {
            me.datMS("PQKHOA", (ds || []).map(function (r) { return { id: r.ID, nhan: r.TEN, phu: r.MA }; }), "-- Hệ chưa có khóa --");
        }).catch(function () { me.datMS("PQKHOA", [], "-- Không tải được --"); });
    },
    napPQCTDT: function () {
        var me = this, kh = me.chon("PQKHOA");
        if (!kh) { me.datMS("PQCTDT", [], "-- Chọn khóa trước --"); return; }
        me.boLoc("CTDT", kh).then(function (ds) {
            me.datMS("PQCTDT", (ds || []).map(function (r) { return { id: r.ID, nhan: r.TEN, phu: r.MA }; }), "-- Khóa chưa có CTĐT --");
        }).catch(function () { me.datMS("PQCTDT", [], "-- Không tải được --"); });
    },
    timNguoiDung: function () {
        var me = this, tk = $.trim($("#txtTKD_PQTim").val());
        if (tk.length < 2) { edu.system.alert("Nhập ít nhất 2 ký tự để tìm.", "w"); return; }
        $("#zoneTKD_PQUser").html('<div class="ms-empty"><i class="fa fa-spinner fa-spin"></i> Đang tìm…</div>');
        me.boLoc("NGUOIDUNG", tk).then(function (ds) {
            var h = "";
            (ds || []).forEach(function (r) {
                h += '<label class="ms-it"><input type="checkbox" value="' + me.e(r.ID) + '"' + (me.pqUser[r.ID] ? " checked" : "") + ' /><span><b>' + me.e(r.MA) + '</b> <span class="m">' + me.e(r.TEN) + '</span></span></label>';
            });
            $("#zoneTKD_PQUser").html(h || '<div class="ms-empty">Không tìm thấy tài khoản phù hợp</div>');
        }).catch(function (e) { $("#zoneTKD_PQUser").html('<div class="ms-empty" style="color:#b91c1c;">' + me.e(me.dichLoi(e.message)) + '</div>'); });
    },
    napPQ: function () {
        var me = this;
        $("#tblTKD_PQ tbody").html('<tr><td colspan="6" class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        me.boLoc("PHANQUYEN").then(function (ds) { me.dsPQ = ds || []; me.vePQ(); })
            .catch(function (e) { $("#tblTKD_PQ tbody").html('<tr><td colspan="6" class="l-empty" style="color:#b91c1c;">' + me.e(me.dichLoi(e.message)) + '</td></tr>'); });
    },
    vePQ: function () {
        var me = this, q = me.boDau($("#txtTKD_PQLoc").val()), h = "", n = 0;
        me.dsPQ.forEach(function (r) {
            if (q && me.boDau([r.TAIKHOAN, r.HOTEN, r.MACTDT, r.TENCTDT].join(" ")).indexOf(q) < 0) return;
            n++;
            h += '<tr><td class="c"><input type="checkbox" value="' + me.e(r.ID) + '" /></td><td style="white-space:nowrap;">' + me.e(r.TAIKHOAN) + '</td><td>' + me.e(r.HOTEN) + '</td>'
                + '<td>' + (r.LOAI === "TATCA" ? '<span class="pq-tag t-all">Xem tất cả</span>' : '<span class="pq-tag t-ct">Theo CTĐT</span>') + '</td>'
                + '<td>' + (r.LOAI === "TATCA" ? '<span class="l-m">—</span>' : me.e(r.TENCTDT) + ' <span class="l-m">' + me.e(r.MACTDT) + '</span>') + '</td>'
                + '<td class="l-m" style="white-space:nowrap;">' + me.e(r.NGUOITAO) + '</td></tr>';
        });
        $("#chkTKD_PQAll").prop("checked", false);
        $("#lblTKD_PQDem").text("(" + me.soDep(n) + (n !== me.dsPQ.length ? " / " + me.soDep(me.dsPQ.length) : "") + " dòng)");
        $("#tblTKD_PQ tbody").html(h || '<tr><td colspan="6" class="l-empty">Chưa phân quyền cho ai. Giáo viên mặc định chỉ xem lớp mình dạy.</td></tr>');
    },
    ganQuyen: function () {
        var me = this, nd = Object.keys(me.pqUser), loai = $("input[name=rdTKD_PQLoai]:checked").val(), ct = me.chon("PQCTDT");
        if (!nd.length) { edu.system.alert("Hãy tìm và tích chọn người được gán quyền.", "w"); return; }
        if (loai === "CTDT" && !ct) { edu.system.alert("Hãy chọn chương trình đào tạo cần gán.", "w"); return; }
        if (ct.length > 3900) { edu.system.alert("Chọn quá nhiều CTĐT một lần, hãy chia nhỏ.", "w"); return; }
        var $b = $("#btnTKD_PQGan").prop("disabled", true);
        me.goi(me.ACT.GANQUYEN, { strDSNguoiDung_Id: nd.join(","), strLoai: loai, strDSCTDT_Id: loai === "CTDT" ? ct : "" }).then(function () {
            edu.system.alert("Đã gán quyền cho " + nd.length + " tài khoản.", "s");
            me.pqUser = {}; $("#zoneTKD_PQUser input").prop("checked", false);
            me.napPQ();
        }).catch(function (e) { edu.system.alert("Không gán được: " + me.dichLoi(e.message), "w"); })
            .then(function () { $b.prop("disabled", false); });
    },
    xoaQuyen: function () {
        var me = this, ids = $("#tblTKD_PQ tbody input[type=checkbox]:checked").map(function () { return this.value; }).get();
        if (!ids.length) { edu.system.alert("Hãy tích chọn dòng quyền cần xóa.", "w"); return; }
        if (ids.join(",").length > 3900) { edu.system.alert("Chọn quá nhiều dòng một lần, hãy chia nhỏ.", "w"); return; }
        edu.system.confirm("Xóa " + ids.length + " dòng quyền đã chọn?");
        $("#btnYes").off("click").on("click", function () {
            me.goi(me.ACT.XOAQUYEN, { strDSId: ids.join(",") }).then(function () {
                edu.system.alert("Đã xóa " + ids.length + " dòng quyền.", "s");
                me.napPQ();
            }).catch(function (e) { edu.system.alert("Không xóa được: " + me.dichLoi(e.message), "w"); });
        });
    },

    /* ---------- nạp bộ lọc (Hệ → Khóa → CTĐT; CTĐT + Học kỳ → Học phần) ---------- */
    napHe: function () {
        var me = this;
        me.boLoc("HE").then(function (ds) {
            var h = '<option value="">-- Chọn hệ --</option>';
            (ds || []).forEach(function (r) { h += '<option value="' + me.e(r.ID) + '">' + me.e(r.TEN) + '</option>'; });
            $("#dropTKD_He").html(h);
        }).catch(function (e) { edu.system.alert("Không tải được hệ đào tạo: " + me.dichLoi(e.message), "w"); });
    },
    napKhoa: function () {
        var me = this, he = $("#dropTKD_He").val() || "";
        me.ms.KHOA.chon = {}; me.ms.CTDT.chon = {};
        me.datMS("CTDT", [], "-- Chọn khóa trước --");
        if (!he) { me.datMS("KHOA", [], "-- Chọn hệ trước --"); me.napHocPhan(); return; }
        me.datMS("KHOA", [], "Đang tải…");
        me.boLoc("KHOA", he).then(function (ds) {
            me.datMS("KHOA", (ds || []).map(function (r) { return { id: r.ID, nhan: r.TEN, phu: r.MA }; }), "-- Hệ chưa có khóa --");
        }).catch(function (e) { me.datMS("KHOA", [], "-- Không tải được --"); });
        me.napHocPhan();
    },
    napCTDT: function () {
        var me = this, kh = me.chon("KHOA");
        if (!kh) { me.datMS("CTDT", [], "-- Chọn khóa trước --"); me.napHocPhan(); return; }
        me.boLoc("CTDT", kh).then(function (ds) {
            me.datMS("CTDT", (ds || []).map(function (r) { return { id: r.ID, nhan: r.TEN, phu: r.MA }; }), "-- Khóa chưa có CTĐT --");
            me.napHocPhan();
        }).catch(function () { me.datMS("CTDT", [], "-- Không tải được --"); });
    },
    napHocKy: function () {
        var me = this;
        me.boLoc("HOCKY").then(function (ds) {
            me.datMS("HOCKY", (ds || []).map(function (r) { return { id: r.ID, nhan: r.MA, phu: r.TEN }; }), "-- Không có học kỳ --");
        }).catch(function (e) { edu.system.alert("Không tải được học kỳ: " + me.dichLoi(e.message), "w"); });
    },
    napHocPhan: function () {
        var me = this, tg = me.chon("HOCKY"), ct = me.chon("CTDT"), seq = (me.hpSeq = (me.hpSeq || 0) + 1), p;
        if (!tg) { me.datMS("HOCPHAN", [], "-- Chọn học kỳ trước --"); return; }
        me.datMS("HOCPHAN", [], "Đang tải học phần…");
        /* Nhập điểm muộn: đã chọn khoa / ngành thì chỉ liệt kê học phần SV của khoa / ngành đó học trong các học kỳ đã chọn;
           không chọn khoa / ngành thì liệt kê mọi học phần để chọn riêng */
        var kh = me.kieu === "MUON" && me.cheDo !== "GIAOVIEN" ? me.chon("DVKHOA") : "",
            ng = me.kieu === "MUON" && me.cheDo !== "GIAOVIEN" ? me.dsChon(me.ms.NGANH).join("|") : "";
        if (kh || ng) p = (kh + "#" + ng + "#" + tg).length > 3990 ? me.boLoc("HOCPHAN", "", tg) : me.goiMuonLoc("HOCPHAN", kh + "#" + ng + "#" + tg);
        else p = me.boLoc("HOCPHAN", me.kieu === "MUON" ? "" : ct, tg);
        p.then(function (ds) {
            if (seq !== me.hpSeq) return;
            me.datMS("HOCPHAN", (ds || []).map(function (r) {
                return { id: r.ID, nhan: (r.MA || "") + " - " + (r.TEN || ""), phu: (r.SOTC ? r.SOTC + " TC, " : "") + me.soDep(r.SOSV) + " lượt SV" };
            }), "-- Không có học phần --");
        }).catch(function () { if (seq === me.hpSeq) me.datMS("HOCPHAN", [], "-- Không tải được --"); });
    },
    xoaLoc: function () {
        var me = this;
        $("#dropTKD_He").val(""); $("#dropTKD_LanThi").val("");
        $("#dropTKD_NamHoc").val("");
        ["KHOA", "CTDT", "HOCKY", "HOCPHAN", "DVKHOA", "NGANH"].forEach(function (k) { if (me.ms[k]) { me.ms[k].chon = {}; me.capNutMS(me.ms[k]); } });
        if (me.cheDo === "GIAOVIEN") me.napHocPhan(); else me.napKhoa();
    },

    /* ---------- chế độ: bảng điểm | nhập điểm muộn ---------- */
    doiKieu: function () {
        var me = this;
        me.kieu = $("#dropTKD_Kieu").val() === "MUON" ? "MUON" : "DIEM";
        var muon = me.kieu === "MUON";
        $("#zoneTKD .tkd-lan").toggle(!muon);
        $("#zoneTKD .tkd-ld").toggle(muon);
        $("#zoneTKD .tkd-ct").toggle(!muon && me.cheDo !== "GIAOVIEN");
        $("#zoneTKD .tkd-mu").toggle(muon && me.cheDo !== "GIAOVIEN");
        $("#zoneTKD .tkd-nh").toggle(muon);
        if (muon) { me.napNamHoc(); if (!me.daNapDV && me.cheDo !== "GIAOVIEN") me.napDVKhoa(); }
        $("#dropTKD_TT").toggle(muon);
        $("#btnTKD_Xem").html('<i class="fa fa-search"></i> ' + (muon ? "Xem nhập điểm muộn" : "Xem bảng điểm"));
        $("#lblTKD_Hint").text(muon
            ? "Chọn khoa và/hoặc ngành, năm học (hoặc từng học kỳ). CC, KT: hạn nhập = ngày thi đầu tiên của lớp; Thi: hạn = hạn hoàn thiện điểm của danh sách thi / túi bài. Ngày hoàn thành = ngày bấm xác nhận, chưa xác nhận thì lấy lúc nhập đủ điểm. Đã chọn khoa / ngành thì ô Học phần chỉ liệt kê học phần của khoa / ngành đó; không chọn học phần = tất cả."
            : (me.cheDo === "GIAOVIEN" ? "Chọn ít nhất một học kỳ. Bảng điểm chỉ gồm các lớp học phần bạn được phân giảng dạy."
                : "Chọn ít nhất một học kỳ và chương trình đào tạo hoặc học phần. Không chọn học phần = mọi học phần của CTĐT trong các học kỳ đã chọn."));
        me.ds = []; me.dsLoc = [];
        if ((me.kieuTruoc || "DIEM") !== me.kieu) me.napHocPhan();
        me.kieuTruoc = me.kieu;
        $("#zoneTKD_KetQua").hide();
        $("#btnTKD_Excel").prop("disabled", true);
    },
    goiMuonLoc: function (loai, cha) {
        return this.goi(this.ACT.MUONLOC, { strLoai: loai, strDSCha: cha || "" });
    },
    napDVKhoa: function () {
        var me = this;
        me.daNapDV = true;
        me.datMS("DVKHOA", [], "Đang tải…");
        me.goiMuonLoc("KHOA").then(function (ds) {
            me.datMS("DVKHOA", (ds || []).map(function (r) { return { id: r.ID, nhan: r.TEN, phu: r.MA }; }), "-- Không có khoa --");
            me.napNganh();
        }).catch(function () { me.daNapDV = false; me.datMS("DVKHOA", [], "-- Không tải được --"); });
    },
    napNganh: function () {
        var me = this, seq = (me.ngSeq = (me.ngSeq || 0) + 1);
        me.datMS("NGANH", [], "Đang tải…");
        me.goiMuonLoc("NGANH", me.chon("DVKHOA")).then(function (ds) {
            if (seq !== me.ngSeq) return;
            var truoc = me.chon("NGANH");
            me.datMS("NGANH", (ds || []).map(function (r) { return { id: r.ID, nhan: r.TEN, phu: (r.MA || "") + (r.SOCTDT ? " · " + r.SOCTDT + " CTĐT" : "") }; }), "-- Không có ngành --");
            if (me.chon("NGANH") !== truoc) me.napHocPhan();
        }).catch(function () { if (seq === me.ngSeq) me.datMS("NGANH", [], "-- Không tải được --"); });
    },
    namCuaHK: function (it) {
        var m = /(\d{4})\s*[_\-\/]\s*(\d{4})/.exec((it.nhan || "") + " " + (it.phu || ""));
        return m ? m[1] + "-" + m[2] : "";
    },
    napNamHoc: function () {
        var me = this, nam = {}, $d = $("#dropTKD_NamHoc"), cu = $d.val();
        (me.ms.HOCKY.items || []).forEach(function (it) { var n = me.namCuaHK(it); if (n) nam[n] = 1; });
        var h = '<option value="">-- Chọn năm học (tự tích các học kỳ) --</option>';
        Object.keys(nam).sort().reverse().forEach(function (n) { h += '<option value="' + n + '">' + n + '</option>'; });
        $d.html(h).val(cu || "");
    },
    chonNamHoc: function () {
        var me = this, n = $("#dropTKD_NamHoc").val(), o = me.ms.HOCKY;
        if (!n) return;
        o.chon = {};
        o.items.forEach(function (it) { if (me.namCuaHK(it) === n) o.chon[it.id] = 1; });
        me.veMS(o); me.capNutMS(o);
        if (o.onDoi) o.onDoi();
    },
    xemMuon: function (p) {
        var me = this;
        var $b = $("#btnTKD_Xem").prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang tải…');
        $("#btnTKD_Excel").prop("disabled", true);
        $("#zoneTKD_KetQua").show();
        me.veDau();
        $("#tblTKD tbody").html('<tr><td colspan="30" class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang tổng hợp tình hình nhập điểm, có thể mất vài chục giây…</td></tr>');
        $("#zoneTKD_Kpi, #zoneTKD_More, #lblTKD_Dem").html("");
        me.goi(me.ACT.MUON, { strDSKhoa_Id: p.strDSKhoa_Id, strDSNganh: p.strDSNganh, strDSToChucCT_Id: "", strDSThoiGian_Id: p.strDSThoiGian_Id, strDSHocPhan_Id: p.strDSHocPhan_Id, strLoaiDiem: $("#dropTKD_LoaiDiem").val() || "" }).then(function (ds) {
            me.ds = ds || [];
            me.veKpi();
            me.locLai();
            $("#btnTKD_Excel").prop("disabled", me.ds.length === 0);
        }).catch(function (e) {
            me.ds = []; me.dsLoc = [];
            $("#tblTKD tbody").html('<tr><td colspan="30" class="l-empty" style="color:#b91c1c;"><i class="fa fa-exclamation-triangle"></i> ' + me.e(me.dichLoi(e.message)) + '</td></tr>');
        }).then(function () {
            $b.prop("disabled", false).html('<i class="fa fa-search"></i> Xem nhập điểm muộn');
        });
    },

    /* ---------- xem bảng điểm ---------- */
    xem: function () {
        var me = this, p = {
            strDSToChucCT_Id: me.chon("CTDT"),
            strDSThoiGian_Id: me.chon("HOCKY"),
            strDSHocPhan_Id: me.chon("HOCPHAN"),
            strLanThi: $("#dropTKD_LanThi").val() || ""
        };
        if (!p.strDSThoiGian_Id) { edu.system.alert("Hãy chọn ít nhất một học kỳ.", "w"); return; }
        if (me.kieu === "MUON") {
            p.strDSKhoa_Id = me.cheDo === "GIAOVIEN" ? "" : me.chon("DVKHOA");
            p.strDSNganh = me.cheDo === "GIAOVIEN" ? "" : me.dsChon(me.ms.NGANH).join("|");
            if (me.cheDo !== "GIAOVIEN" && !p.strDSKhoa_Id && !p.strDSNganh && !p.strDSHocPhan_Id) { edu.system.alert("Hãy chọn khoa, ngành hoặc học phần.", "w"); return; }
            if (p.strDSKhoa_Id.length > 3900 || p.strDSNganh.length > 3900 || p.strDSHocPhan_Id.length > 3900) { edu.system.alert("Chọn quá nhiều mục. Hãy chọn ít hơn.", "w"); return; }
            me.xemMuon(p); return;
        }
        if (me.cheDo !== "GIAOVIEN" && !p.strDSToChucCT_Id && !p.strDSHocPhan_Id) { edu.system.alert("Hãy chọn chương trình đào tạo hoặc học phần.", "w"); return; }
        if (p.strDSToChucCT_Id.length > 3900 || p.strDSHocPhan_Id.length > 3900 || p.strDSThoiGian_Id.length > 3900) {
            edu.system.alert("Chọn quá nhiều mục (tối đa khoảng 120 mục mỗi ô). Hãy chọn ít hơn.", "w"); return;
        }
        var $b = $("#btnTKD_Xem").prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang tải…');
        $("#btnTKD_Excel").prop("disabled", true);
        $("#zoneTKD_KetQua").show();
        me.lan = p.strLanThi;
        me.veDau();
        $("#tblTKD tbody").html('<tr><td colspan="30" class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang tổng hợp bảng điểm, có thể mất vài chục giây…</td></tr>');
        $("#zoneTKD_Kpi, #zoneTKD_More, #lblTKD_Dem").html("");
        me.goi(me.ACT.BANGDIEM, p).then(function (ds) {
            me.ds = ds || [];
            me.coKhac = me.ds.some(function (r) { return r.DIEMKHAC; });
            me.veDau();
            me.veKpi();
            me.locLai();
            $("#btnTKD_Excel").prop("disabled", me.ds.length === 0);
        }).catch(function (e) {
            me.ds = []; me.dsLoc = [];
            $("#tblTKD tbody").html('<tr><td colspan="30" class="l-empty" style="color:#b91c1c;"><i class="fa fa-exclamation-triangle"></i> ' + me.e(me.dichLoi(e.message)) + '</td></tr>');
        }).then(function () {
            $b.prop("disabled", false).html('<i class="fa fa-search"></i> Xem bảng điểm');
        });
    },

    /* cột theo lần thi: "" = cả 2 lần, "1" = lần 1, "2" = lần 2 */
    cot: function () {
        var me = this;
        if (me.kieu === "MUON") return [
            { t: "Khoa", f: "KHOA" }, { t: "Ngành", f: "NGANH" }, { t: "Học kỳ", f: "HOCKY" }, { t: "Loại điểm", f: "TENLOAIDIEM" },
            { t: "Mã HP", f: "MAHOCPHAN", chu: 1 }, { t: "Tên học phần", f: "TENHOCPHAN" }, { t: "Bộ môn", f: "BOMON" },
            { t: "Lớp HP / danh sách thi", f: "TENDANHSACH", lhp: 1 }, { t: "Số SV", f: "SOSV", c: 1 }, { t: "Giáo viên", f: "GIAOVIEN", gv: 1 },
            { t: "Ngày thi", f: "NGAYTHI", chu: 1 }, { t: "Hạn nhập điểm", f: "HANNHAPDIEM", chu: 1 },
            { t: "Ngày nhập đủ điểm", f: "NGAYNHAPDU", chu: 1 }, { t: "Ngày xác nhận", f: "NGAYXACNHAN", chu: 1, xnt: 1 },
            { t: "Số ngày muộn", f: "SONGAYMUON", d: 1, muon: 1 }, { t: "Trạng thái", f: "TRANGTHAI", tt: 1 }
        ];
        var c = [
            { t: "Mã SV", f: "MASINHVIEN", chu: 1 }, { t: "Họ đệm", f: "HODEM" }, { t: "Tên", f: "TEN" }, { t: "Lớp", f: "LOPQUANLY" },
            { t: "Mã HP", f: "MAHOCPHAN", chu: 1 }, { t: "Tên học phần", f: "TENHOCPHAN" }, { t: "TC", f: "SOTC", c: 1 },
            { t: "Học kỳ", f: "HOCKY" }, { t: "Lần học", f: "LANHOC", c: 1 }, { t: "Lớp học phần", f: "LOPHOCPHAN" }, { t: "Giáo viên dạy", f: "GIAOVIEN", gv: 1 },
            { t: "CC", f: "CC", d: 1 }, { t: "KT", f: "KT", d: 1 }
        ];
        if (me.coKhac) c.push({ t: "Điểm khác", f: "DIEMKHAC" });
        c.push({ t: "Thi L1", f: "THI1", d: 1 });
        if (me.lan !== "2") c.push({ t: "TK L1", f: "TK1", d: 1 }, { t: "Hệ 4 L1", f: "TK1_HE4", d: 1 }, { t: "Chữ L1", f: "TK1_CHU", d: 1, chu: 1 });
        if (me.lan !== "1") c.push({ t: "Thi L2", f: "THI2", d: 1, g2: 1 }, { t: "TK L2", f: "TK2", d: 1, g2: 1 }, { t: "Hệ 4 L2", f: "TK2_HE4", d: 1, g2: 1 }, { t: "Chữ L2", f: "TK2_CHU", d: 1, g2: 1, chu: 1 });
        c.push({ t: "Đánh giá", f: "DANHGIA" });
        return c;
    },
    veDau: function () {
        var me = this;
        $("#tblTKD thead").html('<tr><th class="r">#</th>' + me.cot().map(function (c) {
            return '<th class="' + (c.d ? "r" : c.c ? "c" : "") + (c.g2 ? " g2" : "") + '">' + me.e(c.t) + '</th>';
        }).join("") + '</tr>');
    },
    veKpi: function () {
        var me = this;
        if (me.kieu === "MUON") {
            var dm = { MUON: 0, MUON_CHUANHAP: 0, DUNGHAN: 0, KHAC: 0 }, gv = {}, ngay = 0, nm = 0, theo = { CC: 0, KT: 0, THI: 0 };
            me.ds.forEach(function (r) {
                if (dm[r.TRANGTHAI] !== undefined) dm[r.TRANGTHAI]++; else dm.KHAC++;
                if ((r.TRANGTHAI === "MUON" || r.TRANGTHAI === "MUON_CHUANHAP") && theo[r.LOAIDIEM] !== undefined) theo[r.LOAIDIEM]++;
                if (r.TRANGTHAI === "MUON" || r.TRANGTHAI === "MUON_CHUANHAP") {
                    nm++; ngay += me.so(r.SONGAYMUON);
                    String(r.GIAOVIEN || "").split(", ").forEach(function (g) { if (g && g.charAt(0) !== "(") gv[g] = 1; });
                }
            });
            var k1 = function (n, t, cls) { return '<div class="l-kpi ' + (cls || "") + '"><div class="k-n">' + me.soDep(n) + '</div><div class="k-t">' + t + '</div></div>'; };
            $("#zoneTKD_Kpi").html(k1(me.ds.length, "Lượt cần nhập (CC/KT/Thi)") + k1(theo.CC, "CC muộn", "k-red") + k1(theo.KT, "KT muộn", "k-red") + k1(theo.THI, "Thi muộn", "k-red") + k1(dm.MUON, "Nhập muộn (đã xong)", "k-red")
                + k1(dm.MUON_CHUANHAP, "Quá hạn, chưa xong", "k-amb") + k1(dm.DUNGHAN, "Đúng hạn") + k1(dm.KHAC, "Chưa đến hạn / chưa có hạn")
                + k1(Object.keys(gv).length, "Giáo viên có muộn", "k-red") + '<div class="l-kpi"><div class="k-n">' + (nm ? (Math.round(ngay / nm * 10) / 10).toLocaleString("vi-VN") : "0") + '</div><div class="k-t">Số ngày muộn trung bình</div></div>');
            return;
        }
        var d = me.ds, sv = {}, hp = {}, lop = {}, f = 0, l2 = 0;
        d.forEach(function (r) {
            sv[r.MASINHVIEN] = 1; hp[r.MAHOCPHAN] = 1; lop[r.LOPHOCPHAN] = 1;
            if (r.THI2 !== null && r.THI2 !== undefined && r.THI2 !== "" || r.TK2 !== null && r.TK2 !== undefined && r.TK2 !== "") l2++;
            var chu = (r.TK2_CHU || r.TK1_CHU || "");
            if (/^F/i.test(chu)) f++;
        });
        var k = function (n, t, cls) { return '<div class="l-kpi ' + (cls || "") + '"><div class="k-n">' + me.soDep(n) + '</div><div class="k-t">' + t + '</div></div>'; };
        $("#zoneTKD_Kpi").html(k(d.length, "Lượt điểm (SV × học phần)") + k(Object.keys(sv).length, "Sinh viên") + k(Object.keys(hp).length, "Học phần")
            + k(Object.keys(lop).length, "Lớp học phần") + k(l2, "Có thi lần 2", "k-amb") + k(f, "Điểm F (lần cuối)", "k-red"));
        if (d.length >= 50000) edu.system.alert("Kết quả có hơn 50.000 dòng, chỉ lấy 50.000 dòng đầu. Hãy thu hẹp điều kiện.", "w");
    },
    locLai: function () {
        var me = this, q = me.boDau($("#txtTKD_LocNhanh").val());
        if (me.kieu === "MUON") {
            var tt = ($("#dropTKD_TT").val() || "").split(",").filter(Boolean);
            me.dsLoc = me.ds.filter(function (r) {
                if (tt.length && tt.indexOf(r.TRANGTHAI) < 0) return false;
                return !q || me.boDau([r.MAHOCPHAN, r.TENHOCPHAN, r.BOMON, r.TENDANHSACH, r.CHUONGTRINH, r.GIAOVIEN, r.HOCKY].join(" ")).indexOf(q) >= 0;
            });
            $("#lblTKD_Dem").text("Hiển thị " + me.soDep(me.dsLoc.length) + (me.dsLoc.length !== me.ds.length ? " / " + me.soDep(me.ds.length) : "") + " dòng");
            me.ve(me.BUOC);
            return;
        }
        me.dsLoc = !q ? me.ds : me.ds.filter(function (r) {
            return me.boDau([r.MASINHVIEN, r.HODEM, r.TEN, r.LOPQUANLY, r.MAHOCPHAN, r.TENHOCPHAN, r.LOPHOCPHAN, r.GIAOVIEN].join(" ")).indexOf(q) >= 0;
        });
        $("#lblTKD_Dem").text("Hiển thị " + me.soDep(me.dsLoc.length) + (me.dsLoc.length !== me.ds.length ? " / " + me.soDep(me.ds.length) : "") + " dòng");
        me.ve(me.BUOC);
    },
    ve: function (n) {
        var me = this, cot = me.cot(), d = me.dsLoc, h = "";
        if (!d.length) {
            $("#tblTKD tbody").html('<tr><td colspan="' + (cot.length + 1) + '" class="l-empty">Không có dữ liệu điểm phù hợp.</td></tr>');
            $("#zoneTKD_More").html(""); return;
        }
        n = Math.min(n, d.length);
        for (var i = 0; i < n; i++) {
            var r = d[i];
            h += '<tr><td class="r l-m">' + (i + 1) + '</td>' + cot.map(function (c) {
                var v = r[c.f];
                if (c.tt) return '<td><span class="tt tt-' + me.e(v) + '">' + me.e(me.TT[v] || v) + '</span></td>';
                if (c.muon) return '<td class="r"><span class="l-n' + (me.so(v) > 0 ? " f" : "") + '">' + me.e(v === null || v === undefined ? "" : v) + '</span></td>';
                if (c.xnt) return '<td style="white-space:nowrap;">' + me.e(v) + (v && String(r.XACNHANTUDONG) === "1" ? '<div class="l-m">xác nhận tự động</div>' : '') + '</td>';
                if (c.xn) return '<td style="white-space:nowrap;">' + me.e(v) + (v && String(r.XACNHANTUDONG) === "2" ? '<div class="l-m">nhập đủ điểm, chưa bấm xác nhận</div>' : v && String(r.XACNHANTUDONG) === "1" ? '<div class="l-m">xác nhận tự động</div>' : '') + '</td>';
                if (c.lhp) return '<td class="lhp">' + me.e(v) + '</td>';
                if (c.d) {
                    var lo = (c.chu && /^F/i.test(v || "")) || (!c.chu && c.f.indexOf("TK") === 0 && c.f.indexOf("HE4") < 0 && v !== null && v !== "" && v !== undefined && parseFloat(v) < 4);
                    return '<td class="r"><span class="l-n' + (lo ? " f" : "") + '">' + me.e(me.diem(v)) + '</span></td>';
                }
                if (c.gv) {
                    var g = String(v === null || v === undefined ? "" : v).split(", ");
                    if (g.length <= 3) return '<td class="l-gv">' + me.e(v) + '</td>';
                    return '<td class="l-gv" title="' + me.e(v) + '">' + me.e(g.slice(0, 3).join(", ")) + ' <span class="l-m" style="display:inline;">(+' + (g.length - 3) + ' người)</span></td>';
                }
                if (c.f === "LOPHOCPHAN") return '<td class="lhp">' + me.e(v) + '</td>';
                if (c.f === "TENHOCPHAN" || c.f === "HOCKY") return '<td>' + me.e(v) + '</td>';
                return '<td' + (c.c ? ' class="c"' : '') + ' style="white-space:nowrap;">' + me.e(v) + '</td>';
            }).join("") + '</tr>';
        }
        $("#tblTKD tbody").html(h);
        me.soHien = n;
        $("#zoneTKD_More").html(n < d.length ? '<button type="button" class="l-btn l-btn-sec">Xem thêm ' + me.soDep(Math.min(me.BUOC, d.length - n)) + ' dòng (còn ' + me.soDep(d.length - n) + ')</button>' : "");
    },

    xuatExcel: function () {
        var me = this, d = me.dsLoc, cot = me.cot();
        if (!d.length) return;
        var rows = d.map(function (r, i) { return [i + 1].concat(cot.map(function (c) {
            if (c.tt) return me.TT[r[c.f]] || r[c.f];
            if (c.xn) return (r[c.f] || "") + (r[c.f] && String(r.XACNHANTUDONG) === "2" ? " (nhập đủ điểm, chưa xác nhận)" : "");
            return c.d && !c.chu ? me.diem(r[c.f]) : r[c.f];
        })); });
        var cotChu = [];
        cot.forEach(function (c, j) { if (c.chu) cotChu.push(j + 1); });
        var hk = me.dsChon(me.ms.HOCKY).length === 1 ? me.ms.HOCKY.items.filter(function (x) { return me.ms.HOCKY.chon[x.id]; })[0].nhan : "";
        me.taiExcel((me.kieu === "MUON" ? "NhapDiemMuon" : "ThongKeDiem") + (hk ? "_" + hk : "") + (me.kieu !== "MUON" && me.lan ? "_Lan" + me.lan : ""), ["STT"].concat(cot.map(function (c) { return c.t; })), rows, cotChu);
    },

    /* ---------- tiện ích ---------- */
    diem: function (v) {
        if (v === null || v === undefined || v === "") return "";
        var n = Number(v);
        if (typeof v === "number" || (/^-?\d+(\.\d+)?$/.test(String(v)) && !isNaN(n))) return String(Math.round(n * 100) / 100);
        return String(v);
    },
    taiExcel: function (ten, cot, rows, cotChu) {
        var me = this;
        var h = '<table border="1"><tr>' + cot.map(function (c) { return '<th style="background:#dbeafe;">' + me.e(c) + '</th>'; }).join("") + '</tr>';
        rows.forEach(function (v) {
            h += '<tr>' + v.map(function (x, j) { return '<td' + (cotChu.indexOf(j) >= 0 ? ' style="mso-number-format:\'\\@\';"' : '') + '>' + me.e(x) + '</td>'; }).join("") + '</tr>';
        });
        h += '</table>';
        var blob = new Blob(["\ufeff<html><head><meta charset='utf-8'></head><body>" + h + "</body></html>"], { type: "application/vnd.ms-excel;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = ten.replace(/[^0-9A-Za-z_,]/g, "") + "_" + me.isoNgay(new Date()).replace(/-/g, "") + ".xls";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    },
    e: function (s) { return (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); },
    so: function (v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; },
    soDep: function (v) { return this.so(v).toLocaleString("vi-VN"); },
    boDau: function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); },
    isoNgay: function (d) { var p = function (x) { return (x < 10 ? "0" : "") + x; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
};
