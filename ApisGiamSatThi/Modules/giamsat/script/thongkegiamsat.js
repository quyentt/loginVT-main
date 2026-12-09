/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Thong ke ket qua giam sat thi + khao sat SV theo phong (PKG_THI_GIAMSAT.LayThongKeGiamSat)
----------------------------------------------*/
function GSThongKe() { };
GSThongKe.prototype = {
    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        if (edu.system.pickerdate) edu.system.pickerdate();
        GSThi.loadDotThi("dropTK_DotThi", function (dt) {
            var dang = (dt || []).find(function (x) { return x.DANGDIENRA == 1; });
            if (dang) { $("#dropTK_DotThi").val(dang.ID); me.getThongKe(); }
        });
        $("#btnTK_Xem").click(function () { me.getThongKe(); });
        $("#btnTK_Excel").click(function () {
            GSThi.xuatExcel(["tblTK_TinhTrang", "tblTK_CauHoi", "tblTK_ViPham", "tblTK_Phong"], "ThongKeGiamSatThi_" + GSThi.homNay().replace(/\//g, ''));
        });
    },

    getThongKe: function () {
        var me = this;
        var strTu = $.trim($("#txtTK_TuNgay").val()), strDen = $.trim($("#txtTK_DenNgay").val());
        if (!GSThi.ngayHopLe(strTu) || !GSThi.ngayHopLe(strDen)) { edu.system.alert("Ngày phải có dạng dd/mm/yyyy."); return; }
        if (!$("#dropTK_DotThi").val() && !strTu) { edu.system.alert("Vui lòng chọn đợt thi hoặc từ ngày."); return; }
        GSThi.goi('LayThongKeGiamSat', {
            'strThi_DotThi_Id': $("#dropTK_DotThi").val(),
            'strTuNgay': strTu,
            'strDenNgay': strDen
        }, function (ds) {
            me.genTinhTrang(ds.rsTinhTrang || []);
            me.genCauHoi(ds.rsCauHoi || []);
            me.genViPham(ds.rsViPham || []);
            me.genPhong(ds.rsPhong || []);
        });
    },

    genTinhTrang: function (dt) {
        var max = Math.max.apply(null, dt.map(function (e) { return e.SOLUONG; }).concat([1]));
        var html = dt.map(function (e) {
            return '<tr><td>' + GSThi.esc(e.TEN) + '</td><td class="so">' + e.SOLUONG + '</td>'
                + '<td class="gs-khongxuat"><div class="gs-thanh-ngang ' + (e.BINHTHUONG == 1 ? 'luc' : 'do') + '" style="width:' + Math.round(100 * e.SOLUONG / max) + '%"></div></td></tr>';
        }).join('');
        $("#tblTK_TinhTrang tbody").html(html || '<tr><td colspan="3"><div class="gs-trong-nho">Chưa có biên bản.</div></td></tr>');
    },

    genCauHoi: function (dt) {
        var html = dt.map(function (e) {
            var co = '', khong = '';
            if (e.LOAICAUHOI == 1) {
                var tong = (e.SOCO || 0) + (e.SOKHONG || 0);
                var pt = function (x) { return tong ? ' <span class="gs-mo">(' + Math.round(100 * x / tong) + '%)</span>' : ''; };
                co = (e.SOCO || 0) + pt(e.SOCO || 0);
                khong = (e.SOKHONG || 0) + pt(e.SOKHONG || 0);
                if (e.BATTHUONGKHICO == 1 && e.SOCO > 0) co = '<b style="color:#c62828">' + co + '</b>';
            }
            return '<tr><td>' + GSThi.esc(e.TEN) + '</td><td class="so">' + (e.SOTRALOI || 0) + '</td>'
                + '<td class="so">' + co + '</td><td class="so">' + khong + '</td>'
                + '<td class="so">' + (e.LOAICAUHOI == 2 && e.DIEMTB != null ? e.DIEMTB + '/5' : '') + '</td>'
                + '<td class="so">' + (e.LOAICAUHOI == 3 ? (e.SOYKIEN || 0) : '') + '</td></tr>';
        }).join('');
        $("#tblTK_CauHoi tbody").html(html || '<tr><td colspan="6"><div class="gs-trong-nho">Chưa có câu hỏi.</div></td></tr>');
    },

    genViPham: function (dt) {
        var tong = 0;
        var html = dt.map(function (e, i) {
            tong += e.SOLAN || 0;
            return '<tr><td class="so">' + (i + 1) + '</td><td>' + GSThi.esc(e.CANBOCOITHI_TEN) + '</td><td>' + GSThi.esc(e.TAIKHOAN) + '</td>'
                + '<td>' + GSThi.esc(e.LOAIVIPHAM_TEN) + '</td><td class="so"><span class="gs-nhan n-cam">' + e.SOLAN + '</span></td><td>' + GSThi.esc(e.NOIVIPHAM) + '</td></tr>';
        }).join('');
        $("#tblTK_ViPham tbody").html(html || '<tr><td colspan="6"><div class="gs-trong-nho"><i class="fa fa-check"></i> Không có vi phạm.</div></td></tr>');
        $("#lblTK_ViPham").text(tong);
    },

    genPhong: function (dt) {
        var iBT = 0, iChon = 0, iTL = 0, iCB = 0;
        var html = dt.map(function (e, i) {
            if (e.SOBATTHUONG > 0 || e.SOVIPHAM > 0) iBT++;
            iChon += e.SOSVKHAOSAT || 0; iTL += e.SOSVDATRALOI || 0;
            if (e.CANHBAO == 1) iCB++;
            return '<tr' + (e.CANHBAO == 1 ? ' class="gs-canhbao"' : '') + '><td class="so">' + (i + 1) + '</td>'
                + '<td>' + GSThi.esc(e.NGAYTHI) + '</td><td>' + GSThi.esc(e.TENCATHI || '') + '</td><td>' + GSThi.esc(e.TENPHONGHOC || '') + '</td>'
                + '<td>' + GSThi.esc(e.TENHOCPHAN || '') + '</td><td>' + GSThi.esc(e.CANBOCOITHI || '') + '</td>'
                + '<td class="so">' + (e.SOBIENBAN || 0) + '</td>'
                + '<td>' + (e.SOBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + GSThi.esc(e.TINHTRANGPHONG) + '</span>' : GSThi.esc(e.TINHTRANGPHONG || '')) + '</td>'
                + '<td>' + GSThi.esc(e.VIPHAMCBCT || '') + '</td>'
                + '<td class="so">' + (e.SOSVKHAOSAT || 0) + '</td><td class="so">' + (e.SOSVDATRALOI || 0) + '</td>'
                + '<td class="so">' + (e.SOSVBAOBATTHUONG > 0 ? '<span class="gs-nhan n-do">' + e.SOSVBAOBATTHUONG + '</span>' : (e.SOSVBAOBATTHUONG || 0)) + '</td>'
                + '<td class="so">' + (e.DIEMTBDANHGIA != null ? e.DIEMTBDANHGIA : '') + '</td></tr>';
        }).join('');
        $("#tblTK_Phong tbody").html(html || '<tr><td colspan="13"><div class="gs-trong" style="border:0"><i class="fa fa-bar-chart"></i><b>Chưa có dữ liệu giám sát</b>Chọn đợt thi hoặc khoảng ngày rồi bấm Thống kê.</div></td></tr>');
        $("#lblTK_Phong").text(dt.length);
        $("#lblTK_BatThuong").text(iBT);
        $("#lblTK_KhaoSat").text(iTL + '/' + iChon);
        $("#barTK_KhaoSat").css("width", (iChon ? Math.round(100 * iTL / iChon) : 0) + '%');
        $("#lblTK_CanhBao").text(iCB);
    }
};
