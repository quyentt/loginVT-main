/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Phan cong giam sat thi 2 cap (THI_GIAMSAT_PHANCONG)
--  LOAI 1 = can bo phong khao thi (moi dot), LOAI 2 = can bo giam sat theo dot thi
----------------------------------------------*/
function GSPhanCong() { };
GSPhanCong.prototype = {
    ds: [],
    dsChon: {},     // can bo dang chon trong popup: id -> {ID, TAIKHOAN, HOTEN}
    tgTim: null,

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        GSThi.layQuyen(function (q) {
            if (!q.laQuanLy) {
                $("#btnPC_Them").hide();
                $("#zonePC_KhongQuyen").show();
                var a = (q.dsDot || '').split('; ').filter(Boolean);
                $("#zonePC_DotCuaToi").html(a.length ? a.map(function (x) { return '<span class="gs-nhan n-chinh">' + GSThi.esc(x) + '</span>'; }).join('')
                    : '<span class="gs-nhan n-xam">Chưa được phân công đợt nào</span>');
                return;
            }
            $("#zonePC_Chinh").show();
            GSThi.loadDotThi("dropPC_DotThi");
            me.getDS();
        });

        $("#btnPC_Xem").click(function () { me.getDS(); });
        $("#txtPC_TuKhoa").keydown(function (e) { if (e.key === "Enter") me.getDS(); });
        $("#dropPC_DotThi, #dropPC_Loai").on("change", function () { me.getDS(); });
        $("#btnPC_Them").click(function () { me.moPopup(); });
        $("#btnPC_Luu").click(function () { me.luu(); });
        $("#btnPC_Excel").click(function () {
            GSThi.xuatChuan({
                tieuDe: 'DANH SÁCH PHÂN CÔNG GIÁM SÁT THI',
                thongTin: ['Ngày xuất: ' + GSThi.homNay()],
                bang: [{ id: 'tblPC', ten: 'Phân công giám sát' }]
            });
        });
        $("#tblPC").on("click", "button[data-xoa]", function () {
            var r = me.ds[+this.getAttribute("data-xoa")];
            if (r) me.xoa([r]);
        });
        $("#chkPC_Tat").on("change", function () {
            $("#tblPC tbody input[data-chon]").prop("checked", this.checked);
            me.capNhatChon();
        });
        $("#tblPC").on("change", "input[data-chon]", function () { me.capNhatChon(); });
        $("#btnPC_XoaChon").click(function () {
            var a = [];
            $("#tblPC tbody input[data-chon]:checked").each(function () { a.push(me.ds[+this.getAttribute("data-chon")]); });
            if (a.length) me.xoa(a);
        });

        // popup
        $("#zonePC_Loai").on("change", "input[name=rdPC_Loai]", function () {
            $("#zonePC_Loai label").removeClass("on");
            $(this).closest("label").addClass("on");
            $("#zonePC_ChonDot").toggle(this.value === "2");
            $("#zonePC_ToanQuyen").toggle(this.value === "1");
        });
        $("#zonePC_DSDot").on("change", ".chkPC_Dot", function () {
            $(this).closest(".gs-pcdot-dong").toggleClass("on", this.checked);
            me.demDot();
        });
        $("#chkPC_DotTatCa").on("change", function () {
            var on = this.checked;
            $("#zonePC_DSDot .gs-pcdot-dong:visible .chkPC_Dot").prop("checked", on).closest(".gs-pcdot-dong").toggleClass("on", on);
            me.demDot();
        });
        $("#txtPC_TimDot").on("input", function () { me.locDot(); });
        $("#txtPC_TimCB").on("input", function () {
            clearTimeout(me.tgTim);
            var q = $.trim(this.value);
            if (q.length < 2) { me.veKQTrong(); return; }
            me.tgTim = setTimeout(function () { me.timCB(q); }, 300);
        });
        $("#zonePC_KetQuaCB").on("click", "button[data-id]", function () {
            var o = $(this).data("cb");
            if (me.dsChon[o.ID]) delete me.dsChon[o.ID]; else me.dsChon[o.ID] = o;
            $(this).toggleClass("on", !!me.dsChon[o.ID]);
            me.veDaChon();
        });
        $("#zonePC_DaChon").on("click", "button[data-bo]", function () {
            delete me.dsChon[this.getAttribute("data-bo")];
            $('#zonePC_KetQuaCB button[data-id="' + this.getAttribute("data-bo") + '"]').removeClass("on");
            me.veDaChon();
        });
    },

    /*------------------------------------------
    --Discription: Danh sach phan cong
    -------------------------------------------*/
    getDS: function () {
        var me = this;
        GSThi.goi('LayDSPhanCongGiamSat', {
            'strThi_DotThi_Id': $("#dropPC_DotThi").val() || '',
            'strLoai': $("#dropPC_Loai").val() || '',
            'strTuKhoa': $.trim($("#txtPC_TuKhoa").val())
        }, function (dt) {
            me.ds = dt || [];
            me.veDS();
        });
    },

    veDS: function () {
        var me = this, ds = me.ds;
        var ql = {}, cb = {}, dot = {};
        ds.forEach(function (r) {
            if (r.LOAI == 1) ql[r.NGUOIDUNG_ID] = 1; else { cb[r.NGUOIDUNG_ID] = 1; if (r.THI_DOTTHI_ID) dot[r.THI_DOTTHI_ID] = 1; }
        });
        $("#lblPC_SoQL").text(Object.keys(ql).length);
        $("#lblPC_SoCB").text(Object.keys(cb).length);
        $("#lblPC_SoDot").text(Object.keys(dot).length);
        $("#chkPC_Tat").prop("checked", false);
        me.capNhatChon();
        if (!ds.length) {
            $("#tblPC tbody").html('<tr><td colspan="9">' + GSThi.trong('fa-user-plus', 'Chưa có phân công', 'Bấm "Phân công" để giao đợt thi cho cán bộ.').replace('class="gs-trong"', 'class="gs-trong" style="border:0"') + '</td></tr>');
            return;
        }
        var toi = edu.system.userId;
        var html = '';
        ds.forEach(function (r, i) {
            var laToiQL = r.LOAI == 1 && r.NGUOIDUNG_ID == toi;
            html += '<tr>'
                + '<td class="gs-khongxuat">' + (laToiQL ? '' : '<label class="gs-chk"><input type="checkbox" data-chon="' + i + '" aria-label="Chọn" /></label>') + '</td>'
                + '<td class="so">' + (i + 1) + '</td>'
                + '<td><b>' + GSThi.esc(r.HOTEN) + '</b><div class="gs-mo" style="font-size:12.5px">' + GSThi.esc(r.TAIKHOAN) + '</div></td>'
                + '<td>' + (r.LOAI == 1 ? '<span class="gs-nhan n-chinh">Phòng khảo thí</span>' : '<span class="gs-nhan n-luc">Giám sát theo đợt</span>') + '</td>'
                + '<td>' + (r.LOAI == 1 ? '<span class="gs-mo">Tất cả đợt thi</span>'
                    : GSThi.esc(r.TENDOTTHI) + (r.NGAYBATDAU ? '<div class="gs-mo" style="font-size:12.5px">' + GSThi.esc(r.NGAYBATDAU) + ' – ' + GSThi.esc(r.NGAYKETTHUC || '') + '</div>' : '')) + '</td>'
                + '<td class="so">' + (parseInt(r.SOBIENBAN, 10) || 0) + '</td>'
                + '<td>' + GSThi.esc(r.GHICHU) + '</td>'
                + '<td>' + GSThi.esc(r.NGUOITAO_TEN) + '<div class="gs-mo" style="font-size:12.5px">' + GSThi.esc(me.ngay(r.NGAYTAO)) + '</div></td>'
                + '<td class="phai gs-khongxuat">' + (laToiQL ? '<span class="gs-mo" style="font-size:12px">Bạn</span>'
                    : '<button type="button" class="gs-nut gs-nut-xoa gs-nut-nho" data-xoa="' + i + '" title="Xóa phân công"><i class="fa fa-trash-o"></i></button>') + '</td>'
                + '</tr>';
        });
        $("#tblPC tbody").html(html);
    },

    // yyyymmddhh24miss -> dd/mm/yyyy hh:mi
    ngay: function (s) {
        var m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/.exec(s || '');
        return m ? m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] + ':' + m[5] : (s || '');
    },

    capNhatChon: function () {
        var n = $("#tblPC tbody input[data-chon]:checked").length;
        $("#btnPC_XoaChon").prop("disabled", !n).html('<i class="fa fa-trash-o"></i> Xóa đã chọn' + (n ? ' (' + n + ')' : ''));
    },

    xoa: function (arr) {
        var me = this;
        var strTen = arr.length === 1
            ? '<b>' + GSThi.esc(arr[0].HOTEN) + '</b> — ' + (arr[0].LOAI == 1 ? 'quyền phòng khảo thí' : 'đợt ' + GSThi.esc(arr[0].TENDOTTHI))
            : '<b>' + arr.length + '</b> dòng phân công';
        GSThi.xacNhan('Xóa phân công ' + strTen + '? Biên bản đã lập vẫn được giữ.', function () {
            GSThi.goi('Xoa_Thi_GiamSat_PhanCong', { 'strDSId': arr.map(function (r) { return r.ID; }).join(',') }, function () {
                edu.system.alert('Đã xóa phân công.', 's');
                me.getDS();
            });
        });
    },

    /*------------------------------------------
    --Discription: Popup phan cong
    -------------------------------------------*/
    moPopup: function () {
        var me = this;
        me.dsChon = {};
        $("#txtPC_TimCB, #txtPC_GhiChu").val('');
        me.veKQTrong();
        $('input[name=rdPC_Loai][value=2]').prop("checked", true).trigger("change");
        me.veDaChon();
        $("#txtPC_TimDot").val('');
        $("#chkPC_DotTatCa").prop({ checked: false, indeterminate: false });
        $("#zonePC_DSDot").html('<div class="gs-pcdot-trong">Đang tải đợt thi…</div>');
        $("#lblPC_DotDem").text('Đã chọn 0');
        $("#modalPC").modal("show");
        GSThi.goi('LayDSDotThi', {}, function (dt) {
            var loc = $("#dropPC_DotThi").val(), html = '';
            (dt || []).forEach(function (e) {
                var ngay = e.NGAYBATDAU ? e.NGAYBATDAU + ' – ' + (e.NGAYKETTHUC || '') : '';
                var on = loc && loc === e.ID;
                html += '<label class="gs-pcdot-dong' + (on ? ' on' : '') + '" data-tim="' + GSThi.esc(GSThi.boDau(e.TENDOTTHI + ' ' + ngay)) + '">'
                    + '<input type="checkbox" class="chkPC_Dot" value="' + GSThi.esc(e.ID) + '"' + (on ? ' checked' : '') + ' />'
                    + '<span style="min-width:0"><div class="gs-pcdot-ten">' + GSThi.esc(e.TENDOTTHI) + '</div><div class="gs-pcdot-phu">'
                    + (ngay ? '<span><i class="fa fa-calendar-o"></i> ' + GSThi.esc(ngay) + '</span>' : '')
                    + (e.DANGDIENRA == 1 ? '<span class="gs-pcdot-nhan">Đang diễn ra</span>' : '') + '</div></span></label>';
            });
            $("#zonePC_DSDot").html(html || '<div class="gs-pcdot-trong">Chưa có đợt thi nào.</div>');
            me.demDot();
        });
        setTimeout(function () { $("#txtPC_TimCB").focus(); }, 400);
    },

    /* 15/12: danh sach tick dot thi */
    layDotChon: function () {
        return $("#zonePC_DSDot .chkPC_Dot:checked").map(function () { return this.value; }).get();
    },
    demDot: function () {
        var $tat = $("#zonePC_DSDot .chkPC_Dot"), $hien = $("#zonePC_DSDot .gs-pcdot-dong:visible .chkPC_Dot");
        var nChon = $tat.filter(":checked").length, nHienChon = $hien.filter(":checked").length;
        $("#lblPC_DotDem").text('Đã chọn ' + nChon + '/' + $tat.length);
        $("#chkPC_DotTatCa").prop({ checked: $hien.length > 0 && nHienChon === $hien.length, indeterminate: nHienChon > 0 && nHienChon < $hien.length });
    },
    locDot: function () {
        var q = GSThi.boDau($.trim($("#txtPC_TimDot").val() || '')), ds = q ? q.split(/\s+/) : [];
        $("#zonePC_DSDot .gs-pcdot-dong").each(function () {
            var s = $(this).attr("data-tim") || '';
            $(this).toggleClass("gs-an", !ds.every(function (w) { return s.indexOf(w) >= 0; }));
        });
        this.demDot();
    },

    timCB: function (q) {
        var me = this;
        GSThi.goi('TimCanBo_GiamSat', { 'strTuKhoa': q }, function (dt) {
            if ($.trim($("#txtPC_TimCB").val()) !== q) return;
            dt = dt || [];
            var $k = $("#zonePC_KetQuaCB").empty();
            if (!dt.length) { $k.html('<div class="gs-pc-kq-trong"><i class="fa fa-user-times"></i>Không tìm thấy cán bộ phù hợp.</div>'); return; }
            dt.forEach(function (o) {
                $('<button type="button" class="gs-pc-cb"></button>')
                    .attr("data-id", o.ID).data("cb", o).toggleClass("on", !!me.dsChon[o.ID])
                    .html('<span class="gs-pc-av">' + GSThi.esc(GSThi.vietTat(o.HOTEN)) + '</span><span><b>' + GSThi.esc(o.HOTEN) + '</b><small>' + GSThi.esc(o.TAIKHOAN) + '</small></span><i class="fa fa-check"></i>')
                    .appendTo($k);
            });
        });
    },

    veKQTrong: function () {
        $("#zonePC_KetQuaCB").html('<div class="gs-pc-kq-trong"><i class="fa fa-search"></i>Gõ ít nhất 2 ký tự để tìm cán bộ, bấm vào thẻ để chọn / bỏ chọn.</div>');
    },

    veDaChon: function () {
        var me = this, a = Object.keys(me.dsChon);
        $("#lblPC_SoChon").text(a.length);
        if (!a.length) { $("#zonePC_DaChon").html('<span class="gs-pc-chua">Chưa chọn cán bộ nào</span>'); return; }
        $("#zonePC_DaChon").html(a.map(function (id) {
            var o = me.dsChon[id];
            return '<span class="gs-nhan n-chinh">' + GSThi.esc(o.HOTEN) + ' (' + GSThi.esc(o.TAIKHOAN) + ')'
                + '<button type="button" class="gs-pc-bo" data-bo="' + GSThi.esc(id) + '" aria-label="Bỏ chọn"><i class="fa fa-times"></i></button></span>';
        }).join(''));
    },

    luu: function () {
        var me = this;
        var loai = $('input[name=rdPC_Loai]:checked').val();
        var dsCB = Object.keys(me.dsChon);
        var dsDot = loai === "2" ? me.layDotChon() : [];
        if (!dsCB.length) { edu.system.alert('Vui lòng chọn ít nhất 1 cán bộ.', 'w'); return; }
        if (loai === "2" && !dsDot.length) { edu.system.alert('Vui lòng chọn đợt thi.', 'w'); return; }
        var $b = $("#btnPC_Luu").prop("disabled", true);
        GSThi.goi('Them_Thi_GiamSat_PhanCong', {
            'strDSNguoiDung_Id': dsCB.join(','),
            'dLoai': loai,
            'strDSThi_DotThi_Id': dsDot.join(','),
            'strGhiChu': $.trim($("#txtPC_GhiChu").val())
        }, function () {
            $b.prop("disabled", false);
            $("#modalPC").modal("hide");
            edu.system.alert('Đã phân công ' + dsCB.length + ' cán bộ' + (dsDot.length ? ' cho ' + dsDot.length + ' đợt thi' : '') + '.', 's');
            me.getDS();
        }, function (m) {
            $b.prop("disabled", false);
            edu.system.alert(GSThi.loi(m), 'w');
        });
    }
};
