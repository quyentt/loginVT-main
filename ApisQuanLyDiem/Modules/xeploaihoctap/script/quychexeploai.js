/*----------------------------------------------
--Màn: Quy chế xếp loại học tập (QLD.QCXLHT) - 12/12/2026
--  Khai danh sách quy chế (mã, tên, thang điểm, mô tả, trạng thái) và các mức xếp loại của từng quy chế
--  (mức, xâu công thức, thứ tự xét, ghi chú). Màn "Thiết lập tham số xếp loại học tập" chọn quy chế để áp dụng
--  cho khóa / ngành / lớp (nút "Áp dụng quy chế").
--  DB: AICREATE_DIEM_CHUNG [XLHT_QUYCHE] - bảng AICREATE_XLHT_QUYCHE, _CT, _LOG
--  API: D_AICreate_XLHTQuyChe_MH (quanlydiemapi); danh mục học kỳ/xếp loại/từ khóa dùng D_AICreate_XLHTTieuChuan_MH
----------------------------------------------*/
function QuyCheXepLoai() { };
QuyCheXepLoai.prototype = {
    ACT: {
        BOLOC: ["D_AICreate_XLHTTieuChuan_MH/DSA4BRIDLg0uIh4ZDQkV", "AICREATE_DIEM_CHUNG.LayDSBoLoc_XLHT"],
        DS: ["D_AICreate_XLHTQuyChe_MH/DSA4BRIZDQkVHhA0OAIpJAPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_QuyChe"],
        CT: ["D_AICreate_XLHTQuyChe_MH/DSA4BRIZDQkVHhA0OAIpJB4CFQPP", "AICREATE_DIEM_CHUNG.LayDSXLHT_QuyChe_CT"],
        LUU: ["D_AICreate_XLHTQuyChe_MH/AiAxDykgNR4ZDQkVHhA0OAIpJAPP", "AICREATE_DIEM_CHUNG.CapNhat_XLHT_QuyChe"],
        XOA: ["D_AICreate_XLHTQuyChe_MH/GS4gHhkNCRUeEDQ4Aikk", "AICREATE_DIEM_CHUNG.Xoa_XLHT_QuyChe"],
        LUUCT: ["D_AICreate_XLHTQuyChe_MH/AiAxDykgNR4ZDQkVHhA0OAIpJB4CFQPP", "AICREATE_DIEM_CHUNG.CapNhat_XLHT_QuyChe_CT"],
        XOACT: ["D_AICreate_XLHTQuyChe_MH/GS4gHhkNCRUeEDQ4AikkHgIV", "AICREATE_DIEM_CHUNG.Xoa_XLHT_QuyChe_CT"],
        LOG: ["D_AICreate_XLHTQuyChe_MH/DSA4BRIZDQkVHhA0OAIpJB4NLiYP", "AICREATE_DIEM_CHUNG.LayDSXLHT_QuyChe_Log"]
    },
    ds: [],              // danh sách quy chế
    dtXepLoai: [],
    dtTuKhoa: [],
    qc: null,            // quy chế đang chọn (null = đang thêm mới)
    dongXoa: [],         // id dòng CT đã bấm xóa, chờ Lưu
    phien: 0,
    oDangGo: null,

    init: function () {
        var me = this;
        me.ganModal();
        $("#qcxl_TrangThaiLoc").select2({ width: "100%", minimumResultsForSearch: -1 });
        $("#qcxl_btnTim").click(function () { me.napDS(); });
        $("#qcxl_TuKhoa").keypress(function (e) { if (e.which === 13) { e.preventDefault(); me.napDS(); } });
        $("#qcxl_TrangThaiLoc").on("change", function () { me.napDS(); });
        $("#qcxl_ds").on("click", ".xlht-muc", function () { me.chon($(this).data("id")); });
        $("#qcxl_btnThem").click(function () { me.moi(); });
        $("#qcxl_btnXoaQC").click(function () { if ($(this).hasClass("disabled")) { me.bao("Tích ô trước tên các quy chế cần xóa."); return; } me.xoaNhieuQC(); });
        $("#qcxl_chkAllQC").change(function () { var c = this.checked; $("#qcxl_ds .qcxl-chkqc").each(function () { this.checked = c; }); me.demChonQC(); });
        $("#qcxl_ds").on("change", ".qcxl-chkqc", function () { me.demChonQC(); });
        $(document).off(".qcxl");
        $(document).on("click.qcxl", "#qcxl_btnLuu", function () { me.luu(); });
        $(document).on("click.qcxl", "#qcxl_btnLog", function () { me.moLog(); });
        $(document).on("click.qcxl", "#qcxl_btnThemDong", function () { me.themDong(); });
        $(document).on("click.qcxl", "#qcxl_btnThemDu", function () { me.themDuMuc(); });
        $(document).on("click.qcxl", "#qcxl_btnTaiLai", function () { if (me.qc) me.chon(me.qc.ID, true); });
        $(document).on("click.qcxl", "#qcxl_bang .xlht-xoa", function () { me.xoaDong($(this).closest("tr")); });
        $(document).on("change.qcxl", "#qcxl_bang .xlht-chon", function () { me.demChon(); });
        $(document).on("change.qcxl", "#qcxl_bang .xlht-chonAll", function () { $("#qcxl_bang tbody .xlht-chon").prop("checked", this.checked); me.demChon(); });
        $(document).on("click.qcxl", "#qcxl_btnXoaChon", function () { if ($(this).hasClass("disabled")) { me.bao("Tích ô ở cột Xóa của các điều kiện cần xóa."); return; } me.xoaDong($("#qcxl_bang tbody tr[data-id]").filter(function () { return $(this).find(".xlht-chon").is(":checked"); })); });
        $(document).on("focus.qcxl", "#qcxl_bang textarea", function () { me.oDangGo = this; });
        $(document).on("click.qcxl", "#qcxl_tk a", function () { me.chenTuKhoa($(this).data("tk")); });
        $(document).on("input.qcxl change.qcxl", "#qcxl_bang tbody input:not(.xlht-chon), #qcxl_bang tbody textarea, #qcxl_bang tbody select", function () {
            var $tr = $(this).closest("tr"); if (!$tr.hasClass("xlht-moi")) $tr.addClass("xlht-sua");
        });
        $(document).on("input.qcxl change.qcxl", "#qcxl_form input, #qcxl_form textarea, #qcxl_form select", function () { $("#qcxl_form").addClass("da-sua"); });
        me.napNen();
    },

    /* ---------------- tiện ích ---------------- */
    e: function (s) {
        return (s === null || s === undefined) ? "" : String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    bao: function (msg, loai) { edu.system.alert(msg, loai || "w"); },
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
    boLoc: function (loai) {
        return this.goi(this.ACT.BOLOC, { strLoai: loai, strDaoTao_HeDaoTao_Id: "", strDaoTao_KhoaDaoTao_Id: "", strDaoTao_ToChucCT_Id: "", strTuKhoa: "" });
    },
    napNen: function () {
        var me = this;
        me.boLoc("TUKHOA").then(function (ds) { me.dtTuKhoa = ds; me.veTK(); }).catch(function () { });
        // Danh mục mức xếp loại phải có trước khi vẽ lưới
        me.boLoc("XEPLOAI").then(function (ds) { me.dtXepLoai = ds; })
            .catch(function (er) { me.bao("Không lấy được danh mục xếp loại: " + er.message); })
            .then(function () { me.napDS(); });
    },
    coThayDoi: function () {
        return $("#qcxl_form").hasClass("da-sua") || $("#qcxl_bang tbody tr.xlht-moi, #qcxl_bang tbody tr.xlht-sua").length > 0 || this.dongXoa.length > 0;
    },
    hoiBo: function () { return !this.coThayDoi() || confirm("Có thay đổi chưa lưu. Bỏ các thay đổi này?"); },

    /* ---------------- danh sách ---------------- */
    napDS: function (chonId) {
        var me = this, phien = ++me.phien, daChon = {};
        $("#qcxl_ds .qcxl-chkqc:checked").each(function () { daChon[$(this).data("id")] = 1; });
        $("#qcxl_ds").html('<div class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        return me.goi(me.ACT.DS, { strTuKhoa: $.trim($("#qcxl_TuKhoa").val()), strTrangThai: $("#qcxl_TrangThaiLoc").val() || "" }).then(function (ds) {
            if (phien !== me.phien) return;
            me.ds = ds;
            $("#qcxl_lblTong").text(ds.length);
            if (!ds.length) { $("#qcxl_ds").html('<div class="xlht-trong">Chưa có quy chế. Bấm <b>Thêm quy chế</b>.</div>'); }
            else $("#qcxl_ds").html(ds.map(function (x) {
                return '<div class="qcxl-dong"><input type="checkbox" class="qcxl-chkqc" data-id="' + me.e(x.ID) + '"' + (daChon[x.ID] ? ' checked' : '') + ' title="Chọn để xóa">' +
                    '<a class="xlht-muc' + (me.qc && me.qc.ID == x.ID ? ' dang-chon' : '') + '" data-id="' + me.e(x.ID) + '">' +
                    '<div class="xlht-muc-ten"><span>' + me.e(x.TEN) + '</span><span class="xlht-dem' + (Number(x.SODONG) ? ' co' : '') + '" title="Số mức xếp loại">' + me.e(x.SODONG || 0) + '</span></div>' +
                    '<div class="xlht-muc-phu"><span class="xlht-ma">' + me.e(x.MA) + '</span>' + (x.THANGDIEM ? ' · thang ' + me.e(x.THANGDIEM) : '') +
                    (String(x.TRANGTHAI) === "1" ? '' : ' · <span class="xlht-tt xlht-tt-xam">Ngừng dùng</span>') +
                    (Number(x.SOAPDUNG) ? ' · đang áp dụng ' + me.e(x.SOAPDUNG) + ' nơi' : '') + '</div></a></div>';
            }).join(""));
            me.demChonQC();
            if (chonId) me.chon(chonId, true);
            else if (!me.qc && ds.length && !$("#qcxl_phai").data("mo")) me.chon(ds[0].ID, true);
        }).catch(function (er) { if (phien === me.phien) $("#qcxl_ds").html('<div class="xlht-trong">' + me.e(er.message) + '</div>'); });
    },
    chon: function (id, boQuaHoi) {
        var me = this;
        if (!boQuaHoi && !me.hoiBo()) return;
        var q = me.ds.filter(function (x) { return x.ID == id; })[0];
        if (!q) return;
        me.qc = q; me.dongXoa = [];
        $("#qcxl_ds .xlht-muc").removeClass("dang-chon").filter('[data-id="' + id + '"]').addClass("dang-chon");
        me.veKhung(q);
        $("#qcxl_bang tbody").html('<tr><td colspan="6" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        var phien = me.phien;
        me.goi(me.ACT.CT, { strQuyChe_Id: id }).then(function (ds) {
            if (!me.qc || me.qc.ID != id) return;
            $("#qcxl_bang tbody").html("");
            ds.forEach(function (x) { me.themDong(x); });
            if (!ds.length) $("#qcxl_bang tbody").html('<tr class="qcxl-trong"><td colspan="6" class="xlht-trong">Quy chế chưa có mức nào. Bấm <b>Thêm đủ các mức</b> hoặc <b>Thêm dòng</b>.</td></tr>');
            me.danhStt();
        }).catch(function (er) { $("#qcxl_bang tbody").html('<tr><td colspan="6" class="xlht-trong">' + me.e(er.message) + '</td></tr>'); });
    },
    moi: function (nguon) {
        var me = this;
        if (!me.hoiBo()) return;
        me.qc = null; me.dongXoa = [];
        $("#qcxl_ds .xlht-muc").removeClass("dang-chon");
        me.veKhung(nguon ? { MA: nguon.MA + "_SAO", TEN: nguon.TEN + " (bản sao)", THANGDIEM: nguon.THANGDIEM, MOTA: nguon.MOTA, TRANGTHAI: 1, THUTU: "", saoChep: nguon } : { TRANGTHAI: 1, THANGDIEM: "4" });
        $("#qcxl_bang tbody").html('<tr class="qcxl-trong"><td colspan="6" class="xlht-trong">' + (nguon
            ? 'Các mức xếp loại sẽ được chép từ quy chế <b>' + me.e(nguon.TEN) + '</b> khi bấm Lưu.'
            : 'Nhập mã, tên quy chế rồi bấm <b>Lưu</b> trước, sau đó thêm các mức xếp loại.') + '</td></tr>');
        $("#qcxl_Ma").focus();
    },
    demChonQC: function () {
        var n = $("#qcxl_ds .qcxl-chkqc:checked").length, tong = $("#qcxl_ds .qcxl-chkqc").length;
        $("#qcxl_btnXoaQC").toggleClass("disabled", !n).find("span").text(n);
        $("#qcxl_chkAllQC").prop("checked", n > 0 && n === tong);
    },
    veKhung: function (q) {
        var me = this, laMoi = !q.ID;
        $("#qcxl_phai").data("mo", 1);
        var h = '' +
            '<div class="xlht-tieude"><div class="xlht-tieude-chinh">' + (laMoi ? (q.saoChep ? 'Sao chép quy chế' : 'Thêm quy chế mới') : 'Quy chế xếp loại học tập') + '</div>' +
            '<div class="xlht-tieude-ct">' + me.e(q.TEN || "Quy chế mới") + '</div>' +
            (laMoi ? '' : '<div class="xlht-tieude-phu">Cập nhật: ' + me.e(q.NGAYCAPNHAT_HT || "") + (q.NGUOICAPNHAT_TAIKHOAN ? ' · ' + me.e(q.NGUOICAPNHAT_TAIKHOAN) : '') +
                (Number(q.SOAPDUNG) ? ' · đang áp dụng cho ' + me.e(q.SOAPDUNG) + ' khóa / ngành / lớp' : '') + '</div>') + '</div>' +
            '<div class="qcxl-form" id="qcxl_form">' +
            '<div><label>Mã quy chế <span class="qcxl-bb">*</span></label><input type="text" id="qcxl_Ma" class="form-control" maxlength="50" value="' + me.e(q.MA) + '"></div>' +
            '<div class="qcxl-rong2"><label>Tên quy chế <span class="qcxl-bb">*</span></label><input type="text" id="qcxl_Ten" class="form-control" maxlength="500" value="' + me.e(q.TEN) + '"></div>' +
            '<div><label>Thang điểm</label><select id="qcxl_ThangDiem" class="form-control"><option value="">--</option><option value="4">Thang 4</option><option value="10">Thang 10</option></select></div>' +
            '<div><label>Trạng thái</label><select id="qcxl_TrangThai" class="form-control"><option value="1">Đang dùng</option><option value="0">Ngừng dùng</option></select></div>' +
            '<div><label>Thứ tự</label><input type="number" id="qcxl_ThuTu" class="form-control" value="' + me.e(q.THUTU) + '"></div>' +
            '<div class="qcxl-rongall"><label>Mô tả / căn cứ</label><textarea id="qcxl_MoTa" class="form-control" rows="2" maxlength="2000">' + me.e(q.MOTA) + '</textarea></div>' +
            '</div>' +
            '<div class="xlht-tab-noidung">' +
            '<div class="xlht-luoi-dau"><div class="xlht-luoi-ten">Các mức xếp loại <small id="qcxl_lblDem"></small></div>' +
            '<div class="xlht-nut">' +
            (laMoi ? '' : '<a class="btn btn-default" id="qcxl_btnLog" title="Lịch sử thêm / sửa / xóa / áp dụng"><i class="fa fa-history"></i> Lịch sử</a>' +
                '<a class="btn btn-default" id="qcxl_btnTaiLai" title="Tải lại"><i class="fa fa-refresh"></i></a>' +
                '<a class="btn btn-outline-primary" id="qcxl_btnThemDu" title="Thêm 1 dòng cho mỗi mức xếp loại còn thiếu"><i class="fa fa-list-ol"></i> Thêm đủ các mức</a>' +
                '<a class="btn btn-outline-primary" id="qcxl_btnThemDong"><i class="fa fa-plus"></i> Thêm dòng</a>') +
            (laMoi ? '' : '<a class="btn btn-danger disabled" id="qcxl_btnXoaChon" title="Xóa các điều kiện (mức xếp loại) đang tích ở cột Xóa"><i class="fa fa-trash"></i> Xóa điều kiện (<span>0</span>)</a>') +
            '<a class="btn btn-primary" id="qcxl_btnLuu"><i class="fa fa-save"></i> Lưu</a>' +
            '</div></div>' +
            '<div class="xlht-bang-khung"><table class="table table-bordered xlht-bang" id="qcxl_bang"><thead><tr>' +
            '<th style="width:44px">Stt</th><th style="width:170px">Mức xếp loại</th><th>Xâu công thức</th>' +
            '<th style="width:76px" title="Nhỏ xét trước">Thứ tự xét</th><th style="width:260px">Ghi chú</th><th style="width:64px" class="qcxl-th-xoa">Xóa<br/><input type="checkbox" class="xlht-chonAll" title="Chọn tất cả điều kiện"></th>' +
            '</tr></thead><tbody></tbody></table></div>' +
            '<div class="xlht-tk" id="qcxl_tk"></div>' +
            '</div>';
        $("#qcxl_phai").html(h);
        $("#qcxl_ThangDiem").val(q.THANGDIEM == null ? "" : String(q.THANGDIEM));
        $("#qcxl_TrangThai").val(String(q.TRANGTHAI) === "0" ? "0" : "1");
        $("#qcxl_form").removeClass("da-sua").data("saoChep", q.saoChep ? q.saoChep.ID : "");
        me.veTK();
    },
    veTK: function () {
        var me = this;
        if (!$("#qcxl_tk").length) return;
        var tk = me.dtTuKhoa.map(function (x) { return '<a data-tk="' + me.e(x.MA) + '" title="' + me.e(x.TEN || x.MOTA) + '">' + me.e(x.MA) + '</a>'; }).join("");
        $("#qcxl_tk").html(tk ? '<span>Từ khóa (bấm để chèn vào ô xâu đang chọn):</span>' + tk +
            '<span>· ví dụ: <span class="xlht-ma">#DIEMCHUNGBINHCHUNGHE4#&gt;=3.2 and #DIEMCHUNGBINHCHUNGHE4#&lt;3.6</span></span>' : '');
    },

    /* ---------------- lưới mức xếp loại ---------------- */
    optXepLoai: function (chon) {
        var me = this, h = '<option value="">-- Chọn mức --</option>';
        me.dtXepLoai.forEach(function (x) { h += '<option value="' + me.e(x.ID) + '"' + (x.ID == chon ? ' selected' : '') + '>' + me.e(x.TEN) + '</option>'; });
        return h;
    },
    themDong: function (x) {
        var me = this, moi = !x || !x.ID;
        x = x || {};
        if (!me.qc) { me.bao("Lưu quy chế trước rồi mới thêm mức xếp loại."); return; }
        $("#qcxl_bang tbody tr.qcxl-trong").remove();
        var id = moi ? ("moi_" + Date.now() + Math.random().toString(36).slice(2, 6)) : x.ID;
        var $tr = $('<tr data-id="' + me.e(id) + '" class="' + (moi ? 'xlht-moi' : '') + '">' +
            '<td class="td-center"><span class="qcxl-stt"></span></td>' +
            '<td><select class="form-control qcxl-xl">' + me.optXepLoai(x.XEPLOAI_ID) + '</select></td>' +
            '<td><textarea class="form-control qcxl-xau" rows="1">' + me.e(x.XAUDIEUKIEN) + '</textarea></td>' +
            '<td><input type="number" class="form-control qcxl-tb" value="' + me.e(x.THUBAC) + '"></td>' +
            '<td><textarea class="form-control qcxl-gc" rows="1">' + me.e(x.GHICHU) + '</textarea></td>' +
            '<td class="td-center"><input type="checkbox" class="xlht-chon" title="Tích để xóa điều kiện này"></td></tr>');
        $("#qcxl_bang tbody").append($tr);
        me.danhStt();
        return $tr;
    },
    themDuMuc: function () {
        var me = this, co = {};
        $("#qcxl_bang tbody .qcxl-xl").each(function () { co[$(this).val()] = 1; });
        var them = 0, tb = $("#qcxl_bang tbody tr[data-id]").length;
        me.dtXepLoai.forEach(function (x) { if (!co[x.ID]) { me.themDong({ XEPLOAI_ID: x.ID, THUBAC: ++tb }); them++; } });
        if (!them) me.bao("Đã có đủ các mức xếp loại.", "i");
    },
    danhStt: function () {
        var n = 0;
        $("#qcxl_bang tbody tr[data-id]").each(function () { $(this).find(".qcxl-stt").text(++n); });
        $("#qcxl_lblDem").text(n ? "(" + n + " mức)" : "");
        this.demChon();
    },
    demChon: function () {
        var n = $("#qcxl_bang tbody .xlht-chon:checked").length, tong = $("#qcxl_bang tbody .xlht-chon").length;
        $("#qcxl_btnXoaChon").toggleClass("disabled", !n).find("span").text(n);
        $("#qcxl_bang .xlht-chonAll").prop("checked", n > 0 && n === tong);
    },
    // Xóa 1 hoặc nhiều dòng: dòng mới chưa lưu bỏ ngay; dòng đã lưu hỏi rồi xóa luôn trên DB (các dòng khác đang sửa giữ nguyên)
    xoaDong: function ($trs) {
        var me = this, ids = [], ten = [];
        $trs.each(function () {
            var id = String($(this).data("id"));
            if (id.indexOf("moi_") === 0) return;
            ids.push(id);
            ten.push($(this).find(".qcxl-xl option:selected").text() + ": " + $.trim($(this).find(".qcxl-xau").val()));
        });
        var boDong = function () { $trs.remove(); me.danhStt(); };
        if (!ids.length) { boDong(); return; }
        if (!confirm("Xóa " + ids.length + " điều kiện (mức xếp loại) đã lưu khỏi quy chế?\n\n- " + ten.slice(0, 15).join("\n- ") + (ten.length > 15 ? "\n…" : "") +
            "\n\nTham số đã áp dụng cho khóa / ngành / lớp không bị ảnh hưởng.")) return;
        me.goi(me.ACT.XOACT, { strIds: ids.join(",") }).then(function () {
            boDong();
            me.bao("Đã xóa " + ids.length + " điều kiện.", "s");
            var q = me.ds.filter(function (x) { return me.qc && x.ID == me.qc.ID; })[0];
            if (q) q.SODONG = Math.max(0, Number(q.SODONG || 0) - ids.length);
        }).catch(function (er) { me.bao("Xóa không được: " + er.message); });
    },
    chenTuKhoa: function (tk) {
        var o = this.oDangGo;
        if (!o || !$(o).closest("#qcxl_bang").length) { this.bao("Bấm vào ô Xâu công thức trước rồi chọn từ khóa."); return; }
        var v = o.value, s = o.selectionStart || v.length, e2 = o.selectionEnd || v.length;
        o.value = v.slice(0, s) + tk + v.slice(e2);
        o.focus(); o.selectionStart = o.selectionEnd = s + tk.length;
        $(o).trigger("input");
    },

    /* ---------------- lưu / xóa ---------------- */
    luu: function () {
        var me = this;
        var ma = $.trim($("#qcxl_Ma").val()), ten = $.trim($("#qcxl_Ten").val());
        if (!ma || !ten) { me.bao("Nhập mã và tên quy chế."); return; }
        // Kiểm tra dòng
        var dong = [], loi = "", daCo = {};
        $("#qcxl_bang tbody tr[data-id]").removeClass("xlht-loi").each(function () {
            var $t = $(this), xl = $t.find(".qcxl-xl").val(), xau = $.trim($t.find(".qcxl-xau").val());
            if (!xl || !xau) { $t.addClass("xlht-loi"); loi = loi || "Dòng " + $t.find(".qcxl-stt").text() + ": chọn mức xếp loại và nhập xâu công thức."; }
            else if (daCo[xl]) { $t.addClass("xlht-loi"); loi = loi || "Dòng " + $t.find(".qcxl-stt").text() + ": mức xếp loại bị trùng."; }
            daCo[xl] = 1;
            if ($t.hasClass("xlht-moi") || $t.hasClass("xlht-sua")) dong.push($t);
        });
        if (loi) { me.bao(loi); return; }
        var $b = $("#qcxl_btnLuu").addClass("disabled");
        var buoc = Promise.resolve(me.qc ? me.qc.ID : null);
        if ($("#qcxl_form").hasClass("da-sua") || !me.qc) {
            buoc = me.goi(me.ACT.LUU, {
                strId: me.qc ? me.qc.ID : "", strMa: ma, strTen: ten, strThangDiem: $("#qcxl_ThangDiem").val() || "",
                strMoTa: $.trim($("#qcxl_MoTa").val()), strTrangThai: $("#qcxl_TrangThai").val(), strThuTu: $.trim($("#qcxl_ThuTu").val()),
                strSaoChepTu_Id: me.qc ? "" : ($("#qcxl_form").data("saoChep") || "")
            }).then(function (kq) { return (kq[0] || {}).ID; });
        }
        var loiDong = [];
        buoc.then(function (qcId) {
            if (!qcId) throw new Error("Không lưu được quy chế.");
            me.qc = me.qc || { ID: qcId };
            var p = Promise.resolve();
            if (me.dongXoa.length) p = p.then(function () { return me.goi(me.ACT.XOACT, { strIds: me.dongXoa.join(",") }).then(function () { me.dongXoa = []; }); });
            // Lưu tuần tự để báo đúng dòng lỗi
            dong.forEach(function ($t) {
                p = p.then(function () {
                    var id = String($t.data("id"));
                    return me.goi(me.ACT.LUUCT, {
                        strId: id.indexOf("moi_") === 0 ? "" : id, strQuyChe_Id: qcId, strXepLoai_Id: $t.find(".qcxl-xl").val(),
                        strXauDieuKien: $.trim($t.find(".qcxl-xau").val()), strThuBac: $.trim($t.find(".qcxl-tb").val()), strGhiChu: $.trim($t.find(".qcxl-gc").val())
                    }).then(function (kq) {
                        var r = kq[0] || {};
                        if (r.ID) $t.attr("data-id", r.ID).data("id", r.ID);
                        $t.removeClass("xlht-moi xlht-sua");
                    }).catch(function (er) { $t.addClass("xlht-loi"); loiDong.push("Dòng " + $t.find(".qcxl-stt").text() + ": " + er.message); });
                });
            });
            return p.then(function () { return qcId; });
        }).then(function (qcId) {
            $b.removeClass("disabled");
            $("#qcxl_form").removeClass("da-sua");
            if (loiDong.length) me.bao("Đã lưu, nhưng có dòng lỗi:<br/>" + loiDong.map(me.e).join("<br/>"));
            else me.bao("Đã lưu quy chế.", "s");
            me.qc = null;
            me.napDS(qcId);
        }).catch(function (er) { $b.removeClass("disabled"); me.bao("Lưu không được: " + er.message); });
    },
    // Xóa các quy chế đang tích chọn (kèm các mức của từng quy chế); tham số đã áp dụng cho khóa/ngành/lớp giữ nguyên
    xoaNhieuQC: function () {
        var me = this, ids = $("#qcxl_ds .qcxl-chkqc:checked").map(function () { return String($(this).data("id")); }).get();
        if (!ids.length) return;
        var ds = me.ds.filter(function (x) { return ids.indexOf(String(x.ID)) > -1; });
        var apDung = ds.filter(function (x) { return Number(x.SOAPDUNG); });
        if (!confirm("Xóa " + ds.length + " quy chế (kèm các mức xếp loại của từng quy chế)?\n\n- " +
            ds.slice(0, 20).map(function (x) { return x.TEN + " (" + (x.SODONG || 0) + " mức)"; }).join("\n- ") + (ds.length > 20 ? "\n…" : "") +
            (apDung.length ? "\n\n" + apDung.length + " quy chế đang được áp dụng: tham số đã áp dụng cho khóa / ngành / lớp vẫn GIỮ NGUYÊN, chỉ mất quy chế mẫu." : ""))) return;
        var $b = $("#qcxl_btnXoaQC").addClass("disabled"), ok = 0, loi = [];
        var p = Promise.resolve();
        ds.forEach(function (x) {
            p = p.then(function () {
                return me.goi(me.ACT.XOA, { strId: x.ID }).then(function () { ok++; }).catch(function (er) { loi.push(x.TEN + ": " + er.message); });
            });
        });
        p.then(function () {
            if (me.qc && ids.indexOf(String(me.qc.ID)) > -1) {
                me.qc = null; me.dongXoa = [];
                $("#qcxl_phai").data("mo", 0).html('<div class="xlht-chuachon"><i class="fa fa-book"></i><div>Chọn một quy chế bên trái, hoặc bấm <b>Thêm quy chế</b>.</div></div>');
            }
            $("#qcxl_ds .qcxl-chkqc").prop("checked", false);
            if (loi.length) me.bao("Đã xóa " + ok + " quy chế. Lỗi:<br/>" + loi.map(me.e).join("<br/>"));
            else me.bao("Đã xóa " + ok + " quy chế.", "s");
            me.napDS();
        });
    },

    /* ---------------- lịch sử ---------------- */
    ganModal: function () {
        $("#qcxl_mdLog").remove();
        $("body").append('<div class="modal fade xlht-modal" id="qcxl_mdLog" role="dialog" aria-hidden="true"><div class="modal-dialog"><div class="modal-content">' +
            '<div class="modal-header"><h4 class="modal-title"><i class="fa fa-history"></i> Lịch sử quy chế</h4><a href="javascript:void(0)" class="xlht-x" data-dismiss="modal">&times;</a>' +
            '<div class="xlht-phu" id="qcxllog_lbl"></div></div>' +
            '<div class="modal-body"><div class="xlht-kt-khung"><table class="table table-bordered table-condensed"><thead><tr>' +
            '<th style="width:140px">Thời gian</th><th style="width:150px">Người thực hiện</th><th style="width:170px">Thao tác</th><th>Nội dung cũ</th><th>Nội dung mới / kết quả</th>' +
            '</tr></thead><tbody id="qcxllog_tb"></tbody></table></div></div>' +
            '<div class="modal-footer"><button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> Đóng</button></div>' +
            '</div></div></div>');
    },
    moLog: function () {
        var me = this, q = me.qc;
        if (!q) return;
        $("#qcxllog_lbl").text(q.TEN);
        $("#qcxllog_tb").html('<tr><td colspan="5" class="xlht-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        $("#qcxl_mdLog").modal();
        var ten = { THEM_QUYCHE: "Thêm quy chế", SUA_QUYCHE: "Sửa quy chế", XOA_QUYCHE: "Xóa quy chế", THEM_DONG: "Thêm mức", SUA_DONG: "Sửa mức", XOA_DONG: "Xóa mức", APDUNG: "Áp dụng cho khóa / ngành / lớp" };
        me.goi(me.ACT.LOG, { strQuyChe_Id: q.ID }).then(function (ds) {
            if (!ds.length) { $("#qcxllog_tb").html('<tr><td colspan="5" class="xlht-trong">Chưa có lịch sử.</td></tr>'); return; }
            $("#qcxllog_tb").html(ds.map(function (x) {
                return '<tr><td>' + me.e(x.THOIGIAN_HT) + '</td><td>' + me.e(x.NGUOITHUCHIEN_TAIKHOAN) + (x.NGUOITHUCHIEN_TEN ? '<div class="xlht-muc-phu">' + me.e(x.NGUOITHUCHIEN_TEN) + '</div>' : '') + '</td>' +
                    '<td>' + me.e(ten[x.HANHDONG] || x.HANHDONG) + '</td><td class="qcxl-nd">' + me.e(x.NOIDUNG_CU) + '</td>' +
                    '<td class="qcxl-nd">' + me.e(x.NOIDUNG_MOI) + (x.KETQUA ? '<div class="xlht-muc-phu">' + me.e(x.KETQUA) + '</div>' : '') + '</td></tr>';
            }).join(""));
        }).catch(function (er) { $("#qcxllog_tb").html('<tr><td colspan="5" class="xlht-trong">' + me.e(er.message) + '</td></tr>'); });
    }
};
