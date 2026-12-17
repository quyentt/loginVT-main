/*----------------------------------------------
--Date of created: 11/12/2026
--Note: Cổng cán bộ — Thống kê nhập điểm / Kết quả giám sát (UTT; trước: Cảnh báo / thống kê sai phạm)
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
            $("#tabSP_ND button").removeClass("on").attr("aria-selected", "false");
            $(this).addClass("on").attr("aria-selected", "true");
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
    --[3] Nhập điểm — 3 tab (12/12/2026):
    --  PC: được phân công nhập điểm (mọi lớp HP / túi bài có nhiệm vụ nhập chuyên cần, kiểm tra, thi + hạn)
    --  CB: cảnh báo nhập muộn (quá hạn, chưa xác nhận hoàn thành)
    --  DM: đã nhập muộn (xác nhận hoàn thành sau hạn)
    --  TRANGTHAI: MUON_CHUANHAP / MUON / DUNGHAN / CHUADENHAN / CHUACOHAN (chưa có lịch thi / ngày hoàn thiện)
    --  Lấy hạn từ "Từ ngày" trở đi (không chặn "Đến ngày") để thấy cả hạn sắp tới; tab CB/DM lọc thêm theo "Đến ngày".
    -------------------------------------------*/
    dtND: [],
    getList_NhapDiemMuon: function () {
        var me = this;
        $("#zoneSP_ND").html('<div class="sp-trong"><i class="fas fa-spinner fa-spin"></i>Đang tải...</div>');
        me.goi('NS_AICreate_GiamSatGV_MH/DSA4BRIPKSAxBSgkLAw0Li8P', 'AICREATE_GIAMSAT_GV.LayDSNhapDiemMuon', { 'strDenNgay': '' },
            function (dt) { me.dtND = $.isArray(dt) ? dt : []; me.genND(); });
    },
    ngayTuChuoi: function (s) {
        var a = (s || "").split(" ")[0].split("/");
        return a.length === 3 ? new Date(+a[2], +a[1] - 1, +a[0]) : null;
    },
    genND: function () {
        var me = this, dt = me.dtND || [];
        var tab = $("#tabSP_ND button.on").attr("data-tab") || "PC";
        var homNay = new Date(); homNay.setHours(0, 0, 0, 0);
        var den = $("#txtSP_DenNgay").val() ? new Date($("#txtSP_DenNgay").val() + "T00:00:00") : null;
        var trongKy = function (r) { var h = me.ngayTuChuoi(r.HANNHAPDIEM); return !den || !h || h <= den; };
        var ds = {
            PC: dt.slice(),
            CB: dt.filter(function (r) { return r.TRANGTHAI === "MUON_CHUANHAP" && trongKy(r); }),
            DM: dt.filter(function (r) { return r.TRANGTHAI === "MUON" && trongKy(r); })
        };
        $("#lblSP_ND_PC").text(ds.PC.length);
        $("#lblSP_ND_CB").text(ds.CB.length);
        $("#lblSP_ND_DM").text(ds.DM.length);
        //Được phân công: việc cần làm lên trước (quá hạn, sắp đến hạn gần nhất, chưa có hạn), đã xong xuống cuối
        var uuTien = { MUON_CHUANHAP: 0, CHUADENHAN: 1, CHUACOHAN: 2, MUON: 3, DUNGHAN: 3 };
        var tg = function (r) { var h = me.ngayTuChuoi(r.HANNHAPDIEM); return h ? h.getTime() : 9e15; };
        ds.PC.sort(function (a, b) {
            var d = (uuTien[a.TRANGTHAI] || 0) - (uuTien[b.TRANGTHAI] || 0);
            if (d) return d;
            return uuTien[a.TRANGTHAI] === 3 ? tg(b) - tg(a) : tg(a) - tg(b);
        });
        var rows = ds[tab];
        if (!rows.length) {
            var trong = {
                PC: 'Không có lớp học phần / túi bài / phiếu phúc khảo nào được phân công nhập điểm có hạn từ ngày đã chọn.',
                CB: 'Không có học phần nào quá hạn mà chưa nhập xong điểm. Tốt lắm!',
                DM: 'Không có học phần nào nhập điểm muộn trong khoảng thời gian đã chọn.'
            };
            $("#zoneSP_ND").html('<div class="sp-trong"><i class="fas fa-check-circle"></i>' + trong[tab] + '</div>');
            return;
        }
        var nhan = {
            MUON_CHUANHAP: '<span class="sp-nhan do"><i class="fas fa-exclamation-circle"></i> Quá hạn, chưa nhập xong</span>',
            MUON: '<span class="sp-nhan cam"><i class="fas fa-history"></i> Đã nhập đủ - muộn</span>',
            DUNGHAN: '<span class="sp-nhan"><i class="fas fa-check"></i> Đã nhập, đúng hạn</span>',
            CHUADENHAN: '<span class="sp-nhan xam"><i class="far fa-clock"></i> Chưa đến hạn</span>',
            CHUACOHAN: '<span class="sp-nhan xam"><i class="far fa-calendar"></i> Chưa có hạn</span>'
        };
        //17/12: phúc khảo giao Văn phòng khoa (GV chấm phúc khảo / VPK nhận phiếu) — có hạn nhập điểm của phiếu giao
        var laPK = function (r) { return r.LOAIDIEM === "PHUCKHAO" || r.LOAIDIEM === "PHUCKHAO_VPK"; };
        var tenLoai = function (r) { return laPK(r) ? me.esc(r.TENLOAIDIEM) : r.LOAIDIEM === "THI" ? "Điểm thi" : "Chuyên cần, kiểm tra"; };
        var han = function (r) {
            if (r.HANNHAPDIEM) return '<b>' + me.esc(r.HANNHAPDIEM) + '</b>';
            return '<span class="nho">' + (r.LOAIDIEM === "THI" ? "Chưa có ngày hoàn thiện điểm" : "Chưa có lịch thi") + '</span>';
        };
        var conLai = function (r) {
            if (r.TRANGTHAI === "DUNGHAN" || r.TRANGTHAI === "MUON") return '<span class="sp-con luc"><i class="fas fa-check"></i> Đã xong</span>';
            var h = me.ngayTuChuoi(r.HANNHAPDIEM);
            if (!h) return '<span class="sp-con">–</span>';
            var n = Math.round((h - homNay) / 86400000);
            if (n < 0) return '<span class="sp-con do">Quá ' + (-n) + ' ngày</span>';
            if (n === 0) return '<span class="sp-con gan">Hạn hôm nay</span>';
            return '<span class="sp-con' + (n <= 3 ? ' gan' : '') + '">Còn ' + n + ' ngày</span>';
        };
        var hoanThanh = function (r) {
            if (r.LOAIDIEM === "PHUCKHAO_VPK") return r.NGAYHOANTHANH ? me.esc(r.NGAYHOANTHANH) + '<div class="nho">Ngày VPK trả kết quả</div>' : '<span class="nho">Chưa trả kết quả</span>';
            return r.NGAYHOANTHANH ? me.esc(r.NGAYHOANTHANH) + (parseInt(r.XACNHANTUDONG) === 1 ? '<div class="nho">Hệ thống tự xác nhận</div>' : parseInt(r.XACNHANTUDONG) === 2 ? '<div class="nho">Ngày nhập đủ điểm (chưa bấm Xác nhận hoàn thành)</div>' : '')
                : '<span class="nho">Chưa xác nhận hoàn thành</span>';
        };
        var soMuon = function (r) {
            var so = parseInt(r.SONGAYMUON) || 0;
            return so > 0 ? '<span class="sp-ngay do">' + so + '</span>' : '<span class="sp-ngay">0</span>';
        };
        var cot = {
            PC: ['Hạn nhập điểm', 'Thời gian còn lại', 'Trạng thái'],
            CB: ['Hạn nhập điểm', 'Số ngày quá hạn', 'Trạng thái'],
            DM: ['Hạn nhập điểm', 'Ngày hoàn thành', 'Số ngày muộn']
        }[tab];
        var h = '<div class="sp-bang-wrap"><table class="sp-bang"><thead><tr>'
            + '<th>#</th><th>Học phần</th><th>Lớp / túi bài / phiếu phúc khảo được phân công</th><th>Loại điểm</th>'
            + '<th>' + cot[0] + '</th><th' + (tab === "PC" ? '' : ' class="so"') + '>' + cot[1] + '</th><th' + (tab === "DM" ? ' class="so"' : '') + '>' + cot[2] + '</th></tr></thead><tbody>';
        rows.forEach(function (r, i) {
            var o5, o6;
            if (tab === "PC") { o5 = conLai(r); o6 = nhan[r.TRANGTHAI] || ''; }
            else if (tab === "CB") { o5 = soMuon(r); o6 = nhan[r.TRANGTHAI] || ''; }
            else { o5 = hoanThanh(r); o6 = soMuon(r); }
            h += '<tr' + (r.TRANGTHAI === "MUON_CHUANHAP" ? ' class="qh"' : '') + '>'
                + '<td class="nho">' + (i + 1) + '</td>'
                + '<td>' + (r.MAHOCPHAN ? '<b>' + me.esc(r.MAHOCPHAN) + '</b><div>' + me.esc(r.TENHOCPHAN) + '</div>' : '<span class="nho">Nhiều học phần</span>') + '</td>'
                + '<td>' + (r.LOAIDIEM === "PHUCKHAO_VPK" ? '<a href="#" class="sp-pk" data-id="' + me.esc(r.ID) + '" title="Mở phiếu phúc khảo">' + me.esc(r.TENDANHSACH) + '</a>' : me.esc(r.TENDANHSACH)) + '</td>'
                + '<td><span class="sp-loai' + (r.LOAIDIEM === "THI" ? ' thi' : laPK(r) ? ' pk' : '') + '">' + tenLoai(r) + '</span></td>'
                + '<td>' + han(r) + '</td>'
                + '<td' + (tab === "PC" ? '' : ' class="so"') + '>' + o5 + '</td>'
                + '<td' + (tab === "DM" ? ' class="so"' : '') + '>' + o6 + '</td></tr>';
        });
        $("#zoneSP_ND").html(h + '</tbody></table></div>');
        $("#zoneSP_ND .sp-pk").on("click", function (e) { e.preventDefault(); me.moPhieuPK($(this).attr("data-id")); });
    },
    moPhieuPK: function (id) {
        //Mở chi tiết phiếu phúc khảo giao VPK bằng pkv.js (ApisMotCua) — nạp nếu chưa có
        var mo = function () { if (window.PKV && PKV.moPhieu) PKV.moPhieu(id, 'VPK'); };
        if (window.PKV && PKV.moPhieu) { mo(); return; }
        $.getScript('ApisMotCua/modules/motcua/script/pkv.js?v=1.0.0.1').done(mo)
            .fail(function () { edu.system.alert("Không mở được phiếu. Vào Phân coi thi, chấm thi → Phúc khảo của khoa.", "w"); });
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
