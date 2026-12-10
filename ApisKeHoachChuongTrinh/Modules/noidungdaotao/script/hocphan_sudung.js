/*----------------------------------------------
--Author: Claude (AICreate)
--Date of created: 09/12/2026
--Discription: Màn Học phần (KHCT) — "Tình hình sử dụng học phần" (chỉ xem):
--   1) Cột "Sử dụng trong CTĐT" của bảng danh sách: nhãn tóm tắt "x CTĐT · y ngành · z chuyên ngành" + dòng "đã mở lớp n học kỳ · gần nhất ...".
--   2) Nhóm "Tình hình sử dụng học phần" trong form Chỉnh sửa: 4 ô số liệu, xem theo ngành / chuyên ngành hoặc theo học kỳ,
--      lọc khóa / hệ / năm học, tìm không dấu, Xuất Excel.
--   3) Popup danh sách lớp học phần (theo học kỳ hoặc theo CTĐT).
--   4) (10/12/2026) Cột Khóa, Hệ tách riêng; cột phân bổ số tiết động theo loại phân bổ (LT, TH, BT...);
--      chọn CTĐT + nút "Kế thừa phân bổ tiết" = chép phân bổ của học phần sang các CTĐT đã chọn (có log).
--API: SinhVienAPI SV_AICreate_KeHoachChuongTrinh_MH — package AICREATE_KEHOACH_CHUONGTRINH
--   (chỉ đọc, trừ KeThuaPhanBoTiet ghi DAOTAO_HOCPHAN_CT_PHANBO + DAOTAO_HOCPHAN_PHANBO_LOG).
----------------------------------------------*/
function HocPhanSuDung() { };
HocPhanSuDung.prototype = {
    ACT: {
        SOLIEU: ["SV_AICreate_KeHoachChuongTrinh_MH/DSA4Ei4NKCQ0FSkkLgUSCS4iESkgLwPP", "AICREATE_KEHOACH_CHUONGTRINH.LaySoLieuTheoDSHocPhan"],
        NGANH: ["SV_AICreate_KeHoachChuongTrinh_MH/DSA4BRIVKSQuDyYgLykP", "AICREATE_KEHOACH_CHUONGTRINH.LayDSTheoNganh"],
        HOCKY: ["SV_AICreate_KeHoachChuongTrinh_MH/DSA4BRIVKSQuCS4iCjgP", "AICREATE_KEHOACH_CHUONGTRINH.LayDSTheoHocKy"],
        LOP: ["SV_AICreate_KeHoachChuongTrinh_MH/DSA4BRINLjEJLiIRKSAv", "AICREATE_KEHOACH_CHUONGTRINH.LayDSLopHocPhan"],
        PHANBO: ["SV_AICreate_KeHoachChuongTrinh_MH/DSA4ESkgLwMuFSkkLgIVBRUP", "AICREATE_KEHOACH_CHUONGTRINH.LayPhanBoTheoCTDT"],
        KETHUA: ["SV_AICreate_KeHoachChuongTrinh_MH/CiQVKTQgESkgLwMuFSgkNQPP", "AICREATE_KEHOACH_CHUONGTRINH.KeThuaPhanBoTiet"]
    },
    strHocPhan_Id: "",
    strHocPhan_Ten: "",
    dtNganh: [],
    dtHocKy: [],
    pbHocPhan: {},      // loại phân bổ id -> số tiết (của học phần)
    pbCTDT: {},         // ctdt id -> { loại id -> số tiết }
    dsLoaiPB: [],       // [{id, ma, ten, tt}] cột động
    chon: {},           // ctdt id đã tích chọn
    strCheDo: "NGANH",
    iSoKyHien: 10,
    iLan: 0,

    init: function () {
        var me = this;
        me.ganCss();
        var $z = $("#zone_HocPhan_SuDung");
        $z.on("click", ".hpsd-tab", function () {
            me.strCheDo = $(this).attr("data-chedo");
            $z.find(".hpsd-tab").removeClass("on");
            $(this).addClass("on");
            me.veBoLoc();
            me.ve();
        });
        $z.on("change", "#dropHPSD_NamHoc", function () { me.ve(); });
        $z.on("change", "#dropHPSD_Khoa", function () {
            if (me.strCheDo === "HOCKY") me.taiHocKy(); else me.ve();
        });
        $z.on("change", "#dropHPSD_He", function () {
            me.veBoLoc();   // khóa lọc theo hệ
            if (me.strCheDo === "HOCKY") me.taiHocKy(); else me.ve();
        });
        $z.on("change", ".hpsd-ck", function () {
            var id = $(this).attr("data-ctdt");
            if (this.checked) me.chon[id] = 1; else delete me.chon[id];
            me.capNhatChon();
        });
        $z.on("change", "#hpsdCkAll", function () {
            var on = this.checked;
            $z.find(".hpsd-ck").each(function () {
                this.checked = on;
                var id = $(this).attr("data-ctdt");
                if (on) me.chon[id] = 1; else delete me.chon[id];
            });
            me.capNhatChon();
        });
        $z.on("click", "#btnHPSD_KeThua", function () { me.hoiKeThua(); });
        $z.on("input", "#txtHPSD_TuKhoa", function () { me.ve(); });
        $z.on("click", "#btnHPSD_Excel", function () { me.xuatExcel(); });
        $z.on("click", ".hpsd-xemthem", function () { me.iSoKyHien = 100000; me.ve(); });
        $z.on("click", ".hpsd-lop", function () {
            me.moLop($(this).attr("data-hocky") || "", $(this).attr("data-ctdt") || "", $(this).attr("data-tieude") || "");
        });
        // Bảng danh sách: bấm nhãn tóm tắt = mở form sửa và cuộn tới nhóm tình hình sử dụng
        $("#tblHocPhan").on("click", ".hpsd-chip", function () {
            var id = $(this).attr("data-id");
            $("#tblHocPhan .btnEdit[id='" + id + "']").trigger("click");
            setTimeout(function () {
                var el = document.getElementById("zone_HocPhan_SuDung");
                if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 400);
        });
    },

    /* ---------- gọi API ---------- */
    goi: function (act, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({
                action: act[0], func: act[1], iM: edu.system.iM,
                strNguoiThucHien_Id: edu.system.userId
            }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) {
                    reject(new Error(er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API"));
                },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },

    /* ---------- tiện ích ---------- */
    e: function (s) {
        return (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    so: function (v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; },
    boDau: function (s) {
        return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    },
    nhanKy: function (nam, ky, dot) {
        var n = this.so(nam);
        if (!n) return "";
        // Định dạng trường dùng: 2025_2026_1 (HK1 năm học 2025-2026), có đợt: 2025_2026_1,2
        var s = (n > 1900 ? (n + "_" + (n + 1)) : String(n)) + "_" + this.e(ky);
        if (this.so(dot) > 1) s += "," + this.e(dot);
        return s;
    },
    soDep: function (v) { return this.so(v).toLocaleString("vi-VN"); },
    ma: function (v) { return (!v || /^[0-9a-f]{32}$/i.test(String(v).trim())) ? "" : String(v).trim(); },

    /* ---------- 1) nhãn tóm tắt trong bảng danh sách ---------- */
    oTomTat: function (aData) {
        var tt = this.e(aData.HOCPHANSUDUNGTRONGCTDT);
        return '<div class="hpsd-cell" data-id="' + this.e(aData.ID) + '"' + (tt ? ' title="' + tt + '"' : '') + '>' +
            '<span class="hpsd-chip hpsd-chip-cho" data-id="' + this.e(aData.ID) + '"><i class="fa fa-spinner fa-spin"></i> Đang tải…</span></div>';
    },
    napTomTat: function (data) {
        var me = this;
        var ids = (data || []).map(function (r) { return r.ID; }).filter(function (x) { return !!x; });
        if (!ids.length) return;
        me.goi(me.ACT.SOLIEU, { strDaoTao_HocPhan_Ids: ids.join(",") }).then(function (kq) {
            var map = {};
            (kq || []).forEach(function (r) { map[r.DAOTAO_HOCPHAN_ID] = r; });
            ids.forEach(function (id) {
                var r = map[id] || {};
                var $c = $("#tblHocPhan .hpsd-cell[data-id='" + id + "']");
                if (!$c.length) return;
                var ct = me.so(r.SOCTDT);
                var html = '<span class="hpsd-chip' + (ct ? '' : ' hpsd-chip-rong') + '" data-id="' + me.e(id) + '" title="Xem tình hình sử dụng học phần">' +
                    '<i class="fa fa-diagram-project"></i> ' + ct + ' CTĐT · ' + me.so(r.SONGANH) + ' ngành · ' + me.so(r.SOCHUYENNGANH) + ' chuyên ngành</span>';
                var hk = me.so(r.SOHOCKY);
                html += '<div class="hpsd-sub"><i class="fa fa-calendar"></i> ' +
                    (hk ? ('Đã mở lớp ' + hk + ' học kỳ · gần nhất ' + me.nhanKy(r.NAMHOC_GANNHAT, r.HOCKY_GANNHAT, r.DOTHOC_GANNHAT)) : 'Chưa mở lớp học phần') + '</div>';
                $c.html(html);
            });
        }).catch(function (err) {
            $("#tblHocPhan .hpsd-chip-cho").removeClass("hpsd-chip-cho").addClass("hpsd-chip-rong").attr("title", err.message).html('<i class="fa fa-triangle-exclamation"></i> Không tải được');
        });
    },

    /* ---------- 2) nhóm trong form sửa ---------- */
    an: function () {
        this.strHocPhan_Id = "";
        $("#zone_HocPhan_SuDung").hide();
    },
    mo: function (strId, strTen) {
        var me = this;
        var iLan = ++me.iLan;
        me.strHocPhan_Id = strId;
        me.strHocPhan_Ten = strTen || "";
        me.dtNganh = []; me.dtHocKy = []; me.iSoKyHien = 10;
        me.pbHocPhan = {}; me.pbCTDT = {}; me.dsLoaiPB = []; me.chon = {};
        me.strCheDo = "NGANH";
        var $z = $("#zone_HocPhan_SuDung").show();
        $z.find(".hpsd-tab").removeClass("on");
        $z.find(".hpsd-tab[data-chedo='NGANH']").addClass("on");
        $("#txtHPSD_TuKhoa").val("");
        $("#hpsdStats").html(me.oStat("…", "Chương trình đào tạo", "") + me.oStat("…", "Ngành / chuyên ngành", "hpsd-g") +
            me.oStat("…", "Học kỳ đã mở lớp", "hpsd-y") + me.oStat("…", "Học kỳ gần nhất", "hpsd-n"));
        me.thongBao("Đang tải dữ liệu…");
        Promise.all([
            me.goi(me.ACT.SOLIEU, { strDaoTao_HocPhan_Ids: strId }),
            me.goi(me.ACT.NGANH, { strDaoTao_HocPhan_Id: strId, strDaoTao_HeDaoTao_Id: "", strDaoTao_KhoaDaoTao_Id: "", strTuKhoa: "" }),
            me.goi(me.ACT.HOCKY, { strDaoTao_HocPhan_Id: strId, strDaoTao_HeDaoTao_Id: "", strDaoTao_KhoaDaoTao_Id: "" }),
            me.goi(me.ACT.PHANBO, { strDaoTao_HocPhan_Id: strId }).catch(function () { return null; })
        ]).then(function (kq) {
            if (iLan !== me.iLan) return;
            var s = (kq[0] && kq[0][0]) || {};
            me.dtNganh = kq[1] || [];
            me.dtHocKy = kq[2] || [];
            me.napPhanBo(kq[3]);
            $("#hpsdStats").html(
                me.oStat(me.soDep(s.SOCTDT), "Chương trình đào tạo", "") +
                me.oStat(me.so(s.SONGANH) + " / " + me.so(s.SOCHUYENNGANH), "Ngành / chuyên ngành", "hpsd-g") +
                me.oStat(me.so(s.SOHOCKY) + ' <small>' + me.soDep(s.SOLOP) + ' lớp · ' + me.soDep(s.SOSV) + ' SV</small>', "Học kỳ đã mở lớp", "hpsd-y") +
                me.oStat(me.nhanKy(s.NAMHOC_GANNHAT, s.HOCKY_GANNHAT, s.DOTHOC_GANNHAT) || "—", "Học kỳ gần nhất", "hpsd-n hpsd-nho"));
            me.veBoLoc();
            me.ve();
        }).catch(function (err) {
            if (iLan !== me.iLan) return;
            me.thongBao("Không lấy được dữ liệu: " + err.message);
        });
    },
    taiHocKy: function () {
        var me = this;
        var iLan = me.iLan;
        me.thongBao("Đang tải dữ liệu…");
        me.goi(me.ACT.HOCKY, { strDaoTao_HocPhan_Id: me.strHocPhan_Id, strDaoTao_HeDaoTao_Id: $("#dropHPSD_He").val() || "", strDaoTao_KhoaDaoTao_Id: $("#dropHPSD_Khoa").val() || "" })
            .then(function (kq) { if (iLan !== me.iLan) return; me.dtHocKy = kq || []; me.ve(); })
            .catch(function (err) { me.thongBao("Không lấy được dữ liệu: " + err.message); });
    },
    /* ---------- phân bổ số tiết ---------- */
    napPhanBo: function (ds) {
        var me = this;
        me.pbHocPhan = {}; me.pbCTDT = {}; me.dsLoaiPB = [];
        me.bPhanBoLoi = (ds === null);
        var loai = {}, coSo = {};
        (ds || []).forEach(function (r) {
            var id = r.LOAIPHANBO_ID;
            if (!id) return;
            if (!loai[id]) loai[id] = { id: id, ma: r.LOAIPHANBO_MA || "", ten: r.LOAIPHANBO_TEN || r.LOAIPHANBO_MA || "?", tt: parseFloat(r.LOAIPHANBO_THUTU), hp: false };
            var v = (r.SOTIET === null || r.SOTIET === undefined || r.SOTIET === "") ? null : parseFloat(r.SOTIET);
            if (r.NGUON === "HOCPHAN") { me.pbHocPhan[id] = v; loai[id].hp = true; }
            else {
                var ct = r.DAOTAO_TOCHUCCHUONGTRINH_ID;
                (me.pbCTDT[ct] = me.pbCTDT[ct] || {})[id] = v;
            }
            if (v) coSo[id] = 1;
        });
        var arr = Object.keys(loai).map(function (k) { return loai[k]; });
        // Cột động: hiện toàn bộ loại phân bổ có ở học phần hoặc ở CTĐT
        var hien = arr;
        hien.sort(function (a, b) {
            var ta = isNaN(a.tt) ? 9999 : a.tt, tb = isNaN(b.tt) ? 9999 : b.tt;
            return ta - tb || String(a.ten).localeCompare(b.ten, "vi");
        });
        me.dsLoaiPB = hien;
        me.mapLoaiPB = loai;
    },
    soTiet: function (v) {
        if (v === null || v === undefined || isNaN(v)) return "";
        return (Math.round(v * 100) / 100).toLocaleString("vi-VN");
    },
    oPhanBo: function (ctId) {
        var me = this, pb = me.pbCTDT[ctId] || {};
        return me.dsLoaiPB.map(function (l) {
            var v = pb.hasOwnProperty(l.id) ? pb[l.id] : undefined, hp = me.pbHocPhan[l.id];
            if (v === undefined) return '<td class="td-center hpsd-pb hpsd-pb-thieu" title="CTĐT chưa khai loại phân bổ này">—</td>';
            var lech = me.pbHocPhan.hasOwnProperty(l.id) && (v || 0) !== (hp || 0);
            return '<td class="td-center hpsd-pb' + (lech ? ' hpsd-pb-lech' : '') + '"' +
                (lech ? ' title="Khác phân bổ của học phần (' + me.soTiet(hp || 0) + ')"' : '') + '>' + (me.soTiet(v) || "0") + '</td>';
        }).join("");
    },
    capNhatChon: function () {
        var me = this, n = Object.keys(me.chon).length, tong = me.dsHien ? me.dsHien.length : 0;
        $("#btnHPSD_KeThua").prop("disabled", !tong).attr("title", n ? "Chép phân bổ số tiết của học phần sang " + n + " CTĐT đã tích chọn" :
            "Chép phân bổ số tiết của học phần sang tất cả " + tong + " CTĐT có học phần đang hiện (tích chọn để giới hạn)")
            .find(".hpsd-dem").text(n ? " (" + n + ")" : (tong ? " (tất cả " + tong + ")" : ""));
        var $ck = $("#zone_HocPhan_SuDung .hpsd-ck"), soTick = $ck.filter(":checked").length;
        $("#hpsdCkAll").prop("checked", $ck.length > 0 && soTick === $ck.length).prop("indeterminate", soTick > 0 && soTick < $ck.length);
    },
    hoiKeThua: function () {
        var me = this;
        var ids = Object.keys(me.chon);
        var tatCa = !ids.length;
        if (tatCa) ids = (me.dsHien || []).map(function (r) { return r.DAOTAO_TOCHUCCHUONGTRINH_ID; });
        if (!ids.length) return;
        var mapL = me.mapLoaiPB || {};
        var loaiHP = Object.keys(me.pbHocPhan).map(function (id) { return mapL[id] || { id: id, ten: id, tt: 9999 }; })
            .sort(function (a, b) { return (me.pbHocPhan[b.id] ? 1 : 0) - (me.pbHocPhan[a.id] ? 1 : 0) || ((isNaN(a.tt) ? 9999 : a.tt) - (isNaN(b.tt) ? 9999 : b.tt)); });
        if (!Object.keys(me.pbHocPhan).length) {
            edu.system.alert("Học phần chưa có phân bổ số tiết để kế thừa. Hãy khai phân bổ ở phần trên của form rồi bấm Lưu trước.", "w");
            return;
        }
        var map = {};
        me.dtNganh.forEach(function (r) { map[r.DAOTAO_TOCHUCCHUONGTRINH_ID] = r; });
        var dsCT = ids.map(function (id) { return map[id]; }).filter(function (r) { return !!r; });
        var pbTxt = loaiHP.map(function (l) { var v = me.pbHocPhan[l.id]; return '<span class="hpsd-tag ' + (v ? 'ok' : 'no') + '">' + me.e(l.ten) + ': ' + (me.soTiet(v) || "0") + '</span>'; }).join(" ");
        var body = '<p>Chép phân bổ số tiết của học phần <b>' + me.e(me.strHocPhan_Ten) + '</b> sang <b>' + dsCT.length + ' CTĐT</b> ' + (tatCa ? 'có chứa học phần (theo bộ lọc đang hiện)' : 'đã chọn') + ':</p>' +
            '<p>' + pbTxt + '</p>' +
            '<p class="hpsd-sub">Loại phân bổ CTĐT chưa có thì thêm, khác số tiết thì sửa theo học phần; loại CTĐT có mà học phần không có thì giữ nguyên. Mọi thay đổi được ghi log (DAOTAO_HOCPHAN_PHANBO_LOG).</p>' +
            '<div style="max-height:260px;overflow:auto;border:1px solid #e2e8f0;border-radius:6px"><table class="table table-bordered" style="margin:0"><thead><tr><th class="td-center">STT</th><th>Chương trình đào tạo</th><th>Khóa</th><th>Hệ</th></tr></thead><tbody>' +
            dsCT.map(function (r, i) { return '<tr><td class="td-center">' + (i + 1) + '</td><td>' + me.e(r.TENCHUONGTRINH) + (r.CHUYENNGANH_TEN ? ' <span class="hpsd-sub">· CN ' + me.e(r.CHUYENNGANH_TEN) + '</span>' : '') + '</td><td>' + me.e(r.TENKHOA) + '</td><td>' + me.e(r.TENHEDAOTAO) + '</td></tr>'; }).join("") +
            '</tbody></table></div>';
        $("#hpsdModal").remove();
        $("body").append('<div class="hpsd-modal-nen" id="hpsdModal"><div class="hpsd-modal" style="max-width:760px">' +
            '<div class="hpsd-modal-head"><span><i class="fa fa-copy"></i> Kế thừa phân bổ tiết</span><span class="hpsd-dong" title="Đóng">✕</span></div>' +
            '<div class="hpsd-modal-body">' + body + '</div>' +
            '<div class="hpsd-modal-foot"><span class="hpsd-sub" id="hpsdKeThuaTB"></span><a class="btn btn-default hpsd-dong">Hủy</a>' +
            '<a class="btn btn-primary" id="btnHPSD_KeThuaOK"><i class="fa fa-check"></i> Kế thừa</a></div></div></div>');
        var $m = $("#hpsdModal");
        $m.on("click", ".hpsd-dong", function () { $m.remove(); });
        $m.on("click", "#btnHPSD_KeThuaOK", function () {
            var $b = $(this);
            if ($b.attr("data-dang")) return;
            $b.attr("data-dang", 1).html('<i class="fa fa-spinner fa-spin"></i> Đang kế thừa…');
            me.goi(me.ACT.KETHUA, { strDaoTao_HocPhan_Id: me.strHocPhan_Id, strDaoTao_ToChucCT_Ids: dsCT.map(function (r) { return r.DAOTAO_TOCHUCCHUONGTRINH_ID; }).join(",") })
                .then(function (kq) {
                    var k = (kq && kq[0]) || {};
                    $m.remove();
                    edu.system.alert("Đã kế thừa phân bổ tiết cho " + me.so(k.SOCTDT) + " CTĐT: thêm " + me.so(k.SOTHEM) + ", sửa " + me.so(k.SOSUA) +
                        ", giữ nguyên " + me.so(k.SOGIU) + " dòng" + (me.so(k.SOBOQUA) ? (", bỏ qua " + me.so(k.SOBOQUA) + " CTĐT không có học phần") : "") + ".", "s");
                    me.chon = {};
                    return me.goi(me.ACT.PHANBO, { strDaoTao_HocPhan_Id: me.strHocPhan_Id }).then(function (ds) { me.napPhanBo(ds); me.ve(); });
                })
                .catch(function (err) {
                    $b.removeAttr("data-dang").html('<i class="fa fa-check"></i> Kế thừa');
                    $("#hpsdKeThuaTB").css("color", "#b42318").text("Lỗi: " + err.message);
                });
        });
    },
    oStat: function (n, l, cls) {
        return '<div class="hpsd-stat ' + cls + '"><div class="n">' + n + '</div><div class="l">' + l + '</div></div>';
    },
    thongBao: function (s) {
        $("#tblHPSD").html('<tbody><tr><td class="hpsd-trong">' + this.e(s) + '</td></tr></tbody>');
    },
    dsLoc: function (ds, idCot, tenCot) {
        var map = {}, arr = [];
        ds.forEach(function (r) {
            if (r[idCot] && !map[r[idCot]]) { map[r[idCot]] = 1; arr.push({ id: r[idCot], ten: r[tenCot] || r[idCot] }); }
        });
        return arr;
    },
    veBoLoc: function () {
        var me = this;
        var opt = function (arr, rong, giu) {
            return '<option value="">' + rong + '</option>' + arr.map(function (x) {
                return '<option value="' + me.e(x.id) + '"' + (x.id === giu ? ' selected' : '') + '>' + me.e(x.ten) + '</option>';
            }).join("");
        };
        var giuHe = $("#dropHPSD_He").val() || "";
        var he = me.dsLoc(me.dtNganh, "DAOTAO_HEDAOTAO_ID", "TENHEDAOTAO").sort(function (a, b) { return String(a.ten).localeCompare(b.ten, "vi"); });
        $("#dropHPSD_He").html(opt(he, "-- Chọn hệ đào tạo --", giuHe));
        var heChon = $("#dropHPSD_He").val() || "";
        var khoa = !heChon ? [] : me.dsLoc(me.dtNganh.filter(function (r) { return r.DAOTAO_HEDAOTAO_ID === heChon; }), "DAOTAO_KHOADAOTAO_ID", "TENKHOA")
            .sort(function (a, b) { return String(b.ten).localeCompare(a.ten, "vi"); });
        var giuKhoa = $("#dropHPSD_Khoa").val() || "";
        if (giuKhoa && !khoa.some(function (x) { return x.id === giuKhoa; })) giuKhoa = "";
        $("#dropHPSD_Khoa").html(opt(khoa, heChon ? "-- Chọn khóa --" : "-- Chọn hệ trước --", giuKhoa)).prop("disabled", !heChon).show();
        $(".hpsd-chi-nganh").toggle(me.strCheDo === "NGANH");
        if (me.strCheDo === "NGANH") {
            $("#dropHPSD_NamHoc").hide();
            $("#txtHPSD_TuKhoa").attr("placeholder", "Tìm ngành, chuyên ngành, CTĐT (không cần dấu)");
        } else {
            var nam = {}, arrNam = [];
            me.dtHocKy.forEach(function (r) { var n = me.so(r.NAMHOC); if (n && !nam[n]) { nam[n] = 1; arrNam.push({ id: String(n), ten: n > 1900 ? (n + "_" + (n + 1)) : n }); } });
            arrNam.sort(function (a, b) { return b.id - a.id; });
            $("#dropHPSD_NamHoc").html(opt(arrNam, "-- Chọn năm học --", $("#dropHPSD_NamHoc").val() || "")).show();
            $("#txtHPSD_TuKhoa").attr("placeholder", "Tìm ngành, chuyên ngành (không cần dấu)");
        }
    },
    locNganh: function () {
        var me = this;
        var khoa = $("#dropHPSD_Khoa").val() || "", he = $("#dropHPSD_He").val() || "";
        var tk = me.boDau($("#txtHPSD_TuKhoa").val()).trim();
        return me.dtNganh.filter(function (r) {
            if (khoa && r.DAOTAO_KHOADAOTAO_ID !== khoa) return false;
            if (he && r.DAOTAO_HEDAOTAO_ID !== he) return false;
            if (tk) {
                var s = me.boDau([r.NGANH_TEN, r.NGANH_MA, r.CHUYENNGANH_TEN, r.CHUYENNGANH_MA, r.TENCHUONGTRINH, r.MACHUONGTRINH, r.TENKHOA].join(" "));
                if (s.indexOf(tk) < 0) return false;
            }
            return true;
        });
    },
    locHocKy: function () {
        var me = this;
        var nam = $("#dropHPSD_NamHoc").val() || "";
        var tk = me.boDau($("#txtHPSD_TuKhoa").val()).trim();
        return me.dtHocKy.filter(function (r) {
            if (nam && String(me.so(r.NAMHOC)) !== nam) return false;
            if (tk && me.boDau(r.NGANH_TENS).indexOf(tk) < 0) return false;
            return true;
        });
    },
    ve: function () {
        if (this.strCheDo === "HOCKY") this.veHocKy(); else this.veNganh();
    },
    veNganh: function () {
        var me = this;
        var ds = me.locNganh();
        var soCot = 7 + me.dsLoaiPB.length;
        var thPB = me.dsLoaiPB.map(function (l) { return '<th class="td-center hpsd-pb" title="' + me.e(l.ten) + '">' + me.e(l.ten) + '</th>'; }).join("");
        var h = '<thead><tr><th class="td-center" style="width:34px"><input type="checkbox" id="hpsdCkAll" title="Chọn tất cả CTĐT đang hiện"></th>' +
            '<th class="w-50px td-center">STT</th><th>Chuyên ngành · Chương trình đào tạo</th><th style="width:70px">Khóa</th><th style="width:140px">Hệ</th>' +
            '<th style="width:130px" class="td-center">Kỳ theo CTĐT</th>' + thPB +
            '<th style="width:110px" class="td-center">Trạng thái</th></tr></thead><tbody>';
        if (me.dsLoaiPB.length && ds.length) {
            h += '<tr class="hpsd-pbhp"><td></td><td></td><td colspan="4"><i class="fa fa-layer-group"></i> <b>Phân bổ số tiết của học phần</b> <span class="hpsd-sub">(nguồn kế thừa)</span></td>' +
                me.dsLoaiPB.map(function (l) { return '<td class="td-center hpsd-pb"><b>' + (me.pbHocPhan.hasOwnProperty(l.id) ? (me.soTiet(me.pbHocPhan[l.id]) || "0") : "—") + '</b></td>'; }).join("") +
                '<td></td></tr>';
        }
        if (!ds.length) {
            h += '<tr><td colspan="' + soCot + '" class="hpsd-trong">' + (me.dtNganh.length ? "Không có CTĐT phù hợp điều kiện lọc." : "Học phần chưa được dùng trong chương trình đào tạo nào.") + '</td></tr>';
        } else {
            var nhom = {}, thuTu = [];
            ds.forEach(function (r) {
                var k = r.NGANH_ID || "(khac)";
                if (!nhom[k]) { nhom[k] = { ten: r.NGANH_TEN || "(Chưa gắn ngành)", ma: r.NGANH_MA, ds: [] }; thuTu.push(k); }
                nhom[k].ds.push(r);
            });
            var stt = 0;
            thuTu.forEach(function (k) {
                var g = nhom[k];
                h += '<tr class="hpsd-grp"><td colspan="' + soCot + '"><i class="fa fa-folder-open"></i> <b>Ngành ' + me.e(g.ten) + '</b>' +
                    (me.ma(g.ma) ? ' <span class="hpsd-sub">(' + me.e(me.ma(g.ma)) + ')</span>' : '') + ' <span class="hpsd-sub">— ' + g.ds.length + ' CTĐT</span></td></tr>';
                g.ds.forEach(function (r) {
                    stt++;
                    var hk = me.so(r.SOHOCKY), lop = me.so(r.SOLOP);
                    var ten = me.e(r.TENCHUONGTRINH) + (me.ma(r.MACHUONGTRINH) ? ' <span class="hpsd-sub">(' + me.e(me.ma(r.MACHUONGTRINH)) + ')</span>' : '');
                    var cn = r.CHUYENNGANH_TEN ? '<div class="hpsd-sub"><i class="fa fa-code-branch"></i> CN ' + me.e(r.CHUYENNGANH_TEN) + '</div>' : '';
                    var tieuDe = me.e((r.TENCHUONGTRINH || "") + (r.TENKHOA ? " · " + r.TENKHOA : ""));
                    var ctId = r.DAOTAO_TOCHUCCHUONGTRINH_ID;
                    h += '<tr><td class="td-center"><input type="checkbox" class="hpsd-ck" data-ctdt="' + me.e(ctId) + '"' + (me.chon[ctId] ? ' checked' : '') + '></td>' +
                        '<td class="td-center">' + stt + '</td><td>' + ten + cn + '</td>' +
                        '<td>' + me.e(r.TENKHOA) + '</td><td>' + me.e(r.TENHEDAOTAO) + '</td>' +
                        '<td class="td-center">' + (me.nhanKy(r.NAMHOC_KEHOACH, r.HOCKY_KEHOACH, r.DOTHOC_KEHOACH) || '<span class="hpsd-sub">—</span>') + '</td>' +
                        me.oPhanBo(ctId) +
                        '<td class="td-center">' + (lop ? '<a class="hpsd-lk hpsd-lop hpsd-tag ok" data-ctdt="' + me.e(ctId) + '" data-tieude="' + tieuDe + '" title="' + hk + ' học kỳ · ' + lop + ' lớp · gần nhất ' + me.nhanKy(r.NAMHOC_GANNHAT, r.HOCKY_GANNHAT, r.DOTHOC_GANNHAT) + ' — bấm để xem lớp">Đã mở lớp</a>' : '<span class="hpsd-tag no">Chưa mở lớp</span>') + '</td></tr>';
                });
            });
        }
        $("#tblHPSD").html(h + '</tbody>');
        $("#lblHPSD_Dem").html(ds.length + " / " + me.dtNganh.length + " CTĐT" + (me.bPhanBoLoi ? ' · <span style="color:#b42318">không tải được phân bổ tiết</span>' : ''));
        // bỏ chọn CTĐT không còn hiện (đổi bộ lọc)
        me.dsHien = ds;
        var hien = {};
        ds.forEach(function (r) { hien[r.DAOTAO_TOCHUCCHUONGTRINH_ID] = 1; });
        Object.keys(me.chon).forEach(function (id) { if (!hien[id]) delete me.chon[id]; });
        me.capNhatChon();
    },
    veHocKy: function () {
        var me = this;
        var ds = me.locHocKy();
        var h = '<thead><tr><th class="w-50px td-center">STT</th><th style="width:190px">Học kỳ</th><th>Ngành / chuyên ngành có lớp</th>' +
            '<th style="width:100px" class="td-center">Số CTĐT</th><th style="width:100px" class="td-center">Số lớp HP</th><th style="width:100px" class="td-center">Số SV</th><th style="width:110px" class="td-center">Chi tiết</th></tr></thead><tbody>';
        if (!ds.length) {
            h += '<tr><td colspan="7" class="hpsd-trong">' + (me.dtHocKy.length ? "Không có học kỳ phù hợp điều kiện lọc." : "Học phần chưa mở lớp ở học kỳ nào.") + '</td></tr>';
        } else {
            ds.slice(0, me.iSoKyHien).forEach(function (r, i) {
                var ky = me.nhanKy(r.NAMHOC, r.HOCKY, r.DOTHOC);
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td><b>' + ky + '</b></td><td>' + me.e(r.NGANH_TENS) + '</td>' +
                    '<td class="td-center">' + me.soDep(r.SOCTDT) + '</td><td class="td-center">' + me.soDep(r.SOLOP) + '</td><td class="td-center">' + me.soDep(r.SOSV) + '</td>' +
                    '<td class="td-center"><a class="hpsd-lk hpsd-lop" data-hocky="' + me.e(r.DAOTAO_THOIGIANDAOTAO_ID) + '" data-tieude="Học kỳ ' + me.e(ky) + '"><i class="fa fa-list"></i> Xem lớp</a></td></tr>';
            });
            if (ds.length > me.iSoKyHien) {
                h += '<tr><td colspan="7" class="td-center"><a class="hpsd-lk hpsd-xemthem"><i class="fa fa-chevron-down"></i> Xem thêm ' + (ds.length - me.iSoKyHien) + ' học kỳ</a></td></tr>';
            }
        }
        $("#tblHPSD").html(h + '</tbody>');
        $("#lblHPSD_Dem").html(ds.length + " học kỳ");
    },

    /* ---------- 3) popup lớp học phần ---------- */
    moLop: function (strHocKy, strCTDT, strTieuDe) {
        var me = this;
        $("#hpsdModal").remove();
        var tieuDe = "Lớp học phần " + me.e(me.strHocPhan_Ten) + (strTieuDe ? " · " + strTieuDe : "");
        $("body").append('<div id="hpsdModal" class="hpsd-modal-nen"><div class="hpsd-modal">' +
            '<div class="hpsd-modal-head"><span><i class="fa fa-list"></i> ' + tieuDe + '</span><a class="hpsd-dong" title="Đóng"><i class="fa fa-times"></i></a></div>' +
            '<div class="hpsd-modal-body"><table class="table table-hover table-bordered table-noborder" id="tblHPSD_Lop"><tbody><tr><td class="hpsd-trong">Đang tải…</td></tr></tbody></table></div>' +
            '<div class="hpsd-modal-foot"><span class="hpsd-sub" id="lblHPSD_Lop"></span><a class="btn btn-success" id="btnHPSD_LopExcel"><i class="fa fa-file-excel"></i> Xuất Excel</a>' +
            '<a class="btn btn-default hpsd-dong"><i class="fa fa-times-circle"></i> Đóng</a></div></div></div>');
        var $m = $("#hpsdModal");
        $m.on("click", ".hpsd-dong", function () { $m.remove(); });
        $m.on("click", function (ev) { if (ev.target === this) $m.remove(); });
        me.goi(me.ACT.LOP, { strDaoTao_HocPhan_Id: me.strHocPhan_Id, strDaoTao_ThoiGianDaoTao_Id: strHocKy, strDaoTao_ToChucCT_Id: strCTDT }).then(function (ds) {
            ds = ds || [];
            var h = '<thead><tr><th class="w-50px td-center">STT</th><th style="width:200px">Mã lớp học phần</th>' + (strHocKy ? '' : '<th style="width:150px">Học kỳ</th>') +
                '<th>Chương trình đào tạo / lớp quản lý</th><th style="width:190px">Giảng viên</th><th style="width:90px" class="td-center">Sĩ số</th><th style="width:130px" class="td-center">Trạng thái</th></tr></thead><tbody>';
            if (!ds.length) h += '<tr><td colspan="7" class="hpsd-trong">Không có lớp học phần.</td></tr>';
            ds.forEach(function (r, i) {
                var ctdt = me.e(r.TENCHUONGTRINH) + (r.TENKHOA ? ' · ' + me.e(r.TENKHOA) : '') + (r.LOPQUANLY_TEN ? '<div class="hpsd-sub">Lớp ' + me.e(r.LOPQUANLY_TEN) + '</div>' : '');
                var tt = r.XACNHANHOANTHANHNHAPDIEM == 1 ? '<span class="hpsd-tag no">Đã chốt điểm</span>' :
                    (r.CONGBOLICH == 1 ? '<span class="hpsd-tag ok">Đã công bố lịch</span>' : '<span class="hpsd-tag no">Chưa công bố lịch</span>');
                var siSo = me.so(r.SOSINHVIEN) + (me.so(r.SOSINHVIENDUKIEN) ? '<span class="hpsd-sub"> / ' + me.so(r.SOSINHVIENDUKIEN) + '</span>' : '');
                h += '<tr><td class="td-center">' + (i + 1) + '</td><td>' + me.e(r.MALOP) + (r.TENLOP && r.TENLOP !== r.MALOP ? '<div class="hpsd-sub">' + me.e(r.TENLOP) + '</div>' : '') + '</td>' +
                    (strHocKy ? '' : '<td>' + me.nhanKy(r.NAMHOC, r.HOCKY, r.DOTHOC) + '</td>') +
                    '<td>' + ctdt + '</td><td>' + (me.e(r.GIANGVIEN) || '<span class="hpsd-sub">Chưa phân công</span>') + '</td>' +
                    '<td class="td-center">' + siSo + '</td><td class="td-center">' + tt + '</td></tr>';
            });
            $("#tblHPSD_Lop").html(h + '</tbody>');
            $("#lblHPSD_Lop").html(ds.length + " lớp · sĩ số: số SV đăng ký / dự kiến");
            $m.on("click", "#btnHPSD_LopExcel", function () {
                me.taiExcel("LopHocPhan_" + me.tenFile(me.strHocPhan_Ten), tieuDe.replace(/&amp;/g, "&"),
                    ["STT", "Mã lớp học phần", "Tên lớp", "Học kỳ", "Chương trình đào tạo", "Khóa", "Lớp quản lý", "Giảng viên", "Số SV đăng ký", "Số SV dự kiến", "Công bố lịch", "Chốt điểm"],
                    ds.map(function (r, i) {
                        return [i + 1, r.MALOP, r.TENLOP, me.nhanKy(r.NAMHOC, r.HOCKY, r.DOTHOC), r.TENCHUONGTRINH, r.TENKHOA, r.LOPQUANLY_TEN, r.GIANGVIEN,
                            me.so(r.SOSINHVIEN), me.so(r.SOSINHVIENDUKIEN), r.CONGBOLICH == 1 ? "Có" : "", r.XACNHANHOANTHANHNHAPDIEM == 1 ? "Có" : ""];
                    }));
            });
        }).catch(function (err) {
            $("#tblHPSD_Lop").html('<tbody><tr><td class="hpsd-trong">Không lấy được dữ liệu: ' + me.e(err.message) + '</td></tr></tbody>');
        });
    },

    /* ---------- Xuất Excel ---------- */
    tenFile: function (s) { return this.boDau(s).replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").substring(0, 60); },
    xuatExcel: function () {
        var me = this;
        var tieuDe = "Tình hình sử dụng học phần " + me.strHocPhan_Ten;
        if (me.strCheDo === "HOCKY") {
            me.taiExcel("SuDungHocPhan_HocKy_" + me.tenFile(me.strHocPhan_Ten), tieuDe + " — theo học kỳ",
                ["STT", "Học kỳ", "Ngành / chuyên ngành có lớp", "Số CTĐT", "Số lớp HP", "Số SV"],
                me.locHocKy().map(function (r, i) { return [i + 1, me.nhanKy(r.NAMHOC, r.HOCKY, r.DOTHOC), r.NGANH_TENS, me.so(r.SOCTDT), me.so(r.SOLOP), me.so(r.SOSV)]; }));
        } else {
            me.taiExcel("SuDungHocPhan_Nganh_" + me.tenFile(me.strHocPhan_Ten), tieuDe + " — theo ngành / chuyên ngành",
                ["STT", "Mã ngành", "Ngành", "Mã chuyên ngành", "Chuyên ngành", "Mã CTĐT", "Chương trình đào tạo", "Khóa", "Hệ đào tạo", "Số tín chỉ", "Thuộc tính", "Kỳ theo CTĐT"]
                    .concat(me.dsLoaiPB.map(function (l) { return "Số tiết " + l.ten; }))
                    .concat(["Trạng thái"]),
                me.locNganh().map(function (r, i) {
                    var pb = me.pbCTDT[r.DAOTAO_TOCHUCCHUONGTRINH_ID] || {};
                    return [i + 1, me.ma(r.NGANH_MA), r.NGANH_TEN, me.ma(r.CHUYENNGANH_MA), r.CHUYENNGANH_TEN, me.ma(r.MACHUONGTRINH), r.TENCHUONGTRINH, r.TENKHOA, r.TENHEDAOTAO, r.SOTINCHI,
                        r.THUOCTINHHOCPHAN_TEN, me.nhanKy(r.NAMHOC_KEHOACH, r.HOCKY_KEHOACH, r.DOTHOC_KEHOACH)]
                        .concat(me.dsLoaiPB.map(function (l) { return pb.hasOwnProperty(l.id) && pb[l.id] !== null ? Number(pb[l.id]) : ""; }))
                        .concat([me.so(r.SOLOP) ? "Đã mở lớp" : "Chưa mở lớp"]);
                }));
        }
    },
    taiExcel: function (tenFile, tieuDe, cot, dong) {
        var me = this;
        var td = function (v) {
            var so = typeof v === "number";
            return '<td style="border:1px solid #999;' + (so ? 'mso-number-format:0;text-align:right' : 'mso-number-format:\\@') + '">' + me.e(v) + '</td>';
        };
        var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>' +
            '<table><tr><td colspan="' + cot.length + '" style="font-size:16px;font-weight:bold">' + me.e(tieuDe) + '</td></tr><tr></tr><tr>' +
            cot.map(function (c) { return '<th style="border:1px solid #999;background:#14375f;color:#fff">' + me.e(c) + '</th>'; }).join("") + '</tr>' +
            dong.map(function (d) { return '<tr>' + d.map(td).join("") + '</tr>'; }).join("") + '</table></body></html>';
        var blob = new Blob(["﻿" + html], { type: "application/vnd.ms-excel;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = tenFile + ".xls";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    },

    /* ---------- CSS ---------- */
    ganCss: function () {
        if (document.getElementById("hpsdCss")) return;
        var css = [
            ".hpsd-chip{display:inline-flex;align-items:center;gap:6px;background:#eef4ff;color:#14375f;border:1px solid #c7d7f5;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}",
            ".hpsd-chip:hover{background:#dce8ff;border-color:#0d6efd}",
            ".hpsd-chip-rong{background:#f1f5f9;color:#64748b;border-color:#e2e8f0}",
            ".hpsd-chip-cho{cursor:default;background:#f8fafc;color:#64748b;border-color:#e2e8f0}",
            ".hpsd-sub{color:#64748b;font-size:12.5px;font-weight:500}",
            ".hpsd-cell .hpsd-sub{margin-top:5px}",
            "#zone_HocPhan_SuDung .hpsd-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px 0 12px}",
            ".hpsd-stat{border:1px solid #e2e8f0;border-left:4px solid #0d6efd;border-radius:8px;padding:9px 12px;background:#fff}",
            ".hpsd-stat .n{font-size:22px;font-weight:700;color:#223771;line-height:1.3}",
            ".hpsd-stat .n small{font-size:12.5px;color:#64748b;font-weight:600;margin-left:6px;white-space:nowrap}",
            ".hpsd-stat.hpsd-nho .n{font-size:17px;padding-top:3px}",
            ".hpsd-stat .l{font-size:12.5px;color:#64748b;font-weight:600}",
            ".hpsd-stat.hpsd-g{border-left-color:#198754}.hpsd-stat.hpsd-y{border-left-color:#ffb400}.hpsd-stat.hpsd-n{border-left-color:#14375f}",
            "#zone_HocPhan_SuDung .hpsd-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}",
            "#zone_HocPhan_SuDung .hpsd-toolbar select,#zone_HocPhan_SuDung .hpsd-toolbar input{height:32px;border:1px solid #cbd5e1;border-radius:4px;padding:4px 9px;font-size:13px;background:#fff}",
            "#zone_HocPhan_SuDung .hpsd-toolbar select{max-width:200px}",
            "#zone_HocPhan_SuDung .hpsd-toolbar input{flex:1;min-width:150px}",
            ".hpsd-tab{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:4px;padding:5px 12px;font-size:13px;font-weight:600;cursor:pointer}",
            ".hpsd-tab.on{background:#0d6efd;border-color:#0d6efd;color:#fff}",
            "#zone_HocPhan_SuDung .hpsd-bang{max-height:520px;overflow:auto;border:1px solid #e2e8f0;border-radius:6px}",
            "#tblHPSD td.td-center{white-space:nowrap}#tblHPSD{margin:0}#tblHPSD thead th{position:sticky;top:0;z-index:1;background:#f1f5f9}",
            ".hpsd-grp td{background:#f8fafc;color:#14375f}.hpsd-grp .fa-folder-open{color:#0d6efd}",
            ".hpsd-lk{color:#0d6efd;font-weight:600;cursor:pointer;text-decoration:none}.hpsd-lk:hover{text-decoration:underline}",
            ".hpsd-tag{display:inline-block;border-radius:4px;padding:1px 7px;font-size:12px;font-weight:700;white-space:nowrap}",
            ".hpsd-tag.ok{background:#e8f5ee;color:#146c43}.hpsd-tag.no{background:#f1f5f9;color:#475569}",
            ".hpsd-trong{text-align:center;color:#64748b;padding:18px!important}",
            ".hpsd-note{font-size:12.5px;color:#64748b;margin-top:8px}",
            ".hpsd-modal-nen{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10050;display:flex;align-items:flex-start;justify-content:center;padding:50px 20px;overflow:auto}",
            ".hpsd-modal{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(15,23,42,.25);width:100%;max-width:1150px;font-family:Arial,sans-serif;font-size:14px}",
            ".hpsd-modal-head{background:#0d6efd;color:#fff;padding:11px 16px;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:12px}",
            ".hpsd-modal-head .hpsd-dong{color:#fff;cursor:pointer;font-size:16px}",
            ".hpsd-modal-body{padding:14px 18px;max-height:65vh;overflow:auto}",
            ".hpsd-modal-body table{margin:0}",
            ".hpsd-modal-foot{display:flex;justify-content:flex-end;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid #e2e8f0}",
            ".hpsd-modal-foot .hpsd-sub{margin-right:auto}",
            ".hpsd-pb{min-width:62px;white-space:nowrap}#tblHPSD th.hpsd-pb{font-size:12.5px;background:#eef4ff}",
            ".hpsd-pb-lech{background:#fff7e6;color:#b45309;font-weight:700}.hpsd-pb-thieu{color:#94a3b8}",
            ".hpsd-pbhp td{background:#eef4ff;color:#14375f}.hpsd-pbhp .fa-layer-group{color:#0d6efd}",
            "#tblHPSD input[type=checkbox]{width:16px;height:16px;cursor:pointer;vertical-align:middle}",
            "#btnHPSD_KeThua[disabled]{opacity:.55;cursor:not-allowed}",
            "@media (max-width:900px){#zone_HocPhan_SuDung .hpsd-stats{grid-template-columns:repeat(2,1fr)}}"
        ].join("\n");
        $("head").append('<style id="hpsdCss">' + css + '</style>');
    }
};
