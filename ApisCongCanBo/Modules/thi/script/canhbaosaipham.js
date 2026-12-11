/*----------------------------------------------
--Date of created: 11/12/2026
--Note: Cổng cán bộ — Cảnh báo / thống kê sai phạm phòng thi (UTT)
--      Biên bản giám sát (ApisGiamSatThi) tại các phòng thi cán bộ đăng nhập coi thi.
--      Gọi AICREATE_GIAMSAT_GV qua NS_AICreate_GiamSatGV_MH (NhanSuAPI).
----------------------------------------------*/
function CanhBaoSaiPham() { };
CanhBaoSaiPham.prototype = {
    init: function () {
        var me = this;
        var den = new Date(), tu = new Date();
        tu.setDate(tu.getDate() - 90);
        $("#txtSP_TuNgay").val(me.isoNgay(tu));
        $("#txtSP_DenNgay").val(me.isoNgay(den));
        $("#btnSP_Xem").on("click", function () { me.xem(); });
        $("#chkSP_ChiBatThuong").on("change", function () { me.getList_CanhBao(); });
        me.xem();
    },
    isoNgay: function (d) {
        var p = function (n) { return (n < 10 ? "0" : "") + n; };
        return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    },
    vnNgay: function (iso) {
        if (!iso) return "";
        var a = iso.split("-");
        return a.length === 3 ? a[2] + "/" + a[1] + "/" + a[0] : "";
    },
    esc: function (s) {
        return edu.util.returnEmpty(s).toString().replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    xem: function () {
        var me = this;
        me.getList_CanhBao();
        me.getList_ThongKe();
    },
    goi: function (action, func, them, xong) {
        var obj = {
            'action': action,
            'func': func,
            'iM': edu.system.iM,
            'strTuNgay': this.vnNgay($("#txtSP_TuNgay").val()),
            'strDenNgay': this.vnNgay($("#txtSP_DenNgay").val()),
            'strNguoiThucHien_Id': edu.system.userId
        };
        for (var k in them) obj[k] = them[k];
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) xong(data.Data);
                else edu.system.alert(data.Message, "w");
            },
            error: function (er) { edu.system.alert(JSON.stringify(er), "w"); },
            type: "POST",
            action: obj.action,
            contentType: true,
            data: obj,
            fakedb: []
        }, false, false, false, null);
    },
    /*------------------------------------------
    --[1] Danh sách biên bản
    -------------------------------------------*/
    getList_CanhBao: function () {
        var me = this;
        $("#zoneSP_DS").html('<div class="sp-trong">Đang tải...</div>');
        me.goi('NS_AICreate_GiamSatGV_MH/DSA4BRICIC8pAyAuAi4oFSko', 'AICREATE_GIAMSAT_GV.LayDSCanhBaoCoiThi',
            { 'dChiBatThuong': $("#chkSP_ChiBatThuong").is(":checked") ? 1 : 0 },
            function (dt) { me.genDS(dt || []); });
    },
    genDS: function (dt) {
        var me = this, html = "";
        var soToi = 0, soBT = 0;
        dt.forEach(function (r) {
            var bt = parseInt(r.BATTHUONG) > 0;
            var toi = parseInt(r.SOVIPHAMCUATOI) > 0;
            if (bt) soBT++;
            if (toi) soToi++;
            var nhan = toi ? '<span class="sp-nhan do"><i class="fa fa-exclamation-circle"></i> Tôi bị ghi vi phạm</span>'
                : (bt ? '<span class="sp-nhan do">Có bất thường</span>' : '<span class="sp-nhan">Bình thường</span>');
            html += '<div class="sp-bb' + (bt ? ' bad' : '') + '">'
                + '<div class="sp-bb-dau"><div>'
                + '<div class="sp-bb-ten">' + me.esc(r.MAHOCPHAN) + ' – ' + me.esc(r.TENHOCPHAN) + '</div>'
                + '<div class="sp-bb-meta"><i class="fa fa-calendar"></i> ' + me.esc(r.NGAYTHI) + ' · ' + me.esc(r.TENCATHI)
                + ' · Phòng ' + me.esc(r.TENPHONGHOC) + (r.TENDOTTHI ? ' · ' + me.esc(r.TENDOTTHI) : '') + '</div>'
                + '</div>' + nhan + '</div>'
                + '<dl>'
                + '<dt>Tình trạng phòng</dt><dd' + (parseInt(r.SOVIPHAMCBCT) + parseInt(r.SOVIPHAMSV) === 0 && bt ? ' class="do"' : '') + '>' + (me.esc(r.TINHTRANGPHONG) || '–') + '</dd>'
                + '<dt>Cán bộ coi thi</dt><dd>' + (me.esc(r.CANBOCOITHI) || '–') + '</dd>'
                + (toi ? '<dt>Vi phạm của tôi</dt><dd class="do">' + me.esc(r.VIPHAMCUATOI) + '</dd>' : '')
                + (parseInt(r.SOVIPHAMCBCT) > 0 ? '<dt>Vi phạm CBCT</dt><dd class="do">' + me.esc(r.VIPHAMCBCT) + '</dd>' : '')
                + (parseInt(r.SOVIPHAMSV) > 0 ? '<dt>SV vi phạm (' + r.SOVIPHAMSV + ')</dt><dd class="do">' + me.esc(r.VIPHAMSV) + '</dd>' : '')
                + (r.GHICHU ? '<dt>Ghi chú</dt><dd>' + me.esc(r.GHICHU) + '</dd>' : '')
                + '<dt>Giám sát</dt><dd>' + me.esc(r.CANBOGIAMSAT_TEN) + (r.THOIDIEMGIAMSAT ? ' · ' + me.esc(r.THOIDIEMGIAMSAT) : '')
                + (r.SOSVCOMAT ? ' · SV có mặt: ' + me.esc(r.SOSVCOMAT) : '') + '</dd>'
                + '</dl></div>';
        });
        $("#lblSP_SoBB").text("(" + dt.length + ")");
        $("#zoneSP_DS").html(html || '<div class="sp-trong">Không có biên bản nào trong khoảng thời gian đã chọn.</div>');
        var cb = "";
        if (soToi > 0) cb = '<div class="sp-canhbao"><i class="fa fa-exclamation-triangle"></i><div><b>Cảnh báo:</b> anh/chị bị ghi vi phạm trong ' + soToi + ' biên bản giám sát. Xem chi tiết bên dưới.</div></div>';
        else if (soBT > 0) cb = '<div class="sp-canhbao"><i class="fa fa-exclamation-triangle"></i><div>Có ' + soBT + ' biên bản ghi nhận bất thường tại phòng thi anh/chị coi thi.</div></div>';
        else if (dt.length > 0 || !$("#chkSP_ChiBatThuong").is(":checked")) cb = '<div class="sp-canhbao ok"><i class="fa fa-check-circle"></i><div>Không có bất thường nào được ghi nhận.</div></div>';
        else cb = '<div class="sp-canhbao ok"><i class="fa fa-check-circle"></i><div>Không có phòng thi nào bị ghi bất thường / vi phạm trong khoảng thời gian đã chọn.</div></div>';
        $("#zoneSP_CanhBao").html(cb);
    },
    /*------------------------------------------
    --[2] Thống kê
    -------------------------------------------*/
    getList_ThongKe: function () {
        var me = this;
        me.goi('NS_AICreate_GiamSatGV_MH/DSA4FSkuLyYKJBIgKBEpICwCLigVKSgP', 'AICREATE_GIAMSAT_GV.LayThongKeSaiPhamCoiThi', {},
            function (d) {
                d = d || {};
                var t = (d.rsTongHop || [])[0] || {};
                $("#lblSP_SoPhong").text(edu.util.returnZero(t.SOPHONGCOITHI));
                $("#lblSP_SoGS").text(edu.util.returnZero(t.SOPHONGDUOCGIAMSAT));
                $("#lblSP_SoBT").text(edu.util.returnZero(t.SOPHONGBATTHUONG));
                $("#lblSP_SoToi").text(edu.util.returnZero(t.SOVIPHAMCUATOI));
                $("#lblSP_SoSV").text(edu.util.returnZero(t.SOVIPHAMSV));
                var h = "";
                (d.rsLoaiViPham || []).forEach(function (r) {
                    h += '<div class="sp-dong bad"><span>' + me.esc(r.TEN) + '</span><b>' + me.esc(r.SOLUONG) + '</b></div>';
                });
                $("#zoneSP_Loai").html(h || '<div class="sp-trong">Không có vi phạm nào.</div>');
                h = "";
                (d.rsTinhTrang || []).forEach(function (r) {
                    h += '<div class="sp-dong' + (parseInt(r.BINHTHUONG) === 1 ? '' : ' bad') + '"><span>' + me.esc(r.TEN) + '</span><b>' + me.esc(r.SOLUONG) + '</b></div>';
                });
                $("#zoneSP_TinhTrang").html(h || '<div class="sp-trong">Chưa có biên bản.</div>');
            });
    }
};
