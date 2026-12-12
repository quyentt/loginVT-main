/*----------------------------------------------
--Lịch sử nhập điểm (CC, KT, Thi) + Thống kê sửa điểm theo học kỳ, đợt thi (UTT)
--Package: AICREATE_DIEM_LICHSU (chỉ đọc)
--API    : QuanLyDiemAPI D_AICreate_DiemLichSu_MH
--Date   : 12/12/2026
----------------------------------------------*/
function LichSuNhapDiem() { };
LichSuNhapDiem.prototype = {
    ACT: {
        BOLOC: ["D_AICreate_DiemLichSu_MH/DSA4BRIDLg0uIgPP", "AICREATE_DIEM_LICHSU.LayDSBoLoc"],
        LICHSU: ["D_AICreate_DiemLichSu_MH/DSA4BRINKCIpEjQPKSAxBSgkLAPP", "AICREATE_DIEM_LICHSU.LayDSLichSuNhapDiem"],
        THONGKE: ["D_AICreate_DiemLichSu_MH/FSkuLyYKJBI0IAUoJCwP", "AICREATE_DIEM_LICHSU.ThongKeSuaDiem"]
    },
    HANHDONG: { THEM: "Nhập", SUA: "Sửa", XOA: "Xóa" },
    NGUON: { TP: "Điểm thành phần", DST: "Danh sách thi", PHACH: "Phách" },
    ds: [], dsLoc: [], soHien: 0, BUOC: 300, chipChon: "",
    tk: [], tkLoc: [],

    init: function () {
        var me = this;
        edu.system.page_load();
        me.napHocKy();
        $("#zoneLSND .l-tab").on("click", function () { me.moTab($(this).attr("data-tab")); });
        $("#btnLSND_TraCuu").on("click", function () { me.traCuu(); });
        $("#btnLSND_Excel").on("click", function () { me.xuatExcel(); });
        $("#btnLSND_XoaLoc").on("click", function () { me.xoaLoc(); });
        $("#zoneLSND_LS input[type=text]").on("keydown", function (e) { if (e.keyCode === 13 && this.id !== "txtLSND_LocNhanh") me.traCuu(); });
        $("#txtLSND_LocNhanh").on("input", function () { me.locLai(); });
        $("#zoneLSND_Chip").on("click", ".l-chip", function () { me.chipChon = $(this).attr("data-k") || ""; me.locLai(); });
        $("#zoneLSND_More").on("click", "button", function () { me.ve(me.soHien + me.BUOC); });

        $("#dropLSND_TK_HocKy").on("change", function () { me.napDotThi(); });
        $("#btnLSND_ThongKe").on("click", function () { me.thongKe(); });
        $("#btnLSND_TK_Excel").on("click", function () { me.xuatExcelTK(); });
        $("#txtLSND_TK_MaHP").on("keydown", function (e) { if (e.keyCode === 13) me.thongKe(); });
        $("#txtLSND_TK_LocNhanh").on("input", function () { me.veTK(); });
        $("#tblLSND_TK").on("click", "a.l-n", function () {
            var r = me.tkLoc[parseInt($(this).attr("data-i"), 10)];
            if (r) me.xemChiTiet(r, $(this).attr("data-loai"));
        });
    },

    moTab: function (t) {
        $("#zoneLSND .l-tab").removeClass("on").filter('[data-tab="' + t + '"]').addClass("on");
        $("#zoneLSND_LS").toggle(t === "LS");
        $("#zoneLSND_TK").toggle(t === "TK");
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
    dichLoi: function (s) {
        s = String(s || "");
        if (/Hay chon hoc ky hoac dot thi/i.test(s)) return "Hãy chọn học kỳ hoặc đợt thi.";
        if (/Hay chon hoc ky/i.test(s)) return "Hãy chọn học kỳ, nhập mã học phần hoặc mã sinh viên.";
        if (/Khong tim thay sinh vien/i.test(s)) return "Không tìm thấy sinh viên có mã đã nhập.";
        if (/Khong tim thay hoc phan/i.test(s)) return "Không tìm thấy học phần có mã đã nhập.";
        return s;
    },

    /* ---------- bộ lọc: học kỳ, đợt thi ---------- */
    napHocKy: function () {
        var me = this;
        me.goi(me.ACT.BOLOC, { strLoai: "HOCKY", strDaoTao_ThoiGianDaoTao_Id: "" }).then(function (ds) {
            var h = "";
            (ds || []).forEach(function (r) { h += '<option value="' + me.e(r.ID) + '">' + me.e(r.MA) + '</option>'; });
            $("#dropLSND_HocKy").html('<option value="">-- Tất cả học kỳ --</option>' + h);
            $("#dropLSND_TK_HocKy").html('<option value="">-- Chọn học kỳ --</option>' + h);
        }).catch(function () { });
    },
    napDotThi: function () {
        var me = this, hk = $("#dropLSND_TK_HocKy").val() || "", $d = $("#dropLSND_TK_DotThi");
        if (!hk) { $d.html('<option value="">-- Chọn học kỳ trước --</option>').prop("disabled", true); return; }
        $d.html('<option value="">Đang tải…</option>').prop("disabled", true);
        me.goi(me.ACT.BOLOC, { strLoai: "DOTTHI", strDaoTao_ThoiGianDaoTao_Id: hk }).then(function (ds) {
            var h = '<option value="">-- Tất cả đợt thi của học kỳ --</option>';
            (ds || []).forEach(function (r) { h += '<option value="' + me.e(r.ID) + '">' + me.e(r.TEN) + (me.so(r.SODANHSACH) ? ' (' + me.so(r.SODANHSACH) + ' DS)' : '') + '</option>'; });
            $d.html(h).prop("disabled", false);
        }).catch(function () { $d.html('<option value="">-- Không tải được --</option>'); });
    },

    /* ================= TRA CỨU ================= */
    thamSo: function () {
        var loai = [];
        $(".chkLSND_Loai:checked").each(function () { loai.push(this.value); });
        return {
            strDaoTao_ThoiGianDaoTao_Id: $("#dropLSND_HocKy").val() || "",
            strMaHocPhan: $.trim($("#txtLSND_MaHP").val()),
            strMaNguoiHoc: $.trim($("#txtLSND_MaSV").val()),
            strLoaiDiem: loai.join(","),
            strHanhDong: $("#dropLSND_HanhDong").val() || "",
            strTuNgay: ($("#txtLSND_TuNgay").val() || "").replace(/-/g, ""),
            strDenNgay: ($("#txtLSND_DenNgay").val() || "").replace(/-/g, ""),
            strSoDong: String($("#txtLSND_SoDong").val() || "3000")
        };
    },
    traCuu: function () {
        var me = this, p = me.thamSo();
        if (!p.strLoaiDiem) { edu.system.alert("Hãy chọn ít nhất một loại điểm.", "w"); return; }
        if (!p.strDaoTao_ThoiGianDaoTao_Id && !p.strMaHocPhan && !p.strMaNguoiHoc) { edu.system.alert("Hãy chọn học kỳ, nhập mã học phần hoặc mã sinh viên.", "w"); return; }
        var $b = $("#btnLSND_TraCuu").prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang tra cứu…');
        $("#zoneLSND_KetQua").show();
        $("#tblLSND tbody").html('<tr><td colspan="11" class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang tải lịch sử…</td></tr>');
        $("#zoneLSND_Kpi, #zoneLSND_Chip, #zoneLSND_More").html("");
        me.goi(me.ACT.LICHSU, p).then(function (ds) {
            me.ds = ds || [];
            me.soDongToiDa = me.so(p.strSoDong);
            me.chipChon = "";
            me.veKpi();
            me.locLai();
            $("#btnLSND_Excel").prop("disabled", me.ds.length === 0);
        }).catch(function (er) {
            me.ds = []; me.dsLoc = [];
            $("#tblLSND tbody").html('<tr><td colspan="11" class="l-empty" style="color:#b91c1c;"><i class="fa fa-exclamation-triangle"></i> ' + me.e(me.dichLoi(er.message)) + '</td></tr>');
            $("#btnLSND_Excel").prop("disabled", true);
        }).then(function () {
            $b.prop("disabled", false).html('<i class="fa fa-search"></i> Tra cứu');
        });
    },
    veKpi: function () {
        var me = this, d = me.ds, c = { THEM: 0, SUA: 0, XOA: 0 }, nguoi = {}, sv = {};
        d.forEach(function (r) { c[r.HANHDONG] = (c[r.HANHDONG] || 0) + 1; if (r.TAIKHOAN) nguoi[r.TAIKHOAN] = 1; if (r.MASINHVIEN) sv[r.MASINHVIEN] = 1; });
        var k = function (cls, n, t) { return '<div class="l-kpi ' + cls + '"><div class="k-n">' + me.soDep(n) + '</div><div class="k-t">' + t + '</div></div>'; };
        $("#zoneLSND_Kpi").html(
            k("", d.length, "Tổng lượt" + (me.soDongToiDa && d.length >= me.soDongToiDa ? " (đã chạm giới hạn)" : ""))
            + k("k-them", c.THEM, "Nhập") + k("k-sua", c.SUA, "Sửa") + k("k-xoa", c.XOA, "Xóa")
            + k("", Object.keys(nguoi).length, "Tài khoản cập nhật") + k("", Object.keys(sv).length, "Sinh viên"));
    },
    locLai: function () {
        var me = this, q = me.boDau($("#txtLSND_LocNhanh").val());
        var dem = {};
        me.ds.forEach(function (r) { var t = r.TENLOAIDIEM || "Khác"; dem[t] = (dem[t] || 0) + 1; });
        var h = '<span class="l-chip' + (me.chipChon ? '' : ' on') + '" data-k="">Tất cả · ' + me.soDep(me.ds.length) + '</span>';
        ["Chuyên cần", "Kiểm tra", "Thi", "Khác"].forEach(function (t) {
            if (dem[t]) h += '<span class="l-chip' + (me.chipChon === t ? ' on' : '') + '" data-k="' + me.e(t) + '">' + me.e(t) + ' · ' + me.soDep(dem[t]) + '</span>';
        });
        $("#zoneLSND_Chip").html(h);
        me.dsLoc = me.ds.filter(function (r) {
            if (me.chipChon && (r.TENLOAIDIEM || "Khác") !== me.chipChon) return false;
            if (!q) return true;
            return me.boDau([r.MASINHVIEN, r.HOTEN, r.MAHOCPHAN, r.TENHOCPHAN, r.TAIKHOAN, r.TENNGUOICAPNHAT, r.LOP, r.MADANHSACHTHI, r.TENTHANHPHAN].join(" ")).indexOf(q) >= 0;
        });
        me.ve(me.BUOC);
    },
    ve: function (n) {
        var me = this, d = me.dsLoc;
        me.soHien = Math.min(n, d.length);
        if (!d.length) {
            $("#tblLSND tbody").html('<tr><td colspan="11" class="l-empty"><i class="fa fa-inbox"></i> Không có lượt nhập / sửa điểm nào khớp điều kiện.</td></tr>');
            $("#zoneLSND_More").html(""); return;
        }
        var h = "";
        for (var i = 0; i < me.soHien; i++) h += me.dong(d[i], i);
        $("#tblLSND tbody").html(h);
        $("#zoneLSND_More").html(me.soHien < d.length
            ? '<span class="l-m">Đang hiện ' + me.soDep(me.soHien) + ' / ' + me.soDep(d.length) + ' dòng</span> <button type="button" class="l-btn l-btn-sec" style="height:32px;margin-left:8px;">Hiện thêm ' + Math.min(me.BUOC, d.length - me.soHien) + ' dòng</button>'
            : '<span class="l-m">' + me.soDep(d.length) + ' dòng</span>');
    },
    oDiem: function (r) {
        var me = this;
        var cu = (r.DIEM_CU != null ? r.DIEM_CU : "") + (r.DIEMDACBIET_CU ? " (" + r.DIEMDACBIET_CU + ")" : "");
        var moi = (r.DIEM_MOI != null ? r.DIEM_MOI : "") + (r.DIEMDACBIET_MOI ? " (" + r.DIEMDACBIET_MOI + ")" : "");
        if (r.HANHDONG === "THEM") return '<span class="moi">' + me.e(moi || "—") + '</span>';
        if (r.HANHDONG === "XOA") return '<span class="cu">' + me.e(cu || "—") + '</span> <span class="kd">đã xóa</span>';
        return '<span class="cu">' + me.e(cu || "trống") + '</span> → <span class="moi">' + me.e(moi || "trống") + '</span>';
    },
    dong: function (r, i) {
        var me = this, hd = r.HANHDONG || "", ld = (r.LOAIDIEM || "KHAC").toLowerCase();
        var nguoi = r.TAIKHOAN ? '<b>' + me.e(r.TAIKHOAN) + '</b><div class="l-m">' + me.e(r.TENNGUOICAPNHAT) + '</div>' : '<span class="l-m">Không rõ</span>';
        var lan = (r.LANHOC != null || r.LANTHI != null) ? (me.e(r.LANHOC != null ? r.LANHOC : "-") + " / " + me.e(r.LANTHI != null ? r.LANTHI : "-")) : "";
        var lop = me.e(r.LOP || "") + (r.MADANHSACHTHI && r.MADANHSACHTHI !== r.LOP ? '<div class="l-m">DS thi: ' + me.e(r.MADANHSACHTHI) + '</div>' : '')
            + (r.SOPHACH ? '<div class="l-m">Số phách: ' + me.e(r.SOPHACH) + '</div>' : '');
        return '<tr>'
            + '<td class="l-m">' + (i + 1) + '</td>'
            + '<td style="white-space:nowrap;">' + me.e(r.NGAY_HIENTHI) + '</td>'
            + '<td><span class="l-b b-' + hd.toLowerCase() + '">' + me.e(me.HANHDONG[hd] || hd) + '</span></td>'
            + '<td>' + nguoi + '</td>'
            + '<td><b>' + me.e(r.MASINHVIEN) + '</b><div class="l-m">' + me.e(r.HOTEN) + '</div></td>'
            + '<td>' + me.e(r.MAHOCPHAN) + '<div class="l-m">' + me.e(r.TENHOCPHAN) + '</div></td>'
            + '<td><span class="l-b b-' + ld + '">' + me.e(r.TENLOAIDIEM) + '</span><div class="l-m">' + me.e(r.TENTHANHPHAN) + '</div></td>'
            + '<td class="l-diem"' + (r.GHICHU ? ' title="' + me.e(r.GHICHU) + '"' : '') + '>' + me.oDiem(r) + '</td>'
            + '<td style="white-space:nowrap;">' + lan + '</td>'
            + '<td>' + lop + '</td>'
            + '<td style="white-space:nowrap;">' + me.e(r.HOCKY) + '</td>'
            + '</tr>';
    },
    xuatExcel: function () {
        var me = this, d = me.dsLoc;
        if (!d.length) return;
        var cot = ["Thời gian", "Hành động", "Tài khoản", "Người cập nhật", "Mã sinh viên", "Họ tên", "Mã học phần", "Tên học phần",
            "Loại điểm", "Thành phần", "Điểm cũ", "Điểm mới", "Đặc biệt cũ", "Đặc biệt mới", "Lần học", "Lần thi", "Lớp", "Danh sách thi", "Số phách", "Học kỳ", "Ghi chú"];
        var rows = d.map(function (r) {
            return [r.NGAY_HIENTHI, me.HANHDONG[r.HANHDONG] || r.HANHDONG, r.TAIKHOAN, r.TENNGUOICAPNHAT, r.MASINHVIEN, r.HOTEN, r.MAHOCPHAN, r.TENHOCPHAN,
                r.TENLOAIDIEM, r.TENTHANHPHAN, r.DIEM_CU, r.DIEM_MOI, r.DIEMDACBIET_CU, r.DIEMDACBIET_MOI, r.LANHOC, r.LANTHI, r.LOP, r.MADANHSACHTHI, r.SOPHACH, r.HOCKY, r.GHICHU];
        });
        me.taiExcel("LichSuNhapDiem", cot, rows, [4, 6, 10, 11]);
    },
    xoaLoc: function () {
        $("#zoneLSND_LS input[type=text], #zoneLSND_LS input[type=date]").val("");
        $("#dropLSND_HocKy, #dropLSND_HanhDong").val("");
        $(".chkLSND_Loai").each(function () { this.checked = this.value !== "KHAC"; });
    },

    /* ================= THỐNG KÊ ================= */
    thongKe: function () {
        var me = this;
        var p = { strDaoTao_ThoiGianDaoTao_Id: $("#dropLSND_TK_HocKy").val() || "", strThi_DotThi_Id: $("#dropLSND_TK_DotThi").val() || "", strMaHocPhan: $.trim($("#txtLSND_TK_MaHP").val()) };
        if (!p.strDaoTao_ThoiGianDaoTao_Id && !p.strThi_DotThi_Id) { edu.system.alert("Hãy chọn học kỳ.", "w"); return; }
        var $b = $("#btnLSND_ThongKe").prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang thống kê…');
        $("#zoneLSND_TK_KetQua").show();
        $("#tblLSND_TK tbody").html('<tr><td colspan="12" class="l-empty"><i class="fa fa-spinner fa-spin"></i> Đang thống kê…</td></tr>');
        $("#tblLSND_TK tfoot, #zoneLSND_TK_Kpi").html("");
        me.goi(me.ACT.THONGKE, p).then(function (ds) {
            me.tk = ds || [];
            me.veTK();
            $("#btnLSND_TK_Excel").prop("disabled", me.tk.length === 0);
        }).catch(function (er) {
            me.tk = []; me.tkLoc = [];
            $("#tblLSND_TK tbody").html('<tr><td colspan="12" class="l-empty" style="color:#b91c1c;"><i class="fa fa-exclamation-triangle"></i> ' + me.e(me.dichLoi(er.message)) + '</td></tr>');
            $("#btnLSND_TK_Excel").prop("disabled", true);
        }).then(function () {
            $b.prop("disabled", false).html('<i class="fa fa-bar-chart"></i> Thống kê');
        });
    },
    COT_TK: ["SUA_CC", "SUA_KT", "SUA_THI", "SUA_THIGOC", "SUA_KHAC", "XOA", "TONGSUA"],
    veTK: function () {
        var me = this, q = me.boDau($("#txtLSND_TK_LocNhanh").val());
        me.tkLoc = me.tk.filter(function (r) { return !q || me.boDau([r.MAHOCPHAN, r.TENHOCPHAN, r.TAIKHOAN_SUA].join(" ")).indexOf(q) >= 0; });
        var tong = {}; me.COT_TK.forEach(function (c) { tong[c] = 0; });
        me.tk.forEach(function (r) { me.COT_TK.forEach(function (c) { tong[c] += me.so(r[c]); }); });
        var k = function (cls, n, t) { return '<div class="l-kpi ' + cls + '"><div class="k-n">' + me.soDep(n) + '</div><div class="k-t">' + t + '</div></div>'; };
        $("#zoneLSND_TK_Kpi").html(k("", me.tk.length, "Học phần có sửa / xóa điểm") + k("k-sua", tong.SUA_CC, "Lượt sửa chuyên cần") + k("k-sua", tong.SUA_KT, "Lượt sửa kiểm tra")
            + k("k-sua", tong.SUA_THI + tong.SUA_THIGOC, "Lượt sửa điểm thi") + k("k-xoa", tong.XOA, "Lượt xóa"));
        $("#lblLSND_TK_Dem").text(me.soDep(me.tkLoc.length) + " học phần");
        if (!me.tkLoc.length) {
            $("#tblLSND_TK tbody").html('<tr><td colspan="12" class="l-empty"><i class="fa fa-inbox"></i> Không có học phần nào bị sửa điểm.</td></tr>');
            $("#tblLSND_TK tfoot").html(""); return;
        }
        var o = function (r, c, i, loai) {
            var n = me.so(r[c]);
            return '<td class="r">' + (n ? '<a class="l-n" data-i="' + i + '" data-loai="' + loai + '" title="Xem chi tiết">' + me.soDep(n) + '</a>' : '<span class="l-n z">0</span>') + '</td>';
        };
        var h = "";
        me.tkLoc.forEach(function (r, i) {
            h += '<tr><td class="l-m">' + (i + 1) + '</td>'
                + '<td><b>' + me.e(r.MAHOCPHAN) + '</b><div class="l-m">' + me.e(r.TENHOCPHAN) + '</div></td>'
                + o(r, "SUA_CC", i, "CC") + o(r, "SUA_KT", i, "KT") + o(r, "SUA_THI", i, "THI") + o(r, "SUA_THIGOC", i, "THI") + o(r, "SUA_KHAC", i, "KHAC")
                + o(r, "XOA", i, "XOA") + '<td class="r"><b class="l-n">' + me.soDep(r.TONGSUA) + '</b></td>'
                + '<td class="r l-n">' + me.soDep(r.SOSV) + '</td>'
                + '<td style="max-width:280px;">' + me.e(r.TAIKHOAN_SUA) + (me.so(r.SOTAIKHOAN) > 5 ? ' <span class="l-m">… (' + me.so(r.SOTAIKHOAN) + ' TK)</span>' : '') + '</td>'
                + '<td style="white-space:nowrap;">' + me.e(r.LANSUACUOI) + '</td></tr>';
        });
        $("#tblLSND_TK tbody").html(h);
        var t = {}; me.COT_TK.forEach(function (c) { t[c] = 0; });
        me.tkLoc.forEach(function (r) { me.COT_TK.forEach(function (c) { t[c] += me.so(r[c]); }); });
        $("#tblLSND_TK tfoot").html('<tr><td></td><td>Tổng</td>' + me.COT_TK.map(function (c) { return '<td class="r l-n">' + me.soDep(t[c]) + '</td>'; }).join("") + '<td></td><td></td><td></td></tr>');
    },
    xemChiTiet: function (r, loai) {
        var hk = $("#dropLSND_TK_HocKy").val() || "";
        $("#dropLSND_HocKy").val(hk);
        $("#txtLSND_MaHP").val(r.MAHOCPHAN || "");
        $("#txtLSND_MaSV, #txtLSND_TuNgay, #txtLSND_DenNgay, #txtLSND_LocNhanh").val("");
        $("#dropLSND_HanhDong").val(loai === "XOA" ? "XOA" : "SUA");
        $(".chkLSND_Loai").each(function () { this.checked = (loai === "XOA") ? true : this.value === loai; });
        this.moTab("LS");
        this.traCuu();
    },
    xuatExcelTK: function () {
        var me = this, d = me.tkLoc;
        if (!d.length) return;
        var cot = ["Mã học phần", "Tên học phần", "Sửa CC", "Sửa KT", "Sửa điểm thi", "Sửa điểm thi gốc (DS thi/phách)", "Sửa khác", "Xóa", "Tổng", "Số SV", "Số tài khoản", "Tài khoản sửa", "Lần sửa cuối"];
        var rows = d.map(function (r) { return [r.MAHOCPHAN, r.TENHOCPHAN, r.SUA_CC, r.SUA_KT, r.SUA_THI, r.SUA_THIGOC, r.SUA_KHAC, r.XOA, r.TONGSUA, r.SOSV, r.SOTAIKHOAN, r.TAIKHOAN_SUA, r.LANSUACUOI]; });
        var hk = $("#dropLSND_TK_HocKy option:selected").text() || "";
        me.taiExcel("ThongKeSuaDiem_" + hk.replace(/[^0-9A-Za-z_,]/g, ""), cot, rows, [0]);
    },

    /* ---------- tiện ích ---------- */
    taiExcel: function (ten, cot, rows, cotChu) {
        var me = this;
        var h = '<table border="1"><tr>' + cot.map(function (c) { return '<th style="background:#dbeafe;">' + me.e(c) + '</th>'; }).join("") + '</tr>';
        rows.forEach(function (v) {
            h += '<tr>' + v.map(function (x, j) { return '<td' + (cotChu.indexOf(j) >= 0 ? ' style="mso-number-format:\'\\@\';"' : '') + '>' + me.e(x) + '</td>'; }).join("") + '</tr>';
        });
        h += '</table>';
        var blob = new Blob(["\ufeff<html><head><meta charset='utf-8'></head><body>" + h + "</body></html>"], { type: "application/vnd.ms-excel;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = ten + "_" + me.isoNgay(new Date()).replace(/-/g, "") + ".xls";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    },
    e: function (s) { return (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); },
    so: function (v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; },
    soDep: function (v) { return this.so(v).toLocaleString("vi-VN"); },
    boDau: function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); },
    isoNgay: function (d) { var p = function (x) { return (x < 10 ? "0" : "") + x; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
};
