/*----------------------------------------------
--Author: AICREATE
--Date of created: 10/12/2026
--Note: Công thức điểm áp dụng - tab 2: kế thừa công thức điểm áp dụng đến học phần
--      TỪ chương trình đang chọn (học phần tích chọn, không tích = tất cả) SANG các chương trình khác
--      lọc theo hệ, khóa, chương trình, học phần. Đích có công thức khác cùng học kỳ → hỏi xác nhận ghi đè.
--      DB: AICREATE_DIEM_CHUNG (LayDSBoLoc_KeThuaCTDHP, LayDSCongThucDiemHP_KeThua, KeThuaCongThucDiemHP)
--      API: D_AICreate_KeThuaCTDHP_MH (quanlydiemapi)
----------------------------------------------*/
function CongThucDiemKeThuaHP() { };
CongThucDiemKeThuaHP.prototype = {
    ACT: {
        BOLOC: ["D_AICreate_KeThuaCTDHP_MH/DSA4BRIDLg0uIh4KJBUpNCACFQUJEQPP", "AICREATE_DIEM_CHUNG.LayDSBoLoc_KeThuaCTDHP"],
        DS: ["D_AICreate_KeThuaCTDHP_MH/DSA4BRICLi8mFSk0IgUoJCwJER4KJBUpNCAP", "AICREATE_DIEM_CHUNG.LayDSCongThucDiemHP_KeThua"],
        KETHUA: ["D_AICreate_KeThuaCTDHP_MH/CiQVKTQgAi4vJhUpNCIFKCQsCREP", "AICREATE_DIEM_CHUNG.KeThuaCongThucDiemHP"]
    },
    dtDS: [],
    dtNguon: [],
    chon: {},
    strNguon: "",
    strHPNguon: "",
    // Đếm lượt: mở lại popup / đổi HP nguồn / bấm Lọc lần nữa thì bỏ kết quả của lượt cũ về muộn
    phien: 0,
    phienLoc: 0,

    init: function () {
        var me = this;
        // Trang nạp lại (chuyển màn rồi quay lại): modal + sự kiện đã gắn ở lần trước thì không gắn lại
        if (window.__ktctdDaGan) return;
        window.__ktctdDaGan = true;
        me.ganCss();
        me.ganModal();
        $(document).on("click", "#btnKeThuaKhac_CongThucDiemHP", function () { main_doc.CongThucDiemKeThuaHP.mo(); });
        $("#ktctd_He").on("change", function () {
            me.napBoLoc("KHOA", "#ktctd_Khoa", "Tất cả khóa");
            me.datRong("#ktctd_ChuongTrinh", "Tất cả chương trình");
            me.datRong("#ktctd_HocPhan", "Tất cả học phần");
            me.capNhatKhoa();
        });
        $("#ktctd_Khoa").on("change", function () {
            me.napBoLoc("CHUONGTRINH", "#ktctd_ChuongTrinh", "Tất cả chương trình");
            me.napBoLoc("HOCPHAN", "#ktctd_HocPhan", "Tất cả học phần");
        });
        $("#ktctd_ChuongTrinh").on("change", function () {
            me.napBoLoc("HOCPHAN", "#ktctd_HocPhan", "Tất cả học phần");
        });
        $("#ktctd_btnLoc").on("click", function () { me.loc(); });
        $("#ktctd_chkChuaCo").on("change", function () { me.veBang(); });
        $("#ktctd_TuKhoa").on("keypress", function (e) { if (e.which === 13) { e.preventDefault(); me.loc(); } });
        $("#ktctd_tbl").on("change", ".ktctd-chk", function () {
            var id = $(this).data("id");
            if (this.checked) me.chon[id] = 1; else delete me.chon[id];
            $(this).closest("tr").toggleClass("ktctd-row-chon", this.checked);
            me.capNhatDem();
        });
        $("#ktctd_chkAll").on("change", function () {
            var on = this.checked;
            $("#ktctd_tbl tbody .ktctd-chk:enabled").each(function () {
                this.checked = on;
                var id = $(this).data("id");
                if (on) me.chon[id] = 1; else delete me.chon[id];
                $(this).closest("tr").toggleClass("ktctd-row-chon", on);
            });
            me.capNhatDem();
        });
        $("#ktctd_btnKeThua").on("click", function () { me.keThua(); });
        $("#ktctd_xnHuy, #ktctd_xnDong").on("click", function () { $("#ktctd_XacNhan").hide(); });
        $("#ktctd_xnDongY").on("click", function () { me.thucHien(); });
        $("#ktctd_xnGhiDe").on("change", function () { me.capNhatXacNhan(); });
    },

    /* ---------- tiện ích ---------- */
    cha: function () { return (window.main_doc && main_doc.CongThucDiemApDung) || {}; },
    e: function (s) {
        return (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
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
    datRong: function (sel, tieuDe) {
        $(sel).html('<option value="">' + this.e(tieuDe) + '</option>').val("").trigger("change.select2");
    },
    capNhatKhoa: function () {
        var coHe = !!$("#ktctd_He").val();
        $("#ktctd_Khoa, #ktctd_ChuongTrinh, #ktctd_HocPhan").prop("disabled", !coHe);
    },
    tenCT: function () {
        var cha = this.cha();
        var ct = (cha.dtChuongTrinh || []).find(function (x) { return x.ID == cha.strChuongTrinh_Id; });
        return ct ? ((ct.TENCHUONGTRINH || "") + (ct.DAOTAO_KHOADAOTAO_TEN ? " - " + ct.DAOTAO_KHOADAOTAO_TEN : "")) : "";
    },
    // Học phần nguồn = các học phần đang tích ở cây "Chọn học phần - chương trình"; không tích = tất cả
    layHPNguon: function () {
        var ids = [];
        $("#zone_hocphanchuongtrinh input[id^='checkX']:checked").each(function () { ids.push(this.id.substring(6)); });
        return ids;
    },
    // Học phần đích khác mã học phần nguồn (nguồn 1 học phần, ô Học phần chọn học phần khác)
    hpDich: function (r) {
        if (!r.DICH_HOCPHAN_ID || r.DICH_HOCPHAN_ID == r.DAOTAO_HOCPHAN_ID) return "";
        return '<div class="ktctd-hpdich"><i class="fa fa-long-arrow-right"></i> Sang HP đích: <b>' + this.e(r.DICH_HOCPHAN_MA) + '</b> - ' + this.e(r.DICH_HOCPHAN_TEN) + '</div>';
    },
    thamSoNguon: function () {
        return { strDaoTao_ToChucCT_Nguon_Id: this.strNguon, strDaoTao_HocPhan_Nguon_Ids: this.strHPNguon };
    },

    /* ---------- mở popup ---------- */
    mo: function () {
        var me = this;
        var cha = me.cha();
        if (!cha.strChuongTrinh_Id) { edu.system.alert("Vui lòng chọn chương trình đào tạo (cột trái) trước khi kế thừa."); return; }
        var ids = me.layHPNguon();
        me.strNguon = cha.strChuongTrinh_Id;
        me.strHPNguon = ids.join(",");
        me.phien++; me.phienLoc++;
        me.dtDS = []; me.chon = {};
        $("#ktctd_lblCT").text(me.tenCT() || "đang chọn");
        $("#ktctd_lblHPNguon").text(ids.length ? (ids.length + " học phần đang tích") : "tất cả học phần đã khai công thức");
        $("#ktctd_TuKhoa").val("");
        $("#ktctd_KetQua").hide().html("");
        $("#ktctd_XacNhan").hide();
        me.dtNguon = [];
        me.veNguon(null);
        me.veBang();
        me.napNguon();
        $("#myModal_KeThuaCTDHP").modal("show");
        me.datRong("#ktctd_Khoa", "Tất cả khóa");
        me.datRong("#ktctd_ChuongTrinh", "Tất cả chương trình");
        me.datRong("#ktctd_HocPhan", "Tất cả học phần");
        me.capNhatKhoa();
        me.napBoLoc("HE", "#ktctd_He", "-- Chọn hệ đào tạo --").then(function () {
            var he = $("#dropSearch_HeDaoTao").val();
            if (!he || !$("#ktctd_He option[value='" + he + "']").length) return;
            $("#ktctd_He").val(he).trigger("change.select2");
            me.capNhatKhoa();
            return me.napBoLoc("KHOA", "#ktctd_Khoa", "Tất cả khóa").then(function () {
                var kh = $("#dropSearch_KhoaHoc").val();
                if (kh && $("#ktctd_Khoa option[value='" + kh + "']").length) $("#ktctd_Khoa").val(kh).trigger("change.select2");
                me.napBoLoc("CHUONGTRINH", "#ktctd_ChuongTrinh", "Tất cả chương trình");
                me.napBoLoc("HOCPHAN", "#ktctd_HocPhan", "Tất cả học phần");
            });
        });
    },

    /* ---------- thông tin nguồn ---------- */
    napNguon: function () {
        var me = this, p = me.phien;
        return me.goi(me.ACT.BOLOC, $.extend(me.thamSoNguon(), {
            strLoai: "NGUON", strDaoTao_HeDaoTao_Id: "", strDaoTao_KhoaDaoTao_Id: "", strDaoTao_ToChucCT_Id: ""
        })).then(function (ds) {
            if (p !== me.phien) return;
            me.dtNguon = ds || [];
            me.veNguon(me.dtNguon);
        }).catch(function (er) {
            $("#ktctd_Nguon").html('<div class="ktctd-phu">Không tải được thông tin nguồn: ' + me.e(er.message) + '</div>');
        });
    },
    veNguon: function (ds) {
        var me = this, $z = $("#ktctd_Nguon");
        if (ds === null) { $z.html('<div class="ktctd-phu"><i class="fa fa-spinner fa-spin"></i> Đang tải công thức nguồn…</div>'); return; }
        if (!ds.length) { $z.html('<div class="ktctd-canh">Chương trình nguồn chưa có công thức điểm áp dụng cho học phần đã chọn — không có gì để kế thừa.</div>'); return; }
        var r0 = ds[0];
        var soHP = {}; ds.forEach(function (r) { soHP[r.DAOTAO_HOCPHAN_ID] = 1; });
        var h = '<div class="ktctd-nguon-dau"><span class="ktctd-nhan">NGUỒN</span>' +
            '<span><b>Hệ:</b> ' + me.e(r0.TENHEDAOTAO) + '</span><span><b>Khóa:</b> ' + me.e(r0.TENKHOA) + '</span>' +
            '<span><b>Ngành:</b> ' + me.e(r0.NGANH_TEN || "—") + '</span><span><b>Chương trình:</b> ' + me.e(r0.TENCHUONGTRINH) + '</span>' +
            '<span class="ktctd-phu">' + Object.keys(soHP).length + ' học phần · ' + ds.length + ' công thức</span></div>' +
            '<div class="ktctd-nguon-bang"><table class="table table-bordered table-condensed"><thead><tr>' +
            '<th style="width:40px" class="td-center">Stt</th><th>Học phần nguồn</th><th class="td-center">Học kỳ</th><th>Công thức</th><th>Thành phần · cách tổng hợp</th>' +
            '</tr></thead><tbody>';
        ds.forEach(function (r, i) {
            h += '<tr><td class="td-center">' + (i + 1) + '</td>' +
                '<td><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b> - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + (r.HOCTRINH ? ' <span class="ktctd-phu">(' + me.e(r.HOCTRINH) + ' TC)</span>' : '') + '</td>' +
                '<td class="td-center">' + me.e(r.HOCKY ? r.THOIGIAN : "Mọi học kỳ") + '</td>' +
                '<td><span class="ktctd-ct">' + me.e(r.XAUCONGTHUC) + '</span>' + (r.DIEM_CONGTHUCDIEM_TEN && r.DIEM_CONGTHUCDIEM_TEN != r.XAUCONGTHUC ? ' <span class="ktctd-phu">' + me.e(r.DIEM_CONGTHUCDIEM_TEN) + '</span>' : '') + '</td>' +
                '<td class="ktctd-phu">' + me.e(r.DIEM_THANHPHANDIEM_TEN) + ' · ' + (r.TONGHOPKHIDUDIEMTHANHPHAN == 1 ? 'đủ điểm TP' : 'có điểm bất kỳ') + ' · tối thiểu ' + me.e(r.SOTHANHPHANDIEMTOITHIEU || 0) + ' TP</td></tr>';
        });
        $z.html(h + '</tbody></table></div>');
    },

    napBoLoc: function (loai, sel, tieuDe) {
        var me = this, p = me.phien;
        var thamSo = $.extend(me.thamSoNguon(), {
            strLoai: loai,
            strDaoTao_HeDaoTao_Id: loai == "HE" ? "" : ($("#ktctd_He").val() || ""),
            strDaoTao_KhoaDaoTao_Id: (loai == "HE" || loai == "KHOA") ? "" : ($("#ktctd_Khoa").val() || ""),
            strDaoTao_ToChucCT_Id: loai == "HOCPHAN" ? ($("#ktctd_ChuongTrinh").val() || "") : ""
        });
        if (loai != "HE" && !thamSo.strDaoTao_HeDaoTao_Id) { me.datRong(sel, tieuDe); return Promise.resolve(); }
        $(sel).html('<option value="">Đang tải…</option>');
        var donVi = { HE: "CT", KHOA: "CT", CHUONGTRINH: "HP", HOCPHAN: "CT" }[loai];
        return me.goi(me.ACT.BOLOC, thamSo).then(function (ds) {
            if (p !== me.phien) return;
            var h = '<option value="">' + me.e(tieuDe) + '</option>';
            (ds || []).forEach(function (r) {
                var ma = (r.MA && r.MA != r.ID) ? r.MA + " - " : "";
                var laNguon = loai == "HOCPHAN" && me.strHPNguon && r.ID == me.strHPNguon;
                h += '<option value="' + me.e(r.ID) + '">' + me.e(ma + (r.TEN || "")) + ' (' + (r.SOLUONG || 0) + ' ' + donVi + ')' + (laNguon ? ' — HP nguồn' : '') + '</option>';
            });
            $(sel).html(h).val("").trigger("change.select2");
        }).catch(function (er) {
            $(sel).html('<option value="">' + me.e(tieuDe) + '</option>');
            edu.system.alert("Không tải được danh sách lọc: " + er.message, "w");
        });
    },

    /* ---------- lọc chi tiết ---------- */
    loc: function () {
        var me = this;
        var he = $("#ktctd_He").val();
        if (!he) { edu.system.alert("Chọn hệ đào tạo của chương trình đích trước khi lọc."); return Promise.resolve(); }
        me.chon = {};
        var p = ++me.phienLoc;
        $("#ktctd_tbl tbody").html('<tr><td colspan="10" class="ktctd-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        return me.goi(me.ACT.DS, $.extend(me.thamSoNguon(), {
            strDaoTao_HeDaoTao_Id: he,
            strDaoTao_KhoaDaoTao_Id: $("#ktctd_Khoa").val() || "",
            strDaoTao_ToChucCT_Id: $("#ktctd_ChuongTrinh").val() || "",
            strDaoTao_HocPhan_Ids: $("#ktctd_HocPhan").val() || "",
            strTuKhoa: $.trim($("#ktctd_TuKhoa").val() || "")
        })).then(function (ds) {
            if (p !== me.phienLoc) return;
            me.dtDS = ds || [];
            me.veBang();
        }).catch(function (er) {
            if (p !== me.phienLoc) return;
            me.dtDS = [];
            me.veBang();
            edu.system.alert("Không lấy được danh sách: " + er.message, "w");
        });
    },

    TT: {
        MOI: { ok: true, cls: "ktctd-tt-xanh", txt: "Chưa có — sẽ thêm" },
        KHAC: { ok: true, cls: "ktctd-tt-vang", txt: "Đã có công thức khác" },
        GIONG: { ok: false, cls: "ktctd-tt-xam", txt: "Đã có công thức này" }
    },

    // Ô "Chỉ hiện chương trình chưa có công thức": ẩn các dòng đích đã có công thức giống nguồn (GIONG)
    dsHienThi: function () {
        var ds = this.dtDS || [];
        if (!$("#ktctd_chkChuaCo").is(":checked")) return ds;
        return ds.filter(function (r) { return r.TRANGTHAI != "GIONG"; });
    },
    veBang: function () {
        var me = this;
        var ds = me.dsHienThi();
        var $tb = $("#ktctd_tbl tbody");
        $("#ktctd_chkAll").prop("checked", false);
        if (ds.length == 0 && (me.dtDS || []).length) {
            $tb.html('<tr><td colspan="10" class="ktctd-trong"><i class="fa fa-check-circle"></i> Tất cả ' + me.dtDS.length + ' dòng đích đã có công thức giống nguồn — không còn chương trình nào cần kế thừa. Bỏ tích <b>Chỉ hiện chương trình chưa có công thức</b> để xem.</td></tr>');
            me.capNhatDem();
            return;
        }
        if (!ds.length) {
            $tb.html('<tr><td colspan="10" class="ktctd-trong"><i class="fa fa-filter"></i> Chọn hệ, khóa, chương trình, học phần đích rồi bấm <b>Lọc</b>. Để trống <b>Học phần</b> = kế thừa sang cùng học phần; khi nguồn chỉ có 1 học phần có thể chọn học phần khác để kế thừa sang học phần đó.</td></tr>');
            me.capNhatDem();
            return;
        }
        var h = "";
        ds.forEach(function (r, i) {
            var tt = me.TT[r.TRANGTHAI] || me.TT.MOI;
            if (!tt.ok) delete me.chon[r.ID];
            var chon = !!me.chon[r.ID];
            var dich = r.DICH_ID
                ? '<span class="ktctd-ct' + (r.TRANGTHAI == "KHAC" ? ' ktctd-ct-khac' : '') + '">' + me.e(r.DICH_XAUCONGTHUC) + '</span>' + (r.DICH_CONGTHUCDIEM_TEN && r.DICH_CONGTHUCDIEM_TEN != r.DICH_XAUCONGTHUC ? '<div class="ktctd-phu">' + me.e(r.DICH_CONGTHUCDIEM_TEN) + '</div>' : '')
                : '<span class="ktctd-phu">Chưa có</span>';
            h += '<tr class="' + (chon ? 'ktctd-row-chon' : '') + (tt.ok ? '' : ' ktctd-row-mo') + '">' +
                '<td class="td-center"><input type="checkbox" class="ktctd-chk" data-id="' + me.e(r.ID) + '"' + (chon ? ' checked' : '') + (tt.ok ? '' : ' disabled') + '></td>' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td class="ktctd-cot-nguon"><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b><div class="ktctd-phu">' + me.e(r.DAOTAO_HOCPHAN_TEN) + (r.HOCTRINH ? ' (' + me.e(r.HOCTRINH) + ' TC)' : '') + '</div></td>' +
                '<td class="td-center ktctd-cot-nguon">' + me.e(r.HOCKY ? r.THOIGIAN : "Mọi HK") + '</td>' +
                '<td class="ktctd-cot-nguon"><span class="ktctd-ct">' + me.e(r.XAUCONGTHUC) + '</span>' + (r.DIEM_CONGTHUCDIEM_TEN && r.DIEM_CONGTHUCDIEM_TEN != r.XAUCONGTHUC ? '<div class="ktctd-phu">' + me.e(r.DIEM_CONGTHUCDIEM_TEN) + '</div>' : '') + '<div class="ktctd-phu">' + me.e(r.DIEM_THANHPHANDIEM_TEN) + ' · ' + (r.TONGHOPKHIDUDIEMTHANHPHAN == 1 ? 'đủ điểm TP' : 'có điểm bất kỳ') + ' · tối thiểu ' + me.e(r.SOTHANHPHANDIEMTOITHIEU || 0) + ' TP</div></td>' +
                '<td class="ktctd-ngan">' + me.e(r.TENHEDAOTAO) + '<div class="ktctd-phu">' + me.e(r.TENKHOA) + '</div></td>' +
                '<td>' + me.e(r.TENCHUONGTRINH) + '<div class="ktctd-phu">Ngành: ' + me.e(r.NGANH_TEN || "—") + '</div>' + me.hpDich(r) + '</td>' +
                '<td>' + dich + '</td>' +
                '<td><span class="ktctd-tt ' + tt.cls + '">' + tt.txt + '</span></td>' +
                '</tr>';
        });
        $tb.html(h);
        me.capNhatDem();
    },

    capNhatDem: function () {
        var n = Object.keys(this.chon).length;
        var tatCa = (this.dtDS || []).length;
        var tong = this.dsHienThi().length;
        var an = tatCa - tong;
        $("#ktctd_lblDem").html(tatCa ? ('Đã chọn <b>' + n + '</b> / ' + tong + ' dòng' + (an > 0 ? ' <span class="ktctd-phu">(ẩn ' + an + ' dòng đã có công thức giống nguồn)</span>' : '') + (tatCa >= 5000 ? ' (chỉ hiện 5.000 dòng đầu, hãy lọc thêm)' : '')) : '');
        $("#ktctd_btnKeThua").prop("disabled", n == 0).find("span").text("Kế thừa" + (n ? " (" + n + ")" : ""));
    },

    /* ---------- kế thừa ---------- */
    keThua: function () {
        var me = this;
        var dong = (me.dtDS || []).filter(function (r) { return me.chon[r.ID]; });
        if (!dong.length) { edu.system.alert("Vui lòng chọn dòng cần kế thừa."); return; }
        me.dongXN = dong;
        var r0 = me.dtNguon[0] || {};
        var soCT = {}; dong.forEach(function (r) { soCT[r.DAOTAO_TOCHUCCHUONGTRINH_ID] = 1; });
        var khac = dong.filter(function (r) { return r.TRANGTHAI == "KHAC"; }).length;
        $("#ktctd_xnTom").html(
            '<div><b>Từ chương trình nguồn:</b> ' + me.e(r0.TENCHUONGTRINH || me.tenCT()) + (r0.TENKHOA ? ' · ' + me.e(r0.TENHEDAOTAO) + ' · ' + me.e(r0.TENKHOA) + ' · Ngành ' + me.e(r0.NGANH_TEN || "—") : '') + '</div>' +
            '<div>Sẽ kế thừa <b>' + dong.length + '</b> công thức sang <b>' + Object.keys(soCT).length + '</b> chương trình đích' +
            (khac ? ', trong đó <b class="ktctd-chu-vang">' + khac + '</b> dòng đích đã có công thức khác cùng học kỳ.' : '.') + '</div>');
        $("#ktctd_xnGhiDeKhung").toggle(khac > 0);
        $("#ktctd_xnGhiDe").prop("checked", true);
        var h = "";
        dong.forEach(function (r, i) {
            h += '<tr data-tt="' + r.TRANGTHAI + '"><td class="td-center">' + (i + 1) + '</td>' +
                '<td>' + me.e(r.TENHEDAOTAO) + '</td><td>' + me.e(r.TENKHOA) + '</td>' +
                '<td>' + me.e(r.NGANH_TEN || "—") + '</td><td>' + me.e(r.TENCHUONGTRINH) + '</td>' +
                '<td><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b> - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + me.hpDich(r) + '</td>' +
                '<td class="td-center">' + me.e(r.HOCKY ? r.THOIGIAN : "Mọi HK") + '</td>' +
                '<td><span class="ktctd-ct">' + me.e(r.XAUCONGTHUC) + '</span></td>' +
                '<td>' + (r.DICH_ID ? '<span class="ktctd-ct ktctd-ct-khac">' + me.e(r.DICH_XAUCONGTHUC) + '</span>' : '<span class="ktctd-phu">Chưa có</span>') + '</td>' +
                '<td class="ktctd-xn-hd"></td></tr>';
        });
        $("#ktctd_xnBang tbody").html(h);
        me.capNhatXacNhan();
        $("#ktctd_XacNhan").show();
    },

    capNhatXacNhan: function () {
        var ghiDe = $("#ktctd_xnGhiDe").is(":checked");
        var soLam = 0;
        $("#ktctd_xnBang tbody tr").each(function () {
            var tt = $(this).data("tt"), $hd = $(this).find(".ktctd-xn-hd");
            if (tt == "KHAC") {
                $hd.html(ghiDe ? '<span class="ktctd-tt ktctd-tt-vang">Ghi đè</span>' : '<span class="ktctd-tt ktctd-tt-xam">Bỏ qua</span>');
                $(this).toggleClass("ktctd-row-mo", !ghiDe);
                if (ghiDe) soLam++;
            } else { $hd.html('<span class="ktctd-tt ktctd-tt-xanh">Thêm mới</span>'); soLam++; }
        });
        $("#ktctd_xnDongY").prop("disabled", soLam == 0).find("span").text("Đồng ý, thực hiện kế thừa (" + soLam + ")");
    },

    thucHien: function () {
        var me = this;
        var ids = (me.dongXN || []).map(function (r) { return r.ID; });
        var ghiDe = $("#ktctd_xnGhiDe").is(":checked") ? "1" : "0";
        var $btn = $("#ktctd_xnDongY").prop("disabled", true);
        $btn.find("i").attr("class", "fa fa-spinner fa-spin");
        me.goi(me.ACT.KETHUA, { strCapKeThua: ids.join(","), strGhiDe: ghiDe }).then(function (kq) {
            $("#ktctd_XacNhan").hide();
            me.chon = {};
            return me.loc().then(function () { me.hienKetQua(kq || []); });
        }).catch(function (er) {
            edu.system.alert("Kế thừa không thành công: " + er.message, "w");
        }).then(function () {
            $btn.prop("disabled", false).find("i").attr("class", "fa fa-check");
            me.capNhatDem();
        });
    },

    hienKetQua: function (kq) {
        var me = this;
        var ten = { THEM: "Đã thêm", GHIDE: "Đã ghi đè", TRUNG: "Đã có (trùng)", KHAC: "Có công thức khác, chưa ghi đè", KHONGTHUOCCT: "Học phần không thuộc CT đích", LOI: "Lỗi" };
        var cls = { THEM: "ktctd-tt-xanh", GHIDE: "ktctd-tt-xanh", TRUNG: "ktctd-tt-xam", KHAC: "ktctd-tt-vang", KHONGTHUOCCT: "ktctd-tt-xam", LOI: "ktctd-tt-do" };
        var dem = {};
        kq.forEach(function (r) { dem[r.KETQUA] = (dem[r.KETQUA] || 0) + 1; });
        var h = '<div class="ktctd-kq-tom"><b>Kết quả:</b>&nbsp;';
        Object.keys(dem).forEach(function (k) { h += '<span class="ktctd-tt ' + (cls[k] || '') + '">' + (ten[k] || k) + ': <b>' + dem[k] + '</b></span>'; });
        h += '<a href="javascript:void(0)" class="ktctd-kq-dong" onclick="$(\'#ktctd_KetQua\').slideUp()">Ẩn</a></div>';
        var loi = kq.filter(function (r) { return ["THEM", "GHIDE", "TRUNG"].indexOf(r.KETQUA) < 0; });
        if (loi.length) {
            h += '<table class="table table-bordered ktctd-kq-bang"><thead><tr><th>Chương trình</th><th>Học phần</th><th>Học kỳ</th><th>Kết quả</th></tr></thead><tbody>';
            loi.forEach(function (r) {
                h += '<tr><td>' + me.e(r.TENCHUONGTRINH) + '</td><td>' + me.e(r.DAOTAO_HOCPHAN_MA) + ' - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + '</td><td>' + me.e(r.THOIGIAN) + '</td><td><span class="ktctd-tt ' + (cls[r.KETQUA] || '') + '">' + (ten[r.KETQUA] || r.KETQUA) + '</span>' + (r.THONGDIEP && r.KETQUA == "LOI" ? '<div class="ktctd-phu">' + me.e(r.THONGDIEP) + '</div>' : '') + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        $("#ktctd_KetQua").html(h).slideDown();
    },

    /* ---------- giao diện ---------- */
    ganModal: function () {
        if ($("#myModal_KeThuaCTDHP").length) return;
        var h = '' +
            '<div class="modal fade" id="myModal_KeThuaCTDHP" role="dialog" aria-hidden="true">' +
            '<div class="modal-dialog ktctd-dialog"><div class="modal-content">' +
            '<div class="modal-header"><button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span></button>' +
            '<h4 class="modal-title"><i class="fa fa-arrows"></i> Kế thừa công thức điểm học phần sang chương trình khác</h4>' +
            '<div class="ktctd-dich">Từ chương trình: <b id="ktctd_lblCT"></b> · <span id="ktctd_lblHPNguon"></span></div></div>' +
            '<div class="modal-body">' +
            '<div id="ktctd_Nguon" class="ktctd-nguon"></div>' +
            '<div class="ktctd-loc">' +
            '<div class="ktctd-o"><label>Hệ đào tạo</label><select id="ktctd_He" class="select-opt"></select></div>' +
            '<div class="ktctd-o"><label>Khóa đào tạo</label><select id="ktctd_Khoa" class="select-opt"></select></div>' +
            '<div class="ktctd-o ktctd-o-rong"><label>Chương trình đích</label><select id="ktctd_ChuongTrinh" class="select-opt"></select></div>' +
            '<div class="ktctd-o ktctd-o-rong"><label>Học phần</label><select id="ktctd_HocPhan" class="select-opt"></select></div>' +
            '<div class="ktctd-o"><label>Từ khóa</label><input type="text" id="ktctd_TuKhoa" class="form-control" placeholder="Mã/tên HP, CT, công thức"></div>' +
            '<div class="ktctd-o ktctd-o-nut"><a id="ktctd_btnLoc" class="btn btn-primary"><i class="fa fa-search"></i> Lọc</a></div>' +
            '<label class="ktctd-o ktctd-o-chk"><input type="checkbox" id="ktctd_chkChuaCo" checked> Chỉ hiện chương trình chưa có công thức <span class="ktctd-phu">(ẩn dòng đích đã có công thức giống nguồn)</span></label>' +
            '</div>' +
            '<div id="ktctd_KetQua" class="ktctd-kq" style="display:none"></div>' +
            '<div class="ktctd-bang-khung"><table id="ktctd_tbl" class="table table-hover table-bordered"><thead><tr>' +
            '<th class="td-center" style="width:34px"><input type="checkbox" id="ktctd_chkAll" title="Chọn tất cả dòng kế thừa được"></th>' +
            '<th class="td-center" style="width:44px">Stt</th>' +
            '<th class="ktctd-cot-nguon">Học phần nguồn</th><th class="td-center ktctd-cot-nguon">Học kỳ</th><th class="ktctd-cot-nguon">Công thức nguồn (sẽ kế thừa)</th>' +
            '<th>Hệ / Khóa đích</th><th>Chương trình / Ngành đích</th><th>Công thức đích cùng học kỳ</th><th>Trạng thái</th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '</div>' +
            '<div class="modal-footer ktctd-footer">' +
            '<span id="ktctd_lblDem" class="ktctd-dem"></span>' +
            '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button>' +
            '<button type="button" id="ktctd_btnKeThua" class="btn btn-success" disabled><i class="fa fa-arrows"></i> <span>Kế thừa</span></button>' +
            '</div>' +
            '<div id="ktctd_XacNhan" class="ktctd-xn" style="display:none"><div class="ktctd-xn-hop">' +
            '<div class="ktctd-xn-dau"><h4><i class="fa fa-question-circle"></i> Xác nhận kế thừa công thức điểm</h4><a href="javascript:void(0)" id="ktctd_xnDong" class="ktctd-xn-x" title="Đóng">&times;</a></div>' +
            '<div class="ktctd-xn-than"><div id="ktctd_xnTom" class="ktctd-xn-tom"></div>' +
            '<label id="ktctd_xnGhiDeKhung" class="ktctd-canh"><input type="checkbox" id="ktctd_xnGhiDe" checked> Ghi đè các dòng đích đã có công thức khác cùng học kỳ (bỏ tích = giữ nguyên công thức đích, bỏ qua các dòng này)</label>' +
            '<div class="ktctd-bang-khung ktctd-xn-bang"><table id="ktctd_xnBang" class="table table-bordered table-condensed"><thead><tr>' +
            '<th class="td-center">Stt</th><th>Hệ</th><th>Khóa</th><th>Ngành</th><th>Chương trình đích</th><th>Học phần</th><th class="td-center">Học kỳ</th>' +
            '<th>Công thức nguồn sẽ kế thừa</th><th>Công thức đích hiện có</th><th>Thực hiện</th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '<div class="ktctd-xn-hoi">Bạn có chắc chắn thực hiện kế thừa không?</div></div>' +
            '<div class="ktctd-xn-chan"><button type="button" class="btn btn-default" id="ktctd_xnHuy"><i class="fa fa-times-circle"></i> Hủy</button>' +
            '<button type="button" class="btn btn-success" id="ktctd_xnDongY"><i class="fa fa-check"></i> <span>Đồng ý, thực hiện kế thừa</span></button></div>' +
            '</div></div>' +
            '</div></div></div>';
        $("body").append(h);
        $("#myModal_KeThuaCTDHP select.select-opt").select2({ dropdownParent: $("#myModal_KeThuaCTDHP"), width: "100%" });
    },

    ganCss: function () {
        if (document.getElementById("ktctd-css")) return;
        var css = '' +
            '#myModal_KeThuaCTDHP .ktctd-dialog{width:96%;max-width:1400px}' +
            '#myModal_KeThuaCTDHP .modal-header{border-bottom:1px solid #e5e7eb}' +
            '#myModal_KeThuaCTDHP .modal-title{font-weight:600}' +
            '#myModal_KeThuaCTDHP .ktctd-dich{margin-top:4px;font-size:13px;opacity:.9}' +
            '#myModal_KeThuaCTDHP .ktctd-dich b{font-weight:700}' +
            '#myModal_KeThuaCTDHP .ktctd-loc{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px 12px;align-items:end;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-bottom:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-o-rong{grid-column:span 2}' +
            '#myModal_KeThuaCTDHP .ktctd-o label{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px}' +
            '#myModal_KeThuaCTDHP .ktctd-o-nut .btn{width:100%;height:34px}' +
            '#myModal_KeThuaCTDHP .ktctd-o-chk{grid-column:span 3;display:flex;align-items:center;gap:6px;font-weight:600;font-size:13px;color:#334155;margin:0;height:34px;cursor:pointer}' +
            '#myModal_KeThuaCTDHP .ktctd-o-chk input{margin:0}' +
            '#myModal_KeThuaCTDHP .ktctd-bang-khung{max-height:52vh;overflow:auto;border:1px solid #e5e7eb;border-radius:8px}' +
            '#myModal_KeThuaCTDHP #ktctd_tbl{margin:0;font-size:13px}' +
            '#myModal_KeThuaCTDHP #ktctd_tbl thead th{position:sticky;top:0;background:#f1f5f9;color:#334155;z-index:1;white-space:nowrap;vertical-align:middle}' +
            '#myModal_KeThuaCTDHP #ktctd_tbl td{vertical-align:middle}' +
            '#myModal_KeThuaCTDHP .ktctd-phu{font-size:12px;color:#64748b}' +
            '#myModal_KeThuaCTDHP .ktctd-ct{font-family:Consolas,monospace;font-size:12px;color:#0f172a;background:#f1f5f9;border-radius:4px;padding:1px 5px;word-break:break-all}' +
            '#myModal_KeThuaCTDHP .ktctd-ct-khac{background:#fef3c7;color:#92400e}' +
            '#myModal_KeThuaCTDHP .ktctd-row-chon td{background:#eff6ff !important}' +
            '#myModal_KeThuaCTDHP .ktctd-row-mo td{color:#94a3b8}' +
            '#myModal_KeThuaCTDHP .ktctd-trong{text-align:center;color:#64748b;padding:28px !important}' +
            '#myModal_KeThuaCTDHP .ktctd-tt{display:inline-block;border-radius:10px;padding:2px 8px;font-size:12px;white-space:nowrap;margin:2px 4px 2px 0}' +
            '#myModal_KeThuaCTDHP .ktctd-tt-xanh{background:#dcfce7;color:#166534}' +
            '#myModal_KeThuaCTDHP .ktctd-tt-vang{background:#fef9c3;color:#854d0e}' +
            '#myModal_KeThuaCTDHP .ktctd-tt-xam{background:#f1f5f9;color:#64748b}' +
            '#myModal_KeThuaCTDHP .ktctd-tt-do{background:#fee2e2;color:#991b1b}' +
            '#myModal_KeThuaCTDHP .ktctd-kq{border:1px solid #bbf7d0;background:#f0fdf4;border-radius:8px;padding:10px 12px;margin-bottom:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-kq-tom{display:flex;flex-wrap:wrap;align-items:center}' +
            '#myModal_KeThuaCTDHP .ktctd-kq-dong{margin-left:auto;font-size:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-kq-bang{margin:8px 0 0;background:#fff;font-size:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px}' +
            '#myModal_KeThuaCTDHP .ktctd-dem{color:#475569;font-size:13px;margin-right:auto}' +
            '#myModal_KeThuaCTDHP .modal-content{position:relative}' +
            // Vừa khung màn hình: header/footer luôn hiện, phần thân tự cuộn (màn hình thấp, zoom trình duyệt)
            '#myModal_KeThuaCTDHP{overflow-y:auto !important}' +
            '#myModal_KeThuaCTDHP .ktctd-dialog{margin:10px auto}' +
            '#myModal_KeThuaCTDHP .modal-content{max-height:calc(100vh - 20px);display:flex;flex-direction:column}' +
            '#myModal_KeThuaCTDHP .modal-content>.modal-header,#myModal_KeThuaCTDHP .modal-content>.modal-footer{flex:0 0 auto}' +
            '#myModal_KeThuaCTDHP .modal-content>.modal-body{flex:1 1 auto;min-height:0;overflow-y:auto}' +
            '#myModal_KeThuaCTDHP #ktctd_tbl thead th,#myModal_KeThuaCTDHP .ktctd-xn-bang thead th{background-color:#f1f5f9 !important;z-index:5 !important;box-shadow:inset 0 -1px 0 #cbd5e1}' +
            '#myModal_KeThuaCTDHP .ktctd-nguon-bang thead th{background-color:#dbeafe !important;z-index:5 !important}' +
            '#myModal_KeThuaCTDHP .ktctd-nguon{border:1px solid #bfdbfe;background:#eff6ff;border-radius:8px;padding:10px 12px;margin-bottom:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-nguon-dau{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:13px;margin-bottom:8px}' +
            '#myModal_KeThuaCTDHP .ktctd-nhan{background:#2563eb;color:#fff;border-radius:4px;padding:1px 8px;font-size:11px;font-weight:700;letter-spacing:.5px}' +
            '#myModal_KeThuaCTDHP .ktctd-nguon-bang{max-height:170px;overflow:auto;background:#fff;border-radius:6px}' +
            '#myModal_KeThuaCTDHP .ktctd-nguon-bang table{margin:0;font-size:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-nguon-bang thead th{position:sticky;top:0;background:#dbeafe;z-index:1}' +
            '#myModal_KeThuaCTDHP #ktctd_tbl th.ktctd-cot-nguon{background:#dbeafe}' +
            '#myModal_KeThuaCTDHP #ktctd_tbl td.ktctd-cot-nguon{background:#f8fbff}' +
            '#myModal_KeThuaCTDHP .ktctd-canh{display:block;font-weight:normal;background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:6px;padding:8px 10px;margin:8px 0;font-size:13px}' +
            '#myModal_KeThuaCTDHP .ktctd-canh input{margin-right:6px}' +
            '#myModal_KeThuaCTDHP .ktctd-chu-vang{color:#b45309}' +
            '#myModal_KeThuaCTDHP .ktctd-hpdich{margin-top:3px;font-size:12px;color:#b45309;background:#fff7ed;border-radius:4px;padding:2px 6px;display:inline-block}' +
            '#myModal_KeThuaCTDHP .ktctd-xn{position:absolute;inset:0;background:rgba(15,23,42,.45);z-index:20;display:flex;align-items:flex-start;justify-content:center;padding:24px 16px;border-radius:6px}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-hop{background:#fff;border-radius:8px;box-shadow:0 20px 40px rgba(0,0,0,.25);width:100%;max-width:1250px;max-height:100%;display:flex;flex-direction:column}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-dau{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #e5e7eb}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-dau h4{margin:0;font-weight:600}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-x{font-size:26px;line-height:1;color:#64748b;text-decoration:none;padding:0 4px}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-x:hover{color:#0f172a}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-than{padding:12px 16px;overflow:auto}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-tom{font-size:13px;line-height:1.7}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-bang{max-height:45vh}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-bang table{margin:0;font-size:12px}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-bang thead th{position:sticky;top:0;background:#f1f5f9;z-index:1}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-hoi{margin-top:12px;font-size:15px;font-weight:600;color:#0f172a}' +
            '#myModal_KeThuaCTDHP .ktctd-xn-chan{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #e5e7eb}' +
            '.aps-congthucdiemapdung #btnKeThuaKhac_CongThucDiemHP{width:100%;margin-top:8px}';
        $("<style id='ktctd-css'>" + css + "</style>").appendTo("head");
    }
};
