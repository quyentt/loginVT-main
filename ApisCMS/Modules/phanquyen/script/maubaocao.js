/*----------------------------------------------
--Author: AI (Claude)
--Date of created: 29/11/2026
--Note: Quản lý mẫu báo cáo — phân quyền theo vai trò / người dùng, xem tham số, xuất báo cáo.
--      Dữ liệu: package AICREATE_PQ_MAUBAOCAO (API CMS_AICreate_MauBaoCao_MH).
--      Gán theo người dùng dùng API có sẵn CMS_PhanQuyen_MauImport (pkg_phanquyen_dulieu).
--      Hàm xử lý + tham số của từng mã báo cáo: window.MAUBAOCAO_THAMSO (maubaocao_thamso.js, sinh từ code báo cáo).
----------------------------------------------*/
function MauBaoCao() { };
MauBaoCao.prototype = {
    API: 'CMS_AICreate_MauBaoCao_MH/',
    A_DSMAU: 'DSA4BRIMIDQDIC4CIC4P',
    A_VAITRO_THEOMAU: 'DSA4BRIXICgVMy4eFSkkLgwgNAPP',
    A_ND_THEOMAU: 'DSA4BRIPJjQuKAU0LyYeFSkkLgwgNAPP',
    A_DSVAITRO: 'DSA4BRIXICgVMy4P',
    A_CHUCNANG: 'DSA4BRICKTQiDyAvJh4VKSQuDCA0',
    A_TIMND: 'DSA4BRIPJjQuKAU0LyYeFSgsCigkLAPP',
    A_THEM_VT: 'FSkkLB4REB4MIDQILDEuMzUeFyAoFTMu',
    A_XOA_VT: 'GS4gHhEQHgwgNAgsMS4zNR4XICgVMy4P',
    // Tham số tự điền khi xuất (không bắt người dùng nhập)
    THAMSO_TUDONG: ['strNguoiThucHien_Id', 'strNguoiDangNhap_Id', 'strChucNang_Id'],

    iSoDong: 20,
    iTrang: 1,
    iTongMau: 0,
    strLoc: "",          // "" tat ca | DA da phan quyen | CHUA chua phan quyen
    dtMauTatCa: [],
    iTrangND: 1,
    iTongND: 0,
    dtMau: [],
    objMau: null,
    dtChucNang: [],
    mapThamSo: null,

    init: function () {
        var me = this;
        me.taoMapThamSo();
        me.getList_Mau();
        me.getList_VaiTro();

        $("#btnMb_Tim").click(function () { me.iTrang = 1; me.getList_Mau(); });
        $("#txtMb_TuKhoa").keypress(function (e) {
            if (e.which === 13) { e.preventDefault(); me.iTrang = 1; me.getList_Mau(); }
        });
        $("#btnMb_TrangTruoc").click(function () { if (me.iTrang > 1) { me.iTrang--; me.locMau(); } });
        $("#btnMb_TrangSau").click(function () { if (me.iTrang * me.iSoDong < me.iTongMau) { me.iTrang++; me.locMau(); } });
        // Rê chuột vào mã báo cáo → hiện mô tả
        $("#zoneMauBaoCao").on("mouseenter", "[data-mb-tip]", function () { me.hienTip(this); })
            .on("mouseleave", "[data-mb-tip]", function () { $("#zoneMb_Tip").removeClass("is-show"); });
        $("#zoneMb_Loc").on("click", ".mb-seg-btn", function () {
            $("#zoneMb_Loc .mb-seg-btn").removeClass("is-active");
            $(this).addClass("is-active");
            me.strLoc = $(this).attr("data-loc") || "";
            me.iTrang = 1;
            me.locMau();
        });
        $("#zoneMb_DSMau").on("click", ".mb-item", function (e) {
            if ($(e.target).closest(".mb-item-act").length) return;
            me.chonMau($(this).attr("data-id"));
        });
        $("#zoneMb_DSMau").on("keydown", ".mb-item", function (e) {
            if ((e.which === 13 || e.which === 32) && !$(e.target).closest(".mb-item-act").length) { e.preventDefault(); me.chonMau($(this).attr("data-id")); }
        });
        $("#zoneMb_DSMau").on("click", ".btnMb_TaiMau", function (e) {
            e.stopPropagation();
            me.taiFileMau(me.dtMau.find(function (x) { return x.ID === $(e.currentTarget).attr("data-id"); }), this);
        });
        $("#zoneMb_DSMau").on("click", ".btnMb_DiDenMau", function (e) {
            e.stopPropagation();
            me.diDenTuMau(me.dtMau.find(function (x) { return x.ID === $(e.currentTarget).attr("data-id"); }), this);
        });

        $("#zoneMauBaoCao").on("click", ".mb-tab", function () {
            var tab = $(this).attr("data-tab");
            $("#zoneMauBaoCao .mb-tab").removeClass("is-active");
            $(this).addClass("is-active");
            $("#zoneMauBaoCao .mb-pane").removeClass("is-active");
            $('#zoneMauBaoCao .mb-pane[data-pane="' + tab + '"]').addClass("is-active");
        });

        // Vai trò
        $("#btnMb_GanVaiTro").click(function () { me.save_VaiTro(); });
        $("#txtMb_TimChucNangVT").keypress(function (e) {
            if (e.which === 13) { e.preventDefault(); me.getList_ChucNang($(this).val()); }
        });
        $("#tblMb_VaiTro").on("click", ".btnMb_XoaVT", function () { me.delete_VaiTro($(this).attr("data-id")); });
        $("#tblMb_VaiTro").on("click", ".btnMb_MoVT", function () { me.diDenChucNang($(this).attr("data-cn"), $(this).attr("data-vt")); });

        // Người dùng
        $("#txtMb_TimNguoiDung").keypress(function (e) {
            if (e.which === 13) { e.preventDefault(); me.getList_TimNguoiDung($(this).val()); }
        });
        $("#btnMb_GanNguoiDung").click(function () { me.save_NguoiDung(); });
        $("#btnMb_LocNguoiDung").click(function () { me.iTrangND = 1; me.getList_NguoiDungTheoMau(); });
        $("#txtMb_LocNguoiDung").keypress(function (e) {
            if (e.which === 13) { e.preventDefault(); me.iTrangND = 1; me.getList_NguoiDungTheoMau(); }
        });
        $("#btnMb_NDTruoc").click(function () { if (me.iTrangND > 1) { me.iTrangND--; me.getList_NguoiDungTheoMau(); } });
        $("#btnMb_NDSau").click(function () { if (me.iTrangND * me.iSoDong < me.iTongND) { me.iTrangND++; me.getList_NguoiDungTheoMau(); } });
        $("#tblMb_NguoiDung").on("click", ".btnMb_XoaND", function () { me.delete_NguoiDung($(this).attr("data-id")); });
        $("#btnMb_GoTatCaND").click(function () { me.goTatCaNguoiDung(); });
        $("#btnMb_SuaTen").click(function () { me.batSuaTen(true); });
        $("#btnMb_HuyTen").click(function () { me.batSuaTen(false); });
        $("#btnMb_LuuTen").click(function () { me.luuTenMau(); });
        $("#txtMb_TenMoi").keydown(function (e) {
            if (e.which === 13) { e.preventDefault(); me.luuTenMau(); }
            else if (e.which === 27) { e.preventDefault(); me.batSuaTen(false); }
        });

        // Xuất
        $("#btnMb_Xuat").click(function () { me.xuatBaoCao(); });

        // File mẫu
        $("#zoneMauBaoCao").on("click", '.mb-tab[data-tab="filemau"]', function () { me.getFileMau(); });
        $("#dropMb_FileMau").on("change", function () { me.chonFileMau(parseInt($(this).val(), 10) || 0); });
        $("#btnMb_TaiLenFile").click(function () { me.taiLenFileMau(); });
        $("#zoneMb_Drop").on("click", function (e) { if (!$(e.target).closest("#btnMb_BoFile").length) $("#fileMb_TaiLen")[0].click(); })
            .on("keydown", function (e) { if (e.which === 13 || e.which === 32) { e.preventDefault(); $("#fileMb_TaiLen")[0].click(); } })
            .on("dragenter dragover", function (e) { e.preventDefault(); $(this).addClass("is-over"); })
            .on("dragleave dragend", function () { $(this).removeClass("is-over"); })
            .on("drop", function (e) {
                e.preventDefault(); $(this).removeClass("is-over");
                var dt = e.originalEvent.dataTransfer;
                if (dt && dt.files && dt.files.length) { $("#fileMb_TaiLen")[0].files = dt.files; me.hienFileChon(); }
            });
        $("#fileMb_TaiLen").on("change", function () { me.hienFileChon(); });
        $("#btnMb_BoFile").on("click", function (e) { e.stopPropagation(); $("#fileMb_TaiLen").val(""); me.hienFileChon(); });
        $("#tblMb_PhienBan").on("click", ".btnMb_KichHoatPB", function () { me.kichHoatPhienBan($(this).attr("data-pb")); });
        $("#tblMb_PhienBan").on("click", ".btnMb_TaiPB", function () { me.taiPhienBan($(this).attr("data-pb")); });
    },

    /*------------------------------------------
    --Discription: Tiện ích
    -------------------------------------------*/
    esc: function (s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    goiApi: function (strMa, strFunc, obj, fnOk, strKieu) {
        var me = this;
        obj.action = me.API + strMa;
        obj.func = 'AICREATE_PQ_MAUBAOCAO.' + strFunc;
        obj.iM = edu.system.iM;
        obj.strNguoiThucHien_Id = edu.system.userId;
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) fnOk(data);
                else edu.system.alert(strFunc + ": " + data.Message, "w");
            },
            error: function (er) { edu.system.alert(strFunc + " (er): " + JSON.stringify(er), "w"); },
            type: 'POST',
            action: obj.action,
            contentType: true,
            data: obj,
            fakedb: []
        }, false, false, false, null);
    },
    // Map mã báo cáo -> danh sách {project, trang, ham, thamso} (một mã có thể có ở nhiều project)
    taoMapThamSo: function () {
        var me = this;
        me.mapThamSo = {};
        (window.MAUBAOCAO_THAMSO || []).forEach(function (o) {
            var k = (o.ma || "").toUpperCase();
            (me.mapThamSo[k] = me.mapThamSo[k] || []).push(o);
        });
    },
    // Chọn đúng bản theo trang báo cáo (THONGTIN2) của mẫu
    timThamSo: function (objMau) {
        var me = this;
        var ds = me.mapThamSo[(objMau.MA || "").toUpperCase()] || [];
        if (ds.length <= 1) return ds[0] || null;
        var duongDan = (objMau.DUONGDAN || "").toLowerCase();
        var dung = ds.filter(function (o) { return (o.trang || "").toLowerCase() === duongDan; });
        if (dung.length) return dung[0];
        var khop = ds.filter(function (o) {
            var goc = (o.trang || "").toLowerCase().split("/modules/")[0];   // vd "/reportquanlydiem"
            return goc && duongDan.indexOf(goc + "/") === 0;
        });
        return khop[0] || ds[0];
    },

    /*------------------------------------------
    --Discription: Danh sách mẫu
    -------------------------------------------*/
    getList_Mau: function () {
        var me = this;
        $("#zoneMb_DSMau").html('<div class="mb-empty"><i class="fa fa-spinner fa-spin"></i> Đang tải...</div>');
        me.goiApi(me.A_DSMAU, 'LayDSMauBaoCao', {
            'strTuKhoa': $.trim($("#txtMb_TuKhoa").val()),
            'pageIndex': 1,
            'pageSize': 5000
        }, function (data) {
            me.dtMauTatCa = data.Data || [];
            me.locMau();
        });
    },
    hienTip: function (el) {
        var me = this;
        var id = $(el).attr("data-mb-tip");
        var m = (me.dtMauTatCa || []).find(function (x) { return x.ID === id; }) || (me.objMau && me.objMau.ID === id ? me.objMau : null);
        if (!m) return;
        var ts = me.timThamSo(m);
        var $t = $("#zoneMb_Tip");
        if (!$t.length) $t = $('<div id="zoneMb_Tip" role="tooltip"></div>').appendTo("body");
        var dong = function (n, v) { return v ? '<dt>' + n + '</dt><dd>' + v + '</dd>' : ''; };
        var html = '<div class="tip-ten">' + me.esc(m.TENHIENTHI || m.TEN || m.MA) + '</div>';
        html += '<div class="tip-ma">' + me.esc(m.MA) + '</div>';
        html += '<div class="tip-mota">' + (m.MOTA ? me.esc(m.MOTA) : '<i style="color:#94a3b8">Chưa có mô tả</i>') + '</div>';
        html += '<dl>';
        html += dong('Trang', me.esc(m.DUONGDAN || (ts ? ts.trang : '')));
        html += dong('Hàm', ts ? me.esc(ts.project) + ' → ' + me.esc(ts.ham) + '()' : '<i>không thấy trong code báo cáo</i>');
        html += dong('File mẫu', ts && ts.file && ts.file.length ? me.esc(ts.file.join(', ')) : '');
        html += dong('Tham số', ts ? String(ts.thamso.length) : '');
        html += dong('Phân quyền', (m.SO_VAITRO || 0) + ' vai trò · ' + (m.SO_NGUOIDUNG || 0) + ' người');
        html += dong('Xem trước', m.XEMFILE ? me.esc(m.XEMFILE) : '');
        html += '</dl>';
        $t.html(html).addClass("is-show");
        var r = el.getBoundingClientRect(), w = $t.outerWidth(), h = $t.outerHeight();
        var x = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
        var y = r.bottom + 8;
        if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 8);
        $t.css({ left: x + "px", top: y + "px" });
    },
    // Nap ca danh sach (vai chuc - vai tram mau) roi loc da phan / chua phan + chia trang tren trinh duyet
    daPhanQuyen: function (e) { return (parseInt(e.SO_VAITRO, 10) || 0) + (parseInt(e.SO_NGUOIDUNG, 10) || 0) > 0; },
    locMau: function () {
        var me = this;
        var tc = me.dtMauTatCa || [];
        var nDa = tc.filter(function (e) { return me.daPhanQuyen(e); }).length;
        $("#lblMb_LocTatCa").text(tc.length);
        $("#lblMb_LocDa").text(nDa);
        $("#lblMb_LocChua").text(tc.length - nDa);
        var ds = tc.filter(function (e) {
            return !me.strLoc || (me.strLoc === "DA") === me.daPhanQuyen(e);
        });
        me.iTongMau = ds.length;
        var iSoTrang = Math.max(1, Math.ceil(ds.length / me.iSoDong));
        if (me.iTrang > iSoTrang) me.iTrang = iSoTrang;
        if (me.iTrang < 1) me.iTrang = 1;
        me.dtMau = ds.slice((me.iTrang - 1) * me.iSoDong, me.iTrang * me.iSoDong);
        me.genList_Mau();
    },
    genList_Mau: function () {
        var me = this;
        var html = '';
        me.dtMau.forEach(function (e) {
            var ts = me.timThamSo(e);
            var coFile = (ts && ts.file && ts.file.length) || me.laDuongDanFile(e.DUONGDAN);
            html += '<div class="mb-item' + (me.objMau && me.objMau.ID === e.ID ? ' is-active' : '') + '" role="button" tabindex="0" data-id="' + me.esc(e.ID) + '">';
            html += '<div class="mb-item-main">';
            html += '<div class="mb-item-ten">' + me.esc(e.TENHIENTHI || e.TEN || e.MA) + '</div>';
            html += '<div class="mb-tags">';
            html += '<span class="mb-tag is-vt"><i class="fa fa-users"></i> ' + (e.SO_VAITRO || 0) + ' vai trò</span>';
            html += '<span class="mb-tag is-nd"><i class="fa fa-user"></i> ' + (e.SO_NGUOIDUNG || 0) + ' người</span>';
            if (!ts) html += '<span class="mb-tag">Chưa thấy trong code báo cáo</span>';
            html += '</div></div>';
            html += '<div class="mb-item-act">';
            html += '<button type="button" class="mb-mini btnMb_TaiMau" data-id="' + me.esc(e.ID) + '"' + (coFile ? ' title="Tải file mẫu: ' + me.esc(ts && ts.file && ts.file.length ? ts.file.join(", ") : e.DUONGDAN) + '"' : ' disabled title="Không thấy file mẫu trong code báo cáo"') + '><i class="fa fa-file-excel-o"></i> Tải file mẫu</button>';
            html += '<button type="button" class="mb-mini btnMb_DiDenMau" data-id="' + me.esc(e.ID) + '" title="Mở chức năng dùng mẫu này nhiều nhất"><i class="fa fa-external-link"></i> Đi đến chức năng</button>';
            html += '</div></div>';
        });
        $("#zoneMb_DSMau").html(html || '<div class="mb-empty">' + (me.strLoc === "DA" ? "Chưa có mẫu nào được phân quyền" : me.strLoc === "CHUA" ? "Mọi mẫu đều đã được phân quyền" : "Chưa có dữ liệu") + '</div>');
        var iSoTrang = Math.max(1, Math.ceil(me.iTongMau / me.iSoDong));
        $("#lblMb_TongMau").text(me.iTongMau + " mẫu");
        $("#lblMb_Trang").text("Trang " + me.iTrang + "/" + iSoTrang);
        $("#btnMb_TrangTruoc").prop("disabled", me.iTrang <= 1);
        $("#btnMb_TrangSau").prop("disabled", me.iTrang >= iSoTrang);
    },
    chonMau: function (strId) {
        var me = this;
        me.objMau = me.dtMau.find(function (e) { return e.ID === strId; }) || null;
        if (!me.objMau) return;
        $("#zoneMb_DSMau .mb-item").removeClass("is-active");
        $('#zoneMb_DSMau .mb-item[data-id="' + strId + '"]').addClass("is-active");
        $("#zoneMb_ChuaChon").hide();
        $("#zoneMb_DaChon").show();
        me.genThongTin();
        me.genThamSo();
        me.iTrangND = 1;
        $("#txtMb_LocNguoiDung").val("");
        me.getList_VaiTroTheoMau();
        me.getList_NguoiDungTheoMau();
        me.getList_ChucNang("");
        $("#dropMb_NguoiDung").html('<option value="">— Gõ tên rồi Enter để tìm —</option>');
        me.objFileMau = null; me.dsFileMau = [];
        if ($('#zoneMauBaoCao .mb-tab[data-tab="filemau"]').hasClass("is-active")) me.getFileMau();
    },
    genThongTin: function () {
        var me = this;
        var m = me.objMau, ts = me.timThamSo(m);
        me.batSuaTen(false);
        $("#lblMb_TenMau").text(m.TENHIENTHI || m.TEN || m.MA).attr("data-mb-tip", m.ID);
        var dong = function (nhan, giatri) { return '<dt>' + nhan + '</dt><dd>' + giatri + '</dd>'; };
        var html = '';
        html += dong('Xem trước', m.XEMFILE ? 'Có (' + me.esc(m.XEMFILE) + ')' : 'Không — tải thẳng file');
        if (ts) {
            html += dong('Tham số đọc', '<div class="mb-tags">' + ts.thamso.map(function (k) { return '<span class="mb-tag is-ts">' + me.esc(k) + '</span>'; }).join('') + '</div>');
        } else {
            html += dong('Code báo cáo', '<span class="mb-sub">Không tìm thấy mã này trong code báo cáo (có thể nằm ở project khác hoặc đã bị bỏ).</span>');
        }
        $("#zoneMb_ThongTin").html(html);
    },

    /*------------------------------------------
    --Discription: Vai trò
    -------------------------------------------*/
    getList_VaiTro: function () {
        var me = this;
        me.goiApi(me.A_DSVAITRO, 'LayDSVaiTro', { 'strTuKhoa': '' }, function (data) {
            var html = '<option value="">— Chọn vai trò —</option>';
            (data.Data || []).forEach(function (e) {
                html += '<option value="' + me.esc(e.ID) + '">' + me.esc(e.TEN) + ' (' + (e.SO_NGUOI || 0) + ' người)</option>';
            });
            $("#dropMb_VaiTro").html(html);
        });
    },
    getList_ChucNang: function (strTuKhoa) {
        var me = this;
        if (!me.objMau) return;
        me.goiApi(me.A_CHUCNANG, 'LayDSChucNang_TheoMau', {
            'strMauImport_Id': me.objMau.ID,
            'strTuKhoa': $.trim(strTuKhoa || '')
        }, function (data) {
            me.dtChucNang = data.Data || [];
            var html = '<option value="">' + (me.dtChucNang.length ? '— Chọn chức năng —' : '— Không có, gõ tìm ở ô dưới —') + '</option>';
            me.dtChucNang.forEach(function (e) {
                html += '<option value="' + me.esc(e.ID) + '">' + me.esc(e.TENCHUCNANG) + ' — ' + me.esc(e.UNGDUNG_TEN || '') + (e.SO_LAN_DUNG ? ' (đang dùng ' + e.SO_LAN_DUNG + ')' : '') + '</option>';
            });
            $("#dropMb_ChucNangVT, #dropMb_ChucNangND").html(html);
            if (me.dtChucNang.length === 1) $("#dropMb_ChucNangVT, #dropMb_ChucNangND").val(me.dtChucNang[0].ID);
        });
    },
    getList_VaiTroTheoMau: function () {
        var me = this;
        $("#tblMb_VaiTro").html('<tr><td colspan="4" class="mb-empty">Đang tải...</td></tr>');
        me.goiApi(me.A_VAITRO_THEOMAU, 'LayDSVaiTro_TheoMau', { 'strMauImport_Id': me.objMau.ID }, function (data) {
            var dt = data.Data || [], html = '';
            dt.forEach(function (e) {
                html += '<tr><td><b>' + me.esc(e.VAITRO_TEN || e.VAITRO_ID) + '</b></td>';
                html += '<td>' + me.esc(e.CHUCNANG_TEN) + '<div class="mb-sub">' + me.esc(e.UNGDUNG_TEN || '') + '</div></td>';
                html += '<td class="mb-num">' + (e.SO_NGUOI || 0) + '</td>';
                html += '<td class="mb-act" style="white-space:nowrap">';
                html += '<button type="button" class="mb-btn mb-btn-light btnMb_MoVT" style="height:30px;padding:0 10px;font-size:12.5px" data-cn="' + me.esc(e.CHUCNANG_ID) + '" data-vt="' + me.esc(e.VAITRO_ID) + '" title="Mở chức năng theo vai trò này"><i class="fa fa-external-link"></i> Mở</button> ';
                html += '<button type="button" class="mb-btn mb-btn-danger btnMb_XoaVT" data-id="' + me.esc(e.ID) + '" title="Gỡ quyền"><i class="fa fa-trash"></i> Gỡ</button></td></tr>';
            });
            $("#tblMb_VaiTro").html(html || '<tr><td colspan="4" class="mb-empty">Chưa gán cho vai trò nào</td></tr>');
            $("#lblMb_SoVaiTro").text("(" + dt.length + ")");
        });
    },
    save_VaiTro: function () {
        var me = this;
        var strVaiTro = $("#dropMb_VaiTro").val(), strChucNang = $("#dropMb_ChucNangVT").val();
        if (!strVaiTro) { edu.system.alert("Vui lòng chọn vai trò!"); return; }
        if (!strChucNang) { edu.system.alert("Vui lòng chọn chức năng có nút in báo cáo!"); return; }
        me.goiApi(me.A_THEM_VT, 'Them_PQ_MauImport_VaiTro', {
            'strVaiTro_Id': strVaiTro,
            'strChucNang_Id': strChucNang,
            'strMauImport_Id': me.objMau.ID
        }, function () {
            edu.system.alert("Đã gán mẫu cho vai trò.", "s");
            me.getList_VaiTroTheoMau();
            me.capNhatDem();
        });
    },
    delete_VaiTro: function (strId) {
        var me = this;
        edu.system.confirm("Gỡ quyền dùng mẫu này của vai trò đã chọn?");
        $("#btnYes").off("click").on("click", function () {
            me.goiApi(me.A_XOA_VT, 'Xoa_PQ_MauImport_VaiTro', { 'strId': strId }, function () {
                edu.system.alert("Đã gỡ quyền.", "s");
                me.getList_VaiTroTheoMau();
                me.capNhatDem();
            });
        });
    },

    // Tải file mẫu mà code báo cáo nạp: thử lần lượt <gốc report>/Upload/<thư mục>/<file> (thư mục theo code: Template/{MT}, Template/Common, Common...),
    // {MT} = strMaTruong nhập ở tab Xuất, mã trường mặc định trong code (vd COKHIVINHPHUC), rồi Common. Tải file đầu tiên có thật.
    taiFileMau: function (objMau, nut) {
        var me = this;
        if (!objMau) return;
        var ts = me.timThamSo(objMau);
        // Mẫu import: THONGTIN2 là đường dẫn file Excel/Word -> tải thẳng
        if ((!ts || !ts.file || !ts.file.length) && me.laDuongDanFile(objMau.DUONGDAN)) {
            var d = String(objMau.DUONGDAN).replace(/\\/g, "/");
            if (!/^https?:\/\//i.test(d)) d = (d.charAt(0) === "/" ? "" : "/") + d;
            me.taiVe(d);
            return;
        }
        if (!ts || !ts.file || !ts.file.length) { edu.system.alert("Không thấy file mẫu trong code báo cáo của mã " + me.esc(objMau.MA) + "."); return; }
        var $nut = $(nut), htmlCu = $nut.html();
        $nut.prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang tìm...');
        me.timFileMau(objMau, function (thay, dsUrl) {
            $nut.prop("disabled", false).html(htmlCu);
            if (!thay.length) {
                edu.system.alert("Không tìm thấy file mẫu trên máy chủ. Đã thử:<br>" + dsUrl.map(me.esc).join("<br>"), "w");
                return;
            }
            if (thay.length === 1) { me.taiVe(thay[0]); return; }
            edu.system.alert("Mẫu dùng " + thay.length + " file:<br>" + thay.map(function (u) {
                return '<a href="' + me.esc(u) + '" download>' + me.esc(decodeURIComponent(u.split("/").pop())) + '</a>';
            }).join("<br>"));
        });
    },
    // Dò file mẫu có thật trên máy chủ: cb(dsTimThay, dsDaThu). dsTimThay = ["/reportquanlydiem/Upload/Template/X/a.xlsx", ...]
    timFileMau: function (objMau, cb) {
        var me = this;
        var ts = me.timThamSo(objMau);
        if (!ts || !ts.file || !ts.file.length) { cb([], []); return; }
        var trang = (objMau.DUONGDAN || ts.trang || "");
        var i = trang.toLowerCase().indexOf("/modules/");
        var goc = i > 0 ? trang.substring(0, i) : (ts.trang || "").split("/Modules/")[0];
        if (!goc) { cb([], []); return; }
        var dsMT = [];
        var mtNhap = $.trim($('#zoneMb_ThamSo .mb-thamso[data-key="strMaTruong"]').val() || "");
        [mtNhap].concat(ts.mt || [], ["Common"]).forEach(function (x) { if (x && dsMT.indexOf(x) < 0) dsMT.push(x); });
        var dsUrl = [];
        ts.file.forEach(function (f) {
            (ts.thumuc && ts.thumuc.length ? ts.thumuc : ["Template/{MT}", "Template/Common", "Common", "{MT}"]).forEach(function (tm) {
                tm = String(tm || "").replace(/^\/+|\/+$/g, "");
                (tm.indexOf("{MT}") >= 0 ? dsMT : [""]).forEach(function (mt) {
                    var thuMuc = tm.replace("{MT}", mt);
                    var u = goc + "/Upload/" + (thuMuc ? thuMuc + "/" : "") + f;
                    if (dsUrl.indexOf(u) < 0) dsUrl.push(u);
                });
            });
        });
        var thay = [], k = 0, xong = false;
        (function thu() {
            if (k >= dsUrl.length) { ketThuc(); return; }
            var u = dsUrl[k++];
            $.ajax({ url: u, type: "HEAD", cache: false })
                .done(function () { var f = u.split("/").pop(); if (!thay.some(function (x) { return x.split("/").pop() === f; })) thay.push(u); })
                .always(function () { if (thay.length >= ts.file.length) ketThuc(); else thu(); });
        })();
        function ketThuc() { if (xong) return; xong = true; cb(thay, dsUrl); }
    },

    /*------------------------------------------
    --Discription: Tab File mẫu — tải lên bản sửa, kích hoạt bản gốc / bản tải lên, log (API CMS_AICreate_FileMau)
    -------------------------------------------*/
    urlApiFile: function (strHam) {
        var cms = (edu.system.objApi && edu.system.objApi.CMS) || "/cmsapi/api";
        if (cms.indexOf("http") !== 0) cms = (edu.system.apiUrlTemp || "") + cms;
        return cms + "/CMS_AICreate_FileMau/" + strHam;
    },
    tenNguoiDung: function () {
        return $.trim($("#lbUserName, .user-header .hidden-xs, .user-menu .hidden-xs").first().text() || edu.system.userName || "");
    },
    // Vào tab: dò file mẫu rồi nạp thông tin phiên bản
    getFileMau: function () {
        var me = this;
        if (!me.objMau) return;
        var strId = me.objMau.ID;
        $("#zoneMb_FileMau_ThongTin").html('<span class="mb-sub"><i class="fa fa-spinner fa-spin"></i> Đang tìm file mẫu trên máy chủ...</span>');
        $("#zoneMb_FileMau_Chon, #zoneMb_FileMau_Noi").hide();
        me.timFileMau(me.objMau, function (thay, dsUrl) {
            if (!me.objMau || me.objMau.ID !== strId) return;
            me.dsFileMau = thay;
            if (!thay.length) {
                $("#zoneMb_FileMau_ThongTin").html('<span class="mb-sub">Không tìm thấy file mẫu trên máy chủ' + (dsUrl.length ? ' (đã thử ' + dsUrl.length + ' đường dẫn)' : ' — mã này không có file mẫu trong code báo cáo') + '. Chỉ quản lý được file mẫu đã có trên máy chủ.</span>');
                return;
            }
            var html = '';
            thay.forEach(function (u, i) { html += '<option value="' + i + '">' + me.esc(decodeURIComponent(u)) + '</option>'; });
            $("#dropMb_FileMau").html(html);
            $("#zoneMb_FileMau_Chon").toggle(thay.length > 1);
            $("#zoneMb_FileMau_Noi").show();
            me.chonFileMau(0);
        });
    },
    chonFileMau: function (i) {
        var me = this;
        var u = (me.dsFileMau || [])[i];
        if (!u) return;
        var m = /^(\/[^\/]+)\/(.+)$/.exec(decodeURIComponent(u));
        me.objFileMau = m ? { strGoc: m[1], strDuongDan: m[2], url: u } : null;
        var duoi = (u.match(/\.[^.\/]+$/) || [""])[0].toLowerCase();
        $("#fileMb_TaiLen").attr("accept", duoi).val("");
        me.duoiFileMau = duoi;
        me.hienFileChon();
        me.getThongTinFileMau();
    },
    goiApiFile: function (strHam, obj, fnOk) {
        var me = this;
        obj.strGoc = me.objFileMau.strGoc;
        obj.strDuongDan = me.objFileMau.strDuongDan;
        obj.strNguoiTen = me.tenNguoiDung();
        $.ajax({
            url: me.urlApiFile(strHam), type: "POST", contentType: "application/json", data: JSON.stringify(obj),
            headers: { "Authorization": "Bearer " + edu.system.tokenJWT }
        }).done(function (d) {
            if (d && d.Success) fnOk(d);
            else edu.system.alert(strHam + ": " + me.esc((d && d.Message) || "Lỗi"), "w");
        }).fail(function (x) {
            if (x.status === 401 && edu.system.xuLy401) { edu.system.xuLy401(); return; }
            edu.system.alert(strHam + " (er): " + x.status, "w");
        });
    },
    getThongTinFileMau: function () {
        var me = this;
        if (!me.objFileMau) return;
        $("#zoneMb_FileMau_ThongTin").html('<span class="mb-sub"><i class="fa fa-spinner fa-spin"></i> Đang tải...</span>');
        me.goiApiFile("LayThongTin", {}, function (d) {
            var t = d.Data || {};
            var tenPB = function (ten) { return ten === "goc" ? "Bản gốc" : ten; };
            var kb = function (n) { return n ? (Math.round(n / 102.4) / 10) + " KB" : ""; };
            $("#zoneMb_FileMau_ThongTin").html(
                '<div><b>File đang dùng:</b> <code>' + me.esc(t.fileDangDung || me.objFileMau.strDuongDan) + '</code> — ' + kb(t.kichThuocDangDung) + ', sửa lúc ' + me.esc(t.ngaySuaDangDung || "") + '</div>' +
                '<div style="margin-top:4px"><b>Phiên bản đang kích hoạt:</b> <span class="mb-tag ' + (t.dangDung === "goc" ? 'is-vt' : 'is-nd') + '">' + me.esc(tenPB(t.dangDung || "goc")) + '</span></div>');
            var ds = (t.phienBan || []).slice();
            if (!ds.some(function (x) { return x.ten === "goc"; })) ds.unshift({ ten: "goc", loai: "GOC", ngay: "", nguoiTen: "", ghiChu: "File hiện tại (chưa có bản sửa nào)", kichThuoc: t.kichThuocDangDung });
            var html = '';
            ds.forEach(function (x) {
                var dangDung = (t.dangDung || "goc") === x.ten;
                html += '<tr><td><div class="mb-pb-loai">' + (x.loai === "GOC" ? '<span class="mb-tag is-vt">Gốc</span>' : '<span class="mb-tag is-nd">Người dùng</span>') + (dangDung ? ' <span class="mb-tag" style="background:#dcfce7;color:#166534"><i class="fa fa-check"></i> Đang dùng</span>' : '') + '</div></td>';
                html += '<td>' + me.esc(x.ngay || "") + '<div class="mb-sub">' + me.esc(x.ten === "goc" ? "" : x.ten) + '</div></td>';
                html += '<td>' + me.esc(x.nguoiTen || x.nguoiId || "") + '</td>';
                html += '<td>' + me.esc(x.ghiChu || "") + '</td>';
                html += '<td class="mb-num">' + kb(x.kichThuoc) + '</td>';
                html += '<td class="mb-act" style="white-space:nowrap;width:190px">';
                html += '<button type="button" class="mb-mini btnMb_TaiPB" data-pb="' + me.esc(x.ten) + '"><i class="fa fa-download"></i> Tải về</button> ';
                if (!dangDung) html += '<button type="button" class="mb-mini btnMb_KichHoatPB" data-pb="' + me.esc(x.ten) + '"><i class="fa fa-bolt"></i> Kích hoạt</button>';
                html += '</td></tr>';
            });
            $("#tblMb_PhienBan").html(html);
            var log = t.log || [], hl = '';
            var tenHD = { TAILEN: "Tải lên", KICHHOAT: "Kích hoạt", SAOLUU_GOC: "Sao lưu bản gốc" };
            log.forEach(function (l) {
                hl += '<tr><td>' + me.esc(l.ngay) + '</td><td>' + me.esc(l.nguoiTen || l.nguoiId || "") + '</td><td>' + me.esc(tenHD[l.hanhDong] || l.hanhDong) + '</td><td>' + me.esc(tenPB(l.phienBan || "")) + '</td><td>' + me.esc(l.ghiChu || "") + '</td></tr>';
            });
            $("#tblMb_LogFile").html(hl || '<tr><td colspan="5" class="mb-empty">Chưa có thay đổi nào</td></tr>');
        });
    },
    // O chon file gia lap: hien ten/dung luong file da chon
    hienFileChon: function () {
        var me = this;
        var f = ($("#fileMb_TaiLen")[0].files || [])[0];
        var duoi = me.duoiFileMau || "";
        $("#zoneMb_Drop").toggleClass("has-file", !!f);
        $("#btnMb_BoFile").toggle(!!f);
        $("#zoneMb_Drop .mb-drop-icon i").attr("class", f ? "fa fa-file-excel-o" : "fa fa-cloud-upload");
        if (f) {
            $("#lblMb_TenFile").text(f.name).attr("title", f.name);
            $("#lblMb_MoTaFile").text((Math.round(f.size / 102.4) / 10) + " KB · bấm để chọn file khác");
        } else {
            $("#lblMb_TenFile").text("Chọn file mẫu đã sửa").removeAttr("title");
            $("#lblMb_MoTaFile").text("Kéo thả file " + duoi + " vào đây hoặc bấm để chọn · tối đa 20MB");
        }
    },
    taiLenFileMau: function () {
        var me = this;
        if (!me.objFileMau) return;
        var f = $("#fileMb_TaiLen")[0].files[0];
        if (!f) { edu.system.alert("Vui lòng chọn file mẫu đã sửa!"); return; }
        var duoi = (me.objFileMau.strDuongDan.match(/\.[^.\/]+$/) || [""])[0].toLowerCase();
        if ((f.name.match(/\.[^.]+$/) || [""])[0].toLowerCase() !== duoi) { edu.system.alert("File tải lên phải có đuôi " + duoi + " giống file mẫu."); return; }
        if (f.size > 20 * 1024 * 1024) { edu.system.alert("File lớn hơn 20MB."); return; }
        var fd = new FormData();
        fd.append("file", f);
        fd.append("strGoc", me.objFileMau.strGoc);
        fd.append("strDuongDan", me.objFileMau.strDuongDan);
        fd.append("strGhiChu", $.trim($("#txtMb_GhiChuFile").val()));
        fd.append("strNguoiTen", me.tenNguoiDung());
        fd.append("dKichHoat", $("#chkMb_KichHoatNgay").is(":checked") ? "1" : "0");
        var $nut = $("#btnMb_TaiLenFile").prop("disabled", true);
        $.ajax({
            url: me.urlApiFile("TaiLen"), type: "POST", data: fd, processData: false, contentType: false,
            headers: { "Authorization": "Bearer " + edu.system.tokenJWT }
        }).done(function (d) {
            if (d && d.Success) {
                edu.system.alert($("#chkMb_KichHoatNgay").is(":checked") ? "Đã tải lên và kích hoạt bản sửa." : "Đã tải lên bản sửa (chưa kích hoạt).", "s");
                $("#fileMb_TaiLen").val(""); $("#txtMb_GhiChuFile").val(""); me.hienFileChon();
                me.getThongTinFileMau();
            }
            else edu.system.alert("TaiLen: " + me.esc((d && d.Message) || "Lỗi"), "w");
        }).fail(function (x) {
            if (x.status === 401 && edu.system.xuLy401) { edu.system.xuLy401(); return; }
            edu.system.alert("TaiLen (er): " + x.status, "w");
        }).always(function () { $nut.prop("disabled", false); });
    },
    kichHoatPhienBan: function (strPB) {
        var me = this;
        edu.system.confirm("Kích hoạt " + (strPB === "goc" ? "bản gốc" : "bản " + me.esc(strPB)) + "? Báo cáo sẽ dùng file này ngay.");
        $("#btnYes").off("click").on("click", function () {
            me.goiApiFile("KichHoat", { strPhienBan: strPB }, function () {
                edu.system.alert("Đã kích hoạt.", "s");
                me.getThongTinFileMau();
            });
        });
    },
    taiPhienBan: function (strPB) {
        var me = this;
        var xhr = new XMLHttpRequest();
        xhr.open("POST", me.urlApiFile("TaiPhienBan"));
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.setRequestHeader("Authorization", "Bearer " + edu.system.tokenJWT);
        xhr.responseType = "blob";
        xhr.onload = function () {
            if (xhr.status !== 200) { edu.system.alert("Không tải được phiên bản (" + xhr.status + ").", "w"); return; }
            var ten = me.objFileMau.strDuongDan.split("/").pop().replace(/(\.[^.]+)$/, "_" + strPB + "$1");
            var a = document.createElement("a");
            a.href = URL.createObjectURL(xhr.response); a.download = ten;
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        };
        xhr.send(JSON.stringify({ strGoc: me.objFileMau.strGoc, strDuongDan: me.objFileMau.strDuongDan, strPhienBan: strPB }));
    },
    laDuongDanFile: function (s) {
        return /\.(xlsx?|docx?|csv)(\?.*)?$/i.test(String(s || ""));
    },
    taiVe: function (strUrl) {
        var a = document.createElement("a");
        a.href = strUrl; a.download = decodeURIComponent(strUrl.split("/").pop());
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    },
    // Đi đến chức năng dùng mẫu nhiều nhất (theo phân quyền người dùng / vai trò hiện có)
    diDenTuMau: function (objMau, nut) {
        var me = this;
        if (!objMau) return;
        $(nut).prop("disabled", true);
        me.goiApi(me.A_CHUCNANG, 'LayDSChucNang_TheoMau', { 'strMauImport_Id': objMau.ID, 'strTuKhoa': '' }, function (data) {
            $(nut).prop("disabled", false);
            var ds = data.Data || [];
            if (!ds.length) { edu.system.alert("Mẫu này chưa gắn với chức năng nào (chưa phân quyền cho ai)."); return; }
            me.diDenChucNang(ds[0].ID, ds[0].CHUNG_UNGDUNG_ID, ds[0]);
        });
    },
    // Mở chức năng ở tab mới: indexi.aspx#<ChucNang_Id><VaiTro_Id> (Core/Corei tự vào nếu người đăng nhập có vai trò + chức năng đó).
    // Chưa chọn vai trò thì dùng ứng dụng của chức năng (vai trò = ứng dụng).
    diDenChucNang: function (strChucNang_Id, strVaiTro_Id, objCN) {
        var me = this;
        if (!strChucNang_Id) { edu.system.alert("Vui lòng chọn chức năng!"); return; }
        if (!strVaiTro_Id) {
            var cn = objCN || me.dtChucNang.find(function (e) { return e.ID === strChucNang_Id; }) || {};
            strVaiTro_Id = cn.CHUNG_UNGDUNG_ID || "";
        }
        if (!strVaiTro_Id) { edu.system.alert("Không xác định được vai trò của chức năng này."); return; }
        var strUrl = window.location.pathname.replace(/[^\/]*$/, "") + "indexi.aspx#" + (strChucNang_Id + strVaiTro_Id).toLowerCase();
        var win = window.open(strUrl, "_blank");
        if (!win) edu.system.alert("Trình duyệt chặn mở tab mới. Đường dẫn: " + me.esc(window.location.origin + strUrl));
    },

    /*------------------------------------------
    --Discription: Người dùng
    -------------------------------------------*/
    getList_NguoiDungTheoMau: function () {
        var me = this;
        $("#tblMb_NguoiDung").html('<tr><td colspan="3" class="mb-empty">Đang tải...</td></tr>');
        me.goiApi(me.A_ND_THEOMAU, 'LayDSNguoiDung_TheoMau', {
            'strMauImport_Id': me.objMau.ID,
            'strTuKhoa': $.trim($("#txtMb_LocNguoiDung").val()),
            'pageIndex': me.iTrangND,
            'pageSize': me.iSoDong
        }, function (data) {
            var dt = data.Data || [], html = '';
            me.iTongND = parseInt(data.Pager, 10) || 0;
            dt.forEach(function (e) {
                html += '<tr><td><b>' + me.esc(e.NGUOIDUNG_TENDAYDU || '') + '</b><div class="mb-sub">' + me.esc(e.NGUOIDUNG_TAIKHOAN || e.NGUOIDUNG_ID) + '</div></td>';
                html += '<td>' + me.esc(e.CHUCNANG_TEN) + '<div class="mb-sub">' + me.esc(e.UNGDUNG_TEN || '') + '</div></td>';
                html += '<td class="mb-act"><button type="button" class="mb-btn mb-btn-danger btnMb_XoaND" data-id="' + me.esc(e.ID) + '" title="Gỡ quyền"><i class="fa fa-trash"></i> Gỡ</button></td></tr>';
            });
            $("#tblMb_NguoiDung").html(html || '<tr><td colspan="3" class="mb-empty">Chưa gán cho người dùng nào</td></tr>');
            var iSoTrang = Math.max(1, Math.ceil(me.iTongND / me.iSoDong));
            $("#lblMb_NDTrang").text(me.iTongND + " dòng — trang " + me.iTrangND + "/" + iSoTrang);
            $("#btnMb_NDTruoc").prop("disabled", me.iTrangND <= 1);
            $("#btnMb_NDSau").prop("disabled", me.iTrangND >= iSoTrang);
            $("#lblMb_SoNguoiDung").text("(" + me.iTongND + ")");
        });
    },
    getList_TimNguoiDung: function (strTuKhoa) {
        var me = this;
        if ($.trim(strTuKhoa).length < 2) { edu.system.alert("Gõ ít nhất 2 ký tự để tìm người dùng."); return; }
        me.goiApi(me.A_TIMND, 'LayDSNguoiDung_TimKiem', { 'strTuKhoa': $.trim(strTuKhoa) }, function (data) {
            var dt = data.Data || [];
            var html = '<option value="">' + (dt.length ? '— Chọn người dùng (' + dt.length + ') —' : '— Không tìm thấy —') + '</option>';
            dt.forEach(function (e) {
                html += '<option value="' + me.esc(e.ID) + '">' + me.esc(e.FULLNAME || '') + ' — ' + me.esc(e.NAME || '') + '</option>';
            });
            $("#dropMb_NguoiDung").html(html);
            if (dt.length === 1) $("#dropMb_NguoiDung").val(dt[0].ID);
        });
    },
    save_NguoiDung: function () {
        var me = this;
        var strNguoiDung = $("#dropMb_NguoiDung").val(), strChucNang = $("#dropMb_ChucNangND").val();
        if (!strNguoiDung) { edu.system.alert("Vui lòng tìm và chọn người dùng!"); return; }
        if (!strChucNang) { edu.system.alert("Vui lòng chọn chức năng có nút in báo cáo!"); return; }
        var cn = me.dtChucNang.find(function (e) { return e.ID === strChucNang; }) || {};
        var obj_save = {
            'action': 'CMS_PhanQuyen_MauImport/ThemMoi',
            'strId': '',
            'strUngDung_Id': cn.CHUNG_UNGDUNG_ID || '',
            'strChucNang_Id': strChucNang,
            'strMauImport_Id': me.objMau.ID,
            'strNguoiDung_Id': strNguoiDung,
            'strNguoiThucHien_Id': edu.system.userId
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Đã gán mẫu cho người dùng.", "s");
                    me.getList_NguoiDungTheoMau();
                    me.capNhatDem();
                }
                else edu.system.alert(obj_save.action + ": " + data.Message, "w");
            },
            error: function (er) { edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w"); },
            type: 'POST', action: obj_save.action, contentType: true, data: obj_save, fakedb: []
        }, false, false, false, null);
    },
    delete_NguoiDung: function (strId) {
        var me = this;
        edu.system.confirm("Gỡ quyền dùng mẫu này của người dùng đã chọn?");
        $("#btnYes").off("click").on("click", function () {
            // strNguoiTao_Id = người thực hiện, thủ tục ghi vào PHANQUYEN_MAUIMPORT_LS
            var obj_delete = { 'action': 'CMS_PhanQuyen_MauImport/Xoa', 'strIds': strId, 'strNguoiTao_Id': edu.system.userId, 'strNguoiThucHien_Id': edu.system.userId };
            edu.system.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        edu.system.alert("Đã gỡ quyền.", "s");
                        me.getList_NguoiDungTheoMau();
                        me.capNhatDem();
                    }
                    else edu.system.alert(obj_delete.action + ": " + data.Message, "w");
                },
                error: function (er) { edu.system.alert(obj_delete.action + " (er): " + JSON.stringify(er), "w"); },
                type: 'POST', action: obj_delete.action, contentType: true, data: obj_delete, fakedb: []
            }, false, false, false, null);
        });
    },
    // Gỡ quyền dùng mẫu của toàn bộ người dùng: lấy hết dòng gán rồi xóa theo lô (ParamIds VARCHAR2 4000 → 100 ID/lần)
    goTatCaNguoiDung: function () {
        var me = this;
        if (!me.objMau) return;
        var objMau = me.objMau;
        var strTen = objMau.TENHIENTHI || objMau.TEN || objMau.MA;
        me.goiApi(me.A_ND_THEOMAU, 'LayDSNguoiDung_TheoMau', {
            'strMauImport_Id': objMau.ID, 'strTuKhoa': '', 'pageIndex': 1, 'pageSize': 100000
        }, function (data) {
            var dsId = (data.Data || []).map(function (e) { return e.ID; }).filter(function (x) { return x; });
            if (!dsId.length) { edu.system.alert("Mẫu này chưa gán cho người dùng nào."); return; }
            edu.system.confirm("Gỡ quyền dùng mẫu <b>" + me.esc(strTen) + "</b> của <b>toàn bộ " + dsId.length + " người dùng</b>?<br>Quyền theo vai trò giữ nguyên. Lịch sử gỡ được lưu ở PHANQUYEN_MAUIMPORT_LS.");
            $("#btnYes").off("click").on("click", function () {
                var lo = [], i;
                for (i = 0; i < dsId.length; i += 100) lo.push(dsId.slice(i, i + 100));
                var nut = $("#btnMb_GoTatCaND"), htmlNut = nut.html(), daGo = 0, iLo = 0;
                nut.prop("disabled", true);
                var xong = function (strLoi) {
                    nut.prop("disabled", false).html(htmlNut);
                    me.getList_NguoiDungTheoMau();
                    me.capNhatDem();
                    if (strLoi) edu.system.alert("Đã gỡ " + daGo + "/" + dsId.length + " người dùng, dừng vì lỗi: " + me.esc(strLoi), "w");
                    else edu.system.alert("Đã gỡ quyền của " + daGo + " người dùng.", "s");
                };
                var goLo = function () {
                    if (iLo >= lo.length) { xong(""); return; }
                    nut.html('<i class="fa fa-spinner fa-spin"></i> Đang gỡ ' + daGo + '/' + dsId.length);
                    var obj = { 'action': 'CMS_PhanQuyen_MauImport/Xoa', 'strIds': lo[iLo].join(','), 'strNguoiTao_Id': edu.system.userId, 'strNguoiThucHien_Id': edu.system.userId };
                    edu.system.makeRequest({
                        success: function (d) {
                            if (d.Success) { daGo += lo[iLo].length; iLo++; goLo(); }
                            else xong(d.Message || "không rõ");
                        },
                        error: function (er) { xong(JSON.stringify(er)); },
                        type: 'POST', action: obj.action, contentType: true, data: obj, fakedb: []
                    }, false, false, false, null);
                };
                goLo();
            });
        });
    },

    /*------------------------------------------
    --Discription: Sửa tên hiển thị mẫu (THONGTIN1 của CHUNG_DULIEUDANHMUC) qua API có sẵn CMS_DanhMucDuLieu
    -------------------------------------------*/
    batSuaTen: function (bat) {
        var me = this;
        if (bat && me.objMau) {
            $("#txtMb_TenMoi").val(me.objMau.TENHIENTHI || me.objMau.TEN || '');
            $("#lblMb_TenMau, #btnMb_SuaTen").hide();
            $("#zoneMb_SuaTen").css("display", "flex");
            $("#txtMb_TenMoi").focus().select();
        } else {
            $("#zoneMb_SuaTen").hide();
            $("#lblMb_TenMau, #btnMb_SuaTen").show();
        }
    },
    luuTenMau: function () {
        var me = this;
        if (!me.objMau) return;
        var strId = me.objMau.ID, strTenMoi = $.trim($("#txtMb_TenMoi").val());
        if (!strTenMoi) { edu.system.alert("Vui lòng nhập tên mẫu!"); return; }
        if (strTenMoi === (me.objMau.TENHIENTHI || '')) { me.batSuaTen(false); return; }
        var nut = $("#btnMb_LuuTen").prop("disabled", true);
        var loi = function (s) { nut.prop("disabled", false); edu.system.alert(s, "w"); };
        // SuaDuLieuDanhMuc ghi đè cả dòng → lấy chi tiết hiện tại rồi gửi lại nguyên, chỉ đổi THONGTIN1
        var obj_ct = { 'action': 'CMS_DanhMucDuLieu/LayChiTiet', 'type': 'GET', 'strId': strId, 'strTieuChiSapXep': '' };
        edu.system.makeRequest({
            success: function (data) {
                var r = data.Success && data.Data ? (Array.isArray(data.Data) ? data.Data[0] : data.Data) : null;
                if (!r) { loi("CMS_DanhMucDuLieu/LayChiTiet: " + (data.Message || "không đọc được dòng mẫu")); return; }
                var v = function (k) { var x = r[k]; if (x === undefined) x = r[k.toLowerCase()]; return x == null ? "" : String(x); };
                var so = function (k) { var x = parseFloat(v(k)); return isNaN(x) ? 0 : x; };
                if (v("ID") && v("ID") !== strId) { loi("Dòng đọc về không khớp mẫu đang chọn."); return; }
                var obj = {
                    'action': 'CMS_DanhMucDuLieu/CapNhat',
                    'strId': strId,
                    'strTen': v("TEN"),
                    'strMa': v("MA"),
                    'strQuanHeCha_Id': v("QUANHECHA_ID"),
                    'strChung_TenDanhMuc_Id': v("CHUNG_TENDANHMUC_ID"),
                    'dHeSo1': so("HESO1"), 'dHeSo2': so("HESO2"), 'dHeSo3': so("HESO3"),
                    'strThongTin1': strTenMoi,
                    'strThongTin2': v("THONGTIN2"), 'strThongTin3': v("THONGTIN3"), 'strThongTin4': v("THONGTIN4"),
                    'strThongTin5': v("THONGTIN5"), 'strThongTin6': v("THONGTIN6"), 'strThongTin7': v("THONGTIN7"), 'strThongTin8': v("THONGTIN8"),
                    'strMoTa': v("MOTA"),
                    'dTrangThai': so("TRANGTHAI"),
                    'strNguoiThucHien_Id': edu.system.userId
                };
                if (!obj.strMa || !obj.strChung_TenDanhMuc_Id) { loi("Thiếu mã / danh mục của mẫu, không sửa để tránh mất dữ liệu."); return; }
                edu.system.makeRequest({
                    success: function (d) {
                        nut.prop("disabled", false);
                        if (!d.Success) { edu.system.alert("CMS_DanhMucDuLieu/CapNhat: " + d.Message, "w"); return; }
                        [me.objMau].concat(me.dtMauTatCa || [], me.dtMau || []).forEach(function (e) { if (e && e.ID === strId) e.TENHIENTHI = strTenMoi; });
                        $("#lblMb_TenMau").text(strTenMoi);
                        me.batSuaTen(false);
                        me.locMau();
                        edu.system.alert("Đã đổi tên mẫu. Màn in báo cáo cần F5 để thấy tên mới.", "s");
                    },
                    error: function (er) { loi("CMS_DanhMucDuLieu/CapNhat (er): " + JSON.stringify(er)); },
                    type: 'POST', action: obj.action, contentType: true, data: obj, fakedb: []
                }, false, false, false, null);
            },
            error: function (er) { loi("CMS_DanhMucDuLieu/LayChiTiet (er): " + JSON.stringify(er)); },
            type: 'GET', action: obj_ct.action, contentType: true, data: obj_ct, fakedb: []
        }, false, false, false, null);
    },
    // Cập nhật số vai trò / người trên danh sách mẫu mà không tải lại cả trang
    capNhatDem: function () {
        var me = this;
        var strId = me.objMau.ID;
        me.goiApi(me.A_DSMAU, 'LayDSMauBaoCao', { 'strTuKhoa': $.trim($("#txtMb_TuKhoa").val()), 'pageIndex': 1, 'pageSize': 5000 }, function (data) {
            me.dtMauTatCa = data.Data || [];
            me.objMau = me.dtMauTatCa.find(function (e) { return e.ID === strId; }) || me.objMau;
            me.locMau();
        });
    },

    /*------------------------------------------
    --Discription: Xuất báo cáo
    -------------------------------------------*/
    genThamSo: function () {
        var me = this;
        var ts = me.timThamSo(me.objMau);
        var ds = ts ? ts.thamso.filter(function (k) { return me.THAMSO_TUDONG.indexOf(k) < 0; }) : [];
        var html = '';
        ds.forEach(function (k) {
            var nhan = k.replace(/^str|^d(?=[A-Z])/, '').replace(/_Id$/i, ' (Id)').replace(/_/g, ' ');
            html += '<div><label class="mb-label" for="txtMbTs_' + me.esc(k) + '">' + me.esc(nhan) + ' <span class="mb-sub">' + me.esc(k) + '</span></label>';
            html += '<input type="text" class="mb-input mb-thamso" id="txtMbTs_' + me.esc(k) + '" data-key="' + me.esc(k) + '" /></div>';
        });
        $("#zoneMb_ThamSo").html(html || '<div class="mb-sub">Không có tham số cần nhập (hoặc chưa thấy mã này trong code báo cáo).</div>');
        $("#lblMb_GhiChuXuat").html('<i class="fa fa-info-circle"></i> Tự điền sẵn: ' + me.THAMSO_TUDONG.join(', ') +
            '. Ô có "(Id)" nhận mã định danh (GUID) như trên màn hình gốc của báo cáo; để trống nếu không lọc.');
        $("#btnMb_Xuat").prop("disabled", !(me.objMau.DUONGDAN || ts));
    },
    xuatBaoCao: function () {
        var me = this;
        var m = me.objMau, ts = me.timThamSo(m);
        var strTrang = m.DUONGDAN || (ts ? ts.trang : '');
        if (!strTrang) { edu.system.alert("Mẫu chưa khai trang báo cáo (THONGTIN2)."); return; }
        // edu.system.report() tìm mẫu trong dtMauBaoCao để biết có xem trước (XEMFILE) không
        if (!Array.isArray(edu.system.dtMauBaoCao)) edu.system.dtMauBaoCao = [];
        if (!edu.system.dtMauBaoCao.find(function (e) { return e.MAUIMPORT_MA == m.MA; })) {
            edu.system.dtMauBaoCao.push({ MAUIMPORT_MA: m.MA, MAUIMPORT_ID: m.ID, XEMFILE: m.XEMFILE, MAUIMPORT_DUONGDAN: strTrang });
        }
        edu.system.report(m.MA, strTrang, function (addKeyValue) {
            addKeyValue("strNguoiDangNhap_Id", edu.system.userId);
            addKeyValue("strChucNang_Id", edu.system.strChucNang_Id);
            $("#zoneMb_ThamSo .mb-thamso").each(function () {
                var v = $.trim($(this).val());
                if (v !== "") addKeyValue($(this).attr("data-key"), v);
            });
        });
    }
};
