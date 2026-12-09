/*----------------------------------------------
--Màn: Sổ tay giáo viên (Sổ tay nhà giáo - Mẫu 10, QĐ 961/QĐ-CĐCKNN) — Cổng cán bộ
--Date of created: 09/12/2026
--Note: Bộ lọc giống Sổ lên lớp (Hệ → Khóa → Ngành → Lớp, Năm học → Học kỳ → Đợt, Học phần), lấy toàn bộ, không theo quyền;
--      Lớp học phần lấy theo lớp + đợt + học phần (AICREATE_TH_THONGTIN.LayDSLopHocPhan); nhà giáo = GV được phân công lớp HP.
--      (09/12/2026 bản đầu chỉ lấy lớp HP của GV đăng nhập — tạm bỏ theo yêu cầu.)
--      Dữ liệu: SinhVienAPI SV_AICreate_SoTayGV_MH (package chỉ đọc AICREATE_STGV_THONGTIN).
--      Kế thừa tiện ích của SoLienLac (modules/solienlac/script/solienlac.js): bộ lọc năm học → học kỳ → đợt,
--      in / xuất Excel / xuất PDF trang sổ, esc, so, chip...
--      Phần không có dữ liệu để các dòng trống như mẫu Excel (45 HSSV, 20 ngày, 57 dòng nội dung, 3 TX + 9 định kỳ).
----------------------------------------------*/
function SoTayGV() { };
SoTayGV.prototype = $.extend(Object.create(SoLienLac.prototype), {
    dtThoiGian: [],
    dtLopHP: [],
    dtHocPhanLop: [],
    dtTT: null,
    dtNhaGiao: [],
    iLanTai: 0,
    SODONG_SV: 45,
    SONGAY: 20,
    SODONG_ND: 57,

    ACT2: {
        THONGTIN: ["SV_AICreate_SoTayGV_MH/DSA4FRUNLjEJLiIRKSAv", "AICREATE_STGV_THONGTIN.LayTTLopHocPhan"],
        THEODOI: ["SV_AICreate_SoTayGV_MH/DSA4FRUVKSQuBS4oCS4iFSAx", "AICREATE_STGV_THONGTIN.LayTTTheoDoiHocTap"],
        NOIDUNG: ["SV_AICreate_SoTayGV_MH/DSA4BRIPLigFNC8mBiggLyYFIDgP", "AICREATE_STGV_THONGTIN.LayDSNoiDungGiangDay"],
        BANGDIEM: ["SV_AICreate_SoTayGV_MH/DSA4FRUDIC8mBSgkLAPP", "AICREATE_STGV_THONGTIN.LayTTBangDiem"]
    },

    // Dùng nguyên init của Sổ lên lớp: gắn bộ lọc + nút In/PDF/Excel; các bước tải dữ liệu ghi đè bên dưới
    init: function () {
        SoLienLac.prototype.init.call(this);
    },
    // Thay "xóa dữ liệu" của Sổ lên lớp: vẽ mẫu trống của sổ tay
    xoaDuLieu: function (strMsg) {
        if (/sổ lên lớp/i.test(strMsg || "")) strMsg = "Chọn lớp, đợt và lớp học phần để xem sổ tay nhà giáo.";
        this.veMau(strMsg);
    },
    // genCombo (kế thừa) gọi hienThongTin; màn này hiển thị theo lớp học phần nên không cần
    hienThongTin: function () { },
    tenFile: function ($tab, strDuoi) {
        var strTab = $.trim($("#" + $tab.attr("id") + "-tab").text()) || "SoTay";
        var aL = this.lhpChon();
        var bo = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, ""); };
        return "SoTayNhaGiao_" + bo(strTab) + (aL ? "_" + bo(aL.MALOP) : "") + "." + strDuoi;
    },
    goi2: function (act, thamSo) {
        return SoLienLac.prototype.goi.call(this, act, $.extend({
            strTKB_LopMonHoc_Id: edu.util.getValById("dropSearch_LopHocPhan"),
            strNguoiThucHien_Id: ""
        }, thamSo));
    },
    lhpChon: function () {
        var strId = edu.util.getValById("dropSearch_LopHocPhan");
        return (this.dtLopHP || []).find(function (e) { return e.ID === strId; }) || null;
    },

    /*------------------------------------------
    --Lớp + đợt đổi (gọi từ bộ lọc kế thừa): học phần của lớp trong đợt, rồi danh sách lớp học phần
    -------------------------------------------*/
    taiTheoLop: function () {
        var me = this;
        var iLan = ++me.iLanTai;
        me.dtHocPhanLop = []; me.dtLopHP = [];
        me.genCombo([], "dropSearch_LopHocPhan", "MALOP", "Chọn lớp học phần");
        if (!me.coLopHocKy()) {
            me.getList_HocPhan();
            me.veMau("Chọn lớp và đợt để xem các lớp học phần.");
            return;
        }
        me.veMau("Đang tải danh sách lớp học phần...");
        me.goi(me.ACT.HOCPHAN, {}).then(function (d) {
            if (iLan !== me.iLanTai) return;
            me.dtHocPhanLop = d || [];
            me.getList_HocPhan();
            me.taiTheoHocPhan();
        }).catch(function () {
            if (iLan !== me.iLanTai) return;
            me.getList_HocPhan();
            me.taiTheoHocPhan();
        });
    },
    // Học phần đổi: lớp học phần của lớp trong đợt (lọc theo học phần nếu chọn)
    taiTheoHocPhan: function () {
        var me = this;
        if (!me.coLopHocKy()) return;
        var iLan = ++me.iLanTai;
        me.goi(me.ACT.LOPHP, { strDaoTao_HocPhan_Id: edu.util.getValById("dropSearch_HocPhan") }).then(function (d) {
            if (iLan !== me.iLanTai) return;
            me.dtLopHP = d || [];
            me.genCombo(me.dtLopHP, "dropSearch_LopHocPhan", "MALOP", me.dtLopHP.length ? "Chọn lớp học phần (" + me.dtLopHP.length + ")" : "Không có lớp học phần", function (nRow, e) {
                return e.MALOP + " - " + (e.TENHOCPHAN || "") + " (" + (e.SOSINHVIEN || 0) + " SV)";
            });
            if (!edu.util.getValById("dropSearch_LopHocPhan") && me.dtLopHP.length === 1) $("#dropSearch_LopHocPhan").val(me.dtLopHP[0].ID).trigger("change.select2");
            me.taiLop();
        }).catch(function (e) {
            if (iLan !== me.iLanTai) return;
            me.dtLopHP = [];
            me.genCombo([], "dropSearch_LopHocPhan", "MALOP", "Chọn lớp học phần");
            me.veMau("Không lấy được lớp học phần: " + e.message);
        });
    },
    // Lớp học phần đổi (init kế thừa gọi taiTheoDoi)
    taiTheoDoi: function () {
        this.taiLop();
    },

    // Chọn lớp học phần: tải 4 phần song song; phần nào lỗi thì để mẫu trống kèm thông báo
    taiLop: function () {
        var me = this;
        var iLan = ++me.iLanTai;
        if (!edu.util.getValById("dropSearch_LopHocPhan")) {
            me.veMau((me.dtLopHP || []).length ? "Chọn lớp học phần để xem sổ tay." : "Chọn lớp, đợt để xem các lớp học phần.");
            return;
        }
        me.veMau("");
        var loi = function (strTab) { return function (e) { if (iLan === me.iLanTai) me.thongBao(strTab, "Không lấy được dữ liệu: " + e.message); return null; }; };
        me.goi2(me.ACT2.THONGTIN).then(function (d) {
            if (iLan !== me.iLanTai) return;
            me.dtTT = (d && d[0]) || null;
            me.hienTT();
        }).catch(loi("tabBia"));
        me.goi2(me.ACT2.THEODOI).then(function (d) { if (iLan === me.iLanTai) me.veTheoDoi(d); }).catch(loi("tabTheoDoi"));
        me.goi2(me.ACT2.NOIDUNG).then(function (d) { if (iLan === me.iLanTai) me.veNoiDung(d); }).catch(loi("tabNoiDung"));
        me.goi2(me.ACT2.BANGDIEM).then(function (d) { if (iLan === me.iLanTai) me.veBangDiem(d); }).catch(loi("tabBangDiem"));
    },

    /*------------------------------------------
    --Mẫu trống (chưa chọn / không có dữ liệu)
    -------------------------------------------*/
    veMau: function (strMsg) {
        var me = this;
        me.dtTT = null;
        me.hienTT();
        me.veTheoDoi(null);
        me.veNoiDung(null);
        me.veBangDiem(null);
        me.veCaBiet();
        me.veTuDanhGia();
        $(".aps-solenlop .sll-trongmsg").remove();
        if (strMsg) ["tabBia", "tabThongTin", "tabTheoDoi", "tabNoiDung", "tabBangDiem"].forEach(function (t) { me.thongBao(t, strMsg); });
    },
    thongBao: function (strTab, strMsg) {
        var $s = $("#" + strTab + " .sll-san").first();
        $("#" + strTab + " .sll-trongmsg").remove();
        $s.before('<div class="sll-trongmsg sll-an-khi-in"><i class="fa-light fa-circle-info"></i>' + this.esc(strMsg) + '</div>');
    },
    o: function (n, s) { return new Array(n + 1).join(s); },

    hienTT: function () {
        var me = this, b = me.dtTT || {}, aL = me.lhpChon() || {};
        var strGV = b.GIAOVIEN || "", strHP = b.TENHOCPHAN || aL.TENHOCPHAN || "", strLop = b.LOP || me.textCombo("dropSearch_Lop");
        $("#lblBia_GiaoVien").html(me.esc(strGV));
        $("#lblBia_HocPhan, #lblTT_HocPhan").html(me.esc(strHP));
        $("#lblBia_TrinhDo, #lblTT_TrinhDo").html(me.esc(b.TRINHDO));
        $("#lblBia_Lop, #lblTT_Lop").html(me.esc(strLop));
        $("#lblBia_Khoa, #lblTT_Khoa").html(me.esc(b.KHOA));
        $("#lblBia_NamHoc").html(me.esc(b.NAMHOC_HIENTHI));
        $("#lblBia_HocKy").html(me.esc(b.HOCKY));
        $("#lblTT_SiSo").html(b.SISO !== undefined && b.SISO !== null ? me.esc(b.SISO) : "");
        $("#lblTT_GVCN").html(me.esc(b.GVCN));
        $(".aps-solenlop .stgv-tengv").html(me.esc(strGV));
        ["tabTheoDoi", "tabNoiDung", "tabBangDiem", "tabCaBiet", "tabTuDanhGia"].forEach(function (t) {
            me.datMeta(t, { "Họ tên nhà giáo": strGV, "Môn học/Mô đun": strHP, "Lớp": strLop });
        });
        me.datChip("tabBia", me.dtTT ? me.chip((b.MALOP || "") + " · " + me.so(b.SOGIO) + " giờ") + me.chip(me.so(b.SISO) + " HSSV") : "");
    },

    /*------------------------------------------
    --Theo dõi ngày học tập: mỗi trang 20 cột ngày như mẫu
    -------------------------------------------*/
    veTheoDoi: function (d) {
        var me = this;
        d = d || {};
        var dtSV = d.rsSinhVien || [], dtCT = d.rsChiTiet || [], dtNgay = d.rsNgay || [];
        var arrNgay = dtNgay.map(function (e) { return e.NGAY; });
        dtCT.forEach(function (e) { if (arrNgay.indexOf(e.NGAY) < 0) arrNgay.push(e.NGAY); });
        arrNgay.sort(function (a, b) { return a.split("/").reverse().join("") < b.split("/").reverse().join("") ? -1 : 1; });
        var map = {};
        dtCT.forEach(function (e) { var k = e.QLSV_NGUOIHOC_ID + "|" + e.NGAY; (map[k] = map[k] || []).push(e); });
        var nTrang = Math.max(1, Math.ceil(arrNgay.length / me.SONGAY)), nDong = Math.max(me.SODONG_SV, dtSV.length);
        var meta = $("#tabNoiDung .sll-meta").first().prop("outerHTML") || "";
        var html = "", tP = 0, tK = 0;
        for (var t = 0; t < nTrang; t++) {
            var aN = arrNgay.slice(t * me.SONGAY, (t + 1) * me.SONGAY);
            while (aN.length < me.SONGAY) aN.push("");
            var cK = aN.map(function () { return 0; }), cP = aN.map(function () { return 0; });
            var thead = '<tr><th rowspan="2" class="w-tt">TT</th><th rowspan="2" class="w-ten">Họ và tên HSSV</th><th colspan="' + me.SONGAY + '">Ngày có HSSV nghỉ</th><th colspan="3">Số giờ nghỉ</th></tr><tr>' +
                aN.map(function (n) { return '<th class="sll-doc"><span>' + me.esc(n) + '</span></th>'; }).join("") +
                '<th class="w-so3">P</th><th class="w-so3">K</th><th class="w-so3">Tổng</th></tr>';
            var tbody = "";
            for (var i = 0; i < nDong; i++) {
                var sv = dtSV[i];
                if (!sv) { tbody += '<tr class="sll-dong-trong"><td class="c">' + (i + 1) + '</td><td></td>' + me.o(me.SONGAY + 3, '<td></td>') + '</tr>'; continue; }
                var p = 0, k = 0, s = '<tr><td class="c">' + (i + 1) + '</td><td>' + me.esc(sv.HOTEN) + '</td>';
                aN.forEach(function (n, j) {
                    var a = n ? map[sv.QLSV_NGUOIHOC_ID + "|" + n] : null;
                    if (!a) { s += '<td></td>'; return; }
                    a.forEach(function (x) { var g = Number(x.SOGIO) || 0; if (x.KYHIEU === "K") { k += g; cK[j] += g; } else { p += g; cP[j] += g; } });
                    var bK = a.some(function (x) { return x.KYHIEU === "K"; });
                    s += '<td class="c sll-nghi sll-nghi--' + (bK ? 'k' : 'p') + '" title="' + me.esc(a.map(function (x) { return x.GHICHU || ""; }).join(" ")) + '">' +
                        a.map(function (x) { return x.KYHIEU + me.so(x.SOGIO); }).join(" ") + '</td>';
                });
                tP += p; tK += k;
                tbody += s + '<td class="c">' + (p ? me.so(p) : '') + '</td><td class="c">' + (k ? me.so(k) : '') + '</td><td class="c b">' + (p + k ? me.so(p + k) : '') + '</td></tr>';
            }
            var sK = cK.reduce(function (a, b) { return a + b; }, 0), sP = cP.reduce(function (a, b) { return a + b; }, 0);
            var dongCong = function (strNhan, arr, iCot, nTong) {
                return '<tr><td colspan="2" class="r">' + strNhan + '</td>' + arr.map(function (v) { return '<td class="c">' + (v ? me.so(v) : '') + '</td>'; }).join("") +
                    '<td class="c">' + (iCot === 0 && nTong ? me.so(nTong) : '') + '</td><td class="c">' + (iCot === 1 && nTong ? me.so(nTong) : '') + '</td><td class="c b">' + (nTong ? me.so(nTong) : '') + '</td></tr>';
            };
            var tfoot = dongCong("Cộng: Không phép (K)", cK, 1, sK) + dongCong("Có phép (P)", cP, 0, sP) +
                dongCong("Tổng", aN.map(function (x, j) { return cK[j] + cP[j]; }), 2, sK + sP);
            html += '<div class="sll-trang sll-trang--ngang' + (t ? ' sll-trang-them' : '') + '"><div class="sll-giay sll-giay--bang"><h2 class="sll-tieude">THEO DÕI NGÀY HỌC TẬP</h2>' + meta +
                '<div class="sll-bangwrap"><table class="sll-bang sll-bang--day"><thead>' + thead + '</thead><tbody>' + tbody + '</tbody><tfoot>' + tfoot + '</tfoot></table></div>' +
                '<div class="stgv-quyuoc">Quy ước: K4 là nghỉ không phép 4 giờ; P3 là nghỉ có phép 3 giờ.</div>' +
                '<div class="sll-ky"><div><b>Nhà giáo thực hiện</b><span class="sll-ky__cho"></span><b class="stgv-tengv">' + me.esc(me.dtTT ? me.dtTT.GIAOVIEN : "") + '</b></div></div></div></div>';
        }
        $("#sanTheoDoi").html(html);
        $("#tabTheoDoi .sll-trongmsg").remove();
        me.datChip("tabTheoDoi", d.rsSinhVien ? me.chip(dtSV.length + " HSSV") + me.chip(dtNgay.length + " buổi học") +
            me.chip("P · nghỉ có phép: " + me.so(tP) + " giờ", "p") + me.chip("K · nghỉ không phép: " + me.so(tK) + " giờ", "k") : "");
        if (d.rsSinhVien && !dtSV.length) me.thongBao("tabTheoDoi", "Lớp học phần chưa có HSSV.");
    },

    /*------------------------------------------
    --Nội dung giảng dạy: buổi theo TKB + nội dung đã khai; đủ 57 dòng như mẫu
    -------------------------------------------*/
    veNoiDung: function (data) {
        var me = this, bCo = !!data;
        data = data || [];
        var nTong = me.tong(data, "SOGIO"), nCoND = 0, html = "";
        var nDong = Math.max(me.SODONG_ND, data.length);
        for (var i = 0; i < nDong; i++) {
            var e = data[i];
            if (!e) { html += '<tr class="sll-dong-trong"><td></td><td></td><td></td><td></td></tr>'; continue; }
            if (e.NOIDUNG) nCoND++;
            html += '<tr><td class="c">' + me.esc(e.NGAYLENLOP) + '</td><td class="c">' + me.so(e.SOGIO) + '</td><td>' + me.esc(e.NOIDUNG) + '</td><td>' + me.esc(e.GHICHU) + '</td></tr>';
        }
        $("#tblNoiDung tbody").html(html);
        $("#tblNoiDung tfoot").html('<tr><td class="r">Cộng</td><td class="c b">' + (nTong ? me.so(nTong) : '') + '</td><td></td><td></td></tr>');
        $("#tabNoiDung .sll-trongmsg").remove();
        me.datChip("tabNoiDung", bCo ? me.chip(data.length + " buổi") + me.chip(me.so(nTong) + " giờ") + me.chip(nCoND + " buổi đã khai nội dung") : "");
        if (bCo && !data.length) me.thongBao("tabNoiDung", "Lớp học phần chưa xếp buổi học.");
    },

    /*------------------------------------------
    --Bảng ghi điểm: TX (mẫu 3 cột), định kỳ (mẫu 9 cột), TB, thi lần 1-2, điểm MH/MĐ số/chữ lần 1-2
    -------------------------------------------*/
    veBangDiem: function (d) {
        var me = this, bCo = !!d;
        d = d || {};
        var dtTP = d.rsThanhPhan || [], dtSV = d.rsSinhVien || [], dtDiem = d.rsDiem || [];
        var arrTX = dtTP.filter(function (e) { return e.NHOM === "TX"; });
        var arrDK = dtTP.filter(function (e) { return e.NHOM === "DK"; });
        var aTB = dtTP.filter(function (e) { return e.NHOM === "TB"; })[0];
        var aThi = dtTP.filter(function (e) { return e.NHOM === "THI"; })[0];
        var nTX = Math.max(arrTX.length, 3), nDK = Math.max(arrDK.length, 9);
        var thDoc = function (s, rs) { return '<th' + (rs ? ' rowspan="' + rs + '"' : '') + ' class="sll-doc"><span>' + me.esc(s) + '</span></th>'; };
        var dk = arrDK.map(function (e) { return e; }); while (dk.length < nDK) dk.push(null);
        var tx = arrTX.map(function (e) { return e; }); while (tx.length < nTX) tx.push(null);
        var thead = '<tr><th rowspan="3" class="w-tt">TT</th><th rowspan="3" class="w-ten">Họ và tên HSSV</th>' +
            '<th rowspan="2" colspan="' + nTX + '" class="w-tx">Điểm kiểm tra thường xuyên</th><th colspan="' + nDK + '">Ngày kiểm tra</th>' +
            thDoc("Điểm TB kiểm tra", 3) + '<th colspan="2">Điểm thi kết thúc</th><th colspan="4">Điểm MH/MĐ</th>' + thDoc("Ghi chú", 3) + '</tr><tr>' +
            dk.map(function (e) { return thDoc(e ? (e.NGAYKIEMTRA || e.KYHIEU) : ""); }).join("") +
            '<th colspan="2" class="sll-nho">' + me.esc(aThi ? aThi.NGAYKIEMTRA : "") + '</th>' +
            thDoc("Điểm số lần 1", 2) + thDoc("Điểm chữ lần 1", 2) + thDoc("Điểm số lần 2", 2) + thDoc("Điểm chữ lần 2", 2) + '</tr><tr>' +
            tx.map(function (e) { return '<th class="w-so3"' + (e ? ' title="' + me.esc(e.NGAYKIEMTRA) + '">' + me.esc(e.KYHIEU) : '>') + '</th>'; }).join("") +
            '<th colspan="' + nDK + '">Điểm kiểm tra định kỳ</th><th class="w-so3">Lần 1</th><th class="w-so3">Lần 2</th></tr>';
        var map = {};
        dtDiem.forEach(function (e) { map[e.QLSV_NGUOIHOC_ID + "|" + e.DIEM_THANHPHANDIEM_ID + "|" + (e.LANTHI || 1)] = e.DIEM; });
        var td = function (v, cls) { return '<td class="c' + (cls ? ' ' + cls : '') + '">' + me.so(v) + '</td>'; };
        var cls = function (x) { return x ? ' sll-chu sll-chu--' + String(x).charAt(0).toLowerCase() : ''; };
        var oChu = {}, html = "", nDong = Math.max(me.SODONG_SV, dtSV.length), nCot = nTX + nDK + 8;
        for (var i = 0; i < nDong; i++) {
            var sv = dtSV[i];
            if (!sv) { html += '<tr class="sll-dong-trong"><td class="c">' + (i + 1) + '</td><td></td>' + me.o(nCot, '<td></td>') + '</tr>'; continue; }
            var g = function (tp, lan) { return tp ? map[sv.QLSV_NGUOIHOC_ID + "|" + tp.DIEM_THANHPHANDIEM_ID + "|" + (lan || 1)] : ""; };
            var s = '<tr><td class="c">' + (i + 1) + '</td><td>' + me.esc(sv.HOTEN) + '</td>';
            var sTX = 0, nTXc = 0, sDK = 0, nDKc = 0;
            tx.forEach(function (tp) { var v = g(tp); if (v !== undefined && v !== null && v !== "") { sTX += Number(v) || 0; nTXc++; } s += td(v); });
            dk.forEach(function (tp) { var v = g(tp); if (v !== undefined && v !== null && v !== "") { sDK += Number(v) || 0; nDKc++; } s += td(v); });
            // TB kiểm tra: có cột TB thì lấy, không thì tính theo mẫu = (ΣTX + 2ΣĐK) / (nTX + 2nĐK)
            var tb = g(aTB);
            if ((tb === undefined || tb === null || tb === "") && (nTXc + nDKc)) tb = Math.round((sTX + 2 * sDK) / (nTXc + 2 * nDKc) * 10) / 10;
            s += td(tb) + td(g(aThi, 1)) + td(g(aThi, 2));
            var chu = sv.DIEMCHU_L2 || sv.DIEMCHU_L1;
            if (chu) { var c = String(chu).charAt(0).toUpperCase(); oChu[c] = (oChu[c] || 0) + 1; }
            s += td(sv.DIEM_L1, 'b') + '<td class="c b' + cls(sv.DIEMCHU_L1) + '">' + me.esc(sv.DIEMCHU_L1) + '</td>' +
                td(sv.DIEM_L2, 'b') + '<td class="c b' + cls(sv.DIEMCHU_L2) + '">' + me.esc(sv.DIEMCHU_L2) + '</td><td class="c">' + me.esc(sv.GHICHU) + '</td></tr>';
            html += s;
        }
        $("#tblBangDiem thead").html(thead);
        $("#tblBangDiem tbody").html(html);
        $("#tabBangDiem .sll-trongmsg").remove();
        var strChip = "";
        if (bCo) {
            strChip = me.chip(dtSV.length + " HSSV");
            ["A", "B", "C", "D", "F"].forEach(function (c) { if (oChu[c]) strChip += me.chip(c + ": " + oChu[c], c.toLowerCase()); });
            if (!dtDiem.length) strChip += me.chip("Chưa có điểm thành phần");
        }
        me.datChip("tabBangDiem", strChip);
    },

    // HSSV cá biệt / Tự đánh giá: mẫu để nhà giáo điền (chưa có nguồn dữ liệu)
    veCaBiet: function () {
        var html = "";
        for (var i = 0; i < 30; i++) html += '<tr class="sll-dong-trong"><td class="c">' + (i + 1) + '</td><td></td><td></td></tr>';
        $("#tblCaBiet tbody").html(html);
    },
    veTuDanhGia: function () {
        $("#dsTuDanhGia").html(this.o(22, '<div class="stgv-dong"></div>'));
    }
});
