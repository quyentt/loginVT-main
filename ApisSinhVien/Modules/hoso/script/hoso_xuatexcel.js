/*----------------------------------------------
--Author: Claude
--Date of created: 01/12/2026
--Discription: Màn "Hồ sơ sinh viên" (hoso_danhsach) - nút Xuất Excel thông tin sinh viên đầy đủ trường
--  (cùng bố cục file "THÔNG TIN SINH VIÊN": cá nhân, CCCD, hộ khẩu, xét tuyển, bố, mẹ, trúng tuyển).
--  Lọc theo đúng ô tìm kiếm bên trái (từ khóa, hệ, khóa, chương trình, lớp) - không phân trang.
--  API: SV_AICreate_XuatHoSo_MH = AICREATE_XUAT_HOSOSV.LayDSXuatHoSoSinhVien (chỉ đọc).
--  Xuất file: edu.exporter (Corei/exportexcel.js), tạo .xlsx ngay trên trình duyệt.
----------------------------------------------*/
function HoSoXuatExcel() { }
HoSoXuatExcel.prototype = {
    ACTION: 'SV_AICreate_XuatHoSo_MH/DSA4BRIZNCA1CS4SLhIoLykXKCQv',
    FUNC: 'AICREATE_XUAT_HOSOSV.LayDSXuatHoSoSinhVien',
    bDangXuat: false,

    init: function () {
        var me = this;
        $(document).off("click.hosoXuatExcel", "#btnXuatExcelDSSV_HoSo")
            .on("click.hosoXuatExcel", "#btnXuatExcelDSSV_HoSo", function (e) {
                e.preventDefault();
                me.xuat();
            });
    },

    // Mô tả điều kiện lọc đang chọn (đưa vào dòng phụ đề của file)
    moTaLoc: function () {
        var arr = [];
        var tuKhoa = $.trim($("#txtSearchDSSV_TuKhoa").val() || "");
        if (tuKhoa) arr.push("Từ khóa: " + tuKhoa);
        var loc = [
            { label: "Hệ đào tạo", id: "dropSearch_HeDaoTao" },
            { label: "Khóa đào tạo", id: "dropSearch_KhoaDaoTao" },
            { label: "Chương trình", id: "dropSearch_ChuongTrinhDaoTao" },
            { label: "Lớp", id: "dropSearch_LopQuanLy" }
        ];
        if (edu.exporter && edu.exporter.filterText) {
            var s = edu.exporter.filterText(loc);
            if (s) arr.push(s);
        }
        return arr.length ? arr : ["Toàn bộ sinh viên"];
    },

    xuat: function () {
        var me = this;
        if (me.bDangXuat) return;
        if (!edu.exporter || !edu.exporter.exportData) {
            edu.system.alert("Trang chưa nạp bộ xuất Excel (Corei/exportexcel.js). Vui lòng tải lại trang (Ctrl+F5).", "w");
            return;
        }
        var bLoc = !!($.trim($("#txtSearchDSSV_TuKhoa").val() || "") || edu.util.getValById("dropSearch_HeDaoTao")
            || edu.util.getValById("dropSearch_KhoaDaoTao") || edu.util.getValById("dropSearch_ChuongTrinhDaoTao")
            || edu.util.getValById("dropSearch_LopQuanLy"));
        var strHoi = bLoc
            ? "Xuất Excel thông tin sinh viên theo điều kiện tìm kiếm đang chọn?"
            : "Chưa chọn điều kiện lọc: sẽ xuất TOÀN BỘ sinh viên (có thể mất khoảng 1 phút). Tiếp tục?";
        edu.system.confirm(strHoi);
        $("#btnYes").off("click.hosoXuatExcel").on("click.hosoXuatExcel", function () {
            me.taiDuLieu();
        });
    },

    taiDuLieu: function () {
        var me = this;
        var $btn = $("#btnXuatExcelDSSV_HoSo");
        var strNhan = $btn.html();
        me.bDangXuat = true;
        $btn.addClass("disabled").html('<i class="fa fa-spinner fa-spin"></i> Đang lấy dữ liệu...');
        var fnXong = function () {
            me.bDangXuat = false;
            $btn.removeClass("disabled").html(strNhan);
        };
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
                fnXong();
                if (!data.Success) {
                    edu.system.alert("Lỗi lấy dữ liệu xuất: " + data.Message, "w");
                    return;
                }
                var dt = data.Data || [];
                if (!dt.length) {
                    edu.system.alert("Không có sinh viên nào theo điều kiện đang chọn.", "w");
                    return;
                }
                me.taoFile(dt);
            },
            error: function (er) {
                fnXong();
                edu.system.alert("Lỗi lấy dữ liệu xuất (er): " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj.action,
            contentType: true,
            data: obj,
            fakedb: []
        }, false, false, false, null);
    },

    taoFile: function (dt) {
        var me = this;
        var G_CCCD = "Số CCCD/Hộ chiếu", G_HK = "Hộ khẩu thường trú", G_XT = "Thông tin xét tuyển",
            G_BO = "Thông tin về Bố", G_ME = "Thông tin về Mẹ", G_TT = "Thông tin trúng tuyển", G_LOP = "Lớp hiện tại";
        var columns = [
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
            { header: "Mã tỉnh lớp 12", field: "MATINH_LOP12", group: G_XT },
            { header: "Mã trường lớp 12", field: "MATRUONG_LOP12", group: G_XT },
            { header: "Tên trường lớp 12", field: "TENTRUONG_LOP12", group: G_XT },
            { header: "Học lực/Kết quả học tập lớp 12", field: "HOCLUC_LOP12", group: G_XT, align: "center" },
            { header: "Hạnh kiểm/Kết quả rèn luyện lớp 12", field: "HANHKIEM_LOP12", group: G_XT, align: "center" },
            { header: "Năm tốt nghiệp", field: "NAM_TOTNGHIEP", group: G_XT, align: "center" },
            { header: "Tổ hợp môn trúng tuyển", field: "TOHOP_TRUNGTUYEN", group: G_XT, align: "center" },
            { header: "Điểm môn 1", field: "DIEM_MON1", group: G_XT, type: "number" },
            { header: "Điểm môn 2", field: "DIEM_MON2", group: G_XT, type: "number" },
            { header: "Điểm môn 3", field: "DIEM_MON3", group: G_XT, type: "number" },
            { header: "Điểm ưu tiên khu vực", field: "DIEM_UT_KHUVUC", group: G_XT, type: "number" },
            { header: "Điểm ưu tiên đối tượng", field: "DIEM_UT_DOITUONG", group: G_XT, type: "number" },
            { header: "Tổng điểm xét tuyển", field: "TONG_DIEM_XT", group: G_XT, type: "number" },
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
            { header: "Mã Sinh viên", field: "MASO", group: G_TT },
            { header: "Lớp", field: "LOP_QUANLY", group: G_LOP },
            { header: "Khóa đào tạo", field: "KHOA_DAOTAO", group: G_LOP },
            { header: "Hệ đào tạo", field: "HE_DAOTAO", group: G_LOP }
        ];
        // Điểm lưu dạng chữ ở nguồn -> đổi sang số để Excel tính được (giữ trống nếu không phải số)
        dt.forEach(function (r) {
            ["DIEM_MON1", "DIEM_MON2", "DIEM_MON3", "DIEM_UT_KHUVUC", "DIEM_UT_DOITUONG", "TONG_DIEM_XT"].forEach(function (k) {
                var v = r[k];
                if (v === null || v === undefined || v === "") return;
                var n = parseFloat(String(v).replace(",", "."));
                r[k] = isNaN(n) ? v : n;
            });
        });
        edu.exporter.exportData({
            fileName: "ThongTinSinhVien",
            name: "Thông tin sinh viên",
            title: "THÔNG TIN SINH VIÊN",
            subTitles: me.moTaLoc(),
            columns: columns,
            data: dt
        });
    }
};
(function () {
    var o = new HoSoXuatExcel();
    o.init();
    if (window.main_doc) main_doc.HoSoXuatExcel = o;
})();
