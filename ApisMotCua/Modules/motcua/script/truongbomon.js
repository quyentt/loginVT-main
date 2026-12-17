/*----------------------------------------------
--Author: AICreate
--Date of created: 17/12/2026
--Note: Gan truong bo mon (nguoi duyet) cho buoc 1 cua loai de nghi XIN_SUADIEM theo bo mon quan ly hoc phan.
--  Dung API san co cua PKG_MC_DENGHI: LayDSMC_Loai, LayTTMC_Loai, LayDSDonVi (co SOHOCPHAN), TimNguoiDung,
--  Them_MC_NguoiNhan (DONVI_ID = bo mon), Xoa_MC_NguoiNhan. Ghi can chuc nang MC.CAUHINH (package kiem tra).
--  Dong nguoi nhan DONVI_ID NULL = nguoi duyet mac dinh (bo mon chua gan).
----------------------------------------------*/
function MCTruongBM() { };
MCTruongBM.prototype = {
    maLoai: 'XIN_SUADIEM',
    loaiId: '',
    buoc: null,        // buoc 1 cua loai
    dsDonVi: [],
    dsNN: [],          // nguoi nhan cua buoc
    dvDangGan: null,   // null = mac dinh
    chon: {},          // id -> {ID, TAIKHOAN, HOTEN}
    dsCanBo: null,

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        $("#txtMCB_Loc, #dropMCB_Loc, #chkMCB_TatCa").on("input change", function () { me.genBang(); });
        $("#btnMCB_ThemMacDinh").click(function () { me.moGan(null); });
        $("#tblMCB").on("click", "button[data-gan]", function () {
            var id = this.getAttribute("data-gan");
            me.moGan(me.dsDonVi.filter(function (d) { return d.ID === id; })[0]);
        });
        $("#mcTruongBM").on("click", "button[data-xoann]", function () {
            var id = this.getAttribute("data-xoann"), ten = this.getAttribute("data-ten");
            MC.xacNhan('Gỡ người duyệt "' + MC.esc(ten) + '"?', function () { me.ghi('Xoa_MC_NguoiNhan', { 'strIds': id }); });
        });
        $("#btnMCB_Excel").click(function () {
            MC.xuat({ tieuDe: 'TRƯỞNG BỘ MÔN DUYỆT ĐỀ NGHỊ SỬA ĐIỂM', thongTin: ['Ngày xuất: ' + MC.homNay()], bang: [{ id: 'tblMCB', ten: 'Truong BM' }] });
        });

        var tg = null;
        $("#txtMCB_Tim").on("input focus", function () {
            clearTimeout(tg);
            var q = $.trim(this.value);
            tg = setTimeout(function () { me.timNguoi(q); }, 250);
        });
        $("#zoneMCB_KQ").on("click", "button[data-u]", function () {
            var u = JSON.parse(this.getAttribute("data-u"));
            me.chon[u.ID] = u;
            me.genChon();
        });
        $("#zoneMCB_Chon").on("click", "button[data-bo]", function () {
            delete me.chon[this.getAttribute("data-bo")];
            me.genChon();
        });
        $("#btnMCB_Luu").click(function () { me.luuGan(); });

        me.getLoai();
    },

    /*------------------------------------------
    --Discription: [1] ACCESS DB
    -------------------------------------------*/
    getLoai: function () {
        var me = this;
        $("#tblMCB tbody").html('<tr><td colspan="6" class="gs-mo" style="text-align:center;padding:24px"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        MC.goi('LayDSMC_Loai', { 'strTuKhoa': '', 'strHieuLuc': '' }, function (dt) {
            var l = MC.mang(dt).filter(function (x) { return x.MA === me.maLoai; })[0];
            if (!l) { me.baoLoi('Chưa có loại đề nghị "' + me.maLoai + '" (Đề nghị sửa điểm) — kiểm tra màn Cấu hình loại đề nghị.'); return; }
            me.loaiId = l.ID;
            MC.goi('LayDSDonVi', {}, function (dv) {
                me.dsDonVi = MC.mang(dv);
                me.getNguoiNhan();
            }, function (e) { me.baoLoi(e); });
        }, function (e) { me.baoLoi(e); });
    },
    getNguoiNhan: function () {
        var me = this;
        MC.goi('LayTTMC_Loai', { 'strId': me.loaiId }, function (d) {
            var buoc = MC.mang(d.rsBuoc).sort(function (a, b) { return (+a.THUTU || 0) - (+b.THUTU || 0); });
            me.buoc = buoc[0] || null;
            if (!me.buoc) { me.baoLoi('Loại đề nghị sửa điểm chưa có bước xử lý.'); return; }
            $("#lblMCB_Buoc").text('1 — ' + (me.buoc.TEN || ''));
            me.dsNN = MC.mang(d.rsNguoiNhan).filter(function (x) { return x.MC_LOAI_BUOC_ID === me.buoc.ID && x.NGUOIDUNG_ID; });
            me.genMacDinh();
            me.genBang();
        }, function (e) { me.baoLoi(e); });
    },
    timNguoi: function (q) {
        var me = this, $kq = $("#zoneMCB_KQ");
        var hien = function (a) {
            var t = MC.khongDau ? MC.khongDau(q) : q.toLowerCase();
            var b = q ? a.filter(function (u) {
                var s = (u.HOTEN || '') + ' ' + (u.TAIKHOAN || '');
                return (MC.khongDau ? MC.khongDau(s) : s.toLowerCase()).indexOf(t) >= 0;
            }) : a;
            $kq.show().html(b.length ? b.slice(0, 200).map(function (u) {
                return '<button type="button" data-u="' + MC.esc(JSON.stringify({ ID: u.ID, TAIKHOAN: u.TAIKHOAN, HOTEN: u.HOTEN })) + '"><b>' + MC.esc(u.HOTEN) + '</b> <small>' + MC.esc(u.TAIKHOAN) + (u.TENDONVI ? ' · ' + MC.esc(u.TENDONVI) : '') + '</small></button>';
            }).join('') : '<div class="gs-trong-nho">Không tìm thấy</div>');
        };
        if (q.length >= 2 && !me.dsCanBo) {
            MC.goi('TimNguoiDung', { 'strTuKhoa': q }, function (dt) { hien(MC.mang(dt)); }, function () { });
            return;
        }
        if (me.dsCanBo) { hien(me.dsCanBo); return; }
        $kq.show().html('<div class="gs-trong-nho"><i class="fa fa-spinner fa-spin"></i> Đang tải danh sách cán bộ…</div>');
        MC.goi('TimNguoiDung', { 'strTuKhoa': '' }, function (dt) { me.dsCanBo = MC.mang(dt); hien(me.dsCanBo); }, function () { });
    },
    ghi: function (strFunc, objData, fnXong) {
        var me = this;
        MC.goi(strFunc, objData, function () {
            edu.system.alert('Đã lưu.', 's');
            if (typeof fnXong === "function") fnXong();
            me.getNguoiNhan();
        }, function (e) { edu.system.alert(e, 'w'); });
    },
    luuGan: function () {
        var me = this, ids = Object.keys(me.chon);
        if (!ids.length) { edu.system.alert('Chọn ít nhất một cán bộ.', 'w'); return; }
        me.ghi('Them_MC_NguoiNhan', {
            'strMC_Loai_Buoc_Id': me.buoc.ID,
            'strDSDonVi_Id': me.dvDangGan ? me.dvDangGan.ID : '',
            'strDSNguoiDung_Id': ids.join(','),
            'strDSVaiTro_Id': ''
        }, function () { $("#modalMCB_Nguoi").modal('hide'); });
    },

    /*------------------------------------------
    --Discription: [2] GEN HTML
    -------------------------------------------*/
    baoLoi: function (e) {
        $("#tblMCB tbody").html('<tr><td colspan="6"><div class="mc-tl-loi" style="padding:14px">' + MC.esc(e) + '</div></td></tr>');
    },
    chip: function (x) {
        var ten = (x.HOTEN || '') + (x.TAIKHOAN ? ' (' + x.TAIKHOAN + ')' : '');
        return '<span class="mc-nn"><i class="fa fa-user"></i> ' + MC.esc(ten)
            + ' <button type="button" class="mc-khongxuat" data-xoann="' + MC.esc(x.ID) + '" data-ten="' + MC.esc(ten) + '" aria-label="Gỡ ' + MC.esc(ten) + '" title="Gỡ">×</button></span>';
    },
    genMacDinh: function () {
        var me = this, a = me.dsNN.filter(function (x) { return !x.DONVI_ID; });
        $("#zoneMCB_MacDinh").html(a.length ? a.map(function (x) { return me.chip(x); }).join('')
            : '<span class="gs-nhan n-cam">Chưa có người duyệt mặc định — đề nghị của bộ môn chưa gán sẽ không có người nhận</span>');
    },
    genBang: function () {
        var me = this, q = $.trim($("#txtMCB_Loc").val() || ''), loc = $("#dropMCB_Loc").val() || '', tatCa = $("#chkMCB_TatCa").is(":checked");
        var kd = function (s) { s = String(s || ''); return MC.khongDau ? MC.khongDau(s) : s.toLowerCase(); };
        var theoDV = {};
        me.dsNN.forEach(function (x) { if (x.DONVI_ID) (theoDV[x.DONVI_ID] = theoDV[x.DONVI_ID] || []).push(x); });
        var co = me.dsDonVi.filter(function (d) { return +d.SOHOCPHAN > 0 || theoDV[d.ID]; });
        $("#lblMCB_Tong").text(co.length);
        $("#lblMCB_DaGan").text(co.filter(function (d) { return theoDV[d.ID]; }).length);
        $("#lblMCB_ChuaGan").text(co.filter(function (d) { return !theoDV[d.ID]; }).length);
        var a = (tatCa ? me.dsDonVi : co).filter(function (d) {
            if (loc === 'DA' && !theoDV[d.ID]) return false;
            if (loc === 'CHUA' && theoDV[d.ID]) return false;
            if (!q) return true;
            var nn = (theoDV[d.ID] || []).map(function (x) { return (x.HOTEN || '') + ' ' + (x.TAIKHOAN || ''); }).join(' ');
            return kd(d.TEN + ' ' + (d.MA || '') + ' ' + (d.TENCHA || '') + ' ' + nn).indexOf(kd(q)) >= 0;
        }).sort(function (x, y) { return String(x.TEN).localeCompare(String(y.TEN), 'vi'); });
        $("#lblMCB_So").text('(' + a.length + ')');
        if (!a.length) { $("#tblMCB tbody").html('<tr><td colspan="6" class="gs-mo" style="text-align:center;padding:24px">Không có đơn vị phù hợp</td></tr>'); return; }
        $("#tblMCB tbody").html(a.map(function (d, i) {
            var nn = theoDV[d.ID] || [];
            return '<tr><td>' + (i + 1) + '</td><td><b>' + MC.esc(d.TEN) + '</b>' + (d.MA ? '<div class="mc-phu">' + MC.esc(d.MA) + '</div>' : '') + '</td>'
                + '<td>' + MC.esc(d.TENCHA || '') + '</td><td class="so">' + MC.esc(+d.SOHOCPHAN || 0) + '</td>'
                + '<td><div class="gs-nhan-hang">' + (nn.length ? nn.map(function (x) { return me.chip(x); }).join('') : '<span class="gs-nhan n-xam">Chưa gán — về người duyệt mặc định</span>') + '</div></td>'
                + '<td class="mc-khongxuat"><button type="button" class="gs-nut gs-nut-phu gs-nut-nho" data-gan="' + MC.esc(d.ID) + '"><i class="fa fa-user-plus"></i> Gán</button></td></tr>';
        }).join(''));
    },
    moGan: function (dv) {
        var me = this;
        me.dvDangGan = dv || null;
        me.chon = {};
        $("#lblMCB_MTen").text(dv ? 'Gán người duyệt cho bộ môn' : 'Thêm người duyệt mặc định');
        $("#lblMCB_MPhu").text(dv ? dv.TEN + (dv.TENCHA ? ' — ' + dv.TENCHA : '') : 'Áp dụng cho bộ môn chưa gán người duyệt');
        $("#txtMCB_Tim").val('');
        $("#zoneMCB_KQ").hide().html('');
        me.genChon();
        $("#modalMCB_Nguoi").modal('show');
    },
    genChon: function () {
        var me = this, ids = Object.keys(me.chon);
        $("#zoneMCB_Chon").html(ids.length ? ids.map(function (id) {
            var u = me.chon[id];
            return '<span class="mc-nn"><i class="fa fa-user"></i> ' + MC.esc(u.HOTEN) + ' (' + MC.esc(u.TAIKHOAN) + ') <button type="button" data-bo="' + MC.esc(id) + '" aria-label="Bỏ chọn" title="Bỏ chọn">×</button></span>';
        }).join('') : '<span class="gs-mo">Chưa chọn ai</span>');
    }
};
