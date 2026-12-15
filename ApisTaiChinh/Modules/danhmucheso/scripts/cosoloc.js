/*----------------------------------------------
--[15/12/2026 CMC] Loc "Co so dao tao" (chon 1 / nhieu / tat ca) cho cac man khai phi theo khoa / chuong trinh dao tao.
--Khoa va CTDT cua CMC khong gan co so -> suy ra tu lop quan ly (DAOTAO_LOPQUANLY.DAOTAO_COSODAOTAO_ID):
--chon co so thi chi hien khoa / CTDT co lop thuoc co so do. Muc phi khai cho CTDT van ap cho moi co so dung chung CTDT.
--Cach dung trong init cua man hinh:
--    CoSoLoc.gan({ truoc: "dropHeDaoTao_X", khoa: ["dropKhoaDaoTao_X"], ct: ["dropChuongTrinh_X"], onChange: function () { me.getList_...(); } });
--    va truoc khi ve bang CTDT: data = CoSoLoc.locCT(data); (mac dinh truong DAOTAO_TOCHUCCHUONGTRINH_ID, khong co thi ID)
--Man danh sach sinh vien (nhom 1, v1.0.3): CoSoLoc.ganSV({ truoc: "dropKhoa_X", khoa: ["dropKhoa_X"] });
--    -> nhu gan() va tu gui strDaoTao_CoSoDaoTao_Id (id co so, cach dau phay) trong cac loi goi API co ten o ACTIONS_SV;
--       DB loc SV theo co so cua lop quan ly hien tai (AICREATE_LOC_COSO.SVThuocCoSo).
----------------------------------------------*/
var CoSoLoc = {
    ct: null,      // { TOCHUCCHUONGTRINH_ID: 1 } khi dang loc, null = tat ca
    khoa: null,    // { KHOADAOTAO_ID: 1 }
    id: "dropSearch_CoSoLoc",
    _combo: [],
    gan: function (opt) {
        var me = this;
        opt = opt || {};
        me.id = opt.id || me.id;
        me.ct = null; me.khoa = null;
        me._combo = [];
        (opt.khoa || []).forEach(function (x) { me._combo.push({ id: x, loai: "khoa" }); });
        (opt.ct || []).forEach(function (x) { me._combo.push({ id: x, loai: "ct" }); });
        if (!document.getElementById(me.id)) {
            var $ref = $("#" + opt.truoc).closest('[class*="col-"]');
            var cls = ($ref.attr("class") || "col-sm-3").replace(/\bpr0\b/g, "");
            var html = '<div class="' + cls + '"><select id="' + me.id + '" class="select-opt" style="width:100% !important" multiple="multiple"></select></div>';
            if ($ref.length) $ref.before(html);
            else $("#" + opt.truoc).before(html);
        }
        var $sel = $("#" + me.id);
        if (!$sel.hasClass("select2-hidden-accessible") && $.fn.select2) $sel.select2({ width: "100%" });
        me._combo.forEach(function (c) { me._theoDoi(c); });
        $sel.off("change.cosoloc").on("change.cosoloc", function () {
            me._tai(function () {
                me._combo.forEach(function (c) { me._apCombo(c); });
                if (typeof opt.onChange === "function") opt.onChange();
            });
        });
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.loadToCombo_data({
                        data: data.Data,
                        renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
                        renderPlace: [me.id],
                        type: "",
                        title: "Tất cả cơ sở đào tạo",
                    });
                }
                else console.log("KHCT_CoSoDaoTao/LayDanhSach: " + data.Message);
            },
            error: function (er) { console.log("KHCT_CoSoDaoTao/LayDanhSach (er): " + JSON.stringify(er)); },
            type: "GET",
            action: "KHCT_CoSoDaoTao/LayDanhSach",
            contentType: true,
            data: { 'pageIndex': 1, 'pageSize': 10000 },
            fakedb: []
        }, false, false, false, null);
    },
    //[15/12/2026 CMC] nhom 1: danh sach sinh vien -> gui co so len API
    ACTIONS_SV: [
        "SV_NGUOIHOC_01_MH/DSA4BRIPJjQuKAkuIh4ALS0P", "SV_NGUOIHOC_01_MH/DSA4BRIPJjQuKAkuIh4ALS0eBS4oFSAi",
        "TC_HoaDon/LayDSKhoanPhaiNopChuaXuat", "TC_HoaDon/LayDSKhoanDaNopChuaXuatHoaDon", "TC_HoaDon/LayDSKhoanDaNopDaXuatHoaDon",
        "TC_HoaDon/SinhHoaDonTuDongTheoLo", "TC_HoaDon/SinhPhieuThuTuDongTheoLo_PN",
        "TC_MienToanBo/LayDanhSach", "TC_MienMotPhan/LayDanhSach",
        "TC_DoiTuong_MienGiam/LayDanhSach", "TC_DoiTuong_MienGiam/LayDSTaiChinh_NguoiHoc_Mien",
        "TC_NguoiHoc_SoThang/LayDanhSach", "TC_NguoiHoc_SoThang/LayDSTaiChinh_NH_SoThang",
        "TC_SoTienMien/LayDanhSach", "TC_SoTienMien/LayDSTaiChinh_NH_SoTienMien",
        "TC_ThongKe/LayDSCongNo_", "TC_ThongTinChung/LayDSCacKhoanThuQuaPos"
    ],
    ganSV: function (opt) {
        this.gan(opt);
        this._hook();
    },
    _hook: function () {
        if (edu.system.__cosoLocHook) return;
        var goc = edu.system.makeRequest;
        edu.system.makeRequest = function (params) {
            try {
                if (params && params.action && params.data && typeof params.data === "object"
                    && params.data.strDaoTao_CoSoDaoTao_Id === undefined
                    && document.getElementById(CoSoLoc.id)
                    && CoSoLoc.ACTIONS_SV.some(function (a) { return params.action.indexOf(a) === 0; })) {
                    params.data.strDaoTao_CoSoDaoTao_Id = CoSoLoc.giaTri();
                }
            } catch (e) { }
            return goc.apply(this, arguments);
        };
        edu.system.__cosoLocHook = true;
    },
    giaTri: function () {
        return edu.util.getValById(this.id) || "";
    },
    //lay lop quan ly theo co so -> tap CTDT / khoa
    _tai: function (cb) {
        var me = this;
        var strCoSo = me.giaTri();
        if (!strCoSo) { me.ct = null; me.khoa = null; cb(); return; }
        edu.system.makeRequest({
            success: function (data) {
                var ct = {}, khoa = {};
                if (data.Success) {
                    (data.Data || []).forEach(function (r) {
                        if (r.DAOTAO_TOCHUCCHUONGTRINH_ID) ct[r.DAOTAO_TOCHUCCHUONGTRINH_ID] = 1;
                        if (r.DAOTAO_KHOADAOTAO_ID) khoa[r.DAOTAO_KHOADAOTAO_ID] = 1;
                    });
                }
                else console.log("CoSoLoc lop quan ly: " + data.Message);
                me.ct = ct; me.khoa = khoa;
                cb();
            },
            error: function (er) { console.log("CoSoLoc lop quan ly (er): " + JSON.stringify(er)); me.ct = null; me.khoa = null; cb(); },
            type: "POST",
            action: "KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eDS4xEDQgLw04",
            contentType: true,
            data: {
                'action': 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eDS4xEDQgLw04',
                'func': 'pkg_kehoach_thongtin.LayDSKS_DaoTao_LopQuanLy',
                'iM': edu.system.iM,
                'strDaoTao_CoSoDaoTao_Id': strCoSo,
                'strDaoTao_HeDaoTao_Id': '', 'strDaoTao_KhoaDaoTao_Id': '', 'strDaoTao_Nganh_Id': '',
                'strDaoTao_LoaiLop_Id': '', 'strDaoTao_ToChucCT_Id': '',
                'strNguoiThucHien_Id': edu.system.userId, 'strTuKhoa': '',
                'pageIndex': 1, 'pageSize': 1000000
            },
            fakedb: []
        }, false, false, false, null);
    },
    //loc mang du lieu theo CTDT (truong mac dinh ID)
    locCT: function (data, field) {
        var me = this;
        if (!me.ct || !data) return data;
        //mac dinh: DAOTAO_TOCHUCCHUONGTRINH_ID, roi PHAMVIAPDUNG_ID, roi ID
        return data.filter(function (r) { return me.ct[field ? r[field] : (r.DAOTAO_TOCHUCCHUONGTRINH_ID || r.PHAMVIAPDUNG_ID || r.ID)]; });
    },
    locKhoa: function (data, field) {
        var me = this;
        if (!me.khoa || !data) return data;
        return data.filter(function (r) { return me.khoa[field ? r[field] : (r.DAOTAO_KHOADAOTAO_ID || r.ID)]; });
    },
    //combo khoa / CTDT: an option khong thuoc co so (cat vao c.an), bo loc thi tra lai dung vi tri; man hinh ve lai combo thi ap lai
    _theoDoi: function (c) {
        var me = this;
        var el = document.getElementById(c.id);
        if (!el || c.el === el) return;
        c.el = el;
        c.an = [];
        new MutationObserver(function () {
            if (c.dangAp || c.el !== el) return;
            c.an = []; //man hinh vua ve lai danh sach day du
            me._apCombo(c);
        }).observe(el, { childList: true });
    },
    _apCombo: function (c) {
        var me = this;
        me._theoDoi(c);
        var el = c.el;
        if (!el || !document.body.contains(el)) return;
        var tap = c.loai === "khoa" ? me.khoa : me.ct;
        c.dangAp = true;
        var giu = $(el).val();
        //tra lai cac option da an
        (c.an || []).sort(function (a, b) { return a.idx - b.idx; }).forEach(function (x) {
            var trung = false;
            for (var i = 0; i < el.options.length; i++) if (el.options[i].value === x.opt.value) { trung = true; break; }
            if (trung) return;
            var truoc = el.options[x.idx];
            if (truoc) el.insertBefore(x.opt, truoc); else el.appendChild(x.opt);
        });
        c.an = [];
        if (tap) {
            var ds = Array.prototype.slice.call(el.options);
            ds.forEach(function (o, idx) {
                var v = o.value;
                if (v && v !== "SELECTALL" && !tap[v]) { c.an.push({ opt: o, idx: idx }); el.removeChild(o); }
            });
        }
        $(el).val(giu);
        setTimeout(function () { c.dangAp = false; }, 0);
    }
};
