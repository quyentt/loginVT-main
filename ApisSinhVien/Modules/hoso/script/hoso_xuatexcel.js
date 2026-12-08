/*----------------------------------------------
--Author: Claude
--Date of created: 01/12/2026
--Discription: Màn "Hồ sơ sinh viên" (hoso_danhsach) - nút Xuất Excel thông tin sinh viên đầy đủ trường
--  [2026-12-08] CMC: package bản CMC trả thêm nhóm Định hướng (chuyên ngành) SV đăng ký -> thêm cột + bỏ cột trống; tự nạp exportexcel.js nếu shell chưa có.
--  (cùng bố cục file "THÔNG TIN SINH VIÊN": cá nhân, CCCD, hộ khẩu, xét tuyển, bố, mẹ, trúng tuyển).
--  Dùng chuẩn xuất Excel chung edu.exporter.attachTable (Corei/exportexcel.js) ở chế độ fetchAll:
--    nút chuẩn, thẻ "Đã nhận lệnh" khi nạp, hộp thoại xuất có lọc thêm + lưu ý, dòng điều kiện lọc, chân trang ngày/người xuất.
--  Nạp đủ danh sách (không phân trang) theo ô tìm kiếm bên trái (từ khóa, hệ, khóa, chương trình, lớp).
--  API: SV_AICreate_XuatHoSo_MH = AICREATE_XUAT_HOSOSV.LayDSXuatHoSoSinhVien (chỉ đọc).
----------------------------------------------*/
function HoSoXuatExcel() { }
HoSoXuatExcel.prototype = {
    ACTION: 'SV_AICreate_XuatHoSo_MH/DSA4BRIZNCA1CS4SLhIoLykXKCQv',
    FUNC: 'AICREATE_XUAT_HOSOSV.LayDSXuatHoSoSinhVien',
    O_LOC: [
        { label: "Hệ đào tạo", id: "dropSearch_HeDaoTao" },
        { label: "Khóa đào tạo", id: "dropSearch_KhoaDaoTao" },
        { label: "Chương trình", id: "dropSearch_ChuongTrinhDaoTao" },
        { label: "Lớp", id: "dropSearch_LopQuanLy" }
    ],

    init: function (daThuNap) {
        var me = this;
        if (!edu.exporter || !edu.exporter.attachTable) {
            // [2026-12-08] Shell chưa nạp bộ xuất chuẩn (vd indexi.aspx của trường chưa có thẻ script) -> tự nạp 1 lần
            if (!daThuNap) {
                $.ajax({ url: "Corei/exportexcel.js?v=" + Date.now(), dataType: "script", cache: true })
                    .always(function () { me.init(true); });
                return;
            }
            $("#zoneXuatExcelDSSV_HoSo").html('<a class="btn btn-success w-100 ml-0 disabled" title="Trang chưa nạp Corei/exportexcel.js - tải lại trang (Ctrl+F5)"><i class="fa fa-file-excel-o"></i> Xuất Excel</a>');
            return;
        }
        var cfg = {
            table: "DSSV_HoSo",
            append: "#zoneXuatExcelDSSV_HoSo",
            label: "Xuất Excel",
            fileName: "ThongTinSinhVien",
            title: "THÔNG TIN SINH VIÊN",
            subTitles: function () {
                var s = $.trim($("#txtSearchDSSV_TuKhoa").val() || "");
                return s ? ["Từ khóa: " + s] : [];
            },
            filters: [me.O_LOC],
            fetchAll: function () { return me.napDuLieu(); },
            notice: function (rows) {
                return me.coLoc() ? "" : "Chưa chọn điều kiện lọc ở ô tìm kiếm: file gồm TOÀN BỘ " + rows.length + " sinh viên. Có thể lọc thêm theo hệ / khóa / lớp ngay dưới đây.";
            },
            extraFilters: function () {
                var arr = [
                    { label: "Hệ đào tạo", field: "HE_DAOTAO", from: "dropSearch_HeDaoTao" },
                    { label: "Khóa đào tạo", field: "KHOA_DAOTAO", from: "dropSearch_KhoaDaoTao" },
                    { label: "Lớp", field: "LOP_QUANLY", from: "dropSearch_LopQuanLy" },
                    { label: "Giới tính", field: "GIOITINH" }
                ];
                if (me.coDinhHuong()) arr.splice(3, 0, { label: "Định hướng (chuyên ngành)", field: "DINHHUONG_TEN" });
                return arr;
            }
        };
        // [2026-12-08] Cột tính lúc xuất (sau khi nạp dữ liệu): bản CMC có nhóm "Định hướng" và bỏ các cột trống toàn bộ
        Object.defineProperty(cfg, "columns", { get: function () { return me.cotXuat(); } });
        edu.exporter.attachTable(cfg);
        // Nút chuẩn chèn vào khung bên trái: giãn hết chiều ngang như nút Tìm kiếm
        $("#zoneXuatExcelDSSV_HoSo .btnEduExp").addClass("w-100 ml-0").css("margin-left", 0)
            .attr("title", "Xuất Excel đầy đủ thông tin sinh viên theo điều kiện tìm kiếm (toàn bộ danh sách, không chỉ trang đang xem)");
    },

    coLoc: function () {
        var me = this;
        if ($.trim($("#txtSearchDSSV_TuKhoa").val() || "")) return true;
        for (var i = 0; i < me.O_LOC.length; i++) if (edu.util.getValById(me.O_LOC[i].id)) return true;
        return false;
    },

    // Nạp toàn bộ danh sách theo ô tìm kiếm -> Promise<mảng dòng>
    napDuLieu: function () {
        var me = this;
        return new Promise(function (resolve, reject) {
            var obj = {
                'action': me.ACTION,
                'func': me.FUNC,
                'iM': edu.system.iM,
                'strTuKhoa': $.trim($("#txtSearchDSSV_TuKhoa").val() || ""),
                'strHeDaoTao_Id': edu.util.getValById("dropSearch_HeDaoTao"),
                'strKhoaDaoTao_Id': edu.util.getValById("dropSearch_KhoaDaoTao"),
                'strChuongTrinh_Id': edu.util.getValById("dropSearch_ChuongTrinhDaoTao"),
                'strLopQuanLy_Id': edu.util.getValById("dropSearch_LopQuanLy"),
                'strNguoiThucHien_Id': edu.system.userId,
                'strChucNang_Id': edu.system.strChucNang_Id
            };
            edu.system.makeRequest({
                success: function (data) {
                    if (!data.Success) { reject(new Error(data.Message || "API trả lỗi")); return; }
                    me._rows = me.chuanHoa(data.Data || []);
                    resolve(me._rows);
                },
                error: function (er) { reject(new Error(er && er.statusText ? er.statusText : JSON.stringify(er))); },
                type: 'POST',
                action: obj.action,
                contentType: true,
                data: obj,
                fakedb: []
            }, false, false, false, null);
        });
    },

    // Điểm lưu dạng chữ ở nguồn -> đổi sang số để Excel tính được (không phải số thì giữ nguyên)
    chuanHoa: function (dt) {
        var arrSo = ["DIEM_MON1", "DIEM_MON2", "DIEM_MON3", "DIEM_UT_KHUVUC", "DIEM_UT_DOITUONG", "TONG_DIEM_XT"];
        dt.forEach(function (r) {
            arrSo.forEach(function (k) {
                var v = r[k];
                if (v === null || v === undefined || v === "") return;
                var n = parseFloat(String(v).replace(",", "."));
                r[k] = isNaN(n) ? v : n;
            });
        });
        return dt;
    },

    // Dữ liệu có nhóm Định hướng (package bản CMC trả cột DINHHUONG_TEN)
    coDinhHuong: function () {
        var r = this._rows || [];
        return r.length > 0 && Object.prototype.hasOwnProperty.call(r[0], "DINHHUONG_TEN");
    },

    cotXuat: function () {
        var me = this, arr = me.cot();
        if (!me.coDinhHuong()) return arr;              // bản Đông Á: giữ nguyên bộ cột cũ
        var G_LOP = "Lớp hiện tại", G_DH = "Định hướng (chuyên ngành) đăng ký";
        // Mã SV lên đầu (bản CMC không có nhóm trúng tuyển)
        var iMa = arr.findIndex(function (c) { return c.field === "MASO"; });
        if (iMa >= 0) arr.unshift({ header: "Mã sinh viên", field: "MASO", align: "center" }), arr.splice(iMa + 1, 1);
        var i = arr.findIndex(function (c) { return c.field === "KHOA_DAOTAO"; });
        arr.splice(i, 0, { header: "Chương trình đào tạo", field: "CHUONGTRINH_TEN", group: G_LOP });
        arr.push(
            { header: "Mã định hướng", field: "DINHHUONG_MA", group: G_DH, align: "center" },
            { header: "Tên định hướng", field: "DINHHUONG_TEN", group: G_DH },
            { header: "Tên tiếng Anh", field: "DINHHUONG_TENTA", group: G_DH },
            { header: "Số quyết định", field: "DINHHUONG_SOQD", group: G_DH },
            { header: "Ngày quyết định", field: "DINHHUONG_NGAYQD", group: G_DH, align: "center" }
        );
        // Bỏ cột không có giá trị ở dòng nào (bản CMC không có thông tin xét tuyển / trúng tuyển)
        var rows = me._rows || [];
        return arr.filter(function (c) {
            for (var k = 0; k < rows.length; k++) {
                var v = rows[k][c.field];
                if (v !== null && v !== undefined && String(v).trim() !== "") return true;
            }
            return false;
        });
    },

    cot: function () {
        var G_CCCD = "Số CCCD/Hộ chiếu", G_HK = "Hộ khẩu thường trú", G_XT = "Thông tin xét tuyển",
            G_BO = "Thông tin về Bố", G_ME = "Thông tin về Mẹ", G_TT = "Thông tin trúng tuyển", G_LOP = "Lớp hiện tại";
        return [
            { header: "Họ đệm", field: "HODEM" },
            { header: "Tên", field: "TEN" },
            { header: "Ngày sinh", field: "NGAYSINH", align: "center" },
            { header: "Giới tính", field: "GIOITINH", align: "center" },
            { header: "Dân tộc", field: "DANTOC" },
            { header: "Tôn giáo", field: "TONGIAO" },
            { header: "Quốc tịch", field: "QUOCTICH" },
            { header: "Điện thoại", field: "DIENTHOAI" },
            { header: "Email", field: "EMAIL" },
            { header: "Nơi sinh", field: "NOISINH" },
            { header: "Số CCCD/Hộ chiếu", field: "CCCD", group: G_CCCD },
            { header: "Ngày cấp", field: "CCCD_NGAYCAP", group: G_CCCD, align: "center" },
            { header: "Nơi cấp", field: "CCCD_NOICAP", group: G_CCCD },
            { header: "Tỉnh/thành phố thường trú", field: "HK_TINH", group: G_HK },
            { header: "Xã/Phường thường trú", field: "HK_XA", group: G_HK },
            { header: "Số Nhà/Thôn/Xóm", field: "HK_CHITIET", group: G_HK },
            { header: "Phương thức xét tuyển", field: "PT_XETTUYEN", group: G_XT },
            { header: "Đối tượng tuyển sinh", field: "DOITUONG_TUYENSINH", group: G_XT },
            { header: "Đối tượng ưu tiên", field: "DOITUONG_UUTIEN", group: G_XT },
            { header: "Khu vực ưu tiên", field: "KHUVUC_UUTIEN", group: G_XT },
            { header: "Mã tỉnh lớp 12", field: "MATINH_LOP12", group: G_XT, align: "center" },
            { header: "Mã trường lớp 12", field: "MATRUONG_LOP12", group: G_XT, align: "center" },
            { header: "Tên trường lớp 12", field: "TENTRUONG_LOP12", group: G_XT },
            { header: "Học lực/Kết quả học tập lớp 12", field: "HOCLUC_LOP12", group: G_XT, align: "center" },
            { header: "Hạnh kiểm/Kết quả rèn luyện lớp 12", field: "HANHKIEM_LOP12", group: G_XT, align: "center" },
            { header: "Năm tốt nghiệp", field: "NAM_TOTNGHIEP", group: G_XT, align: "center" },
            { header: "Tổ hợp môn trúng tuyển", field: "TOHOP_TRUNGTUYEN", group: G_XT, align: "center" },
            { header: "Điểm môn 1", field: "DIEM_MON1", group: G_XT, type: "number", format: "dec2" },
            { header: "Điểm môn 2", field: "DIEM_MON2", group: G_XT, type: "number", format: "dec2" },
            { header: "Điểm môn 3", field: "DIEM_MON3", group: G_XT, type: "number", format: "dec2" },
            { header: "Điểm ưu tiên khu vực", field: "DIEM_UT_KHUVUC", group: G_XT, type: "number", format: "dec2" },
            { header: "Điểm ưu tiên đối tượng", field: "DIEM_UT_DOITUONG", group: G_XT, type: "number", format: "dec2" },
            { header: "Tổng điểm xét tuyển", field: "TONG_DIEM_XT", group: G_XT, type: "number", format: "dec2" },
            { header: "Họ và tên", field: "BO_HOTEN", group: G_BO },
            { header: "Năm sinh", field: "BO_NAMSINH", group: G_BO, align: "center" },
            { header: "Nơi ở hiện nay", field: "BO_NOIO", group: G_BO },
            { header: "Số điện thoại liên hệ", field: "BO_DIENTHOAI", group: G_BO },
            { header: "Họ và tên", field: "ME_HOTEN", group: G_ME },
            { header: "Năm sinh", field: "ME_NAMSINH", group: G_ME, align: "center" },
            { header: "Nơi ở hiện nay", field: "ME_NOIO", group: G_ME },
            { header: "Số điện thoại liên hệ", field: "ME_DIENTHOAI", group: G_ME },
            { header: "Số quyết định trúng tuyển", field: "SOQD_TRUNGTUYEN", group: G_TT },
            { header: "Ngày ban hành quyết định trúng tuyển", field: "NGAY_QD_TRUNGTUYEN", group: G_TT, align: "center" },
            { header: "Mã Sinh viên", field: "MASO", group: G_TT, align: "center" },
            { header: "Lớp", field: "LOP_QUANLY", group: G_LOP },
            { header: "Khóa đào tạo", field: "KHOA_DAOTAO", group: G_LOP },
            { header: "Hệ đào tạo", field: "HE_DAOTAO", group: G_LOP }
        ];
    }
};
(function () {
    var o = new HoSoXuatExcel();
    o.init();
    window.HoSoXuatExcel_obj = o;
})();
