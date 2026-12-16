/*----------------------------------------------
--Date of created: 16/12/2026 (Dong A)
--Note: Khai danh muc phan loai KLGD - theo tab "Khai danh muc phan loai" (MoTaChucNangChinh_KLGD_NEW.xlsx, anh Tuan)
--  1. Tu dien hanh dong xac nhan: danh muc chung KLGD.HANHDONGXACNHAN (CMS_DanhMucDuLieu ThemMoi/CapNhat/Xoa)
--  2. Loai xac nhan - hanh dong: PKG_KLGV_V2_THONGTIN.LayDanhSach_LoaiXN_HanhDong / Them_LoaiXacNhan_HanhDong / Xoa_LoaiXacNhan_HanhDong
--  3. Loai xac nhan - hanh dong - hinh thuc hoc: PKG_KLGV_V2_THONGTIN.LayDSKLGD_HinhThuc_PhanLoai_V2 / Them_KLGD_HinhThuc_PhanLoai /
--     Xoa_KLGD_HinhThuc_PhanLoai, danh sach hinh thuc hoc: LayDSTKB_HinhThucHoc
--  Khong tao bang / package moi: chi goi ham chuan da co.
----------------------------------------------*/
function DanhMucPhanLoai() { };
DanhMucPhanLoai.prototype = {
    MA_BANG_HANHDONG: 'KLGD.HANHDONGXACNHAN',
    MA_BANG_LOAIXN: 'KLGD.PHANLOAIXACNHAN',
    MA_LOAI_HINHTHUC: 'PHANLOAIHOCPHAN',   // "Hinh thuc xac nhan" - loai dung khi khai cong thuc
    dtTuDien: [],
    dtHinhThucHoc: [],
    dtLoaiXN: [],
    dtLoaiXN_HanhDong: [],
    dtHinhThuc_PhanLoai: [],
    strTenDanhMuc_Id: '',
    rowTuDien: null,

    init: function () {
        var me = this;
        me.loadLoaiXN();
        me.loadHinhThucHoc().then(function () { me.loadTuDien(); });

        $("#dmplTabs").on("click", "a[data-tab]", function (e) {
            e.preventDefault();
            var t = $(this).attr("data-tab");
            $("#dmplTabs li").removeClass("active");
            $(this).parent().addClass("active");
            $(".dmpl-pane").hide();
            $(".dmpl-pane[data-pane='" + t + "']").show();
            if (t === "2") me.loadLoaiXN_HanhDong();
            if (t === "3") me.loadHinhThuc_PhanLoai();
        });
        $(document).on("click", ".aps-dmpl .dmpl-chkall, .modal .dmpl-chkall", function () {
            var tbl = $(this).attr("data-tbl");
            $("#" + tbl + " tbody tr:visible input.dmpl-chk-row").prop("checked", this.checked);
        });

        /*-- 1. Tu dien --*/
        $("#txtLoc_TuDien").on("input", function () { me.loc("#tblTuDien", this.value); });
        $("#btnThem_TuDien").click(function (e) { e.preventDefault(); me.openTuDien(null); });
        $("#tblTuDien").on("click", ".btnEdit", function (e) {
            e.preventDefault();
            me.openTuDien(edu.util.objGetOneDataInData($(this).attr("data-id"), me.dtTuDien, "ID"));
        });
        $("#dropLayTuHinhThucHoc").on("select2:select change", function () {
            var a = edu.util.objGetOneDataInData($(this).val(), me.dtHinhThucHoc, "ID");
            if (a) { $("#txtMa_TuDien").val(a.MAHINHTHUCHOC); $("#txtTen_TuDien").val(a.TENHINHTHUCHOC); }
        });
        $("#btnLuu_TuDien").click(function (e) { e.preventDefault(); me.luuTuDien(); });
        $("#btnXoa_TuDien").click(function (e) { e.preventDefault(); me.xoaTuDien(); });

        /*-- 2. Loai xac nhan - hanh dong --*/
        $("#dropLoaiXN_2").on("select2:select change", function () { me.loadLoaiXN_HanhDong(); });
        $("#txtLoc_2").on("input", function () { me.loc("#tblLoaiXN_HanhDong", this.value); });
        $("#btnThem_2").click(function (e) { e.preventDefault(); me.openChonHanhDong(); });
        $("#txtLoc_ChonHanhDong").on("input", function () { me.loc("#tblChonHanhDong", this.value); });
        $("#btnLuu_ChonHanhDong").click(function (e) { e.preventDefault(); me.luuChonHanhDong(); });
        $("#btnXoa_2").click(function (e) { e.preventDefault(); me.xoaLoaiXN_HanhDong(); });

        /*-- 3. Hinh thuc hoc --*/
        $("#dropLoaiXN_3").on("select2:select change", function () { me.loadHinhThuc_PhanLoai(); });
        $("#btnDanhSach_3").click(function (e) { e.preventDefault(); me.loadHinhThuc_PhanLoai(); });
        $("#btnThem_3").click(function (e) { e.preventDefault(); me.openHinhThuc(); });
        $("#dropHinhThucHoc_Them").on("change", function () { me.tuChonHanhDong_HT(); });
        $("#txtLoc_HanhDong_HT").on("input", function () { me.loc("#tblHanhDong_HT", this.value); });
        $("#tblHanhDong_HT").on("click", "tr", function (e) {
            if (!$(e.target).is("input")) $(this).find("input[type=radio]").prop("checked", true);
            $("#tblHanhDong_HT tr").removeClass("dmpl-selected");
            $(this).addClass("dmpl-selected");
        });
        $("#btnLuu_HinhThuc").click(function (e) { e.preventDefault(); me.luuHinhThuc(); });
        $("#btnXoa_3").click(function (e) { e.preventDefault(); me.xoaHinhThuc_PhanLoai(); });
    },

    /*------------------------------------------ tien ich */
    esc: function (x) {
        return String(edu.util.returnEmpty(x)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    },
    khongDau: function (s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
    },
    loc: function (tbl, s) {
        var me = this, k = me.khongDau($.trim(s));
        $(tbl + " tbody tr").each(function () {
            $(this).toggle(!k || me.khongDau($(this).text()).indexOf(k) >= 0);
        });
    },
    goi: function (obj, type) {
        // Goi API, tra Promise {ok, data, msg}
        return new Promise(function (resolve) {
            edu.system.makeRequest({
                success: function (data) {
                    if (data && data.Success) resolve({ ok: true, data: data.Data, id: data.Id });
                    else resolve({ ok: false, msg: (data && data.Message) || "Lỗi" });
                },
                error: function (er) { resolve({ ok: false, msg: JSON.stringify(er) }); },
                type: type || 'POST',
                action: obj.action,
                contentType: true,
                data: obj,
                fakedb: []
            }, false, false, false, null);
        });
    },
    chayLanLuot: function (arr, fn) {
        // Chay tuan tu, tra ve [{item, kq}]
        var out = [];
        return arr.reduce(function (p, item) {
            return p.then(function () { return fn(item).then(function (kq) { out.push({ item: item, kq: kq }); }); });
        }, Promise.resolve()).then(function () { return out; });
    },
    baoKetQua: function (out, strViec) {
        var loi = out.filter(function (x) { return !x.kq.ok; });
        if (loi.length === 0) edu.system.alert(strViec + " thành công " + out.length + " mục.", "s");
        else edu.system.alert(strViec + ": thành công " + (out.length - loi.length) + ", lỗi " + loi.length + " — " + loi.slice(0, 3).map(function (x) { return x.kq.msg; }).join("; "), "w");
    },
    dongChon: function (tbl) {
        return $("#" + tbl + " tbody input.dmpl-chk-row:checked").map(function () { return $(this).attr("data-id"); }).get();
    },
    xacNhan: function (strNoiDung, fn) {
        edu.system.confirm(strNoiDung);
        $("#btnYes").off("click").on("click", function () { fn(); });
    },

    /*------------------------------------------ danh muc */
    loadLoaiXN: function () {
        var me = this;
        edu.system.getList_DanhMucDulieu({ strMaBangDanhMuc: me.MA_BANG_LOAIXN, strTenCotSapXep: "", iTrangThai: 1 }, null, null, function (data) {
            me.dtLoaiXN = data || [];
            ["dropLoaiXN_2", "dropLoaiXN_3"].forEach(function (id) {
                edu.system.loadToCombo_data({
                    data: me.dtLoaiXN,
                    renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
                    renderPlace: [id], type: "", title: "Chọn loại xác nhận"
                });
                var mac = me.dtLoaiXN.filter(function (x) { return x.MA === me.MA_LOAI_HINHTHUC; })[0] || me.dtLoaiXN[0];
                if (mac) edu.util.viewValById(id, mac.ID);
            });
        });
    },
    idLoaiHinhThuc: function () {
        var me = this, a = me.dtLoaiXN.filter(function (x) { return x.MA === me.MA_LOAI_HINHTHUC; })[0];
        return a ? a.ID : "";
    },
    loadHinhThucHoc: function () {
        var me = this;
        return me.goi({
            'action': 'NS_KLGD_ThongTin_MH/DSA4BRIVCgMeCSgvKRUpNCIJLiIP',
            'func': 'PKG_KLGV_V2_THONGTIN.LayDSTKB_HinhThucHoc',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': edu.system.userId,
        }).then(function (kq) {
            me.dtHinhThucHoc = (kq.ok && kq.data) ? kq.data : [];
            if (!kq.ok) edu.system.alert("Lấy danh sách hình thức học: " + kq.msg, "w");
            ["dropHinhThucHoc_3", "dropHinhThucHoc_Them"].forEach(function (id) {
                edu.system.loadToCombo_data({
                    data: me.dtHinhThucHoc.map(function (x) { return { ID: x.ID, TEN: x.MAHINHTHUCHOC + " - " + x.TENHINHTHUCHOC }; }),
                    renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
                    renderPlace: [id], type: "", title: "Tất cả hình thức học"
                });
            });
        });
    },

    /*------------------------------------------ 1. Tu dien */
    loadTuDien: function () {
        var me = this;
        edu.system.getList_DanhMucDulieu({ strMaBangDanhMuc: me.MA_BANG_HANHDONG, strTenCotSapXep: "", iTrangThai: 1 }, null, null, function (data) {
            me.dtTuDien = (data || []).slice().sort(function (a, b) { return String(a.MA).localeCompare(String(b.MA)); });
            if (me.dtTuDien.length && me.dtTuDien[0].CHUNG_TENDANHMUC_ID) me.strTenDanhMuc_Id = me.dtTuDien[0].CHUNG_TENDANHMUC_ID;
            me.genTuDien();
        });
    },
    genTuDien: function () {
        var me = this, html = "";
        var maHT = {};
        me.dtHinhThucHoc.forEach(function (x) { maHT[$.trim(x.MAHINHTHUCHOC)] = 1; });
        me.dtTuDien.forEach(function (x, i) {
            var coHT = maHT[$.trim(x.MA)];
            html += '<tr>';
            html += '<td class="td-center">' + (i + 1) + '</td>';
            html += '<td class="td-left"><b>' + me.esc(x.MA) + '</b></td>';
            html += '<td class="td-left">' + me.esc(x.TEN) + '</td>';
            html += '<td class="td-center">' + (coHT ? '<span class="dmpl-tag ok">Có</span>' : '<span class="dmpl-tag no">Không</span>') + '</td>';
            html += '<td class="td-center"><a class="btn btn-default btnEdit" href="#" data-id="' + x.ID + '"><i class="fa fa-edit color-active"></i></a></td>';
            html += '<td class="td-center"><input type="checkbox" class="dmpl-chk-row" data-id="' + x.ID + '"/></td>';
            html += '</tr>';
        });
        $("#tblTuDien tbody").html(html || '<tr><td colspan="6" class="td-center">Không có dữ liệu</td></tr>');
        me.loc("#tblTuDien", $("#txtLoc_TuDien").val());
    },
    openTuDien: function (row) {
        var me = this;
        me.rowTuDien = row;
        $("#lblTitle_TuDien").text(row ? "Sửa hình thức xác nhận" : "Thêm hình thức xác nhận");
        $("#txtMa_TuDien").val(row ? row.MA : "");
        $("#txtTen_TuDien").val(row ? row.TEN : "");
        $("#chkGanLoai_TuDien").prop("checked", !row).closest("div").toggle(!row);
        // Hinh thuc hoc chua co trong tu dien len dau danh sach goi y
        var daCo = {};
        me.dtTuDien.forEach(function (x) { daCo[$.trim(x.MA)] = 1; });
        var ds = me.dtHinhThucHoc.filter(function (x) { return !daCo[$.trim(x.MAHINHTHUCHOC)]; });
        edu.system.loadToCombo_data({
            data: ds.map(function (x) { return { ID: x.ID, TEN: x.MAHINHTHUCHOC + " - " + x.TENHINHTHUCHOC }; }),
            renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
            renderPlace: ["dropLayTuHinhThucHoc"], type: "",
            title: ds.length ? ("Chọn hình thức học chưa có trong từ điển (" + ds.length + ")") : "Tất cả hình thức học đã có trong từ điển"
        });
        $("#dropLayTuHinhThucHoc").closest(".dmpl-form").find("label:first, .select2-container:first").toggle(!row);
        $("#myModal_TuDien").modal("show");
    },
    luuTuDien: function () {
        var me = this;
        var strMa = $.trim($("#txtMa_TuDien").val()), strTen = $.trim($("#txtTen_TuDien").val());
        if (!strMa || !strTen) { edu.system.alert("Vui lòng nhập Mã và Tên.", "w"); return; }
        var trung = me.dtTuDien.filter(function (x) { return $.trim(x.MA).toUpperCase() === strMa.toUpperCase() && (!me.rowTuDien || x.ID !== me.rowTuDien.ID); });
        if (trung.length) { edu.system.alert("Mã " + strMa + " đã có trong từ điển.", "w"); return; }
        if (!me.rowTuDien && !me.strTenDanhMuc_Id) { edu.system.alert("Không xác định được bảng danh mục " + me.MA_BANG_HANHDONG + ".", "w"); return; }
        var r = me.rowTuDien || {};
        var obj = {
            'action': me.rowTuDien ? 'CMS_DanhMucDuLieu/CapNhat' : 'CMS_DanhMucDuLieu/ThemMoi',
            'strId': r.ID || "",
            'strTen': strTen,
            'strMa': strMa,
            'strQuanHeCha_Id': r.QUANHECHA_ID || "",
            'strChung_TenDanhMuc_Id': r.CHUNG_TENDANHMUC_ID || me.strTenDanhMuc_Id,
            'dHeSo1': edu.util.returnEmpty(r.HESO1),
            'dHeSo2': edu.util.returnEmpty(r.HESO2),
            'dHeSo3': edu.util.returnEmpty(r.HESO3),
            'strThongTin1': r.THONGTIN1 || "",
            'strThongTin2': r.THONGTIN2 || "",
            'strThongTin3': r.THONGTIN3 || "",
            'strThongTin4': me.rowTuDien ? (r.THONGTIN4 || "") : "KLGD_DULIEU_LICHGIANG",
            'strThongTin5': r.THONGTIN5 || "",
            'strThongTin6': r.THONGTIN6 || "",
            'strThongTin7': r.THONGTIN7 || "",
            'strThongTin8': r.THONGTIN8 || "",
            'strMoTa': r.MOTA || "",
            'dTrangThai': 1,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        var ganLoai = !me.rowTuDien && $("#chkGanLoai_TuDien").is(":checked");
        me.goi(obj).then(function (kq) {
            if (!kq.ok) { edu.system.alert("Lưu từ điển: " + kq.msg, "w"); return; }
            var p = Promise.resolve();
            if (ganLoai && kq.id && me.idLoaiHinhThuc()) {
                p = me.themLoaiXN_HanhDong(me.idLoaiHinhThuc(), kq.id).then(function (k2) {
                    if (!k2.ok) edu.system.alert("Đã thêm vào từ điển nhưng chưa gán được vào loại xác nhận: " + k2.msg, "w");
                });
            }
            p.then(function () {
                $("#myModal_TuDien").modal("hide");
                edu.system.alert(me.rowTuDien ? "Đã cập nhật." : ("Đã thêm " + strMa + (ganLoai ? " và gán vào \"Hình thức xác nhận\"." : ".")), "s");
                me.loadTuDien();
            });
        });
    },
    xoaTuDien: function () {
        var me = this, ids = me.dongChon("tblTuDien");
        if (!ids.length) { edu.system.alert("Chưa chọn dòng cần xóa.", "w"); return; }
        me.xacNhan("Xóa " + ids.length + " mục khỏi từ điển? Chỉ xóa được mục chưa gán cho loại xác nhận / hình thức học.", function () {
            // Lay toan bo quan he cua cac loai de chan xoa muc dang dung
            me.layTatCaLienKet().then(function (dangDung) {
                var duocXoa = ids.filter(function (id) { return !dangDung[id]; });
                var biChan = ids.length - duocXoa.length;
                me.chayLanLuot(duocXoa, function (id) {
                    return me.goi({ 'action': 'CMS_DanhMucDuLieu/Xoa', 'strId': id, 'strNguoiThucHien_Id': edu.system.userId });
                }).then(function (out) {
                    if (biChan) edu.system.alert(biChan + " mục đang được gán cho loại xác nhận / hình thức học nên không xóa. Hãy gỡ quan hệ ở mục 2, 3 trước.", "w");
                    if (out.length) me.baoKetQua(out, "Xóa");
                    me.loadTuDien();
                });
            });
        });
    },
    layTatCaLienKet: function () {
        var me = this, dangDung = {};
        return me.chayLanLuot(me.dtLoaiXN, function (lx) {
            return me.goiDSLoaiXN_HanhDong(lx.ID).then(function (kq) {
                (kq.data || []).forEach(function (x) { dangDung[x.HANHDONG_ID] = 1; });
                return kq;
            });
        }).then(function () {
            return me.goiDSHinhThuc_PhanLoai("", "").then(function (kq) {
                (kq.data || []).forEach(function (x) { dangDung[x.HANHDONG_ID] = 1; });
                return dangDung;
            });
        });
    },

    /*------------------------------------------ 2. Loai xac nhan - hanh dong */
    goiDSLoaiXN_HanhDong: function (strLoai) {
        return this.goi({
            'action': 'NS_KLGD_ThongTin_MH/DSA4BSAvKRIgIikeDS4gKBkPHgkgLykFLi8m',
            'func': 'PKG_KLGV_V2_THONGTIN.LayDanhSach_LoaiXN_HanhDong',
            'iM': edu.system.iM,
            'strLoaiXacNhan_Id': strLoai,
            'strHanhDong_Id': '',
            'strNguoiThucHien_Id': edu.system.userId,
            'strHanhDong_Code': 'XEM',
        });
    },
    loadLoaiXN_HanhDong: function () {
        var me = this, strLoai = $("#dropLoaiXN_2").val();
        if (!strLoai) { $("#tblLoaiXN_HanhDong tbody").html('<tr><td colspan="6" class="td-center">Chọn loại xác nhận</td></tr>'); return Promise.resolve(); }
        return me.goiDSLoaiXN_HanhDong(strLoai).then(function (kq) {
            if (!kq.ok) { edu.system.alert("Lấy danh sách: " + kq.msg, "w"); return; }
            me.dtLoaiXN_HanhDong = (kq.data || []).slice().sort(function (a, b) { return String(a.HANHDONG_MA).localeCompare(String(b.HANHDONG_MA)); });
            var html = "";
            me.dtLoaiXN_HanhDong.forEach(function (x, i) {
                html += '<tr><td class="td-center">' + (i + 1) + '</td>';
                html += '<td class="td-left">' + me.esc(x.LOAIXACNHAN_MA) + '</td>';
                html += '<td class="td-left">' + me.esc(x.LOAIXACNHAN_TEN) + '</td>';
                html += '<td class="td-left"><b>' + (x.HANHDONG_MA ? me.esc(x.HANHDONG_MA) : '<span class="dmpl-muted">(không còn trong từ điển)</span>') + '</b></td>';
                html += '<td class="td-left">' + me.esc(x.HANHDONG_TEN) + '</td>';
                html += '<td class="td-center"><input type="checkbox" class="dmpl-chk-row" data-id="' + x.ID + '"/></td></tr>';
            });
            $("#tblLoaiXN_HanhDong tbody").html(html || '<tr><td colspan="6" class="td-center">Chưa có hình thức xác nhận nào</td></tr>');
            me.loc("#tblLoaiXN_HanhDong", $("#txtLoc_2").val());
        });
    },
    themLoaiXN_HanhDong: function (strLoai, strHanhDong) {
        return this.goi({
            'action': 'NS_KLGD_ThongTin_MH/FSkkLB4NLiAoGSAiDykgLx4JIC8pBS4vJgPP',
            'func': 'PKG_KLGV_V2_THONGTIN.Them_LoaiXacNhan_HanhDong',
            'iM': edu.system.iM,
            'strLoaiXacNhan_Id': strLoai,
            'strHanhDong_Id': strHanhDong,
            'strNguoiThucHien_Id': edu.system.userId,
            'strHanhDong_Code': 'THEM',
        });
    },
    openChonHanhDong: function () {
        var me = this, strLoai = $("#dropLoaiXN_2").val();
        if (!strLoai) { edu.system.alert("Chọn loại xác nhận trước.", "w"); return; }
        var daGan = {};
        me.dtLoaiXN_HanhDong.forEach(function (x) { daGan[x.HANHDONG_ID] = 1; });
        var ds = me.dtTuDien.filter(function (x) { return !daGan[x.ID]; });
        var html = "";
        ds.forEach(function (x, i) {
            html += '<tr><td class="td-center">' + (i + 1) + '</td><td class="td-left"><b>' + me.esc(x.MA) + '</b></td><td class="td-left">' + me.esc(x.TEN) + '</td>';
            html += '<td class="td-center"><input type="checkbox" class="dmpl-chk-row" data-id="' + x.ID + '"/></td></tr>';
        });
        $("#tblChonHanhDong tbody").html(html || '<tr><td colspan="4" class="td-center">Tất cả hình thức trong từ điển đã được gán cho loại này</td></tr>');
        $("#lblLoaiXN_Chon").text($("#dropLoaiXN_2 option:selected").text());
        $("#txtLoc_ChonHanhDong").val("");
        $("#myModal_ChonHanhDong .dmpl-chkall").prop("checked", false);
        $("#myModal_ChonHanhDong").modal("show");
    },
    luuChonHanhDong: function () {
        var me = this, strLoai = $("#dropLoaiXN_2").val(), ids = me.dongChon("tblChonHanhDong");
        if (!ids.length) { edu.system.alert("Chưa chọn hình thức nào.", "w"); return; }
        me.chayLanLuot(ids, function (id) { return me.themLoaiXN_HanhDong(strLoai, id); }).then(function (out) {
            $("#myModal_ChonHanhDong").modal("hide");
            me.baoKetQua(out, "Thêm");
            me.loadLoaiXN_HanhDong();
        });
    },
    xoaLoaiXN_HanhDong: function () {
        var me = this, ids = me.dongChon("tblLoaiXN_HanhDong");
        if (!ids.length) { edu.system.alert("Chưa chọn dòng cần xóa.", "w"); return; }
        me.xacNhan("Gỡ " + ids.length + " hình thức xác nhận khỏi loại này?", function () {
            me.chayLanLuot(ids, function (id) {
                return me.goi({
                    'action': 'NS_KLGD_ThongTin_MH/GS4gHg0uICgZICIPKSAvHgkgLykFLi8m',
                    'func': 'PKG_KLGV_V2_THONGTIN.Xoa_LoaiXacNhan_HanhDong',
                    'iM': edu.system.iM,
                    'strId': id,
                    'strNguoiThucHien_Id': edu.system.userId,
                    'strHanhDong_Code': 'XOA',
                });
            }).then(function (out) { me.baoKetQua(out, "Xóa"); me.loadLoaiXN_HanhDong(); });
        });
    },

    /*------------------------------------------ 3. Hinh thuc hoc */
    goiDSHinhThuc_PhanLoai: function (strLoai, strHinhThuc) {
        return this.goi({
            'action': 'NS_KLGD_ThongTin_MH/DSA4BRIKDQYFHgkoLykVKTQiHhEpIC8NLiAoHhdz',
            'func': 'PKG_KLGV_V2_THONGTIN.LayDSKLGD_HinhThuc_PhanLoai_V2',
            'iM': edu.system.iM,
            'strPhamViApDung_Id': '',
            'strTKB_HinhThucHoc_Id': strHinhThuc,
            'strLoaiXacNhan_Id': strLoai,
            'strNguoiThucHien_Id': edu.system.userId,
        });
    },
    loadHinhThuc_PhanLoai: function () {
        var me = this, strLoai = $("#dropLoaiXN_3").val() || "";
        var arrHT = $("#dropHinhThucHoc_3").val() || [];
        return me.goiDSHinhThuc_PhanLoai(strLoai, arrHT.join(",")).then(function (kq) {
            if (!kq.ok) { edu.system.alert("Lấy danh sách: " + kq.msg, "w"); return; }
            me.dtHinhThuc_PhanLoai = (kq.data || []).slice().sort(function (a, b) { return String(a.TKB_HINHTHUCHOC_MA).localeCompare(String(b.TKB_HINHTHUCHOC_MA)); });
            var html = "";
            me.dtHinhThuc_PhanLoai.forEach(function (x, i) {
                html += '<tr><td class="td-center">' + (i + 1) + '</td>';
                html += '<td class="td-left"><b>' + (x.TKB_HINHTHUCHOC_MA ? me.esc(x.TKB_HINHTHUCHOC_MA) : '<span class="dmpl-muted">(hình thức học không còn)</span>') + '</b></td>';
                html += '<td class="td-left">' + me.esc(x.TKB_HINHTHUCHOC_TEN) + '</td>';
                html += '<td class="td-left">' + me.esc(x.LOAIXACNHAN_TEN) + '</td>';
                html += '<td class="td-left">' + me.esc(x.HANHDONG_MA) + ' - ' + me.esc(x.HANHDONG_TEN) + '</td>';
                html += '<td class="td-left">' + me.esc(x.GHICHU) + '</td>';
                html += '<td class="td-left">' + me.esc(x.NGUOITAO_TAIKHOAN) + '</td>';
                html += '<td class="td-center"><input type="checkbox" class="dmpl-chk-row" data-id="' + x.ID + '"/></td></tr>';
            });
            $("#tblHinhThuc_PhanLoai tbody").html(html || '<tr><td colspan="8" class="td-center">Không có dữ liệu</td></tr>');
        });
    },
    openHinhThuc: function () {
        var me = this, strLoai = $("#dropLoaiXN_3").val();
        if (!strLoai) { edu.system.alert("Chọn loại xác nhận trước.", "w"); return; }
        $("#lblLoaiXN_HT").text($("#dropLoaiXN_3 option:selected").text());
        $("#txtGhiChu_HT").val("");
        $("#txtLoc_HanhDong_HT").val("");
        $("#dropHinhThucHoc_Them").val(null).trigger("change.select2");
        // Danh sach hanh dong = quan he loai xac nhan - hanh dong (muc 2) cua loai dang chon
        me.goiDSLoaiXN_HanhDong(strLoai).then(function (kq) {
            var daCo = {};
            me.dtHanhDong_HT = (kq.data || []).filter(function (x) {
                if (!x.HANHDONG_MA || daCo[x.HANHDONG_ID]) return false;
                daCo[x.HANHDONG_ID] = 1; return true;
            }).sort(function (a, b) { return String(a.HANHDONG_MA).localeCompare(String(b.HANHDONG_MA)); });
            var html = "";
            me.dtHanhDong_HT.forEach(function (x) {
                html += '<tr data-ma="' + me.esc($.trim(x.HANHDONG_MA)) + '"><td class="td-center"><input type="radio" name="rdoHanhDong_HT" value="' + x.HANHDONG_ID + '"/></td>';
                html += '<td class="td-left"><b>' + me.esc(x.HANHDONG_MA) + '</b></td><td class="td-left">' + me.esc(x.HANHDONG_TEN) + '</td></tr>';
            });
            $("#tblHanhDong_HT tbody").html(html || '<tr><td colspan="3" class="td-center">Loại này chưa có hình thức xác nhận (khai ở mục 2)</td></tr>');
            $("#myModal_HinhThuc").modal("show");
        });
    },
    tuChonHanhDong_HT: function () {
        // Chon 1 hinh thuc hoc -> tu tick hanh dong cung ma
        var me = this, arr = $("#dropHinhThucHoc_Them").val() || [];
        $("#tblHanhDong_HT tr").removeClass("dmpl-selected");
        $("#tblHanhDong_HT input[type=radio]").prop("checked", false);
        if (arr.length !== 1) return;
        var a = edu.util.objGetOneDataInData(arr[0], me.dtHinhThucHoc, "ID");
        if (!a) return;
        var $tr = $("#tblHanhDong_HT tbody tr").filter(function () { return $(this).attr("data-ma") === $.trim(a.MAHINHTHUCHOC); });
        if ($tr.length) { $tr.find("input").prop("checked", true); $tr.addClass("dmpl-selected"); $tr[0].scrollIntoView({ block: "nearest" }); }
    },
    luuHinhThuc: function () {
        var me = this, strLoai = $("#dropLoaiXN_3").val(), arrHT = $("#dropHinhThucHoc_Them").val() || [];
        if (!arrHT.length) { edu.system.alert("Chọn hình thức học.", "w"); return; }
        var strHD = $("#tblHanhDong_HT input[type=radio]:checked").val() || "";
        // Khong chon hanh dong: moi hinh thuc hoc ghep voi hanh dong cung ma
        var viec = [], thieu = [];
        arrHT.forEach(function (idHT) {
            var a = edu.util.objGetOneDataInData(idHT, me.dtHinhThucHoc, "ID") || {};
            var hd = strHD;
            if (!hd) {
                var m = (me.dtHanhDong_HT || []).filter(function (x) { return $.trim(x.HANHDONG_MA) === $.trim(a.MAHINHTHUCHOC); })[0];
                hd = m ? m.HANHDONG_ID : "";
            }
            if (hd) viec.push({ ht: idHT, hd: hd }); else thieu.push(a.MAHINHTHUCHOC);
        });
        if (thieu.length) { edu.system.alert("Chưa chọn hình thức xác nhận, và không có mục cùng mã cho: " + thieu.join(", ") + ". Hãy chọn 1 hình thức xác nhận trong bảng.", "w"); return; }
        me.chayLanLuot(viec, function (v) {
            return me.goi({
                'action': 'NS_KLGD_ThongTin_MH/FSkkLB4KDQYFHgkoLykVKTQiHhEpIC8NLiAo',
                'func': 'PKG_KLGV_V2_THONGTIN.Them_KLGD_HinhThuc_PhanLoai',
                'iM': edu.system.iM,
                'strTKB_HinhThucHoc_Id': v.ht,
                'strLoaiXacNhan_Id': strLoai,
                'strHanhDong_Id': v.hd,
                'strPhamViApDung_Id': '',
                'strGhiChu': $.trim($("#txtGhiChu_HT").val()),
                'strNguoiThucHien_Id': edu.system.userId,
            });
        }).then(function (out) {
            $("#myModal_HinhThuc").modal("hide");
            me.baoKetQua(out, "Thêm");
            me.loadHinhThuc_PhanLoai();
        });
    },
    xoaHinhThuc_PhanLoai: function () {
        var me = this, ids = me.dongChon("tblHinhThuc_PhanLoai");
        if (!ids.length) { edu.system.alert("Chưa chọn dòng cần xóa.", "w"); return; }
        me.xacNhan("Xóa " + ids.length + " quan hệ hình thức học đã chọn?", function () {
            me.chayLanLuot(ids, function (id) {
                return me.goi({
                    'action': 'NS_KLGD_ThongTin_MH/GS4gHgoNBgUeCSgvKRUpNCIeESkgLw0uICgP',
                    'func': 'PKG_KLGV_V2_THONGTIN.Xoa_KLGD_HinhThuc_PhanLoai',
                    'iM': edu.system.iM,
                    'strId': id,
                    'strNguoiThucHien_Id': edu.system.userId,
                });
            }).then(function (out) { me.baoKetQua(out, "Xóa"); me.loadHinhThuc_PhanLoai(); });
        });
    },
};
