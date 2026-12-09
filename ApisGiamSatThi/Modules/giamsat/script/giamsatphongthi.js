/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Can bo giam sat ghi bien ban phong thi + vi pham CBCT (PKG_THI_GIAMSAT)
----------------------------------------------*/
function GSPhongThi() { };
GSPhongThi.prototype = {
    dtPhong: [],
    dtTinhTrang: [],
    dtLoaiViPham: [],
    dtCBCT: [],
    strPhong_Id: '',
    strBienBan_Id: '',

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        if (edu.system.pickerdate) edu.system.pickerdate();
        $("#txtGS_NgayThi").val(GSThi.homNay());
        GSThi.loadDotThi("dropGS_DotThi", function () { me.loadCaThi(); me.getList_Phong(); });
        edu.system.loadToCombo_DanhMucDuLieu("THI.GIAMSAT.TINHTRANGPHONG", "", "", function (dt) {
            me.dtTinhTrang = dt || [];
            GSThi.genOpt("dropGSPhong_TinhTrang", me.dtTinhTrang, 'ID', function (e) { return e.TEN; }, '-- Chọn tình trạng --');
        });
        edu.system.loadToCombo_DanhMucDuLieu("THI.GIAMSAT.VIPHAMCBCT", "", "", function (dt) { me.dtLoaiViPham = dt || []; });

        $("#dropGS_DotThi").change(function () { me.loadCaThi(); });
        $("#txtGS_NgayThi").change(function () { me.loadCaThi(); });
        $("#btnGS_TimKiem").click(function () { me.getList_Phong(); });
        $("#txtGS_TuKhoa").keypress(function (e) {
            if (e.which === 13) { e.preventDefault(); me.getList_Phong(); }
        });
        $("#zoneGS_DSPhong").delegate(".gs-the", "click", function () { me.moPhong(this.getAttribute("data-id")); });
        $("#zoneGS_DSPhong").delegate(".gs-the", "keypress", function (e) {
            if (e.which === 13) me.moPhong(this.getAttribute("data-id"));
        });
        $("#btnGSPhong_ThemVP").click(function () { me.themDongViPham(); });
        $("#zoneGSPhong_ViPham").delegate(".btnXoaDongVP", "click", function () { $(this).closest(".gs-vp-dong").remove(); });
        $("#btnGSPhong_Luu").click(function () { me.save_BienBan(); });
        $("#btnGSPhong_Huy").click(function () { me.rewrite(); });
        $("#zoneGSPhong_BienBan").delegate(".btnSuaBB", "click", function () { me.suaBienBan(this.getAttribute("data-id")); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaBB", "click", function () { me.delete_BienBan(this.getAttribute("data-id")); });
        $("#zoneGSPhong_BienBan").delegate(".btnXoaVP", "click", function () { me.delete_ViPham(this.getAttribute("data-id")); });
        $("#modalGSPhong").on("hidden.bs.modal", function () { me.getList_Phong(); });
    },

    loadCaThi: function () {
        var strNgay = $("#txtGS_NgayThi").val();
        if (!GSThi.ngayHopLe(strNgay)) return;
        GSThi.loadCaThi("dropGS_CaThi", $("#dropGS_DotThi").val(), strNgay);
    },

    /*------------------------------------------
    --Discription: Danh sach phong thi
    -------------------------------------------*/
    getList_Phong: function () {
        var me = this;
        var strNgay = $.trim($("#txtGS_NgayThi").val());
        if (!GSThi.ngayHopLe(strNgay)) { edu.system.alert("Ngày thi phải có dạng dd/mm/yyyy."); return; }
        if (!strNgay && !$("#dropGS_DotThi").val()) { edu.system.alert("Vui lòng chọn đợt thi hoặc ngày thi."); return; }
        $("#zoneGS_DSPhong").html('<div class="gs-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        GSThi.goi('LayDSPhongThi', {
            'strThi_DotThi_Id': $("#dropGS_DotThi").val(),
            'strNgayThi': strNgay,
            'strThi_CaThi_Id': $("#dropGS_CaThi").val(),
            'strTuKhoa': $.trim($("#txtGS_TuKhoa").val())
        }, function (dt) {
            me.dtPhong = dt || [];
            me.genList_Phong(me.dtPhong);
        }, function (err) {
            $("#zoneGS_DSPhong").html('<div class="gs-trong">' + GSThi.esc(GSThi.loi(err)) + '</div>');
        });
    },

    genList_Phong: function (dt) {
        var html = '', iDaGS = 0, iBatThuong = 0, iVP = 0;
        dt.forEach(function (e) {
            var cls = '', nhan = '';
            if (e.SOBIENBAN > 0) {
                iDaGS++;
                if (e.BINHTHUONG == 1 && !(e.SOVIPHAM > 0)) { cls = 'gs-binhthuong'; nhan = '<span class="gs-nhan luc">' + GSThi.esc(e.TINHTRANGPHONG) + '</span>'; }
                else { cls = 'gs-batthuong'; iBatThuong++; nhan = '<span class="gs-nhan do">' + GSThi.esc(e.TINHTRANGPHONG) + '</span>'; }
            }
            else nhan = '<span class="gs-nhan xam">Chưa giám sát</span>';
            if (e.SOVIPHAM > 0) { iVP += e.SOVIPHAM; nhan += '<span class="gs-nhan cam">' + e.SOVIPHAM + ' vi phạm CBCT</span>'; }
            if (e.SOSVKHAOSAT > 0) nhan += '<span class="gs-nhan xam">KS ' + e.SOSVDATRALOI + '/' + e.SOSVKHAOSAT + '</span>';
            html += '<div class="gs-the ' + cls + '" tabindex="0" role="button" data-id="' + GSThi.esc(e.ID) + '">'
                + '<h4>' + GSThi.esc(e.TENPHONGHOC || e.MAPHONGHOC || '(Chưa xếp phòng)') + (e.TENTOANHA ? ' <small class="text-muted">· ' + GSThi.esc(e.TENTOANHA) + '</small>' : '') + '</h4>'
                + '<div class="gs-dong"><i class="fa fa-clock-o"></i> ' + GSThi.esc(e.NGAYTHI) + ' · ' + GSThi.esc(e.TENCATHI || '') + ' (' + GSThi.esc(e.THOIGIAN) + ')</div>'
                + '<div class="gs-dong"><i class="fa fa-book"></i> ' + GSThi.esc(e.TENHOCPHAN || '') + (e.MAHOCPHAN ? ' (' + GSThi.esc(e.MAHOCPHAN) + ')' : '') + '</div>'
                + '<div class="gs-dong"><i class="fa fa-user"></i> ' + (e.CANBOCOITHI ? GSThi.esc(e.CANBOCOITHI) : '<span class="text-danger">Chưa có CBCT</span>') + '</div>'
                + '<div class="gs-dong"><i class="fa fa-users"></i> ' + (e.SOSV || 0) + ' sinh viên</div>'
                + nhan + '</div>';
        });
        $("#zoneGS_DSPhong").html(html || '<div class="gs-trong">Không có phòng thi phù hợp.</div>');
        $("#lblGS_TongPhong").text(dt.length);
        $("#lblGS_DaGiamSat").text(iDaGS);
        $("#lblGS_BatThuong").text(iBatThuong);
        $("#lblGS_ViPham").text(iVP);
    },

    /*------------------------------------------
    --Discription: Mo phong -> thong tin, CBCT, bien ban
    -------------------------------------------*/
    moPhong: function (strId) {
        var me = this;
        me.strPhong_Id = strId;
        me.rewrite();
        $("#zoneGSPhong_ThongTin").html('<i class="fa fa-spinner fa-spin"></i> Đang tải...');
        $("#zoneGSPhong_BienBan").html('');
        $("#modalGSPhong").modal("show");
        me.getDetail_Phong();
    },

    getDetail_Phong: function () {
        var me = this;
        GSThi.goi('LayTTPhongThi', { 'strThi_DanhSachThi_Id': me.strPhong_Id }, function (ds) {
            var tt = (ds.rsThongTin || [])[0] || {};
            me.dtCBCT = ds.rsCanBoCoiThi || [];
            $("#lblGSPhong_TieuDe").text('Phòng ' + (tt.TENPHONGHOC || tt.MAPHONGHOC || ''));
            $("#zoneGSPhong_ThongTin").html(
                '<div><b>' + GSThi.esc(tt.TENHOCPHAN || '') + '</b> ' + (tt.MAHOCPHAN ? '(' + GSThi.esc(tt.MAHOCPHAN) + ')' : '') + '</div>'
                + '<div><i class="fa fa-clock-o"></i> ' + GSThi.esc(tt.NGAYTHI) + ' · ' + GSThi.esc(tt.TENCATHI || '') + ' (' + GSThi.esc(tt.THOIGIAN) + ') · ' + GSThi.esc(tt.TENDOTTHI || '') + '</div>'
                + '<div><i class="fa fa-map-marker"></i> ' + GSThi.esc(tt.TENPHONGHOC || '') + (tt.TENTOANHA ? ' – ' + GSThi.esc(tt.TENTOANHA) : '') + ' · ' + (tt.SOSV || 0) + ' SV · Mã DS: ' + GSThi.esc(tt.MADANHSACHTHI || '') + '</div>'
                + '<div><i class="fa fa-user"></i> CBCT: ' + (me.dtCBCT.length ? me.dtCBCT.map(function (c) { return GSThi.esc(c.HOTEN) + (c.TAIKHOAN ? ' <span class="text-muted">(' + GSThi.esc(c.TAIKHOAN) + ')</span>' : ''); }).join(', ') : '<span class="text-danger">Chưa có</span>') + '</div>');
            me.genList_BienBan(ds.rsBienBan || [], ds.rsViPham || []);
        });
    },

    genList_BienBan: function (dtBB, dtVP) {
        var me = this;
        me.dtBienBan = dtBB;
        var html = '';
        dtBB.forEach(function (b) {
            var vps = dtVP.filter(function (v) { return v.THI_GIAMSAT_BIENBAN_ID == b.ID; });
            var laCuaToi = b.CANBOGIAMSAT_ID == edu.system.userId;
            html += '<div class="gs-bb"><div class="gs-bb-dau"><div>'
                + '<span class="gs-nhan ' + (b.BINHTHUONG == 1 ? 'luc' : 'do') + '" style="margin-top:0">' + GSThi.esc(b.TINHTRANGPHONG_TEN) + '</span> '
                + '<span class="text-muted">' + GSThi.esc(me.hienThiGio(b.THOIDIEMGIAMSAT)) + ' · ' + GSThi.esc(b.CANBOGIAMSAT_TEN || b.CANBOGIAMSAT_TAIKHOAN || '') + '</span></div>'
                + (laCuaToi ? '<div><a class="btn btn-default btn-xs btnSuaBB" data-id="' + b.ID + '"><i class="fa fa-pencil"></i> Sửa</a> '
                    + '<a class="btn btn-default btn-xs btnXoaBB" data-id="' + b.ID + '"><i class="fa fa-trash"></i> Xóa</a></div>' : '')
                + '</div>'
                + (b.SOSVCOMAT != null ? '<div>Số SV có mặt: <b>' + b.SOSVCOMAT + '</b></div>' : '')
                + (b.GHICHU ? '<div>Ghi chú: ' + GSThi.esc(b.GHICHU) + '</div>' : '')
                + (vps.length ? '<ul>' + vps.map(function (v) {
                    return '<li><b>' + GSThi.esc(v.CANBOCOITHI_TEN) + '</b>: ' + GSThi.esc(v.LOAIVIPHAM_TEN) + (v.MOTA ? ' – ' + GSThi.esc(v.MOTA) : '')
                        + (laCuaToi ? ' <a class="btnXoaVP text-danger" role="button" data-id="' + v.ID + '" title="Xóa vi phạm"><i class="fa fa-times"></i></a>' : '') + '</li>';
                }).join('') + '</ul>' : '')
                + '</div>';
        });
        $("#zoneGSPhong_BienBan").html(html || '<div class="text-muted">Chưa có biên bản nào.</div>');
    },

    hienThiGio: function (s) {
        // yyyymmddhh24miss -> dd/mm/yyyy hh:mi
        if (!s || s.length < 12) return s || '';
        return s.substr(6, 2) + '/' + s.substr(4, 2) + '/' + s.substr(0, 4) + ' ' + s.substr(8, 2) + ':' + s.substr(10, 2);
    },

    themDongViPham: function () {
        var me = this;
        if (!me.dtCBCT.length) { edu.system.alert("Phòng thi chưa có cán bộ coi thi."); return; }
        var optCB = '<option value="">-- Cán bộ coi thi --</option>' + me.dtCBCT.map(function (c) { return '<option value="' + GSThi.esc(c.ID) + '">' + GSThi.esc(c.HOTEN) + '</option>'; }).join('');
        var optVP = '<option value="">-- Loại vi phạm --</option>' + me.dtLoaiViPham.map(function (c) { return '<option value="' + GSThi.esc(c.ID) + '">' + GSThi.esc(c.TEN) + '</option>'; }).join('');
        $("#zoneGSPhong_ViPham").append('<div class="gs-vp-dong">'
            + '<select class="form-control gs-vp-cb" aria-label="Cán bộ coi thi">' + optCB + '</select>'
            + '<select class="form-control gs-vp-loai" aria-label="Loại vi phạm">' + optVP + '</select>'
            + '<input class="form-control gs-vp-mota" placeholder="Mô tả (không bắt buộc)" aria-label="Mô tả" />'
            + '<button type="button" class="btn btn-default btnXoaDongVP" title="Bỏ dòng"><i class="fa fa-times"></i></button></div>');
    },

    rewrite: function () {
        this.strBienBan_Id = '';
        $("#dropGSPhong_TinhTrang").val('');
        $("#txtGSPhong_SoSV").val('');
        $("#txtGSPhong_GhiChu").val('');
        $("#zoneGSPhong_ViPham").html('');
        $("#lblGSPhong_FormTieuDe").text('Ghi biên bản giám sát');
        $("#lblGSPhong_NutLuu").text('Lưu biên bản');
        $("#btnGSPhong_Huy").hide();
    },

    suaBienBan: function (strId) {
        var b = (this.dtBienBan || []).find(function (x) { return x.ID == strId; });
        if (!b) return;
        this.strBienBan_Id = strId;
        $("#dropGSPhong_TinhTrang").val(b.TINHTRANGPHONG_ID);
        $("#txtGSPhong_SoSV").val(b.SOSVCOMAT == null ? '' : b.SOSVCOMAT);
        $("#txtGSPhong_GhiChu").val(b.GHICHU || '');
        $("#zoneGSPhong_ViPham").html('');
        $("#lblGSPhong_FormTieuDe").text('Sửa biên bản (có thể thêm vi phạm)');
        $("#lblGSPhong_NutLuu").text('Cập nhật');
        $("#btnGSPhong_Huy").show();
        document.getElementById("lblGSPhong_FormTieuDe").scrollIntoView({ behavior: 'smooth' });
    },

    /*------------------------------------------
    --Discription: Luu bien ban + cac dong vi pham
    -------------------------------------------*/
    save_BienBan: function () {
        var me = this;
        var strTT = $("#dropGSPhong_TinhTrang").val();
        var strSoSV = $.trim($("#txtGSPhong_SoSV").val());
        if (!strTT) { edu.system.alert("Vui lòng chọn tình trạng phòng thi."); return; }
        if (strSoSV && !/^\d+$/.test(strSoSV)) { edu.system.alert("Số SV có mặt phải là số."); return; }
        var arrVP = [], bThieu = false;
        $("#zoneGSPhong_ViPham .gs-vp-dong").each(function () {
            var cb = $(this).find(".gs-vp-cb").val(), loai = $(this).find(".gs-vp-loai").val();
            if (!cb && !loai) return;
            if (!cb || !loai) { bThieu = true; return; }
            arrVP.push({ cb: cb, loai: loai, mota: $.trim($(this).find(".gs-vp-mota").val()) });
        });
        if (bThieu) { edu.system.alert("Mỗi dòng vi phạm cần chọn đủ cán bộ coi thi và loại vi phạm."); return; }
        var objTT = me.dtTinhTrang.find(function (x) { return x.ID == strTT; }) || {};
        if (objTT.HESO1 == 1 && arrVP.length) {
            edu.system.alert("Có vi phạm CBCT nhưng tình trạng đang chọn là \"" + objTT.TEN + "\". Vui lòng chọn lại tình trạng phù hợp.");
            return;
        }
        var $btn = $("#btnGSPhong_Luu").prop("disabled", true);
        var data = {
            'strTinhTrangPhong_Id': strTT,
            'dSoSVCoMat': strSoSV ? parseInt(strSoSV, 10) : -1,
            'strGhiChu': $.trim($("#txtGSPhong_GhiChu").val()),
            'strMinhChung': ''
        };
        var xong = function (strBB_Id) {
            me.save_ViPham(strBB_Id, arrVP, 0, function () {
                $btn.prop("disabled", false);
                edu.system.alert(me.strBienBan_Id ? "Cập nhật biên bản thành công!" : "Lưu biên bản thành công!");
                me.rewrite();
                me.getDetail_Phong();
            });
        };
        var loi = function (err) { $btn.prop("disabled", false); edu.system.alert(GSThi.loi(err), "w"); };
        if (me.strBienBan_Id) {
            data.strId = me.strBienBan_Id;
            GSThi.goi('Sua_Thi_GiamSat_BienBan', data, function () { xong(me.strBienBan_Id); }, loi);
        }
        else {
            data.strThi_DanhSachThi_Id = me.strPhong_Id;
            GSThi.goi('Them_Thi_GiamSat_BienBan', data, function (d, res) { xong(res.Id || d); }, loi);
        }
    },

    save_ViPham: function (strBB_Id, arrVP, i, cb) {
        var me = this;
        if (i >= arrVP.length) { cb(); return; }
        GSThi.goi('Them_Thi_GiamSat_ViPhamCBCT', {
            'strThi_GiamSat_BienBan_Id': strBB_Id,
            'strCanBoCoiThi_Id': arrVP[i].cb,
            'strLoaiViPham_Id': arrVP[i].loai,
            'strMoTa': arrVP[i].mota
        }, function () { me.save_ViPham(strBB_Id, arrVP, i + 1, cb); },
            function (err) { edu.system.alert(GSThi.loi(err), "w"); me.save_ViPham(strBB_Id, arrVP, i + 1, cb); });
    },

    delete_BienBan: function (strId) {
        var me = this;
        edu.system.confirm("Xóa biên bản này (kèm các vi phạm đã ghi)?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_BienBan', { 'strId': strId }, function () {
                edu.system.alert("Đã xóa biên bản.");
                if (me.strBienBan_Id == strId) me.rewrite();
                me.getDetail_Phong();
            });
        });
    },

    delete_ViPham: function (strId) {
        var me = this;
        edu.system.confirm("Xóa vi phạm này?");
        $("#btnYes").off("click").click(function () {
            GSThi.goi('Xoa_Thi_GiamSat_ViPhamCBCT', { 'strId': strId }, function () { me.getDetail_Phong(); });
        });
    }
};
