/*----------------------------------------------
--Author: AICREATE
--Date of created: 10/12/2026
--Note: Tham số đánh giá kết quả áp dụng - tab 2: kế thừa tham số đánh giá áp dụng đến học phần
--      TỪ chương trình đang chọn (học phần đang chọn ở cây, hoặc tất cả) SANG các chương trình khác
--      lọc theo hệ, khóa, chương trình, học phần. Đích có tham số khác cùng học kỳ + đánh giá → hỏi xác nhận ghi đè.
--      DB: AICREATE_DIEM_CHUNG (LayDSBoLoc_KeThuaTSDGHP, LayDSThamSoDGHP_KeThua, KeThuaThamSoDGHP) - có lưu vết
--      AICREATE_DIEM_TSDGHP_KETHUA_LOG; ghi qua pkg_diem_thongtin.Them/Sua_Diem_TSDanhGiaKetQua_AD (tự ghi _LICHSU)
--      API: D_AICreate_KeThuaTSDGHP_MH (quanlydiemapi)
----------------------------------------------*/
function ThamSoDGKeThuaHP() { };
ThamSoDGKeThuaHP.prototype = {
    ACT: {
        BOLOC: ["D_AICreate_KeThuaTSDGHP_MH/DSA4BRIDLg0uIh4KJBUpNCAVEgUGCREP", "AICREATE_DIEM_CHUNG.LayDSBoLoc_KeThuaTSDGHP"],
        DS: ["D_AICreate_KeThuaTSDGHP_MH/DSA4BRIVKSAsEi4FBgkRHgokFSk0IAPP", "AICREATE_DIEM_CHUNG.LayDSThamSoDGHP_KeThua"],
        KETHUA: ["D_AICreate_KeThuaTSDGHP_MH/CiQVKTQgFSkgLBIuBQYJEQPP", "AICREATE_DIEM_CHUNG.KeThuaThamSoDGHP"]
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
        if (window.__kttsdDaGan) return;
        window.__kttsdDaGan = true;
        me.ganCss();
        me.ganModal();
        $(document).on("click", "#btnKeThuaKhac_ThamSoDGHP", function () { main_doc.ThamSoDGKeThuaHP.mo(); });
        $("#kttsd_He").on("change", function () {
            me.napBoLoc("KHOA", "#kttsd_Khoa", "Tất cả khóa");
            me.datRong("#kttsd_ChuongTrinh", "Tất cả chương trình");
            me.datRong("#kttsd_HocPhan", "Tất cả học phần");
            me.capNhatKhoa();
        });
        $("#kttsd_Khoa").on("change", function () {
            me.napBoLoc("CHUONGTRINH", "#kttsd_ChuongTrinh", "Tất cả chương trình");
            me.napBoLoc("HOCPHAN", "#kttsd_HocPhan", "Tất cả học phần");
        });
        $("#kttsd_ChuongTrinh").on("change", function () {
            me.napBoLoc("HOCPHAN", "#kttsd_HocPhan", "Tất cả học phần");
        });
        $("#kttsd_btnLoc").on("click", function () { me.loc(); });
        $("#kttsd_chkChuaCo").on("change", function () { me.veBang(); });
        $("#kttsd_TuKhoa").on("keypress", function (e) { if (e.which === 13) { e.preventDefault(); me.loc(); } });
        $("#kttsd_tbl").on("change", ".kttsd-chk", function () {
            var id = $(this).data("id");
            if (this.checked) me.chon[id] = 1; else delete me.chon[id];
            $(this).closest("tr").toggleClass("kttsd-row-chon", this.checked);
            me.capNhatDem();
        });
        $("#kttsd_chkAll").on("change", function () {
            var on = this.checked;
            $("#kttsd_tbl tbody .kttsd-chk:enabled").each(function () {
                this.checked = on;
                var id = $(this).data("id");
                if (on) me.chon[id] = 1; else delete me.chon[id];
                $(this).closest("tr").toggleClass("kttsd-row-chon", on);
            });
            me.capNhatDem();
        });
        $("#kttsd_btnKeThua").on("click", function () { me.keThua(); });
        $("#myModal_KeThuaTSDGHP").on("click", ".kttsd-dong-x", function () { $("#myModal_KeThuaTSDGHP").modal("hide"); });
        $("#kttsd_xnHuy, #kttsd_xnDong").on("click", function () { $("#kttsd_XacNhan").hide(); });
        $("#kttsd_xnDongY").on("click", function () { me.thucHien(); });
        $("#kttsd_xnGhiDe").on("change", function () { me.capNhatXacNhan(); });
        $("#kttsd_chkChiHP").on("change", function () {
            me.datHPNguon();
            $("#kttsd_KetQua").hide().html("");
            me.veNguon(null); me.veBang(); me.napNguon();
            if ($("#kttsd_He").val()) {
                me.napBoLoc("CHUONGTRINH", "#kttsd_ChuongTrinh", "Tất cả chương trình");
                me.napBoLoc("HOCPHAN", "#kttsd_HocPhan", "Tất cả học phần");
            }
        });
    },

    /* ---------- tiện ích ---------- */
    cha: function () { return (window.main_doc && main_doc.ThamSoDanhGiaKetQuaApDung) || {}; },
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
        var coHe = !!$("#kttsd_He").val();
        $("#kttsd_Khoa, #kttsd_ChuongTrinh, #kttsd_HocPhan").prop("disabled", !coHe);
    },
    tenCT: function () {
        var cha = this.cha();
        var ct = (cha.dtChuongTrinh || []).find(function (x) { return x.ID == cha.strChuongTrinh_Id; });
        return ct ? ((ct.TENCHUONGTRINH || "") + (ct.DAOTAO_KHOADAOTAO_TEN ? " - " + ct.DAOTAO_KHOADAOTAO_TEN : "")) : "";
    },
    // Học phần nguồn = các học phần đang tích ở cây "Chọn học phần - chương trình"; không tích = tất cả
    layHPNguon: function () {
        var cha = this.cha();
        if (!cha.strHocPhan_Id || !$("#kttsd_chkChiHP").is(":checked")) return [];
        return [cha.strHocPhan_Id];
    },
    tenHPDangChon: function () {
        var cha = this.cha();
        if (!cha.strHocPhan_Id) return "";
        var n = $("#zone_hocphanchuongtrinh").jstree && $("#zone_hocphanchuongtrinh").jstree(true);
        var node = n && n.get_node ? n.get_node(cha.strHocPhan_Id) : null;
        return node && node.text ? $("<div>").html(node.text).text() : cha.strHocPhan_Id;
    },
    // Hiển thị tham số đánh giá: [Mã đánh giá] xâu điều kiện + mô tả
    ts: function (dgMa, dgTen, xau, moTa, khac) {
        var me = this;
        return '<span class="kttsd-dg">' + me.e(dgMa || dgTen || "—") + '</span> <span class="kttsd-ct' + (khac ? ' kttsd-ct-khac' : '') + '">' + me.e(xau) + '</span>' +
            (moTa ? '<div class="kttsd-phu">' + me.e(moTa) + '</div>' : '');
    },
    // Học phần đích khác mã học phần nguồn (nguồn 1 học phần, ô Học phần chọn học phần khác)
    hpDich: function (r) {
        if (!r.DICH_HOCPHAN_ID || r.DICH_HOCPHAN_ID == r.DAOTAO_HOCPHAN_ID) return "";
        return '<div class="kttsd-hpdich"><i class="fa fa-long-arrow-right"></i> Sang HP đích: <b>' + this.e(r.DICH_HOCPHAN_MA) + '</b> - ' + this.e(r.DICH_HOCPHAN_TEN) + '</div>';
    },
    thamSoNguon: function () {
        return { strDaoTao_ToChucCT_Nguon_Id: this.strNguon, strDaoTao_HocPhan_Nguon_Ids: this.strHPNguon };
    },

    /* ---------- mở popup ---------- */
    mo: function () {
        var me = this;
        var cha = me.cha();
        if (!cha.strChuongTrinh_Id) { edu.system.alert("Vui lòng chọn chương trình đào tạo (cột trái) trước khi kế thừa."); return; }
        me.strNguon = cha.strChuongTrinh_Id;
        $("#kttsd_lblCT").text(me.tenCT() || "đang chọn");
        var tenHP = me.tenHPDangChon();
        $("#kttsd_chkChiHPKhung").toggle(!!tenHP);
        $("#kttsd_lblChiHP").text(tenHP);
        $("#kttsd_chkChiHP").prop("checked", !!tenHP);
        me.datHPNguon();
        $("#kttsd_TuKhoa").val("");
        $("#kttsd_KetQua").hide().html("");
        $("#kttsd_XacNhan").hide();
        me.dtNguon = [];
        me.veNguon(null);
        me.veBang();
        me.napNguon();
        $("#myModal_KeThuaTSDGHP").modal("show");
        me.datRong("#kttsd_Khoa", "Tất cả khóa");
        me.datRong("#kttsd_ChuongTrinh", "Tất cả chương trình");
        me.datRong("#kttsd_HocPhan", "Tất cả học phần");
        me.capNhatKhoa();
        me.napBoLoc("HE", "#kttsd_He", "-- Chọn hệ đào tạo --").then(function () {
            var he = $("#dropSearch_HeDaoTao").val();
            if (!he || !$("#kttsd_He option[value='" + he + "']").length) return;
            $("#kttsd_He").val(he).trigger("change.select2");
            me.capNhatKhoa();
            return me.napBoLoc("KHOA", "#kttsd_Khoa", "Tất cả khóa").then(function () {
                var kh = $("#dropSearch_KhoaHoc").val();
                if (kh && $("#kttsd_Khoa option[value='" + kh + "']").length) $("#kttsd_Khoa").val(kh).trigger("change.select2");
                me.napBoLoc("CHUONGTRINH", "#kttsd_ChuongTrinh", "Tất cả chương trình");
                me.napBoLoc("HOCPHAN", "#kttsd_HocPhan", "Tất cả học phần");
            });
        });
    },

    datHPNguon: function () {
        var ids = this.layHPNguon();
        this.strHPNguon = ids.join(",");
        this.phien++; this.phienLoc++;
        this.dtDS = []; this.chon = {};
        $("#kttsd_lblHPNguon").text(ids.length ? "1 học phần đang chọn" : "tất cả học phần đã khai tham số");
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
            $("#kttsd_Nguon").html('<div class="kttsd-phu">Không tải được thông tin nguồn: ' + me.e(er.message) + '</div>');
        });
    },
    veNguon: function (ds) {
        var me = this, $z = $("#kttsd_Nguon");
        if (ds === null) { $z.html('<div class="kttsd-phu"><i class="fa fa-spinner fa-spin"></i> Đang tải tham số nguồn…</div>'); return; }
        if (!ds.length) { $z.html('<div class="kttsd-canh">Chương trình nguồn chưa có tham số đánh giá áp dụng cho học phần đã chọn — không có gì để kế thừa.</div>'); return; }
        var r0 = ds[0];
        var soHP = {}; ds.forEach(function (r) { soHP[r.DAOTAO_HOCPHAN_ID] = 1; });
        var h = '<div class="kttsd-nguon-dau"><span class="kttsd-nhan">NGUỒN</span>' +
            '<span><b>Hệ:</b> ' + me.e(r0.TENHEDAOTAO) + '</span><span><b>Khóa:</b> ' + me.e(r0.TENKHOA) + '</span>' +
            '<span><b>Ngành:</b> ' + me.e(r0.NGANH_TEN || "—") + '</span><span><b>Chương trình:</b> ' + me.e(r0.TENCHUONGTRINH) + '</span>' +
            '<span class="kttsd-phu">' + Object.keys(soHP).length + ' học phần · ' + ds.length + ' tham số</span></div>' +
            '<div class="kttsd-nguon-bang"><table class="table table-bordered table-condensed"><thead><tr>' +
            '<th style="width:40px" class="td-center">Stt</th><th>Học phần nguồn</th><th class="td-center">Học kỳ</th><th>Tham số đánh giá (đánh giá · xâu điều kiện · mô tả)</th><th class="td-center">Ưu tiên</th>' +
            '</tr></thead><tbody>';
        ds.forEach(function (r, i) {
            h += '<tr><td class="td-center">' + (i + 1) + '</td>' +
                '<td><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b> - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + (r.HOCTRINH ? ' <span class="kttsd-phu">(' + me.e(r.HOCTRINH) + ' TC)</span>' : '') + '</td>' +
                '<td class="td-center">' + me.e(r.HOCKY ? r.THOIGIAN : "Mọi học kỳ") + '</td>' +
                '<td>' + me.ts(r.DANHGIA_MA, r.DANHGIA_TEN, r.XAUDIEUKIEN, r.MOTA) + '</td>' +
                '<td class="td-center kttsd-phu">' + me.e(r.THUTUUUTIEN) + '</td></tr>';
        });
        $z.html(h + '</tbody></table></div>');
    },

    napBoLoc: function (loai, sel, tieuDe) {
        var me = this, p = me.phien;
        var thamSo = $.extend(me.thamSoNguon(), {
            strLoai: loai,
            strDaoTao_HeDaoTao_Id: loai == "HE" ? "" : ($("#kttsd_He").val() || ""),
            strDaoTao_KhoaDaoTao_Id: (loai == "HE" || loai == "KHOA") ? "" : ($("#kttsd_Khoa").val() || ""),
            strDaoTao_ToChucCT_Id: loai == "HOCPHAN" ? ($("#kttsd_ChuongTrinh").val() || "") : ""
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
        var he = $("#kttsd_He").val();
        if (!he) { edu.system.alert("Chọn hệ đào tạo của chương trình đích trước khi lọc."); return Promise.resolve(); }
        me.chon = {};
        var p = ++me.phienLoc;
        $("#kttsd_tbl tbody").html('<tr><td colspan="10" class="kttsd-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        return me.goi(me.ACT.DS, $.extend(me.thamSoNguon(), {
            strDaoTao_HeDaoTao_Id: he,
            strDaoTao_KhoaDaoTao_Id: $("#kttsd_Khoa").val() || "",
            strDaoTao_ToChucCT_Id: $("#kttsd_ChuongTrinh").val() || "",
            strDaoTao_HocPhan_Ids: $("#kttsd_HocPhan").val() || "",
            strTuKhoa: $.trim($("#kttsd_TuKhoa").val() || "")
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
        MOI: { ok: true, cls: "kttsd-tt-xanh", txt: "Chưa có — sẽ thêm" },
        KHAC: { ok: true, cls: "kttsd-tt-vang", txt: "Đã có tham số khác" },
        GIONG: { ok: false, cls: "kttsd-tt-xam", txt: "Đã có tham số này" }
    },

    // Ô "Chỉ hiện chương trình chưa có tham số": ẩn các dòng đích đã có tham số giống nguồn (GIONG)
    dsHienThi: function () {
        var ds = this.dtDS || [];
        if (!$("#kttsd_chkChuaCo").is(":checked")) return ds;
        return ds.filter(function (r) { return r.TRANGTHAI != "GIONG"; });
    },
    veBang: function () {
        var me = this;
        var ds = me.dsHienThi();
        var $tb = $("#kttsd_tbl tbody");
        $("#kttsd_chkAll").prop("checked", false);
        if (ds.length == 0 && (me.dtDS || []).length) {
            $tb.html('<tr><td colspan="10" class="kttsd-trong"><i class="fa fa-check-circle"></i> Tất cả ' + me.dtDS.length + ' dòng đích đã có tham số giống nguồn — không còn chương trình nào cần kế thừa. Bỏ tích <b>Chỉ hiện chương trình chưa có tham số</b> để xem.</td></tr>');
            me.capNhatDem();
            return;
        }
        if (!ds.length) {
            $tb.html('<tr><td colspan="10" class="kttsd-trong"><i class="fa fa-filter"></i> Chọn hệ, khóa, chương trình, học phần đích rồi bấm <b>Lọc</b>. Để trống <b>Học phần</b> = kế thừa sang cùng học phần; khi nguồn chỉ có 1 học phần có thể chọn học phần khác để kế thừa sang học phần đó.</td></tr>');
            me.capNhatDem();
            return;
        }
        var h = "";
        ds.forEach(function (r, i) {
            var tt = me.TT[r.TRANGTHAI] || me.TT.MOI;
            if (!tt.ok) delete me.chon[r.ID];
            var chon = !!me.chon[r.ID];
            var dich = r.DICH_ID
                ? me.ts(r.DANHGIA_MA, r.DANHGIA_TEN, r.DICH_XAUDIEUKIEN, r.DICH_MOTA, r.TRANGTHAI == "KHAC")
                : '<span class="kttsd-phu">Chưa có</span>';
            h += '<tr class="' + (chon ? 'kttsd-row-chon' : '') + (tt.ok ? '' : ' kttsd-row-mo') + '">' +
                '<td class="td-center"><input type="checkbox" class="kttsd-chk" data-id="' + me.e(r.ID) + '"' + (chon ? ' checked' : '') + (tt.ok ? '' : ' disabled') + '></td>' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td class="kttsd-cot-nguon"><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b><div class="kttsd-phu">' + me.e(r.DAOTAO_HOCPHAN_TEN) + (r.HOCTRINH ? ' (' + me.e(r.HOCTRINH) + ' TC)' : '') + '</div></td>' +
                '<td class="td-center kttsd-cot-nguon">' + me.e(r.HOCKY ? r.THOIGIAN : "Mọi HK") + '</td>' +
                '<td class="kttsd-cot-nguon">' + me.ts(r.DANHGIA_MA, r.DANHGIA_TEN, r.XAUDIEUKIEN, r.MOTA) + '</td>' +
                '<td class="kttsd-ngan">' + me.e(r.TENHEDAOTAO) + '<div class="kttsd-phu">' + me.e(r.TENKHOA) + '</div></td>' +
                '<td>' + me.e(r.TENCHUONGTRINH) + '<div class="kttsd-phu">Ngành: ' + me.e(r.NGANH_TEN || "—") + '</div>' + me.hpDich(r) + '</td>' +
                '<td>' + dich + '</td>' +
                '<td><span class="kttsd-tt ' + tt.cls + '">' + tt.txt + '</span></td>' +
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
        $("#kttsd_lblDem").html(tatCa ? ('Đã chọn <b>' + n + '</b> / ' + tong + ' dòng' + (an > 0 ? ' <span class="kttsd-phu">(ẩn ' + an + ' dòng đã có tham số giống nguồn)</span>' : '') + (tatCa >= 5000 ? ' (chỉ hiện 5.000 dòng đầu, hãy lọc thêm)' : '')) : '');
        $("#kttsd_btnKeThua").prop("disabled", n == 0).find("span").text("Kế thừa" + (n ? " (" + n + ")" : ""));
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
        $("#kttsd_xnTom").html(
            '<div><b>Từ chương trình nguồn:</b> ' + me.e(r0.TENCHUONGTRINH || me.tenCT()) + (r0.TENKHOA ? ' · ' + me.e(r0.TENHEDAOTAO) + ' · ' + me.e(r0.TENKHOA) + ' · Ngành ' + me.e(r0.NGANH_TEN || "—") : '') + '</div>' +
            '<div>Sẽ kế thừa <b>' + dong.length + '</b> tham số sang <b>' + Object.keys(soCT).length + '</b> chương trình đích' +
            (khac ? ', trong đó <b class="kttsd-chu-vang">' + khac + '</b> dòng đích đã có tham số khác cùng học kỳ và cùng đánh giá.' : '.') + '</div>');
        $("#kttsd_xnGhiDeKhung").toggle(khac > 0);
        $("#kttsd_xnGhiDe").prop("checked", true);
        var h = "";
        dong.forEach(function (r, i) {
            h += '<tr data-tt="' + r.TRANGTHAI + '"><td class="td-center">' + (i + 1) + '</td>' +
                '<td>' + me.e(r.TENHEDAOTAO) + '</td><td>' + me.e(r.TENKHOA) + '</td>' +
                '<td>' + me.e(r.NGANH_TEN || "—") + '</td><td>' + me.e(r.TENCHUONGTRINH) + '</td>' +
                '<td><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b> - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + me.hpDich(r) + '</td>' +
                '<td class="td-center">' + me.e(r.HOCKY ? r.THOIGIAN : "Mọi HK") + '</td>' +
                '<td>' + me.ts(r.DANHGIA_MA, r.DANHGIA_TEN, r.XAUDIEUKIEN, r.MOTA) + '</td>' +
                '<td>' + (r.DICH_ID ? me.ts(r.DANHGIA_MA, r.DANHGIA_TEN, r.DICH_XAUDIEUKIEN, r.DICH_MOTA, true) : '<span class="kttsd-phu">Chưa có</span>') + '</td>' +
                '<td class="kttsd-xn-hd"></td></tr>';
        });
        $("#kttsd_xnBang tbody").html(h);
        me.capNhatXacNhan();
        $("#kttsd_XacNhan").show();
    },

    capNhatXacNhan: function () {
        var ghiDe = $("#kttsd_xnGhiDe").is(":checked");
        var soLam = 0;
        $("#kttsd_xnBang tbody tr").each(function () {
            var tt = $(this).data("tt"), $hd = $(this).find(".kttsd-xn-hd");
            if (tt == "KHAC") {
                $hd.html(ghiDe ? '<span class="kttsd-tt kttsd-tt-vang">Ghi đè</span>' : '<span class="kttsd-tt kttsd-tt-xam">Bỏ qua</span>');
                $(this).toggleClass("kttsd-row-mo", !ghiDe);
                if (ghiDe) soLam++;
            } else { $hd.html('<span class="kttsd-tt kttsd-tt-xanh">Thêm mới</span>'); soLam++; }
        });
        $("#kttsd_xnDongY").prop("disabled", soLam == 0).find("span").text("Đồng ý, thực hiện kế thừa (" + soLam + ")");
    },

    thucHien: function () {
        var me = this;
        var ids = (me.dongXN || []).map(function (r) { return r.ID; });
        var ghiDe = $("#kttsd_xnGhiDe").is(":checked") ? "1" : "0";
        var $btn = $("#kttsd_xnDongY").prop("disabled", true);
        $btn.find("i").attr("class", "fa fa-spinner fa-spin");
        me.goi(me.ACT.KETHUA, { strCapKeThua: ids.join(","), strGhiDe: ghiDe }).then(function (kq) {
            $("#kttsd_XacNhan").hide();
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
        var ten = { THEM: "Đã thêm", GHIDE: "Đã ghi đè", TRUNG: "Đã có (trùng)", KHAC: "Có tham số khác, chưa ghi đè", KHONGTHUOCCT: "Học phần không thuộc CT đích", LOI: "Lỗi" };
        var cls = { THEM: "kttsd-tt-xanh", GHIDE: "kttsd-tt-xanh", TRUNG: "kttsd-tt-xam", KHAC: "kttsd-tt-vang", KHONGTHUOCCT: "kttsd-tt-xam", LOI: "kttsd-tt-do" };
        var dem = {};
        kq.forEach(function (r) { dem[r.KETQUA] = (dem[r.KETQUA] || 0) + 1; });
        var h = '<div class="kttsd-kq-tom"><b>Kết quả:</b>&nbsp;';
        Object.keys(dem).forEach(function (k) { h += '<span class="kttsd-tt ' + (cls[k] || '') + '">' + (ten[k] || k) + ': <b>' + dem[k] + '</b></span>'; });
        h += '<a href="javascript:void(0)" class="kttsd-kq-dong" onclick="$(\'#kttsd_KetQua\').slideUp()">Ẩn</a></div>';
        var loi = kq.filter(function (r) { return ["THEM", "GHIDE", "TRUNG"].indexOf(r.KETQUA) < 0; });
        if (loi.length) {
            h += '<table class="table table-bordered kttsd-kq-bang"><thead><tr><th>Chương trình</th><th>Học phần</th><th>Học kỳ</th><th>Tham số</th><th>Kết quả</th></tr></thead><tbody>';
            loi.forEach(function (r) {
                h += '<tr><td>' + me.e(r.TENCHUONGTRINH) + '</td><td>' + me.e(r.DAOTAO_HOCPHAN_MA) + ' - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + '</td><td>' + me.e(r.THOIGIAN) + '</td><td>' + me.ts(r.DANHGIA_MA, r.DANHGIA_TEN, r.XAUDIEUKIEN) + '</td><td><span class="kttsd-tt ' + (cls[r.KETQUA] || '') + '">' + (ten[r.KETQUA] || r.KETQUA) + '</span>' + (r.THONGDIEP && r.KETQUA == "LOI" ? '<div class="kttsd-phu">' + me.e(r.THONGDIEP) + '</div>' : '') + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        $("#kttsd_KetQua").html(h).slideDown();
    },

    /* ---------- giao diện ---------- */
    ganModal: function () {
        if ($("#myModal_KeThuaTSDGHP").length) return;
        var h = '' +
            '<div class="modal fade" id="myModal_KeThuaTSDGHP" role="dialog" aria-hidden="true">' +
            '<div class="modal-dialog kttsd-dialog"><div class="modal-content">' +
            '<div class="modal-header">' +
            '<h4 class="modal-title"><i class="fa fa-arrows"></i> Kế thừa tham số đánh giá học phần sang chương trình khác</h4>' +
            '<a href="javascript:void(0)" class="kttsd-dong-x" title="Đóng">&times;</a>' +
            '<div class="kttsd-dich">Từ chương trình: <b id="kttsd_lblCT"></b> · <span id="kttsd_lblHPNguon"></span>' +
            '<label id="kttsd_chkChiHPKhung" class="kttsd-chihp"><input type="checkbox" id="kttsd_chkChiHP"> Chỉ học phần đang chọn: <b id="kttsd_lblChiHP"></b> (bỏ tích = tất cả học phần)</label></div></div>' +
            '<div class="modal-body">' +
            '<div id="kttsd_Nguon" class="kttsd-nguon"></div>' +
            '<div class="kttsd-loc">' +
            '<div class="kttsd-o"><label>Hệ đào tạo</label><select id="kttsd_He" class="select-opt"></select></div>' +
            '<div class="kttsd-o"><label>Khóa đào tạo</label><select id="kttsd_Khoa" class="select-opt"></select></div>' +
            '<div class="kttsd-o kttsd-o-rong"><label>Chương trình đích</label><select id="kttsd_ChuongTrinh" class="select-opt"></select></div>' +
            '<div class="kttsd-o kttsd-o-rong"><label>Học phần</label><select id="kttsd_HocPhan" class="select-opt"></select></div>' +
            '<div class="kttsd-o"><label>Từ khóa</label><input type="text" id="kttsd_TuKhoa" class="form-control" placeholder="Mã/tên HP, CT, đánh giá, xâu ĐK"></div>' +
            '<div class="kttsd-o kttsd-o-nut"><a id="kttsd_btnLoc" class="btn btn-primary"><i class="fa fa-search"></i> Lọc</a></div>' +
            '<label class="kttsd-o kttsd-o-chk"><input type="checkbox" id="kttsd_chkChuaCo" checked> Chỉ hiện chương trình chưa có tham số <span class="kttsd-phu">(ẩn dòng đích đã có tham số giống nguồn)</span></label>' +
            '</div>' +
            '<div id="kttsd_KetQua" class="kttsd-kq" style="display:none"></div>' +
            '<div class="kttsd-bang-khung"><table id="kttsd_tbl" class="table table-hover table-bordered"><thead><tr>' +
            '<th class="td-center" style="width:34px"><input type="checkbox" id="kttsd_chkAll" title="Chọn tất cả dòng kế thừa được"></th>' +
            '<th class="td-center" style="width:44px">Stt</th>' +
            '<th class="kttsd-cot-nguon">Học phần nguồn</th><th class="td-center kttsd-cot-nguon">Học kỳ</th><th class="kttsd-cot-nguon">Tham số nguồn (sẽ kế thừa)</th>' +
            '<th>Hệ / Khóa đích</th><th>Chương trình / Ngành đích</th><th>Tham số đích cùng học kỳ, đánh giá</th><th>Trạng thái</th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '</div>' +
            '<div class="modal-footer kttsd-footer">' +
            '<span id="kttsd_lblDem" class="kttsd-dem"></span>' +
            '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button>' +
            '<button type="button" id="kttsd_btnKeThua" class="btn btn-success" disabled><i class="fa fa-arrows"></i> <span>Kế thừa</span></button>' +
            '</div>' +
            '<div id="kttsd_XacNhan" class="kttsd-xn" style="display:none"><div class="kttsd-xn-hop">' +
            '<div class="kttsd-xn-dau"><h4><i class="fa fa-question-circle"></i> Xác nhận kế thừa tham số đánh giá</h4><a href="javascript:void(0)" id="kttsd_xnDong" class="kttsd-xn-x" title="Đóng">&times;</a></div>' +
            '<div class="kttsd-xn-than"><div id="kttsd_xnTom" class="kttsd-xn-tom"></div>' +
            '<label id="kttsd_xnGhiDeKhung" class="kttsd-canh"><input type="checkbox" id="kttsd_xnGhiDe" checked> Ghi đè các dòng đích đã có tham số khác cùng học kỳ, cùng đánh giá (bỏ tích = giữ nguyên tham số đích, bỏ qua các dòng này)</label>' +
            '<div class="kttsd-bang-khung kttsd-xn-bang"><table id="kttsd_xnBang" class="table table-bordered table-condensed"><thead><tr>' +
            '<th class="td-center">Stt</th><th>Hệ</th><th>Khóa</th><th>Ngành</th><th>Chương trình đích</th><th>Học phần</th><th class="td-center">Học kỳ</th>' +
            '<th>Tham số nguồn sẽ kế thừa</th><th>Tham số đích hiện có</th><th>Thực hiện</th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '<div class="kttsd-xn-hoi">Bạn có chắc chắn thực hiện kế thừa không?</div></div>' +
            '<div class="kttsd-xn-chan"><button type="button" class="btn btn-default" id="kttsd_xnHuy"><i class="fa fa-times-circle"></i> Hủy</button>' +
            '<button type="button" class="btn btn-success" id="kttsd_xnDongY"><i class="fa fa-check"></i> <span>Đồng ý, thực hiện kế thừa</span></button></div>' +
            '</div></div>' +
            '</div></div></div>';
        $("body").append(h);
        $("#myModal_KeThuaTSDGHP select.select-opt").select2({ dropdownParent: $("#myModal_KeThuaTSDGHP"), width: "100%" });
    },

    ganCss: function () {
        if (document.getElementById("kttsd-css")) return;
        var css = '' +
            '#myModal_KeThuaTSDGHP .kttsd-dialog{width:96%;max-width:1400px}' +
            '#myModal_KeThuaTSDGHP .modal-header{border-bottom:1px solid #e5e7eb;flex-wrap:wrap}' +
            '#myModal_KeThuaTSDGHP .modal-header .modal-title{flex:1 1 auto;position:static;margin:0}' +
            '#myModal_KeThuaTSDGHP .kttsd-dong-x{order:2;font-size:26px;line-height:1;color:#fff;opacity:.85;text-decoration:none;padding:0 4px;margin-left:8px}' +
            '#myModal_KeThuaTSDGHP .kttsd-dong-x:hover{opacity:1}' +
            '#myModal_KeThuaTSDGHP .modal-header .kttsd-dich{flex:0 0 100%;order:3}' +
            '#myModal_KeThuaTSDGHP .modal-title{font-weight:600}' +
            '#myModal_KeThuaTSDGHP .kttsd-dich{margin-top:4px;font-size:13px;opacity:.9}' +
            '#myModal_KeThuaTSDGHP .kttsd-dich b{font-weight:700}' +
            '#myModal_KeThuaTSDGHP .kttsd-loc{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px 12px;align-items:end;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-bottom:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-o-rong{grid-column:span 2}' +
            '#myModal_KeThuaTSDGHP .kttsd-o label{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px}' +
            '#myModal_KeThuaTSDGHP .kttsd-o-nut .btn{width:100%;height:34px}' +
            '#myModal_KeThuaTSDGHP .kttsd-o-chk{grid-column:span 3;display:flex;align-items:center;gap:6px;font-weight:600;font-size:13px;color:#334155;margin:0;height:34px;cursor:pointer}' +
            '#myModal_KeThuaTSDGHP .kttsd-o-chk input{margin:0}' +
            '#myModal_KeThuaTSDGHP .kttsd-bang-khung{max-height:52vh;overflow:auto;border:1px solid #e5e7eb;border-radius:8px}' +
            '#myModal_KeThuaTSDGHP #kttsd_tbl{margin:0;font-size:13px}' +
            '#myModal_KeThuaTSDGHP #kttsd_tbl thead th{position:sticky;top:0;background:#f1f5f9;color:#334155;z-index:1;white-space:nowrap;vertical-align:middle}' +
            '#myModal_KeThuaTSDGHP #kttsd_tbl td{vertical-align:middle}' +
            '#myModal_KeThuaTSDGHP .kttsd-phu{font-size:12px;color:#64748b}' +
            '#myModal_KeThuaTSDGHP .kttsd-ct{font-family:Consolas,monospace;font-size:12px;color:#0f172a;background:#f1f5f9;border-radius:4px;padding:1px 5px;word-break:break-all}' +
            '#myModal_KeThuaTSDGHP .kttsd-ct-khac{background:#fef3c7;color:#92400e}' +
            '#myModal_KeThuaTSDGHP .kttsd-row-chon td{background:#eff6ff !important}' +
            '#myModal_KeThuaTSDGHP .kttsd-row-mo td{color:#94a3b8}' +
            '#myModal_KeThuaTSDGHP .kttsd-trong{text-align:center;color:#64748b;padding:28px !important}' +
            '#myModal_KeThuaTSDGHP .kttsd-tt{display:inline-block;border-radius:10px;padding:2px 8px;font-size:12px;white-space:nowrap;margin:2px 4px 2px 0}' +
            '#myModal_KeThuaTSDGHP .kttsd-tt-xanh{background:#dcfce7;color:#166534}' +
            '#myModal_KeThuaTSDGHP .kttsd-tt-vang{background:#fef9c3;color:#854d0e}' +
            '#myModal_KeThuaTSDGHP .kttsd-tt-xam{background:#f1f5f9;color:#64748b}' +
            '#myModal_KeThuaTSDGHP .kttsd-tt-do{background:#fee2e2;color:#991b1b}' +
            '#myModal_KeThuaTSDGHP .kttsd-kq{border:1px solid #bbf7d0;background:#f0fdf4;border-radius:8px;padding:10px 12px;margin-bottom:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-kq-tom{display:flex;flex-wrap:wrap;align-items:center}' +
            '#myModal_KeThuaTSDGHP .kttsd-kq-dong{margin-left:auto;font-size:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-kq-bang{margin:8px 0 0;background:#fff;font-size:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px}' +
            '#myModal_KeThuaTSDGHP .kttsd-dem{color:#475569;font-size:13px;margin-right:auto}' +
            '#myModal_KeThuaTSDGHP .modal-content{position:relative}' +
            // Vừa khung màn hình: header/footer luôn hiện, phần thân tự cuộn (màn hình thấp, zoom trình duyệt)
            '#myModal_KeThuaTSDGHP{overflow-y:auto !important}' +
            '#myModal_KeThuaTSDGHP .kttsd-dialog{margin:10px auto}' +
            '#myModal_KeThuaTSDGHP .modal-content{max-height:calc(100vh - 20px);display:flex;flex-direction:column}' +
            '#myModal_KeThuaTSDGHP .modal-content>.modal-header,#myModal_KeThuaTSDGHP .modal-content>.modal-footer{flex:0 0 auto}' +
            '#myModal_KeThuaTSDGHP .modal-content>.modal-body{flex:1 1 auto;min-height:0;overflow-y:auto}' +
            '#myModal_KeThuaTSDGHP #kttsd_tbl thead th,#myModal_KeThuaTSDGHP .kttsd-xn-bang thead th{background-color:#f1f5f9 !important;z-index:5 !important;box-shadow:inset 0 -1px 0 #cbd5e1}' +
            '#myModal_KeThuaTSDGHP .kttsd-nguon-bang thead th{background-color:#dbeafe !important;z-index:5 !important}' +
            '#myModal_KeThuaTSDGHP .kttsd-nguon{border:1px solid #bfdbfe;background:#eff6ff;border-radius:8px;padding:10px 12px;margin-bottom:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-nguon-dau{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:13px;margin-bottom:8px}' +
            '#myModal_KeThuaTSDGHP .kttsd-nhan{background:#2563eb;color:#fff;border-radius:4px;padding:1px 8px;font-size:11px;font-weight:700;letter-spacing:.5px}' +
            '#myModal_KeThuaTSDGHP .kttsd-nguon-bang{max-height:170px;overflow:auto;background:#fff;border-radius:6px}' +
            '#myModal_KeThuaTSDGHP .kttsd-nguon-bang table{margin:0;font-size:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-nguon-bang thead th{position:sticky;top:0;background:#dbeafe;z-index:1}' +
            '#myModal_KeThuaTSDGHP #kttsd_tbl th.kttsd-cot-nguon{background:#dbeafe}' +
            '#myModal_KeThuaTSDGHP #kttsd_tbl td.kttsd-cot-nguon{background:#f8fbff}' +
            '#myModal_KeThuaTSDGHP .kttsd-canh{display:block;font-weight:normal;background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:6px;padding:8px 10px;margin:8px 0;font-size:13px}' +
            '#myModal_KeThuaTSDGHP .kttsd-canh input{margin-right:6px}' +
            '#myModal_KeThuaTSDGHP .kttsd-chu-vang{color:#b45309}' +
            '#myModal_KeThuaTSDGHP .kttsd-hpdich{margin-top:3px;font-size:12px;color:#b45309;background:#fff7ed;border-radius:4px;padding:2px 6px;display:inline-block}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn{position:absolute;inset:0;background:rgba(15,23,42,.45);z-index:20;display:flex;align-items:flex-start;justify-content:center;padding:24px 16px;border-radius:6px}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-hop{background:#fff;border-radius:8px;box-shadow:0 20px 40px rgba(0,0,0,.25);width:100%;max-width:1250px;max-height:100%;display:flex;flex-direction:column}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-dau{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #e5e7eb}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-dau h4{margin:0;font-weight:600}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-x{font-size:26px;line-height:1;color:#64748b;text-decoration:none;padding:0 4px}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-x:hover{color:#0f172a}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-than{padding:12px 16px;overflow:auto}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-tom{font-size:13px;line-height:1.7}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-bang{max-height:45vh}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-bang table{margin:0;font-size:12px}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-bang thead th{position:sticky;top:0;background:#f1f5f9;z-index:1}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-hoi{margin-top:12px;font-size:15px;font-weight:600;color:#0f172a}' +
            '#myModal_KeThuaTSDGHP .kttsd-xn-chan{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #e5e7eb}' +
            '#myModal_KeThuaTSDGHP .kttsd-dg{display:inline-block;font-size:11px;font-weight:700;color:#1e40af;background:#dbeafe;border-radius:4px;padding:1px 6px;margin-right:2px}' +
            '#myModal_KeThuaTSDGHP .kttsd-chihp{display:block;margin:6px 0 0;font-weight:normal;font-size:13px}' +
            '#myModal_KeThuaTSDGHP .kttsd-chihp input{margin-right:6px}' +
            '.aps-thamsodanhgiaketquaapdung #btnKeThuaKhac_ThamSoDGHP{width:100%;margin-top:8px}';
        $("<style id='kttsd-css'>" + css + "</style>").appendTo("head");
    }
};
