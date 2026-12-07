/*----------------------------------------------
--Màn: Sổ liên lạc điện tử (Mẫu số 08) — Cổng cán bộ
--Date of created: 07/12/2026
--Note: Bộ lọc Hệ → Khóa → Ngành (CTĐT) → Lớp, Học kỳ, Học phần dùng các hàm đã có
--      (giống ApisCongCanBo/Modules/nhapdiem/script/inbangdiem.js):
--      KHCT_ThongTin/LayDSDaoTao_HeDaoTaoQuyen, LayDSKS_DaoTao_KhoaDaoTaoQuyen,
--      KHCT_Quyen_ThongTin/LayDSKS_DaoTao_ToChucCTQuyen, LayDSKS_DaoTao_LopQuanLyQuyen,
--      edu.system.getList_ThoiGianDaoTao, edu.system.getList_HocPhan (theo CTĐT).
--      Nội dung các tab vẫn là mẫu tĩnh; bộ lọc chỉ điền thông tin bìa / thẻ bên phải.
----------------------------------------------*/
function SoLienLac() { };
SoLienLac.prototype = {
    dtHeDaoTao: [],
    dtKhoaDaoTao: [],
    dtChuongTrinh: [],
    dtLop: [],
    dtThoiGian: [],

    init: function () {
        var me = this;
        me.getList_HeDaoTao();
        me.getList_KhoaDaoTao();
        me.getList_ChuongTrinhDaoTao();
        me.getList_LopQuanLy();
        me.getList_ThoiGianDaoTao();
        me.getList_HocPhan();

        $("#dropSearch_HeDaoTao").on("change", function () {
            me.getList_KhoaDaoTao();
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.getList_HocPhan();
            me.hienThongTin();
        });
        $("#dropSearch_KhoaDaoTao").on("change", function () {
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.getList_HocPhan();
            me.hienThongTin();
        });
        $("#dropSearch_Nganh").on("change", function () {
            me.getList_LopQuanLy();
            me.getList_HocPhan();
            me.hienThongTin();
        });
        $("#dropSearch_Lop").on("change", function () {
            me.chonTheoLop();
            me.hienThongTin();
        });
        $("#dropSearch_HocKy, #dropSearch_HocPhan").on("change", function () {
            me.hienThongTin();
        });
        me.hienThongTin();
    },

    /*------------------------------------------
    --Lấy dữ liệu bộ lọc (theo quyền người dùng)
    -------------------------------------------*/
    goiDanhSach: function (obj_list, callback) {
        obj_list.strNguoiThucHien_Id = edu.system.userId;
        obj_list.strChucNang_Id = edu.system.strChucNang_Id;
        obj_list.pageIndex = 1;
        obj_list.pageSize = 1000000;
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    callback(data.Data || []);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                    callback([]);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
                callback([]);
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_HeDaoTao: function () {
        var me = this;
        me.goiDanhSach({
            'action': 'KHCT_ThongTin/LayDSDaoTao_HeDaoTaoQuyen',
            'type': 'GET',
            'strTuKhoa': '',
            'strDaoTao_KhoaQuanLy_Id': '',
            'strDaoTao_HinhThucDaoTao_Id': '',
            'strDaoTao_BacDaoTao_Id': ''
        }, function (data) {
            me.dtHeDaoTao = data;
            me.genCombo(data, "dropSearch_HeDaoTao", "TENHEDAOTAO", "Chọn hệ đào tạo");
        });
    },
    getList_KhoaDaoTao: function () {
        var me = this;
        me.goiDanhSach({
            'action': 'KHCT_ThongTin/LayDSKS_DaoTao_KhoaDaoTaoQuyen',
            'type': 'GET',
            'strTuKhoa': '',
            'strDaoTao_KhoaQuanLy_Id': '',
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_CoSoDaoTao_Id': '',
            'strNguoiTao_Id': ''
        }, function (data) {
            me.dtKhoaDaoTao = data;
            me.genCombo(data, "dropSearch_KhoaDaoTao", "TENKHOA", "Chọn khóa");
        });
    },
    getList_ChuongTrinhDaoTao: function () {
        var me = this;
        me.goiDanhSach({
            'action': 'KHCT_Quyen_ThongTin/LayDSKS_DaoTao_ToChucCTQuyen',
            'type': 'GET',
            'strTuKhoa': '',
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao'),
            'strDaoTao_N_CN_Id': '',
            'strDaoTao_KhoaQuanLy_Id': '',
            'strDaoTao_ToChucCT_Cha_Id': ''
        }, function (data) {
            me.dtChuongTrinh = data;
            me.genCombo(data, "dropSearch_Nganh", "TENCHUONGTRINH", "Chọn ngành");
        });
    },
    getList_LopQuanLy: function () {
        var me = this;
        me.goiDanhSach({
            'action': 'KHCT_Quyen_ThongTin/LayDSKS_DaoTao_LopQuanLyQuyen',
            'type': 'GET',
            'strTuKhoa': '',
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_CoSoDaoTao_Id': '',
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao'),
            'strDaoTao_Nganh_Id': '',
            'strDaoTao_LoaiLop_Id': '',
            'strDaoTao_ToChucCT_Id': edu.util.getValById('dropSearch_Nganh'),
            'strDaoTao_KhoaQuanLy_Id': '',
            'strNhomlop_Id': ''
        }, function (data) {
            me.dtLop = data;
            me.genCombo(data, "dropSearch_Lop", "TEN", "Chọn lớp");
        });
    },
    getList_ThoiGianDaoTao: function () {
        var me = this;
        edu.system.getList_ThoiGianDaoTao({
            strNam_Id: "",
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 100000
        }, "", "", function (data) {
            me.dtThoiGian = data || [];
            me.genCombo(me.dtThoiGian, "dropSearch_HocKy", "DAOTAO_THOIGIANDAOTAO", "Chọn học kỳ");
        });
    },
    getList_HocPhan: function () {
        var me = this;
        var strChuongTrinh_Id = edu.util.getValById('dropSearch_Nganh');
        if (!strChuongTrinh_Id) {
            me.genCombo([], "dropSearch_HocPhan", "TEN", "Chọn học phần");
            return;
        }
        edu.system.getList_HocPhan({
            strChuongTrinh_Id: strChuongTrinh_Id,
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 100000
        }, "", "", function (data) {
            me.genCombo(data || [], "dropSearch_HocPhan", "TEN", "Chọn học phần", function (nRow, aData) {
                return (aData.MA ? aData.MA + " - " : "") + (aData.TEN || "");
            });
        });
    },

    /*------------------------------------------
    --Đổ combo: giữ giá trị đang chọn nếu vẫn còn, không phát "change" để khỏi gọi lặp
    -------------------------------------------*/
    genCombo: function (data, strZone, strName, strTitle, fRender) {
        var strCu = $("#" + strZone).val();
        var renderInfor = { id: "ID", parentId: "", name: strName, code: "", avatar: "" };
        if (fRender) renderInfor.mRender = fRender;
        edu.system.loadToCombo_data({
            data: data,
            renderInfor: renderInfor,
            renderPlace: [strZone],
            type: "",
            title: strTitle
        });
        var bConLai = strCu && data.some(function (e) { return e.ID === strCu; });
        $("#" + strZone).val(bConLai ? strCu : "");
        this.hienThongTin();
    },

    // Chọn lớp trước khi chọn hệ/khóa/ngành: tự điền các ô cha nếu lớp có sẵn ID
    chonTheoLop: function () {
        var me = this;
        var aLop = me.dtLop.find(function (e) { return e.ID === edu.util.getValById('dropSearch_Lop'); });
        if (!aLop) return;
        var dat = function (strZone, strId) {
            if (strId && !$("#" + strZone).val() && $("#" + strZone + " option[value='" + strId + "']").length) $("#" + strZone).val(strId);
        };
        dat("dropSearch_HeDaoTao", aLop.DAOTAO_HEDAOTAO_ID);
        dat("dropSearch_KhoaDaoTao", aLop.DAOTAO_KHOADAOTAO_ID);
        var strNganhCu = $("#dropSearch_Nganh").val();
        dat("dropSearch_Nganh", aLop.DAOTAO_TOCHUCCHUONGTRINH_ID || aLop.DAOTAO_TOCHUCCT_ID);
        if ($("#dropSearch_Nganh").val() !== strNganhCu) me.getList_HocPhan();
    },

    /*------------------------------------------
    --Điền thông tin bìa, bìa lót, thẻ bên phải theo bộ lọc
    -------------------------------------------*/
    textCombo: function (strZone) {
        return $("#" + strZone).val() ? $.trim($("#" + strZone + " option:selected").text()) : "";
    },
    hienThongTin: function () {
        var me = this;
        var strHe = me.textCombo("dropSearch_HeDaoTao");
        var strKhoa = me.textCombo("dropSearch_KhoaDaoTao");
        var strNganh = me.textCombo("dropSearch_Nganh");
        var strLop = me.textCombo("dropSearch_Lop");
        var strHocKy = me.textCombo("dropSearch_HocKy");

        $("#lblBia_Lop, #lblBiaLot_Lop, #lblThe_Lop, #lblTheLot_Lop").html(edu.util.returnEmpty(strLop));
        $("#lblBia_Khoa, #lblBiaLot_Khoa, #lblThe_Khoa, #lblTheLot_Khoa").html(edu.util.returnEmpty(strKhoa));
        $("#lblBia_TrinhDo, #lblBiaLot_TrinhDo, #lblThe_TrinhDo, #lblTheLot_TrinhDo").html(edu.util.returnEmpty(strHe));
        $("#lblBia_Nghe, #lblBiaLot_Nghe, #lblThe_Nghe, #lblTheLot_Nghe").html(edu.util.returnEmpty(strNganh));

        // Học kỳ dạng "2024-2025 - Học kỳ II": tách năm học và học kỳ
        var strNamHoc = "", strKy = strHocKy;
        var m = /^(\d{4}\s*-\s*\d{4})\s*-?\s*(.*)$/.exec(strHocKy);
        if (m) { strNamHoc = m[1]; strKy = m[2]; }
        $("#lblBiaLot_HocKy, #lblTheLot_HocKy").html(edu.util.returnEmpty(strKy));
        $("#lblBiaLot_NamHoc, #lblTheLot_NamHoc").html(edu.util.returnEmpty(strNamHoc));
        // Chưa có nguồn dữ liệu: thời gian đào tạo, từ năm / đến năm, niên khóa -> để trống thay vì số mẫu
        $("#lblBia_ThoiGianDaoTao, #lblBia_TuNam, #lblBia_DenNam, #lblThe_ThoiGian, #lblThe_NienKhoa").html("");
    }
};
