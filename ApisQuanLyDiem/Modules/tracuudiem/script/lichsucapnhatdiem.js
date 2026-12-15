/*----------------------------------------------
--Tra cứu thông tin lịch sử cập nhật điểm (QLD.TCLSCND)
--Package: AICREATE_DIEM_CHUNG.LayDSLichSuCapNhatDiem (chỉ đọc)
--API    : QuanLyDiemAPI D_AICreate_DiemChung_MH
--Date   : 10/12/2026
--15/12/2026: thêm nguồn TAO (Tạo ban đầu: người/ngày tạo dòng điểm đang có, cho điểm nạp thẳng không có lịch sử)
----------------------------------------------*/
function LichSuCapNhatDiem() { };
LichSuCapNhatDiem.prototype = {
    ACT: {
        LICHSU: ["D_AICreate_DiemChung_MH/DSA4BRINKCIpEjQCIDEPKSA1BSgkLAPP", "AICREATE_DIEM_CHUNG.LayDSLichSuCapNhatDiem"]
    },
    NGUON: {
        DANHSACHTHI: "Danh sách thi", LOPHOCPHAN: "Lớp học phần", LOPHOCPHAN_THILAI: "Lớp học phần thi lại",
        LOPQUANLY: "Lớp quản lý", CONGNHANDIEMTUCACCOSODAOTAO: "Công nhận điểm", CONGNHAN_TUONGDUONG_TUDONG: "Công nhận tương đương",
        PHACH: "Phách"
    },
    BANG: { TP: "Điểm thành phần", TK: "Tổng kết HP", DST: "Nhập theo DS thi", PHACH: "Phách" },
    HANHDONG: { TAO: "Tạo ban đầu", THEM: "Nhập mới", SUA: "Sửa", XOA: "Xóa" },
    ds: [],
    dsLoc: [],
    soHien: 0,
    BUOC: 300,
    chipChon: "",

    init: function () {
        var me = this;
        edu.system.page_load();
        var nay = new Date(), truoc = new Date(); truoc.setDate(nay.getDate() - 7);
        $("#txtLSCD_TuNgay").val(me.isoNgay(truoc));
        $("#txtLSCD_DenNgay").val(me.isoNgay(nay));
        me.napHe();
        me.napHocKy();
        $("#dropLSCD_He").on("change", function () { me.napKhoa(); });
        $("#btnLSCD_TraCuu").on("click", function () { me.traCuu(); });
        $("#btnLSCD_Excel").on("click", function () { me.xuatExcel(); });
        $("#btnLSCD_XoaLoc").on("click", function () { me.xoaLoc(); });
        $("#zoneLSCD input[type=text]").on("keydown", function (e) { if (e.keyCode === 13 && this.id !== "txtLSCD_LocNhanh") me.traCuu(); });
        $("#txtLSCD_LocNhanh").on("input", function () { me.locLai(); });
        $("#zoneLSCD_Chip").on("click", ".l-chip", function () { me.chipChon = $(this).attr("data-k") || ""; me.locLai(); });
        $("#zoneLSCD_More").on("click", "button", function () { me.ve(me.soHien + me.BUOC); });
        $("#tblLSCD").on("click", ".lscd-tl", function () {
            var r = me.dsLoc[parseInt($(this).attr("data-i"), 10)];
            if (r) me.dongThoiGian(r);
        });
    },

    /* ---------- danh mục: Hệ -> Khóa, Học kỳ ---------- */
    napHe: function () {
        var me = this;
        edu.system.getList_HeDaoTao({ strHinhThucDaoTao_Id: "", strBacDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000 }, "", "", function (data) {
            var h = '<option value="">-- Tất cả hệ --</option>';
            (data || []).forEach(function (r) { h += '<option value="' + me.e(r.ID) + '">' + me.e(r.TENHEDAOTAO) + '</option>'; });
            $("#dropLSCD_He").html(h);
        });
    },
    napKhoa: function () {
        var me = this, he = $("#dropLSCD_He").val() || "";
        var $k = $("#dropLSCD_Khoa");
        if (!he) { $k.html('<option value="">-- Chọn hệ trước --</option>').prop("disabled", true); return; }
        $k.html('<option value="">Đang tải…</option>').prop("disabled", true);
        edu.system.getList_KhoaDaoTao({ strHeDaoTao_Id: he, strCoSoDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 10000 }, "", "", function (data) {
            var h = '<option value="">-- Tất cả khóa của hệ --</option>';
            (data || []).forEach(function (r) { h += '<option value="' + me.e(r.ID) + '">' + me.e(r.TENKHOA) + '</option>'; });
            $k.html(h).prop("disabled", false);
        });
    },
    napHocKy: function () {
        var me = this;
        edu.system.makeRequest({
            success: function (data) {
                if (!data || !data.Success) return;
                var ds = (data.Data || []).slice();
                ds.sort(function (a, b) {
                    return (me.so(b.NAMHOC) - me.so(a.NAMHOC)) || (me.so(b.HOCKY) - me.so(a.HOCKY)) || (me.so(b.DOTHOC) - me.so(a.DOTHOC));
                });
                var h = '<option value="">-- Tất cả học kỳ --</option>';
                ds.forEach(function (r) {
                    var t = me.nhanKy(r.NAMHOC, r.HOCKY, r.DOTHOC) || r.DAOTAO_THOIGIANDAOTAO || r.TEN || r.ID;
                    h += '<option value="' + me.e(r.ID) + '">' + me.e(t) + '</option>';
                });
                $("#dropLSCD_HocKy").html(h);
            },
            error: function () { },
            type: "GET", action: "D_ThoiGianDaoTao/LayDanhSach", contentType: true,
            data: { action: "D_ThoiGianDaoTao/LayDanhSach", strTuKhoa: "", strDaoTao_Nam_Id: "", strNguoiThucHien_Id: edu.system.userId, pageIndex: 1, pageSize: 10000 },
            fakedb: []
        }, false, false, false, null);
    },

    /* ---------- gọi API ---------- */
    goi: function (act, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({ action: act[0], func: act[1], iM: edu.system.iM, strNguoiThucHien_Id: edu.system.userId }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) { reject(new Error(er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API")); },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },
    thamSo: function () {
        var loai = [];
        $(".chkLSCD_Loai:checked").each(function () { loai.push(this.value); });
        return {
            strLoai: loai.join(","),
            strTuNgay: ($("#txtLSCD_TuNgay").val() || "").replace(/-/g, ""),
            strDenNgay: ($("#txtLSCD_DenNgay").val() || "").replace(/-/g, ""),
            strDaoTao_ThoiGianDaoTao_Id: $("#dropLSCD_HocKy").val() || "",
            strDaoTao_HeDaoTao_Id: $("#dropLSCD_He").val() || "",
            strDaoTao_KhoaDaoTao_Id: $("#dropLSCD_Khoa").val() || "",
            strMaHocPhan: $.trim($("#txtLSCD_MaHP").val()),
            strMaNguoiHoc: $.trim($("#txtLSCD_MaSV").val()),
            strTaiKhoanCapNhat: $.trim($("#txtLSCD_TaiKhoan").val()),
            strTuKhoaLop: $.trim($("#txtLSCD_Lop").val()),
            strHanhDong: $("#dropLSCD_HanhDong").val() || "",
            strChiThayDoi: $("#chkLSCD_ChiThayDoi").is(":checked") ? "1" : "0",
            strSoDong: String($("#txtLSCD_SoDong").val() || "3000")
        };
    },
    traCuu: function () {
        var me = this, p = me.thamSo();
        if (!p.strLoai) { edu.system.alert("Hãy chọn ít nhất một nguồn dữ liệu.", "w"); return; }
        var $b = $("#btnLSCD_TraCuu").prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang tra cứu…');
        $("#zoneLSCD_KetQua").show();
        $("#tblLSCD tbody").html('<tr><td colspan="13" class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang tải lịch sử… (bảng lịch sử lớn, có thể mất 5–20 giây)</td></tr>');
        $("#zoneLSCD_Kpi, #zoneLSCD_Chip, #zoneLSCD_More").html("");
        me.goi(me.ACT.LICHSU, p).then(function (ds) {
            me.ds = ds || [];
            me.soDongToiDa = me.so(p.strSoDong);
            me.chipChon = "";
            me.veKpi();
            me.locLai();
            $("#btnLSCD_Excel").prop("disabled", me.ds.length === 0);
        }).catch(function (er) {
            me.ds = []; me.dsLoc = [];
            $("#tblLSCD tbody").html('<tr><td colspan="13" class="l-empty" style="color:#b91c1c;"><i class="fa fa-exclamation-triangle"></i> ' + me.e(me.dichLoi(er.message)) + '</td></tr>');
            $("#btnLSCD_Excel").prop("disabled", true);
        }).then(function () {
            $b.prop("disabled", false).html('<i class="fa fa-search"></i> Tra cứu');
        });
    },
    dichLoi: function (s) {
        s = String(s || "");
        if (/Hay chon hoc ky/i.test(s)) return "Hãy chọn học kỳ, mã người học, mã học phần, lớp hoặc khoảng ngày không quá 31 ngày.";
        if (/Khong tim thay nguoi hoc/i.test(s)) return "Không tìm thấy người học có mã đã nhập.";
        if (/Khong tim thay hoc phan/i.test(s)) return "Không tìm thấy học phần có mã đã nhập.";
        if (/Khong tim thay tai khoan/i.test(s)) return "Không tìm thấy tài khoản cập nhật đã nhập.";
        return s;
    },

    /* ---------- tóm tắt + lọc ---------- */
    veKpi: function () {
        var me = this, d = me.ds, c = { TAO: 0, THEM: 0, SUA: 0, XOA: 0 }, ht = 0, nguoi = {}, sv = {};
        d.forEach(function (r) { c[r.HANHDONG] = (c[r.HANHDONG] || 0) + 1; if (!r.TAIKHOAN) ht++; else nguoi[r.TAIKHOAN] = 1; if (r.MASO) sv[r.MASO] = 1; });
        var k = function (cls, n, t) { return '<div class="l-kpi ' + cls + '"><div class="k-n">' + me.soDep(n) + '</div><div class="k-t">' + t + '</div></div>'; };
        var h = k("", d.length, "Tổng lượt cập nhật" + (me.soDongToiDa && d.length >= me.soDongToiDa ? " (đã chạm giới hạn)" : ""))
            + k("k-tao", c.TAO, "Tạo ban đầu") + k("k-them", c.THEM, "Nhập mới") + k("k-sua", c.SUA, "Sửa") + k("k-xoa", c.XOA, "Xóa")
            + k("", Object.keys(nguoi).length, "Người cập nhật") + k("", Object.keys(sv).length, "Người học")
            + k("", ht, "Không rõ người (hệ thống)");
        $("#zoneLSCD_Kpi").html(h);
    },
    nguonTen: function (r) { return this.NGUON[r.NGUON_MA] || r.LOAIDS_TEN || "Khác"; },
    locLai: function () {
        var me = this, q = me.boDau($("#txtLSCD_LocNhanh").val());
        var dem = {};
        me.ds.forEach(function (r) { var t = me.nguonTen(r); dem[t] = (dem[t] || 0) + 1; });
        var h = '<span class="l-chip' + (me.chipChon ? '' : ' on') + '" data-k="">Tất cả · ' + me.soDep(me.ds.length) + '</span>';
        Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a]; }).forEach(function (t) {
            h += '<span class="l-chip' + (me.chipChon === t ? ' on' : '') + '" data-k="' + me.e(t) + '">' + me.e(t) + ' · ' + me.soDep(dem[t]) + '</span>';
        });
        $("#zoneLSCD_Chip").html(h);
        me.dsLoc = me.ds.filter(function (r) {
            if (me.chipChon && me.nguonTen(r) !== me.chipChon) return false;
            if (!q) return true;
            return me.boDau([r.MASO, r.HOTEN, r.MAHOCPHAN, r.TENHOCPHAN, r.TAIKHOAN, r.TENNGUOICAPNHAT, r.LOP_MA, r.LOP_TEN, r.MADANHSACHTHI, r.TENTHANHPHAN, r.TENCHUCNANG].join(" ")).indexOf(q) >= 0;
        });
        me.ve(me.BUOC);
    },

    /* ---------- bảng ---------- */
    ve: function (n) {
        var me = this, d = me.dsLoc;
        me.soHien = Math.min(n, d.length);
        if (!d.length) {
            $("#tblLSCD tbody").html('<tr><td colspan="13" class="l-empty"><i class="fa fa-inbox"></i> Không có lượt cập nhật điểm nào khớp điều kiện.</td></tr>');
            $("#zoneLSCD_More").html(""); return;
        }
        var h = "";
        for (var i = 0; i < me.soHien; i++) h += me.dong(d[i], i);
        $("#tblLSCD tbody").html(h);
        $("#zoneLSCD_More").html(me.soHien < d.length
            ? '<span class="l-m">Đang hiện ' + me.soDep(me.soHien) + ' / ' + me.soDep(d.length) + ' dòng</span> <button type="button" class="l-btn l-btn-sec" style="height:32px;margin-left:8px;">Hiện thêm ' + Math.min(me.BUOC, d.length - me.soHien) + ' dòng</button>'
            : '<span class="l-m">' + me.soDep(d.length) + ' dòng</span>');
    },
    oDiem: function (r) {
        var me = this;
        var cu = (r.DIEM_CU != null ? r.DIEM_CU : "") + (r.DIEMDACBIET_CU ? " (" + r.DIEMDACBIET_CU + ")" : "");
        var moi = (r.DIEM_MOI != null ? r.DIEM_MOI : "") + (r.DIEMDACBIET_MOI ? " (" + r.DIEMDACBIET_MOI + ")" : "");
        if (r.HANHDONG === "THEM" || r.HANHDONG === "TAO") return '<span class="moi">' + me.e(moi || "—") + '</span>';
        if (r.HANHDONG === "XOA") return '<span class="cu">' + me.e(cu || "—") + '</span> <span class="kd">đã xóa</span>';
        if (cu === moi) return '<span class="moi">' + me.e(moi || "—") + '</span> <span class="kd">không đổi</span>';
        return '<span class="cu">' + me.e(cu || "trống") + '</span> → <span class="moi">' + me.e(moi || "trống") + '</span>';
    },
    dong: function (r, i) {
        var me = this, hd = r.HANHDONG || "";
        var nguoi = r.TAIKHOAN
            ? '<b>' + me.e(r.TAIKHOAN) + '</b><div class="l-m">' + me.e(r.TENNGUOICAPNHAT) + '</div>'
            : '<span class="l-b b-ht">Hệ thống</span>';
        var lop = r.MADANHSACHTHI || r.LOP_MA || "";
        var noi = '<span class="l-b b-nguon">' + me.e(me.nguonTen(r)) + '</span>'
            + (lop ? '<div class="l-m">' + me.e(lop) + '</div>' : '')
            + (r.SOPHACH ? '<div class="l-m">Số phách: ' + me.e(r.SOPHACH) + '</div>' : '');
        var loai = me.e(r.TENTHANHPHAN || r.MATHANHPHAN || "") + '<div class="l-m">' + me.e(me.BANG[r.NGUON_BANG] || r.NGUON_BANG) + '</div>';
        var lan = (r.LANHOC != null || r.LANTHI != null) ? (me.e(r.LANHOC != null ? r.LANHOC : "-") + " / " + me.e(r.LANTHI != null ? r.LANTHI : "-")) : "";
        var ghichu = r.GHICHU ? ' title="' + me.e(r.GHICHU) + '"' : '';
        return '<tr>'
            + '<td class="l-m">' + (i + 1) + '</td>'
            + '<td style="white-space:nowrap;">' + me.e(r.NGAY_HIENTHI) + '</td>'
            + '<td><span class="l-b b-' + hd.toLowerCase() + '">' + me.e(me.HANHDONG[hd] || hd) + '</span></td>'
            + '<td>' + nguoi + '</td>'
            + '<td><b>' + me.e(r.MASO) + '</b><div class="l-m">' + me.e(r.HOTEN) + '</div></td>'
            + '<td>' + me.e(r.MAHOCPHAN) + '<div class="l-m">' + me.e(r.TENHOCPHAN) + '</div></td>'
            + '<td>' + loai + '</td>'
            + '<td class="l-diem"' + ghichu + '>' + me.oDiem(r) + (r.NGUON_BANG === "TP" && r.DIEM_HIENTAI != null && hd !== "XOA" ? '<div class="l-m">Hiện tại: ' + me.e(r.DIEM_HIENTAI) + '</div>' : '') + '</td>'
            + '<td style="white-space:nowrap;">' + lan + '</td>'
            + '<td>' + noi + '</td>'
            + '<td style="white-space:nowrap;">' + me.e(r.HOCKY) + '</td>'
            + '<td>' + me.e(r.TENCHUCNANG) + '</td>'
            + '<td>' + (r.MASO && r.MAHOCPHAN ? '<a class="l-link lscd-tl" data-i="' + i + '" title="Xem toàn bộ lịch sử điểm của người học ở học phần này"><i class="fa fa-stream fa-list-ul"></i> Dòng thời gian</a>' : '') + '</td>'
            + '</tr>';
    },

    /* ---------- dòng thời gian 1 người học + 1 học phần ---------- */
    dongThoiGian: function (r) {
        var me = this;
        $("#lblLSCD_TimeLine").text("Dòng thời gian điểm · " + (r.MASO || "") + " " + (r.HOTEN || "") + " · " + (r.MAHOCPHAN || "") + " " + (r.TENHOCPHAN || ""));
        $("#zoneLSCD_TimeLine").html('<div class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang tải…</div>');
        $("#mdLSCD_TimeLine").modal("show");
        me.goi(me.ACT.LICHSU, {
            strLoai: "TP,TK,DST,PHACH,TAO", strTuNgay: "", strDenNgay: "", strDaoTao_ThoiGianDaoTao_Id: "",
            strDaoTao_HeDaoTao_Id: "", strDaoTao_KhoaDaoTao_Id: "", strMaHocPhan: r.MAHOCPHAN, strMaNguoiHoc: r.MASO,
            strTaiKhoanCapNhat: "", strTuKhoaLop: "", strHanhDong: "", strChiThayDoi: "0", strSoDong: "2000"
        }).then(function (ds) {
            ds = (ds || []).slice().reverse();
            if (!ds.length) { $("#zoneLSCD_TimeLine").html('<div class="l-empty">Không có lịch sử.</div>'); return; }
            var h = '<div class="tl">';
            ds.forEach(function (x) {
                var hd = x.HANHDONG || "";
                h += '<div class="tl-i x-' + hd.toLowerCase() + '">'
                    + '<div class="tl-t">' + me.e(x.NGAY_HIENTHI) + ' · ' + (x.TAIKHOAN ? me.e(x.TAIKHOAN + " – " + (x.TENNGUOICAPNHAT || "")) : 'Hệ thống') + '</div>'
                    + '<div class="tl-c"><span class="l-b b-' + hd.toLowerCase() + '">' + me.e(me.HANHDONG[hd] || hd) + '</span> '
                    + '<b>' + me.e(x.TENTHANHPHAN || me.BANG[x.NGUON_BANG] || "") + '</b>: <span class="l-diem">' + me.oDiem(x) + '</span>'
                    + ' <span class="l-m">· ' + me.e(me.nguonTen(x)) + (x.MADANHSACHTHI || x.LOP_MA ? ' ' + me.e(x.MADANHSACHTHI || x.LOP_MA) : '')
                    + (x.LANHOC != null ? ' · lần học ' + me.e(x.LANHOC) : '') + (x.LANTHI != null ? ', lần thi ' + me.e(x.LANTHI) : '')
                    + (x.HOCKY ? ' · ' + me.e(x.HOCKY) : '') + (x.TENCHUCNANG ? ' · ' + me.e(x.TENCHUCNANG) : '') + '</span></div>'
                    + '</div>';
            });
            $("#zoneLSCD_TimeLine").html(h + '</div>');
        }).catch(function (er) {
            $("#zoneLSCD_TimeLine").html('<div class="l-empty" style="color:#b91c1c;">' + me.e(me.dichLoi(er.message)) + '</div>');
        });
    },

    /* ---------- Excel ---------- */
    xuatExcel: function () {
        var me = this, d = me.dsLoc;
        if (!d.length) return;
        var cot = ["Thời gian", "Hành động", "Tài khoản", "Người cập nhật", "Mã người học", "Họ tên", "Mã học phần", "Tên học phần",
            "Loại điểm", "Bảng", "Điểm cũ", "Điểm mới", "Đặc biệt cũ", "Đặc biệt mới", "Điểm hiện tại", "Lần học", "Lần thi", "Nhập ở đâu", "Lớp", "Danh sách thi", "Số phách", "Học kỳ", "Chức năng", "Ghi chú"];
        var h = '<table border="1"><tr>' + cot.map(function (c) { return '<th style="background:#dbeafe;">' + me.e(c) + '</th>'; }).join("") + '</tr>';
        d.forEach(function (r) {
            var v = [r.NGAY_HIENTHI, me.HANHDONG[r.HANHDONG] || r.HANHDONG, r.TAIKHOAN || "Hệ thống", r.TENNGUOICAPNHAT, r.MASO, r.HOTEN, r.MAHOCPHAN, r.TENHOCPHAN,
                r.TENTHANHPHAN, me.BANG[r.NGUON_BANG] || r.NGUON_BANG, r.DIEM_CU, r.DIEM_MOI, r.DIEMDACBIET_CU, r.DIEMDACBIET_MOI, r.DIEM_HIENTAI, r.LANHOC, r.LANTHI,
                me.nguonTen(r), r.LOP_MA, r.MADANHSACHTHI, r.SOPHACH, r.HOCKY, r.TENCHUCNANG, r.GHICHU];
            h += '<tr>' + v.map(function (x, j) { return '<td' + (j === 4 || j === 6 || j === 10 || j === 11 ? ' style="mso-number-format:\'\\@\';"' : '') + '>' + me.e(x) + '</td>'; }).join("") + '</tr>';
        });
        h += '</table>';
        var blob = new Blob(["\ufeff<html><head><meta charset='utf-8'></head><body>" + h + "</body></html>"], { type: "application/vnd.ms-excel;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "LichSuCapNhatDiem_" + me.isoNgay(new Date()).replace(/-/g, "") + ".xls";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    },

    xoaLoc: function () {
        $("#zoneLSCD input[type=text]").val("");
        $("#dropLSCD_He, #dropLSCD_HocKy, #dropLSCD_HanhDong").val("");
        this.napKhoa();
    },

    /* ---------- tiện ích ---------- */
    e: function (s) { return (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); },
    so: function (v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; },
    soDep: function (v) { return this.so(v).toLocaleString("vi-VN"); },
    boDau: function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); },
    isoNgay: function (d) { var p = function (x) { return (x < 10 ? "0" : "") + x; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); },
    nhanKy: function (nam, ky, dot) {
        var n = this.so(nam);
        if (!n || ky === null || ky === undefined || ky === "") return "";
        var s = (n > 1900 ? (n + "_" + (n + 1)) : String(n)) + "_" + ky;
        if (this.so(dot) > 1) s += "," + dot;
        return s;
    }
};
