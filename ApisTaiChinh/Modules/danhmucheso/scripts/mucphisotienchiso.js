/*----------------------------------------------
--Muc phi so tien theo chi so (ky thu) theo chuong trinh dao tao
--DB: PKG_TAICHINH_THUCHI3.LayDS/LayCT/Them/Sua/Xoa_MucPhi_SoTien_ChiSo (bang TAICHINH_MUCPHI_SOTIEN_CHISO)
--API: TaiChinh TC_ThuChi3_MH
--PhamViApDung_Id = DAOTAO_TOCHUCCHUONGTRINH.ID (CTDT)
--Date of created: 08/12/2026 (CMC)
----------------------------------------------*/
function MucPhiChiSo() { };
MucPhiChiSo.prototype = {
    dtKhoanThu: [],
    dtKhoaDaoTao: [],
    dtDuLieu: [],
    dtLoc: [],
    chon: {},
    trang: 1,
    soDong: 20,
    sapXep: null,
    cheDo: 'ds',
    dtCTDTNew: [],
    strSua_Id: '',
    act: {
        LayDS: 'TC_ThuChi3_MH/DSA4BRIeDDQiESkoHhIuFSgkLx4CKSgSLgPP',
        LayCT: 'TC_ThuChi3_MH/DSA4AhUeDDQiESkoHhIuFSgkLx4CKSgSLgPP',
        Them: 'TC_ThuChi3_MH/FSkkLB4MNCIRKSgeEi4VKCQvHgIpKBIu',
        Sua: 'TC_ThuChi3_MH/EjQgHgw0IhEpKB4SLhUoJC8eAikoEi4P',
        Xoa: 'TC_ThuChi3_MH/GS4gHgw0IhEpKB4SLhUoJC8eAikoEi4P'
    },

    init: function () {
        var me = this;
        me.getList_KhoanThu();
        me.getList_HeDaoTao();
        me.getList_KhoaDaoTao();
        CoSoLoc.gan({ truoc: "dropHeDaoTao_MPCS", khoa: ["dropKhoaDaoTao_MPCS", "dropNew_KhoaDaoTao_MPCS"], ct: [], onChange: function () { me.trang = 1; me.getList_DuLieu(); me.getList_CTDTNew(); } }); // [15/12/2026 CMC] loc co so dao tao
        me.getList_DuLieu();

        $("#btnSearch_MPCS").click(function () { me.trang = 1; me.getList_DuLieu(); });
        $("#txtKyThu_MPCS").keypress(function (e) { if (e.which === 13) { me.trang = 1; me.getList_DuLieu(); } });
        $("#dropHeDaoTao_MPCS").on("change", function () {
            me.genCombo_Khoa(["dropKhoaDaoTao_MPCS"], $(this).val());
        });
        $("#chkAll_MPCS").on("change", function () {
            var on = this.checked;
            $("#tblMPCS tbody input.chkRow_MPCS").each(function () {
                this.checked = on;
                if (on) me.chon[this.value] = 1; else delete me.chon[this.value];
                $(this).closest("tr").toggleClass("mpcs-on", on);
            });
            me.capNhatChon();
        });
        $("#tblMPCS").on("change", "input.chkRow_MPCS", function () {
            if (this.checked) me.chon[this.value] = 1; else delete me.chon[this.value];
            $(this).closest("tr").toggleClass("mpcs-on", this.checked);
            me.capNhatChon();
        });
        $(document).on("click", "#btnBoChon_MPCS", function () { me.chon = {}; me.veTrang(); });
        var tmr = null;
        $("#txtTimNhanh_MPCS").on("input", function () { clearTimeout(tmr); tmr = setTimeout(function () { me.locNhanh(); }, 250); });
        $("#dropSoDong_MPCS").on("change", function () { me.soDong = parseInt($(this).val(), 10) || 0; me.trang = 1; me.veTrang(); });
        $("#ulTrang_MPCS").on("click", "a[data-trang]", function () {
            if ($(this).parent().hasClass("disabled") || $(this).parent().hasClass("active")) return;
            me.trang = parseInt($(this).attr("data-trang"), 10) || 1; me.veTrang();
            var el = document.getElementById("zoneBang_MPCS"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" });
        });
        $("#tblMPCS").on("click", "thead th[data-sort]", function () {
            var c = $(this).attr("data-sort"), s = me.sapXep || {};
            me.sapXep = { col: c, asc: s.col === c ? !s.asc : true };
            me.sapXepDuLieu(me.dtLoc); me.trang = 1; me.veTrang();
        });
        $(".mpcs-view a").click(function () {
            $(".mpcs-view a").removeClass("active"); $(this).addClass("active");
            me.cheDo = $(this).attr("data-view"); me.trang = 1; me.veTrang();
        });
        $("#btnXuat_MPCS").click(function () { me.xuatExcel(); });
        $("#btnThem_MPCS").click(function () { me.moModalThem(); });
        $("#btnXoa_MPCS").click(function () { me.xoaDaChon(); });
        $("#tblMPCS, #tblMT_MPCS").on("click", ".btnSua_MPCS", function () { me.moModalSua($(this).attr("data-id")); });
        $("#btnLuuSua_MPCS").click(function () { me.luuSua(); });

        // Modal them moi
        $("#dropNew_HeDaoTao_MPCS").on("change", function () {
            me.genCombo_Khoa(["dropNew_KhoaDaoTao_MPCS"], $(this).val());
            me.getList_CTDTNew();
        });
        $("#dropNew_KhoaDaoTao_MPCS").on("change", function () { me.getList_CTDTNew(); });
        $("#chkAllNew_MPCS").on("change", function () {
            $("#tblNew_MPCS tbody input.chkNew_MPCS").prop("checked", this.checked);
            me.capNhatSoChon();
        });
        $("#tblNew_MPCS").on("change", "input.chkNew_MPCS", function () { me.capNhatSoChon(); });
        // go vao o nhap thi tu tich dong
        $("#tblNew_MPCS").on("input", "input.form-control", function () {
            var $tr = $(this).closest("tr");
            if ($.trim($(this).val()) !== "") $tr.find("input.chkNew_MPCS").prop("checked", true);
            me.capNhatSoChon();
        });
        $("#btnFill_MPCS").click(function () { me.dienNhanh(); });
        $("#btnLuuMoi_MPCS").click(function () { me.luuMoi(); });
        $(document).on("blur", ".mpcs-money", function () {
            var n = me.soTien($(this).val());
            if (n !== null) $(this).val(edu.util.formatCurrency(n));
        });
    },

    /*---------------- tien ich ----------------*/
    g: function (row, key) {
        if (!row) return "";
        var v = row[key];
        if (v === undefined) v = row[key.toUpperCase()];
        if (v === undefined) {
            for (var k in row) { if (k.toUpperCase() === key.toUpperCase()) { v = row[k]; break; } }
        }
        return (v === undefined || v === null) ? "" : v;
    },
    esc: function (s) {
        return String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    soTien: function (s) {
        var t = String(s || "").replace(/[^0-9]/g, "");
        if (t === "") return null;
        return parseInt(t, 10);
    },
    // "1" | "1,2,3" | "1-3" | "1-3,5" -> ["1","2","3","5"]; sai -> null
    tachKy: function (s) {
        s = $.trim(String(s || ""));
        if (s === "") return [];
        var kq = [], parts = s.split(/[,;\s]+/);
        for (var i = 0; i < parts.length; i++) {
            var p = parts[i];
            if (p === "") continue;
            var m = p.match(/^(\d+)\s*-\s*(\d+)$/);
            if (m) {
                var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
                if (a > b || b - a > 50) return null;
                for (var k = a; k <= b; k++) if (kq.indexOf(String(k)) < 0) kq.push(String(k));
            } else if (/^\d+$/.test(p)) {
                var x = String(parseInt(p, 10));
                if (kq.indexOf(x) < 0) kq.push(x);
            } else return null;
        }
        return kq;
    },
    // thong bao loi tu package (khong dau) -> tieng Viet
    loi: function (m) {
        m = String(m || "");
        var map = [
            [/Da ton tai muc phi/i, "Đã có mức phí của khoản thu, chương trình và kỳ thu này"],
            [/Chua nhap ky thu/i, "Chưa nhập kỳ thu"],
            [/Tong so tien khong hop le/i, "Số tiền không hợp lệ"],
            [/Chua (chon|nhap) khoan thu/i, "Chưa chọn khoản thu"],
            [/Chua (chon|nhap) (chuong trinh|pham vi)/i, "Chưa chọn chương trình đào tạo"]
        ];
        for (var i = 0; i < map.length; i++) if (map[i][0].test(m)) return map[i][1];
        return m;
    },
    goi: function (action, data, type, ok) {
        data.action = action;
        data.iM = edu.system.iM;
        data.strNguoiThucHien_Id = edu.system.userId;
        edu.system.makeRequest({
            success: function (res) { if (res && !res.Success) res.Message = main_doc.MucPhiChiSo.loi(res.Message); ok(res); },
            error: function (er) { ok({ Success: false, Message: "Lỗi kết nối: " + JSON.stringify(er) }); },
            type: type || "POST",
            action: action,
            contentType: true,
            data: data,
            fakedb: []
        }, false, false, false, null);
    },

    /*---------------- danh muc ----------------*/
    getList_KhoanThu: function () {
        var me = this;
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.dtKhoanThu = data.Data || [];
                    edu.system.loadToCombo_data({
                        data: me.dtKhoanThu,
                        renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
                        renderPlace: ["dropKhoanThu_MPCS", "dropNew_KhoanThu_MPCS", "dropEdit_KhoanThu_MPCS"],
                        type: "",
                        title: "Chọn khoản thu"
                    });
                }
                else edu.system.alert("Lấy danh sách khoản thu: " + data.Message, "w");
            },
            error: function (er) { edu.system.alert("Lấy danh sách khoản thu (er): " + JSON.stringify(er), "w"); },
            type: "GET",
            action: 'TC_KhoanThu/LayDanhSach',
            contentType: true,
            data: {
                'action': 'TC_KhoanThu/LayDanhSach',
                'strTuKhoa': '',
                'pageIndex': 1,
                'pageSize': 10000,
                'strNhomCacKhoanThu_Id': '',
                'strCanBoQuanLy_Id': '',
                'strNguoiThucHien_Id': ''
            },
            fakedb: []
        }, false, false, false, null);
    },
    getList_HeDaoTao: function () {
        edu.system.getList_HeDaoTao({ strHinhThucDaoTao_Id: "", strBacDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 1000 }, "", "", function (data) {
            edu.system.loadToCombo_data({
                data: data,
                renderInfor: { id: "ID", parentId: "", name: "TENHEDAOTAO", code: "", avatar: "" },
                renderPlace: ["dropHeDaoTao_MPCS", "dropNew_HeDaoTao_MPCS"],
                type: "",
                title: "Chọn hệ đào tạo"
            });
        });
    },
    getList_KhoaDaoTao: function () {
        var me = this;
        edu.system.getList_KhoaDaoTao({ strHeDaoTao_Id: "", strCoSoDaoTao_Id: "", strTuKhoa: "", pageIndex: 1, pageSize: 10000 }, "", "", function (data) {
            me.dtKhoaDaoTao = data || [];
            me.genCombo_Khoa(["dropKhoaDaoTao_MPCS", "dropNew_KhoaDaoTao_MPCS"], "");
        });
    },
    genCombo_Khoa: function (places, strHe_Id) {
        var me = this;
        var data = me.dtKhoaDaoTao;
        if (strHe_Id) data = $.grep(me.dtKhoaDaoTao, function (x) { return me.g(x, "DAOTAO_HEDAOTAO_ID") === strHe_Id; });
        edu.system.loadToCombo_data({
            data: data,
            renderInfor: { id: "ID", parentId: "", name: "TENKHOA", code: "", avatar: "" },
            renderPlace: places,
            type: "",
            title: "Chọn khóa đào tạo"
        });
    },
    // Danh sach CTDT theo he/khoa (pkg_kehoach_thongtin.LayDSKS_DaoTao_ToChucCT)
    getCTDT: function (strHe_Id, strKhoa_Id, cb) {
        var me = this;
        me.goi('KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eFS4CKTQiAhUP', {
            'func': 'pkg_kehoach_thongtin.LayDSKS_DaoTao_ToChucCT',
            'strDaoTao_HeDaoTao_Id': strHe_Id || "",
            'strDaoTao_KhoaDaoTao_Id': strKhoa_Id || "",
            'strDaoTao_N_CN_Id': "",
            'strDaoTao_KhoaQuanLy_Id': "",
            'strDaoTao_ToChucCT_Cha_Id': "",
            'strTuKhoa': "",
            'pageIndex': 1,
            'pageSize': 100000
        }, "POST", function (res) {
            if (res.Success) cb(res.Data || []);
            else { edu.system.alert("Lấy chương trình đào tạo: " + res.Message, "w"); cb([]); }
        });
    },

    /*---------------- danh sach ----------------*/
    getList_DuLieu: function () {
        var me = this;
        var strHe = edu.util.getValById("dropHeDaoTao_MPCS");
        var strKhoa = edu.util.getValById("dropKhoaDaoTao_MPCS");
        edu.system.beginLoading();
        me.goi(me.act.LayDS, {
            'strId': "",
            'strKyThu': $.trim($("#txtKyThu_MPCS").val()),
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById("dropKhoanThu_MPCS"),
            'strGhiChu': "",
            'strPhamViApDung_Id': ""
        }, "POST", function (res) {
            if (!res.Success) {
                edu.system.endLoading();
                edu.system.alert("Lấy danh sách mức phí: " + res.Message, "w");
                return;
            }
            var data = res.Data || [];
            if (!strHe && !strKhoa) {
                edu.system.endLoading();
                me.genTable(data);
                return;
            }
            // loc theo he/khoa: chi giu ban ghi co CTDT thuoc he/khoa da chon
            me.getCTDT(strHe, strKhoa, function (dsCT) {
                edu.system.endLoading();
                var ids = {};
                for (var i = 0; i < dsCT.length; i++) ids[me.g(dsCT[i], "ID")] = 1;
                me.genTable($.grep(data, function (x) { return ids[me.g(x, "PHAMVIAPDUNG_ID")] === 1; }));
            });
        });
    },
    genTable: function (data) {
        var me = this;
        me.dtDuLieu = CoSoLoc.locCT(data || [], "PHAMVIAPDUNG_ID") || []; // [15/12/2026 CMC] loc co so dao tao
        me.chon = {};
        me.locNhanh(true); // giu trang dang xem (sau khi sua/xoa)
    },
    // ---- tim nhanh (ma/ten CTDT, khoan thu, ghi chu, so tien) tren du lieu da tai ----
    locNhanh: function (giuTrang) {
        var me = this;
        var tk = me.boDau($.trim($("#txtTimNhanh_MPCS").val() || ""));
        var data = !tk ? me.dtDuLieu.slice() : $.grep(me.dtDuLieu, function (r) {
            var s = [me.g(r, "PHAMVIAPDUNG_MA"), me.g(r, "PHAMVIAPDUNG_TEN"), me.g(r, "TAICHINH_CACKHOANTHU_TEN"), me.g(r, "GHICHU"), me.g(r, "TONGSOTIEN")].join(" ");
            return me.boDau(s).indexOf(tk) >= 0;
        });
        me.sapXepDuLieu(data);
        me.dtLoc = data;
        if (!giuTrang) me.trang = 1;
        me.genThongKe();
        me.veTrang();
    },
    boDau: function (s) {
        s = String(s || "").toLowerCase();
        try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) { }
        return s.replace(/đ/g, "d");
    },
    sapXepDuLieu: function (data) {
        var me = this, c = me.sapXep || { col: "", asc: true };
        var so = { KYTHU: 1, TONGSOTIEN: 1 };
        var cmpStr = function (a, b, k) { return String(me.g(a, k)).localeCompare(String(me.g(b, k)), "vi"); };
        var cmpNum = function (a, b, k) { return (parseFloat(me.g(a, k)) || 0) - (parseFloat(me.g(b, k)) || 0); };
        data.sort(function (a, b) {
            var x = 0;
            if (c.col) {
                x = so[c.col] ? cmpNum(a, b, c.col) : cmpStr(a, b, c.col);
                if (!c.asc) x = -x;
                if (x !== 0) return x;
            }
            x = cmpStr(a, b, "TAICHINH_CACKHOANTHU_TEN"); if (x !== 0) return x;
            x = cmpStr(a, b, "PHAMVIAPDUNG_MA"); if (x !== 0) return x;
            return cmpNum(a, b, "KYTHU");
        });
    },
    // gom theo khoan thu + CTDT -> 1 dong, cot = ky thu
    gomMaTran: function (data) {
        var me = this, map = {}, ds = [], ky = {};
        for (var i = 0; i < data.length; i++) {
            var r = data[i], k = me.g(r, "TAICHINH_CACKHOANTHU_ID") + "|" + me.g(r, "PHAMVIAPDUNG_ID");
            if (!map[k]) {
                map[k] = { KHOANTHU: me.g(r, "TAICHINH_CACKHOANTHU_TEN"), MA: me.g(r, "PHAMVIAPDUNG_MA"), TEN: me.g(r, "PHAMVIAPDUNG_TEN"), KY: {}, ID: {}, TONG: 0 };
                ds.push(map[k]);
            }
            var kt = String(me.g(r, "KYTHU")), st = parseFloat(me.g(r, "TONGSOTIEN")) || 0;
            map[k].KY[kt] = st; map[k].ID[kt] = me.g(r, "ID"); map[k].TONG += st;
            ky[kt] = 1;
        }
        var dsKy = Object.keys(ky).sort(function (a, b) { return (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b); });
        return { dong: ds, ky: dsKy };
    },
    genThongKe: function () {
        var me = this, d = me.dtLoc, ct = {}, kt = {}, ky = {}, mn = null, mx = null, tong = 0;
        for (var i = 0; i < d.length; i++) {
            ct[me.g(d[i], "PHAMVIAPDUNG_ID")] = 1; kt[me.g(d[i], "TAICHINH_CACKHOANTHU_ID")] = 1; ky[me.g(d[i], "KYTHU")] = 1;
            var st = parseFloat(me.g(d[i], "TONGSOTIEN"));
            if (!isNaN(st)) { tong += st; mn = mn === null ? st : Math.min(mn, st); mx = mx === null ? st : Math.max(mx, st); }
        }
        var f = function (n) { return n === null ? "—" : edu.util.formatCurrency(n); };
        $("#tkBanGhi_MPCS").text(edu.util.formatCurrency(d.length));
        $("#tkCTDT_MPCS").text(Object.keys(ct).length);
        $("#tkKhoanThu_MPCS").text(Object.keys(kt).length + " khoản thu · " + Object.keys(ky).length + " kỳ thu");
        $("#tkKhoang_MPCS").text(mn === null ? "—" : (mn === mx ? f(mn) : f(mn) + " – " + f(mx)));
        $("#tkTong_MPCS").text("Tổng cộng: " + f(tong));
        $("#lblTong_MPCS").text(d.length === me.dtDuLieu.length ? "" : ("lọc nhanh: " + d.length + "/" + me.dtDuLieu.length));
    },
    veTrang: function () {
        var me = this;
        if (me.cheDo === "mt") me.veMaTran(); else me.veDanhSach();
    },
    catTrang: function (n) {
        var me = this, sz = me.soDong || 20;
        if (sz <= 0) return { tu: 0, den: n, so: 1 };
        var so = Math.max(1, Math.ceil(n / sz));
        if (me.trang > so) me.trang = so;
        if (me.trang < 1) me.trang = 1;
        return { tu: (me.trang - 1) * sz, den: Math.min(n, me.trang * sz), so: so };
    },
    veDanhSach: function () {
        var me = this, d = me.dtLoc, p = me.catTrang(d.length);
        $("#zoneDS_MPCS").show(); $("#zoneMT_MPCS").hide();
        $("#tblMPCS thead th[data-sort]").each(function () {
            var c = $(this).attr("data-sort"), s = me.sapXep || {};
            $(this).find(".mpcs-sort").attr("class", "mpcs-sort fa " + (s.col === c ? (s.asc ? "fa-sort-up" : "fa-sort-down") : "fa-sort"));
        });
        if (d.length === 0) {
            $("#tblMPCS tbody").html('<tr><td colspan="10" class="mpcs-empty"><i class="fa fa-inbox"></i><div>Không có dữ liệu phù hợp</div></td></tr>');
            me.vePhanTrang(0, p); me.capNhatChon();
            return;
        }
        var html = "";
        for (var i = p.tu; i < p.den; i++) {
            var r = d[i], id = me.g(r, "ID"), st = me.g(r, "TONGSOTIEN");
            var ngay = me.dinhNgay(me.g(r, "NGAYCAPNHATCUOI") || me.g(r, "NGAYTAO"));
            var on = me.chon[id] ? " checked" : "";
            html += '<tr class="' + (on ? "mpcs-on" : "") + '">';
            html += '<td class="td-center"><input type="checkbox" class="chkRow_MPCS" value="' + me.esc(id) + '"' + on + ' /></td>';
            html += '<td class="td-center mpcs-muted">' + (i + 1) + '</td>';
            html += '<td>' + me.esc(me.g(r, "TAICHINH_CACKHOANTHU_TEN")) + '</td>';
            html += '<td><span class="mpcs-code">' + me.esc(me.g(r, "PHAMVIAPDUNG_MA")) + '</span></td>';
            html += '<td>' + me.esc(me.g(r, "PHAMVIAPDUNG_TEN")) + '</td>';
            html += '<td class="td-center"><span class="mpcs-ky">' + me.esc(me.g(r, "KYTHU")) + '</span></td>';
            html += '<td class="td-right mpcs-tien">' + (st === "" ? "" : edu.util.formatCurrency(st)) + '</td>';
            html += '<td>' + me.esc(me.g(r, "GHICHU")) + '</td>';
            html += '<td class="td-center mpcs-muted">' + me.esc(ngay) + '</td>';
            html += '<td class="td-center"><a class="mpcs-icon btnSua_MPCS" data-id="' + me.esc(id) + '" title="Sửa"><i class="fa fa-edit"></i></a></td>';
            html += '</tr>';
        }
        $("#tblMPCS tbody").html(html);
        me.vePhanTrang(d.length, p);
        me.capNhatChon();
    },
    veMaTran: function () {
        var me = this, mt = me.gomMaTran(me.dtLoc), p = me.catTrang(mt.dong.length);
        $("#zoneDS_MPCS").hide(); $("#zoneMT_MPCS").show();
        var h = '<tr><th class="td-center" style="width:50px">Stt</th><th>Khoản thu</th><th>Mã CTĐT</th><th>Chương trình đào tạo</th>';
        for (var k = 0; k < mt.ky.length; k++) h += '<th class="td-right">Kỳ ' + me.esc(mt.ky[k]) + '</th>';
        h += '<th class="td-right">Tổng</th></tr>';
        $("#tblMT_MPCS thead").html(h);
        if (mt.dong.length === 0) {
            $("#tblMT_MPCS tbody").html('<tr><td colspan="' + (5 + mt.ky.length) + '" class="mpcs-empty"><i class="fa fa-inbox"></i><div>Không có dữ liệu phù hợp</div></td></tr>');
            me.vePhanTrang(0, p);
            return;
        }
        var b = "";
        for (var i = p.tu; i < p.den; i++) {
            var r = mt.dong[i];
            b += '<tr><td class="td-center mpcs-muted">' + (i + 1) + '</td><td>' + me.esc(r.KHOANTHU) + '</td><td><span class="mpcs-code">' + me.esc(r.MA) + '</span></td><td>' + me.esc(r.TEN) + '</td>';
            for (var k2 = 0; k2 < mt.ky.length; k2++) {
                var kk = mt.ky[k2];
                b += r.ID[kk] ? '<td class="td-right mpcs-cell btnSua_MPCS" data-id="' + me.esc(r.ID[kk]) + '" title="Bấm để sửa">' + edu.util.formatCurrency(r.KY[kk]) + '</td>' : '<td class="td-right mpcs-muted">—</td>';
            }
            b += '<td class="td-right mpcs-tien"><b>' + edu.util.formatCurrency(r.TONG) + '</b></td></tr>';
        }
        $("#tblMT_MPCS tbody").html(b);
        me.vePhanTrang(mt.dong.length, p);
    },
    vePhanTrang: function (n, p) {
        var me = this;
        var txt = n === 0 ? "Không có dòng nào" : ("Hiển thị <b>" + (p.tu + 1) + "–" + p.den + "</b> / <b>" + edu.util.formatCurrency(n) + "</b> " + (me.cheDo === "mt" ? "chương trình" : "bản ghi"));
        $("#lblTrang_MPCS").html(txt);
        var h = "", cur = me.trang, so = p.so;
        var nut = function (t, pg, dis, act) {
            return '<li class="' + (dis ? "disabled" : "") + (act ? " active" : "") + '"><a href="javascript:void(0)" data-trang="' + pg + '">' + t + '</a></li>';
        };
        if (so > 1) {
            h += nut('<i class="fa fa-angle-double-left"></i>', 1, cur === 1);
            h += nut('<i class="fa fa-angle-left"></i>', cur - 1, cur === 1);
            var tu = Math.max(1, cur - 2), den = Math.min(so, cur + 2);
            if (tu > 1) { h += nut("1", 1); if (tu > 2) h += '<li class="disabled"><a>…</a></li>'; }
            for (var i = tu; i <= den; i++) h += nut(String(i), i, false, i === cur);
            if (den < so) { if (den < so - 1) h += '<li class="disabled"><a>…</a></li>'; h += nut(String(so), so); }
            h += nut('<i class="fa fa-angle-right"></i>', cur + 1, cur === so);
            h += nut('<i class="fa fa-angle-double-right"></i>', so, cur === so);
        }
        $("#ulTrang_MPCS").html(h);
    },
    capNhatChon: function () {
        var me = this, n = Object.keys(me.chon).length;
        var $c = $("#tblMPCS tbody input.chkRow_MPCS");
        $("#chkAll_MPCS").prop("checked", $c.length > 0 && $c.filter(":checked").length === $c.length);
        $("#lblChonDS_MPCS").html(n ? ('Đã chọn <b>' + n + '</b> bản ghi · <a href="javascript:void(0)" id="btnBoChon_MPCS">Bỏ chọn</a>') : "");
        $("#btnXoa_MPCS").toggleClass("disabled", n === 0);
    },
    dinhNgay: function (s) {
        s = String(s || "");
        var m = s.match(/^(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?/);
        if (m && s.length >= 8 && /^\d+$/.test(s.substr(0, 8))) return m[3] + "/" + m[2] + "/" + m[1] + (m[4] ? " " + m[4] + ":" + (m[5] || "00") : "");
        return s;
    },

    /*---------------- xuat Excel (edu.exporter) ----------------*/
    xuatExcel: function () {
        var me = this;
        var run = function () {
            if (!me.dtLoc || me.dtLoc.length === 0) { edu.system.alert("Không có dữ liệu để xuất", "w"); return; }
            var dk = [];
            try {
                var t = edu.exporter.filterText([{ label: "Khoản thu", id: "dropKhoanThu_MPCS" }, { label: "Hệ đào tạo", id: "dropHeDaoTao_MPCS" }, { label: "Khóa đào tạo", id: "dropKhoaDaoTao_MPCS" }]);
                if (t) dk.push(t);
            } catch (e) { }
            var ky = $.trim($("#txtKyThu_MPCS").val()); if (ky) dk.push("Kỳ thu: " + ky);
            var tk = $.trim($("#txtTimNhanh_MPCS").val()); if (tk) dk.push("Từ khóa: " + tk);
            if (dk.length === 0) dk.push("Tất cả dữ liệu");
            var mt = me.gomMaTran(me.dtLoc);
            var cotMT = [
                { header: "Khoản thu", field: "KHOANTHU", width: 24 },
                { header: "Mã CTĐT", field: "MA", width: 14 },
                { header: "Chương trình đào tạo", field: "TEN", width: 36 }
            ];
            for (var k = 0; k < mt.ky.length; k++) {
                (function (kk) {
                    cotMT.push({ header: "Kỳ " + kk, group: "Số tiền theo kỳ thu", type: "number", format: "int", sum: true, width: 14,
                        render: function (r) { return r.KY[kk] === undefined ? "" : r.KY[kk]; } });
                })(mt.ky[k]);
            }
            cotMT.push({ header: "Tổng", field: "TONG", type: "number", format: "int", sum: true, width: 16 });
            edu.exporter.exportWithConfirm({
                fileName: "MucPhiTheoKyThu",
                sheets: [
                    {
                        name: "Theo kỳ thu",
                        title: "BẢNG MỨC PHÍ SỐ TIỀN THEO KỲ THU - THEO CHƯƠNG TRÌNH ĐÀO TẠO",
                        subTitles: dk,
                        columns: cotMT,
                        data: mt.dong
                    },
                    {
                        name: "Danh sách",
                        title: "DANH SÁCH MỨC PHÍ SỐ TIỀN THEO KỲ THU",
                        subTitles: dk,
                        columns: [
                            { header: "Khoản thu", field: "TAICHINH_CACKHOANTHU_TEN", width: 24 },
                            { header: "Mã CTĐT", field: "PHAMVIAPDUNG_MA", width: 14 },
                            { header: "Chương trình đào tạo", field: "PHAMVIAPDUNG_TEN", width: 36 },
                            { header: "Kỳ thu", field: "KYTHU", type: "number", format: "int", align: "center", width: 9 },
                            { header: "Số tiền", field: "TONGSOTIEN", type: "number", format: "int", sum: true, width: 16 },
                            { header: "Ghi chú", field: "GHICHU", width: 24 },
                            { header: "Ngày cập nhật", render: function (r) { return me.dinhNgay(me.g(r, "NGAYCAPNHATCUOI") || me.g(r, "NGAYTAO")); }, width: 16, align: "center" }
                        ],
                        data: me.dtLoc,
                        filters: [
                            { label: "Khoản thu", field: "TAICHINH_CACKHOANTHU_TEN" },
                            { label: "Chương trình đào tạo", field: "PHAMVIAPDUNG_TEN" },
                            { label: "Kỳ thu", field: "KYTHU" }
                        ]
                    }
                ]
            });
        };
        if (window.edu && edu.exporter) { run(); return; }
        // vo index.aspx chua nap exportexcel.js -> tu nap
        $.getScript("Corei/exportexcel.js?v=1.9.4.0").done(run).fail(function () { edu.system.alert("Không nạp được bộ xuất Excel", "w"); });
    },

    /*---------------- xoa ----------------*/
    xoaDaChon: function () {
        var me = this;
        var ids = Object.keys(me.chon || {});
        if (ids.length === 0) { edu.system.alert("Chọn ít nhất một bản ghi để xóa", "w"); return; }
        edu.system.confirm("Xóa " + ids.length + " mức phí đã chọn?", "w");
        $("#btnYes").click(function () {
            $("#myModalAlert").modal("hide");
            edu.system.beginLoading();
            // gui tung lo 100 id (ParamId nhan danh sach id cach nhau dau phay)
            var lo = [], loi = [], daXoa = 0;
            for (var i = 0; i < ids.length; i += 100) lo.push(ids.slice(i, i + 100));
            var buoc = function (k) {
                if (k >= lo.length) {
                    edu.system.endLoading();
                    if (loi.length) edu.system.alert("Đã xóa " + daXoa + "/" + ids.length + ". Lỗi: " + me.esc(loi.join("; ")), "w");
                    else edu.system.alert("Đã xóa " + daXoa + " bản ghi");
                    me.getList_DuLieu();
                    return;
                }
                me.goi(me.act.Xoa, { 'strId': lo[k].join(",") }, "POST", function (res) {
                    if (res.Success) daXoa += lo[k].length; else loi.push(res.Message);
                    buoc(k + 1);
                });
            };
            buoc(0);
        });
    },

    /*---------------- sua ----------------*/
    moModalSua: function (strId) {
        var me = this;
        me.strSua_Id = strId;
        me.goi(me.act.LayCT, { 'strId': strId }, "POST", function (res) {
            if (!res.Success) { edu.system.alert("Lấy chi tiết: " + res.Message, "w"); return; }
            var r = $.isArray(res.Data) ? res.Data[0] : res.Data;
            if (!r) { edu.system.alert("Không tìm thấy bản ghi (có thể đã bị xóa)", "w"); me.getList_DuLieu(); return; }
            me.rSua = r;
            var ma = me.g(r, "PHAMVIAPDUNG_MA"), ten = me.g(r, "PHAMVIAPDUNG_TEN");
            $("#txtEdit_CTDT_MPCS").val((ma ? ma + " - " : "") + ten);
            $("#dropEdit_KhoanThu_MPCS").val(me.g(r, "TAICHINH_CACKHOANTHU_ID")).trigger("change");
            $("#txtEdit_KyThu_MPCS").val(me.g(r, "KYTHU"));
            var st = me.g(r, "TONGSOTIEN");
            $("#txtEdit_SoTien_MPCS").val(st === "" ? "" : edu.util.formatCurrency(st));
            $("#txtEdit_GhiChu_MPCS").val(me.g(r, "GHICHU"));
            $("#modalSua_MPCS").modal("show");
        });
    },
    luuSua: function () {
        var me = this;
        var kt = edu.util.getValById("dropEdit_KhoanThu_MPCS");
        var ky = $.trim($("#txtEdit_KyThu_MPCS").val());
        var st = me.soTien($("#txtEdit_SoTien_MPCS").val());
        if (!kt) { edu.system.alert("Chưa chọn khoản thu", "w"); return; }
        if (!/^\d+$/.test(ky)) { edu.system.alert("Kỳ thu phải là một số (VD: 1)", "w"); return; }
        if (st === null) { edu.system.alert("Chưa nhập số tiền", "w"); return; }
        me.goi(me.act.Sua, {
            'strId': me.strSua_Id,
            'strKyThu': ky,
            'dTongSoTien': st,
            'strTaiChinh_CacKhoanThu_Id': kt,
            'strPhamViApDung_Id': me.g(me.rSua, "PHAMVIAPDUNG_ID"),
            'strGhiChu': $.trim($("#txtEdit_GhiChu_MPCS").val())
        }, "POST", function (res) {
            if (res.Success) {
                $("#modalSua_MPCS").modal("hide");
                edu.system.alert("Cập nhật thành công");
                me.getList_DuLieu();
            }
            else edu.system.alert("Lỗi: " + me.esc(res.Message), "w");
        });
    },

    /*---------------- them moi nhieu CTDT ----------------*/
    moModalThem: function () {
        var me = this;
        var kt = edu.util.getValById("dropKhoanThu_MPCS");
        if (kt) $("#dropNew_KhoanThu_MPCS").val(kt).trigger("change");
        var he = edu.util.getValById("dropHeDaoTao_MPCS"), khoa = edu.util.getValById("dropKhoaDaoTao_MPCS");
        if (he && edu.util.getValById("dropNew_HeDaoTao_MPCS") !== he) {
            $("#dropNew_HeDaoTao_MPCS").val(he);
            me.genCombo_Khoa(["dropNew_KhoaDaoTao_MPCS"], he);
        }
        if (khoa) $("#dropNew_KhoaDaoTao_MPCS").val(khoa);
        $("#modalThem_MPCS").modal("show");
        me.getList_CTDTNew();
    },
    getList_CTDTNew: function () {
        var me = this;
        var he = edu.util.getValById("dropNew_HeDaoTao_MPCS"), khoa = edu.util.getValById("dropNew_KhoaDaoTao_MPCS");
        $("#chkAllNew_MPCS").prop("checked", false);
        if (!he && !khoa) {
            me.dtCTDTNew = [];
            $("#tblNew_MPCS tbody").html('<tr><td colspan="8" class="td-center mpcs-muted">Chọn hệ / khóa đào tạo để hiện danh sách chương trình</td></tr>');
            me.capNhatSoChon();
            return;
        }
        $("#tblNew_MPCS tbody").html('<tr><td colspan="8" class="td-center mpcs-muted"><i class="fa fa-spinner fa-spin"></i> Đang tải...</td></tr>');
        me.getCTDT(he, khoa, function (data) {
            data = CoSoLoc.locCT(data, "ID"); // [15/12/2026 CMC] loc co so dao tao
            data.sort(function (a, b) { return String(me.g(a, "MACHUONGTRINH")).localeCompare(String(me.g(b, "MACHUONGTRINH"))); });
            me.dtCTDTNew = data;
            if (data.length === 0) {
                $("#tblNew_MPCS tbody").html('<tr><td colspan="8" class="td-center mpcs-muted">Không có chương trình đào tạo</td></tr>');
                me.capNhatSoChon();
                return;
            }
            var html = "";
            for (var i = 0; i < data.length; i++) {
                var r = data[i], id = me.esc(me.g(r, "ID"));
                html += '<tr data-id="' + id + '">';
                html += '<td class="td-center"><input type="checkbox" class="chkNew_MPCS" /></td>';
                html += '<td class="td-center">' + (i + 1) + '</td>';
                html += '<td>' + me.esc(me.g(r, "MACHUONGTRINH")) + '</td>';
                html += '<td>' + me.esc(me.g(r, "TENCHUONGTRINH")) + '</td>';
                html += '<td><input class="form-control txtKy" placeholder="1 / 1-3" /></td>';
                html += '<td><input class="form-control txtTien mpcs-money" /></td>';
                html += '<td><input class="form-control txtGhiChu" /></td>';
                html += '<td class="tdKq"></td>';
                html += '</tr>';
            }
            $("#tblNew_MPCS tbody").html(html);
            me.capNhatSoChon();
        });
    },
    capNhatSoChon: function () {
        var $rows = $("#tblNew_MPCS tbody tr[data-id]");
        $rows.each(function () { $(this).toggleClass("mpcs-on", $(this).find("input.chkNew_MPCS").is(":checked")); });
        var n = $rows.find("input.chkNew_MPCS:checked").length;
        $("#lblChon_MPCS").text(n ? ("Đã chọn " + n + "/" + $rows.length + " chương trình") : "");
    },
    dienNhanh: function () {
        var me = this;
        var $rows = $("#tblNew_MPCS tbody tr[data-id]").filter(function () { return $(this).find("input.chkNew_MPCS").is(":checked"); });
        if ($rows.length === 0) { edu.system.alert("Tích chọn các chương trình cần điền trước", "w"); return; }
        var ky = $.trim($("#txtFill_KyThu_MPCS").val()), tien = $.trim($("#txtFill_SoTien_MPCS").val()), gc = $.trim($("#txtFill_GhiChu_MPCS").val());
        var n = me.soTien(tien);
        $rows.each(function () {
            if (ky !== "") $(this).find(".txtKy").val(ky);
            if (n !== null) $(this).find(".txtTien").val(edu.util.formatCurrency(n));
            if (gc !== "") $(this).find(".txtGhiChu").val(gc);
        });
    },
    luuMoi: function () {
        var me = this;
        var kt = edu.util.getValById("dropNew_KhoanThu_MPCS");
        if (!kt) { edu.system.alert("Chưa chọn khoản thu", "w"); return; }
        var viec = [], loiNhap = 0;
        $("#tblNew_MPCS tbody tr[data-id]").each(function () {
            var $tr = $(this);
            if (!$tr.find("input.chkNew_MPCS").is(":checked")) return;
            $tr.find(".tdKq").html("");
            var dsKy = me.tachKy($tr.find(".txtKy").val());
            var st = me.soTien($tr.find(".txtTien").val());
            if (dsKy === null || dsKy.length === 0) { $tr.find(".tdKq").html('<span class="mpcs-err">Kỳ thu không hợp lệ</span>'); loiNhap++; return; }
            if (st === null) { $tr.find(".tdKq").html('<span class="mpcs-err">Chưa nhập số tiền</span>'); loiNhap++; return; }
            for (var k = 0; k < dsKy.length; k++) {
                viec.push({ $tr: $tr, ct: $tr.attr("data-id"), ky: dsKy[k], st: st, gc: $.trim($tr.find(".txtGhiChu").val()) });
            }
        });
        if (loiNhap > 0) { edu.system.alert("Có " + loiNhap + " dòng nhập chưa đúng (xem cột Kết quả)", "w"); return; }
        if (viec.length === 0) { edu.system.alert("Chưa tích chọn chương trình nào", "w"); return; }
        var $btn = $("#btnLuuMoi_MPCS");
        $btn.addClass("disabled");
        edu.system.beginLoading();
        var ok = 0, loi = 0, kq = {};
        var ghiKq = function (v, thanhCong, msg) {
            var key = v.ct;
            kq[key] = kq[key] || { ok: [], err: [] };
            if (thanhCong) kq[key].ok.push(v.ky); else kq[key].err.push("Kỳ " + v.ky + ": " + msg);
            var h = "";
            if (kq[key].ok.length) h += '<div class="mpcs-ok"><i class="fa fa-check"></i> Kỳ ' + me.esc(kq[key].ok.join(",")) + '</div>';
            if (kq[key].err.length) h += '<div class="mpcs-err">' + me.esc(kq[key].err.join("; ")) + '</div>';
            v.$tr.find(".tdKq").html(h);
        };
        var buoc = function (i) {
            if (i >= viec.length) {
                edu.system.endLoading();
                $btn.removeClass("disabled");
                // bo tich cac dong da luu het de tranh luu lap
                for (var key in kq) {
                    if (kq[key].err.length === 0) $("#tblNew_MPCS tbody tr[data-id='" + key + "'] input.chkNew_MPCS").prop("checked", false);
                }
                me.capNhatSoChon();
                if (loi) edu.system.alert("Đã thêm " + ok + "/" + viec.length + " bản ghi. " + loi + " bản ghi lỗi (xem cột Kết quả)", "w");
                else edu.system.alert("Đã thêm " + ok + " bản ghi");
                me.getList_DuLieu();
                return;
            }
            var v = viec[i];
            me.goi(me.act.Them, {
                'strKyThu': v.ky,
                'dTongSoTien': v.st,
                'strTaiChinh_CacKhoanThu_Id': kt,
                'strPhamViApDung_Id': v.ct,
                'strGhiChu': v.gc
            }, "POST", function (res) {
                if (res.Success) { ok++; ghiKq(v, true); }
                else { loi++; ghiKq(v, false, res.Message); }
                buoc(i + 1);
            });
        };
        buoc(0);
    }
};
