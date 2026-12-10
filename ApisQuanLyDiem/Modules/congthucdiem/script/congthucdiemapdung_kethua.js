/*----------------------------------------------
--Author: AICREATE
--Date of created: 10/12/2026
--Note: Công thức điểm áp dụng - tab 2: kế thừa công thức điểm áp dụng đến học phần
--      từ chương trình khác (lọc hệ, khóa, chương trình, học phần) sang chương trình đang chọn.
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
    iLan: 0,

    init: function () {
        var me = this;
        // Trang nạp lại (chuyển màn rồi quay lại): modal + sự kiện đã gắn ở lần trước thì không gắn lại
        if (window.__ktctdDaGan) return;
        window.__ktctdDaGan = true;
        me.ganCss();
        me.ganModal();
        $(document).on("click", "#btnKeThuaKhac_CongThucDiemHP", function () { me.mo(); });
        $("#ktctd_He").on("change", function () {
            me.napBoLoc("KHOA", "#ktctd_Khoa", "Tất cả khóa", true);
            me.datRong("#ktctd_ChuongTrinh", "Tất cả chương trình");
            me.datRong("#ktctd_HocPhan", "Tất cả học phần");
            me.capNhatKhoa();
        });
        $("#ktctd_Khoa").on("change", function () {
            me.napBoLoc("CHUONGTRINH", "#ktctd_ChuongTrinh", "Tất cả chương trình");
            me.datRong("#ktctd_HocPhan", "Tất cả học phần");
            me.capNhatKhoa();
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
        $("input[name='ktctd_Dich']").on("change", function () { me.veBang(); });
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
        $("#ktctd_Khoa").prop("disabled", !coHe);
        $("#ktctd_ChuongTrinh").prop("disabled", !coHe);
        $("#ktctd_HocPhan").prop("disabled", !coHe);
    },
    tenHP: function () {
        var cha = this.cha();
        var hp = (cha.dtHocPhanChuongTrinh || []).find(function (x) { return x.DAOTAO_HOCPHAN_ID == cha.strHocPhan_Id; });
        return hp ? ((hp.DAOTAO_HOCPHAN_MA ? hp.DAOTAO_HOCPHAN_MA + " - " : "") + hp.DAOTAO_HOCPHAN_TEN) : "";
    },
    tenCT: function () {
        var cha = this.cha();
        var ct = (cha.dtChuongTrinh || []).find(function (x) { return x.ID == cha.strChuongTrinh_Id; });
        return ct ? ((ct.MACHUONGTRINH ? ct.MACHUONGTRINH + " - " : "") + ct.TENCHUONGTRINH) : "";
    },
    cheDoDich: function () { return $("input[name='ktctd_Dich']:checked").val() || "CUNGHP"; },

    /* ---------- mở popup ---------- */
    mo: function () {
        var me = this;
        var cha = me.cha();
        if (!cha.strChuongTrinh_Id) { edu.system.alert("Vui lòng chọn chương trình đào tạo (cột trái) trước khi kế thừa."); return; }
        me.dtDS = []; me.chon = {};
        $("#ktctd_lblCT").text(me.tenCT() || "đang chọn");
        var tenHP = me.tenHP();
        if (tenHP) {
            $("#ktctd_lblHP").text(tenHP);
            $("#ktctd_dichHP").prop("disabled", false).closest("label").removeClass("ktctd-mo");
        } else {
            $("#ktctd_lblHP").text("(chưa chọn học phần)");
            $("#ktctd_dichHP").prop("disabled", true).closest("label").addClass("ktctd-mo");
        }
        $("#ktctd_dichCung").prop("checked", true);
        $("#ktctd_TuKhoa").val("");
        $("#ktctd_KetQua").hide().html("");
        me.veBang();
        $("#myModal_KeThuaCTDHP").modal("show");
        me.napBoLoc("HE", "#ktctd_He", "-- Chọn hệ đào tạo --").then(function () {
            var he = $("#dropSearch_HeDaoTao").val();
            if (he && $("#ktctd_He option[value='" + he + "']").length) {
                $("#ktctd_He").val(he).trigger("change.select2");
                me.napBoLoc("KHOA", "#ktctd_Khoa", "Tất cả khóa", true).then(function () {
                    var kh = $("#dropSearch_KhoaHoc").val();
                    if (kh && $("#ktctd_Khoa option[value='" + kh + "']").length) {
                        $("#ktctd_Khoa").val(kh).trigger("change.select2");
                        me.napBoLoc("CHUONGTRINH", "#ktctd_ChuongTrinh", "Tất cả chương trình");
                    }
                });
            } else {
                me.datRong("#ktctd_Khoa", "Tất cả khóa");
            }
            me.datRong("#ktctd_ChuongTrinh", "Tất cả chương trình");
            me.datRong("#ktctd_HocPhan", "Tất cả học phần");
            me.capNhatKhoa();
        });
    },

    napBoLoc: function (loai, sel, tieuDe, khoaSapGiam) {
        var me = this;
        var lan = ++me.iLan;
        var thamSo = {
            strLoai: loai,
            strDaoTao_HeDaoTao_Id: loai == "HE" ? "" : ($("#ktctd_He").val() || ""),
            strDaoTao_KhoaDaoTao_Id: (loai == "HE" || loai == "KHOA") ? "" : ($("#ktctd_Khoa").val() || ""),
            strDaoTao_ToChucCT_Id: loai == "HOCPHAN" ? ($("#ktctd_ChuongTrinh").val() || "") : ""
        };
        if (loai != "HE" && !thamSo.strDaoTao_HeDaoTao_Id) { me.datRong(sel, tieuDe); return Promise.resolve(); }
        $(sel).html('<option value="">Đang tải…</option>');
        return me.goi(me.ACT.BOLOC, thamSo).then(function (ds) {
            var h = '<option value="">' + me.e(tieuDe) + '</option>';
            (ds || []).forEach(function (r) {
                h += '<option value="' + me.e(r.ID) + '">' + me.e((r.MA ? r.MA + " - " : "") + (r.TEN || "")) + ' (' + (r.SOLUONG || 0) + ')</option>';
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
        if (!he) { edu.system.alert("Chọn hệ đào tạo trước khi lọc."); return; }
        me.chon = {};
        $("#ktctd_KetQua").hide().html("");
        $("#ktctd_tbl tbody").html('<tr><td colspan="11" class="ktctd-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        var hp = $("#ktctd_HocPhan").val() || "";
        me.goi(me.ACT.DS, {
            strDaoTao_HeDaoTao_Id: he,
            strDaoTao_KhoaDaoTao_Id: $("#ktctd_Khoa").val() || "",
            strDaoTao_ToChucCT_Id: $("#ktctd_ChuongTrinh").val() || "",
            strDaoTao_HocPhan_Ids: hp,
            strTuKhoa: $.trim($("#ktctd_TuKhoa").val() || ""),
            strDaoTao_ToChucCT_Dich_Id: me.cha().strChuongTrinh_Id
        }).then(function (ds) {
            me.dtDS = ds || [];
            me.veBang();
        }).catch(function (er) {
            me.dtDS = [];
            me.veBang();
            edu.system.alert("Không lấy được danh sách công thức: " + er.message, "w");
        });
    },

    trangThai: function (r) {
        var cha = this.cha();
        if (this.cheDoDich() == "HPDANGCHON") {
            if (r.DAOTAO_TOCHUCCHUONGTRINH_ID == cha.strChuongTrinh_Id && r.DAOTAO_HOCPHAN_ID == cha.strHocPhan_Id)
                return { ok: false, cls: "ktctd-tt-xam", txt: "Chính là học phần đích" };
            return { ok: true, cls: "ktctd-tt-xanh", txt: "Vào học phần đang chọn" };
        }
        if (r.DAOTAO_TOCHUCCHUONGTRINH_ID == cha.strChuongTrinh_Id)
            return { ok: false, cls: "ktctd-tt-xam", txt: "Thuộc chương trình đích" };
        if (!(r.COTRONGCTDICH > 0)) return { ok: false, cls: "ktctd-tt-xam", txt: "CT đích không có học phần" };
        if (r.DACOTRONGDICH > 0) return { ok: true, cls: "ktctd-tt-vang", txt: "Đích đã có cùng học kỳ" };
        return { ok: true, cls: "ktctd-tt-xanh", txt: "Kế thừa được" };
    },

    veBang: function () {
        var me = this;
        var ds = me.dtDS || [];
        var $tb = $("#ktctd_tbl tbody");
        $("#ktctd_chkAll").prop("checked", false);
        if (!ds.length) {
            $tb.html('<tr><td colspan="11" class="ktctd-trong"><i class="fa fa-filter"></i> Chọn hệ, khóa, chương trình, học phần rồi bấm <b>Lọc</b> để xem công thức điểm đã khai.</td></tr>');
            me.capNhatDem();
            return;
        }
        var h = "";
        ds.forEach(function (r, i) {
            var tt = me.trangThai(r);
            if (!tt.ok) delete me.chon[r.ID];
            var chon = !!me.chon[r.ID];
            h += '<tr class="' + (chon ? 'ktctd-row-chon' : '') + (tt.ok ? '' : ' ktctd-row-mo') + '">' +
                '<td class="td-center"><input type="checkbox" class="ktctd-chk" data-id="' + me.e(r.ID) + '"' + (chon ? ' checked' : '') + (tt.ok ? '' : ' disabled') + '></td>' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td>' + me.e(r.TENHEDAOTAO) + '<div class="ktctd-phu">' + me.e(r.TENKHOA) + '</div></td>' +
                '<td><b>' + me.e(r.MACHUONGTRINH) + '</b><div class="ktctd-phu">' + me.e(r.TENCHUONGTRINH) + '</div></td>' +
                '<td><b>' + me.e(r.DAOTAO_HOCPHAN_MA) + '</b><div class="ktctd-phu">' + me.e(r.DAOTAO_HOCPHAN_TEN) + (r.HOCTRINH ? ' (' + me.e(r.HOCTRINH) + ' TC)' : '') + '</div></td>' +
                '<td><span class="ktctd-ct">' + me.e(r.XAUCONGTHUC) + '</span>' + (r.DIEM_CONGTHUCDIEM_TEN && r.DIEM_CONGTHUCDIEM_TEN != r.XAUCONGTHUC ? '<div class="ktctd-phu">' + me.e(r.DIEM_CONGTHUCDIEM_TEN) + '</div>' : '') + '</td>' +
                '<td>' + me.e(r.DIEM_THANHPHANDIEM_TEN) + '</td>' +
                '<td class="td-center">' + me.e(r.THOIGIAN && r.HOCKY ? r.THOIGIAN : "") + '</td>' +
                '<td class="td-center">' + (r.TONGHOPKHIDUDIEMTHANHPHAN == 1 ? 'Đủ điểm TP' : 'Có điểm bất kỳ') + '</td>' +
                '<td class="td-center">' + me.e(r.SOTHANHPHANDIEMTOITHIEU) + '</td>' +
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
        var cha = me.cha();
        var ids = Object.keys(me.chon);
        if (!ids.length) { edu.system.alert("Vui lòng chọn dòng công thức cần kế thừa."); return; }
        var cheDo = me.cheDoDich();
        var dichHP = cheDo == "HPDANGCHON" ? cha.strHocPhan_Id : "";
        var moTa = cheDo == "HPDANGCHON" ? ('học phần <b>' + me.e(me.tenHP()) + '</b>') : 'cùng học phần';
        if (!confirm("Kế thừa " + ids.length + " dòng công thức điểm sang chương trình " + me.tenCT() + " (" + $("<div>").html(moTa).text() + ")?\nDòng đích đã có công thức cùng học kỳ sẽ được giữ nguyên, không ghi đè.")) return;
        var $btn = $("#ktctd_btnKeThua").prop("disabled", true);
        $btn.find("i").attr("class", "fa fa-spinner fa-spin");
        me.goi(me.ACT.KETHUA, {
            strDiem_CTD_ApDung_Ids: ids.join(","),
            strDaoTao_ToChucCT_Dich_Id: cha.strChuongTrinh_Id,
            strDaoTao_HocPhan_Dich_Id: dichHP
        }).then(function (kq) {
            me.hienKetQua(kq || []);
            me.chon = {};
            me.loc();
            if (cha.strHocPhan_Id && typeof cha.getList_CongThucDiem_HocPhan === "function") cha.getList_CongThucDiem_HocPhan();
        }).catch(function (er) {
            edu.system.alert("Kế thừa không thành công: " + er.message, "w");
        }).then(function () {
            $btn.find("i").attr("class", "fa fa-arrows");
            me.capNhatDem();
        });
    },

    hienKetQua: function (kq) {
        var me = this;
        var ten = { THEM: "Đã thêm", TRUNG: "Đã có (trùng)", KHAC: "Đích có công thức khác cùng học kỳ", KHONGTHUOCCT: "Học phần không thuộc CT đích", LOI: "Lỗi" };
        var cls = { THEM: "ktctd-tt-xanh", TRUNG: "ktctd-tt-xam", KHAC: "ktctd-tt-vang", KHONGTHUOCCT: "ktctd-tt-xam", LOI: "ktctd-tt-do" };
        var dem = {};
        kq.forEach(function (r) { dem[r.KETQUA] = (dem[r.KETQUA] || 0) + 1; });
        var h = '<div class="ktctd-kq-tom">';
        Object.keys(dem).forEach(function (k) { h += '<span class="ktctd-tt ' + (cls[k] || '') + '">' + (ten[k] || k) + ': <b>' + dem[k] + '</b></span>'; });
        h += '<a href="javascript:void(0)" class="ktctd-kq-dong" onclick="$(\'#ktctd_KetQua\').slideUp()">Ẩn</a></div>';
        var loi = kq.filter(function (r) { return r.KETQUA != "THEM" && r.KETQUA != "TRUNG"; });
        if (loi.length) {
            h += '<table class="table table-bordered ktctd-kq-bang"><thead><tr><th>Học phần</th><th>Công thức</th><th>Học kỳ</th><th>Kết quả</th></tr></thead><tbody>';
            loi.forEach(function (r) {
                h += '<tr><td>' + me.e(r.DAOTAO_HOCPHAN_MA) + ' - ' + me.e(r.DAOTAO_HOCPHAN_TEN) + '</td><td>' + me.e(r.DIEM_CONGTHUCDIEM_TEN || r.DIEM_CONGTHUCDIEM_MA) + '</td><td>' + me.e(r.THOIGIAN) + '</td><td><span class="ktctd-tt ' + (cls[r.KETQUA] || '') + '">' + (ten[r.KETQUA] || r.KETQUA) + '</span>' + (r.KETQUA == "LOI" && r.THONGDIEP ? '<div class="ktctd-phu">' + me.e(r.THONGDIEP) + '</div>' : '') + '</td></tr>';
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
            '<h4 class="modal-title"><i class="fa fa-arrows"></i> Kế thừa công thức điểm học phần từ chương trình khác</h4>' +
            '<div class="ktctd-dich">Sang chương trình: <b id="ktctd_lblCT"></b></div></div>' +
            '<div class="modal-body">' +
            '<div class="ktctd-loc">' +
            '<div class="ktctd-o"><label>Hệ đào tạo</label><select id="ktctd_He" class="select-opt"></select></div>' +
            '<div class="ktctd-o"><label>Khóa đào tạo</label><select id="ktctd_Khoa" class="select-opt"></select></div>' +
            '<div class="ktctd-o ktctd-o-rong"><label>Chương trình</label><select id="ktctd_ChuongTrinh" class="select-opt"></select></div>' +
            '<div class="ktctd-o ktctd-o-rong"><label>Học phần</label><select id="ktctd_HocPhan" class="select-opt"></select></div>' +
            '<div class="ktctd-o"><label>Từ khóa</label><input type="text" id="ktctd_TuKhoa" class="form-control" placeholder="Mã/tên HP, CT, công thức"></div>' +
            '<div class="ktctd-o ktctd-o-nut"><a id="ktctd_btnLoc" class="btn btn-primary"><i class="fa fa-search"></i> Lọc</a></div>' +
            '</div>' +
            '<div id="ktctd_KetQua" class="ktctd-kq" style="display:none"></div>' +
            '<div class="ktctd-bang-khung"><table id="ktctd_tbl" class="table table-hover table-bordered"><thead><tr>' +
            '<th class="td-center" style="width:34px"><input type="checkbox" id="ktctd_chkAll" title="Chọn tất cả dòng kế thừa được"></th>' +
            '<th class="td-center" style="width:44px">Stt</th><th>Hệ / Khóa</th><th>Chương trình</th><th>Học phần</th><th>Công thức điểm</th>' +
            '<th>Thành phần</th><th class="td-center">Học kỳ áp dụng</th><th class="td-center">Tổng hợp</th><th class="td-center">Số TP tối thiểu</th><th>Với CT đích</th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '</div>' +
            '<div class="modal-footer ktctd-footer">' +
            '<div class="ktctd-dichchon"><span>Kế thừa vào:</span>' +
            '<label><input type="radio" name="ktctd_Dich" id="ktctd_dichCung" value="CUNGHP" checked> Cùng học phần trong chương trình đang chọn</label>' +
            '<label><input type="radio" name="ktctd_Dich" id="ktctd_dichHP" value="HPDANGCHON"> Học phần đang chọn: <b id="ktctd_lblHP"></b></label>' +
            '</div>' +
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
            '#myModal_KeThuaCTDHP .modal-title{font-weight:600;color:#1f2937}' +
            '#myModal_KeThuaCTDHP .ktctd-dich{margin-top:4px;color:#4b5563;font-size:13px}' +
            '#myModal_KeThuaCTDHP .ktctd-dich b{color:#1d4ed8}' +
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
            '#myModal_KeThuaCTDHP .ktctd-footer{display:flex;flex-wrap:wrap;align-items:center;gap:8px}' +
            '#myModal_KeThuaCTDHP .ktctd-dichchon{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;margin-right:auto;text-align:left;font-size:13px}' +
            '#myModal_KeThuaCTDHP .ktctd-dichchon>span{font-weight:600;color:#334155}' +
            '#myModal_KeThuaCTDHP .ktctd-dichchon label{font-weight:normal;margin:0;cursor:pointer}' +
            '#myModal_KeThuaCTDHP .ktctd-dichchon label.ktctd-mo{color:#94a3b8;cursor:not-allowed}' +
            '#myModal_KeThuaCTDHP .ktctd-dem{color:#475569;font-size:13px;margin-right:8px}' +
            '.aps-congthucdiemapdung #btnKeThuaKhac_CongThucDiemHP{width:100%;margin-top:8px}';
        $("<style id='ktctd-css'>" + css + "</style>").appendTo("head");
    }
};
