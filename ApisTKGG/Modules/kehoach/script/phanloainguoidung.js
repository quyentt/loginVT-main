/*----------------------------------------------
--Date of created: 18/12/2026 (Dong A)
--Note: Phan loai KLGD - nguoi dung (MoTaChucNangChinh_KLGD_NEW_1.xlsx, sheet "Them form khai PhanLoai-Nguoidu")
--  1. Danh muc phan loai: danh muc chung KLGD.PHANLOAI (CMS_DanhMucDuLieu ThemMoi/CapNhat/Xoa)
--  2. Phan loai - nguoi dung: PKG_KLGV_V2_NGUOIDUNG.LayDanhSach_KLGD_PL_NguoiDung / Them_KLGD_PL_NguoiDung / Xoa_KLGD_PL_NguoiDung
--     (goi qua NS_KLGD_ThongTin_MH; makeRequest tu gan strChucNang_Id + strNguoiThucHien_Id)
----------------------------------------------*/
function PhanLoaiNguoiDung() { };
PhanLoaiNguoiDung.prototype = {
    MA_BANG_PHANLOAI: 'KLGD.PHANLOAI',
    ACT_LAYDS: 'NS_KLGD_ThongTin_MH/DSA4BSAvKRIgIikeCg0GBR4RDR4PJjQuKAU0LyYP',
    ACT_THEM: 'NS_KLGD_ThongTin_MH/FSkkLB4KDQYFHhENHg8mNC4oBTQvJgPP',
    ACT_XOA: 'NS_KLGD_ThongTin_MH/GS4gHgoNBgUeEQ0eDyY0LigFNC8m',
    dtPhanLoai: [],
    dtPL_NguoiDung: [],
    dtDem: {},
    strTenDanhMuc_Id: '',
    rowPhanLoai: null,
    arrND_Them: [],

    init: function () {
        var me = this;
        me.loadPhanLoai().then(function () { me.loadPL_NguoiDung(); });

        $("#plndTabs").on("click", "a[data-tab]", function (e) {
            e.preventDefault();
            var t = $(this).attr("data-tab");
            $("#plndTabs li").removeClass("active");
            $(this).parent().addClass("active");
            $(".plnd-pane").hide();
            $(".plnd-pane[data-pane='" + t + "']").show();
        });
        $(document).on("click", ".aps-plnd .plnd-chkall", function () {
            var tbl = $(this).attr("data-tbl");
            $("#" + tbl + " tbody tr:visible input.plnd-chk-row").prop("checked", this.checked);
        });

        // Phan loai - nguoi dung
        $("#dropPhanLoai_Loc").on("change", function () { me.loadPL_NguoiDung(); });
        $("#btnDanhSach_ND").click(function (e) { e.preventDefault(); me.loadPL_NguoiDung(); });
        $("#txtLoc_ND").on("input", function () { me.loc("#tblPL_NguoiDung", this.value); });
        $("#btnThem_ND").click(function (e) { e.preventDefault(); me.openThemND(); });
        $("#btnChonND_Them").click(function (e) { e.preventDefault(); me.chonNguoiDung(); });
        $("#tblND_Them").on("click", ".btnBo", function (e) {
            e.preventDefault();
            var id = $(this).attr("data-id");
            me.arrND_Them = me.arrND_Them.filter(function (x) { return x.ID !== id; });
            me.genND_Them();
        });
        $("#btnLuu_ThemND").click(function (e) { e.preventDefault(); me.luuThemND(); });
        $("#btnXoa_ND").click(function (e) { e.preventDefault(); me.xoaND(); });

        // Danh muc phan loai
        $("#txtLoc_PL").on("input", function () { me.loc("#tblPhanLoai", this.value); });
        $("#btnThem_PL").click(function (e) { e.preventDefault(); me.openPhanLoai(null); });
        $("#tblPhanLoai").on("click", ".btnEdit", function (e) {
            e.preventDefault();
            var id = $(this).attr("data-id");
            me.openPhanLoai(me.dtPhanLoai.filter(function (x) { return x.ID === id; })[0]);
        });
        $("#btnLuu_PL").click(function (e) { e.preventDefault(); me.luuPhanLoai(); });
        $("#btnXoa_PL").click(function (e) { e.preventDefault(); me.xoaPhanLoai(); });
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
    goi: function (obj) {
        return new Promise(function (resolve) {
            edu.system.makeRequest({
                success: function (data) {
                    if (data && data.Success) resolve({ ok: true, data: data.Data, id: data.Id });
                    else resolve({ ok: false, msg: (data && data.Message) || "Lỗi" });
                },
                error: function (er) { resolve({ ok: false, msg: JSON.stringify(er) }); },
                type: 'POST',
                action: obj.action,
                contentType: true,
                data: obj,
                fakedb: []
            }, false, false, false, null);
        });
    },
    chayLanLuot: function (arr, fn) {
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
        return $("#" + tbl + " tbody tr:visible input.plnd-chk-row:checked").map(function () { return $(this).attr("data-id"); }).get();
    },
    xacNhan: function (strNoiDung, fn) {
        edu.system.confirm(strNoiDung);
        $("#btnYes").off("click").on("click", function () { $('#myModalAlert').modal('hide'); fn(); });
    },

    /*------------------------------------------ danh muc phan loai */
    loadPhanLoai: function () {
        var me = this;
        return new Promise(function (resolve) {
            edu.system.getList_DanhMucDulieu({ strMaBangDanhMuc: me.MA_BANG_PHANLOAI, strTenCotSapXep: "", iTrangThai: 1 }, null, null, function (data) {
                me.dtPhanLoai = (data || []).slice().sort(function (a, b) { return String(a.TEN).localeCompare(String(b.TEN)); });
                if (me.dtPhanLoai.length && me.dtPhanLoai[0].CHUNG_TENDANHMUC_ID) me.strTenDanhMuc_Id = me.dtPhanLoai[0].CHUNG_TENDANHMUC_ID;
                var giu = $("#dropPhanLoai_Loc").val();
                edu.system.loadToCombo_data({
                    data: me.dtPhanLoai,
                    renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
                    renderPlace: ["dropPhanLoai_Loc"], type: "", title: "Tất cả phân loại"
                });
                edu.system.loadToCombo_data({
                    data: me.dtPhanLoai,
                    renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
                    renderPlace: ["dropPhanLoai_Them"], type: "", title: "Chọn phân loại"
                });
                if (giu) edu.util.viewValById("dropPhanLoai_Loc", giu);
                me.genPhanLoai();
                resolve();
            });
        });
    },
    genPhanLoai: function () {
        var me = this, html = "";
        me.dtPhanLoai.forEach(function (x, i) {
            html += '<tr>';
            html += '<td class="td-center">' + (i + 1) + '</td>';
            html += '<td class="td-left"><b>' + me.esc(x.MA) + '</b></td>';
            html += '<td class="td-left">' + me.esc(x.TEN) + '</td>';
            html += '<td class="td-left">' + me.esc(x.MOTA) + '</td>';
            html += '<td class="td-center">' + (me.dtDem[x.ID] || 0) + '</td>';
            html += '<td class="td-center"><a class="btn btn-default btnEdit" href="#" data-id="' + x.ID + '"><i class="fa fa-edit color-active"></i></a></td>';
            html += '<td class="td-center"><input type="checkbox" class="plnd-chk-row" data-id="' + x.ID + '"/></td>';
            html += '</tr>';
        });
        $("#tblPhanLoai tbody").html(html || '<tr><td colspan="7" class="td-center">Không có dữ liệu</td></tr>');
        me.loc("#tblPhanLoai", $("#txtLoc_PL").val());
    },
    openPhanLoai: function (row) {
        var me = this;
        me.rowPhanLoai = row || null;
        $("#lblTitle_PhanLoai").text(row ? "Sửa phân loại" : "Thêm phân loại");
        $("#txtMa_PL").val(row ? row.MA : "");
        $("#txtTen_PL").val(row ? row.TEN : "");
        $("#txtMoTa_PL").val(row ? edu.util.returnEmpty(row.MOTA) : "");
        $("#myModal_PhanLoai").modal("show");
    },
    luuPhanLoai: function () {
        var me = this;
        var strMa = $.trim($("#txtMa_PL").val()), strTen = $.trim($("#txtTen_PL").val());
        if (!strMa || !strTen) { edu.system.alert("Vui lòng nhập Mã và Tên.", "w"); return; }
        var trung = me.dtPhanLoai.filter(function (x) { return $.trim(x.MA).toUpperCase() === strMa.toUpperCase() && (!me.rowPhanLoai || x.ID !== me.rowPhanLoai.ID); });
        if (trung.length) { edu.system.alert("Mã " + strMa + " đã có.", "w"); return; }
        if (!me.rowPhanLoai && !me.strTenDanhMuc_Id) { edu.system.alert("Không xác định được bảng danh mục " + me.MA_BANG_PHANLOAI + ".", "w"); return; }
        var r = me.rowPhanLoai || {};
        var obj = {
            'action': me.rowPhanLoai ? 'CMS_DanhMucDuLieu/CapNhat' : 'CMS_DanhMucDuLieu/ThemMoi',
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
            'strThongTin4': r.THONGTIN4 || "",
            'strThongTin5': r.THONGTIN5 || "",
            'strThongTin6': r.THONGTIN6 || "",
            'strThongTin7': r.THONGTIN7 || "",
            'strThongTin8': r.THONGTIN8 || "",
            'strMoTa': $.trim($("#txtMoTa_PL").val()),
            'dTrangThai': 1,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        me.goi(obj).then(function (kq) {
            if (!kq.ok) { edu.system.alert("Lưu phân loại: " + kq.msg, "w"); return; }
            $("#myModal_PhanLoai").modal("hide");
            edu.system.alert(me.rowPhanLoai ? "Đã cập nhật." : ("Đã thêm " + strMa + "."), "s");
            me.loadPhanLoai();
        });
    },
    xoaPhanLoai: function () {
        var me = this, ids = me.dongChon("tblPhanLoai");
        if (!ids.length) { edu.system.alert("Chưa chọn dòng cần xóa.", "w"); return; }
        var duocXoa = ids.filter(function (id) { return !me.dtDem[id]; });
        var biChan = ids.length - duocXoa.length;
        if (!duocXoa.length) { edu.system.alert("Các phân loại đã chọn đang được giao cho người dùng. Hãy gỡ người dùng ở tab \"Phân loại – người dùng\" trước.", "w"); return; }
        me.xacNhan("Xóa " + duocXoa.length + " phân loại?" + (biChan ? " (" + biChan + " phân loại đang giao cho người dùng sẽ được giữ lại)" : "") + " Phân loại đã dùng cho công thức / từ khóa / kế hoạch thì không nên xóa.", function () {
            me.chayLanLuot(duocXoa, function (id) {
                return me.goi({ 'action': 'CMS_DanhMucDuLieu/Xoa', 'strId': id, 'strNguoiThucHien_Id': edu.system.userId });
            }).then(function (out) {
                me.baoKetQua(out, "Xóa");
                me.loadPhanLoai();
            });
        });
    },

    /*------------------------------------------ phan loai - nguoi dung */
    loadPL_NguoiDung: function () {
        var me = this;
        return me.goi({
            'action': me.ACT_LAYDS,
            'func': 'PKG_KLGV_V2_NGUOIDUNG.LayDanhSach_KLGD_PL_NguoiDung',
            'iM': edu.system.iM,
            'strNguoiDung_Id': '',
            'strPhanLoai_Id': edu.util.getValById('dropPhanLoai_Loc'),
            'strNguoiThucHien_Id': edu.system.userId,
        }).then(function (kq) {
            if (!kq.ok) {
                me.dtPL_NguoiDung = [];
                $("#tblPL_NguoiDung tbody").html('<tr><td colspan="4" class="td-center color-red">' + me.esc(kq.msg) + '</td></tr>');
                return;
            }
            me.dtPL_NguoiDung = kq.data || [];
            if (!edu.util.getValById('dropPhanLoai_Loc')) {
                me.dtDem = {};
                me.dtPL_NguoiDung.forEach(function (x) { me.dtDem[x.PHANLOAI_ID] = (me.dtDem[x.PHANLOAI_ID] || 0) + 1; });
                me.genPhanLoai();
            }
            me.genPL_NguoiDung();
        });
    },
    genPL_NguoiDung: function () {
        var me = this, html = "";
        var ds = me.dtPL_NguoiDung.slice().sort(function (a, b) {
            return String(a.PHANLOAI_TEN).localeCompare(String(b.PHANLOAI_TEN)) || String(a.NGUOIDUNG_HOTEN).localeCompare(String(b.NGUOIDUNG_HOTEN));
        });
        ds.forEach(function (x, i) {
            html += '<tr>';
            html += '<td class="td-center">' + (i + 1) + '</td>';
            html += '<td class="td-left">' + me.esc(x.PHANLOAI_TEN) + '</td>';
            html += '<td class="td-left">' + me.esc(x.NGUOIDUNG_HOTEN) + ' - ' + me.esc(x.NGUOIDUNG_MASO) + '</td>';
            html += '<td class="td-center"><input type="checkbox" class="plnd-chk-row" data-id="' + x.ID + '"/></td>';
            html += '</tr>';
        });
        $("#tblPL_NguoiDung tbody").html(html || '<tr><td colspan="4" class="td-center">Không có dữ liệu</td></tr>');
        me.loc("#tblPL_NguoiDung", $("#txtLoc_ND").val());
    },
    openThemND: function () {
        var me = this;
        me.arrND_Them = [];
        $("#zoneKetQua_Them").html("");
        var loc = edu.util.getValById('dropPhanLoai_Loc');
        $("#dropPhanLoai_Them").val(loc ? [loc] : []).trigger("change");
        me.genND_Them();
        $("#myModal_ThemND").modal("show");
    },
    genND_Them: function () {
        var me = this, html = "";
        me.arrND_Them.forEach(function (x, i) {
            html += '<tr>';
            html += '<td class="td-center">' + (i + 1) + '</td>';
            html += '<td class="td-left">' + me.esc(x.TAIKHOAN) + '</td>';
            html += '<td class="td-left">' + me.esc(x.TENDAYDU) + '</td>';
            html += '<td class="td-center"><a class="btn btn-default btnBo" href="#" data-id="' + x.ID + '" title="Bỏ"><i class="fa fa-times color-red"></i></a></td>';
            html += '</tr>';
        });
        $("#tblND_Them tbody").html(html || '<tr><td colspan="4" class="td-center plnd-muted">Chưa chọn người dùng — bấm "Chọn người dùng"</td></tr>');
        $("#lblSoND_Them").text(me.arrND_Them.length);
    },
    chonNguoiDung: function () {
        // Khong mo modal chong modal (BS3): dong #myModal_ThemND, mo modal chon, chon xong mo lai
        var me = this;
        var moLai = function () { $("#myModal_ThemND").modal("show"); };
        var openPicker = function () {
            var bDaChon = false;
            $("#modal_nhansu").off("hidden.bs.modal.plnd").on("hidden.bs.modal.plnd", function () {
                $("#modal_nhansu").off("hidden.bs.modal.plnd");
                moLai();
            });
            edu.extend.genModal_NguoiDung(function (arrChecked_Id) {
                if (!arrChecked_Id || arrChecked_Id.length == 0) {
                    $("#modal_nhansu #zoneprocessProGes").html('<div class="alert alert-warning mt-10 mb-10">Vui lòng tick chọn người dùng cần thêm.</div>');
                    return;
                }
                if (bDaChon) return;
                bDaChon = true;
                var map = {};
                (edu.extend.dtNguoiDung || []).forEach(function (r) { map[r.ID] = r; });
                arrChecked_Id.forEach(function (id) {
                    if (me.arrND_Them.some(function (x) { return x.ID === id; })) return;
                    var r = map[id] || {};
                    me.arrND_Them.push({ ID: id, TAIKHOAN: r.TAIKHOAN || id, TENDAYDU: r.TENDAYDU || "" });
                });
                me.genND_Them();
                $("#modal_nhansu").modal("hide");
            });
            edu.extend.getList_NguoiDungP();
        };
        var $m = $("#myModal_ThemND"), inst = $m.data("bs.modal");
        if (inst && inst.isShown) {
            $m.one("hidden.bs.modal", openPicker);
            $m.modal("hide");
        }
        else openPicker();
    },
    luuThemND: function () {
        var me = this;
        var arrPL = $("#dropPhanLoai_Them").val() || [];
        if (!Array.isArray(arrPL)) arrPL = [arrPL];
        arrPL = arrPL.filter(function (x) { return x; });
        if (!arrPL.length) { edu.system.alert("Vui lòng chọn phân loại.", "w"); return; }
        if (!me.arrND_Them.length) { edu.system.alert("Vui lòng chọn người dùng.", "w"); return; }
        var daCo = {};
        me.dtPL_NguoiDung.forEach(function (x) { daCo[x.PHANLOAI_ID + "|" + x.NGUOIDUNG_ID] = 1; });
        var viec = [], boQua = 0;
        arrPL.forEach(function (pl) {
            me.arrND_Them.forEach(function (nd) {
                if (daCo[pl + "|" + nd.ID]) { boQua++; return; }
                viec.push({ pl: pl, nd: nd });
            });
        });
        if (!viec.length) { edu.system.alert("Các người dùng đã có phân loại này.", "w"); return; }
        $("#btnLuu_ThemND").addClass("disabled");
        $("#zoneKetQua_Them").html('<div class="plnd-muted"><i class="fa fa-spinner fa-spin"></i> Đang lưu ' + viec.length + ' dòng...</div>');
        me.chayLanLuot(viec, function (v) {
            return me.goi({
                'action': me.ACT_THEM,
                'func': 'PKG_KLGV_V2_NGUOIDUNG.Them_KLGD_PL_NguoiDung',
                'iM': edu.system.iM,
                'strNguoiDung_Id': v.nd.ID,
                'strPhanLoai_Id': v.pl,
                'strNguoiThucHien_Id': edu.system.userId,
            });
        }).then(function (out) {
            $("#btnLuu_ThemND").removeClass("disabled");
            var loi = out.filter(function (x) { return !x.kq.ok; });
            var tenPL = {};
            me.dtPhanLoai.forEach(function (x) { tenPL[x.ID] = x.TEN; });
            var html = '<div class="alert ' + (loi.length ? 'alert-warning' : 'alert-success') + ' mb-0">Đã thêm ' + (out.length - loi.length) + '/' + out.length + ' dòng' + (boQua ? (', bỏ qua ' + boQua + ' dòng đã có') : '') + '.';
            if (loi.length) {
                html += '<ul class="mb-0">' + loi.slice(0, 10).map(function (x) {
                    return '<li>' + me.esc(x.item.nd.TENDAYDU || x.item.nd.TAIKHOAN) + ' – ' + me.esc(tenPL[x.item.pl]) + ': ' + me.esc(x.kq.msg) + '</li>';
                }).join("") + '</ul>';
            }
            html += '</div>';
            $("#zoneKetQua_Them").html(html);
            if (!loi.length) { me.arrND_Them = []; me.genND_Them(); }
            me.loadPL_NguoiDung();
        });
    },
    xoaND: function () {
        var me = this, ids = me.dongChon("tblPL_NguoiDung");
        if (!ids.length) { edu.system.alert("Chưa chọn dòng cần xóa.", "w"); return; }
        me.xacNhan("Gỡ " + ids.length + " dòng phân loại – người dùng đã chọn?", function () {
            me.chayLanLuot(ids, function (id) {
                return me.goi({
                    'action': me.ACT_XOA,
                    'func': 'PKG_KLGV_V2_NGUOIDUNG.Xoa_KLGD_PL_NguoiDung',
                    'iM': edu.system.iM,
                    'strId': id,
                    'strNguoiThucHien_Id': edu.system.userId,
                });
            }).then(function (out) {
                me.baoKetQua(out, "Xóa");
                me.loadPL_NguoiDung();
            });
        });
    },
};
