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
    chon: {},
    strNguon: "",
    strHPNguon: "",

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
        me.dtDS = []; me.chon = {};
        $("#ktctd_lblCT").text(me.tenCT() || "đang chọn");
        $("#ktctd_lblHPNguon").text(ids.length ? (ids.length + " học phần đang tích") : "tất cả học phần đã khai công thức");
        $("#ktctd_TuKhoa").val("");
        $("#ktctd_KetQua").hide().html("");
        me.veBang();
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

    napBoLoc: function (loai, sel, tieuDe) {
        var me = this;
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
            var h = '<option value="">' + me.e(tieuDe) + '</option>';
            (ds || []).forEach(function (r) {
                var ma = (r.MA && r.MA != r.ID) ? r.MA + " - " : "";
                h += '<option value="' + me.e(r.ID) + '">' + me.e(ma + (r.TEN || "")) + ' (' + (r.SOLUONG || 0) + ' ' + donVi + ')</option>';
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
        $("#ktctd_tbl tbody").html('<tr><td colspan="9" class="ktctd-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        return me.goi(me.ACT.DS, $.extend(me.thamSoNguon(), {
            strDaoTao_HeDaoTao_Id: he,
            strDaoTao_KhoaDaoTao_Id: $("#ktctd_Khoa").val() || "",
            strDaoTao_ToChucCT_Id: $("#ktctd_ChuongTrinh").val() || "",
            strDaoTao_HocPhan_Ids: $("#ktctd_HocPhan").val() || "",
            strTuKhoa: $.trim($("#ktctd_TuKhoa").val() || "")
        })).then(function (ds) {
            me.dtDS = ds || [];
            me.veBang();
        }).catch(function (er) {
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

    veBang: function () {
        var me = this;
        var ds = me.dtDS || [];
        var $tb = $("#ktctd_tbl tbody");
        $("#ktctd_chkAll").prop("checked", false);
        if (!ds.length) {
            $tb.html('<tr><td colspan="9" class="ktctd-trong"><i class="fa fa-filter"></i> Chọn hệ, khóa, chương trình, học phần đích rồi bấm <b>Lọc</b>. Chỉ hiện chương trình có cùng học phần với chương trình nguồn.</td></tr>');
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
                '<td>' + me.e(r.TENHEDAOTAO) + '<div class="ktctd-phu">' + me.e(r.TENKHOA) + '</div></td>' +
                '<td>' + me.e(r.TENCHUONGTRINH) + '</td>' +
                '<td><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b><div class="ktctd-phu">' + me.e(r.DAOTAO_HOCPHAN_TEN) + (r.HOCTRINH ? ' (' + me.e(r.HOCTRINH) + ' TC)' : '') + '</div></td>' +
                '<td class="td-center">' + me.e(r.HOCKY ? r.THOIGIAN : "") + '</td>' +
                '<td><span class="ktctd-ct">' + me.e(r.XAUCONGTHUC) + '</span>' + (r.DIEM_CONGTHUCDIEM_TEN && r.DIEM_CONGTHUCDIEM_TEN != r.XAUCONGTHUC ? '<div class="ktctd-phu">' + me.e(r.DIEM_CONGTHUCDIEM_TEN) + '</div>' : '') + '<div class="ktctd-phu">' + me.e(r.DIEM_THANHPHANDIEM_TEN) + ' · ' + (r.TONGHOPKHIDUDIEMTHANHPHAN == 1 ? 'đủ điểm TP' : 'có điểm bất kỳ') + ' · tối thiểu ' + me.e(r.SOTHANHPHANDIEMTOITHIEU || 0) + ' TP</div></td>' +
                '<td>' + dich + '</td>' +
                '<td><span class="ktctd-tt ' + tt.cls + '">' + tt.txt + '</span></td>' +
                '</tr>';
        });
        $tb.html(h);
        me.capNhatDem();
    },

    capNhatDem: function () {
        var n = Object.keys(this.chon).length;
        var tong = (this.dtDS || []).length;
        $("#ktctd_lblDem").html(tong ? ('Đã chọn <b>' + n + '</b> / ' + tong + ' dòng' + (tong >= 5000 ? ' (chỉ hiện 5.000 dòng đầu, hãy lọc thêm)' : '')) : '');
        $("#ktctd_btnKeThua").prop("disabled", n == 0).find("span").text("Kế thừa" + (n ? " (" + n + ")" : ""));
    },

    /* ---------- kế thừa ---------- */
    keThua: function () {
        var me = this;
        var ids = Object.keys(me.chon);
        if (!ids.length) { edu.system.alert("Vui lòng chọn dòng cần kế thừa."); return; }
        var khac = (me.dtDS || []).filter(function (r) { return me.chon[r.ID] && r.TRANGTHAI == "KHAC"; });
        var ghiDe = "0";
        if (khac.length) {
            var vd = khac.slice(0, 8).map(function (r) {
                return "- " + r.TENCHUONGTRINH + " / " + r.DAOTAO_HOCPHAN_MA + " (" + r.THOIGIAN + "): " + r.DICH_XAUCONGTHUC + "  →  " + r.XAUCONGTHUC;
            }).join("\n");
            if (!confirm("Có " + khac.length + " dòng đích ĐÃ CÓ công thức khác cùng học kỳ:\n" + vd + (khac.length > 8 ? "\n…" : "") +
                "\n\nĐồng ý ghi đè các dòng này bằng công thức của chương trình nguồn?")) return;
            ghiDe = "1";
        } else if (!confirm("Kế thừa " + ids.length + " dòng công thức điểm từ chương trình " + me.tenCT() + " sang các chương trình đã chọn?")) {
            return;
        }
        var $btn = $("#ktctd_btnKeThua").prop("disabled", true);
        $btn.find("i").attr("class", "fa fa-spinner fa-spin");
        me.goi(me.ACT.KETHUA, { strCapKeThua: ids.join(","), strGhiDe: ghiDe }).then(function (kq) {
            me.chon = {};
            return me.loc().then(function () { me.hienKetQua(kq || []); });
        }).catch(function (er) {
            edu.system.alert("Kế thừa không thành công: " + er.message, "w");
        }).then(function () {
            $btn.find("i").attr("class", "fa fa-arrows");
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
            '<div class="ktctd-loc">' +
            '<div class="ktctd-o"><label>Hệ đào tạo</label><select id="ktctd_He" class="select-opt"></select></div>' +
            '<div class="ktctd-o"><label>Khóa đào tạo</label><select id="ktctd_Khoa" class="select-opt"></select></div>' +
            '<div class="ktctd-o ktctd-o-rong"><label>Chương trình đích</label><select id="ktctd_ChuongTrinh" class="select-opt"></select></div>' +
            '<div class="ktctd-o ktctd-o-rong"><label>Học phần</label><select id="ktctd_HocPhan" class="select-opt"></select></div>' +
            '<div class="ktctd-o"><label>Từ khóa</label><input type="text" id="ktctd_TuKhoa" class="form-control" placeholder="Mã/tên HP, CT, công thức"></div>' +
            '<div class="ktctd-o ktctd-o-nut"><a id="ktctd_btnLoc" class="btn btn-primary"><i class="fa fa-search"></i> Lọc</a></div>' +
            '</div>' +
            '<div id="ktctd_KetQua" class="ktctd-kq" style="display:none"></div>' +
            '<div class="ktctd-bang-khung"><table id="ktctd_tbl" class="table table-hover table-bordered"><thead><tr>' +
            '<th class="td-center" style="width:34px"><input type="checkbox" id="ktctd_chkAll" title="Chọn tất cả dòng kế thừa được"></th>' +
            '<th class="td-center" style="width:44px">Stt</th><th>Hệ / Khóa</th><th>Chương trình đích</th><th>Học phần</th><th class="td-center">Học kỳ</th>' +
            '<th>Công thức kế thừa (nguồn)</th><th>Công thức đích đã có</th><th>Trạng thái</th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '</div>' +
            '<div class="modal-footer ktctd-footer">' +
            '<span id="ktctd_lblDem" class="ktctd-dem"></span>' +
            '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button>' +
            '<button type="button" id="ktctd_btnKeThua" class="btn btn-success" disabled><i class="fa fa-arrows"></i> <span>Kế thừa</span></button>' +
            '</div></div></div></div>';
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
            '.aps-congthucdiemapdung #btnKeThuaKhac_CongThucDiemHP{width:100%;margin-top:8px}';
        $("<style id='ktctd-css'>" + css + "</style>").appendTo("head");
    }
};
