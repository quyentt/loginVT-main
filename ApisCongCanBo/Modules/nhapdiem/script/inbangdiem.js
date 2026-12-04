/*----------------------------------------------
--Author: Văn Hiệp
--Phone: 
--Date of created: 
--Input: 
--Output:
--Note:
----------------------------------------------*/
function InBangDiem() { };
InBangDiem.prototype = {
    dtQuyetDinh: [],
    strQuyetDinh_Id: '',
    arrNhanSu_Id: [],
    arrSinhVien_Id: [],
    arrSinhVien: [],
    dtSinhVien: [],
    strPhamViMa: '',
    strSinhVien_Id: '',
    strDaoTao_LopQuanLy_Id: [],
    strView: 'DSSV', // view đang hiện: 'DSSV' (danh sách sinh viên) | 'NOMON' (danh sách còn nợ môn) | 'KQHT' (kết quả học tập theo phạm vi)

    init: function () {
        var me = this;
        main_doc.ChuongTrinh.strHead = $("#tblHocPhan thead").html();
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        edu.system.page_load();
        edu.system.pageSize_default = 10;
        edu.system.loadToCombo_DanhMucDuLieu("QLSV.TRANGTHAI", "", "", me.genList_TrangThaiSV);
        edu.system.loadToCombo_DanhMucDuLieu("DIEM.PHAMVITONGHOPDIEM", "", "", function (data) {
            var obj = {
                data: data,
                renderInfor: {
                    id: "ID",
                    parentId: "",
                    name: "TEN",
                    code: "MA",
                    avatar: "MA"
                },
                renderPlace: ["dropPhanViTongHop"],
                type: "",
                title: "Chọn phạm vi",
            }
            edu.system.loadToCombo_data(obj);
        });

        me.getList_KhoaQuanLy();
        //me.getList_HeDaoTao();
        //me.getList_KhoaDaoTao();
        //me.getList_ChuongTrinhDaoTao();
        //me.getList_LopQuanLy();
        me.getList_LoaiXet();
        me.getList_KeHoach();
        me.getList_ThoiGianDaoTao();
        me.getList_NamNhapHoc();
        //me.getList_HinhThuc();
        //me.getList_LoaiQuyetDinh();

        // Tìm kiếm / đổi bộ lọc: nạp lại đúng view đang xem (đang ở "Danh sách còn nợ môn" thì nạp lại nợ môn, không nhảy về DSSV)
        $("#btnSearch").click(function (e) {
            me.reload_DanhSach();
        });
        $("#txtSearch_QD").keypress(function (e) {
            if (e.which === 13) {
                me.reload_DanhSach();
            }
        });
        $(".btnClose").click(function () {
            me.toggle_form();
        });
        $(".btnAdd").click(function () {
            me.rewrite();
            me.toggle_edit();
        });
        $("#btnSave_QuyetDinh").click(function (e) {
            var valid = edu.util.validInputForm(me.arrValid);

            if (valid) {
                me.save_QuyetDinh();
            }
        });
        $("[id$=chkSelectAll_QuyetDinh]").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblSinhVien" });
        });

        $("#tblSinhVien").delegate('.btnEdit', 'click', function (e) {
            var strId = this.id;
            me.toggle_edit()
            strId = edu.util.cutPrefixId(/edit/g, strId);
            edu.util.setOne_BgRow(strId, "tblQuyetDinh");
            if (edu.util.checkValue(strId)) {
                var data = edu.util.objGetDataInData(strId, me.dtQuyetDinh, "ID")[0];
                me.viewEdit_QuyetDinh(data);
            }
            else {
                edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"));
            }
        });
        $("#tblSinhVien").delegate('.btnViewBangDiem', 'click', function (e) {
            var strId = this.id;
            $("#myModal_Diem").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $("#lblSinhVienDiem").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_KetQuaHocTap(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblSinhVien").delegate('.btnViewBangDiemTheoKhoi', 'click', function (e) {
            var strId = this.id;
            $("#myModal_TichLuyTheoKhoi").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $("#lblSinhVienDiem2").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_TichLuyTheoKhoi(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });

        $("#tblSinhVien").delegate('.btnDetail_XemThongTinAll', 'click', function (e) {
            var strId = this.id;
            $("#myModalXemThongTinAll").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $("#lblSinhVienDiem5").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me["strHSSV_Id"] = data.QLSV_NGUOIHOC_ID;

            me.getList_KhoanPhaiNop();
            me.getList_KhoanDaNop();
            me.getList_KhoanDuocMien();
            me.getList_KhoanDaRut();
            me.getList_NoChungCacKhoan();
            me.getList_NoRiengTungKhoan();
            me.getList_DuChungCacKhoan();
            me.getList_DuRiengCacKhoan();

        });

        $("#tblSinhVien").delegate('.btnViewKetQuaDangKy', 'click', function (e) {
            var strId = this.id;
            $("#myModal_KetQuaDangKy").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            $("#lblSinhVienDiem3").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_ThoiGianDangKy(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblSinhVien").delegate('.btnViewKetQuaDangKyCaLop', 'click', function (e) {
            var strId = this.id;
            $("#modal_ketquadkcalop").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            //me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            $("#lblLopKetQua").html('Lớp ' + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_KHOADAOTAO_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_CHUONGTRINH_TEN))
            me.getList_KetQuaHocKy(data);
            $("#lblHocKyKetQua").html("");

        });
        $("#tblSinhVien").delegate('.btnViewTongNoPhi', 'click', function (e) {
            var strId = this.id;
            $("#myModal_No").modal("show");
            me.getList_NoPhi(strId);

        });
        $("#tblSinhVien").delegate('.btnViewChuongTrinh', 'click', function (e) {
            var strId = this.id;
            $("#modal_cthoc").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            main_doc.ChuongTrinh.strSinhVien_Id = me.strSinhVien_Id;
            main_doc.ChuongTrinh.init();
            $(".lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO))
            //me.getList_KetQuaHocKy(data);
            //$("#lblHocKyKetQua").html("");

        });

        $("#tblSinhVien").delegate('.btnDetail_LichHoc', 'click', function (e) {
            var strId = this.id;
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            me.strSinhVien_Id = data.QLSV_NGUOIHOC_ID;
            me["strSinhVien"] = data.QLSV_NGUOIHOC_MASO + " - " + data.QLSV_NGUOIHOC_HODEM + " " + data.QLSV_NGUOIHOC_TEN;
            console.log(11111);
            $("#lblSinhVienDiem6").html(me["strSinhVien"]);
            //edu.system.beginLoadings();
            $("#myModalLichHoc").modal("show");
            edu.system.loadPage($("#zoneLichHoc"), "/modules/nhapdiem/html/lichhoc.html", null, function () {
                //edu.system.endLoadings();
            }, "ApisCongCanBo");
        });
        $("#tblDiemSinhVien").delegate('.btnEdit', 'click', function (e) {
            var strId = this.id;
            $("#myModal").modal("show");
            me.getList_DiemThanhPhan(strId);

        });

        $("#tblSinhVien").delegate('.btnHocPhanNo', 'click', function (e) {
            var strId = this.id;
            $("#myModalHPNo").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $(".lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_HocPhanChuaQua(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblSinhVien").delegate('.btnXuLyHocVu', 'click', function (e) {
            var strId = this.id;
            $("#myModalXuLyHocVu").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $(".lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_CanhBao(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });
        $("#tblSinhVien").delegate('.btnViewDiemRenLuyen', 'click', function (e) {
            var strId = this.id;
            $("#myModalDiemRenLuyen").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $(".lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN));
            me.getList_DiemRenLuyen(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);
        });
        $("#tblSinhVien").delegate('.btnQuyetDinh', 'click', function (e) {
            var strId = this.id;
            $("#myModalQuyetDinh").modal("show");
            var data = me.dtQuyetDinh.find(e => e.ID == strId);
            $(".lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(data.DAOTAO_LOPQUANLY_TEN))
            me.getList_QuaTrinhQuyetDinh(data.QLSV_NGUOIHOC_ID, data.DAOTAO_TOCHUCCHUONGTRINH_ID);

        });

        $('#dropSearch_KhoaQuanLy_QD').on('select2:select', function (e) {
            me.getList_HeDaoTao();
            me.getList_KhoaDaoTao();
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.reload_DanhSach();
        });
        $('#dropSearch_HeDaoTao_QD').on('select2:select', function (e) {

            me.getList_KhoaDaoTao();
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.resetCombobox(this);
            me.reload_DanhSach();
        });
        $('#dropSearch_KhoaDaoTao_QD').on('select2:select', function (e) {

            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
            me.reload_DanhSach();
            me.resetCombobox(this);
        });
        $('#dropSearch_ChuongTrinh_QD').on('select2:select', function (e) {

            me.getList_LopQuanLy();
            me.reload_DanhSach();
            me.resetCombobox(this);
        });
        $('#dropSearch_Lop_QD').on('select2:select', function (e) {

            me.reload_DanhSach();
            var x = $(this).val();
            me.resetCombobox(this);
        });

        $('#dropSearch_LoaiXet').on('select2:select', function (e) {
            me.getList_KeHoach();
        });

        // Hộp "Tổng điểm" (modal Chi tiết điểm trung bình): đổi phạm vi (Toàn khóa / Năm học / Học kỳ) và đổi năm học / học kỳ cụ thể
        $('#selTongDiem_PhamVi').on('change', function () {
            me.genCombo_TongDiemKy();
            me.render_TongDiem();
        });
        $('#selTongDiem_Ky').on('change', function () {
            me.render_TongDiem();
        });

        $('#dropSearch_ThoiGianDangKy').on('select2:select', function (e) {
            me.getList_KetQuaDangKy(me.strSinhVien_Id);
        });
        $("#main-content-wrapper").delegate(".ckbDSTrangThaiSV_QD_ALL", "click", function (e) {

            var checked_status = this.checked;
            $(".ckbDSTrangThaiSV_QD").each(function () {
                this.checked = checked_status;
            });
        });

        $("#dropPhanViTongHop").on("change", function () {
            var strMa = $("#dropPhanViTongHop option:selected").attr("id");
            me.strPhamViMa = strMa;
            edu.util.toggle_overide("zonePhamVi", "zone_" + strMa);
            me._capNhatNhan_KQHT();
        });
        edu.system.getList_MauImport("zonebtnSVQD", function (addKeyValue) {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblSinhVien", "checkX");
            var obj_list = {
                'strTuKhoa': edu.util.getValById('txtSearch_QD'),
                'strNamNhapHoc': edu.util.getValById('txtAAAA'),
                'strKhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
                'strHeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
                'strKhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
                'strChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh_QD'),
                'strLopQuanLy_Id': edu.util.getValById('dropSearch_Lop_QD'),
                'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_QD').toString(),
                'strTN_KeHoach_Id': edu.util.getValById('dropSearch_KeHoachXet'),
                'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
            };
            addKeyValue("strPhamViTongHopDiem_Id", edu.util.getValById('dropPhanViTongHop'));
            addKeyValue("strDaoTao_ThoiGianDaoTao_Id", edu.util.getValCombo('dropPhanViTongHop_' + main_doc.InBangDiem.strPhamViMa));
            for (var x in obj_list) {
                addKeyValue(x, obj_list[x]);
            }
            arrChecked_Id.forEach(e => {
                addKeyValue('strQlsv_NguoiHoc_Id', e);
            })
            //console.log(obj_list);
            //return false;
        });


        $("#tblHocKy_KetQua").delegate('.btnEdit', 'click', function (e) {
            var strId = this.id;
            //me.toggle_edit()
            strId = edu.util.cutPrefixId(/edit/g, strId);
            edu.util.setOne_BgRow(strId, "tblHocKy_KetQua");
            if (edu.util.checkValue(strId)) {
                me.strDaoTao_ThoiGianDaoTao_Id = strId;
                //var data = edu.util.objGetDataInData(strId, me.dtQuyetDinh, "ID")[0];
                //me.viewEdit_QuyetDinh(data);
                me.getList_HocPhanDangKy();
                $("#lblHocKyKetQua").html($("#tblHocKy_KetQua tbody tr[id=" + strId + "] td:eq(1)").html());
            }
            else {
                edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"));
            }
        });

        const colors = ["#ffffff", "#faebd7"]; // Mảng màu
        let colorIndex = 0; // Chỉ số màu trong mảng

        $("#tblTongHopDiemHP tbody tr").each(function () {
            const td = $(this).find("td[rowspan]");
            if (td.length > 0) {
                const rowspan = parseInt(td.attr("rowspan")) || 1; // Lấy số rowspan
                const bgColor = colors[colorIndex % colors.length]; // Chọn màu

                // Đặt màu cho chính thẻ <tr>
                $(this).css("background-color", bgColor);

                // Đặt màu cho các hàng tiếp theo
                let nextRow = $(this).next();
                for (let i = 1; i < rowspan; i++) {
                    nextRow.css("background-color", bgColor);
                    nextRow = nextRow.next(); // Chuyển sang hàng tiếp theo
                }

                colorIndex++; // Chuyển sang màu tiếp theo trong mảng
            }
        });

        $("#tblLop_KetQua").delegate('.btnDSBuoiHoc', 'click', function (e) {
            var strId = this.id.split('_');
            $("#myModalBuoiHoc").modal("show");
            me.getList_BuoiHoc(strId[1], strId[2]); 
        });


        $("#btnTongHopDuLieu").click(function (e) {
            me.getList_TongHopDuLieu();
        });
        // "Danh sách còn nợ môn": chuyển sang view nợ môn (thay chỗ danh sách SV) + nạp dữ liệu
        $("#btnSearchSinhVienNoMon").click(function (e) {
            me.getList_SinhVienNoMon();
        });
        $("#btnQuayLai_DSSV").click(function (e) {
            me.showView('DSSV');
        });
        $("#btnXuatExcel_NoMon").click(function (e) {
            me.exportExcel_NoMon();
        });
        // "Kết quả học tập theo Học kỳ / Năm học / Toàn khóa": View 3 thay chỗ danh sách SV
        $("#btnKetQuaHocTap_IBD").click(function (e) {
            me.open_KQHT();
        });
        $("#btnQuayLai_DSSV_KQHT").click(function (e) {
            me.showView('DSSV');
        });
        $("#btnXuatExcel_KQHT").click(function (e) {
            me.exportExcel_KQHT();
        });
        me._capNhatNhan_KQHT();
        var tTimNhanh = null;
        $("#txtTimNhanh_NoMon").on("input", function () {
            clearTimeout(tTimNhanh);
            tTimNhanh = setTimeout(function () { me.applyTimNhanh_NoMon(); }, 200);
        });
        // Nạp sẵn bộ xuất Excel chung (index.aspx chưa nạp Corei/exportexcel.js) để lần bấm đầu không phải chờ
        me._ensureExporter();

        // Filter client-side: chỉ SV có Tài chính (TONGNOPHI) > 0
        $("#chkFilterCongNo").on("change", function () {
            me.applyFilter_CongNo();
        });

        // Nút Xuất Excel + Ctrl+G shortcut theo dữ liệu hiển thị (đã filter)
        $("#btnXuatExcel_DSSV").click(function () {
            me.exportExcel_DSSinhVien();
        });
        $(document).off('keydown.inbangdiem_export').on('keydown.inbangdiem_export', function (e) {
            if (!$("#tblSinhVien").length) return;
            if ((e.ctrlKey || e.metaKey) && (e.key === 'g' || e.key === 'G' || e.which === 71)) {
                e.preventDefault();
                e.stopPropagation();
                if (me.strView === 'NOMON') me.exportExcel_NoMon();
                else if (me.strView === 'KQHT') me.exportExcel_KQHT();
                else me.exportExcel_DSSinhVien();
            }
        });

        // ===== Gửi Email (theo pattern sinhviennotien) =====
        $("#btnGuiEmail_IBD").click(function (e) {
            e.stopImmediatePropagation();
            me.openModal_ChonPhamVi_Email();
        });
        $("#btnPhamVi_DaChon_IBD").click(function (e) {
            e.stopImmediatePropagation();
            $("#myModalChonPhamVi_IBD").modal('hide');
            me.openModal_GuiEmail_IBD('daChon');
        });
        $("#btnPhamVi_TatCa_IBD").click(function (e) {
            e.stopImmediatePropagation();
            $("#myModalChonPhamVi_IBD").modal('hide');
            me.openModal_GuiEmail_IBD('tatCa');
        });
        $("#btnConfirmGuiEmail_IBD").click(function (e) {
            e.stopImmediatePropagation();
            me.send_Email_KetQuaHocTap();
        });
        $(document).delegate("#dropPageSize_GuiEmail_IBD", "change", function (e) {
            e.stopImmediatePropagation();
            me.iPageSizePreview_IBD = parseInt(this.value, 10) || 100;
            me.iCurrentPagePreview_IBD = 1;
            me.renderPreviewPage_IBD();
        });
        $(document).delegate(".btnPrevPagePreview_IBD", "click", function (e) {
            e.stopImmediatePropagation();
            if ($(this).prop('disabled')) return;
            var iPage = parseInt($(this).attr('data-page'), 10);
            if (!isNaN(iPage)) {
                me.iCurrentPagePreview_IBD = iPage;
                me.renderPreviewPage_IBD();
            }
        });
    },
    rewrite: function () {
        //reset id
        var me = this;
        me.strQuyetDinh_Id = "";
        me.arrSinhVien_Id = [];
        me.arrSinhVien = [];
        var arrId = ["txtQuyetDinh_Ten", "dropQuyetDinh_Loai", "txtQuyetDinh_So",
            "txtQuyetDinh_Ngay", "txtQuyetDinh_NgayHieuLuc", "txtQuyetDinh_NgayKetThuc",
            "dropThoiGianDaoTao_QD", "txQuyetDinh_MoTa", "dropQuyetDinh_Cap",
            "txtQuyetDinh_NguoiKy", "txtQuyetDinh_ChuKy", "dropHinhThuc"];
        edu.util.resetValByArrId(arrId);
        edu.system.viewFiles("txtQuyetDinh_File", "");
        $("#tblInput_DTSV_SinhVien tbody").html("");
    },
    toggle_form: function () {
        //edu.util.toggle_overide("zone-bus", "zonebatdau");
        //this.getList_SinhVien();
    },
    toggle_edit: function () {
        //edu.util.toggle_overide("zone-bus", "zoneEdit");
        $("#toanbo").modal("show");
    },
    resetCombobox: function (point) {
        var x = $(point).val();
        if (x.length == 2) {
            if (x[0] == "") {
                $(point).val(x[1]).trigger("change");
            }
        }
    },

    getList_HeDaoTao: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_ThongTin/LayDSDaoTao_HeDaoTaoQuyen',
            'type': 'GET',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
            'strDaoTao_HinhThucDaoTao_Id': edu.util.getValById('dropAAAA'),
            'strDaoTao_BacDaoTao_Id': edu.util.getValById('dropAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_HeDaoTao(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_KhoaDaoTao: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_ThongTin/LayDSKS_DaoTao_KhoaDaoTaoQuyen',
            'type': 'GET',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strDaoTao_CoSoDaoTao_Id': edu.util.getValById('dropAAAA'),
            'strNguoiTao_Id': edu.util.getValById('dropAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_KhoaDaoTao(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_ChuongTrinhDaoTao: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_Quyen_ThongTin/LayDSKS_DaoTao_ToChucCTQuyen',
            'type': 'GET',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
            'strDaoTao_N_CN_Id': edu.util.getValById('dropAAAA'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
            'strDaoTao_ToChucCT_Cha_Id': edu.util.getValById('dropAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_ChuongTrinhDaoTao(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_LopQuanLy: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_Quyen_ThongTin/LayDSKS_DaoTao_LopQuanLyQuyen',
            'type': 'GET',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strDaoTao_CoSoDaoTao_Id': edu.util.getValById('dropAAAA'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
            'strDaoTao_Nganh_Id': edu.util.getValById('dropAAAA'),
            'strDaoTao_LoaiLop_Id': edu.util.getValById('dropAAAA'),
            'strDaoTao_ToChucCT_Id': edu.util.getValById('dropSearch_ChuongTrinh_QD'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy_QD'),
            'strNhomlop_Id': edu.util.getValById('dropAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_LopQuanLy(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_ThoiGianDaoTao: function () {
        var me = this;
        var objList = {
            strNam_Id: "",
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 100000,
        };
        edu.system.getList_ThoiGianDaoTao(objList, "", "", me.cbGenCombo_ThoiGianDaoTao);
    },
    getList_NamNhapHoc: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_NamNhapHoc/LayDanhSach',

            'strNguoiThucHien_Id': '',
        }
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_NamNhapHoc(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_KhoaQuanLy: function () {
        var me = this;
        var obj_list = {
            'action': 'KHCT_Quyen_ThongTin/LayDSKhoaQuanLyPhanQuyen',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_KhoaQuanLy(json);
                } else {
                    edu.system.alert("Lỗi: " + data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    cbGenCombo_HeDaoTao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENHEDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_HeDaoTao_QD"],
            type: "",
            title: "Tất cả hệ đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_HeDaoTao_QD").val("").trigger("change");
    },
    cbGenCombo_KhoaDaoTao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENKHOA",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_KhoaDaoTao_QD"],
            type: "",
            title: "Tất cả khóa đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_KhoaDaoTao_QD").val("").trigger("change");
    },
    cbGenCombo_ChuongTrinhDaoTao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENCHUONGTRINH",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_ChuongTrinh_QD"],
            type: "",
            title: "Tất cả chương trình đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_ChuongTrinh_QD").val("").trigger("change");
    },
    cbGenCombo_LopQuanLy: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_Lop_QD"],
            type: "",
            title: "Tất cả lớp",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_Lop_QD").val("").trigger("change");
    },
    cbGenCombo_ThoiGianDaoTao: function (data) {
        var me = main_doc.InBangDiem;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "DAOTAO_THOIGIANDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_ThoiGianDaoTao_QD"],
            type: "",
            title: "Tất cả học kỳ",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_ThoiGianDaoTao_QD").val("").trigger("change");
        me.cbGenCombo_ThoiGianDaoTao_input(data);
    },
    cbGenCombo_ThoiGianDaoTao_input: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "DAOTAO_THOIGIANDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropThoiGianDaoTao_QD", "dropPhanViTongHop_HOCKY", "dropPhanViTongHop_NHIEUKY", "dropPhanViTongHop_DOTHOC"],
            type: "",
            title: "Chọn học kỳ",
        }
        edu.system.loadToCombo_data(obj);
    },

    genList_TrangThaiSV: function (data) {
        var me = this;
        main_doc.InBangDiem.dtTrangThai = data;
        var row = '';
        row += '<div class="col-12 col-md-4 col-lg-2">';
        row += '<div class="form-check">';
        row += '<input class="form-check-input pointer ckbDSTrangThaiSV_QD_ALL" type="checkbox" value="" checked="checked" \>';
        row += '<label class="form-check-label pointer">';
        row += 'Tất cả';
        row += '</label>';
        row += '</div>';
        row += '</div>';
        for (var i = 0; i < data.length; i++) {
            row += '<div class="col-12 col-md-4 col-lg-2">';
            row += '<div class="form-check">';
            row += '<input checked="checked" class="form-check-input ckbDSTrangThaiSV_QD pointer" type="checkbox" value="" id="' + data[i].ID + '" \>';
            row += '<label class="form-check-label pointer" for="' + data[i].ID + '">';
            row += data[i].TEN;
            row += '</label>';
            row += '</div>';
            row += '</div>';
        }
        $("#DSTrangThaiSV_QD").html(row);
    },
    cbGenCombo_NamNhapHoc: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "NAMNHAPHOC",
                parentId: "",
                name: "NAMNHAPHOC",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_NamNhapHoc_QD", "dropPhanViTongHop_NAMHOC"],
            type: "",
            title: "Tất cả năm nhập học",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_NguoiThu_QD").val("").trigger("change");
    },
    cbGenCombo_KhoaQuanLy: function (data) {
        var me = this;
        //var obj = {
        //    data: data,
        //    renderInfor: {
        //        id: "ID",
        //        parentId: "",
        //        name: "TEN",
        //        code: "",
        //        avatar: ""
        //    },
        //    renderPlace: ["dropSearch_KhoaQuanLy_QD"],
        //    type: "",
        //    title: "Tất cả khoa quản lý",
        //}
        //edu.system.loadToCombo_data(obj);
        ////$("#dropSearch_KhoaQuanLy_QD").select2();
        //if (data.length != 1) $("#dropSearch_NguoiThu_QD").val("").trigger("change");
        var html = "";
        // [2026-12-01] Được phân quyền > 1 khoa thì thêm "Tất cả khoa quản lý" (value rỗng) để xem / xuất toàn trường 1 lần.
        // Khi lọc danh sách SV, KQHT, nợ môn: gửi danh sách Id các khoa được phân quyền (_khoaQuanLy_Loc), KHÔNG gửi rỗng -> không vượt phân quyền khoa.
        me.strDSKhoaPhanQuyen = (data || []).map(function (e) { return e.ID; }).join(",");
        if (data.length > 1) html += '<option value="">Tất cả khoa quản lý</option>';
        data.forEach(e => {
            html += '<option value="'+ e.ID +'" name="undefined"> '+ e.TEN +'</option>'
        })
        $("#dropSearch_KhoaQuanLy_QD").html(html);
        // Mặc định vẫn là khoa đầu như cũ: chọn khoa TRƯỚC rồi mới phát select2:select (nạp danh sách), nếu không lần nạp đầu lấy nhầm "Tất cả"
        if (data.length > 1) $("#dropSearch_KhoaQuanLy_QD").val(data[0].ID).trigger("change");
        $("#dropSearch_KhoaQuanLy_QD").trigger({ type: 'select2:select' });
    },
    // Giá trị khoa để lọc: chọn 1 khoa -> Id khoa đó; chọn "Tất cả khoa quản lý" -> các Id khoa được phân quyền, cách nhau dấu phẩy
    // (pkg_diem_baocao.LayDanhSachHoSoNhieuNganh / LayDanhSachNoMon nhận nhiều Id).
    _khoaQuanLy_Loc: function () {
        return edu.util.getValById('dropSearch_KhoaQuanLy_QD') || this.strDSKhoaPhanQuyen || "";
    },

    // Tham số API danh sách SV (chưa có trang) — dùng chung cho nạp từng trang và Xuất Excel toàn bộ
    _req_DSSV: function () {
        return {
            'action': 'D_BaoCao_MH/DSA4BSAvKRIgIikJLhIuDykoJDQPJiAvKQPP',
            'func': 'pkg_diem_baocao.LayDanhSachHoSoNhieuNganh',
            'iM': edu.system.iM,
            'strTuKhoa': edu.util.getValById('txtSearch_QD'),
            'strNamNhapHoc': edu.util.getValById('txtAAAA'),
            'strKhoaQuanLy_Id': this._khoaQuanLy_Loc(),
            'strHeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
            'strChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh_QD'),
            'strLopQuanLy_Id': edu.util.getValById('dropSearch_Lop_QD'),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_QD').toString(),
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strTN_KeHoach_Id': edu.util.getValById('dropSearch_KeHoachXet'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
    },

    getList_SinhVien: function (strDanhSach_Id) {
        var me = this;
        me.showView('DSSV');
        var obj_save = me._req_DSSV();
        // Giữ điều kiện của lần nạp gần nhất: Xuất Excel nạp lại TOÀN BỘ đúng điều kiện đang hiển thị (không đọc lại ô lọc lúc bấm)
        me.objLoc_DSSV = $.extend({}, obj_save);
        me.snapLoc_DSSV = me._snapLoc();
        obj_save.pageIndex = edu.system.pageIndex_default;
        obj_save.pageSize = edu.system.pageSize_default;
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data || [];
                    // Lưu raw để filter client-side (nợ tài chính) không mất data gốc
                    me.dtQuyetDinh_Raw = dtReRult;
                    me.iPagerRaw = data.Pager;
                    var filtered = me._filterByCongNo(dtReRult);
                    me.dtQuyetDinh = filtered;
                    me.genTable_QuyetDinh(filtered, data.Pager);
                    if ($("#chkFilterCongNo").is(":checked")) {
                        $("#lblSinhVien_Tong").html(filtered.length + ' / ' + dtReRult.length + ' (trang này)');
                    }
                }
                else {
                    edu.system.alert(data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    /*------------------------------------------
    --Discription: Filter client-side: chỉ giữ SV có TONGNOPHI > 0 khi checkbox bật
    -------------------------------------------*/
    _filterByCongNo: function (data) {
        if (!$("#chkFilterCongNo").is(":checked")) return data || [];
        return (data || []).filter(function (e) {
            var no = Number(e.TONGNOPHI) || 0;
            return no > 0;
        });
    },

    applyFilter_CongNo: function () {
        var me = this;
        var raw = me.dtQuyetDinh_Raw || [];
        var filtered = me._filterByCongNo(raw);
        me.dtQuyetDinh = filtered;
        me.genTable_QuyetDinh(filtered, me.iPagerRaw);
        // Ghi đè badge để phản ánh số dòng đang hiển thị sau filter (trên trang hiện tại)
        if ($("#chkFilterCongNo").is(":checked")) {
            $("#lblSinhVien_Tong").html(filtered.length + ' / ' + (raw.length || 0) + ' (trang này)');
        } else {
            $("#lblSinhVien_Tong").html(me.iPagerRaw);
        }
    },

    /*------------------------------------------
    --Discription: Xuất Excel danh sách sinh viên qua chuẩn chung edu.exporter (cùng hộp thoại với "Danh sách còn nợ môn"):
    --  nạp lại TOÀN BỘ danh sách theo điều kiện của lần tìm kiếm gần nhất (không chỉ trang đang xem) rồi hỏi trước khi xuất,
    --  LỌC THÊM KHI XUẤT: Tài chính (còn nợ / không nợ), Trạng thái, Hệ, Khóa, Chương trình, Lớp + ô từ khóa chung;
    --  mặc định tích sẵn theo bộ lọc ngoài màn hình ("Chỉ SV còn nợ tài chính" -> tích sẵn "Còn nợ tài chính").
    -------------------------------------------*/
    exportExcel_DSSinhVien: function () {
        var me = this;
        if (!me.objLoc_DSSV) {
            edu.system.alert('Không có dữ liệu để xuất. Vui lòng tìm kiếm trước.', 'w');
            return;
        }
        if (me._bNapXuat_DSSV) return;  // đang nạp toàn bộ: bỏ qua các lần bấm thêm (mỗi lần = 1 lần nạp lại + 1 hộp thoại)
        me._ensureExporter(function (exp) {
            me._napToanBo_DSSV(function (rows, iTong) {
                if (!rows.length) {
                    edu.system.alert('Không có sinh viên nào theo điều kiện tìm kiếm hiện tại.', 'w');
                    return;
                }
                exp.exportWithConfirm(me._optsExport_DSSV(rows, iTong));
            });
        });
    },
    // Nạp toàn bộ danh sách (cùng API, cùng điều kiện, pageSize lớn). Giữ kết quả 5 phút: mở lại hộp thoại không nạp lại;
    // bấm Tìm kiếm / đổi bộ lọc (reload_DanhSach) thì bỏ.
    _napToanBo_DSSV: function (cb) {
        var me = this;
        var strKhoa = JSON.stringify(me.objLoc_DSSV);
        var c = me._cacheXuat_DSSV;
        if (c && c.key === strKhoa && Date.now() - c.at < 5 * 60 * 1000) { cb(c.rows, c.iTong); return; }
        var obj_save = $.extend({}, me.objLoc_DSSV, { 'pageIndex': 1, 'pageSize': 1000000 });
        me._bNapXuat_DSSV = true;
        edu.system.makeRequest({
            success: function (data) {
                me._bNapXuat_DSSV = false;
                if (data.Success) {
                    var rows = data.Data || [];
                    var iTong = parseInt(data.Pager, 10) || rows.length;
                    me._cacheXuat_DSSV = { key: strKhoa, rows: rows, iTong: iTong, at: Date.now() };
                    cb(rows, iTong);
                }
                else {
                    edu.system.alert("Xuất Excel danh sách sinh viên: " + data.Message, "w");
                }
            },
            error: function (er) {
                me._bNapXuat_DSSV = false;
                edu.system.alert("Xuất Excel danh sách sinh viên (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    _optsExport_DSSV: function (rows, iTong) {
        var me = this;
        var snap = me.snapLoc_DSSV || { sel: {}, parts: [], trangThai: [] };
        var CON_NO = "Còn nợ tài chính", KHONG_NO = "Không nợ";
        return {
            fileName: "DSSV_InBangDiem",
            title: "DANH SÁCH SINH VIÊN",
            subTitles: snap.parts.length ? [snap.parts.join("; ")] : [],
            // Máy chủ trả thiếu so với tổng số (giới hạn số dòng phía BE) thì báo rõ, không giả vờ xuất đủ
            notice: rows.length < iTong ? ("Máy chủ chỉ trả " + rows.length.toLocaleString("vi-VN") + " / " + iTong.toLocaleString("vi-VN")
                + " sinh viên — file sẽ thiếu. Hãy thu hẹp điều kiện tìm kiếm rồi xuất lại.") : "",
            columns: [
                { header: "Mã số", field: "QLSV_NGUOIHOC_MASO" },
                { header: "Họ đệm", field: "QLSV_NGUOIHOC_HODEM" },
                { header: "Tên", field: "QLSV_NGUOIHOC_TEN" },
                { header: "Ngày sinh", field: "QLSV_NGUOIHOC_NGAYSINH", align: "center" },
                { header: "Trạng thái", field: "QLSV_TRANGTHAINGUOIHOC_TEN" },
                { header: "Tài chính (còn nợ)", field: "TONGNOPHI", type: "number", format: "int", sum: true },
                { header: "Lớp", field: "DAOTAO_LOPQUANLY_TEN" },
                { header: "Chương trình", field: "DAOTAO_CHUONGTRINH_TEN" },
                { header: "Khóa", field: "DAOTAO_KHOADAOTAO_TEN" },
                { header: "Hệ", field: "DAOTAO_HEDAOTAO_TEN" },
                { header: "ĐTBTL Hệ 4", field: "DTBTICHLUYHE4TOANKHOA", type: "number", align: "center" },
                { header: "ĐTBTL Hệ 10", field: "DTBTICHLUYHE10TOANKHOA", type: "number", align: "center" },
                { header: "Số TCTL", field: "SOTCTICHLUYTOANKHOA", align: "center" }
            ],
            data: rows,
            filters: [
                { label: "Tài chính", get: function (r) { return (Number(r.TONGNOPHI) || 0) > 0 ? CON_NO : KHONG_NO; }, selected: $("#chkFilterCongNo").is(":checked") ? [CON_NO] : [] },
                { label: "Trạng thái", field: "QLSV_TRANGTHAINGUOIHOC_TEN", selected: snap.trangThai || [] },
                { label: "Hệ đào tạo", field: "DAOTAO_HEDAOTAO_TEN", selected: snap.sel.dropSearch_HeDaoTao_QD || [] },
                { label: "Khóa", field: "DAOTAO_KHOADAOTAO_TEN", selected: snap.sel.dropSearch_KhoaDaoTao_QD || [] },
                { label: "Chương trình", field: "DAOTAO_CHUONGTRINH_TEN", selected: snap.sel.dropSearch_ChuongTrinh_QD || [] },
                { label: "Lớp", field: "DAOTAO_LOPQUANLY_TEN", selected: snap.sel.dropSearch_Lop_QD || [] }
            ]
        };
    },

    /* CŨ (SheetJS nạp CDN, chỉ xuất TRANG ĐANG XEM) — thay bằng exportExcel_DSSinhVien ở trên (edu.exporter, xuất toàn bộ).
       Giữ lại để mở lại khi cần.
    exportExcel_DSSinhVien_SheetJS: function () {
        var me = this;
        if (typeof XLSX === 'undefined') {
            edu.system.alert('Thư viện Excel chưa load xong. Vui lòng thử lại sau vài giây.', 'w');
            return;
        }
        var data = me.dtQuyetDinh || [];
        if (!data.length) {
            edu.system.alert('Không có dữ liệu để xuất. Vui lòng tìm kiếm trước.', 'w');
            return;
        }
        if (data.length > 5000) {
            if (!confirm('Bạn sắp xuất ' + data.length.toLocaleString('vi-VN') + ' dòng dữ liệu. Quá trình có thể mất vài giây và sử dụng nhiều RAM. Tiếp tục?')) {
                return;
            }
        }
        var v = edu.util.returnEmpty;
        var rows = data.map(function (e, i) {
            return {
                'STT': i + 1,
                'Mã số': v(e.QLSV_NGUOIHOC_MASO),
                'Họ đệm': v(e.QLSV_NGUOIHOC_HODEM),
                'Tên': v(e.QLSV_NGUOIHOC_TEN),
                'Ngày sinh': v(e.QLSV_NGUOIHOC_NGAYSINH),
                'Trạng thái': v(e.QLSV_TRANGTHAINGUOIHOC_TEN),
                'Tài chính (nợ)': Number(e.TONGNOPHI) || 0,
                'Lớp': v(e.DAOTAO_LOPQUANLY_TEN),
                'Chương trình': v(e.DAOTAO_CHUONGTRINH_TEN),
                'Khóa': v(e.DAOTAO_KHOADAOTAO_TEN),
                'Hệ': v(e.DAOTAO_HEDAOTAO_TEN),
                'ĐTBTL Hệ 4': v(e.DTBTICHLUYHE4TOANKHOA),
                'ĐTBTL Hệ 10': v(e.DTBTICHLUYHE10TOANKHOA),
                'Số TCTL': v(e.SOTCTICHLUYTOANKHOA)
            };
        });

        var ws = XLSX.utils.json_to_sheet(rows);
        var headers = Object.keys(rows[0]);
        ws['!cols'] = headers.map(function (h) {
            var maxLen = h.length;
            rows.forEach(function (r) {
                var l = String(r[h] == null ? '' : r[h]).length;
                if (l > maxLen) maxLen = l;
            });
            return { wch: Math.min(maxLen + 2, 40) };
        });

        var wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Danh sách sinh viên');

        var now = new Date();
        var pad = function (n) { return n < 10 ? '0' + n : n; };
        var stamp = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate())
                    + '_' + pad(now.getHours()) + pad(now.getMinutes());
        var tag = $("#chkFilterCongNo").is(":checked") ? '_ConNoTaiChinh' : '';
        var fileName = 'DSSV_InBangDiem' + tag + '_' + stamp + '.xlsx';
        XLSX.writeFile(wb, fileName);
    },
    */

    /*------------------------------------------
    --Discription: Gửi Email KQHT / công nợ (theo pattern sinhviennotien.js)
    --Data: me.dtQuyetDinh (đã load + apply filter tài chính)
    --Email field: cố gắng đọc từ nhiều tên trường vì record InBangDiem có thể khác API khác
    -------------------------------------------*/
    getEmail_NguoiHoc: function (aData) {
        if (!aData) return '';
        return aData.EMAIL || aData.Email || aData.EMAIL_CANHAN
            || aData.TTLL_EMAILCANHAN || aData.QLSV_NGUOIHOC_EMAIL
            || aData.QLSV_NGUOIHOC_EMAILCANHAN || aData.EMAILCANHAN
            || aData.EMAIL_TRUONGCAP || aData.EMAIL_TRUONG || '';
    },
    validateEmail: function (email) {
        if (!email) return false;
        var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    },
    openModal_ChonPhamVi_Email: function () {
        var me = this;
        var arrCheckedId = edu.util.getArrCheckedIds("tblSinhVien", "checkX") || [];
        var iSoLuongDaChon = arrCheckedId.length;
        var iSoLuongTatCa = (me.dtQuyetDinh || []).length;
        $("#lblSoLuongDaChon_IBD").text(iSoLuongDaChon);
        $("#lblSoLuongTatCa_IBD").text(iSoLuongTatCa);
        if (iSoLuongTatCa === 0) {
            edu.system.alert('Chưa có dữ liệu SV. Vui lòng tìm kiếm trước!', 'w');
            return;
        }
        if (iSoLuongDaChon === 0) {
            $("#btnPhamVi_DaChon_IBD").addClass('disabled').css('opacity', '0.5').css('pointer-events', 'none');
        } else {
            $("#btnPhamVi_DaChon_IBD").removeClass('disabled').css('opacity', '').css('pointer-events', '');
        }
        $("#myModalChonPhamVi_IBD").modal('show');
    },
    openModal_GuiEmail_IBD: function (strMode) {
        var me = this;
        var arrSelected = [];
        if (strMode === 'tatCa') {
            arrSelected = (me.dtQuyetDinh || []).slice();
        } else {
            var arrCheckedId = edu.util.getArrCheckedIds("tblSinhVien", "checkX") || [];
            var dt = me.dtQuyetDinh || [];
            for (var i = 0; i < arrCheckedId.length; i++) {
                var idStr = String(arrCheckedId[i]);
                var found = dt.find(function (e) { return String(e.ID) === idStr; });
                if (found) arrSelected.push(found);
            }
        }
        if (arrSelected.length === 0) {
            edu.system.alert('Không có sinh viên nào để gửi email!', 'w');
            return;
        }
        me.arrEmailQueue_IBD = arrSelected;
        me.genPreview_GuiEmail_IBD(arrSelected);
        $("#zonePercent_GuiEmail_IBD").html('');
        $("#myModalGuiEmail_IBD").modal('show');
    },
    genPreview_GuiEmail_IBD: function (arrData) {
        var me = this;
        me.arrPreviewData_IBD = arrData || [];
        var iSoLuongGui = 0;
        for (var i = 0; i < me.arrPreviewData_IBD.length; i++) {
            if (me.validateEmail(me.getEmail_NguoiHoc(me.arrPreviewData_IBD[i]))) iSoLuongGui++;
        }
        $("#lblSoLuongGuiEmail_IBD").text(iSoLuongGui + '/' + me.arrPreviewData_IBD.length);
        me.iCurrentPagePreview_IBD = 1;
        me.iPageSizePreview_IBD = parseInt($("#dropPageSize_GuiEmail_IBD").val(), 10) || 100;
        me.renderPreviewPage_IBD();
    },
    renderPreviewPage_IBD: function () {
        var me = this;
        var arrData = me.arrPreviewData_IBD || [];
        var iPageSize = me.iPageSizePreview_IBD || 100;
        var iTotalPage = Math.max(1, Math.ceil(arrData.length / iPageSize));
        if (me.iCurrentPagePreview_IBD > iTotalPage) me.iCurrentPagePreview_IBD = iTotalPage;
        if (me.iCurrentPagePreview_IBD < 1) me.iCurrentPagePreview_IBD = 1;
        var iStart = (me.iCurrentPagePreview_IBD - 1) * iPageSize;
        var iEnd = Math.min(iStart + iPageSize, arrData.length);
        var arrBuf = [];
        var v = edu.util.returnEmpty;
        for (var i = iStart; i < iEnd; i++) {
            var d = arrData[i];
            var email = me.getEmail_NguoiHoc(d);
            var isValid = me.validateEmail(email);
            var strTrangThai = isValid
                ? '<span class="badge bg-success">Sẵn sàng</span>'
                : '<span class="badge bg-danger" title="Thiếu email hoặc email không hợp lệ">Thiếu email</span>';
            var strHoTen = (v(d.QLSV_NGUOIHOC_HODEM) + ' ' + v(d.QLSV_NGUOIHOC_TEN)).trim();
            var congNo = Number(d.TONGNOPHI) || 0;
            arrBuf.push('<tr>'
                + '<td class="text-center">' + (i + 1) + '</td>'
                + '<td>' + v(d.QLSV_NGUOIHOC_MASO) + '</td>'
                + '<td>' + strHoTen + '</td>'
                + '<td>' + v(d.DAOTAO_LOPQUANLY_TEN) + '</td>'
                + '<td>' + (email || '<i class="text-muted">(chưa có)</i>') + '</td>'
                + '<td class="text-center">' + v(d.DTBTICHLUYHE4TOANKHOA) + '</td>'
                + '<td class="text-center">' + v(d.SOTCTICHLUYTOANKHOA) + '</td>'
                + '<td class="text-right">' + (congNo > 0 ? '<b style="color:#c0392b">' + edu.util.formatCurrency(congNo) + '</b>' : '0') + '</td>'
                + '<td style="font-size:12px; line-height:1.4;">' + me.createEmailPreview_Text_IBD(d) + '</td>'
                + '<td class="text-center">' + strTrangThai + '</td>'
                + '</tr>');
        }
        $("#tblPreviewGuiEmail_IBD tbody").html(arrBuf.join(''));
        me.renderPreviewPagination_IBD(iTotalPage, arrData.length, iStart, iEnd);
    },
    renderPreviewPagination_IBD: function (iTotalPage, iTotalRow, iStart, iEnd) {
        var me = this;
        var iCur = me.iCurrentPagePreview_IBD;
        function btn(page, label, disabled, active) {
            var cls = 'btn btn-default btn-sm';
            if (active) cls += ' btn-primary';
            if (disabled) cls += ' disabled';
            return '<button class="' + cls + ' btnPrevPagePreview_IBD" data-page="' + page + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button>';
        }
        var html = '<div><i>' + (iTotalRow === 0 ? '0' : (iStart + 1) + ' đến ' + iEnd) + ' trong ' + iTotalRow.toLocaleString('vi-VN') + ' sinh viên</i></div>';
        html += '<div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap">';
        html += btn(1, '<i class="fa fa-angle-double-left"></i>', iCur === 1);
        html += btn(iCur - 1, '<i class="fa fa-angle-left"></i>', iCur === 1);
        var iRange = 2;
        var pages = [];
        for (var p = 1; p <= iTotalPage; p++) {
            if (p === 1 || p === iTotalPage || (p >= iCur - iRange && p <= iCur + iRange)) {
                pages.push(p);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }
        for (var k = 0; k < pages.length; k++) {
            if (pages[k] === '...') {
                html += '<span style="padding:0 4px">...</span>';
            } else {
                html += btn(pages[k], String(pages[k]), false, pages[k] === iCur);
            }
        }
        html += btn(iCur + 1, '<i class="fa fa-angle-right"></i>', iCur === iTotalPage);
        html += btn(iTotalPage, '<i class="fa fa-angle-double-right"></i>', iCur === iTotalPage);
        html += '</div>';
        $("#zonePagination_GuiEmail_IBD").html(html);
    },
    createEmailPreview_Text_IBD: function (aData) {
        var v = edu.util.returnEmpty;
        var strTen = (v(aData.QLSV_NGUOIHOC_HODEM) + ' ' + v(aData.QLSV_NGUOIHOC_TEN)).trim();
        var strMaSV = v(aData.QLSV_NGUOIHOC_MASO);
        var congNo = Number(aData.TONGNOPHI) || 0;
        var strCongNo = congNo > 0
            ? ' Bạn đang còn <b style="color:#c0392b">' + edu.util.formatCurrency(congNo) + ' đ</b> công nợ tài chính.'
            : '';
        return 'Kính gửi <b>' + strTen + '</b> (MSSV: ' + strMaSV + '). ĐTBTL H4: <b>' + v(aData.DTBTICHLUYHE4TOANKHOA) + '</b> | Số TCTL: <b>' + v(aData.SOTCTICHLUYTOANKHOA) + '</b>.' + strCongNo;
    },
    createEmailTemplate_BaoKetQua: function (aData) {
        var v = edu.util.returnEmpty;
        var strTen = (v(aData.QLSV_NGUOIHOC_HODEM) + ' ' + v(aData.QLSV_NGUOIHOC_TEN)).trim();
        var strMaSV = v(aData.QLSV_NGUOIHOC_MASO);
        var strLop = v(aData.DAOTAO_LOPQUANLY_TEN);
        var strCT = v(aData.DAOTAO_CHUONGTRINH_TEN);
        var strKhoa = v(aData.DAOTAO_KHOADAOTAO_TEN);
        var strHe = v(aData.DAOTAO_HEDAOTAO_TEN);
        var strTT = v(aData.QLSV_TRANGTHAINGUOIHOC_TEN);
        var strDTBH4 = v(aData.DTBTICHLUYHE4TOANKHOA);
        var strDTBH10 = v(aData.DTBTICHLUYHE10TOANKHOA);
        var strTCTL = v(aData.SOTCTICHLUYTOANKHOA);
        var congNo = Number(aData.TONGNOPHI) || 0;

        var html = '';
        html += '<html><head><style>';
        html += 'body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }';
        html += '.email-container { max-width: 680px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; }';
        html += '.email-header { background-color: #1a71e8; color: white; padding: 15px; text-align: center; }';
        html += '.email-body { padding: 20px; background-color: #f9f9f9; }';
        html += '.tbl-kq { width: 100%; border-collapse: collapse; margin-top: 10px; }';
        html += '.tbl-kq th, .tbl-kq td { border: 1px solid #ccc; padding: 8px; }';
        html += '.tbl-kq th { background: #eee; text-align: left; width: 40%; }';
        html += '.money { color: #c0392b; font-weight: bold; }';
        html += '.warn-box { background:#fdecea; border-left:4px solid #c0392b; padding:10px; margin-top:15px; }';
        html += '.email-footer { padding: 15px; text-align: center; font-size: 12px; color: #666; }';
        html += '</style></head><body>';
        html += '<div class="email-container">';
        html += '<div class="email-header"><h2>THÔNG BÁO KẾT QUẢ HỌC TẬP</h2></div>';
        html += '<div class="email-body">';
        html += '<p>Kính gửi: <strong>' + strTen + '</strong></p>';
        html += '<p>Mã sinh viên: <strong>' + strMaSV + '</strong></p>';
        html += '<p>Nhà trường xin thông báo tình hình học tập và tài chính của bạn như sau:</p>';
        html += '<table class="tbl-kq">';
        html += '<tr><th>Lớp</th><td>' + strLop + '</td></tr>';
        html += '<tr><th>Chương trình</th><td>' + strCT + '</td></tr>';
        html += '<tr><th>Khóa - Hệ</th><td>' + strKhoa + ' - ' + strHe + '</td></tr>';
        html += '<tr><th>Trạng thái</th><td><b>' + strTT + '</b></td></tr>';
        html += '<tr><th>ĐTBTL Hệ 4 (toàn khóa)</th><td><b>' + strDTBH4 + '</b></td></tr>';
        html += '<tr><th>ĐTBTL Hệ 10 (toàn khóa)</th><td><b>' + strDTBH10 + '</b></td></tr>';
        html += '<tr><th>Số TC tích lũy</th><td><b>' + strTCTL + '</b></td></tr>';
        html += '<tr><th>Công nợ tài chính</th><td class="money">' + edu.util.formatCurrency(congNo) + ' đ</td></tr>';
        html += '</table>';
        if (congNo > 0) {
            html += '<div class="warn-box">';
            html += '<b>Lưu ý:</b> Bạn hiện đang còn nợ tài chính. Đề nghị hoàn tất nghĩa vụ nộp phí để đảm bảo quyền lợi học tập.';
            html += '</div>';
        }
        html += '<p style="margin-top:15px">Trân trọng.</p>';
        html += '</div>';
        html += '<div class="email-footer">';
        html += '<p>Email này được gửi tự động từ hệ thống quản lý đào tạo.</p>';
        html += '<p>Vui lòng không trả lời email này.</p>';
        html += '</div>';
        html += '</div>';
        html += '</body></html>';
        return html;
    },
    send_Email_KetQuaHocTap: function () {
        var me = this;
        var strTieuDe = ($("#txtTieuDeEmail_IBD").val() || '').replace(/\s*[\r\n]+\s*/g, ' ').trim();
        if (!edu.util.checkValue(strTieuDe)) {
            edu.system.alert('Vui lòng nhập tiêu đề email!', 'w');
            return;
        }
        var arrQueue = me.arrEmailQueue_IBD || [];
        var arrValid = [];
        for (var i = 0; i < arrQueue.length; i++) {
            var email = me.getEmail_NguoiHoc(arrQueue[i]);
            if (me.validateEmail(email)) {
                arrQueue[i].__EMAIL_GUI = email;
                arrValid.push(arrQueue[i]);
            }
        }
        if (arrValid.length === 0) {
            edu.system.alert('Không có sinh viên nào có email hợp lệ để gửi!', 'w');
            return;
        }
        me.iSendSuccess_IBD = 0;
        me.iSendFailed_IBD = 0;
        me.arrSendFailedLog_IBD = [];
        $("#btnConfirmGuiEmail_IBD").prop('disabled', true);
        $("#zonePercent_GuiEmail_IBD").html('<div id="zoneSendProgressWrap_IBD" style="text-align:left"><div id="lblSendProgress_IBD" style="margin-bottom:6px"><i class="fa fa-paper-plane"></i> Đang gửi email... (0/' + arrValid.length + ')</div><div id="zoneSendBar_IBD"></div></div>');
        if (edu.system.genHTML_Progress) {
            edu.system.genHTML_Progress("zoneSendBar_IBD", arrValid.length);
        }
        console.log('[GuiEmail_IBD] Bắt đầu gửi ' + arrValid.length + ' email tuần tự...');
        me.sendEmail_Sequential_IBD(arrValid, 0, strTieuDe);
    },
    sendEmail_Sequential_IBD: function (arrValid, index, strTieuDe) {
        var me = this;
        if (index >= arrValid.length) {
            $("#btnConfirmGuiEmail_IBD").prop('disabled', false);
            var strMsg = '<b>Kết quả gửi email:</b><br/>'
                + '<span style="color:green">✓ Thành công: ' + me.iSendSuccess_IBD + '</span><br/>'
                + '<span style="color:red">✗ Thất bại: ' + me.iSendFailed_IBD + '</span>';
            if (me.arrSendFailedLog_IBD.length > 0) {
                strMsg += '<br/><br/><b>Chi tiết lỗi (tối đa 5):</b><br/>';
                for (var k = 0; k < Math.min(5, me.arrSendFailedLog_IBD.length); k++) {
                    strMsg += '- ' + me.arrSendFailedLog_IBD[k] + '<br/>';
                }
            }
            console.log('[GuiEmail_IBD] Hoàn tất. Success=' + me.iSendSuccess_IBD + ' Failed=' + me.iSendFailed_IBD);
            edu.system.alert(strMsg);
            return;
        }
        var aData = arrValid[index];
        var strBody = me.createEmailTemplate_BaoKetQua(aData);
        var obj_list = {
            'action': 'CMS_NguoiDung/SendEmail',
            'type': 'POST',
            'mailTo': aData.__EMAIL_GUI,
            'mailSubject': strTieuDe,
            'strBody': strBody,
            'arrFileDinhKem': [],
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data && data.Success) {
                    me.iSendSuccess_IBD++;
                    console.log('[GuiEmail_IBD] ✓ ' + aData.__EMAIL_GUI);
                } else {
                    me.iSendFailed_IBD++;
                    var strErr = (data && data.Message) ? data.Message : 'Không xác định';
                    me.arrSendFailedLog_IBD.push(aData.__EMAIL_GUI + ' → ' + strErr);
                    console.log('[GuiEmail_IBD] ✗ ' + aData.__EMAIL_GUI + ' | ' + strErr, data);
                }
            },
            error: function (er) {
                me.iSendFailed_IBD++;
                me.arrSendFailedLog_IBD.push(aData.__EMAIL_GUI + ' → (network) ' + JSON.stringify(er));
                console.log('[GuiEmail_IBD] ✗ ' + aData.__EMAIL_GUI + ' | network error', er);
            },
            complete: function () {
                var iDone = me.iSendSuccess_IBD + me.iSendFailed_IBD;
                $("#lblSendProgress_IBD").html('<i class="fa fa-paper-plane"></i> Đang gửi email... (' + iDone + '/' + arrValid.length + ') · ✓ ' + me.iSendSuccess_IBD + ' · ✗ ' + me.iSendFailed_IBD);
                if (edu.system.start_Progress) edu.system.start_Progress("zoneSendBar_IBD");
                me.sendEmail_Sequential_IBD(arrValid, index + 1, strTieuDe);
            },
            type: "POST",
            action: obj_list.action,
            versionAPI: 'v1.0',
            contentType: true,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },

    genTable_QuyetDinh: function (data, iPager) {
        var me = this;
        $("#lblSinhVien_Tong").html(iPager);
        var jsonForm = {
            strTable_Id: "tblSinhVien",
            bPaginate: {
                strFuntionName: "main_doc.InBangDiem.getList_SinhVien()",
                iDataRow: iPager,
            },
            aaData: data,
            colPos: {
                center: [0, 10, 11, 12, 13, 14, 15, 24],
                right: [6]
            },
            aoColumns: [
                {
                    //"mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
                    "mRender": function (nRow, aData) {
                        return '<a class="btn btn-default btnDetail_LichHoc" id="' + aData.ID + '" title="xem">Lịch học</a> ';//<a class="btn btn-default btnDetail_XemThongTinAll" id="' + aData.ID + '" title="xem">Chi tiết</a>
                    }
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_MASO"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_HODEM",
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_TEN"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_NGAYSINH"
                },
                {
                    "mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
                },
                {
                    //"mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
                    "mRender": function (nRow, aData) {
                        return '<a class="btn btn-default btnDetail_XemThongTinAll" id="' + aData.ID + '" title="xem">' + edu.util.formatCurrency(aData.TONGNOPHI) + '</a> ';//<a class="btn btn-default btnDetail_XemThongTinAll" id="' + aData.ID + '" title="xem">Chi tiết</a>
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPQUANLY_TEN"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
                },
                {
                    "mDataProp": "DAOTAO_KHOADAOTAO_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HEDAOTAO_TEN"
                },
                {
                    "mDataProp": "DTBTICHLUYHE4TOANKHOA"
                },
                {
                    "mDataProp": "DTBTICHLUYHE10TOANKHOA"
                },
                {
                    "mDataProp": "SOTCTICHLUYTOANKHOA"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnHocPhanNo" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnXuLyHocVu" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnQuyetDinh" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnEdit" id="' + aData.ID + '" title="Sửa">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewBangDiem" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewBangDiemTheoKhoi" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewKetQuaDangKy" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewKetQuaDangKyCaLop" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewChuongTrinh" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnViewDiemRenLuyen" id="' + aData.ID + '" title="xem">Xem</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkX' + aData.ID + '"/>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },
    viewEdit_QuyetDinh: function (data) {
        var me = this;
        $("#lblSinhVien").html(edu.util.returnEmpty(data.QLSV_NGUOIHOC_MASO) + " - " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(data.QLSV_NGUOIHOC_TEN));
        me.strQuyetDinh_Id = data.QLSV_NGUOIHOC_ID;
        me.getList_DiemSinhVien();
    },

    getList_DiemSinhVien: function () {
        var me = this;
        var obj_save = {
            'action': 'D_BaoCao_MH/DSA4BRIFKCQsCiQ1FSk0IgIgDykgLwPP',
            'func': 'pkg_diem_baocao.LayDSDiemKetThucCaNhan',
            'iM': edu.system.iM,
            'strQLSV_NguoiHoc_Id': me.strQuyetDinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me["dtDiemSinhVien"] = dtResult;
                    me.genTable_DiemSinhVien(dtResult);
                }
                else {
                    edu.system.alert(data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_DiemSinhVien: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblDiemSinhVien",

            aaData: data,
            colPos: {
                center: [0, 5, 3, 4, 6, 7, 8, 9],
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN",
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "DIEMQUYDOI_TEN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnEdit" id="' + aData.ID + '" title="Sửa">Xem</a></span>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },


    getList_DiemThanhPhan: function (strDaoTao_HocPhan_Id) {
        var me = this;
        var aData = me.dtDiemSinhVien.find(e => e.ID == strDaoTao_HocPhan_Id)
        var obj_save = {
            'action': 'D_BaoCao_MH/DSA4BRIFKCQsFSkgLykRKSAvAiAPKSAv',
            'func': 'pkg_diem_baocao.LayDSDiemThanhPhanCaNhan',
            'iM': edu.system.iM,
            'strQLSV_NguoiHoc_Id': me.strQuyetDinh_Id,
            'strDaoTao_HocPhan_Id': aData.DAOTAO_HOCPHAN_ID,
            'dLanHoc': aData.LANHOC,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me.genTable_DiemThanhPhan(dtResult);
                }
                else {
                    edu.system.alert(data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_DiemThanhPhan: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblThanhPhan",

            aaData: data,
            colPos: {
                center: [0, 2, 3, 4],
            },
            aoColumns: [
                {
                    "mDataProp": "TEN"
                },
                {
                    "mDataProp": "DIEM",
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },

    getList_LoaiXet: function () {
        var me = this;
        var obj_list = {
            'action': 'TN_KeHoach/LayDSPhanLoaiXetTheoND1',
            'strNguoiDung_Id': edu.util.getValById('dropAAAA'),
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_LoaiXet(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_LoaiXet: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_LoaiXet"],
            type: "",
            title: "Chọn loại xét",
        }
        edu.system.loadToCombo_data(obj);
    },

    getList_KeHoach: function () {
        var me = this;
        var obj_list = {
            'action': 'TN_ThongTin/LayDSTN_KeHoach',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strPhanLoai_Id': edu.util.getValById('dropSearch_LoaiXet'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropAAAA'),
            'strNguoiDung_Id': edu.util.getValById('dropAAAA'),
            'strNguoiTao_Id': edu.util.getValById('dropAAAA'),
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_KeHoach(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_KeHoach: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_KeHoachXet"],
            type: "",
            title: "Chọn kế hoạch",
        }
        edu.system.loadToCombo_data(obj);
    },

    getList_KetQuaHocTap: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/KetQuaHocTapCaNhan',
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me["dtKetQua"] = dtResult;
                    var arrThanhPhan = [];
                    me.dtKetQua.rsDiemThanhPhan.forEach(element => {
                        if (arrThanhPhan.indexOf(element.DIEM_THANHPHANDIEM_TEN) === -1) arrThanhPhan.push(element.DIEM_THANHPHANDIEM_TEN);
                    });
                    me.genHtml_TongDiem();
                    me.genHtml_BangDiem();

                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
    --Discription: Hộp "Tổng điểm" — chọn phạm vi Toàn khóa / Năm học / Học kỳ
    --Nguồn: rsDiemTrungBinhChung, trường PHAMVITONGHOPDIEM_TEN = TOANKHOA | NAMHOC | HOCKY (NHIEUKY: không dùng)
    --  Toàn khóa: DAOTAO_THOIGIANDAOTAO_ID === null (điều kiện cũ, giữ nguyên)
    --  Năm học  : khóa theo NAMHOC
    --  Học kỳ   : khóa theo NAMHOC + DAOTAO_THOIGIANDAOTAO_KY, DOTHOC === null (giống khối tổng kết từng kỳ)
    -------------------------------------------*/
    genHtml_TongDiem: function () {
        var me = this;
        var arr = me.dtKetQua.rsDiemTrungBinhChung || [];
        var $pv = $("#selTongDiem_PhamVi");
        $pv.empty().append($('<option>').val("TOANKHOA").text("Toàn khóa"));
        if (arr.some(function (e) { return e.PHAMVITONGHOPDIEM_TEN == 'NAMHOC'; })) $pv.append($('<option>').val("NAMHOC").text("Năm học"));
        if (arr.some(function (e) { return e.PHAMVITONGHOPDIEM_TEN == 'HOCKY' && e.DOTHOC === null; })) $pv.append($('<option>').val("HOCKY").text("Học kỳ"));
        $pv.val("TOANKHOA"); // nạp lại dữ liệu (đổi chương trình/sinh viên) thì về Toàn khóa
        me.genCombo_TongDiemKy();
        me.render_TongDiem();
    },
    key_TongDiem: function (e, strPhamVi) {
        return strPhamVi == 'HOCKY' ? String(e.NAMHOC) + '|' + e.DAOTAO_THOIGIANDAOTAO_KY : String(e.NAMHOC);
    },
    genCombo_TongDiemKy: function () {
        var me = this;
        var strPhamVi = $("#selTongDiem_PhamVi").val();
        var $ky = $("#selTongDiem_Ky");
        $ky.empty();
        if (strPhamVi != 'NAMHOC' && strPhamVi != 'HOCKY') { $ky.hide(); return; }
        var arrDaCo = {}, ds = [];
        (me.dtKetQua.rsDiemTrungBinhChung || []).forEach(function (e) {
            if (e.PHAMVITONGHOPDIEM_TEN != strPhamVi) return;
            if (strPhamVi == 'HOCKY' && e.DOTHOC !== null) return;
            var strKey = me.key_TongDiem(e, strPhamVi);
            if (arrDaCo[strKey]) return;
            arrDaCo[strKey] = true;
            ds.push({
                key: strKey,
                nam: String(e.NAMHOC),
                ky: Number(e.DAOTAO_THOIGIANDAOTAO_KY) || 0,
                label: strPhamVi == 'NAMHOC' ? 'Năm học ' + e.NAMHOC : 'Năm học ' + e.NAMHOC + ' - Học kỳ ' + e.DAOTAO_THOIGIANDAOTAO_KY
            });
        });
        ds.sort(function (a, b) { return b.nam.localeCompare(a.nam) || (b.ky - a.ky); }); // mới nhất lên đầu, giống thứ tự các bảng điểm
        ds.forEach(function (d) { $ky.append($('<option>').val(d.key).text(d.label)); });
        $ky.val(ds.length ? ds[0].key : '').show();
    },
    find_TongDiem: function (strLoai, strThang, strPhamVi) {
        var me = this;
        if (!strPhamVi) strPhamVi = $("#selTongDiem_PhamVi").val() || 'TOANKHOA';
        var strKey = $("#selTongDiem_Ky").val();
        return (me.dtKetQua.rsDiemTrungBinhChung || []).find(function (e) {
            if (e.LOAIDIEMTRUNGBINH_MA !== strLoai || e.THUOCTINHLANTINH !== 0 || e.THANGDIEM_MA !== strThang) return false;
            if (strPhamVi == 'NAMHOC' || strPhamVi == 'HOCKY') {
                if (e.PHAMVITONGHOPDIEM_TEN != strPhamVi) return false;
                if (strPhamVi == 'HOCKY' && e.DOTHOC !== null) return false;
                return me.key_TongDiem(e, strPhamVi) === strKey;
            }
            return e.DAOTAO_THOIGIANDAOTAO_ID === null; // Toàn khóa: điều kiện cũ
        });
    },
    render_TongDiem: function () {
        var me = this;
        var set = function (strId, objRow, strField) {
            $("#" + strId).html(objRow !== undefined ? edu.util.returnEmpty(objRow[strField]) : "...");
        };
        var chung10 = me.find_TongDiem('TRUNGBINHCHUNG', '10');
        var tichLuy10 = me.find_TongDiem('TRUNGBINHTICHLUY', '10');
        // Tổng số tín chỉ chương trình là hằng số của chương trình, không đổi theo phạm vi → luôn lấy từ bản ghi toàn khóa
        set("lblTongTinChiCTDT", me.find_TongDiem('TRUNGBINHCHUNG', '10', 'TOANKHOA'), 'TONGSOTINCHICTDT');
        set("lblTongTinChi", chung10, 'TONGSOTINCHI');
        set("lblTrungBinh10", chung10, 'DIEMTRUNGBINH');
        set("lblTrungBinh4", me.find_TongDiem('TRUNGBINHCHUNG', '4'), 'DIEMTRUNGBINH');
        set("lblTichLuy", tichLuy10, 'TONGSOTINCHI');
        set("lblTichLuy10", tichLuy10, 'DIEMTRUNGBINH');
        set("lblTichLuy4", me.find_TongDiem('TRUNGBINHTICHLUY', '4'), 'DIEMTRUNGBINH');
    },
    genHtml_BangDiem: function () {
        var me = this;
        var data = me.dtKetQua.rsDiemKetThucHocPhan;

        var arrHocKy = [];
        data.forEach(element => {
            var strHocKy = element.NAMHOC + "_" + element.HOCKY;
            if (arrHocKy.indexOf(strHocKy) === -1) arrHocKy.push(strHocKy);
        });

        var htmlBangDiem = "";
        var check = true;
        arrHocKy.forEach(element => {
            var strNamHoc = element.substring(0, element.lastIndexOf('_'));
            var strHocKy = element.substring(element.lastIndexOf('_') + 1);
            var jsonDiem = data.filter(element => element.NAMHOC === strNamHoc && element.HOCKY == strHocKy);

            htmlBangDiem += '<div class="collapse-point-item">';
            htmlBangDiem += '<a class="position-relative d-flex align-items-center" href="#hocky_' + element + '" data-bs-toggle="collapse" >';
            htmlBangDiem += '<b class="me-2">Năm học ' + strNamHoc + ' - Học kỳ ' + strHocKy + '</b>';
            htmlBangDiem += '<i class="fas fa-chevron-circle-down ms-auto"></i>';
            htmlBangDiem += '</a>';
            htmlBangDiem += '<div id="hocky_' + element + '" class="accordion-collapse collapse show" aria-labelledby="headingOne" data-bs-parent="#accordionExample">';
            htmlBangDiem += '<div class="accordion-body">';
            htmlBangDiem += '<table class="table transcrip-table">';
            htmlBangDiem += '<thead>';
            htmlBangDiem += '<tr>';
            htmlBangDiem += '<th class="text-center" scope="col">STT</th>';
            htmlBangDiem += '<th scope="col">Mã học phần</th>';
            htmlBangDiem += '<th scope="col">Tên học phần</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Số tín chỉ</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Lần học</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Lần thi</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Điểm hệ 10</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Điểm hệ 4</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Điểm chữ</th>';
            htmlBangDiem += '<th class="text-center" scope="col">Đánh giá</th>';
            htmlBangDiem += '<th scope="col">Chi tiết</th>';
            htmlBangDiem += '</tr>';
            htmlBangDiem += '</thead>';
            htmlBangDiem += '<tbody>';

            jsonDiem.forEach((e, nRow) => {
                htmlBangDiem += '<tr>';
                htmlBangDiem += '<th class="text-center" scope="row"><em class="show-in-mobi">STT</em><span>' + (nRow + 1) + '</span></th>';
                htmlBangDiem += '<td><em class="show-in-mobi">Mã học phần:</em><span>' + edu.util.returnEmpty(e.DAOTAO_HOCPHAN_MA) + '</span></td>';
                htmlBangDiem += '<td><em class="show-in-mobi">Tên học phần:</em><span>' + edu.util.returnEmpty(e.DAOTAO_HOCPHAN_TEN) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Số tín chỉ:</em><span>' + edu.util.returnEmpty(e.DAOTAO_HOCPHAN_HOCTRINH) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Lần học:</em><span>' + edu.util.returnEmpty(e.LANHOC) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Lần thi:</em><span>' + edu.util.returnEmpty(e.LANTHI) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Điểm hệ 10:</em><span>' + edu.util.returnEmpty(e.DIEM) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Điểm hệ 4:</em><span>' + edu.util.returnEmpty(e.DIEMQUYDOI) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Điểm chữ:</em><span>' + edu.util.returnEmpty(e.DIEMQUYDOI_TEN) + '</span></td>';
                htmlBangDiem += '<td class="text-center"><em class="show-in-mobi">Đánh giá:</em><span>' + edu.util.returnEmpty(e.DANHGIA_TEN) + '</span></td>';
                htmlBangDiem += '<td class="btnXemDiemThanhPhan" id="' + e.ID + '"></td>';
                htmlBangDiem += '</tr>';
            });

            htmlBangDiem += '</tbody>';
            htmlBangDiem += '<tfoot></tfoot>';
            htmlBangDiem += '</table>';
            htmlBangDiem += '<div class="row py-4">';
            htmlBangDiem += '<div class="synthetic-line"></div>';
            htmlBangDiem += '<div class="col-12"><div style="padding: 0 20px; font-weight: 600; color: #223771; margin-bottom: 6px;">Tổng kết học kỳ</div></div>';
            htmlBangDiem += '<div class="col-12 col-md-6">';
            htmlBangDiem += '<div class="summary-row">';
            htmlBangDiem += '<span class="color-66">Tổng tín chỉ</span>';
            var temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHCHUNG' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            var diem = temp !== undefined ? edu.util.returnEmpty(temp.TONGSOTINCHI) : "...";
            var tempChung10 = temp; // giữ bản ghi TRUNGBINHCHUNG/10: temp bị ghi đè bởi TRUNGBINHTICHLUY ở dưới, "Điểm trung bình hệ 10" cần dùng lại bản này
            console.log("TONGSOTINCHI");
            console.log(temp);
            htmlBangDiem += '<span>' + diem + '</span>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '<div class="col-12 col-md-6">';
            htmlBangDiem += '<div class="summary-row">';
            htmlBangDiem += '<span class="color-66">Tổng số tín chỉ tích lũy</span>';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHTICHLUY' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            diem = temp !== undefined ? edu.util.returnEmpty(temp.TONGSOTINCHI) : "...";
            htmlBangDiem += '<span>' + diem + '</span>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '<div class="col-12 col-md-6">';
            htmlBangDiem += '<div class="summary-row">';
            htmlBangDiem += '<span class="color-66">Điểm trung bình hệ 10</span>';
            diem = tempChung10 !== undefined ? edu.util.returnEmpty(tempChung10.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '<span>' + diem + '</span>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '<div class="col-12 col-md-6">';
            htmlBangDiem += '<div class="summary-row">';
            htmlBangDiem += '<span class="color-66">Điểm trung bình hệ 4</span>';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHCHUNG' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '4' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            diem = temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '<span>' + diem + '</span>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '<div class="col-12 col-md-6">';
            htmlBangDiem += '<div class="summary-row">';
            htmlBangDiem += '<span class="color-66">Điểm trung bình tích lũy hệ 10</span>';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHTICHLUY' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '10' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            diem = temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '<span>' + diem + '</span>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '<div class="col-12 col-md-6">';
            htmlBangDiem += '<div class="summary-row">';
            htmlBangDiem += '<span class="color-66">Điểm trung bình tích lũy hệ 4</span>';
            temp = me.dtKetQua.rsDiemTrungBinhChung.find(element => element.DAOTAO_THOIGIANDAOTAO_ID !== null && element.LOAIDIEMTRUNGBINH_MA === 'TRUNGBINHTICHLUY' && element.THUOCTINHLANTINH === 0 && element.THANGDIEM_MA === '4' && element.NAMHOC === strNamHoc && element.DAOTAO_THOIGIANDAOTAO_KY == strHocKy && element.DOTHOC === null && element.PHAMVITONGHOPDIEM_TEN == 'HOCKY');
            diem = temp !== undefined ? edu.util.returnEmpty(temp.DIEMTRUNGBINH) : "...";
            htmlBangDiem += '<span>' + diem + '</span>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
            htmlBangDiem += '</div>';
        });
        $("#zone_bangdiem").html(htmlBangDiem);
        $(".banghocphan").each(function () {
            $(this).trigger("click");
        });
    },

    getList_HocPhanChuaQua: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSHocPhanChuHoanThanh',
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me.genHtml_HocPhanChuaQua(dtResult);

                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genHtml_HocPhanChuaQua: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblHocPhanChuaQua",
            aaData: data,
            colPos: {
                center: [0, 3, 4, 5, 6, 7, 8, 9],
                //right: [5]
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "LANHOC"
                },
                {
                    "mDataProp": "LANTHI"
                }
                , {
                    "mDataProp": "THOIGIAN"
                }
                , {
                    "mDataProp": "DIEM_DANHSACHHOC_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },

    getList_TichLuyTheoKhoi: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayKetQuaTichLuyTheoKhoi',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = data.Data;
                    me.genTable_TongHopDiem(dtResult.rsTongHop);
                    me.genTable_TongHopDiemHP(dtResult.rsChiTiet);
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_TongHopDiem: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblTongHopDiem",

            aaData: data,
            colPos: {
                center: [0, 3, 4, 5],
            },
            aoColumns: [
                {
                    "mDataProp": "MAKHOI"
                },
                {
                    "mDataProp": "TENKHOI"
                },
                {
                    "mDataProp": "TONGSOTINCHICUAKHOI"
                },
                {
                    "mDataProp": "SOBATBUOC"
                },
                {
                    "mDataProp": "SODATICHLUY"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable("tblTongHopDiem", [5, 3, 4])
    },
    genTable_TongHopDiemHP: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblTongHopDiemHP",

            aaData: data,
            colPos: {
                center: [0, 1, 3, 6, 7, 8, 9, 10, 11],
            },
            bHiddenOrder: true,
            aoColumns: [
                {
                    //"mDataProp": "MAKHOI",
                    "mRender": function (nRow, aData) {
                        return '<b>' + edu.util.returnEmpty(aData.MAKHOI) + '</b>';
                    }
                },
                {
                    //"mDataProp": "TENKHOI",
                    "mRender": function (nRow, aData) {
                        return '<b>' + edu.util.returnEmpty(aData.TENKHOI) + '</b>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return (nRow + 1);
                    }
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "DIEMQUYDOI_TEN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return aData.KETQUA == 1 ? "Hoàn thành" : "";
                    }
                }
                ,
                {
                    "mRender": function (nRow, aData) {
                        return aData.HOCPHANTHUA == 1 ? "Thừa " + edu.util.returnEmpty(aData.HOCPHANTHUA_LOAIXULY) : "";
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.actionRowSpan("tblTongHopDiemHP", [1,[2,3]]);
    },
    
    getList_KetQuaDangKy: function (strQLSV_NguoiHoc_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayKetQuaDangKyHocCaNhan',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDangKy'),
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = data.Data;
                    me.genTable_KetQuaDangKy(dtResult.rsKetQuaDangKy);
                    me.genTable_LichSuDangKy(dtResult.rsLichSuDangKy);
                }
                else {
                    edu.system.alert(data.Message, "w");
                }

            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");

            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_KetQuaDangKy: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblKetQuaDangKy",

            aaData: data,
            colPos: {
                center: [0, 3],
            },
            aoColumns: [
                {
                    "mDataProp": "DANGKY_LOPHOCPHAN_MA"
                },
                {
                    "mDataProp": "DANGKY_LOPHOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    //"mDataProp": "QLSV_NguoiHoc_Ten - QLSV_NguoiHoc_Ma",
                    mRender: function (nRow, aData) {
                        return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN) + " - " + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_MASO)
                    }
                },
                {
                    "mDataProp": "KIEUHOC_TEN"
                },
                {
                    "mDataProp": "NGAYTAO_DD_MM_YYYY_HHMMSS"
                },
                {
                    "mDataProp": "NGUOITAO_TAIKHOAN"
                },
                {
                    "mDataProp": "THOIGIAN"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable("tblKetQuaDangKy", [3]);
        // Tổng tín chỉ tính theo học phần: 1 học phần có nhiều lớp học phần (lý thuyết, thực hành...) chỉ tính 1 lần,
        // KHÔNG cộng theo bản ghi như insertSumAfterTable. Ghi đè ô tổng của cột "Số tín" (index 3).
        if (data && data.length > 0) {
            var objHocPhanDaTinh = {};
            var dTongTinChi = 0;
            data.forEach(function (e, i) {
                var strKey = e.DAOTAO_HOCPHAN_ID || e.DAOTAO_HOCPHAN_MA || ('row_' + i);
                if (objHocPhanDaTinh[strKey]) return;
                objHocPhanDaTinh[strKey] = true;
                dTongTinChi += parseFloat(e.DAOTAO_HOCPHAN_HOCTRINH) || 0;
            });
            $("#tblKetQuaDangKy tfoot td:eq(3)").html(Math.round(dTongTinChi * 100) / 100);
        }
    },
    genTable_LichSuDangKy: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblLichSu",
            aaData: data,
            colPos: {
                center: [0],
                //right: [5]
            },
            aoColumns: [
                {
                    "mDataProp": "NGUOITHUCHIEN_TAIKHOAN"
                },
                {
                    "mDataProp": "HANHDONG"
                },
                {
                    "mDataProp": "KETQUA"
                },
                {
                    "mDataProp": "THOIGIANTHUCHIEN"
                },
                {
                    "mDataProp": "MAHOCPHAN"
                },
                {
                    "mDataProp": "TENHOCPHAN"
                },
                {
                    "mDataProp": "DSLOPHOCPHAN"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_MA"
                },
                {
                    "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },
    
    getList_ThoiGianDangKy: function (strQLSV_NguoiHoc_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSThoiGianLichHoc',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_ThoiGianDangKy(json);
                    me.getList_KetQuaDangKy(strQLSV_NguoiHoc_Id)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_ThoiGianDangKy: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "THOIGIAN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_ThoiGianDangKy"],
            type: "",
            title: "Chọn thời gian",
        }
        edu.system.loadToCombo_data(obj);
    },

    getList_KetQuaHocKy: function (aData) {
        var me = this;
        me.strDaoTao_LopQuanLy_Id = aData.DAOTAO_LOPQUANLY_ID;
        var obj_list = {
            'action': 'NS_ThongTinCanBo/LayDSThoiGianDKTheoLopQL',
            'type': 'GET',
            'strDaoTao_LopQuanLy_Id': aData.DAOTAO_LOPQUANLY_ID,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.genTable_KetQuaHocKy(json)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_KetQuaHocKy: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblHocKy_KetQua",
            aaData: data,
            colPos: {
                center: [0, 1]
            },
            arrClassName: ["btnEdit"],
            aoColumns: [
                {
                    "mDataProp": "TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        if (data.length > 0) {
            $("#tblHocKy_KetQua tbody tr[id=" + data[0].ID + "]").trigger("click");
        }
    },


    getList_HocPhanDangKy: function () {
        var me = this;
        var obj_list = {
            'action': 'NS_ThongTinCanBo/LayDSHocPhanDKTheoLop',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
            'strDaoTao_LopQuanLy_Id': me.strDaoTao_LopQuanLy_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me["dtHocPhanDangKy"] = json;
                    me.genTable_HocPhanDangKy(json);
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_HocPhanDangKy: function (data) {
        var me = this;
        var html = '';
        html += '<th class="text-center fw-normal border-left bg-white">Học đi</th>';
        html += '<th class="text-center fw-normal border-left bg-white">Học lại</th>';
        html += '<th class="text-center fw-normal border-left bg-white">Học nâng điểm</th>';
        data.forEach(e => html += '<th class="text-center fw-normal border-left bg-white" style="width: 70px">' + edu.util.returnEmpty(e.TEN) + '</th>');
        $("#tblLop_KetQua thead tr:eq(1)").html(html);
        document.getElementById("lblHocPhanDangKy_KetQua").colSpan = data.length;
        me.getList_NguoiHocTheoLop();
        //var jsonForm = {
        //    strTable_Id: "tblHocKy_KetQua",
        //    aaData: data,
        //    colPos: {
        //        center: [0, 1]
        //    },
        //    arrClassName: ["btnEdit"],
        //    aoColumns: [
        //        {
        //            "mDataProp": "DAOTAO_CHUONGTRINH_TEN"
        //        }
        //    ]
        //};
        //edu.system.loadToTable_data(jsonForm);
        //if (data.length > 0) {
        //    $("#tblHocKy_KetQua tbody tr[id=" + data[0].ID + "]").trigger("click");
        //}
    },
    
    getList_NguoiHocTheoLop: function () {
        var me = this;
        var obj_list = {
            'action': 'NS_ThongTinCanBo/LayDSNguoiHocTheoLopQL',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
            'strDaoTao_LopQuanLy_Id': me.strDaoTao_LopQuanLy_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me["dtNguoiHocTheoLop"] = json;
                    me.genTable_NguoiHocTheoLop(json)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_NguoiHocTheoLop: function (data) {
        var me = this;
        //var jsonForm = {
        //    strTable_Id: "tblLop_KetQua",
            
        //    aaData: data,
        //    colPos: {
        //        center: [0, 3, 4, 5,6,7,8],
        //    },
        //    aoColumns: [
        //        {
        //            "mDataProp": "QLSV_NGUOIHOC_MASO"
        //        },
        //        {
        //            "mDataP": "TEN",
        //            "mRender": function (nRow, aData) {
        //                return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + ' - ' + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN);
        //            }
        //        },
        //        {
        //            "mDataProp": "QLSV_NGUOIHOC_NGAYSINH"
        //        },
        //        {
        //            "mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
        //        },
        //        {
        //            "mDataProp": "TONGNOPHI"
        //        },
        //        {
        //            "mDataProp": "SOTINHOCDI"
        //        },
        //        {
        //            "mDataProp": "SOTINHOCLAI"
        //        },
        //        {
        //            "mDataProp": "SOTINHOCNANGDIEM"
        //        }
        //    ]
        //};
        //me.dtHocPhanDangKy.forEach((e, index) => {
        //    jsonForm.aoColumns.push(
        //        {
        //            "mRender": function (nRow, aData) {
        //                var iThuTu = edu.system.icolumn++;
        //                return '<span style="width: 70px" id="lblketqua_' + aData.ID + '_' + main_doc.InBangDiem.dtHocPhanDangKy[iThuTu].ID + '"></span>';
        //            }
        //        });
        //    jsonForm.colPos.center.push(9 + index);
        //});
        //edu.system.loadToTable_data(jsonForm);
        var html = '';
        data.forEach((e, index) => {
            html += '<tr>';
            html += '<td class="text-center" scope="row">' + (index + 1) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_MASO) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_HODEM) + ' - ' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_TEN) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_NGUOIHOC_NGAYSINH) + '</td>';
            html += '<td>' + edu.util.returnEmpty(e.QLSV_TRANGTHAINGUOIHOC_TEN) + '</td>';
            html += '<td  class="text-center border-left">' + edu.util.returnEmpty(e.TONGNOPHI) + '</td>';
            html += '<td class="text-center border-left" id="chuyencan' + e.ID + '"></td>';
            html += '<td  class="text-center border-left">' + edu.util.returnEmpty(e.SOTINHOCDI) + '</td>';
            html += '<td  class="text-center border-left">' + edu.util.returnEmpty(e.SOTINHOCLAI) + '</td>';
            html += '<td   class="text-center border-left">' + edu.util.returnEmpty(e.SOTINHOCNANGDIEM) + '</td>';
            me.dtHocPhanDangKy.forEach((ele, index) => {
                html += '<td  class="text-center pointer border-left sv' + e.ID + '" id="' + e.ID +'" style="width: 70px"><span style="width: 70px;" class="btnDSBuoiHoc" id="lblketqua_' + e.ID + '_' + ele.ID + '"></span></td>';
            });
            html += '</tr>';
        });
        $("#tblLop_KetQua tbody").html(html);
        edu.system.genHTML_Progress("zoneprocessDiem", (data.length * me.dtHocPhanDangKy.length));
        data.forEach(e => {
            me.dtHocPhanDangKy.forEach(ele => me.getList_KetQua(e, ele.ID, ele.TEN));
        });
    },
    getList_KetQua: function (objHang, strTenCot_Id, strTenCot) {
        var me = this;
        var obj_list = {
            'action': 'DKH_Chung/KiemTraNguoiHocDangKyHocPhan',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': objHang.ID,
            'strDaoTao_HocPhan_Id': strTenCot_Id,
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    if (dtResult.length > 0) {
                        for (var i = 0; i < dtResult.length; i++) {
                            var strKetQua = ""
                            if (dtResult[i].KETQUA == 1) {
                                strKetQua = 'X';
                                var point = $("#lblketqua_" + objHang.ID + '_' + strTenCot_Id);
                                if ((dtResult[i].SOTIETVANGMAT + dtResult[i].SOBUOIVANGMAT) > 0) {
                                    strKetQua += '(' + edu.util.returnEmpty(dtResult[i].SOTIETVANGMAT) + '/' + edu.util.returnEmpty(dtResult[i].SOBUOIVANGMAT) + ')';
                                    if (dtResult[i].TYLEVANG) strKetQua +=' + ' + edu.util.returnEmpty(dtResult[i].TYLEVANG);
                                    point.attr("tietvang", edu.util.returnEmpty(dtResult[i].SOTIETVANGMAT))
                                    point.attr("buoivang", edu.util.returnEmpty(dtResult[i].SOBUOIVANGMAT))
                                    point.css('color', 'orange')
                                }
                                point.html(strKetQua);
                            }
                        }
                    }
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessDiem", function () {
                    main_doc.InBangDiem.dtNguoiHocTheoLop.forEach(e => {
                        var iTietVang = 0;
                        var iBuoiVang = 0;
                        main_doc.InBangDiem.dtHocPhanDangKy.forEach(ele => {
                            var pointSV = $('#lblketqua_' + e.ID + '_' + ele.ID);
                            if ($(pointSV).attr("tietvang")) {
                                iTietVang += parseInt($(pointSV).attr("tietvang"));
                                iBuoiVang += parseInt($(pointSV).attr("buoivang"));
                            }
                        })
                        if (iTietVang + iBuoiVang) {
                            $("#chuyencan" + e.ID).html("" + iTietVang + '/' + iBuoiVang);
                        }
                    });

                });
            },
            type: "GET",
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },


    getList_NoPhi: function (strId) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSKhoanNoChung',
            'type': 'GET',
            'strQLSV_NguoiHoc_Id': strId,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.genTable_NoPhi(json)
                } else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert("Lỗi: " + JSON.stringify(er));
            },
            type: obj_list.type,
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_NoPhi: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblNo",
            aaData: data,
            colPos: {
                center: [0, 1],
                right: [2]
            },
            aoColumns: [
                {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                },
                {
                    "mDataP": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                },
                {
                    "mDataProp": "NOIDUNG"
                },
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.util.insertSumAfterTable(jsonForm.strTable_Id, [2])
    },


    getList_KhoanPhaiNop: function () {
        var me = this;
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanPhaiNop',
            'versionAPI': 'v1.0',
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }
        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.genDetail_KhoanPhaiNop(data.Data);
                    me.genChiTietKhoanPhaiNop_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_KhoanDuocMien: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanMien',
            'versionAPI': 'v1.0',
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.dtKhoanMien = data.Data;
                    //me.genDetail_KhoanDuocMien(data.Data);
                    me.genChiTietKhoanDuocMien_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_KhoanDaNop: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanDaNop',
            'versionAPI': 'v1.0',
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.genDetail_KhoanDaNop(data.Data);
                    me.genChiTietKhoanDaNop_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_KhoanDaRut: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanDaRut',
            'versionAPI': 'v1.0',
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.dtKhoanDaRut = data.Data;
                    //me.genDetail_KhoanDaRut(data.Data);
                    me.genChiTietKhoanDaRut_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }

                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_NoRiengTungKhoan: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanNoRieng',
            'versionAPI': 'v1.0',
            'pageIndex': 1,
            'pageSize': 1000000000,
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.genDetail_NoRiengTungKhoan(data.Data);
                    me.genChiTietKhoanPhaiNopRieng_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }

                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_NoChungCacKhoan: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanNoChung',
            'versionAPI': 'v1.0',
            'pageIndex': 1,
            'pageSize': 1000000000,
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.genDetail_NoChungCacKhoan(data.Data);
                    me.genChiTietKhoanPhaiNopChung_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }

                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_DuRiengCacKhoan: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanDuRieng',
            'versionAPI': 'v1.0',
            'pageIndex': 1,
            'pageSize': 1000000000,
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.genDetail_DuRiengCacKhoan(data.Data);
                    me.genChiTietKhoanThuaRieng_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }

                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    getList_DuChungCacKhoan: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_ThongTinChung/LayDSKhoanDuChung',
            'versionAPI': 'v1.0',
            'pageIndex': 1,
            'pageSize': 1000000000,
            'strQLSV_NguoiHoc_Id': me.strHSSV_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //me.genDetail_DuChungCacKhoan(data.Data);
                    me.genChiTietKhoanThuaChung_XemThongTinAll(data.Data);
                }
                else {
                    console.log(data.Message);
                }

                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
            },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },

    genChiTietKhoanPhaiNop_XemThongTinAll: function (data) {
        var me = this;
        me.dtKhoanPhaiNop = data;
        var thead = '';
        var $table = "tblChiTietKhoanPhaiNop_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '<th class="td-center">Ngày tạo</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);
        //2. tbody
        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [2, 3],
                right: [4],
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
                , {
                    "mDataProp": "NGAYTAO_DD_MM_YYYY"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [4]);
            $('#' + $table + ' tfoot td:eq(4)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanThuaRieng_XemThongTinAll: function (data) {
        var me = this;
        var thead = '';
        var $table = "tblChiTietKhoanThuaRieng_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-left">Nội dung</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);
        //2. tbody
        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [3, 4],
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (nRow, aData) {
                        return '<span title="' + aData.NOIDUNG + '">' + edu.extend.removeNoiDungDai(aData.NOIDUNG, aData.SOTIEN) + '</span>'
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [5]);
            $('#' + $table + ' tfoot td:eq(5)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanThuaChung_XemThongTinAll: function (data) {
        var me = this;
        var thead = '';
        var $table = "tblChiTietKhoanThuaChung_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-left">Nội dung</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);
        console.log(data);
        //2. tbody
        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [1, 2],
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (nRow, aData) {
                        return '<span title="' + aData.NOIDUNG + '">' + edu.extend.removeNoiDungDai(aData.NOIDUNG, aData.SOTIEN) + '</span>'
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [5]);
            $('#' + $table + ' tfoot td:eq(5)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanDaNop_XemThongTinAll: function (data) {
        var me = this;
        me.dtKhoanDaNop = data;
        var thead = '';
        var $table = "tblChiTietKhoanDaNop_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '<th class="td-center">Số chứng từ</th>';
        thead += '<th class="td-center">Ngày tạo</th>';
        thead += '<th class="td-center">Người tạo</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);

        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [2, 3],
                right: [4]
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
                , {
                    "mDataProp": "CHUNGTU_SO"
                }
                , {
                    "mDataProp": "NGAYTAO_DD_MM_YYYY"
                }
                , {
                    "mDataProp": "NGUOITAO_TENDAYDU"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [4]);
            $('#' + $table + ' tfoot td:eq(4)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanDuocMien_XemThongTinAll: function (data) {
        var me = this;
        var thead = '';
        var $table = "tblChiTietKhoanDuocMien_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-left">Nội dung</th>';
        thead += '<th class="td-right">Số tiền được miễn</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);

        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [3, 4],
                right: [5]
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (nRow, aData) {
                        return '<span title="' + aData.NOIDUNG + '">' + edu.extend.removeNoiDungDai(aData.NOIDUNG, aData.SOTIEN) + '</span>';
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [5]);
            $('#' + $table + ' tfoot td:eq(5)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanDaRut_XemThongTinAll: function (data) {
        var me = this;
        var thead = '';
        var $table = "tblChiTietKhoanDaRut_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-left">Nội dung</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);
        //2. tbody
        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [3, 4],
                right: [5]
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (nRow, aData) {
                        return '<span title="' + aData.NOIDUNG + '">' + edu.extend.removeNoiDungDai(aData.NOIDUNG, aData.SOTIEN) + '</span>'
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [5]);
            $('#' + $table + ' tfoot td:eq(5)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanPhaiNopChung_XemThongTinAll: function (data) {
        var me = this;
        var thead = '';
        var $table = "tblChiTietKhoanPhaiNopChung_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-left">Nội dung</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);
        //2. tbody
        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [3, 4],
                right: [5]
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (nRow, aData) {
                        return '<span title="' + aData.NOIDUNG + '">' + edu.extend.removeNoiDungDai(aData.NOIDUNG, aData.SOTIEN) + '</span>'
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [5]);
            $('#' + $table + ' tfoot td:eq(5)').attr('style', 'text-align: right');
        }
    },
    genChiTietKhoanPhaiNopRieng_XemThongTinAll: function (data) {
        var me = this;
        var thead = '';
        var $table = "tblChiTietKhoanPhaiNopRieng_XemThongTinAll";
        //1. thead
        $("#" + $table + " thead").html('');
        $("#" + $table + " tbody").html('');
        $("#" + $table + " tfoot").html('');
        thead += '<tr>';
        thead += '<th class="td-center td-fixed">Stt</th>';
        thead += '<th class="td-center">Học kỳ</th>';
        thead += '<th class="td-center">Đợt</th>';
        thead += '<th class="td-left">Loại khoản</th>';
        thead += '<th class="td-left">Nội dung</th>';
        thead += '<th class="td-right">Số tiền</th>';
        thead += '</tr>';
        $("#" + $table + " thead").append(thead);
        //2. tbody
        var jsonForm = {
            strTable_Id: $table,
            "aaData": data,
            colPos: {
                left: [3, 4],
                right: [5]
            },
            "aoColumns": [
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                }
                , {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO_DOT"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (nRow, aData) {
                        return '<span title="' + aData.NOIDUNG + '">' + edu.extend.removeNoiDungDai(aData.NOIDUNG, aData.SOTIEN) + '</span>'
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        if (data != null && data.length > 0) {
            edu.system.insertSumAfterTable($table, [5]);
            $('#' + $table + ' tfoot td:eq(5)').attr('style', 'text-align: right');
        }
    },


    getList_QuaTrinhQuyetDinh: function (strNguoiDung_Id) {
        var me = this;
        var obj_list = {
            'action': 'SV_ThongTin/LayDSQDCaNhan',
            'type': 'GET',
            'strNguoiDung_Id': strNguoiDung_Id,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.genTable_QuaTrinhQuyetDinh(dtReRult);
                }
                else {
                    edu.system.alert(data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_QuaTrinhQuyetDinh: function (data, iPager) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblQuyetDinh",
            aaData: data,
            colPos: {
                center: [0, 2, 3],
            },
            aoColumns: [
                {
                    "mDataProp": "SOQUYETDINH"
                },
                {
                    "mDataProp": "NGAYQUYETDINH"
                },
                {
                    "mDataProp": "NGAYHIEULUC"
                },
                {
                    "mDataProp": "NOIDUNG"
                },
                {
                    "mDataProp": "LOAIQUYETDINH_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        /*III. Callback*/
    },


    getList_BuoiHoc: function (strNguoiDung_Id, strDaoTao_HocPhan_Id) {
        var me = this;
        var obj_save = {
            'action': 'XLHV_CC_ThongTin_MH/DSA4BRIDNC4oCS4iFSkkLgkuIhEpIC8P',
            'func': 'pkg_chuyencan_thongtin.LayDSBuoiHocTheoHocPhan',
            'iM': edu.system.iM,
            'strQLSV_NguoiHoc_Id': strNguoiDung_Id,
            'strDaoTao_HocPhan_Id': strDaoTao_HocPhan_Id,
            'strDaoTao_ThoiGianDaoTao_Id': me.strDaoTao_ThoiGianDaoTao_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.genTable_BuoiHoc(dtReRult);
                }
                else {
                    edu.system.alert(obj_save + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_save + " (er): " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_BuoiHoc: function (data, iPager) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblBuoiHoc",
            aaData: data,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "NGAYGHINHAN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.TIETBATDAU) + ' -> ' + edu.util.returnEmpty(aData.TIETKETTHUC);
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPHOCPHAN_TEN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.CANBOGHINHAN_TENDAYDU) + ' - ' + edu.util.returnEmpty(aData.CANBOGHINHAN_TAIKHOAN);
                    }
                },
                {
                    "mDataProp": "KIEUCHUYENCAN_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        data.forEach(e => { if (e.TINHCHAT == 1) $("#tblBuoiHoc #" + e.ID).css({ backgroundColor: "yellow" }) })
        /*III. Callback*/
    },
    
    getList_CanhBao: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_save = {
            'action': 'SV_ThongTin_MH/DSA4BRIKJDUQNCAZNA04CS4iFzQP',
            'func': 'pkg_congthongtin_hssv_thongtin.LayDSKetQuaXuLyHocVu',
            'iM': edu.system.iM,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.genTable_CanhBao(dtReRult);
                }
                else {
                    edu.system.alert(" : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(" (er): " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_CanhBao: function (data, iPager) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblCanhBaoHocVu",
            aaData: data,
            colPos: {
                center: [0, 2],
            },
            aoColumns: [
                {
                    "mRender": function (nRow, aData) {
                        return '<em class="show-in-mobi">Thời gian:</em><span>' + edu.util.returnEmpty(aData.THOIGIAN_HIENTHI) + '</span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<em class="show-in-mobi">Mức xử lý:</em><span>' + edu.util.returnEmpty(aData.MUCXULY_TEN) + '</span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<em class="show-in-mobi">Chương trình học:</em><span>' + edu.util.returnEmpty(aData.DAOTAO_CHUONGTRINH_TEN) + '</span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<em class="show-in-mobi">Lớp:</em><span>' + edu.util.returnEmpty(aData.DAOTAO_LOPQUANLY_TEN) + '</span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<em class="show-in-mobi">Ghi chú:</em><span>' + edu.util.returnEmpty(aData.GHICHU) + '</span>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);

        //edu.system.actionRowSpan("tblLichHoc", [1,2,3]);
        /*III. Callback*/
    },

    getList_DiemRenLuyen: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_save = {
            'action': 'SV_ThongTin_MH/DSA4ChATJC8NNDgkLwIgDykgLwPP',
            'func': 'pkg_congthongtin_hssv_thongtin.LayKQRenLuyenCaNhan',
            'iM': edu.system.iM,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.genTable_DiemRenLuyen(data.Data);
                }
                else {
                    edu.system.alert(" : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(" (er): " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_DiemRenLuyen: function (data) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblDRL_ToanKhoa",
            aaData: data.rsToanKhoa,
            colPos: {
                center: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "QLSV_NGUOIHOC_MASO"
                },
                {
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN);
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.DAOTAO_TOCHUCCHUONGTRINH_TEN) + " (" + edu.util.returnEmpty(aData.DAOTAO_TOCHUCCHUONGTRINH_MA) + ")";
                    }
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "XEPLOAI_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        jsonForm.aoColumns.push({
            "mDataProp": "THOIGIAN"
        });
        jsonForm.strTable_Id = "tblDRL_Nam";
        jsonForm.aaData = data.rsNam;
        edu.system.loadToTable_data(jsonForm);
        jsonForm.strTable_Id = "tblDRL_Ky";
        jsonForm.aaData = data.rsKy;
        edu.system.loadToTable_data(jsonForm);
    },

    getList_TongHopDuLieu: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id) {
        var me = this;
        var obj_save = {
            'action': 'D_BaoCao_MH/DSA4BSAvKRIgIikJLhIuDykoJDQPJiAvKQPP',
            'func': 'pkg_diem_baocao.LayDanhSachHoSoNhieuNganh',
            'iM': edu.system.iM,
            'strTuKhoa': edu.util.getValById('txtSearch_QD'),
            'strNamNhapHoc': edu.util.getValById('txtAAAA'),
            'strKhoaQuanLy_Id': me._khoaQuanLy_Loc(),
            'strHeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
            'strChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh_QD'),
            'strLopQuanLy_Id': edu.util.getValById('dropSearch_Lop_QD'),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_QD').toString(),
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strTN_KeHoach_Id': edu.util.getValById('dropSearch_KeHoachXet'),
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    if (dtReRult.length) {
                        edu.system.genHTML_Progress("zoneprocessXXXXA", dtReRult.length);
                        var strKhoaKiemTra = edu.util.uuid();
                        dtReRult.forEach(e => {
                            me.save_TongHopDuLieu(e.QLSV_NGUOIHOC_ID, e.DAOTAO_TOCHUCCHUONGTRINH_ID, strKhoaKiemTra);
                        });
                    } else {
                        edu.system.alert("Không có dữ liệu");
                    }
                    
                }
                else {
                    edu.system.alert(data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    save_TongHopDuLieu: function (strQLSV_NguoiHoc_Id, strDaoTao_ChuongTrinh_Id, strKhoaKiemTraDuLieu) {
        var me = this;
        var obj_save = {
            'action': 'D_TongHop_XuLy_MH/FS4vJgkuMQU0DSgkNAkuIhUgMQPP',
            'func': 'PKG_DIEM_TONGHOP_XULY.TongHopDuLieuHocTap',
            'iM': edu.system.iM,
            'strKhoaKiemTraDuLieu': strKhoaKiemTraDuLieu,
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
            'strDaoTao_ChuongTrinh_Id': strDaoTao_ChuongTrinh_Id,
            'strPhanLoai_Id': edu.system.getValById('dropAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                }
                else {
                    edu.system.alert(data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(" (er): " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXXA", function () {
                    edu.system.alert("Thực hiện hoàn tất")
                });
            },
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    
    /*------------------------------------------
    --Discription: 2 view thay chỗ nhau: 'DSSV' (danh sách sinh viên) | 'NOMON' (danh sách còn nợ môn).
    --  Ẩn/hiện bằng thuộc tính hidden ở khối bao ngoài (#zoneView_*): .hide() trên .scroll-table-x KHÔNG ăn vì
    --  index.aspx ép `.scroll-table-x { display:flex !important }` -> trước đây bảng nợ môn luôn nằm dưới bảng SV.
    -------------------------------------------*/
    showView: function (strView) {
        var me = this;
        var v = (strView === 'NOMON' || strView === 'KQHT') ? strView : 'DSSV';
        var bDoi = me.strView !== v;
        me.strView = v;
        $("#zoneView_DSSV").prop("hidden", v !== 'DSSV');
        $("#zoneView_NoMon").prop("hidden", v !== 'NOMON');
        $("#zoneView_KQHT").prop("hidden", v !== 'KQHT');
        if (v === 'NOMON') me._syncSticky_NoMon();
        // Vừa chuyển view: sang nợ môn / kết quả học tập thì đưa đầu view lên trên (lặp lại sau khi vẽ xong dữ liệu — lúc bảng còn rỗng
        // trang chưa đủ dài để cuộn); quay về DSSV thì chỉ cuộn khi đầu khối nằm ngoài tầm nhìn.
        if (bDoi) me._cuonDenView(v === 'NOMON' ? "zoneView_NoMon" : (v === 'KQHT' ? "zoneView_KQHT" : "zoneView_DSSV"), v !== 'DSSV');
    },
    // Đưa đầu khối lên đầu màn hình (scroll-margin-top trong CSS chừa thanh menu trên); bLuon=false: chỉ khi khối nằm ngoài tầm nhìn
    _cuonDenView: function (strId, bLuon) {
        var el = document.getElementById(strId);
        if (!el || !el.getBoundingClientRect || el.hidden) return;
        var r = el.getBoundingClientRect();
        if (bLuon || r.top < 60 || r.top > (window.innerHeight || 800) - 120) {
            try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (ex) { el.scrollIntoView(true); }
        }
    },
    reload_DanhSach: function () {
        var me = this;
        me._cacheXuat_DSSV = null;  // tìm kiếm lại = muốn số liệu mới: Xuất Excel lần sau nạp lại từ máy chủ
        if (me.strView === 'NOMON') me.getList_SinhVienNoMon();
        else if (me.strView === 'KQHT') me.open_KQHT();   // nạp lại theo bộ lọc mới (cũng bỏ cache xuất)
        else me.getList_SinhVien();
    },

    // Tên các mục đang chọn của 1 ô chọn (bỏ mục rỗng "Tất cả ..."/"Chọn ...")
    _tenDaChon: function (strId) {
        var arr = [];
        $("#" + strId + " option:selected").each(function () {
            var t = $(this).text().replace(/\s+/g, " ").trim();
            if ($(this).val() && t) arr.push(t);
        });
        return arr;
    },
    // Tên các trạng thái SV đang tích; tích hết (hoặc không tích gì) = không lọc -> []
    _trangThaiDaChon: function () {
        var $all = $(".ckbDSTrangThaiSV_QD"), arr = [];
        $all.filter(":checked").each(function () {
            var t = $("label[for='" + this.id + "']").text().replace(/\s+/g, " ").trim();
            if (t) arr.push(t);
        });
        return (arr.length === 0 || arr.length === $all.length) ? [] : arr;
    },
    // Chụp điều kiện tìm kiếm LÚC BẤM: file xuất mô tả đúng dữ liệu đã nạp + hộp thoại xuất tích sẵn theo đó (quy tắc chung của edu.exporter)
    _snapLoc: function () {
        var me = this;
        var snap = { sel: {}, parts: [], trangThai: [] };
        [
            { label: "Khoa quản lý", id: "dropSearch_KhoaQuanLy_QD" },
            { label: "Hệ đào tạo", id: "dropSearch_HeDaoTao_QD" },
            { label: "Khóa đào tạo", id: "dropSearch_KhoaDaoTao_QD" },
            { label: "Chương trình", id: "dropSearch_ChuongTrinh_QD" },
            { label: "Lớp", id: "dropSearch_Lop_QD" },
            { label: "Kế hoạch xét", id: "dropSearch_KeHoachXet" }
        ].forEach(function (o) {
            var arr = me._tenDaChon(o.id);
            snap.sel[o.id] = arr;
            if (arr.length) snap.parts.push(o.label + ": " + arr.join(", "));
        });
        snap.trangThai = me._trangThaiDaChon();
        if (snap.trangThai.length) snap.parts.push("Trạng thái: " + snap.trangThai.join(", "));
        var strTuKhoa = (edu.util.getValById('txtSearch_QD') || '').trim();
        if (strTuKhoa) snap.parts.push("Từ khóa: " + strTuKhoa);
        return snap;
    },

    getList_SinhVienNoMon: function () {
        var me = this;
        me.showView('NOMON');
        me.snapLoc_NoMon = me._snapLoc();
        // Xóa dữ liệu cũ trước khi nạp: lỗi giữa chừng thì không còn bảng/xuất Excel của lần lọc trước
        me.dtSinhVienNoMon = [];
        me._hayNoMon = null;
        $("#txtTimNhanh_NoMon").val('');
        $("#tblSinhVienNoMon tbody").html('');
        $("#lblNoMon_Tong").html('...');
        $("#lblNoMon_SoSV").html('Đang tải danh sách...');
        var obj_save = {
            'action': 'D_BaoCao_MH/DSA4BSAvKRIgIikPLgwuLwPP',
            'func': 'pkg_diem_baocao.LayDanhSachNoMon',
            'iM': edu.system.iM,

            'strTuKhoa': edu.util.getValById('txtSearch_QD'),
            'strNamNhapHoc': edu.util.getValById('txtAAAA'),
            'strKhoaQuanLy_Id': me._khoaQuanLy_Loc(),
            'strHeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao_QD'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao_QD'),
            'strChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh_QD'),
            'strLopQuanLy_Id': edu.util.getValById('dropSearch_Lop_QD'),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_QD').toString(),
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strTN_KeHoach_Id': edu.util.getValById('dropSearch_KeHoachXet'),
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data || [];
                    me["dtSinhVienNoMon"] = dtReRult;
                    me.genTable_SinhVienNoMon(dtReRult);
                }
                else {
                    $("#lblNoMon_Tong").html('0');
                    $("#lblNoMon_SoSV").html('');
                    edu.system.alert("Danh sách còn nợ môn: " + data.Message, "s");
                }
            },
            error: function (er) {
                $("#lblNoMon_Tong").html('0');
                $("#lblNoMon_SoSV").html('');
                edu.system.alert("Danh sách còn nợ môn (er): " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_SinhVienNoMon: function (data) {
        var me = this;
        data = data || [];
        var objSV = {};
        data.forEach(function (e) { objSV[e.QLSV_NGUOIHOC_MASO || e.QLSV_NGUOIHOC_ID || ''] = 1; });
        me.iSoSV_NoMon = Object.keys(objSV).length;
        me._hayNoMon = null;
        // KHÔNG phân trang: API trả toàn bộ, bảng vẽ toàn bộ trong khung cuộn có tiêu đề dính.
        // (bPaginate cũ chỉ hiện "Hiển thị 10" giả — vẫn vẽ hết — và đổi số dòng thì gọi getList_SinhVien, nhảy về danh sách SV.)
        // Không đụng badge #lblSinhVien_Tong của danh sách SV (trước đây bị ghi đè bằng số dòng nợ môn).
        var jsonForm = {
            strTable_Id: "tblSinhVienNoMon",
            aaData: data,
            colPos: {
                center: [0, 10, 12, 13, 14, 18],
            },
            aoColumns: [
                {
                    "mDataProp": "QLSV_NGUOIHOC_MASO"
                },
                {
                    //"mDataProp": "QLSV_NguoiHoc_Ten - QLSV_NguoiHoc_Ma",
                    mRender: function (nRow, aData) {
                        return edu.util.returnEmpty(aData.QLSV_NGUOIHOC_HODEM) + " " + edu.util.returnEmpty(aData.QLSV_NGUOIHOC_TEN);
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPQUANLY_TEN"
                },
                {
                    mRender: function (nRow, aData) {
                        return edu.util.returnEmpty(aData.DAOTAO_CHUONGTRINH_TEN) + (edu.util.returnEmpty(aData.DAOTAO_CHUONGTRINH_MA) ? " (" + aData.DAOTAO_CHUONGTRINH_MA + ")" : "");
                    }
                },
                {
                    "mDataProp": "DAOTAO_KHOAQUANLY_TEN"
                },
                {
                    "mDataProp": "DAOTAO_KHOADAOTAO_TEN"
                },
                {
                    "mDataProp": "QLSV_TRANGTHAINGUOIHOC_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_HOCTRINH"
                },
                {
                    mRender: function (nRow, aData) {
                        return edu.util.returnEmpty(aData.TENKHOI) + " - " + edu.util.returnEmpty(aData.MAKHOI);
                    }
                },
                {
                    "mDataProp": "DIEM"
                },
                {
                    "mDataProp": "DIEMQUYDOI"
                },
                {
                    "mDataProp": "DIEMQUYDOI_TEN"
                },
                {
                    "mDataProp": "DANHGIA_TEN"
                },
                {
                    "mDataProp": "THOIGIAN"
                },
                {
                    "mDataProp": "DIEM_DANHSACHHOC_TEN"
                }
                , {
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkX' + aData.ID + '"/>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        $("#scrollWrap_NoMon").scrollTop(0).scrollLeft(0);
        me._syncSticky_NoMon();
        me.applyTimNhanh_NoMon();
        // Có dữ liệu rồi mới cuộn được: đưa cả khung bảng (kèm thanh cuộn ngang ở đáy khung) lên trong màn hình
        if (me.strView === 'NOMON') me._cuonDenView("zoneView_NoMon", true);
    },
    // Tiêu đề 2 dòng dính trên: dòng 2 dính ngay dưới dòng 1 (đo khi view đang hiện; ẩn thì giữ mặc định CSS)
    _syncSticky_NoMon: function () {
        var tbl = document.getElementById("tblSinhVienNoMon");
        var h = $("#tblSinhVienNoMon thead tr:eq(0)").outerHeight();
        if (tbl && h > 0) tbl.style.setProperty("--ibd-nomon-h1", Math.round(h) + "px");
    },

    /*------------------------------------------
    --Discription: Cột của danh sách còn nợ môn — dùng chung cho Tìm nhanh trên màn hình và file Excel
    -------------------------------------------*/
    _cols_NoMon: function () {
        var v = edu.util.returnEmpty;
        var G1 = "Thông tin sinh viên", G2 = "Thông tin học tập";
        return [
            { header: "Mã số", field: "QLSV_NGUOIHOC_MASO", group: G1 },
            { header: "Họ tên", group: G1, render: function (r) { return (v(r.QLSV_NGUOIHOC_HODEM) + " " + v(r.QLSV_NGUOIHOC_TEN)).trim(); } },
            { header: "Lớp", field: "DAOTAO_LOPQUANLY_TEN", group: G1 },
            { header: "Chương trình", group: G1, render: function (r) { return v(r.DAOTAO_CHUONGTRINH_TEN) + (v(r.DAOTAO_CHUONGTRINH_MA) ? " (" + v(r.DAOTAO_CHUONGTRINH_MA) + ")" : ""); } },
            { header: "Khoa quản lý", field: "DAOTAO_KHOAQUANLY_TEN", group: G1 },
            { header: "Khóa học", field: "DAOTAO_KHOADAOTAO_TEN", group: G1 },
            { header: "Trạng thái", field: "QLSV_TRANGTHAINGUOIHOC_TEN", group: G1 },
            { header: "Mã học phần", field: "DAOTAO_HOCPHAN_MA", group: G2 },
            { header: "Tên học phần", field: "DAOTAO_HOCPHAN_TEN", group: G2 },
            { header: "Số tín", field: "DAOTAO_HOCPHAN_HOCTRINH", type: "number", align: "center", group: G2 },
            { header: "Khối kiến thức", group: G2, render: function (r) { return v(r.TENKHOI) + (v(r.MAKHOI) ? " - " + v(r.MAKHOI) : ""); } },
            { header: "Điểm", field: "DIEM", type: "number", align: "center", group: G2 },
            { header: "Điểm quy đổi", field: "DIEMQUYDOI", type: "number", align: "center", group: G2 },
            { header: "Điểm chữ", field: "DIEMQUYDOI_TEN", align: "center", group: G2 },
            { header: "Đánh giá", field: "DANHGIA_TEN", group: G2 },
            { header: "Thời gian", field: "THOIGIAN", group: G2 },
            { header: "Lớp tín chỉ", field: "DIEM_DANHSACHHOC_TEN", group: G2 }
        ];
    },
    // Chuỗi tìm kiếm (bỏ dấu) của từng dòng nợ môn — dựng 1 lần cho mỗi lần nạp
    _hay_NoMon: function () {
        var me = this;
        if (me._hayNoMon) return me._hayNoMon;
        var cols = me._cols_NoMon(), dt = me.dtSinhVienNoMon || [];
        me._hayNoMon = dt.map(function (r) {
            var parts = cols.map(function (c) { return c.render ? c.render(r) : edu.util.returnEmpty(r[c.field]); });
            return edu.system.change_alias(parts.join(" "));
        });
        return me._hayNoMon;
    },
    _tuKhoa_NoMon: function () {
        return edu.system.change_alias(String($("#txtTimNhanh_NoMon").val() || ""));
    },
    // Tìm nhanh trên màn hình (không gọi lại máy chủ); badge = số dòng đang hiện / tổng
    applyTimNhanh_NoMon: function () {
        var me = this;
        var dt = me.dtSinhVienNoMon || [];
        var q = me._tuKhoa_NoMon();
        var rows = document.querySelectorAll("#tblSinhVienNoMon > tbody > tr");
        var iHien = dt.length;
        if (q && rows.length === dt.length) {
            var hay = me._hay_NoMon();
            iHien = 0;
            for (var i = 0; i < rows.length; i++) {
                var bOk = hay[i].indexOf(q) > -1;
                rows[i].style.display = bOk ? "" : "none";
                if (bOk) iHien++;
            }
        } else {
            for (var j = 0; j < rows.length; j++) rows[j].style.display = "";
        }
        var fmt = function (n) { return Number(n).toLocaleString("vi-VN"); };
        $("#lblNoMon_Tong").html(q ? fmt(iHien) + " / " + fmt(dt.length) : fmt(dt.length));
        $("#lblNoMon_SoSV").html(dt.length
            ? "dòng (học phần nợ) · " + fmt(me.iSoSV_NoMon || 0) + " sinh viên"
            : "Không có sinh viên còn nợ môn theo điều kiện lọc");
    },

    /*------------------------------------------
    --Discription: Xuất Excel danh sách còn nợ môn qua chuẩn chung edu.exporter (Corei/exportexcel.js):
    --  hộp thoại hỏi trước khi xuất + LỌC THÊM KHI XUẤT (tích chọn nhiều: lớp, học phần, khối kiến thức, đánh giá, thời gian...),
    --  ô từ khóa chung; mặc định tích sẵn theo bộ lọc đã chọn ngoài màn hình lúc bấm "Danh sách còn nợ môn".
    --  Đang gõ "Tìm nhanh" thì chỉ xuất các dòng đang hiện (ghi từ khóa vào phụ đề file).
    -------------------------------------------*/
    exportExcel_NoMon: function () {
        var me = this;
        if (!(me.dtSinhVienNoMon || []).length) {
            edu.system.alert('Chưa có dữ liệu. Vui lòng bấm "Danh sách còn nợ môn" để nạp danh sách trước.', 'w');
            return;
        }
        me._ensureExporter(function (exp) {
            exp.exportWithConfirm(me._optsExport_NoMon());
        });
    },
    _optsExport_NoMon: function () {
        var me = this;
        var v = edu.util.returnEmpty;
        var snap = me.snapLoc_NoMon || { sel: {}, parts: [], trangThai: [] };
        var dt = me.dtSinhVienNoMon || [];
        var q = me._tuKhoa_NoMon(), rows = dt;
        if (q) {
            var hay = me._hay_NoMon();
            rows = dt.filter(function (e, i) { return hay[i].indexOf(q) > -1; });
        }
        var subs = [];
        if (snap.parts.length) subs.push(snap.parts.join("; "));
        if (q) subs.push("Tìm nhanh trên màn hình: \"" + String($("#txtTimNhanh_NoMon").val()).trim() + "\"");
        return {
            fileName: "DSSV_ConNoMon",
            title: "DANH SÁCH SINH VIÊN CÒN NỢ MÔN",
            subTitles: subs,
            columns: me._cols_NoMon(),
            data: rows,
            filters: [
                { label: "Khoa quản lý", field: "DAOTAO_KHOAQUANLY_TEN", selected: snap.sel.dropSearch_KhoaQuanLy_QD || [] },
                { label: "Khóa học", field: "DAOTAO_KHOADAOTAO_TEN", selected: snap.sel.dropSearch_KhoaDaoTao_QD || [] },
                { label: "Chương trình", field: "DAOTAO_CHUONGTRINH_TEN", selected: snap.sel.dropSearch_ChuongTrinh_QD || [] },
                { label: "Lớp", field: "DAOTAO_LOPQUANLY_TEN", selected: snap.sel.dropSearch_Lop_QD || [] },
                { label: "Trạng thái", field: "QLSV_TRANGTHAINGUOIHOC_TEN", selected: snap.trangThai || [] },
                { label: "Khối kiến thức", get: function (r) { return v(r.TENKHOI) + (v(r.MAKHOI) ? " - " + v(r.MAKHOI) : ""); } },
                { label: "Học phần", get: function (r) { return v(r.DAOTAO_HOCPHAN_TEN) + (v(r.DAOTAO_HOCPHAN_MA) ? " (" + v(r.DAOTAO_HOCPHAN_MA) + ")" : ""); } },
                { label: "Đánh giá", field: "DANHGIA_TEN" },
                { label: "Thời gian", field: "THOIGIAN" }
            ]
        };
    },

    /*------------------------------------------
    --Discription: [KQHT] View 3 — Kết quả học tập theo phạm vi tổng hợp (Học kỳ / Năm học / Toàn khóa ...)
    --  Hàm: pkg_diem_baocao.LayDanhSachHoSoNhieuNganh, CÙNG tham số với danh sách SV (_req_DSSV: từ khóa, khoa, hệ, khóa, CTĐT, lớp,
    --  trạng thái, kế hoạch xét) + 2 tham số phạm vi: strPhamViTongHopDiem_Id = Id ô "Phạm vi tổng hợp";
    --  strDaoTao_ThoiGianDaoTao_Id = giá trị ô theo phạm vi (Năm học: năm, vd 2025; Học kỳ: Id kỳ; Toàn khóa: rỗng).
    --  GIẢ ĐỊNH: tên 2 tham số str* theo quy ước Param* -> str*, chờ BE xác nhận controller D_BaoCao_MH đã nhận 2 tham số này.
    --  Cột + tiêu đề theo mẫu của sếp — GIỮ ĐỒNG BỘ với ApisQuanLyDiem/Modules/tracuudiem/script/tracuudiem.js (_cot_KQHT).
    --  Hiển thị có phân trang; "Xuất Excel" (edu.exporter) nạp lại TOÀN BỘ đúng điều kiện của lần xem gần nhất.
    -------------------------------------------*/
    PHAMVI_TEN_KQHT: { TOANKHOA: "Toàn khóa", NHIEUKY: "Nhiều kỳ", NAMHOC: "Năm học", HOCKY: "Học kỳ", DOTHOC: "Đợt học" },
    _esc_KQHT: function (s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    // Phạm vi đang chọn: Id, mã (TOANKHOA/NAMHOC/HOCKY... = thuộc tính id của option), tên hiển thị, giá trị theo phạm vi
    _phamVi_KQHT: function () {
        var me = this;
        var strId = edu.util.getValById("dropPhanViTongHop") || "";
        var $op = $("#dropPhanViTongHop option:selected");
        var strMa = strId ? ($op.attr("id") || "") : "";
        var strTen = strId ? (me.PHAMVI_TEN_KQHT[strMa] || $.trim($op.text())) : "";
        var strDrop = "dropPhanViTongHop_" + strMa;
        // Toàn khóa không có ô giá trị -> gửi rỗng
        var bCoO = !!strMa && strMa !== "TOANKHOA" && $("#" + strDrop).length > 0;
        var giaTri = bCoO ? edu.util.getValById(strDrop) : "";   // ô chọn nhiều trống: Core trả null
        if (giaTri === null || giaTri === undefined) giaTri = "";
        return {
            id: strId,
            ma: strMa,
            ten: strTen,
            canGiaTri: bCoO,
            giaTri: String(giaTri),
            giaTriTen: bCoO ? me._tenDaChon(strDrop).join(", ") : ""
        };
    },
    // Tiêu đề nhóm cột kết quả: "KẾT QUẢ HỌC TẬP HỌC KỲ 2026_2027_2" / "KẾT QUẢ HỌC TẬP NĂM HỌC 2025" / "KẾT QUẢ HỌC TẬP TOÀN KHÓA"
    _tieuDeNhom_KQHT: function (pv) {
        var s = "KẾT QUẢ HỌC TẬP";
        if (pv && pv.ten) s += " " + pv.ten.toUpperCase();
        if (pv && pv.giaTriTen) s += " " + pv.giaTriTen;
        return s;
    },
    // Nhãn nút đổi theo phạm vi: "Kết quả học tập theo Học kỳ" ...; chưa chọn phạm vi thì để nhãn đầy đủ
    _capNhatNhan_KQHT: function () {
        var pv = this._phamVi_KQHT();
        $("#lblBtnKetQuaHocTap_IBD").text("Kết quả học tập theo " + (pv.ten || "Học kỳ - Năm học - Toàn khóa"));
    },
    // Cột theo mẫu của sếp (tên trường viết HOA vì API trả HOA; kiểu khác đã chuẩn hóa ở _chuanHoaKhoa_KQHT). Dùng chung bảng + file Excel.
    _cot_KQHT: function (strNhomKQ) {
        var TT = "THÔNG TIN NGƯỜI HỌC", TK = "TỔNG HỢP TOÀN KHÓA", KQ = strNhomKQ || "KẾT QUẢ HỌC TẬP";
        function e(v) { return (v === null || v === undefined) ? "" : String(v); }
        return [
            { header: "Mã số", field: "QLSV_NGUOIHOC_MASO", group: TT },
            { header: "Họ và tên", group: TT, render: function (r) { return $.trim(e(r.QLSV_NGUOIHOC_HODEM) + " " + e(r.QLSV_NGUOIHOC_TEN)); } },
            { header: "Ngày sinh", field: "QLSV_NGUOIHOC_NGAYSINH", align: "center", group: TT },
            { header: "Trạng thái", field: "QLSV_TRANGTHAINGUOIHOC_TEN", group: TT },
            { header: "Tên lớp", field: "DAOTAO_LOPQUANLY_MA", group: TT },      // mẫu ghi "Tên lớp" = daotao_lopquanly_ma
            { header: "Tên chương trình", field: "DAOTAO_CHUONGTRINH_TEN", group: TT },
            { header: "Mã chương trình", field: "DAOTAO_CHUONGTRINH_MA", group: TT },
            { header: "Tên khóa", field: "DAOTAO_KHOADAOTAO_TEN", group: TT },
            { header: "Mã khóa", field: "DAOTAO_KHOADAOTAO_MA", group: TT },
            { header: "Khoa quản lý", field: "DAOTAO_KHOAQUANLY_TEN", group: TT },
            { header: "Hệ đào tạo", field: "DAOTAO_HEDAOTAO_TEN", group: TT },
            { header: "ĐTBTL Hệ 4", field: "DTBTICHLUYHE4TOANKHOA", type: "number", align: "center", group: TK },
            { header: "ĐTBTL Hệ 10", field: "DTBTICHLUYHE10TOANKHOA", type: "number", align: "center", group: TK },
            { header: "Số TCTL", field: "SOTCTICHLUYTOANKHOA", type: "number", align: "center", group: TK },
            { header: "Tổng số ĐVHT/TC", field: "TONGSOTC", type: "number", align: "center", group: KQ },          // tổng TC trong phạm vi (DIEM_TONGHOPKETQUA.TONGSOTINCHI)
            { header: "Tổng số ĐVHT/TC tích lũy", field: "SOTCDAT", type: "number", align: "center", group: KQ }, // TC đạt trong phạm vi (SOTCDAT)
            { header: "Số học phần học lại", field: "SOHPHOCLAI", type: "number", align: "center", group: KQ },
            { header: "Số học phần thi lại", field: "SOHPTHILAI", type: "number", align: "center", group: KQ },
            { header: "Điểm trung bình học tập hệ 10", field: "DTBCHE10", type: "number", align: "center", group: KQ },
            { header: "Điểm trung bình học tập hệ 4", field: "DTBCHE4", type: "number", align: "center", group: KQ },
            { header: "Điểm trung bình học tập hệ 10 - tích lũy", field: "DTBTLHE10", type: "number", align: "center", group: KQ },
            { header: "Điểm trung bình học tập hệ 4 - tích lũy", field: "DTBTLHE4", type: "number", align: "center", group: KQ },
            { header: "Xếp loại học tập", field: "XLHT_XEPLOAI_TEN", group: KQ },
            { header: "Xếp loại rèn luyện", field: "DRL_XEPLOAI_TEN", group: KQ },
            { header: "Điểm rèn luyện", field: "DRL_DIEM", type: "number", align: "center", group: KQ },
            { header: "Tình hình nộp học phí", field: "TONGNOPHI", type: "number", format: "int", align: "right", sum: true }
        ];
    },
    // Tiêu đề bảng 2 tầng dựng từ _cot_KQHT: tầng 1 = nhóm (gộp ngang), cột không nhóm gộp dọc; STT thuộc nhóm đầu như mẫu
    _dungTieuDe_KQHT: function (strNhomKQ) {
        var me = this;
        var cols = me._cot_KQHT(strNhomKQ);
        var all = [{ header: "STT", group: cols[0].group }].concat(cols);
        var r1 = "", r2 = "";
        for (var j = 0; j < all.length;) {
            var c = all[j];
            if (!c.group) {
                r1 += '<th rowspan="2">' + me._esc_KQHT(c.header) + '</th>';
                j++;
                continue;
            }
            var k = j;
            while (k + 1 < all.length && all[k + 1].group === c.group) k++;
            r1 += '<th colspan="' + (k - j + 1) + '">' + me._esc_KQHT(c.group) + '</th>';
            for (var m = j; m <= k; m++) r2 += '<th>' + me._esc_KQHT(all[m].header) + '</th>';
            j = k + 1;
        }
        $("#tblKQHT_IBD thead").html('<tr>' + r1 + '</tr><tr>' + r2 + '</tr>');
        $("#tblKQHT_IBD tbody").html("");
    },
    // BE có thể trả tên cột kiểu PascalCase (mẫu ghi DTBTichLuyHe4ToanKhoa...) -> thêm khóa viết HOA, giá trị giữ nguyên
    _chuanHoaKhoa_KQHT: function (rows) {
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            for (var k in r) {
                if (!Object.prototype.hasOwnProperty.call(r, k)) continue;
                var K = k.toUpperCase();
                if (K !== k && !(K in r)) r[K] = r[k];
            }
        }
        return rows;
    },
    // Cột nào trong mẫu mà API không trả thì báo ở Console (1 lần) để gửi BE; các ô đó để trống
    _canhBaoThieuCot_KQHT: function (rows) {
        var me = this;
        if (me._bDaCanhBao_KQHT || !rows.length) return;
        me._bDaCanhBao_KQHT = true;
        var arrCan = ["QLSV_NGUOIHOC_HODEM", "QLSV_NGUOIHOC_TEN"];
        me._cot_KQHT().forEach(function (c) { if (c.field) arrCan.push(c.field); });
        var arrThieu = arrCan.filter(function (f) {
            for (var i = 0; i < rows.length; i++) if (f in rows[i]) return false;
            return true;
        });
        if (arrThieu.length && window.console) {
            console.warn("[inbangdiem] pkg_diem_baocao.LayDanhSachHoSoNhieuNganh chưa trả các cột: " + arrThieu.join(", ") + " (các ô này để trống, cần báo BE). Dòng mẫu:", rows[0]);
        }
    },
    _oHienThi_KQHT: function (c, r) {
        var v = c.render ? c.render(r) : r[c.field];
        if (v === null || v === undefined) return "";
        if (c.field === "TONGNOPHI" && String(v) !== "") v = edu.util.formatCurrency(v);
        return this._esc_KQHT(v);
    },
    // Tham số = tham số danh sách SV + 2 tham số phạm vi; dùng chung cho xem từng trang và Xuất Excel toàn bộ
    _req_KQHT: function (pv) {
        return $.extend(this._req_DSSV(), {
            'strPhamViTongHopDiem_Id': pv.id,
            'strDaoTao_ThoiGianDaoTao_Id': pv.giaTri        // Năm học: năm (vd 2025); Học kỳ: Id kỳ; Toàn khóa: rỗng
        });
    },
    open_KQHT: function () {
        var me = this;
        var pv = me._phamVi_KQHT();
        if (!pv.id) {
            edu.system.alert('Vui lòng chọn "Phạm vi tổng hợp" (Học kỳ / Năm học / Toàn khóa...) trước khi xem kết quả học tập.', 'w');
            return;
        }
        if (pv.canGiaTri && !pv.giaTri) {
            edu.system.alert('Vui lòng chọn giá trị cho phạm vi "' + pv.ten + '".', 'w');
            return;
        }
        // Chụp điều kiện lúc bấm: phân trang + Xuất Excel dùng đúng điều kiện này (không đọc lại ô lọc)
        me.objLoc_KQHT = me._req_KQHT(pv);
        var snap = me._snapLoc();
        snap.parts.unshift("Phạm vi: " + pv.ten + (pv.giaTriTen ? " " + pv.giaTriTen : ""));
        snap.pv = pv;
        snap.nhom = me._tieuDeNhom_KQHT(pv);
        me.snapLoc_KQHT = snap;
        me._cacheXuat_KQHT = null;
        edu.system.pageIndex_default = 1;
        $("#lblKQHT_TieuDe_IBD").text("Kết quả học tập theo " + pv.ten + (pv.giaTriTen ? ": " + pv.giaTriTen : ""));
        $("#lblKQHT_Tong_IBD").html("...");
        $("#lblKQHT_DieuKien_IBD").text(snap.parts.join("; "));
        me._dungTieuDe_KQHT(snap.nhom);
        me.showView('KQHT');
        me.getList_KQHT();
    },
    // Nạp 1 trang (thanh phân trang gọi lại hàm này với edu.system.pageIndex_default/pageSize_default mới)
    getList_KQHT: function () {
        var me = this;
        if (!me.objLoc_KQHT) return;
        var obj_save = $.extend({}, me.objLoc_KQHT, {
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default
        });
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var rows = me._chuanHoaKhoa_KQHT(data.Data || []);
                    me.dtKQHT = rows;
                    me._canhBaoThieuCot_KQHT(rows);
                    me.genTable_KQHT(rows, parseInt(data.Pager, 10) || rows.length);
                }
                else {
                    $("#lblKQHT_Tong_IBD").html("0");
                    edu.system.alert("Kết quả học tập: " + data.Message, "w");
                }
            },
            error: function (er) {
                $("#lblKQHT_Tong_IBD").html("0");
                edu.system.alert("Kết quả học tập (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    genTable_KQHT: function (data, iPager) {
        var me = this;
        $("#lblKQHT_Tong_IBD").html(iPager);
        var cols = me._cot_KQHT(me.snapLoc_KQHT ? me.snapLoc_KQHT.nhom : "");
        var aoColumns = [], center = [0], right = [];
        cols.forEach(function (c, i) {
            aoColumns.push({ "mRender": function (nRow, aData) { return me._oHienThi_KQHT(c, aData); } });
            if (c.align === "center") center.push(i + 1);   // +1 vì cột STT do loadToTable_data tự thêm
            if (c.align === "right") right.push(i + 1);
        });
        edu.system.loadToTable_data({
            strTable_Id: "tblKQHT_IBD",
            bPaginate: {
                strFuntionName: "main_doc.InBangDiem.getList_KQHT()",
                iDataRow: iPager
            },
            aaData: data,
            colPos: { center: center, right: right },
            aoColumns: aoColumns
        });
        if (!data.length) {
            // Core không vẽ dòng "không có dữ liệu"; bỏ luôn thanh phân trang của lần trước
            $("#tblKQHT_IBD tbody").html('<tr><td colspan="' + (cols.length + 1) + '" class="text-center">Không tìm thấy dữ liệu!</td></tr>');
            $(".zone-pag-headertblKQHT_IBD, .zone-pag-footertblKQHT_IBD").remove();
        }
        // Core chèn thanh phân trang ngay trước + sau bảng (tức bên trong khung cuộn) -> đưa ra ngoài khung để luôn nhìn thấy
        $(".zone-pag-headertblKQHT_IBD").insertBefore("#scrollWrap_KQHT");
        $(".zone-pag-footertblKQHT_IBD").insertAfter("#scrollWrap_KQHT");
        $("#scrollWrap_KQHT").scrollTop(0).scrollLeft(0);
        if (me.strView === 'KQHT') me._cuonDenView("zoneView_KQHT", true);
    },
    /*------------------------------------------
    --Discription: [KQHT] Xuất Excel qua edu.exporter: nạp lại TOÀN BỘ (pageSize lớn) theo điều kiện lần xem gần nhất,
    --  tiêu đề 2 tầng giống bảng, hỏi trước khi xuất + lọc thêm (tích sẵn theo bộ lọc ngoài màn hình).
    -------------------------------------------*/
    exportExcel_KQHT: function () {
        var me = this;
        if (!me.objLoc_KQHT) {
            edu.system.alert('Chưa có dữ liệu để xuất. Vui lòng bấm "Kết quả học tập theo ..." trước.', 'w');
            return;
        }
        if (me._bNapXuat_KQHT) return;   // đang nạp toàn bộ: bỏ qua các lần bấm thêm
        me._ensureExporter(function (exp) {
            me._napToanBo_KQHT(function (rows, iTong) {
                if (!rows.length) {
                    edu.system.alert("Không có sinh viên nào theo điều kiện đang xem.", "w");
                    return;
                }
                exp.exportWithConfirm(me._optsExport_KQHT(rows, iTong));
            });
        });
    },
    // Cùng API, cùng điều kiện, pageSize lớn. Giữ kết quả 5 phút; bấm xem lại / Tìm kiếm (open_KQHT) thì bỏ.
    _napToanBo_KQHT: function (cb) {
        var me = this;
        var strKhoa = JSON.stringify(me.objLoc_KQHT);
        var c = me._cacheXuat_KQHT;
        if (c && c.key === strKhoa && Date.now() - c.at < 5 * 60 * 1000) { cb(c.rows, c.iTong); return; }
        var obj_save = $.extend({}, me.objLoc_KQHT, { 'pageIndex': 1, 'pageSize': 1000000 });
        me._bNapXuat_KQHT = true;
        edu.system.makeRequest({
            success: function (data) {
                me._bNapXuat_KQHT = false;
                if (data.Success) {
                    var rows = me._chuanHoaKhoa_KQHT(data.Data || []);
                    var iTong = parseInt(data.Pager, 10) || rows.length;
                    me._cacheXuat_KQHT = { key: strKhoa, rows: rows, iTong: iTong, at: Date.now() };
                    cb(rows, iTong);
                }
                else {
                    edu.system.alert("Xuất Excel kết quả học tập: " + data.Message, "w");
                }
            },
            error: function (er) {
                me._bNapXuat_KQHT = false;
                edu.system.alert("Xuất Excel kết quả học tập (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    _optsExport_KQHT: function (rows, iTong) {
        var me = this;
        var snap = me.snapLoc_KQHT || { pv: {}, nhom: "", parts: [], sel: {}, trangThai: [] };
        var CON_NO = "Còn nợ tài chính", KHONG_NO = "Không nợ";
        return {
            fileName: "KetQuaHocTap_" + (snap.pv.ma || "SinhVien"),
            title: "KẾT QUẢ HỌC TẬP CỦA SINH VIÊN",
            subTitles: snap.parts.length ? [snap.parts.join("; ")] : [],
            // Máy chủ trả thiếu so với tổng số thì báo rõ, không giả vờ xuất đủ
            notice: rows.length < iTong ? ("Máy chủ chỉ trả " + rows.length.toLocaleString("vi-VN") + " / " + iTong.toLocaleString("vi-VN")
                + " sinh viên — file sẽ thiếu. Hãy thu hẹp điều kiện rồi xuất lại.") : "",
            columns: me._cot_KQHT(snap.nhom),
            data: rows,
            filters: [
                { label: "Tài chính", get: function (r) { return (Number(r.TONGNOPHI) || 0) > 0 ? CON_NO : KHONG_NO; } },
                { label: "Trạng thái", field: "QLSV_TRANGTHAINGUOIHOC_TEN", selected: snap.trangThai || [] },
                { label: "Khoa quản lý", field: "DAOTAO_KHOAQUANLY_TEN", selected: snap.sel.dropSearch_KhoaQuanLy_QD || [] },
                { label: "Hệ đào tạo", field: "DAOTAO_HEDAOTAO_TEN", selected: snap.sel.dropSearch_HeDaoTao_QD || [] },
                { label: "Khóa", field: "DAOTAO_KHOADAOTAO_TEN", selected: snap.sel.dropSearch_KhoaDaoTao_QD || [] },
                { label: "Chương trình", field: "DAOTAO_CHUONGTRINH_TEN", selected: snap.sel.dropSearch_ChuongTrinh_QD || [] },
                { label: "Lớp", field: "DAOTAO_LOPQUANLY_TEN", selected: snap.sel.dropSearch_Lop_QD || [] },
                { label: "Xếp loại học tập", field: "XLHT_XEPLOAI_TEN" },
                { label: "Xếp loại rèn luyện", field: "DRL_XEPLOAI_TEN" }
            ]
        };
    },

    /*------------------------------------------
    --Discription: Bộ xuất Excel chung edu.exporter (Corei/exportexcel.js). indexi.aspx nạp sẵn; index.aspx (shell chạy trang này)
    --  CHƯA nạp -> tự nạp 1 lần rồi đăng ký giống indexi.aspx: edu['exporter'] = new exportexcel().
    --  Cần exportexcel.js >= 1.9.4: hộp thoại tự nhận Bootstrap 5 (nút Đóng/× dùng data-bs-dismiss).
    -------------------------------------------*/
    _ensureExporter: function (cb) {
        var ready = function () { return !!(window.edu && edu.exporter && typeof edu.exporter.exportWithConfirm === "function"); };
        var dangKy = function () { if (!ready() && typeof window.exportexcel === "function" && window.exportexcelApi) edu.exporter = new window.exportexcel(); };
        dangKy();
        if (ready()) { if (cb) cb(edu.exporter); return; }
        if (!window.__ibdNapExporter) {
            window.__ibdNapExporter = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "Corei/exportexcel.js?v=1.9.4.0";
                s.onload = function () { resolve(); };
                s.onerror = function () { window.__ibdNapExporter = null; reject(new Error("không tải được Corei/exportexcel.js")); };
                document.head.appendChild(s);
            });
        }
        window.__ibdNapExporter.then(function () {
            dangKy();
            if (!ready()) throw new Error("Corei/exportexcel.js không đăng ký được edu.exporter");
            return true;
        }).then(null, function (ex) {
            if (cb) edu.system.alert("Chưa dùng được chức năng Xuất Excel chung: " + ex.message + ". Kiểm tra file Corei/exportexcel.js trên máy chủ.", "w");
            else if (window.console) console.warn("[inbangdiem] " + ex.message);
            return false;
        }).then(function (bOk) {
            if (bOk && cb) cb(edu.exporter);
        });
    },
}