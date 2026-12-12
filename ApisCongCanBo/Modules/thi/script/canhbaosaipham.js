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
        $("#tabSP_BB button").on("click", function () {
            $("#tabSP_BB button").removeClass("on");
            $(this).addClass("on");
            me.getList_CanhBao();
        });
        $("#tabSP_ND button").on("click", function () {
            $("#tabSP_ND button").removeClass("on");
            $(this).addClass("on");
            me.genND();
        });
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
    chiBatThuong: function () {
        return $("#tabSP_BB button.on").attr("data-bt") === "1";
    },
    // DAL nhiều cursor đặt tên bảng "rsXxxOUTRefCur" -> thêm khóa "rsXxx"
    chuanHoa: function (d) {
        d = d || {};
        for (var k in d) {
            if (/OUTRefCur$/i.test(k)) d[k.replace(/OUTRefCur$/i, "")] = d[k];
        }
        return d;
    },
    xem: function () {
        var me = this;
        me.getList_CanhBao();
        me.getList_ThongKe();
        me.getList_NhapDiemMuon();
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
        $("#zoneSP_DS").html('<div class="sp-trong"><i class="fas fa-spinner fa-spin"></i>Đang tải...</div>');
        me.goi('NS_AICreate_GiamSatGV_MH/DSA4BRICIC8pAyAuAi4oFSko', 'AICREATE_GIAMSAT_GV.LayDSCanhBaoCoiThi',
            { 'dChiBatThuong': me.chiBatThuong() ? 1 : 0 },
            function (dt) { me.genDS($.isArray(dt) ? dt : []); });
    },
    genDS: function (dt) {
        var me = this, html = "";
        var soToi = 0, soBT = 0;
        dt.forEach(function (r) {
            var bt = parseInt(r.BATTHUONG) > 0;
            var toi = parseInt(r.SOVIPHAMCUATOI) > 0;
            if (bt) soBT++;
            if (toi) soToi++;
            var nhan = toi ? '<span class="sp-nhan do"><i class="fas fa-exclamation-circle"></i> Tôi bị ghi vi phạm</span>'
                : (bt ? '<span class="sp-nhan do"><i class="fas fa-exclamation-triangle"></i> Có bất thường</span>' : '<span class="sp-nhan"><i class="fas fa-check"></i> Bình thường</span>');
            html += '<div class="sp-bb' + (bt ? ' bad' : '') + '">'
                + '<div class="sp-bb-dau"><div>'
                + '<div class="sp-bb-ten">' + me.esc(r.MAHOCPHAN) + ' – ' + me.esc(r.TENHOCPHAN) + '</div>'
                + '<div class="sp-bb-meta"><span><i class="far fa-calendar-alt"></i>' + me.esc(r.NGAYTHI) + ' · ' + me.esc(r.TENCATHI) + '</span>'
                + '<span><i class="fas fa-door-open"></i>Phòng ' + me.esc(r.TENPHONGHOC) + '</span>'
                + (r.TENDOTTHI ? '<span><i class="fas fa-layer-group"></i>' + me.esc(r.TENDOTTHI) + '</span>' : '') + '</div>'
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
        $("#lblSP_SoBB").text(dt.length);
        $("#zoneSP_DS").html(html || ('<div class="sp-trong"><i class="fas fa-inbox"></i>' + (me.chiBatThuong()
            ? 'Không có biên bản bất thường / vi phạm nào. Chọn “Tất cả” để xem mọi biên bản.' : 'Không có biên bản nào trong khoảng thời gian đã chọn.') + '</div>'));
        var cb = "";
        if (soToi > 0) cb = '<div class="sp-canhbao"><i class="fas fa-exclamation-triangle"></i><div><b>Cảnh báo:</b> anh/chị bị ghi vi phạm trong ' + soToi + ' biên bản giám sát. Xem chi tiết bên dưới.</div></div>';
        else if (soBT > 0) cb = '<div class="sp-canhbao"><i class="fas fa-exclamation-triangle"></i><div>Có ' + soBT + ' biên bản ghi nhận bất thường tại phòng thi anh/chị coi thi.</div></div>';
        else cb = '<div class="sp-canhbao ok"><i class="fas fa-check-circle"></i><div>Không có phòng thi nào của anh/chị bị ghi bất thường / vi phạm trong khoảng thời gian đã chọn.</div></div>';
        $("#zoneSP_CanhBao").html(cb);
    },
    /*------------------------------------------
    --[3] Cảnh báo nhập điểm muộn
    --  TRANGTHAI: MUON_CHUANHAP (quá hạn, chưa xác nhận hoàn thành) / MUON (hoàn thành sau hạn) / DUNGHAN / CHUADENHAN
    -------------------------------------------*/
    dtND: [],
    getList_NhapDiemMuon: function () {
        var me = this;
        $("#zoneSP_ND").html('<div class="sp-trong"><i class="fas fa-spinner fa-spin"></i>Đang tải...</div>');
        $("#zoneSP_NDTom").html("");
        me.goi('NS_AICreate_GiamSatGV_MH/DSA4BRIPKSAxBSgkLAw0Li8P', 'AICREATE_GIAMSAT_GV.LayDSNhapDiemMuon', {},
            function (dt) { me.dtND = $.isArray(dt) ? dt : []; me.genND(); });
    },
    genND: function () {
        var me = this, dt = me.dtND || [];
        var chiMuon = $("#tabSP_ND button.on").attr("data-muon") === "1";
        var dem = { MUON_CHUANHAP: 0, MUON: 0, DUNGHAN: 0, CHUADENHAN: 0 };
        dt.forEach(function (r) { if (dem[r.TRANGTHAI] !== undefined) dem[r.TRANGTHAI]++; });
        $("#zoneSP_NDTom").html(dt.length ? '<div class="sp-tom">'
            + '<span class="do"><i class="fas fa-exclamation-circle"></i>Quá hạn chưa nhập: ' + dem.MUON_CHUANHAP + '</span>'
            + '<span class="cam"><i class="fas fa-history"></i>Nhập muộn: ' + dem.MUON + '</span>'
            + '<span class="luc"><i class="fas fa-check"></i>Đúng hạn: ' + dem.DUNGHAN + '</span>'
            + (dem.CHUADENHAN ? '<span><i class="far fa-clock"></i>Chưa đến hạn: ' + dem.CHUADENHAN + '</span>' : '')
            + '</div>' : '');
        var ds = dt.filter(function (r) { return !chiMuon || r.TRANGTHAI === "MUON_CHUANHAP" || r.TRANGTHAI === "MUON"; });
        $("#lblSP_SoND").text(ds.length);
        if (!ds.length) {
            $("#zoneSP_ND").html('<div class="sp-trong"><i class="fas fa-check-circle"></i>' + (chiMuon
                ? 'Không có học phần nào nhập điểm muộn trong khoảng thời gian đã chọn.' : 'Không có học phần nào có hạn nhập điểm trong khoảng thời gian đã chọn.') + '</div>');
            return;
        }
        var nhan = {
            MUON_CHUANHAP: '<span class="sp-nhan do"><i class="fas fa-exclamation-circle"></i> Quá hạn, chưa nhập xong</span>',
            MUON: '<span class="sp-nhan cam"><i class="fas fa-history"></i> Nhập muộn</span>',
            DUNGHAN: '<span class="sp-nhan"><i class="fas fa-check"></i> Đúng hạn</span>',
            CHUADENHAN: '<span class="sp-nhan xam"><i class="far fa-clock"></i> Chưa đến hạn</span>'
        };
        var h = '<div class="sp-bang-wrap"><table class="sp-bang"><thead><tr>'
            + '<th>#</th><th>Học phần</th><th>Lớp / túi bài được phân công</th><th>Loại điểm</th>'
            + '<th>Hạn nhập điểm</th><th>Ngày hoàn thành</th><th class="so">Số ngày muộn</th><th>Trạng thái</th></tr></thead><tbody>';
        ds.forEach(function (r, i) {
            var so = parseInt(r.SONGAYMUON) || 0;
            h += '<tr' + (r.TRANGTHAI === "MUON_CHUANHAP" ? ' class="qh"' : '') + '>'
                + '<td class="nho">' + (i + 1) + '</td>'
                + '<td><b>' + me.esc(r.MAHOCPHAN) + '</b><div>' + me.esc(r.TENHOCPHAN) + '</div></td>'
                + '<td>' + me.esc(r.TENDANHSACH) + '</td>'
                + '<td><span class="sp-loai' + (r.LOAIDIEM === "THI" ? ' thi' : '') + '">' + me.esc(r.TENLOAIDIEM) + '</span></td>'
                + '<td>' + me.esc(r.HANNHAPDIEM) + '</td>'
                + '<td>' + (r.NGAYHOANTHANH ? me.esc(r.NGAYHOANTHANH) + (parseInt(r.XACNHANTUDONG) === 1 ? '<div class="nho">Hệ thống tự xác nhận</div>' : '') : '<span class="nho">Chưa xác nhận hoàn thành</span>') + '</td>'
                + '<td class="so">' + (so > 0 ? '<span class="sp-ngay do">' + so + '</span>' : '<span class="sp-ngay">0</span>') + '</td>'
                + '<td>' + (nhan[r.TRANGTHAI] || '') + '</td></tr>';
        });
        $("#zoneSP_ND").html(h + '</tbody></table></div>');
    },
    /*------------------------------------------
    --[2] Thống kê
    -------------------------------------------*/
    getList_ThongKe: function () {
        var me = this;
        me.goi('NS_AICreate_GiamSatGV_MH/DSA4FSkuLyYKJBIgKBEpICwCLigVKSgP', 'AICREATE_GIAMSAT_GV.LayThongKeSaiPhamCoiThi', {},
            function (d) {
                d = me.chuanHoa(d);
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
                $("#zoneSP_Loai").html(h || '<div class="sp-trong nho"><i class="fas fa-check-circle"></i>Không có vi phạm nào.</div>');
                h = "";
                (d.rsTinhTrang || []).forEach(function (r) {
                    h += '<div class="sp-dong' + (parseInt(r.BINHTHUONG) === 1 ? '' : ' bad') + '"><span>' + me.esc(r.TEN) + '</span><b>' + me.esc(r.SOLUONG) + '</b></div>';
                });
                $("#zoneSP_TinhTrang").html(h || '<div class="sp-trong nho"><i class="far fa-clipboard"></i>Chưa có biên bản.</div>');
            });
    }
};
