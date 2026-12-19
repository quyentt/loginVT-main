/*----------------------------------------------
--Rut / Khoi phuc hang loat (mac dinh: no hoc phi) — man Rut hoc phan
--Dung lai dung API dang chay cua man (DKH_RutHocPhan/LayDSDangKy, ThucHienRut, LayDSRut, HuyRut)
--  -> moi dong van qua kiem tra cua PKG_DANGKYHOC_RUTHOCPHAN (khoa du lieu hoc phi, da lap DST),
--     ghi nhat ky DANGKY_SinhVien_LHP_Rut_LICHSU va tinh lai phi nhu rut tay.
--Nhan dien dot rut bang "Ghi chu" (luu o cot GHICHU cua dong rut) -> khoi phuc loc theo nhan nay.
--AICreate 2026-12-19
----------------------------------------------*/
var RutHangLoat = {
    NHAN_MAC_DINH: "Nợ học phí",
    SO_LUONG_SONG_SONG: 2,
    dsDong: [],      // dong dang hien trong bang popup
    cheDo: "RUT",    // RUT | KHOIPHUC
    dangChay: false,

    init: function () {
        var me = this;
        if (!document.getElementById("zoneRutHangLoat_Btn")) {
            var html = '<div class="dropdown" id="zoneRutHangLoat_Btn">' +
                '<button class="btn btn-warning dropdown-toggle" type="button" data-toggle="dropdown" data-bs-toggle="dropdown">' +
                '<i class="fa fa-users"></i> Hàng loạt <span class="caret"></span></button>' +
                '<ul class="dropdown-menu">' +
                '<li><a href="#" id="btnRHL_MoRut"><i class="fa fa-user-times"></i> Rút nhiều SV khỏi tất cả lớp HP</a></li>' +
                '<li><a href="#" id="btnRHL_MoKhoiPhuc"><i class="fa fa-undo"></i> Khôi phục nhiều SV (undo)</a></li>' +
                '</ul></div>';
            var $import = $("#zonebtnBaoCao_RHP_Import");
            if ($import.length) $import.after(html); else $("#btnSearch").after(html);
        }
        if (!document.getElementById("modalRutHangLoat")) $("body").append(me.htmlModal());

        $(document).on("click", "#btnRHL_MoRut", function (e) { e.preventDefault(); me.mo("RUT"); });
        $(document).on("click", "#btnRHL_MoKhoiPhuc", function (e) { e.preventDefault(); me.mo("KHOIPHUC"); });
        $(document).on("click", "#btnRHL_XemTruoc", function (e) { e.preventDefault(); me.xemTruoc(); });
        $(document).on("click", "#btnRHL_ThucHien", function (e) { e.preventDefault(); me.thucHien(); });
        $(document).on("click", "#btnRHL_XuatKetQua", function (e) { e.preventDefault(); me.xuatKetQua(); });
        $(document).on("click", "#chkRHL_All", function () {
            $("#tblRutHangLoat tbody .chkRHL:not(:disabled)").prop("checked", this.checked);
            me.demChon();
        });
        $(document).on("change", "#tblRutHangLoat tbody .chkRHL", function () { me.demChon(); });
        $(document).on("change", "#txtRHL_LocNhan", function () { me.veBang(); });
    },

    htmlModal: function () {
        return '' +
            '<div class="modal fade" id="modalRutHangLoat" role="dialog" aria-hidden="true">' +
            '<div class="modal-dialog modal-dialog-scrollable modal-dialog-centered" style="max-width:1200px;width:96%">' +
            '<div class="modal-content">' +
            '<div class="modal-header"><h4 class="modal-title" id="lblRHL_TieuDe">Rút hàng loạt</h4>' +
            '<button type="button" class="close" data-dismiss="modal" data-bs-dismiss="modal"><span aria-hidden="true">&times;</span></button></div>' +
            '<div class="modal-body">' +
            '<div class="row">' +
            '<div class="col-sm-5">' +
            '<label><b>Danh sách mã sinh viên</b> <small class="text-muted">(dán từ Excel, mỗi dòng 1 mã; có thể dán cả cột)</small></label>' +
            '<textarea id="txtRHL_DSMa" class="form-control" rows="7" placeholder="BIT230001&#10;BKL230183&#10;..."></textarea>' +
            '<small class="text-muted" id="lblRHL_DemMa"></small>' +
            '</div>' +
            '<div class="col-sm-7">' +
            '<div class="form-group"><label><b>Học kỳ</b></label><div id="lblRHL_HocKy" class="form-control" style="background:#f5f5f5;height:auto"></div>' +
            '<small class="text-muted">Lấy theo ô học kỳ ở màn chính. Bắt buộc chọn để không rút nhầm kỳ khác.</small></div>' +
            '<div class="row zoneRHL_Rut">' +
            '<div class="col-sm-4"><label><b>% phí tính</b></label><input id="txtRHL_PhanTram" class="form-control" value="0" />' +
            '<small class="text-muted">0 = không tính phí học phần đã rút</small></div>' +
            '<div class="col-sm-8"><label><b>Ghi chú / nhãn đợt rút</b></label><input id="txtRHL_GhiChu" class="form-control" />' +
            '<small class="text-muted">Dùng để lọc khi khôi phục (vd: Nợ học phí 2026_2027_1)</small></div>' +
            '</div>' +
            '<div class="row zoneRHL_KhoiPhuc" style="display:none">' +
            '<div class="col-sm-12"><label><b>Chỉ khôi phục dòng có ghi chú chứa</b></label><input id="txtRHL_LocNhan" class="form-control" />' +
            '<small class="text-muted">Để trống = mọi học phần đã rút của các SV trong danh sách (trong học kỳ đã chọn)</small></div>' +
            '</div>' +
            '<div class="mt-10"><a href="#" class="btn btn-default" id="btnRHL_XemTruoc"><i class="fa fa-search"></i> Xem trước danh sách</a> ' +
            '<span id="lblRHL_TrangThai" class="ml-10"></span></div>' +
            '</div>' +
            '</div>' +
            '<hr/>' +
            '<div class="d-flex" style="justify-content:space-between;align-items:center">' +
            '<div><b id="lblRHL_Tong"></b></div>' +
            '<div><a href="#" class="btn btn-default" id="btnRHL_XuatKetQua"><i class="fa fa-file-excel-o"></i> Xuất kết quả</a> ' +
            '<a href="#" class="btn btn-primary" id="btnRHL_ThucHien"><i class="fa fa-check"></i> <span id="lblRHL_NutThucHien">Rút các dòng đã chọn</span></a></div>' +
            '</div>' +
            '<div style="max-height:52vh;overflow:auto" class="mt-10">' +
            '<table id="tblRutHangLoat" class="table table-hover table-bordered table-noborder" style="font-size:13px">' +
            '<thead><tr>' +
            '<th class="td-center">STT</th><th>Mã SV</th><th>Họ tên</th><th>Lớp</th><th>Học phần</th><th>Lớp học phần</th>' +
            '<th class="td-center">Số TC</th><th class="thRHL_GhiChu">Ghi chú rút</th><th>Kết quả</th>' +
            '<th class="td-center"><input type="checkbox" id="chkRHL_All" checked /></th>' +
            '</tr></thead><tbody></tbody></table>' +
            '<div id="lblRHL_KhongThay" class="text-danger"></div>' +
            '</div>' +
            '</div></div></div></div>';
    },

    tenHocKy: function () {
        var $o = $("#dropSearch_DotDangKy option:selected");
        return edu.util.getValById("dropSearch_DotDangKy") ? $o.text() : "";
    },

    mo: function (cheDo) {
        var me = this;
        if (me.dangChay) { edu.system.alert("Đang thực hiện, vui lòng chờ xong."); return; }
        me.cheDo = cheDo;
        me.dsDong = [];
        var hk = me.tenHocKy();
        $("#lblRHL_HocKy").html(hk ? hk : '<span class="text-danger">Chưa chọn học kỳ ở màn chính</span>');
        if (cheDo == "RUT") {
            $("#lblRHL_TieuDe").html('<i class="fa fa-user-times"></i> Rút nhiều sinh viên khỏi tất cả lớp học phần');
            $("#lblRHL_NutThucHien").html("Rút các dòng đã chọn");
            $(".zoneRHL_Rut").show(); $(".zoneRHL_KhoiPhuc").hide();
            if (!$("#txtRHL_GhiChu").val()) $("#txtRHL_GhiChu").val(me.NHAN_MAC_DINH + (hk ? " " + hk : ""));
            $("#btnRHL_ThucHien").removeClass("btn-success").addClass("btn-danger");
        } else {
            $("#lblRHL_TieuDe").html('<i class="fa fa-undo"></i> Khôi phục nhiều sinh viên vào lại lớp học phần');
            $("#lblRHL_NutThucHien").html("Khôi phục các dòng đã chọn");
            $(".zoneRHL_Rut").hide(); $(".zoneRHL_KhoiPhuc").show();
            if (!$("#txtRHL_LocNhan").val()) $("#txtRHL_LocNhan").val(me.NHAN_MAC_DINH);
            $("#btnRHL_ThucHien").removeClass("btn-danger").addClass("btn-success");
        }
        $("#tblRutHangLoat tbody").html("");
        $("#lblRHL_Tong, #lblRHL_TrangThai, #lblRHL_KhongThay").html("");
        $("#modalRutHangLoat").modal("show");
    },

    layDSMa: function () {
        var arr = ($("#txtRHL_DSMa").val() || "").split(/[\s,;]+/);
        var seen = {}, kq = [];
        arr.forEach(function (x) {
            x = $.trim(x).toUpperCase();
            if (x && !seen[x]) { seen[x] = 1; kq.push(x); }
        });
        return kq;
    },

    goi: function (obj) {
        // makeRequest -> Promise {ok, data, msg}
        return new Promise(function (resolve) {
            edu.system.makeRequest({
                success: function (data) {
                    resolve({ ok: !!data.Success, data: data.Data, msg: data.Message });
                },
                error: function (er) { resolve({ ok: false, data: null, msg: "Lỗi kết nối: " + JSON.stringify(er).substring(0, 200) }); },
                type: obj.type,
                action: obj.action,
                contentType: true,
                data: obj,
                fakedb: []
            }, false, false, false, null);
        });
    },

    // chay ham fn tren mang voi so luong song song gioi han
    chayLan: function (arr, fn, onXong) {
        var me = this, i = 0, dangChay = 0, xong = 0;
        return new Promise(function (resolve) {
            if (!arr.length) { resolve(); return; }
            function tiep() {
                while (dangChay < me.SO_LUONG_SONG_SONG && i < arr.length) {
                    (function (x) {
                        dangChay++;
                        fn(x).then(function () {
                            dangChay--; xong++;
                            if (onXong) onXong(xong, arr.length);
                            if (xong == arr.length) resolve(); else tiep();
                        });
                    })(arr[i++]);
                }
            }
            tiep();
        });
    },

    xemTruoc: function () {
        var me = this;
        if (me.dangChay) return;
        var strHocKy = edu.util.getValById("dropSearch_DotDangKy");
        if (!strHocKy) { edu.system.alert("Vui lòng chọn Học kỳ ở màn chính trước."); return; }
        var dsMa = me.layDSMa();
        if (!dsMa.length) { edu.system.alert("Vui lòng dán danh sách mã sinh viên."); return; }
        $("#lblRHL_DemMa").html(dsMa.length + " mã");
        me.dsDong = [];
        var khongThay = [];
        var action = me.cheDo == "RUT" ? "DKH_RutHocPhan/LayDSDangKy" : "DKH_RutHocPhan/LayDSRut";
        me.dangChay = true;
        $("#tblRutHangLoat tbody").html("");
        $("#lblRHL_TrangThai").html('<i class="fa fa-spinner fa-spin"></i> Đang lấy dữ liệu 0/' + dsMa.length);
        me.chayLan(dsMa, function (ma) {
            return me.goi({
                action: action, type: "GET",
                strTuKhoa: ma,
                strDaoTao_ThoiGianDaoTao_Id: strHocKy,
                strDaoTao_HeDaoTao_Id: "",
                strNguoiThucHien_Id: edu.system.userId
            }).then(function (r) {
                var rows = (r.ok && r.data) ? r.data : [];
                // tim kiem cua package la LIKE -> chi giu dung ma
                rows = rows.filter(function (d) { return $.trim(d.QLSV_NGUOIHOC_MASO || "").toUpperCase() == ma; });
                if (!rows.length) khongThay.push(ma + (r.ok ? "" : " (" + r.msg + ")"));
                rows.forEach(function (d) {
                    // 1 lan rut/khoi phuc = 1 (SV, hoc phan, ke hoach, hoc ky) -> gom theo khoa nay
                    d.__KEY = me.cheDo + "_" + d.QLSV_NGUOIHOC_ID + "_" + d.DAOTAO_HOCPHAN_ID + "_" + d.DANGKY_KEHOACHDANGKY_ID + "_" + d.DAOTAO_THOIGIANDAOTAO_ID;
                    d.__MA = ma;
                    d.__KQ = "";
                    me.dsDong.push(d);
                });
            });
        }, function (xong, tong) {
            $("#lblRHL_TrangThai").html('<i class="fa fa-spinner fa-spin"></i> Đang lấy dữ liệu ' + xong + '/' + tong);
        }).then(function () {
            me.dangChay = false;
            // gom trung (1 hoc phan co the tra nhieu dong cung ID)
            var seen = {};
            me.dsDong = me.dsDong.filter(function (d) { if (seen[d.__KEY]) return false; seen[d.__KEY] = 1; return true; });
            me.dsDong.sort(function (a, b) { return (a.__MA + (a.DAOTAO_HOCPHAN_MA || "")).localeCompare(b.__MA + (b.DAOTAO_HOCPHAN_MA || "")); });
            $("#lblRHL_TrangThai").html("");
            $("#lblRHL_KhongThay").html(khongThay.length ?
                "<b>" + khongThay.length + " mã không có " + (me.cheDo == "RUT" ? "học phần đang đăng ký" : "học phần đã rút") +
                " trong học kỳ này:</b> " + khongThay.join(", ") : "");
            me.veBang();
        });
    },

    locDong: function () {
        var me = this;
        if (me.cheDo != "KHOIPHUC") return me.dsDong;
        var nhan = $.trim($("#txtRHL_LocNhan").val() || "").toLowerCase();
        if (!nhan) return me.dsDong;
        return me.dsDong.filter(function (d) { return (d.GHICHU || "").toLowerCase().indexOf(nhan) >= 0; });
    },

    veBang: function () {
        var me = this;
        var ds = me.locDong();
        var html = "";
        ds.forEach(function (d, i) {
            var daXong = d.__KQ && d.__KQ.indexOf("Thành công") == 0;
            html += '<tr data-key="' + edu.util.returnEmpty(d.__KEY) + '">' +
                '<td class="td-center">' + (i + 1) + '</td>' +
                '<td>' + edu.util.returnEmpty(d.QLSV_NGUOIHOC_MASO) + '</td>' +
                '<td>' + edu.util.returnEmpty(d.QLSV_NGUOIHOC_HODEM) + ' ' + edu.util.returnEmpty(d.QLSV_NGUOIHOC_TEN) + '</td>' +
                '<td>' + edu.util.returnEmpty(d.DAOTAO_LOPQUANLY_TEN) + '</td>' +
                '<td>' + edu.util.returnEmpty(d.DAOTAO_HOCPHAN_MA) + ' - ' + edu.util.returnEmpty(d.DAOTAO_HOCPHAN_TEN) + '</td>' +
                '<td>' + edu.util.returnEmpty(d.DSLOPHOCPHAN) + '</td>' +
                '<td class="td-center">' + edu.util.returnEmpty(d.SOTINCHI_HOCTAP) + '</td>' +
                '<td class="tdRHL_GhiChu">' + edu.util.returnEmpty(d.GHICHU) + '</td>' +
                '<td class="tdRHL_KQ">' + me.htmlKQ(d.__KQ) + '</td>' +
                '<td class="td-center"><input type="checkbox" class="chkRHL" ' + (daXong ? 'disabled' : 'checked') + ' /></td>' +
                '</tr>';
        });
        $("#tblRutHangLoat tbody").html(html);
        $(".thRHL_GhiChu, .tdRHL_GhiChu").toggle(me.cheDo == "KHOIPHUC");
        $("#chkRHL_All").prop("checked", true);
        me.demChon();
    },

    htmlKQ: function (kq) {
        if (!kq) return "";
        if (kq.indexOf("Thành công") == 0) return '<span class="text-success">' + kq + '</span>';
        return '<span class="text-danger">' + kq + '</span>';
    },

    demChon: function () {
        var me = this;
        var ds = me.locDong();
        var soSV = {};
        ds.forEach(function (d) { soSV[d.__MA] = 1; });
        var chon = $("#tblRutHangLoat tbody .chkRHL:checked").length;
        $("#lblRHL_Tong").html(Object.keys(soSV).length + " SV, " + ds.length + " học phần — đã chọn " + chon + " dòng");
    },

    thucHien: function () {
        var me = this;
        if (me.dangChay) return;
        var ds = me.locDong();
        var chon = [];
        $("#tblRutHangLoat tbody tr").each(function (i) {
            if ($(this).find(".chkRHL").is(":checked")) chon.push(ds[i]);
        });
        if (!chon.length) { edu.system.alert("Chưa chọn dòng nào."); return; }
        var soSV = {};
        chon.forEach(function (d) { soSV[d.__MA] = 1; });
        var strPhanTram = $.trim($("#txtRHL_PhanTram").val());
        var strGhiChu = $.trim($("#txtRHL_GhiChu").val());
        if (me.cheDo == "RUT") {
            if (strPhanTram === "" || isNaN(strPhanTram) || +strPhanTram < 0 || +strPhanTram > 100) { edu.system.alert("% phí tính phải từ 0 đến 100."); return; }
            if (!strGhiChu) { edu.system.alert("Vui lòng nhập Ghi chú / nhãn đợt rút (để sau này khôi phục theo nhãn)."); return; }
        }
        var cauHoi = me.cheDo == "RUT"
            ? "Rút " + Object.keys(soSV).length + " sinh viên khỏi " + chon.length + " học phần (" + me.tenHocKy() + "), % phí tính = " + strPhanTram + ", ghi chú \"" + strGhiChu + "\"?"
            : "Khôi phục " + Object.keys(soSV).length + " sinh viên vào lại " + chon.length + " học phần (" + me.tenHocKy() + ")?";
        edu.system.confirm(cauHoi);
        $("#btnYes").off("click.rhl").on("click.rhl", function () {
            $("#btnYes").off("click.rhl");
            try { $("#myModalAlert").modal("hide"); } catch (e) { }
            me.dangChay = true;
            var ok = 0, loi = 0;
            $("#btnRHL_ThucHien").addClass("disabled");
            me.chayLan(chon, function (d) {
                var obj = me.cheDo == "RUT" ? {
                    action: "DKH_RutHocPhan/ThucHienRut", type: "POST",
                    strDangKy_KeHoachDangKy_Id: d.DANGKY_KEHOACHDANGKY_ID,
                    strDaoTao_HocPhan_Id: d.DAOTAO_HOCPHAN_ID,
                    strQLSV_NguoiHoc_Id: d.QLSV_NGUOIHOC_ID,
                    strDaoTao_ThoiGianDaoTao_Id: d.DAOTAO_THOIGIANDAOTAO_ID,
                    dPhanTramTinhPhi: strPhanTram,
                    strMoTa: strGhiChu,
                    strNguoiThucHien_Id: edu.system.userId
                } : {
                    action: "DKH_RutHocPhan/HuyRut", type: "POST",
                    strDangKy_KeHoachDangKy_Id: d.DANGKY_KEHOACHDANGKY_ID,
                    strDaoTao_HocPhan_Id: d.DAOTAO_HOCPHAN_ID,
                    strQLSV_NguoiHoc_Id: d.QLSV_NGUOIHOC_ID,
                    strDaoTao_ThoiGianDaoTao_Id: d.DAOTAO_THOIGIANDAOTAO_ID,
                    strNguoiThucHien_Id: edu.system.userId
                };
                return me.goi(obj).then(function (r) {
                    if (r.ok) { ok++; d.__KQ = "Thành công"; }
                    else { loi++; d.__KQ = "Không thực hiện: " + (r.msg || "lỗi"); }
                    var $tr = $('#tblRutHangLoat tbody tr[data-key="' + d.__KEY + '"]');
                    $tr.find(".tdRHL_KQ").html(me.htmlKQ(d.__KQ));
                    if (r.ok) $tr.find(".chkRHL").prop("checked", false).prop("disabled", true);
                });
            }, function (xong, tong) {
                $("#lblRHL_TrangThai").html('<i class="fa fa-spinner fa-spin"></i> Đang thực hiện ' + xong + '/' + tong);
            }).then(function () {
                me.dangChay = false;
                $("#btnRHL_ThucHien").removeClass("disabled");
                $("#lblRHL_TrangThai").html('<b>Xong:</b> <span class="text-success">' + ok + ' thành công</span>, <span class="text-danger">' + loi + ' không thực hiện được</span> (xem cột Kết quả).');
                me.demChon();
                try {
                    if (window.main_doc && main_doc.RutHocPhan && edu.util.getValById("txtSearch_TuKhoa")) {
                        main_doc.RutHocPhan.getList_RutHocPhan();
                        main_doc.RutHocPhan.getList_HocPhan();
                    }
                } catch (e) { }
            });
        });
    },

    xuatKetQua: function () {
        var me = this;
        var ds = me.locDong();
        if (!ds.length) { edu.system.alert("Chưa có dữ liệu."); return; }
        var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
        var html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"/></head><body><table border="1">' +
            '<tr><th>MaSV</th><th>HoTen</th><th>Lop</th><th>MaHP</th><th>TenHP</th><th>LopHocPhan</th><th>SoTC</th><th>GhiChuRut</th><th>KetQua</th></tr>';
        ds.forEach(function (d) {
            html += '<tr><td style="mso-number-format:\'\\@\'">' + esc(d.QLSV_NGUOIHOC_MASO) + '</td><td>' + esc(d.QLSV_NGUOIHOC_HODEM + " " + d.QLSV_NGUOIHOC_TEN) +
                '</td><td>' + esc(d.DAOTAO_LOPQUANLY_TEN) + '</td><td style="mso-number-format:\'\\@\'">' + esc(d.DAOTAO_HOCPHAN_MA) + '</td><td>' + esc(d.DAOTAO_HOCPHAN_TEN) +
                '</td><td>' + esc(d.DSLOPHOCPHAN) + '</td><td>' + esc(d.SOTINCHI_HOCTAP) + '</td><td>' + esc(d.GHICHU) + '</td><td>' + esc(d.__KQ) + '</td></tr>';
        });
        html += '</table></body></html>';
        var blob = new Blob(["\ufeff" + html], { type: "application/vnd.ms-excel" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = (me.cheDo == "RUT" ? "RutHangLoat_" : "KhoiPhucHangLoat_") + new Date().toISOString().slice(0, 10).replace(/-/g, "") + ".xls";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
};
$(function () { RutHangLoat.init(); });
