/*----------------------------------------------
--Author: Văn Hiệp
--Phone: 
--Date of created: 
--Input: 
--Output:
--Note:
----------------------------------------------*/
function LopHocPhan() { };
LopHocPhan.prototype = {
    dtLopHocPhan: [],
    strLopHocPhan_Id: '',
    dtSinhVien: [],
    arrSinhVien_Id: [],
    dtPhanLoai: [],
    dtXacNhan: [],
    dtKhoiLuongCaNhan: [],
    strGiangVien_Id: '',

    init: function () {
        var me = this;
        me['strHead'] = $("#tblDuyetBuoiHoc thead").html();
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        edu.system.pageSize_default = 10;
        me.initDisplayMode();
        me.getList_HeDaoTao();
        me.getList_KhoaDaoTao();
        me.getList_ChuongTrinhDaoTao();
        
        //me.getList_LopQuanLy();
        me.getList_KhoaQuanLy();
        me.getList_ThoiGian();
        me.getList_KeHoachChung();
        me.getList_ThoiGianDaoTao();
        me.getList_CCTC();
        me.getList_HS();
        me.getList_HinhThucHoc();
        //me.getList_KeHoachChiTiet();

        $("#dropSearch_ThoiGian").on("select2:select", function () {
            me.getList_KeHoachChung();
        });
        $("#dropSearch_KeHoach").on("select2:select", function () {
            me.getList_KeHoachChiTiet();
        });
        $("#dropSearch_KeHoachChiTiet").on("select2:select", function () {
            me.getList_DotHoc();
            me.getList_DonViHP();
            me.getList_HocPhan_KeHoach();
        });
        $("#dropSearch_DotHoc").on("select2:select", function () {
            me.getList_DonViHP();
            me.getList_HocPhan_KeHoach();
        });
        $("#dropSearch_DonViHP").on("select2:select", function () {
            me.getList_HocPhan_KeHoach();
        });
        $("#dropSearch_HocPhan").on("select2:select", function () {
            me.getList_LopHocPhan();
        });
        $("#dropLoaiXacNhan").on("select2:select", function () {
            me.getList_TinhTrang();
        });
        $("#dropSearch_DonViThanhVien").on("select2:select", function () {
            me.getList_HS();
        });

        $(".btnClose").click(function () {
            me.toggle_form();
        });
        $(".btnAdd").click(function () {
            me.toggle_edit();
        });

        // Xuất Excel (cùng pattern với DaQHHT) — click nút hoặc Ctrl+G
        $("#btnXuatExcel_LopHocPhan").click(function (e) {
            if (e && e.preventDefault) { e.preventDefault(); e.stopPropagation(); }
            me.exportExcel_LopHocPhan();
        });
        $(document).off('keydown.lhp_export').on('keydown.lhp_export', function (e) {
            // Skip nếu đang ở trong input/textarea hoặc form Edit lớp đang mở
            if (/^(input|textarea|select)$/i.test((e.target && e.target.tagName) || '')) return;
            if (!$("#tblLopHocPhan").length) return;
            if ((e.ctrlKey || e.metaKey) && (e.key === 'g' || e.key === 'G' || e.which === 71)) {
                e.preventDefault();
                e.stopPropagation();
                me.exportExcel_LopHocPhan();
            }
        });
        $("#dropSearch_ThoiGianDaoTao").on("select2:select", function () {
            me.getList_HeDaoTao();
            me.getList_KhoaToChuc();
            me.getList_HocPhan();
            me.getList_LopHocPhanAdd();
            me.resetCombobox(this);
        });
        $('#dropSearch_HeDaoTao').on('select2:select', function (e) {

            me.getList_KhoaDaoTao();
            me.getList_ChuongTrinhDaoTao();
            ////me.getList_LopQuanLy();
            me.getList_HocPhan();
            me.resetCombobox(this);
        });
        $('#dropSearch_KhoaDaoTao').on('select2:select', function (e) {

            me.getList_ChuongTrinhDaoTao();
            //me.getList_LopQuanLy();
            me.getList_HocPhan();
            me.resetCombobox(this);
        });
        $('#dropSearch_ChuongTrinh').on('select2:select', function (e) {

            //me.getList_LopQuanLy();
            me.getList_HocPhan();
            me.resetCombobox(this);
        });
        $('#dropSearch_Lop').on('select2:select', function (e) {

            var x = $(this).val();
            me.getList_HocPhan();
            me.resetCombobox(this);
        });
        $('#dropSearch_NguoiThu').on('select2:select', function (e) {

            me.resetCombobox(this);
        });
        $('#dropSearch_KhoaQuanLy').on('select2:select', function (e) {
            me.getList_ChuongTrinhDaoTao();
            me.getList_HocPhan();
            me.resetCombobox(this);
        });
        $('#dropSearch_NamNhapHoc').on('select2:select', function (e) {

            me.resetCombobox(this);
        });
        $('#dropSearch_HocPhanAdd').on('select2:select', function (e) {
            me.getList_LopHocPhanAdd();
            me.resetCombobox(this);
        });
        $("#dropLopCuoi").on("select2:select", function () {
            me.getList_DangKyHocKQ();
        });

        $('#dropSearch_HocPhan').on('select2:select', function (e) {
            me.getList_LopHocPhan();
        });
        $("#btnSearch").click(function (e) {
            me.datCheDoXem("LOP");
            me.getList_LopHocPhan();
        });
        // [2026-12-09] Đông Á: view theo Giảng viên - Lớp (mỗi dòng = 1 GV của 1 lớp) — PKG_KLGV_V2_KEHOACH.LayDSKLGD_DuLieu_GiangVien,
        // cùng tham số + cột như LayDSKLGD_DuLieu nên dùng chung bảng, phân trang, Xuất Excel
        $("#btnSearch_GVLop").click(function (e) {
            me.datCheDoXem("GVLOP");
            me.getList_LopHocPhan();
        });
        $("#btnSearchAdd").click(function (e) {
            me.getList_LopHocPhanAdd();
        });
        
        $("[id$=chkSelectAll_LopHocPhan]").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblLopHocPhan" });
            me.boChonDongAn();   // [2026-12-08] đang tìm nhanh: không tick các dòng đang bị ẩn
        });
        me.ganTimNhanh();
        $("[id$=chkSelectAll_LopHocPhanAdd]").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblLopHocPhanAdd" });
            me.demLopHocPhanAdd();
        });
        $("#tblLopHocPhanAdd").on("change", "input[id^=checkX]", function () { me.demLopHocPhanAdd(); });

        $(".btnSave_LopHocPhan").click(function (e) {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhanAdd", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng?");
                return;
            }
            edu.system.confirm("Bạn có chắc chắn lưu <span style='color: red'>" + arrChecked_Id.length + "</span> dữ liệu không?");
            $("#btnYes").click(function (e) {
                edu.system.alert('<div id="zoneprocessXXXX"></div>');
                edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
                for (var i = 0; i < arrChecked_Id.length; i++) {
                    me.save_LopHocPhan(arrChecked_Id[i]);
                }
            });
        });
        
        edu.system.getList_MauImport("zonebtnBaoCao_LopHocPhan", function (addKeyValue) {
            addKeyValue("strDaoTao_ThoiGianDaoTao_Id", edu.util.getValById("dropSearch_ThoiGianDaoTao"));
            addKeyValue("strKLGD_KeHoachChiTiet_Id", edu.util.getValById("dropSearch_KeHoachChiTiet"));
            addKeyValue("strKLGD_TongHopKhoiLuong_Id", edu.util.getValById("dropSearch_KeHoach"));
            addKeyValue("strDotHoc_Id", edu.util.getValById("dropSearch_DotHoc"));
            addKeyValue("strDonViQuanLyHocPhan_Id", edu.util.getValById("dropSearch_DonViHP"));
            addKeyValue("strDaoTao_HocPhan_Id", edu.util.getValById("dropSearch_HocPhan"));
            addKeyValue("strDonViQuanLyGiangVien_Id", edu.util.getValById("dropSearch_DonViThanhVien"));
            addKeyValue("strGiangVien_Id2", edu.util.getValById("dropSearch_ThanhVien"));
            addKeyValue("strGiangVien_Id", main_doc.LopHocPhan.strGiangVien_Id);
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            for (var i = 0; i < arrChecked_Id.length; i++) {
                addKeyValue("strDangKy_LopHocPhan_Id", arrChecked_Id[i]);
            }
            var arrTrangThai = edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV');
            arrTrangThai.forEach(e => addKeyValue("strTrangThaiNguoiHoc_Id", e));
        });
        edu.system.getList_MauImport("zonebtnBaoCao_LopHocPhan2", function (addKeyValue) {
            addKeyValue("strDaoTao_ThoiGianDaoTao_Id", edu.util.getValById("dropSearch_ThoiGianDaoTao"));
            addKeyValue("strDotHoc_Id", edu.util.getValById("dropSearch_DotHoc"));
            addKeyValue("strDonViQuanLyHocPhan_Id", edu.util.getValById("dropSearch_DonViHP"));
            addKeyValue("strDaoTao_HocPhan_Id", edu.util.getValById("dropSearch_HocPhan"));
            addKeyValue("strDonViQuanLyGiangVien_Id", edu.util.getValById("dropSearch_DonViThanhVien"));
            addKeyValue("strGiangVien_Id2", edu.util.getValById("dropSearch_ThanhVien"));
            addKeyValue("strKLGD_KeHoachChiTiet_Id", edu.util.getValById("dropSearch_KeHoachChiTiet"));
            addKeyValue("strGiangVien_Id", main_doc.LopHocPhan.strGiangVien_Id);
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            for (var i = 0; i < arrChecked_Id.length; i++) {
                addKeyValue("strDangKy_LopHocPhan_Id", arrChecked_Id[i]);
            }
            var arrTrangThai = edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV');
            arrTrangThai.forEach(e => addKeyValue("strTrangThaiNguoiHoc_Id", e));
        });
        edu.system.loadToCombo_DanhMucDuLieu("KLGD.PHANLOAIXACNHAN", "dropLoaiXacNhan", "", data => {
            me.dtPhanLoai = data;
            if (data.length) {
                var html = '';
                data.forEach(e => {
                    html += '<th>' + e.TEN + '</th>';
                })
                $("#zonePhanLoai").html(html);
                document.getElementById("lblPhanLoai").colSpan = data.length;
            }
        });

        $("#btnXacNhanKQ_TongHop").click(function (ev) {
            ev.preventDefault();
            me.moXacNhanKQ_TongHop();
        });
        $("#btnXacNhan").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng!");
                return;
            }
            $("#modal_XacNhan").modal("show");
        });
        $("#zoneBtnXacNhan").delegate('.btnxacnhan', 'click', function () {
            var strTinhTrang = this.id;
            var strMoTa = edu.util.getValById("txtNoiDungXacNhan");
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            edu.system.alert('<div id="zoneprocessXXXX"></div>');
            edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
            for (var i = 0; i < arrChecked_Id.length; i++) {
                var objTemp = me.dtLopHocPhan.find(e => e.ID === arrChecked_Id[i]).DULIEUXACNHAN;
                me.save_XacNhan(objTemp, strTinhTrang, strMoTa);
            }
        });

        $("#btnLopHocPhan").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng cần xóa?");
                return;
            }
            edu.system.confirm("Bạn có chắc chắn xóa dữ liệu không?");
            $("#btnYes").click(function (e) {
                edu.system.alert('<div id="zoneprocessXXXX"></div>');
                edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
                for (var i = 0; i < arrChecked_Id.length; i++) {
                    me.delete_LopHocPhan(arrChecked_Id[i]);
                }
            });
        });

        $("#btnTaoDuLieu").click(function () {
            // [2026-12-06] Chạy đúng theo các bản ghi đã tick chọn trên bảng (trước đây gọi getList_LopHocPhanTaoDuLieu chỉ lọc theo Học phần + KHCT nên khi lọc theo GV vẫn quét chạy toàn bộ KHCT)
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng!");
                return;
            }
            // [2026-12-08] Chạy qua form tiến trình chung edu.process (Corei/processrun.js): bấm là hiện ngay thẻ "Đã nhận lệnh",
            // form liệt kê từng lớp, bấm Bắt đầu mới chạy (thay hộp xác nhận cũ), chạy lần lượt có giới hạn luồng, hiện tiến độ / lỗi từng lớp.
            // Trước đây bắn cùng lúc mọi request (chọn tất cả = hàng trăm request) -> rất lâu mới thấy tiến trình.
            me.chayTaoDuLieu(arrChecked_Id);
        });

        $("#btnTinhKhoiLuong").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng!");
                return;
            }
            edu.system.confirm("Bạn có chắc chắn thực hiện tính khối lượng cho <span style='color: red'>" + arrChecked_Id.length + "</span> dữ liệu không?");
            $("#btnYes").click(function (e) {
                edu.system.alert('<div id="zoneprocessXXXX"></div>');
                edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
                for (var i = 0; i < arrChecked_Id.length; i++) {
                    me.save_TinhKhoiLuong(arrChecked_Id[i]);
                }
            });
        });

        $("#btnXacDinhKhongTKB").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng?");
                return;
            }
            $("#modal_KhongTKB").modal('show');
        });

        $("#btnSave_KhongTKB").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng?");
                return;
            }
            var dHanhDong = edu.util.getValById('dropKhongTKB');
            $("#modal_KhongTKB").modal('hide');
            edu.system.alert('<div id="zoneprocessXXXX"></div>');
            edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
            for (var i = 0; i < arrChecked_Id.length; i++) {
                me.save_KhongTKB(arrChecked_Id[i], dHanhDong);
            }
        });

        $("#tblLopHocPhan").delegate(".btnDuyet", "click", function () {
            var strId = this.id;
            me.strLopHocPhan_Id = strId;
            edu.util.toggle_overide("zone-bus", "zoneDuyetBuoiHoc");
            me.getList_GiangVien();
        });

        $("#tblLopHocPhan").delegate(".btnApDat", "click", function () {
            var strId = this.id;
            me.strLopHocPhan_Id = strId;
            $("#myModalApDat").modal("show");
            me.getList_ApDat(strId);
            me.pbgv_batDau(strId);
        });
        $("#tblLopHocPhan").delegate(".btnKhoiLuongCaNhan", "click", function () {
            var strId = this.id;
            var strGiangVien_Id = $(this).attr('name');
            me['strGiangVien_Id'] = strGiangVien_Id;
            var strGiangVien = $(this).attr('title');
            $("#lblHoTen").html(strGiangVien)
            me.strLopHocPhan_Id = strId;
            edu.util.toggle_overide("zone-bus", "zoneKhoiLuongCaNhan");
            me.getList_KhoiLuongCaNhan(me.dtLopHocPhan.find(e => e.ID == strId).KLGD_KEHOACHCHITIET_ID, strGiangVien_Id);
        });
        $(".btnSave_DuyetBuoiHoc").click(function () {
            //var arrChecked_Id = edu.util.getArrCheckedIds("tblDuyetBuoiHoc", "checkX");
            //if (arrChecked_Id.length == 0) {
            //    edu.system.alert("Vui lòng chọn đối tượng cần?");
            //    return;
            //}
            //$("#modal_XacNhan").modal("show");
            me.strLoaiXacNhan = "KHOA_XACNHAN_BUOIDAY";
            var x = $("#tblDuyetBuoiHoc .checkdata");
            edu.system.alert('<div id="zoneprocessXXXX"></div>');
            edu.system.genHTML_Progress("zoneprocessXXXX", x.length);
            x.each(function () {
                var icheck = $(this).is(':checked') ? 1 : 0;
                var arrId = this.id.replace(/checkX/g, '').split("_");
                var objLopHocPhan = me.dtDuyetBuoiHoc.find(ele => ele.ID === arrId[0]);
                strSanPham_Id = objLopHocPhan.DAOTAO_LOPHOCPHAN_ID + arrId[1] + objLopHocPhan.NGAY + objLopHocPhan.TIETBATDAU + objLopHocPhan.TIETKETTHUC;
                me.save_XacNhanSanPham(strSanPham_Id, icheck, "", me.strLoaiXacNhan);
            })
            //var strLopHocPhan_Id = me.dtLichHoc.find(e => e.IDLICHHOC === me.strLichHoc_Id).IDLOPHOCPHAN;

            //me.getList_XacNhanSanPham(strLopHocPhan_Id, "tblModal_XacNhan", null, 'XACNHAN_HOANTHANH_DIEMDANH');
            //me.getList_XacNhan(strLopHocPhan_Id, "tblModal_XacNhan", null, 'XACNHAN_HOANTHANH_DIEMDANH');
        });
        $("#tblDuyetBuoiHoc").delegate(".chkSelectAll", "click", function (e) {
            e.stopImmediatePropagation();
            var checked_status = this.checked;
            var strClass = this.id.substring(this.id.indexOf("_") + 1);
            $(".check" + strClass).each(function () {
                this.checked = checked_status;
            });
        });

        $("#btnKhoaDuLieu").click(function () {
            $("#modal_KhoaDuLieu").modal('show');
        });

        $("#btnSave_KhoaDuLieu").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng?");
                return;
            }
            edu.system.alert('<div id="zoneprocessXXXX"></div>');
            edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
            for (var i = 0; i < arrChecked_Id.length; i++) {
                me.save_KhoaDuLieu(arrChecked_Id[i]);
            }
        });

        $("#tblKhoiLuongCaNhan").delegate(".btnEdit", "click", function () {
            var strId = this.id;
            if (edu.util.checkValue(strId)) {
                var objData = me.dtKhoiLuongCaNhan.find(e => e.ID === strId);
                me.getList_DuLieuChiTiet(objData);
            }
            else {
                edu.system.alert(edu.constant.getting("NOTIFY", "SELECT_F"));
            }
        });
        $("#btnXacNhanTuDong").click(function () {
            var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
            if (arrChecked_Id.length == 0) {
                edu.system.alert("Vui lòng chọn đối tượng!");
                return;
            }
            me._xacNhanTuDong = { tong: arrChecked_Id.length, loi: [] };
            edu.system.alert('<div id="zoneprocessXXXX"></div>');
            edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
            for (var i = 0; i < arrChecked_Id.length; i++) {
                me.save_XacNhanTuDong(arrChecked_Id[i]);
            }
        });
        $("#btnSave_ApDat").click(function () {
            me.save_ApDat();
        });
        /* [2026-12-09] Phan bo so tiet cho tung giang vien (KLGD_DULIEU_MoRong_XacNhan) */
        $("#btnPBGV_ThemMoi").click(function () { me.pbgv_moFormThem(); });
        $("#btnPBGV_HuyThem").click(function () { $("#zonePBGV_Them").slideUp(150); });
        $("#btnPBGV_Them").click(function () { me.pbgv_them(); });
        $("#btnPBGV_Luu").click(function () { me.pbgv_luu(); });
        $("#btnPBGV_Xoa").click(function () { me.pbgv_xoa(); });
        $("#chkPBGV_All").on("change", function () { $("#tblPBGV tbody .chkPBGV").prop("checked", this.checked); });
        $("#tblPBGV").on("input", ".txtPBGV_SL, .txtPBGV_MT", function () {
            $(this).closest("tr").addClass("pbgv-doi");
            me.pbgv_tinhTong();
        });
    },
    resetCombobox: function (point) {
        var x = $(point).val();
        if (x.length == 2) {
            if (x[0] == "") {
                $(point).val(x[1]).trigger("change");
            }
        }
    },

    toggle_form: function () {
        edu.util.toggle_overide("zone-bus", "zonebatdau");
    },
    toggle_edit: function () {
        edu.util.toggle_overide("zone-bus", "zoneEdit");
    },
    getList_ThoiGianDaoTao: function () {
        var me = this;
        var obj_list = {
            'action': 'DKH_Chung/LayThoiGianDangKyHoc',
            'type': 'GET',
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.cbGenCombo_ThoiGianDaoTao(dtReRult);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    cbGenCombo_ThoiGianDaoTao: function (data) {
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
            renderPlace: ["dropSearch_ThoiGianDaoTao"],
            type: "",
            title: "Chọn học kỳ",
        }
        edu.system.loadToCombo_data(obj);
    },
    getList_HeDaoTao: function () {
        var me = this;
        var objList = {
            strHinhThucDaoTao_Id: "",
            strBacDaoTao_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_HeDaoTao(objList, "", "", me.cbGenCombo_HeDaoTao);
    },
    getList_KhoaDaoTao: function () {
        var me = this;
        var obj_list = {
            'action': 'DKH_PhanCong_LopHP/LayDSKhoaToChuc',
            'type': 'GET',
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDaoTao'),
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.cbGenCombo_KhoaDaoTao(dtReRult);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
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
            'action': 'DKH_PhanCong_LopHP/LayDSChuongTrinhToChuc',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDaoTao'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy'),
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.cbGenCombo_ChuongTrinhDaoTao(dtReRult);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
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
            'action': 'DKH_PhanCong_LopHP/LayDSChuongTrinhToChuc',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDaoTao'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy'),
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.cbGenCombo_ChuongTrinhDaoTao(dtReRult);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: [
            ]
        }, false, false, false, null);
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
        var objList = {
        };
        edu.system.getList_KhoaQuanLy({}, "", "", me.cbGenCombo_KhoaQuanLy);
    },
    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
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
            renderPlace: ["dropSearch_HeDaoTao"],
            type: "",
            title: "Tất cả hệ đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_HeDaoTao").val("").trigger("change");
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
            renderPlace: ["dropSearch_KhoaDaoTao"],
            type: "",
            title: "Tất cả khóa đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_KhoaDaoTao").val("").trigger("change");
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
            renderPlace: ["dropSearch_ChuongTrinh"],
            type: "",
            title: "Tất cả chương trình đào tạo",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_ChuongTrinh").val("").trigger("change");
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
            renderPlace: ["dropSearch_Lop"],
            type: "",
            title: "Tất cả lớp",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_Lop").val("").trigger("change");
    },
    genList_TrangThaiSV: function (data) {
        var me = this;
        main_doc.TinhTrangQuanSo.dtTrangThai = data;
        var row = '';
        row += '<div class="col-lg-3 checkbox-inline user-check-print">';
        row += '<input type="checkbox" class="ckbDSTrangThaiSV_LHD_ALL" style="float: left; margin-right: 5px"  checked="checked"/>';
        row += '<span><b>Tất cả</b></p></span>';
        row += '</div>';
        for (var i = 0; i < data.length; i++) {
            var strcheck = "";
            row += '<div class="col-lg-3 checkbox-inline user-check-print">';
            row += '<input checked="checked" type="checkbox" style="float: left; margin-right: 5px"  id="' + data[i].ID + '" class="ckbDSTrangThaiSV_LHD" title="' + data[i].TEN + '"' + strcheck + '/>';
            row += '<span><p>' + data[i].TEN + '</p></span>';
            row += '</div>';
        }
        $("#DSTrangThaiSV_LHD").html(row);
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
            renderPlace: ["dropSearch_NamNhapHoc"],
            type: "",
            title: "Tất cả năm nhập học",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_NguoiThu").val("").trigger("change");
    },
    cbGenCombo_KhoaQuanLy: function (data) {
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
            renderPlace: ["dropSearch_KhoaQuanLy"],
            type: "",
            title: "Tất cả khoa quản lý",
        }
        edu.system.loadToCombo_data(obj);
        if (data.length != 1) $("#dropSearch_NguoiThu").val("").trigger("change");
    },

    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_HocPhan: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'DKH_PhanCong_LopHP/LayDSHocPhan',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDaoTao'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_ChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy'),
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
                    me.cbGenCombo_HocPhan(dtResult, iPager);
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_HocPhan: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: "",
                mRender: function (nRow, aData) {
                    return edu.util.returnEmpty(aData.TEN) + " - " + edu.util.returnEmpty(aData.MA);
                }
            },
            renderPlace: ["dropSearch_HocPhanAdd"],
            type: "",
            title: "Chọn học phần",
        }
        edu.system.loadToCombo_data(obj);
    },

    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    // [2026-12-07] Đông Á: dd/mm/yyyy -> số yyyymmdd (null nếu sai định dạng)
    soNgayLHP: function (str) {
        var m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(str || '');
        if (!m) return null;
        return parseInt(m[3], 10) * 10000 + parseInt(m[2], 10) * 100 + parseInt(m[1], 10);
    },
    /*------------------------------------------
    --[2026-12-08] Đông Á: tình trạng xác nhận lớp HP (nhập điểm / điểm danh / danh sách thi)
    --Hàm DB: AICREATE_TKGG_XACNHANLHP.LayTinhXacNhan_DSLop (gọi PKG_DIEM_THONGTIN2.LayTinhXacNhanTheoLopHocPhan từng lớp)
    --XACNHANLOPHOCPHAN, XACNHANDIEMDANH: 1 = đã xác nhận, 0 = chưa
    --XACNHANDANHSACHTHI: dạng 1;0;1 (mỗi danh sách thi 1 giá trị) -> chỉ coi là đã xác nhận khi không có số 0 nào
    -------------------------------------------*/
    mapXacNhanLHP: {},
    layLocXacNhanLHP: function () {
        return {
            lhp: $("#chkLocXN_LopHocPhan").is(":checked"),
            dd: $("#chkLocXN_DiemDanh").is(":checked"),
            dst: $("#chkLocXN_DanhSachThi").is(":checked")
        };
    },
    trangThaiXacNhanLHP: function (x, strLoai) {
        // trả về 1 = đã xác nhận, 0 = chưa, null = chưa có dữ liệu / không có danh sách thi
        if (!x) return null;
        if (strLoai === 'lhp') return x.XACNHANLOPHOCPHAN === '1' || x.XACNHANLOPHOCPHAN === 1 ? 1 : 0;
        if (strLoai === 'dd') return x.XACNHANDIEMDANH === '1' || x.XACNHANDIEMDANH === 1 ? 1 : 0;
        var s = (x.XACNHANDANHSACHTHI == null ? '' : String(x.XACNHANDANHSACHTHI)).trim();
        if (!s) return null;
        return s.indexOf('0') >= 0 ? 0 : 1;
    },
    datLocXacNhanLHP: function (x, oLoc) {
        var me = this;
        if (!x) return false;
        if (oLoc.lhp && me.trangThaiXacNhanLHP(x, 'lhp') !== 1) return false;
        if (oLoc.dd && me.trangThaiXacNhanLHP(x, 'dd') !== 1) return false;
        if (oLoc.dst && me.trangThaiXacNhanLHP(x, 'dst') !== 1) return false;
        return true;
    },
    oXacNhanLHP: function (strLop_Id, strLoai) {
        var me = this;
        var x = me.mapXacNhanLHP[strLop_Id];
        var strCls = 'lhp-xn lhp-xn-' + strLoai;
        if (!x) return '<span class="' + strCls + '" data-id="' + strLop_Id + '" style="color:#94a3b8">…</span>';
        var t = me.trangThaiXacNhanLHP(x, strLoai);
        var strTitle = strLoai === 'dst' ? ' title="Danh sách thi: ' + edu.util.returnEmpty(x.XACNHANDANHSACHTHI) + '"' : '';
        if (t === 1) return '<span class="' + strCls + '" data-id="' + strLop_Id + '"' + strTitle + ' style="color:#15803d;font-weight:600"><i class="fa fa-check-circle"></i> Đã XN</span>';
        if (t === 0) return '<span class="' + strCls + '" data-id="' + strLop_Id + '"' + strTitle + ' style="color:#b45309"><i class="fa fa-clock-o"></i> Chưa</span>';
        return '<span class="' + strCls + '" data-id="' + strLop_Id + '" title="Không có danh sách thi" style="color:#94a3b8">—</span>';
    },
    hienCongThucLHP: function (str) {
        // "#CC1#*0.1+#GK#*0.3+#THI1#*0.6" -> "CC1×0.1 + GK×0.3 + THI1×0.6"
        if (!str) return '';
        return String(str).replace(/#/g, '').replace(/\*/g, '×').replace(/\+/g, ' + ');
    },
    // Lấy tình trạng xác nhận cho danh sách lớp, theo lô 100 lớp; fnTienDo(iXong, iTong), fnXong(strLoi)
    layXacNhanLHP: function (arrDong, fnTienDo, fnXong) {
        var me = this;
        var arrId = [];
        (arrDong || []).forEach(function (r) { if (r && r.ID && !me.mapXacNhanLHP[r.ID] && arrId.indexOf(r.ID) < 0) arrId.push(r.ID); });
        var iTong = arrId.length, iXong = 0, strLoi = '';
        if (fnTienDo) fnTienDo(0, iTong);
        var chay = function () {
            if (!arrId.length) { if (fnXong) fnXong(strLoi); return; }
            var arrLo = arrId.splice(0, 100);
            var obj = {
                'action': 'NS_AICreate_TKGG_XacNhanLHP_MH/DSA4FSgvKRkgIg8pIC8eBRINLjEP',
                'func': 'AICREATE_TKGG_XACNHANLHP.LayTinhXacNhan_DSLop',
                'iM': edu.system.iM,
                'strDSLopHocPhan_Id': arrLo.join(','),
                'strNguoiThucHien_Id': edu.system.userId
            };
            edu.system.makeRequest({
                success: function (data) {
                    if (data && data.Success) {
                        (data.Data || []).forEach(function (x) { if (x && x.ID) me.mapXacNhanLHP[x.ID] = x; });
                    } else {
                        strLoi = (data && data.Message) || 'Lỗi không rõ';
                    }
                    iXong += arrLo.length;
                    if (fnTienDo) fnTienDo(iXong, iTong);
                    chay();
                },
                error: function (er) {
                    strLoi = JSON.stringify(er);
                    iXong += arrLo.length;
                    chay();
                },
                type: 'POST',
                action: obj.action,
                contentType: true,
                data: obj,
                fakedb: []
            }, false, false, false, null);
        };
        chay();
    },
    // Nạp tình trạng xác nhận cho các dòng đang hiện (không lọc) rồi vẽ lại 3 ô
    napXacNhanLHP: function (arrDong) {
        var me = this;
        me.layXacNhanLHP(arrDong, null, function () {
            $("#tblLopHocPhanAdd .lhp-xn").each(function () {
                var strId = $(this).attr("data-id");
                var strLoai = $(this).hasClass("lhp-xn-lhp") ? 'lhp' : ($(this).hasClass("lhp-xn-dd") ? 'dd' : 'dst');
                $(this).replaceWith(me.oXacNhanLHP(strId, strLoai));
            });
        });
    },
    getList_LopHocPhanAdd: function () {
        var me = this;
        // Lọc theo ngày kết thúc ngay trên giao diện: có nhập ngày thì lấy toàn bộ rồi lọc, bỏ phân trang
        var strTu = edu.util.getValById('txtSearchAdd_KetThucTu');
        var strDen = edu.util.getValById('txtSearchAdd_KetThucDen');
        var dTu = me.soNgayLHP(strTu), dDen = me.soNgayLHP(strDen);
        if ((strTu && dTu === null) || (strDen && dDen === null)) {
            edu.system.alert('Ngày kết thúc phải đúng dạng dd/mm/yyyy', 'w');
            return;
        }
        var bLocNgay = (dTu !== null || dDen !== null);
        // [2026-12-08] Đông Á: lọc theo tình trạng xác nhận (PKG_DIEM_THONGTIN2.LayTinhXacNhanTheoLopHocPhan qua AICREATE_TKGG_XACNHANLHP)
        var oLocXN = me.layLocXacNhanLHP();
        var bLocXN = oLocXN.lhp || oLocXN.dd || oLocXN.dst;
        var bLocTatCa = bLocNgay || bLocXN;
        me.mapXacNhanLHP = {}; // mỗi lần tìm lấy lại tình trạng mới

        //--Edit
        var obj_list = {
            'action': 'DKH_ThongTin/LayDSLopHocPhan',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDaoTao'),
            'strDaoTao_HocPhan_Id': edu.util.getValById('dropSearch_HocPhanAdd'),
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': bLocTatCa ? 1 : edu.system.pageIndex_default,
            'pageSize': bLocTatCa ? 1000000 : edu.system.pageSize_default,


            'strDangKy_KeHoachDangKy_Id': '',
            'dLocGanTheoCTDT': 0,
            'dChiLayCacLopChuaPhanCong':0,
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropSearch_KhoaDaoTao'),
            'strDaoTao_ChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropSearch_HeDaoTao'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValById('dropSearch_KhoaQuanLy'),
            'dSoDaDangTuSo': -1,
            'dSoDaDangDenSo': -1,
            'strDaoTao_CoSoDaoTao_Id': edu.util.getValById('dropAAAA'),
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
                    var iTong = dtResult.length;
                    if (bLocNgay) {
                        dtResult = dtResult.filter(function (r) {
                            var d = me.soNgayLHP(r.NGAYKETTHUC);
                            if (d === null) return false;
                            return (dTu === null || d >= dTu) && (dDen === null || d <= dDen);
                        });
                    }
                    var strMoTaNgay = bLocNgay ? 'Ngày kết thúc' + (strTu ? ' từ <b>' + strTu + '</b>' : '') + (strDen ? ' đến <b>' + strDen + '</b>' : '') : '';
                    if (!bLocXN) {
                        $("#lblLocNgayAdd").html(bLocNgay
                            ? 'Lọc ' + strMoTaNgay.charAt(0).toLowerCase() + strMoTaNgay.substring(1) + ': <b style="color:#1d4ed8">' + dtResult.length + '</b> / ' + iTong + ' lớp.'
                            : 'Nhập ngày và/hoặc tích ô xác nhận rồi bấm Tìm kiếm để lọc.');
                        me.dtLopHocPhanAdd = dtResult;
                        me.genTable_LopHocPhanAdd(dtResult, iPager, bLocNgay);
                        me.napXacNhanLHP(dtResult); // tình trạng xác nhận cho các dòng đang hiện
                        return;
                    }
                    // Lọc xác nhận: duyệt các lớp (đã lọc ngày) theo từng lô qua hàm DB rồi giữ lớp thỏa các ô đã tích
                    me.layXacNhanLHP(dtResult, function (iXong, iTongXN) {
                        $("#lblLocNgayAdd").html('<i class="fa fa-spinner fa-spin"></i> Đang kiểm tra xác nhận: ' + iXong + ' / ' + iTongXN + ' lớp…');
                    }, function (strLoi) {
                        var dtLoc = dtResult.filter(function (r) { return me.datLocXacNhanLHP(me.mapXacNhanLHP[r.ID], oLocXN); });
                        var arrTen = [];
                        if (oLocXN.lhp) arrTen.push('nhập điểm');
                        if (oLocXN.dd) arrTen.push('điểm danh');
                        if (oLocXN.dst) arrTen.push('danh sách thi');
                        $("#lblLocNgayAdd").html((strMoTaNgay ? strMoTaNgay + ', ' : '') + 'đã xác nhận ' + arrTen.join(' + ')
                            + ': <b style="color:#1d4ed8">' + dtLoc.length + '</b> / ' + iTong + ' lớp.'
                            + (strLoi ? '<br/><span style="color:#b91c1c">Lỗi kiểm tra: ' + edu.util.returnEmpty(strLoi) + '</span>' : ''));
                        me.dtLopHocPhanAdd = dtLoc;
                        me.genTable_LopHocPhanAdd(dtLoc, dtLoc.length, true);
                    });
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    // [2026-12-08] Đông Á: dòng đếm "Danh sách: N lớp · Đã chọn M" trên bảng thêm lớp
    demLopHocPhanAdd: function () {
        var me = this;
        var iDong = $("#tblLopHocPhanAdd tbody input[id^=checkX]").length;
        var iChon = edu.util.getArrCheckedIds("tblLopHocPhanAdd", "checkX").length;
        var iTong = parseInt(me.iTongLopHocPhanAdd, 10) || iDong;
        var h = 'Danh sách: <b>' + iTong + '</b> lớp';
        if (iTong > iDong) h += ' (trang này hiện <b>' + iDong + '</b> lớp)';
        h += ' <span class="lhp-dem-chon">Đã chọn: <b>' + iChon + '</b></span>';
        $("#lblDemLop_Add").html(h);
    },
    // "2025" -> "2025_2026"; giá trị khác giữ nguyên
    hienNamHoc: function (v) {
        var s = edu.util.returnEmpty(v).toString().trim();
        return /^\d{4}$/.test(s) ? s + "_" + (parseInt(s, 10) + 1) : s;
    },
    genTable_LopHocPhanAdd: function (data, iPager, bLocNgay) {
        var me = this;
        me.iTongLopHocPhanAdd = bLocNgay ? (data ? data.length : 0) : iPager;
        var jsonForm = {
            strTable_Id: "tblLopHocPhanAdd",
            aaData: data,
            bPaginate: bLocNgay ? undefined : {
                strFuntionName: "main_doc.LopHocPhan.getList_LopHocPhanAdd()",
                iDataRow: iPager
            },
            colPos: {
                center: [0, 3, 4, 6, 7, 8, 9],
            },
            aoColumns: [
                {
                    "mDataProp": "MALOP"
                },
                {
                    "mDataProp": "TENLOP"
                },
                {
                    "mDataProp": "NGAYBATDAU"
                },
                {
                    "mDataProp": "NGAYKETTHUC"
                },
                {
                    // [2026-12-08] Đông Á: công thức điểm của lớp (XAUCONGTHUCDIEM)
                    "mRender": function (nRow, aData) {
                        return '<span class="lhp-congthuc">' + edu.util.returnEmpty(me.hienCongThucLHP(aData.XAUCONGTHUCDIEM)) + '</span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) { return me.oXacNhanLHP(aData.ID, 'lhp'); }
                },
                {
                    "mRender": function (nRow, aData) { return me.oXacNhanLHP(aData.ID, 'dd'); }
                },
                {
                    "mRender": function (nRow, aData) { return me.oXacNhanLHP(aData.ID, 'dst'); }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkX' + aData.ID + '"/>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        // Đang lọc ngày: hiện toàn bộ kết quả, ẩn thanh phân trang cũ của bảng
        $(".zone-pag-header" + jsonForm.strTable_Id + ", .zone-pag-footer" + jsonForm.strTable_Id).toggle(!bLocNgay);
        me.demLopHocPhanAdd();
    },

    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_HocPhan_KeHoach: function () {
        var me = this;

        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSHocPhan',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIJLiIRKSAv',
            'type': 'POST',
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strDaoTao_CoCauToChuc_Id': edu.util.getValById('dropSearch_DonViHP'),
            'strDotHoc_Id': edu.util.getValById('dropSearch_DotHoc'),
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
                    me.cbGenCombo_HocPhanKeHoach(dtResult);
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_HocPhanKeHoach: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: "",
                mRender: function (nRow, aData) {
                    return edu.util.returnEmpty(aData.TEN) + " - " + edu.util.returnEmpty(aData.MA);
                }
            },
            renderPlace: ["dropSearch_HocPhan"],
            type: "",
            title: "Chọn học phần",
        }
        edu.system.loadToCombo_data(obj);
    },

    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    /*------------------------------------------
    --Discription: [2026-12-02] Xuất Excel kiểu mới (Đông Á) — bộ xuất chung edu.exporter (Corei/exportexcel.js)
    --  1. Lấy TOÀN BỘ kết quả theo bộ lọc đang chọn (không chỉ trang đang xem): pkg_klgv_v2_kehoach.LayDSKLGD_DuLieu, 1 trang lớn.
    --  2. Cột "Phân loại theo nhóm lớp": mỗi lớp × mỗi phân loại 1 lần TKGG_XacNhan/LayTTKLGD_PhanLoai_XacNhan
    --     (dùng lại ô đã tải ở trang đang xem; nhiều thì hỏi trước, cho phép bỏ qua).
    --  3. Hộp "Lọc thêm khi xuất": khoa quản lý chuyên môn, khóa, hình thức học, đợt, giảng viên, khóa dữ liệu,
    --     không tính theo TKB, lệch số tiết, từng phân loại; file có tiêu đề, dòng điều kiện, nhóm cột, dòng tổng, cố định tiêu đề.
    -------------------------------------------*/
    exportExcel_LopHocPhan: function () {
        var me = this;
        if (me._dangXuat) return;
        me._napExporter(function (ex) {
            me._dangXuat = true;
            me._tienDoXuat("Đang lấy toàn bộ danh sách lớp theo bộ lọc…");
            me._layTatCa_LopHocPhan().then(function (data) {
                if (!data.length) throw new Error("Không có dữ liệu để xuất. Vui lòng chọn điều kiện rồi Tìm kiếm.");
                return me._napPhanLoai_Xuat(data).then(function (bCoPhanLoai) { return { data: data, coPL: bCoPhanLoai }; });
            }).then(function (kq) {
                me._tienDoXuat(null);
                me._dangXuat = false;
                ex.exportWithConfirm(me._cauHinhXuat_LopHocPhan(kq.data, kq.coPL));
            }).then(null, function (e) {
                me._tienDoXuat(null);
                me._dangXuat = false;
                edu.system.alert(e && e.message ? e.message : "Không xuất được Excel.", "w");
            });
        });
    },
    _napExporter: function (cb) {
        var ready = function () { return !!(window.edu && edu.exporter && typeof edu.exporter.exportWithConfirm === "function"); };
        var dangKy = function () { if (!ready() && typeof window.exportexcel === "function" && window.exportexcelApi) edu.exporter = new window.exportexcel(); };
        dangKy();
        if (ready()) { cb(edu.exporter); return; }
        if (!window.__lhpNapExporter) {
            window.__lhpNapExporter = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "Corei/exportexcel.js?v=1.9.4.0";
                s.onload = function () { resolve(); };
                s.onerror = function () { window.__lhpNapExporter = null; reject(new Error("không tải được Corei/exportexcel.js")); };
                document.head.appendChild(s);
            });
        }
        window.__lhpNapExporter.then(function () {
            dangKy();
            if (!ready()) throw new Error("Corei/exportexcel.js không đăng ký được edu.exporter");
            cb(edu.exporter);
        }).then(null, function (e) { edu.system.alert("Chưa xuất Excel được: " + e.message, "w"); });
    },
    // Ô tiến trình nhỏ góc dưới phải (null = ẩn)
    _tienDoXuat: function (strText) {
        var $o = $("#lhpXuatTienDo");
        if (strText == null) { $o.remove(); return; }
        if (!$o.length) {
            $o = $('<div id="lhpXuatTienDo" style="position:fixed;right:20px;bottom:70px;z-index:100070;background:#1e293b;color:#fff;padding:10px 14px;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.25);font-size:13px;max-width:360px"></div>');
            $("body").append($o);
        }
        $o.html('<i class="fa fa-spinner fa-spin" style="margin-right:6px"></i>' + strText);
    },
    _goiXuat: function (obj, strType) {
        return new Promise(function (resolve, reject) {
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    resolve(data.Data || []);
                },
                error: function (er) { reject(new Error(er && er.status ? "Lỗi " + er.status : "Không gọi được API")); },
                type: strType, action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },
    /*------------------------------------------
    --[2026-12-09] Chế độ xem danh sách: LOP = theo lớp (LayDSKLGD_DuLieu), GVLOP = theo giảng viên - lớp (LayDSKLGD_DuLieu_GiangVien)
    -------------------------------------------*/
    cheDoXem: "LOP",
    datCheDoXem: function (strCheDo) {
        var me = this;
        me.cheDoXem = strCheDo === "GVLOP" ? "GVLOP" : "LOP";
        var bGV = me.cheDoXem === "GVLOP";
        $("#lblCheDoXem_LopHocPhan").text(bGV ? "Theo giảng viên - lớp" : "Theo lớp").toggleClass("lhp-chedo-gv", bGV);
        $("#btnSearch_GVLop").toggleClass("active", bGV);
        $("#btnSearch").toggleClass("active", !bGV);
    },
    _apiDanhSach: function () {
        return this.cheDoXem === "GVLOP"
            ? { action: 'NS_KLGD_KeHoach_MH/DSA4BRIKDQYFHgU0DSgkNB4GKCAvJhcoJC8P', func: 'pkg_klgv_v2_kehoach.LayDSKLGD_DuLieu_GiangVien' }
            : { action: 'NS_KLGD_KeHoach_MH/DSA4BRIKDQYFHgU0DSgkNAPP', func: 'pkg_klgv_v2_kehoach.LayDSKLGD_DuLieu' };
    },
    _layTatCa_LopHocPhan: function () {
        var me = this;
        return me._goiXuat({
            'action': me._apiDanhSach().action,
            'func': me._apiDanhSach().func,
            'iM': edu.system.iM,
            'strTKB_HinhThucHoc_Id': edu.util.getValById('dropSearch_HinhThucHoc'),
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_HocPhan_Id': edu.util.getValById('dropSearch_HocPhan'),
            'strKLGD_TongHopKhoiLuong_Id': edu.system.getValById('dropSearch_KeHoach'),
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strDotHoc_Id': edu.util.getValById('dropSearch_DotHoc'),
            'strLoaiXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strHanhDongXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strDonViQuanLyHocPhan_Id': edu.util.getValById('dropSearch_DonViHP'),
            'strDonViQuanLyGiangVien_Id': edu.util.getValById('dropSearch_DonViThanhVien'),
            'strGiangVien_Id': edu.util.getValById('dropSearch_ThanhVien'),
            'strNguoiThucHien_Id': edu.system.userId,
            'dQuyMoBatDau': edu.system.getValById('txtQuyMoBatDau') ? edu.system.getValById('txtQuyMoBatDau') : -1,
            'dQuyMoKetThuc': edu.system.getValById('txtQuyMoKetThuc') ? edu.system.getValById('txtQuyMoKetThuc') : -1,
            'pageIndex': 1,
            'pageSize': 1000000
        }, "POST");
    },
    // Trả về true nếu có cột phân loại (đã lấy), false nếu bỏ qua
    _napPhanLoai_Xuat: function (data) {
        var me = this;
        var dsPL = me.dtPhanLoai || [];
        if (!dsPL.length) return Promise.resolve(false);
        // dùng lại kết quả đã tải ở trang đang xem
        var daCo = {};
        (me.dtLopHocPhan || []).forEach(function (e) { daCo[e.ID] = e; });
        var viec = [];
        data.forEach(function (e) {
            var cu = daCo[e.ID];
            e._PhanLoai = $.extend({}, cu && cu._PhanLoai);
            e._PhanLoaiLoaded = $.extend({}, cu && cu._PhanLoaiLoaded);
            dsPL.forEach(function (pl) { if (!e._PhanLoaiLoaded[pl.ID]) viec.push({ e: e, pl: pl }); });
        });
        if (!viec.length) return Promise.resolve(true);
        // thực tế Đông Á ~150 lượt/giây (1.585 lượt ~10 giây) -> chỉ hỏi khi rất nhiều
        if (viec.length > 4000 && !window.confirm("Cột \"Phân loại theo nhóm lớp\" cần tải thêm " + viec.length.toLocaleString("vi-VN") + " lượt (" + data.length.toLocaleString("vi-VN") + " lớp × " + dsPL.length + " phân loại), có thể mất khoảng " + Math.max(1, Math.round(viec.length / 120)) + " giây.\n\nOK = xuất kèm phân loại. Cancel = xuất không kèm các cột phân loại.")) return Promise.resolve(false);
        var i = 0, xong = 0;
        function mot() {
            if (i >= viec.length) return Promise.resolve();
            var x = viec[i++];
            return me._goiXuat({
                'func': 'PKG_KLGV_V2_XACNHAN.LayTTKLGD_PhanLoai_XacNhan',
                'iM': edu.system.iM,
                'action': 'NS_KLGD_XacNhan_MH/DSA4FRUKDQYFHhEpIC8NLiAoHhkgIg8pIC8P', 'type': 'POST',
                'strLoaiXacNhan_Id': x.pl.ID, 'strDuLieuXacNhan': x.e.DULIEUXACNHAN, 'strNguoiThucHien_Id': edu.system.userId
            }, "GET").then(function (dt) {
                x.e._PhanLoaiLoaded[x.pl.ID] = true;
                if (dt.length) x.e._PhanLoai[x.pl.ID] = dt[0].HANHDONG_TEN;
            }, function () { }).then(function () {
                xong++;
                if (xong % 20 === 0 || xong === viec.length) me._tienDoXuat("Đang lấy phân loại theo nhóm lớp: " + xong + "/" + viec.length + "…");
                return mot();
            });
        }
        me._tienDoXuat("Đang lấy phân loại theo nhóm lớp: 0/" + viec.length + "…");
        var luong = [];
        for (var k = 0; k < Math.min(6, viec.length); k++) luong.push(mot());
        return Promise.all(luong).then(function () { return true; });
    },
    _cauHinhXuat_LopHocPhan: function (data, bCoPL) {
        var me = this;
        var v = edu.util.returnEmpty;
        var so = function (x) { var n = parseFloat(String(x == null ? "" : x).replace(",", ".")); return isNaN(n) ? "" : n; };
        var lech = function (e) { return e.TONGSOTIETGIANG != e.TONGSOTIETGIANGXACNHAN || e.TONGSOTIETGIANG != e.TONGSOTIETTKBMO; };
        var gv = function (e) { return String(v(e.GIANGVIEN)).split(",").map(function (s) { return $.trim(s); }).filter(function (s) { return s; }).join(", "); };
        var TT = "Thông tin lớp học phần", ST = "Số tiết", TG = "Thời gian", KH = "Khoa / khóa", KL = "Khối lượng";
        var cols = [
            { header: "Mã học phần", field: "DAOTAO_HOCPHAN_MA", group: TT },
            { header: "Số TC", render: function (e) { return so(e.SOTINCHI); }, group: TT, type: "number", align: "center" },
            { header: "Tên học phần", field: "DAOTAO_HOCPHAN_TEN", group: TT, width: 32 },
            { header: "Lớp học phần", field: "DAOTAO_LOPHOCPHAN_TEN", group: TT, width: 32 },
            { header: "Hình thức học", field: "HINHTHUCHOC_MA", group: TT, align: "center" },
            { header: "Giảng viên", render: gv, group: TT, width: 30 },
            { header: "Phân bổ theo CTĐT", field: "TTPHANBOTHEOCTDT", group: TT, width: 40 },
            { header: "TKB", render: function (e) { return so(e.TONGSOTIETTKBMO); }, group: ST, type: "number", sum: true },
            { header: "Theo phân GV", render: function (e) { return so(e.TONGSOTIETGIANG); }, group: ST, type: "number", sum: true },
            { header: "Xác nhận", render: function (e) { return so(e.TONGSOTIETGIANGXACNHAN); }, group: ST, type: "number", sum: true },
            { header: "Lệch số tiết", render: function (e) { return lech(e) ? "Lệch" : ""; }, group: ST, align: "center" },
            { header: "Năm học", render: function (e) { return me.hienNamHoc(e.NAMHOC); }, group: TG, align: "center" },
            { header: "Học kỳ", field: "HOCKY", group: TG, align: "center" },
            { header: "Đợt", field: "DOTHOC", group: TG, align: "center" },
            { header: "Buổi bắt đầu", field: "NGAYBATDAU", group: TG, align: "center" },
            { header: "Buổi kết thúc", field: "NGAYKETTHUC", group: TG, align: "center" },
            { header: "Khóa", field: "DAOTAO_KHOADAOTAO_TEN", group: KH },
            { header: "Khoa quản lý chuyên môn", field: "DAOTAO_KHOAQUANLY_TEN", group: KH, width: 28 },
            { header: "Số lượng", render: function (e) { return so(e.QUYMO); }, group: KL, type: "number", sum: true },
            { header: "Số giờ chuẩn", render: function (e) { return so(e.TONGSOGIOCHUAN); }, group: KL, type: "number", format: "dec2", sum: true },
            { header: "Khóa dữ liệu", render: function (e) { return e.KHOADULIEU == "1" ? "Khóa" : ""; }, group: KL, align: "center" },
            { header: "GV xác nhận", render: function (e) { return v(e.KETQUA_GV_XACNHAN_TEN); }, group: KL },
            { header: "Không tính theo TKB", render: function (e) { return parseFloat(e.KHONGTINHTHEOTKB) > 0 ? "Không tính theo TKB" : ""; }, group: KL }
        ];
        var dsPL = bCoPL ? (me.dtPhanLoai || []) : [];
        dsPL.forEach(function (pl) {
            cols.push({ header: v(pl.TEN), group: "Phân loại theo nhóm lớp", render: function (e) { return (e._PhanLoai && e._PhanLoai[pl.ID]) || ""; } });
        });
        var chon = function (strId, strNhan) {
            var t = $.trim($("#" + strId + " option:selected").text() || "");
            return edu.util.getValById(strId) && t ? strNhan + ": " + t : "";
        };
        var arrDK = [
            chon("dropSearch_ThoiGianDaoTao", "Thời gian"), chon("dropSearch_KeHoach", "Kế hoạch"), chon("dropSearch_KeHoachChiTiet", "Kế hoạch chi tiết"),
            chon("dropSearch_DotHoc", "Đợt học"), chon("dropSearch_DonViHP", "Đơn vị phụ trách học phần"), chon("dropSearch_HocPhan", "Học phần"),
            chon("dropSearch_DonViThanhVien", "Đơn vị"), chon("dropSearch_ThanhVien", "Thành viên"), chon("dropSearch_HinhThucHoc", "Hình thức học")
        ].filter(function (x) { return x; });
        var qm1 = edu.system.getValById("txtQuyMoBatDau"), qm2 = edu.system.getValById("txtQuyMoKetThuc");
        if (qm1 || qm2) arrDK.push("Quy mô lớp: " + (qm1 || "…") + " – " + (qm2 || "…"));
        var nLech = data.filter(lech).length;
        var filters = [
            { label: "Khoa quản lý chuyên môn", field: "DAOTAO_KHOAQUANLY_TEN" },
            { label: "Khóa", field: "DAOTAO_KHOADAOTAO_TEN" },
            { label: "Hình thức học", field: "HINHTHUCHOC_MA" },
            { label: "Đợt", field: "DOTHOC" },
            { label: "Giảng viên", get: gv },
            { label: "Khóa dữ liệu", get: function (e) { return e.KHOADULIEU == "1" ? "Đã khóa" : "Chưa khóa"; } },
            { label: "Không tính theo TKB", get: function (e) { return parseFloat(e.KHONGTINHTHEOTKB) > 0 ? "Không tính theo TKB" : "Tính theo TKB"; } },
            { label: "Số tiết (TKB / phân GV / xác nhận)", get: function (e) { return lech(e) ? "Lệch số tiết" : "Khớp"; } }
        ];
        dsPL.forEach(function (pl) {
            filters.push({ label: "Phân loại: " + v(pl.TEN), get: function (e) { return (e._PhanLoai && e._PhanLoai[pl.ID]) || "(chưa xác định)"; } });
        });
        return {
            fileName: me.cheDoXem === "GVLOP" ? "GiangVien_LopHocPhan_XacDinhPhamVi" : "LopHocPhan_XacDinhPhamVi",
            name: me.cheDoXem === "GVLOP" ? "Giảng viên - Lớp" : "Lớp học phần",
            title: me.cheDoXem === "GVLOP" ? "DANH SÁCH GIẢNG VIÊN - LỚP HỌC PHẦN - XÁC ĐỊNH PHẠM VI DỮ LIỆU TÍNH KHỐI LƯỢNG" : "DANH SÁCH LỚP HỌC PHẦN - XÁC ĐỊNH PHẠM VI DỮ LIỆU TÍNH KHỐI LƯỢNG",
            subTitles: arrDK.concat(["Tổng: " + data.length.toLocaleString("vi-VN") + (me.cheDoXem === "GVLOP" ? " dòng giảng viên - lớp" : " lớp") + (nLech ? " · " + nLech.toLocaleString("vi-VN") + " lớp lệch số tiết (cột Lệch số tiết)" : "")]),
            columns: cols,
            filters: filters,
            data: data
        };
    },

    /*------------------------------------------
    --[2026-12-08] Tìm nhanh trên dữ liệu đang hiển thị (Đông Á): gõ chữ là lọc ngay các dòng của bảng
    --  - không phân biệt dấu / hoa thường; nhiều từ cách nhau dấu cách = dòng phải chứa đủ các từ
    --  - chỉ ẩn/hiện dòng, không gọi lại máy chủ; muốn tìm trên nhiều dòng hơn thì tăng "Hiển thị" ở phân trang
    --  - dòng bị ẩn được bỏ tick để các nút Xác nhận / Khóa / Tính... không chạy nhầm vào dòng không nhìn thấy
    -------------------------------------------*/
    boDau: function (s) {
        return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    },
    ganTimNhanh: function () {
        var me = this;
        var hen = null;
        $("#txtTimNhanh_LopHocPhan").off("input.timnhanh keydown.timnhanh")
            .on("input.timnhanh", function () {
                clearTimeout(hen);
                hen = setTimeout(function () { me.locTimNhanh(); }, 150);
            })
            .on("keydown.timnhanh", function (e) {
                if (e.key === "Escape") { $(this).val(""); me.locTimNhanh(); }
                if (e.key === "Enter") { e.preventDefault(); me.locTimNhanh(); }
            });
        $("#btnXoaTimNhanh_LopHocPhan").off("click.timnhanh").on("click.timnhanh", function () {
            $("#txtTimNhanh_LopHocPhan").val("").focus();
            me.locTimNhanh();
        });
    },
    locTimNhanh: function () {
        var me = this;
        var $txt = $("#txtTimNhanh_LopHocPhan");
        if (!$txt.length) return;
        var arrTu = me.boDau($txt.val()).split(/\s+/).filter(function (x) { return x; });
        var $rows = $("#tblLopHocPhan tbody tr");
        var iTong = 0, iKhop = 0;
        $rows.each(function () {
            var $tr = $(this);
            if (!$tr.find("input[id^=checkX]").length) return;   // bỏ qua dòng tổng / dòng "không có dữ liệu"
            iTong++;
            var bKhop = true;
            if (arrTu.length) {
                var s = me.boDau($tr.text() + " " + $tr.find("input[type=text], select").map(function () { return $(this).val(); }).get().join(" "));
                for (var i = 0; i < arrTu.length; i++) { if (s.indexOf(arrTu[i]) < 0) { bKhop = false; break; } }
            }
            $tr.toggleClass("lhp-an-timnhanh", !bKhop);
            if (bKhop) iKhop++;
        });
        $txt.closest(".lhp-timnhanh").toggleClass("dang-loc", arrTu.length > 0);
        $("#lblTimNhanh_LopHocPhan").text(arrTu.length ? ("Khớp " + iKhop + "/" + iTong + " dòng đang hiển thị") : "");
        me.boChonDongAn();
    },
    boChonDongAn: function () {
        $("#tblLopHocPhan tbody tr.lhp-an-timnhanh input[id^=checkX]:checked").each(function () {
            $(this).prop("checked", false);
            $(this).closest("tr").removeClass("tr-bg");
        });
    },
    getList_LopHocPhan: function () {
        var me = this;

        //--Edit
        var obj_save = {
            'action': me._apiDanhSach().action,
            'func': me._apiDanhSach().func,
            'iM': edu.system.iM,
            'strTKB_HinhThucHoc_Id': edu.util.getValById('dropSearch_HinhThucHoc'),
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_HocPhan_Id': edu.util.getValById('dropSearch_HocPhan'),
            'strKLGD_TongHopKhoiLuong_Id': edu.system.getValById('dropSearch_KeHoach'),
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strDotHoc_Id': edu.util.getValById('dropSearch_DotHoc'),
            'strLoaiXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strHanhDongXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strDonViQuanLyHocPhan_Id': edu.util.getValById('dropSearch_DonViHP'),
            'strDonViQuanLyGiangVien_Id': edu.util.getValById('dropSearch_DonViThanhVien'),
            'strGiangVien_Id': edu.util.getValById('dropSearch_ThanhVien'),
            'strNguoiThucHien_Id': edu.system.userId,
            'dQuyMoBatDau': edu.system.getValById('txtQuyMoBatDau') ? edu.system.getValById('txtQuyMoBatDau'): -1,
            'dQuyMoKetThuc': edu.system.getValById('txtQuyMoKetThuc') ? edu.system.getValById('txtQuyMoKetThuc'): -1,
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default,
        };


        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    iPager = data.Pager;
                    me.dtLopHocPhan = dtResult;
                    me.genTable_LopHocPhan(dtResult, iPager);
                }
                else {
                    edu.system.alert(obj_save.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_LopHocPhanTaoDuLieu: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'TKGG_KeHoach/LayDSKLGD_DuLieu',
            'type': 'GET',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_HocPhan_Id': edu.util.getValById('dropSearch_HocPhan'),
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': 1,
            'pageSize': 100000,
        };


        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    iPager = data.Pager;
                    edu.system.alert('<div id="zoneprocessXXXX"></div>');
                    edu.system.genHTML_Progress("zoneprocessXXXX", dtResult.length);
                    dtResult.forEach(e => me.save_TaoDuLieu(e.ID))
                    
                    //me.dtLopHocPhan = dtResult;
                    //me.genTable_LopHocPhan(dtResult, iPager);
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_LopHocPhan: function (data, iPager) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblLopHocPhan",
            bPaginate: {
                strFuntionName: "main_doc.LopHocPhan.getList_LopHocPhan()",
                iDataRow: iPager
            },
            aaData: data,
            colPos: {
                center: [0, 2],
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    // [2026-12-12] Đông Á: số tín chỉ học phần (SOTINCHI)
                    "mRender": function (nRow, aData) { return edu.util.returnEmpty(aData.SOTINCHI); }
                },
                {
                    //"mDataProp": "DAOTAO_HOCPHAN_TEN",
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnApDat" id="' + aData.ID + '" title="Sửa">' + edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_TEN) + '</a></span>';
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPHOCPHAN_TEN"
                },
                {
                    "mDataProp": "HINHTHUCHOC_MA"
                },
                {
                    //"mDataProp": "GIANGVIEN",
                    "mRender": function (nRow, aData) {
                        // [2026-12-01] Chịu được dữ liệu thiếu: có GIANGVIEN_ID nhiều người nhưng GIANGVIEN (tên) null -> trước đây .split() lỗi,
                        // cả bảng không vẽ được (Đông Á: lớp FL1219 N06 gán 2 định danh của cùng 1 GV, 1 định danh không có hồ sơ -> tên null).
                        if (!aData.GIANGVIEN_ID) return "";
                        var arrGiangVien_Id = String(aData.GIANGVIEN_ID).split(',');
                        var arrGiangVien = String(aData.GIANGVIEN == null ? "" : aData.GIANGVIEN).split(',');
                        var row = '';
                        arrGiangVien_Id.forEach((e, i) => {
                            var strTen = $.trim(arrGiangVien[i] || "") || "(chưa có tên giảng viên)";
                            row += '<a class="btn btn-default btnKhoiLuongCaNhan" id="' + aData.ID + '" name="' + $.trim(e) + '" title="' + strTen + '">' + strTen + '</a>';
                        })
                        return row;
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        var strVal = edu.util.returnEmpty(aData.TTPHANBOTHEOCTDT);
                        return strVal ? strVal.replace(/;\s*/g, '; ') : '';
                    }
                },
                {
                    "mDataProp": "TONGSOTIETTKBMO"
                },
                {
                    "mDataProp": "TONGSOTIETGIANG"
                },
                {
                    "mDataProp": "TONGSOTIETGIANGXACNHAN",
                    //"mRender": function (nRow, aData) {
                    //    return '<span id="lblSoTiet' + aData.ID + '"></span>';
                    //}
                },
                {
                    // [2026-12-08] Đông Á: năm học hiện dạng 2025_2026 (dữ liệu NAMHOC chỉ có năm bắt đầu)
                    "mRender": function (nRow, aData) { return me.hienNamHoc(aData.NAMHOC); }
                },
                {
                    "mDataProp": "HOCKY"
                },
                {
                    "mDataProp": "DOTHOC"
                },
                {
                    "mDataProp": "NGAYBATDAU"
                },
                {
                    "mDataProp": "NGAYKETTHUC"
                },
                {
                    "mDataProp": "DAOTAO_KHOADAOTAO_TEN"
                },
                {
                    "mDataProp": "DAOTAO_KHOAQUANLY_TEN"
                },
                {
                    "mDataProp": "QUYMO"
                },
                {
                    "mDataProp": "TONGSOGIOCHUAN"
                },
                {
                    "mRender": function (nRow, aData) {
                        var x = aData.KHOADULIEU == "1" ? "Khóa" :  "";
                        return x
                    }
                },
                {
                    // [2026-12-12] Đông Á: giảng viên xác nhận kết quả khối lượng (KETQUA_GV_XACNHAN_TEN)
                    "mRender": function (nRow, aData) {
                        if (!window.XacNhanKQ_KLGD) return edu.util.returnEmpty(aData.KETQUA_GV_XACNHAN_TEN);
                        return XacNhanKQ_KLGD.nhanTrangThai(aData.KETQUA_GV_XACNHAN_TEN, XacNhanKQ_KLGD.laDaXacNhan(aData.KETQUA_GV_XACNHAN_TEN, ''));
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnDuyet" id="' + aData.ID + '" title="Sửa">Duyệt buổi học</a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        return parseFloat(aData.KHONGTINHTHEOTKB) > 0 ? "Không tính theo TKB" : "";
                    }
                }
            ]
        };
        me.dtPhanLoai.forEach(e => {
            jsonForm.aoColumns.push(
                {
                    "mRender": function (nRow, aData) {
                        var iThuTu = edu.system.icolumn++;
                        return '<a class="" id="lbl' + aData.ID + '_' + main_doc.LopHocPhan.dtPhanLoai[iThuTu].ID + '" ></a>';
                    }
                }
            );
        });
        jsonForm.aoColumns.push(
            {
                // Đào tạo xác nhận quá trình tổng hợp (KetQua_DAOTAO_XacNhan_Ten) - Đông Á 07/12/2026
                "mRender": function (nRow, aData) {
                    if (!window.XacNhanKQ_KLGD) return edu.util.returnEmpty(aData.KETQUA_DAOTAO_XACNHAN_TEN);
                    return XacNhanKQ_KLGD.nhanTrangThai(aData.KETQUA_DAOTAO_XACNHAN_TEN, XacNhanKQ_KLGD.laDaXacNhan(aData.KETQUA_DAOTAO_XACNHAN_TEN, ''));
                }
            }
        );
        jsonForm.aoColumns.push(
            {
                "mRender": function (nRow, aData) {
                    return '<input type="checkbox" id="checkX' + aData.ID + '"/>';
                }
            }
        );
        edu.system.loadToTable_data(jsonForm);
        data.forEach(e => me.dtPhanLoai.forEach(ele => me.getData_XacNhan(e, ele.ID)));
        edu.system.insertSumAfterTable("tblLopHocPhan", [7, 8, 9, 10, 18, 19]);   // [2026-12-12] +1 do thêm cột Số TC
        data.forEach(e => {
            if (e.TONGSOTIETGIANG != e.TONGSOTIETGIANGXACNHAN || e.TONGSOTIETGIANG != e.TONGSOTIETTKBMO) $('#tblLopHocPhan [id="' + e.ID + '"]').css({backgroundColor: 'yellow'})
        });
        me.locTimNhanh();   // [2026-12-08] bảng vẽ lại (đổi trang / tìm kiếm) thì áp lại ô tìm nhanh
        if (window.edu && edu.tableView) edu.tableView.refresh("tblLopHocPhan");   // [2026-12-07] áp lại cỡ chữ / ẩn cột / độ rộng (bảng vẽ lại cũng tự áp)
        me.syncScrollBar();
        //edu.system.genHTML_Progress("zoneprocessXXXX1", data.length);
        //data.forEach(e => me.getData_SoTiet(e));
    },

    /*------------------------------------------
    --[2026-12-07] Cỡ chữ / mật độ / ẩn hiện cột / kéo độ rộng cột: dùng bộ chung edu.tableView (Corei/tableview.js)
    --(thay bản viết riêng 2026-12-05; cỡ chữ + mật độ người dùng đã chọn ở bản cũ được giữ làm mặc định)
    -------------------------------------------*/
    initDisplayMode: function () {
        var me = this;
        var gan = function () {
            var opts = {
                host: "#lhpDisplayHost",
                key: "TKGG.kehoach.lophocphan::tblLopHocPhan",
                onChange: function () { me.syncScrollBar(); }
            };
            try {
                var cu = JSON.parse(localStorage.getItem("lhp_display_cfg_v1") || "null");
                if (cu && cu.font) opts.defaultFont = Number(cu.font);
                if (cu && cu.density) opts.defaultDensity = cu.density;
            } catch (e) { }
            edu.tableView.attach("tblLopHocPhan", opts);
        };
        if (window.edu && edu.tableView) { gan(); return; }
        var s = document.createElement("script");
        s.src = "Corei/tableview.js?v=1.1";
        s.onload = function () { if (window.edu && edu.tableView) gan(); };
        document.head.appendChild(s);
    },

    syncScrollBar: function () {
        var topScroll = document.querySelector(".aps-lophocphan .scroll-table-top-x");
        var bottomScroll = document.querySelector(".aps-lophocphan .scroll-table-x");
        if (!topScroll || !bottomScroll) return;
        var inner = topScroll.firstElementChild;
        var updateWidth = function () {
            if (!inner) return;
            var table = bottomScroll.querySelector("table");
            var w = Math.max(bottomScroll.scrollWidth, table ? table.scrollWidth : 0);
            inner.style.width = w + "px";
        };
        updateWidth();
        setTimeout(updateWidth, 100);
        setTimeout(updateWidth, 500);
        setTimeout(updateWidth, 1500);
        if (topScroll._scrollSyncBound) return;
        topScroll._scrollSyncBound = true;
        topScroll.addEventListener("scroll", function () {
            if (topScroll._lockSync) { topScroll._lockSync = false; return; }
            bottomScroll._lockSync = true;
            bottomScroll.scrollLeft = topScroll.scrollLeft;
        });
        bottomScroll.addEventListener("scroll", function () {
            if (bottomScroll._lockSync) { bottomScroll._lockSync = false; return; }
            topScroll._lockSync = true;
            topScroll.scrollLeft = bottomScroll.scrollLeft;
        });
        if (window.ResizeObserver) {
            var ro = new ResizeObserver(updateWidth);
            ro.observe(bottomScroll);
            var tbl = bottomScroll.querySelector("table");
            if (tbl) ro.observe(tbl);
        }
        $(window).on("resize.scrollTopX", updateWidth);
    },

    getData_XacNhan: function (e, strLoaiXacNhan_Id) {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_XACNHAN.LayTTKLGD_PhanLoai_XacNhan',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_XacNhan_MH/DSA4FRUKDQYFHhEpIC8NLiAoHhkgIg8pIC8P',
            'type': 'POST',
            'strLoaiXacNhan_Id': strLoaiXacNhan_Id,
            'strDuLieuXacNhan': e.DULIEUXACNHAN,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    // Đánh dấu đã gọi xong (kể cả khi trả về rỗng — rỗng là dữ liệu hợp lệ)
                    e._PhanLoaiLoaded = e._PhanLoaiLoaded || {};
                    e._PhanLoaiLoaded[strLoaiXacNhan_Id] = true;
                    if (dtReRult.length) {
                        $('[id="lbl' + e.ID + '_' + strLoaiXacNhan_Id + '"]').html(dtReRult[0].HANHDONG_TEN); // view GV - Lop: nhieu dong trung ID lop
                        e._PhanLoai = e._PhanLoai || {};
                        e._PhanLoai[strLoaiXacNhan_Id] = dtReRult[0].HANHDONG_TEN;
                    }

                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    getData_SoTiet: function (e, strLoaiXacNhan_Id) {
        var me = this;
        //--Edit
        var obj_save = {
            'action': 'NS_KLGD_Chung_MH/DSA4ChAVLi8mFSgkNRkgIg8pIC8GKCAvJgU0OCQ1',
            'func': 'pkg_klgv_v2_chung.LayKQTongTietXacNhanGiangDuyet',
            'iM': edu.system.iM,
            'strKLGD_KeHoachChitiet_Id': e.KLGD_KEHOACHCHITIET_ID,
            'strDaoTao_HocPhan_Id': e.DAOTAO_HOCPHAN_ID,
            'strDaoTao_LopHocPhan_Id': e.DULIEUXACNHAN,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    if (dtReRult.length) {
                        $('#lblSoTiet' + e.ID).html(dtReRult[0].KETQUA);
                    }

                }
                else {
                    edu.system.alert(data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert(JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX1", function () {

                    edu.system.insertSumAfterTable("tblLopHocPhan", [6, 7]);
                });
            },
            contentType: true,
            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    
    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    save_LopHocPhan: function (strDaoTao_LopHocPhan_Id) {
        var me = this;
        //var obj = me.dtSinhVien.find(e => e.ID === strId);
        var obj_save = {
            'action': 'TKGG_KeHoach/Them_KLGD_DuLieu_LopHocPhan',
            'type': 'POST',
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strDaoTao_LopHocPhan_Id': strDaoTao_LopHocPhan_Id,
            'strMoTa': edu.util.getValById('txtAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Thành công");
                    //$("#lblKetQua" + obj.ID).html("Thành công");
                }
                else {
                    edu.system.alert(data.Message);
                    //$("#lblKetQua" + obj.ID).html(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            type: 'POST',
            contentType: true,
            async: false,
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    delete_LopHocPhan: function (Ids) {
        var me = this;
        //--Edit
        var obj_delete = {
            'action': 'TKGG_KeHoach/Xoa_KLGD_DuLieu_LopHocPhan',

            'strIds': Ids,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strNguoiThucHien_Id': edu.system.userId
        };
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    obj = {
                        title: "",
                        content: "Xóa dữ liệu thành công!",
                        code: ""
                    };
                    edu.system.afterComfirm(obj);
                }
                else {
                    obj = {
                        title: "",
                        content: obj_delete + ": " + data.Message,
                        code: "w"
                    };
                    edu.system.afterComfirm(obj);
                }

            },
            error: function (er) {

                obj = {
                    title: "",
                    content: obj_delete + ": " + JSON.stringify(er),
                    code: "w"
                };
                edu.system.afterComfirm(obj);
            },
            type: "POST",
            action: obj_delete.action,

            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            contentType: true,

            data: obj_delete,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    /*------------------------------------------
    --Discription: [3] AccessDB QuyDinh
    --ULR:  Modules
    -------------------------------------------*/
    getList_ThoiGian: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSThoiGianTongHopKL',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIVKS4oBiggLxUuLyYJLjEKDQPP',
            'type': 'POST',
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.genCombo_ThoiGian(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_ThoiGian: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "THOIGIAN",
                code: "MA",
                order: ""
            },
            renderPlace: ["dropSearch_ThoiGian"],
            title: "Chọn thời gian"
        };
        edu.system.loadToCombo_data(obj);
    },

    getList_KeHoachChung: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSKLGD_TongHopKhoiLuong',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIKDQYFHhUuLyYJLjEKKS4oDTQuLyYP',
            'type': 'POST',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGian'),
            'dHieuLuc': 1,
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        //
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    //me.dtKeHoachChung = dtReRult;
                    me.genCombo_KeHoachChung(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_KeHoachChung: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "MA",
                order: ""
            },
            renderPlace: ["dropSearch_KeHoach"],
            title: "Chọn kế hoạch"
        };
        edu.system.loadToCombo_data(obj);
    },

    getList_KeHoachChiTiet: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSKLGD_KeHoachChiTiet',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIKDQYFHgokCS4gIikCKSgVKCQ1',
            'type': 'POST',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGian'),
            'strKLGD_TongHopKhoiLuong_Id': edu.util.getValById('dropSearch_KeHoach'),
            'strCheDoApDung_Id': edu.util.getValById('dropAAAA'),
            'strPhanLoai_Id': edu.util.getValById('dropSearch_PhanLoai'),
            'strTuNgay': edu.util.getValById('txtAAAA'),
            'strDenNgay': edu.util.getValById('txtAAAA'),
            'dHieuLuc': -1,
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        //
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    //me.dtKeHoachChung = dtReRult;
                    me.genCombo_KeHoachChiTiet(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_KeHoachChiTiet: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "MA",
                order: ""
            },
            renderPlace: ["dropSearch_KeHoachChiTiet"],
            title: "Chọn kế hoạch"
        };
        edu.system.loadToCombo_data(obj);
    },

    loadBtnXacNhan: function (data) {
        var me = this;
        me.dtXacNhan = data;
        var row = "";
        row += '<div style="margin-left: auto; margin-right: auto; width: ' + ((data.length) * 90) + 'px">';
        for (var i = 0; i < data.length; i++) {
            var strClass = data[i].THONGTIN1;
            if (!edu.util.checkValue(strClass)) strClass = "fa fa-paper-plane";
            row += '<div id="' + data[i].ID + '" class="btn-large btnxacnhan">';
            row += '<a class="btn"><i style="' + data[i].THONGTIN2 + '" class="' + strClass + ' fa-4x"></i></a>';
            row += '<a class="color-active bold">' + data[i].TEN + '</a>';
            row += '</div>';
        }
        row += '</div>';
        $("#zoneBtnXacNhan").html(row);
    },
    save_XacNhan: function (strSanPham_Id, strTinhTrang_Id, strNoiDung) {
        var me = this;
        var obj_save = {
            'action': 'TKGG_XacNhan/Them_KLGD_PhanLoai_XacNhan',
            'type': 'POST',
            'strLoaiXacNhan_Id': edu.util.getValById('dropLoaiXacNhan'),
            'strHanhDong_Id': strTinhTrang_Id,
            'strNguoiXacNhan_Id': edu.system.userId,
            'strThongTinXacNhan': strNoiDung,
            'strDuLieuXacNhan': strSanPham_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        $("#modal_XacNhan").modal('hide');
        //default

        edu.system.makeRequest({
            success: function (data) {

                if (data.Success) {
                    edu.system.alert("Xác nhận thành công", "s");
                } else {
                    edu.system.alert("Thất bại:" + data.Message, "w");
                }
            },
            error: function (er) {

                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            contentType: true,

            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_XacNhan: function (strSanPham_Id, strTable_Id, callback) {
        var me = this;
        var obj_save = {
            'func': 'PKG_KLGV_V2_XACNHAN.LayDSKLGD_PhanLoai_XacNhan',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_XacNhan_MH/DSA4BRIKDQYFHhEpIC8NLiAoHhkgIg8pIC8P',
            'type': 'POST',
            'strTuKhoa': edu.util.getValById('txtAAAA'),
            'strDuLieuXacNhan': strSanPham_Id,
            'strLoaiXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strNguoiXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strHanhDong_Id': edu.util.getValById('dropAAAA'),
            'pageIndex': 1,
            'pageSize': 100000,
        };
        //default

        edu.system.makeRequest({
            success: function (data) {
                if (typeof (callback) == "function") {
                    callback(data.Data);
                }
                else {
                    me.genTable_XacNhan(data.Data, strTable_Id);
                }
            },
            error: function (er) {

                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    genTable_XacNhan: function (data, strTable_Id) {
        var jsonForm = {
            strTable_Id: strTable_Id,
            aaData: data,
            aoColumns: [
                {
                    "mDataProp": "TINHTRANG_TEN"
                },
                {
                    "mDataProp": "NOIDUNG"
                },
                {
                    "mDataProp": "NGUOIXACNHAN_TENDAYDU"
                },
                {
                    "mDataProp": "NGAYTAO_DD_MM_YYYY"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        /*III. Callback*/
    },
    getList_TinhTrang: function (strDanhSach_Id) {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_XACNHAN.LayHanhDongXacNhanNguoiDung',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_XacNhan_MH/DSA4CSAvKQUuLyYZICIPKSAvDyY0LigFNC8m',
            'type': 'POST',
            'strNguoiThucHien_Id': edu.system.userId,
            'strLoaiXacNhan_Id': edu.util.getValById('dropLoaiXacNhan'),
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                me.loadBtnXacNhan(data.Data)

            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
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
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    /*------------------------------------------
    --[2026-12-08] Tạo dữ liệu chi tiết KL qua form tiến trình chung (edu.process)
    -------------------------------------------*/
    // Bảo đảm có edu.process: đã khởi tạo sẵn -> dùng; có lớp processrun mà chưa khởi tạo -> khởi tạo; chưa nạp -> nạp Corei/processrun.js
    canTienTrinh: function (fnCo, fnKhong) {
        var khoiTao = function () {
            if (!edu.process && typeof window.processrun === "function") edu.process = new window.processrun();
            return !!(edu.process && typeof edu.process.open === "function");
        };
        if (khoiTao()) { fnCo(); return; }
        $.ajax({ url: "Corei/processrun.js", dataType: "script", cache: true })
            .done(function () { if (khoiTao()) fnCo(); else fnKhong(); })
            .fail(function () { fnKhong(); });
    },
    chayTaoDuLieu: function (arrId) {
        var me = this;
        // hiện ngay vòng chờ trong lúc chuẩn bị (lần đầu có thể phải nạp processrun.js)
        var $cho = $('<div class="lhp-cho-lenh" style="position:fixed;inset:0;z-index:100050;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.25)">'
            + '<div style="background:#fff;border-radius:12px;padding:18px 26px;box-shadow:0 10px 30px rgba(0,0,0,.2);font-size:15px;color:#0f172a;display:flex;align-items:center;gap:12px">'
            + '<i class="fa fa-spinner fa-spin" style="font-size:22px;color:#2563eb"></i> Đang chuẩn bị tạo dữ liệu cho <b>' + arrId.length + '</b> lớp học phần…</div></div>').appendTo("body");
        setTimeout(function () {
            me.canTienTrinh(function () {
                $cho.remove();
                var map = {};
                (me.dtLopHocPhan || []).forEach(function (r) { map[r.ID] = r; });
                var arrItem = arrId.map(function (id) { return map[id] || { ID: id }; });
                var v = edu.util.returnEmpty;
                var dCach = edu.util.getValById('dropSearch_XacDinhDuLieuGiang');
                var strCach = $("#dropSearch_XacDinhDuLieuGiang option:selected").text();
                var bThanhCong = false;
                edu.process.open({
                    title: "Tạo dữ liệu chi tiết khối lượng",
                    subTitles: [
                        "Kế hoạch: " + ($("#dropSearch_KeHoach option:selected").text() || ""),
                        "Xác định dữ liệu: " + (strCach || "(mặc định)")
                    ],
                    items: arrItem,
                    unit: "lớp học phần",
                    columns: [
                        { header: "Mã học phần", render: function (r) { return v(r.DAOTAO_HOCPHAN_MA); } },
                        { header: "Lớp học phần", render: function (r) { return v(r.DAOTAO_LOPHOCPHAN_TEN) || r.ID; } },
                        { header: "Giảng viên", render: function (r) { return v(r.GIANGVIEN); } }
                    ],
                    request: function (r) {
                        return {
                            action: 'TKGG_TinhToan/ThucHienTaoDuLieuGiang',
                            type: 'POST',
                            data: {
                                'action': 'TKGG_TinhToan/ThucHienTaoDuLieuGiang',
                                'type': 'POST',
                                'dCachXacDinhDuLieuGiang': dCach,
                                'strKLGD_DuLieu_Id': r.ID,
                                'strNguoiThucHien_Id': edu.system.userId
                            }
                        };
                    },
                    okMessage: "Đã tạo dữ liệu",
                    concurrency: 3,
                    fileName: "TaoDuLieuChiTietKL",
                    onFinish: function (sum) { bThanhCong = sum && sum.ok > 0; },
                    onClose: function (sum) { if (bThanhCong || (sum && sum.ok > 0)) me.getList_LopHocPhan(); }
                });
            }, function () {
                // máy chủ chưa có processrun.js: chạy kiểu cũ nhưng đã có vòng chờ ngay từ đầu
                $cho.remove();
                edu.system.alert('<div id="zoneprocessXXXX"></div>');
                edu.system.genHTML_Progress("zoneprocessXXXX", arrId.length);
                for (var i = 0; i < arrId.length; i++) me.save_TaoDuLieu(arrId[i]);
            });
        }, 30);   // nhường trình duyệt vẽ vòng chờ trước
    },
    save_TaoDuLieu: function (strKLGD_DuLieu_Id) {
        var me = this;
        //var obj = me.dtSinhVien.find(e => e.ID === strId);
        //var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
        var obj_save = {
            'action': 'TKGG_TinhToan/ThucHienTaoDuLieuGiang',
            'type': 'POST',
            'dCachXacDinhDuLieuGiang': edu.util.getValById('dropSearch_XacDinhDuLieuGiang'),
            'strKLGD_DuLieu_Id': strKLGD_DuLieu_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Thành công");
                    //$("#lblKetQua" + obj.ID).html("Thành công");
                }
                else {
                    edu.system.alert(data.Message);
                    //$("#lblKetQua" + obj.ID).html(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            type: 'POST',
            contentType: true,
            //async: false,
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
    --Discription: [3] AccessDB HOC
    --ULR:  Modules
    -------------------------------------------*/
    getList_GiangVien: function () {
        var me = this;
        var aData = me.dtLopHocPhan.find(e => e.ID == me.strLopHocPhan_Id);
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSGVLichGiangKLGDTheoHP',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIGFw0oIikGKCAvJgoNBgUVKSQuCREP',
            'type': 'POST',
            'strKLGD_KeHoachChitiet_Id': aData.KLGD_KEHOACHCHITIET_ID,
            'strDaoTao_HocPhan_Id': aData.DAOTAO_HOCPHAN_ID,
            'strDaoTao_LopHocPhan_Id': aData.DULIEUXACNHAN,
            'strNguoiThucHien_Id': edu.system.userId,
        };


        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    iPager = data.Pager;
                    me.dtGiangVien = dtResult;
                    me.getList_DuyetBuoiHoc();
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_DuyetBuoiHoc: function () {
        var me = this;

        var aData = me.dtLopHocPhan.find(e => e.ID == me.strLopHocPhan_Id);
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSDuLieuLichGiangDuyet',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIFNA0oJDQNKCIpBiggLyYFNDgkNQPP',
            'type': 'POST',
            'strKLGD_KeHoachChitiet_Id': aData.KLGD_KEHOACHCHITIET_ID,
            'strDaoTao_HocPhan_Id': aData.DAOTAO_HOCPHAN_ID,
            'strDaoTao_LopHocPhan_Id': aData.DULIEUXACNHAN,
            'strNguoiThucHien_Id': edu.system.userId,
        };


        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    iPager = data.Pager;
                    me.dtDuyetBuoiHoc = dtResult;
                    me.genTable_DuyetBuoiHoc(dtResult, iPager);
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
    --Discription: [2] GenHTML ThanhVien/NhanSu
    --ULR:  Modules
    -------------------------------------------*/
    genTable_DuyetBuoiHoc: function (data, iPager) {
        var me = this;
        var strTable_Id = "tblDuyetBuoiHoc";
        $("#tblDuyetBuoiHoc thead").html(me.strHead);
        var arrDoiTuong = me.dtGiangVien;
        me.dtDoiTuong_View = arrDoiTuong;
        for (var j = 0; j < arrDoiTuong.length; j++) {
            $("#" + strTable_Id + " thead tr:eq(1)").append('<th style="text-align: center" class="border-left"><input type="checkbox" class="chkSelectAll pointer" id="chkSelectAll_' + arrDoiTuong[j].ID + '"></td>');
            $("#" + strTable_Id + " thead tr:eq(1)").append('<th class="text-center border-left text-white" scope="col" >Xác nhận</th>');
            $("#" + strTable_Id + " thead tr:eq(1)").append('<th class="text-center border-left text-white" scope="col" >Tình trạng</th>');
            $("#" + strTable_Id + " thead tr:eq(0)").append('<th colspan="3" class="td-center  border-left">' + edu.util.returnEmpty(arrDoiTuong[j].NGUOIDUNG_HODEM) + ' ' + edu.util.returnEmpty(arrDoiTuong[j].NGUOIDUNG_TEN) + ' - ' + edu.util.returnEmpty(arrDoiTuong[j].NGUOIDUNG_MASO) + '</th>');
        }

        var jsonForm = {
            strTable_Id: strTable_Id,
            aaData: data,
            colPos: {
                center: [0],
            },
            "aoColumns": [
                {
                    "mDataProp": "MALOP"
                },
                {
                    "mDataProp": "TENLOP"
                },
                {
                    "mDataProp": "NGAY"
                },
                {
                    "mDataProp": "THU"
                },     
                //{ 
                //    "mDataProp": "SOTIET"
                //},
                {
                    "mRender": function (nRow, aData) {
                        return (aData.SOTIET) +" (" + aData.TIETBATDAU + " -> " + aData.TIETKETTHUC + ")";
                    }
                }
            ]
        };
        for (var j = 0; j < arrDoiTuong.length; j++) {
            jsonForm.aoColumns.push(
                {
                    "mRender": function (nRow, aData) {
                        var iThuTu = edu.system.icolumn;
                        return '<div id="divcheck_' + aData.ID + '_' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID + '"></div>';
                        //return '<input type="checkbox" id="lblDiem_' + aData.ID + '_' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID + '" class="check' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID +'" />';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        var iThuTu = edu.system.icolumn;
                        return '<span id="xacnhan_' + aData.ID + '_' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID + '"></span>';
                        //return '<input type="checkbox" id="lblDiem_' + aData.ID + '_' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID + '" class="check' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID +'" />';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        var iThuTu = edu.system.icolumn++;
                        return '<span id="tinhtrang_' + aData.ID + '_' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID + '"></span>';
                    }
                }
            );
        }
        edu.system.loadToTable_data(jsonForm);
        var iTongTiet = 0;
        data.forEach(e => iTongTiet += e.SOTIET);
        var htmlfoot = "";
        arrDoiTuong.forEach(e => {
            htmlfoot += '<td colspan="3" id="sum' + e.ID + '"></td>';
        })
        $("#" + strTable_Id + " tfoot tr:eq(0)").html('<td colspan="5"></td><td>' + edu.util.returnEmpty(iTongTiet) + '</td>' + htmlfoot)
        //if (data.rsNhanSu.length > 0) {
        //    edu.system.genHTML_Progress("divprogessdata", data.rsNhanSu.length * data.rsLoaiSanPham.length);
        //}
        for (var i = 0; i < data.length; i++) {
            for (var j = 0; j < arrDoiTuong.length; j++) {
                me.getList_KetQua(data[i], arrDoiTuong[j].ID);
            }
        }
        edu.system.genHTML_Progress("zoneprocessDuyetBuoiHoc", (data.length * arrDoiTuong.length));

        //edu.system.insertSumAfterTable(jsonForm.strTable_Id, [5])
        /*III. Callback*/
    },
    getList_KetQua: function (objLichGiang, strNguoiDung_Id) {
        var me = this;
        $("#divcheck_" + objLichGiang.ID + "_" + strNguoiDung_Id).parent().addClass('border-left').addClass('td-center');
        $("#xacnhan_" + objLichGiang.ID + "_" + strNguoiDung_Id).parent().addClass('border-left');
        $("#tinhtrang_" + objLichGiang.ID + "_" + strNguoiDung_Id).parent().addClass('border-left');
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayKQXacNhanVaDiemDanhLG',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4ChAZICIPKSAvFyAFKCQsBSAvKQ0G',
            'type': 'POST',
            'strNguoiDung_Id': strNguoiDung_Id,
            'strKLGD_DuLieu_LichGiang_Id': objLichGiang.ID,
            'strKLGD_KeHoachChitiet_Id': objLichGiang.KLGD_KEHOACHCHITIET_ID,
            'strNguoiThucHien_Id': edu.system.userId,
        };


        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    dtResult = data.Data;
                    iPager = data.Pager;
                    if (dtResult.length) {
                        dtResult = dtResult[0];
                        dtResult.COLICH != '0' ? $("#divcheck_" + objLichGiang.ID + "_" + strNguoiDung_Id).html('<input type="checkbox" id="checkX' + objLichGiang.ID + '_' + strNguoiDung_Id + '" class="check' + strNguoiDung_Id + ' checkdata" />') : null;
                        var lblXacNhan = "";
                        switch (dtResult.XACNHANDONGY_KHONGDONGY) {
                            case "1": { lblXacNhan = '<span><i class="fas fa-check-circle text-success"></i></span>'; $("#checkX" + objLichGiang.ID + '_' + strNguoiDung_Id).prop('checked', true); $("#checkX" + objLichGiang.ID + '_' + strNguoiDung_Id).attr('checked', 'checked'); $("#checkX" + objLichGiang.ID + '_' + strNguoiDung_Id).attr('name', (objLichGiang.SOTIET)); }; break;
                            case "0": lblXacNhan = '<span><i class="fas fa-times-circle text-danger"></i></span>'; break;
                            default: lblXacNhan = "";
                        }
                        $("#xacnhan_" + objLichGiang.ID + "_" + strNguoiDung_Id).html(lblXacNhan)
                        var lblDiemDanh = "";
                        switch (dtResult.TINHTRANGDIEMDANH) {
                            case "1": lblDiemDanh = 'Có điểm danh'; break;
                            case "0": lblDiemDanh = 'Không điểm danh'; break;
                            default: lblDiemDanh = "";
                        }
                        $("#tinhtrang_" + objLichGiang.ID + "_" + strNguoiDung_Id).html(lblDiemDanh)
                    }
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "w");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            complete: function () {
                edu.system.start_Progress("zoneprocessDuyetBuoiHoc", function () {
                    me.dtGiangVien.forEach(e => {
                        var iTongSo = 0;
                        var x = $(".check" + e.ID).each(function () {
                            if ($(this).is(':checked')) {
                                iTongSo += parseInt($(this).attr("name"))
                            }
                        })
                        $("#sum" + e.ID).html("Tổng số tiết: " + iTongSo);
                    });
                });
            },
            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    save_XacNhanSanPham: function (strSanPham_Id, strTinhTrang_Id, strNoiDung, strLoaiXacNhan) {
        var me = this;
        var obj_save = {
            'action': 'TKGG_XacNhan/Them_KLGD_QuanLy_XacNhan',
            'type': 'POST',
            'strLoaiXacNhan_Id': strLoaiXacNhan,
            'strHanhDong_Id': strTinhTrang_Id,
            'strNguoiXacNhan_Id': edu.system.userId,
            'strThongTinXacNhan': strNoiDung,
            'strDuLieuXacNhan': strSanPham_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //$("#modal_XacNhan").modal('hide');
        //default

        edu.system.makeRequest({
            success: function (data) {

                if (data.Success) {
                    edu.system.alert("Xác nhận thành công", "s");
                } else {
                    edu.system.alert("Xác nhận thất bại:" + data.Message, "w");
                }
            },
            error: function (er) {

                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_GiangVien();
                });
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },


    save_KhoaDuLieu: function (strKLGD_DuLieu_Id) {
        var me = this;
        //var obj = me.dtSinhVien.find(e => e.ID === strId);
        var obj_save = {
            'action': 'TKGG_KeHoach/Them_KLGD_DuLieu_Khoa',
            'type': 'POST',
            'strKLGD_DuLieu_Id': strKLGD_DuLieu_Id,
            'dKhoaDuLieu': edu.util.getValById('dropKhoaDuLieu'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Thành công");
                    //$("#lblKetQua" + obj.ID).html("Thành công");
                }
                else {
                    edu.system.alert(data.Message);
                    //$("#lblKetQua" + obj.ID).html(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            type: 'POST',
            contentType: true,
            async: false,
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    
    getList_KhoiLuongCaNhan: function (strKLGD_KeHoachChitiet_Id, strNguoiThucHien_Id) {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSDuLieuKLCaNhan',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIFNA0oJDQKDQIgDykgLwPP',
            'type': 'POST',
            'strKLGD_KeHoachChitiet_Id': strKLGD_KeHoachChitiet_Id,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
        };
        me._klcnKeHoach_Id = strKLGD_KeHoachChitiet_Id;
        me._klcnNguoiDung_Id = strNguoiThucHien_Id;
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.dtKhoiLuongCaNhan = dtReRult;
                    //me['dtLopHocPhan2'] = dtReRult;
                    me.genTable_KhoiLuongCaNhan(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_KhoiLuongCaNhan: function (data, iPager) {
        $("#lblKhoiLuongCaNhan_Tong").html(iPager);
        var jsonForm = {
            strTable_Id: "tblKhoiLuongCaNhan",
            aaData: data,
            //bPaginate: {
            //    strFuntionName: "main_doc.LopHocPhan.getList_KhoiLuongCaNhan()",
            //    iDataRow: iPager
            //},
            colPos: {
                center: [0, 1, 3, 5, 6, 7, 8, 9, 10, 11, 12],
                //right: [5]
            },
            aoColumns: [
                {
                    //"mDataProp": "DONVI_PHUTRACH_HOCPHAN_TEN1",
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnEdit" id="' + aData.ID + '" title="Sửa"><i class="fa fa-edit color-active"></i></a></span>';
                    }
                },
                {
                    "mDataProp": "DONVI_PHUTRACH_HOCPHAN_TEN1",
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnDuyet" id="' + aData.ID + '" title="Duyệt">Duyệt buổi học</a></span>';
                    }
                },
                {
                    "mDataProp": "DAOTAO_HEDAOTAO_TEN"
                },
                {
                    "mDataProp": "THOIGIAN"
                },
                {
                    "mDataProp": "DONVI_PHUTRACH_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "TENLOP"
                },
                {
                    "mDataProp": "TONGPHANBO"
                },
                {
                    "mDataProp": "PHANLOAI_TEN"
                },
                {
                    "mDataProp": "QUYMO"
                },
                {
                    "mDataProp": "VAITRO_TEN"
                },
                {
                    "mDataProp": "SOLUONG"
                },
                {
                    "mDataProp": "SOGIOCHUAN"
                },
                {
                    "mDataProp": "TINHTRANGXACNHAN_TEN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span id="lblXNKQ_GV' + aData._XNKQ_I + '">' + edu.util.returnEmpty(aData.KETQUA_GV_XACNHAN_TEN) + '</span>';
                    }
                },
                {
                    "mDataProp": "GHICHU"
                }
            ]
        };
        (data || []).forEach(function (e, i) { e._XNKQ_I = i; });
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable(jsonForm.strTable_Id, [11, 9, 10, 12])
        $("#tblKhoiLuongCaNhan tfoot").css({ 'text-align': 'center' })
        this.napXacNhanKQ_KLCN(data);
        /*III. Callback*/
    },
    /*------------------------------------------
    --Xác nhận kết quả khối lượng (Đông Á 07/12/2026) - dùng XacNhanKQ_KLGD (xacnhankq.js)
    --  moXacNhanKQ_TongHop: Đào tạo xác nhận quá trình tổng hợp cho các lớp đã tích (khóa = ID || KLGD_KEHOACHCHITIET_ID)
    --  napXacNhanKQ_KLCN : cột "Cá nhân xác nhận" trong bảng khối lượng cá nhân của giảng viên
    -------------------------------------------*/
    moXacNhanKQ_TongHop: function () {
        var me = this;
        var arrChecked_Id = edu.util.getArrCheckedIds("tblLopHocPhan", "checkX");
        if (!arrChecked_Id.length) {
            edu.system.alert("Vui lòng tích chọn lớp học phần cần xác nhận!");
            return;
        }
        if (!window.XacNhanKQ_KLGD) { edu.system.alert("Thiếu file xacnhankq.js, vui lòng tải lại trang (Ctrl+F5)", "w"); return; }
        var dsKhoa = [], khongKH = 0;
        arrChecked_Id.forEach(function (strId) {
            var e = (me.dtLopHocPhan || []).find(function (x) { return x.ID === strId; });
            if (!e || !e.KLGD_KEHOACHCHITIET_ID) { khongKH++; return; }
            var k = e.ID + e.KLGD_KEHOACHCHITIET_ID;
            if (dsKhoa.indexOf(k) < 0) dsKhoa.push(k);
        });
        if (!dsKhoa.length) { edu.system.alert("Các lớp đã chọn chưa có kế hoạch chi tiết, không xác nhận được.", "w"); return; }
        var tom = "Xác nhận kết quả tổng hợp khối lượng cho <b>" + dsKhoa.length + "</b> lớp học phần đã chọn. Sau khi Đào tạo xác nhận, giảng viên mới xác nhận được khối lượng cá nhân.";
        if (khongKH) tom += "<br><span style='color:#b45309'>Bỏ qua " + khongKH + " lớp chưa có kế hoạch chi tiết.</span>";
        XacNhanKQ_KLGD.moHop({
            loaiMa: 'DAOTAO',
            tieuDe: 'Xác nhận quá trình tổng hợp',
            tomTat: tom,
            dsKhoa: dsKhoa,
            khoaLichSu: dsKhoa.length === 1 ? dsKhoa[0] : null,
            onXong: function () { me.getList_LopHocPhan(); }
        });
    },
    napXacNhanKQ_KLCN: function (data) {
        var me = this;
        if (!window.XacNhanKQ_KLGD || !data || !data.length) return;
        var arrKH = data.map(function (e) { return e.KLGD_KEHOACHCHITIET_ID; });
        if (!arrKH.filter(function (x) { return x; }).length) arrKH = [me._klcnKeHoach_Id];
        XacNhanKQ_KLGD.layKhoaKLCN(arrKH, me._klcnNguoiDung_Id, function (map) {
            data.forEach(function (e) {
                var o = map[e.LOAI + '|' + e.ID];
                if (!o) return;
                var gv = XacNhanKQ_KLGD.tenGV(o);
                var gvTot = gv && o.gvMa.every(function (m, i) { return XacNhanKQ_KLGD.laDaXacNhan(o.gvTen[i] || '', m); });
                $("#lblXNKQ_GV" + e._XNKQ_I).html(XacNhanKQ_KLGD.nhanTrangThai(gv, gvTot));
            });
        });
    },

    getList_DuLieuChiTiet: function (objData) {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_THONGTIN.LayDSDuLieu_ChiTiet',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_ThongTin_MH/DSA4BRIFNA0oJDQeAikoFSgkNQPP',
            'type': 'POST',
            'strKLGD_KeHoachChiTiet_Id': objData.KLGD_KEHOACHCHITIET_ID,
            'strLoai': objData.LOAI,
            'strId': objData.ID,
            'strNguoiThucHien_Id': me.strGiangVien_Id,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me["dtDoiTuong_View"] = dtReRult.rsThanhPhanCongThuc;
                    me.viewForm_KhoiLuongCaNhan(objData, dtReRult.rs, dtReRult.rsThanhPhanCongThuc);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    viewForm_KhoiLuongCaNhan: function (objData, data, dataCot) {
        var me = this;
        //call popup --Edit
        $("#modal_lichgiang").modal('show');
        $("#lblModalLable").html(objData.GHICHU);
        $("#tblModalLichGiang thead").html("");
        $("#tblModalLichGiang tbody").html("");
        var strHead = "";
        var arrHead = [];
        var arrNoiDung = [];
        switch (objData.LOAI) {
            case "KLGD_DULIEU_LICHGIANG": {
                arrHead = ["Ngày học", "Tiết bắt đầu", "Tiết kết thúc", "Số tiết", "Số sinh viên", "Học phần", "Lớp học phần", "Giờ chuẩn"];
                arrNoiDung = [{
                    "mDataProp": "NGAY"
                },
                {
                    "mDataProp": "TIETBATDAU"
                },
                {
                    "mDataProp": "TIETKETTHUC"
                },
                {
                    "mDataProp": "SOLUONG"
                },
                {
                    "mDataProp": "QUYMO"
                },
                {
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_TEN) + " - " + edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_MA);
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPHOCPHAN_TEN"
                },
                {
                    "mDataProp": "GIOCHUAN"
                }]
            }; break;
            case "KLGD_DULIEU_LAMSAN": {
                arrHead = ["Ngày đi", "Số ngày", "Số sinh viên", "Số tín chỉ", "Học phần", "Lớp học phần", "Giờ chuẩn"];
                arrNoiDung = [{
                    "mDataProp": "NGAY"
                },
                {
                    "mDataProp": "SOLUONG"
                },
                {
                    "mDataProp": "QUYMO"
                },
                {
                    "mDataProp": "SOTINCHIHOCPHAN"
                },
                {
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_TEN) + " - " + edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_MA);
                    }
                },
                {
                    "mDataProp": "DAOTAO_LOPHOCPHAN_TEN"
                },
                {
                    "mDataProp": "GIOCHUAN"
                }]
            }; break;
            case "KLGD_DULIEU_DOANKHOALUAN": {
                arrHead = ["Số sinh viên", "Số tín chỉ", "Học phần", "Lớp học phần", "Giờ chuẩn"];
                arrNoiDung = [
                    {
                        "mDataProp": "QUYMO"
                    },
                    {
                        "mDataProp": "SOTINCHIHOCPHAN"
                    },
                    {
                        "mRender": function (nRow, aData) {
                            return edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_TEN) + " - " + edu.util.returnEmpty(aData.DAOTAO_HOCPHAN_MA);
                        }
                    },
                    {
                        "mDataProp": "DAOTAO_LOPHOCPHAN_TEN"
                    },
                    {
                        "mDataProp": "GIOCHUAN"
                    }]
            }; break;
            case "KLGD_DULIEU_DOANKHOALUAN": {
                arrHead = ["Vai trò", "Giờ chuẩn"];
                arrNoiDung = [
                    {
                        "mDataProp": "VAITRO_TEN"
                    },
                    {
                        "mDataProp": "GIOCHUAN"
                    }]
            }; break;
            case "KLGD_DULIEU_HOIDONG": {
                arrHead = ["Giờ chuẩn"];
                arrNoiDung = [
                    {
                        "mDataProp": "GIOCHUAN"
                    }]
            }; break;
        }
        strHead += '<tr><th  rowspan="2" class="text-center w-50px" scope="col">STT</th>';
        arrHead.forEach(e => strHead += '<th rowspan="2" class="text-center" scope="col">' + e + '</th>');
        if (dataCot.length) {
            strHead += '<th colspan="' + dataCot.length + '" class="text-center" scope="col">' + dataCot[0].XAUCONGTHUC + '</th>'
        }
        strHead += '</tr>';
        if (dataCot.length) {
            strHead += '<tr>';
            dataCot.forEach(e => strHead += '<th class="text-center" scope="col">' + e.TENTUKHOA + '</th>');
            strHead += '</tr>';
        }
        $("#tblModalLichGiang thead").html(strHead);
        var arrSum = [8];
        var jsonForm = {
            strTable_Id: "tblModalLichGiang",
            aaData: data,
            colPos: {
                center: [0],
            },
            "aoColumns": arrNoiDung
        };
        var iLength = arrHead.length;
        dataCot.forEach((e, index) => {
            jsonForm.aoColumns.push({
                "mRender": function (nRow, aData) {
                    var iThuTu = edu.system.icolumn++;
                    return '<span id="ketqua_' + aData.ID + '_' + main_doc.LopHocPhan.dtDoiTuong_View[iThuTu].ID + '"></span>';
                }
            })
            arrSum.push((index + iLength + 1));
        })
        jsonForm.colPos.center = jsonForm.colPos.center.concat(arrSum);
        edu.system.loadToTable_data(jsonForm);
        console.log(jsonForm.colPos.center);
        data.forEach(e => dataCot.forEach(ele => me.getList_KetQua2(e.ID, ele.TUKHOA, ele.ID)))

        //edu.system.insertSumAfterTable(jsonForm.strTable_Id, arrSum)
        //$("#tblModalLichGiang tfoot").css({ 'text-align': 'center' })
    },
    getList_KetQua2: function (strKLGD_DuLieu_Loai_Id, strTuKhoa, strTuKhoa_Id) {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_THONGTIN.LayGiaTriTuKhoa',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_ThongTin_MH/DSA4BiggFTMoFTQKKS4g',
            'type': 'POST',
            'strTuKhoa': strTuKhoa,
            'strKLGD_DuLieu_Loai_Id': strKLGD_DuLieu_Loai_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    if (dtReRult) $("#ketqua_" + strKLGD_DuLieu_Loai_Id + "_" + strTuKhoa_Id).html(dtReRult[0].GIATRITUKHOA)
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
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
    --Discription: [3] AccessDB QuyDinh
    --ULR:  Modules
    -------------------------------------------*/
    getList_CCTC: function () {
        var me = this;
        var obj = {
            strCCTC_Loai_Id: "",
            strCCTC_Cha_Id: "",
            iTrangThai: 1
        };
        edu.system.getList_CoCauToChuc(obj, "", "", me.genComBo_CCTC);
    },
    genComBo_CCTC: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "MA"
            },
            renderPlace: ["dropSearch_DonViThanhVien"],
            type: "",
            title: "Chọn đơn vị"
        };
        edu.system.loadToCombo_data(obj);
    },
    /*------------------------------------------
    --Discription: [1] AcessDB GetList_DeTai
    -------------------------------------------*/
    getList_HS: function () {
        var me = this;
        //
        //var strDaoTao_CoCauToChuc_Id = edu.util.getValById("dropSearch_CapNhat_BoMon");
        //if (!edu.util.checkValue(strDaoTao_CoCauToChuc_Id)) {
        //    strDaoTao_CoCauToChuc_Id = "";//edu.util.getValById("dropSearch_KhoiTao_CCTC");
        //}
        var obj_list = {
            'action': 'NS_HoSoV2/LayDanhSach',


            'strTuKhoa': "",
            'pageIndex': 1,
            'pageSize': 100000,
            'strDaoTao_CoCauToChuc_Id': edu.util.getValById("dropSearch_DonViThanhVien"),
            'strNguoiThucHien_Id': "",
            'dLaCanBoNgoaiTruong': -1
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.genComBo_HS(data.Data, data.Pager);
                }
                else {
                    console.log(data.Message);
                }

            },
            error: function (er) { },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);

    },
    genComBo_HS: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "MA",
                Render: function (nrow, aData) {
                    return "<option id='" + edu.system.getRootPathImg(aData.ANH) + "'class='table-img' value='" + aData.ID + "'>" + aData.HOTEN + " - " + edu.util.returnEmpty(aData.MASO) + "</option>";
                }
            },
            renderPlace: ["dropSearch_ThanhVien"],
            type: "",
            title: "Chọn thành viên"
        };
        edu.system.loadToCombo_data(obj);
    },
    
    getList_DotHoc: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSThoiGianTheoKHChiTiet',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIVKS4oBiggLxUpJC4KCQIpKBUoJDUP',
            'type': 'POST',
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    //me.dtKeHoachChung = dtReRult;
                    me.genCombo_DotHoc(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_DotHoc: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "THOIGIAN",
                code: "MA",
                order: ""
            },
            renderPlace: ["dropSearch_DotHoc"],
            title: "Chọn đợt học theo TKB"
        };
        edu.system.loadToCombo_data(obj);
    },
    
    getList_DonViHP: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'func': 'PKG_KLGV_V2_KEHOACH.LayDSDonViPhuTrachHocPhan',
            'iM': edu.system.iM,
            'action': 'NS_KLGD_KeHoach_MH/DSA4BRIFLi8XKBEpNBUzICIpCS4iESkgLwPP',
            'type': 'POST',
            'strKLGD_KeHoachChiTiet_Id': edu.util.getValById('dropSearch_KeHoachChiTiet'),
            'strDotHoc_Id': edu.util.getValById('dropSearch_DotHoc'),
        };
        //
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    //me.dtKeHoachChung = dtReRult;
                    me.genCombo_DonViHP(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert(obj_list + " : " + data.Message, "s");
                }
            },
            error: function (er) {

                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_DonViHP: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "MA",
                order: ""
            },
            renderPlace: ["dropSearch_DonViHP"],
            title: "Chọn đơn vị phục trách học phần"
        };
        edu.system.loadToCombo_data(obj);
    },
    
    getList_HinhThucHoc: function () {
        var me = this;
        var obj_save = {
            'action': 'NS_KLGD_Chung_MH/DSA4BRIJKC8pFSk0IgkuIgPP',
            'func': 'pkg_klgv_v2_chung.LayDSHinhThucHoc',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var data = data.Data;
                    me.genCombo_HinhThucHoc(data);
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) { edu.system.alert(" (er): " + JSON.stringify(er), "w"); },
            type: "POST",
            contentType: true,
            action: obj_save.action,
            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_HinhThucHoc: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENHINHTHUCHOC",
                mRender: function (nRow, aData) {
                    return edu.util.returnEmpty(aData.TENHINHTHUCHOC) + " - " + edu.util.returnEmpty(aData.MAHINHTHUCHOC);
                }
            },
            renderPlace: ["dropSearch_HinhThucHoc"],
            title: "Chọn hình thức học"
        };
        edu.system.loadToCombo_data(obj);

    },

    save_TinhKhoiLuong: function (strKLGD_DuLieu_Id) {
        var me = this;
        var obj_save = {
            'action': 'NS_KLGD_TinhToan_MH/FSk0IgkoJC8VKC8pFS4gLwoNBgUeBTQNKCQ0',
            'func': 'PKG_KLGV_V2_TINHTOAN.ThucHienTinhToanKLGD_DuLieu',
            'iM': edu.system.iM,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strKLGD_DuLieu_Id': strKLGD_DuLieu_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Thành công");
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            type: 'POST',
            contentType: true,
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    save_KhongTKB: function (strKLGD_DuLieu_Id, dHanhDong) {
        var me = this;
        var objLHP = me.dtLopHocPhan.find(e => e.ID === strKLGD_DuLieu_Id);
        var strKLGD_KeHoachChiTiet_Id = objLHP ? objLHP.KLGD_KEHOACHCHITIET_ID : '';
        var obj_save = dHanhDong == "1"
            ? {
                'action': 'NS_KLGD_ThongTin_MH/FSkkLB4KDQYFHgU0DSgkNB4KKS4vJhUKAwPP',
                'func': 'PKG_KLGV_V2_THONGTIN.Them_KLGD_DuLieu_KhongTKB',
                'iM': edu.system.iM,
                'strKLGD_DuLieu_Id': strKLGD_DuLieu_Id,
                'strKLGD_KeHoachChiTiet_Id': strKLGD_KeHoachChiTiet_Id,
                'strNguoiThucHien_Id': edu.system.userId,
            }
            : {
                'action': 'NS_KLGD_ThongTin_MH/GS4gHgoNBgUeBTQNKCQ0HgopLi8mFQoD',
                'func': 'PKG_KLGV_V2_THONGTIN.Xoa_KLGD_DuLieu_KhongTKB',
                'iM': edu.system.iM,
                'strKLGD_DuLieu_Id': strKLGD_DuLieu_Id,
                'strKLGD_KeHoachChiTiet_Id': strKLGD_KeHoachChiTiet_Id,
                'strNguoiThucHien_Id': edu.system.userId,
            };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Thành công");
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_LopHocPhan();
                });
            },
            type: 'POST',
            contentType: true,
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    save_XacNhanTuDong: function (strKLGD_DuLieu_Id) {
        var me = this;
        var obj_save = {
            'action': 'NS_KLGD_TinhToan_MH/FSk0IgkoJC8ZICIPKSAvFTQFLi8m',
            'func': 'PKG_KLGV_V2_TINHTOAN.ThucHienXacNhanTuDong',
            'iM': edu.system.iM,
            'strKLGD_DuLieu_Id': strKLGD_DuLieu_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };

        // [2026-12-01] Không bật "Thành công" từng dòng (đè mất thanh tiến trình -> tiến trình kẹt khi chọn nhiều dòng):
        // gom lỗi, chạy xong báo tổng kết 1 lần rồi nạp lại danh sách
        var kq = me._xacNhanTuDong || (me._xacNhanTuDong = { tong: 1, loi: [] });
        var tenDong = function () {
            var r = (me.dtLopHocPhan || []).find(function (x) { return x.ID == strKLGD_DuLieu_Id; });
            return r ? edu.util.returnEmpty(r.DAOTAO_LOPHOCPHAN_TEN) : strKLGD_DuLieu_Id;
        };
        edu.system.makeRequest({
            success: function (data) {
                if (!data.Success) kq.loi.push(tenDong() + ": " + edu.util.returnEmpty(data.Message));
            },
            error: function (er) {
                kq.loi.push(tenDong() + ": " + (er && er.statusText ? er.statusText : JSON.stringify(er)));
            },
            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    var iOk = kq.tong - kq.loi.length;
                    if (kq.loi.length) edu.system.alert("Xác nhận tự động xong " + iOk + "/" + kq.tong + " lớp học phần. Lỗi:<br/>" + kq.loi.join("<br/>"), "w");
                    else edu.system.alert("Đã xác nhận tự động " + kq.tong + " lớp học phần.", "s");
                    me._xacNhanTuDong = null;
                    me.getList_LopHocPhan();
                });
            },
            type: 'POST',
            contentType: true,
            async: false,
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    /*------------------------------------------
    --Discription: [3] AccessDB HOC
    --ULR:  Modules
    -------------------------------------------*/
    save_ApDat: function () {
        var me = this;
        var obj_notify = {};
        //--Edit
        var obj_save = {
            'action': 'NS_KLGD_KeHoach_MH/EjQgHgoNBgUeBTQNKCQ0HhIuDTQuLyYP',
            'func': 'PKG_KLGV_V2_KEHOACH.Sua_KLGD_DuLieu_SoLuong',
            'iM': edu.system.iM,
            'strId': me.strLopHocPhan_Id,
            'dSoLuongApDat': edu.system.getValById('txtSoLuongApDat'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    edu.system.alert("Cập nhật thành công!");
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(JSON.stringify(er));
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_ApDat: function (strDanhSach_Id) {
        var me = this;
        //--Edit
        var obj_save = {
            'action': 'NS_KLGD_KeHoach_MH/DSA4FRUKDQYFHgU0DSgkNAPP',
            'func': 'PKG_KLGV_V2_KEHOACH.LayTTKLGD_DuLieu',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': edu.system.userId,
            'strId': strDanhSach_Id,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    var data = dtReRult[0];
                    me["strApDat_Id"] = data.ID;
                    edu.util.viewHTMLById("lblMaApDat", data.DULIEUXACNHAN_MA);
                    edu.util.viewHTMLById("lblTenApDat", data.DULIEUXACNHAN_TEN);
                    edu.util.viewHTMLById("lblQuyMoApDat", data.QUYMO);
                    edu.util.viewValById("txtSoLuongApDat", data.SOLUONGAPDAT);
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

    /*------------------------------------------
    --Discription: [2026-12-09] Phan bo chi tiet so luong cho tung giang vien (Dong A)
    --  PKG_KLGV_V2_THONGTIN.LayDS/Them/Sua/XoaDuLieuMoRongXacNhan
    --  KeHoachChiTiet + DuLieuXacNhan lay theo ban ghi lop dang chon; giang vien lay tu GIANGVIEN_ID/GIANGVIEN cua ban ghi
    -------------------------------------------*/
    pbgv_batDau: function (strId) {
        var me = this;
        me.pbgvRow = (me.dtLopHocPhan || []).find(function (e) { return e.ID == strId; }) || {};
        me.dtPBGV = [];
        $("#zonePBGV_Them").hide();
        $("#chkPBGV_All").prop("checked", false);
        me.pbgv_genTable();
        me.pbgv_getList();
    },
    pbgv_dsGiangVien: function () {
        var r = this.pbgvRow || {};
        var ids = String(edu.util.returnEmpty(r.GIANGVIEN_ID)).split(",").map(function (x) { return x.trim(); });
        var ten = String(edu.util.returnEmpty(r.GIANGVIEN)).split(/,\s*/);
        var kq = [];
        ids.forEach(function (id, i) {
            if (!id) return;
            kq.push({ id: id, ten: (ids.length === ten.length && ten[i]) ? ten[i].trim() : id });
        });
        return kq;
    },
    pbgv_getList: function () {
        var me = this;
        var r = me.pbgvRow || {};
        if (!r.KLGD_KEHOACHCHITIET_ID || !r.DULIEUXACNHAN) return;
        var obj_save = {
            'action': 'NS_KLGD_ThongTin_MH/DSA4BRIFNA0oJDQMLhMuLyYZICIPKSAv',
            'func': 'PKG_KLGV_V2_THONGTIN.LayDSDuLieuMoRongXacNhan',
            'iM': edu.system.iM,
            'strTuKhoa': '',
            'strNguoiThucHien_Id': edu.system.userId,
            'strDaoTao_ThoiGianDaoTao_Id': '',
            'strKLGD_KeHoachChiTiet_Id': r.KLGD_KEHOACHCHITIET_ID,
            'strDuLieuXacNhan': r.DULIEUXACNHAN,
            'strNguoiDung_Id': '',
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.dtPBGV = data.Data || [];
                    me.pbgv_genTable();
                }
                else {
                    edu.system.alert("Lấy phân bổ giảng viên: " + data.Message, "w");
                }
            },
            error: function (er) { edu.system.alert(" (er): " + JSON.stringify(er), "w"); },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: []
        }, false, false, false, null);
    },
    pbgv_esc: function (x) {
        return String(edu.util.returnEmpty(x)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    pbgv_genTable: function () {
        var me = this;
        var data = me.dtPBGV || [];
        var html = "";
        if (!data.length) {
            html = '<tr><td colspan="5" class="pbgv-empty">Chưa phân bổ cho giảng viên nào. Bấm <b>Thêm mới</b> để thêm.</td></tr>';
        }
        data.forEach(function (e, i) {
            var ten = edu.util.returnEmpty(e.NGUOIDUNG_HOTEN);
            var ma = edu.util.returnEmpty(e.NGUOIDUNG_MASO);
            if (!ten) {
                var gv = me.pbgv_dsGiangVien().find(function (g) { return g.id == e.NGUOIDUNG_ID; });
                ten = gv ? gv.ten : edu.util.returnEmpty(e.NGUOIDUNG_ID);
            }
            html += '<tr id="' + me.pbgv_esc(e.ID) + '">'
                + '<td class="text-center">' + (i + 1) + '</td>'
                + '<td>' + me.pbgv_esc(ten) + (ma ? ' - <span class="pbgv-sub">' + me.pbgv_esc(ma) + '</span>' : '') + '</td>'
                + '<td><input type="number" step="any" min="0" class="form-control text-center txtPBGV_SL" value="' + me.pbgv_esc(e.SOLUONG) + '" /></td>'
                + '<td><input type="text" class="form-control txtPBGV_MT" value="' + me.pbgv_esc(e.MOTA) + '" /></td>'
                + '<td class="text-center"><input type="checkbox" class="chkPBGV" /></td>'
                + '</tr>';
        });
        $("#tblPBGV tbody").html(html);
        $("#chkPBGV_All").prop("checked", false);
        me.pbgv_tinhTong();
    },
    pbgv_tinhTong: function () {
        var t = 0;
        $("#tblPBGV tbody .txtPBGV_SL").each(function () { var v = parseFloat($(this).val()); if (!isNaN(v)) t += v; });
        $("#lblPBGV_Tong").html(Math.round(t * 100) / 100);
    },
    pbgv_moFormThem: function () {
        var me = this;
        var r = me.pbgvRow || {};
        if (!r.KLGD_KEHOACHCHITIET_ID || !r.DULIEUXACNHAN) {
            edu.system.alert("Bản ghi chưa có kế hoạch chi tiết / dữ liệu xác nhận nên chưa phân bổ được.");
            return;
        }
        var ds = me.pbgv_dsGiangVien();
        if (!ds.length) {
            edu.system.alert("Lớp này chưa có giảng viên.");
            return;
        }
        var daCo = {};
        (me.dtPBGV || []).forEach(function (e) { daCo[e.NGUOIDUNG_ID] = 1; });
        var opt = "";
        ds.forEach(function (g) {
            opt += '<option value="' + me.pbgv_esc(g.id) + '"' + (daCo[g.id] ? ' disabled' : '') + '>' + me.pbgv_esc(g.ten) + (daCo[g.id] ? ' (đã phân bổ)' : '') + '</option>';
        });
        $("#dropPBGV_GiangVien").html(opt);
        var conLai = ds.find(function (g) { return !daCo[g.id]; });
        if (conLai) $("#dropPBGV_GiangVien").val(conLai.id);
        $("#txtPBGV_SoLuong").val("");
        $("#txtPBGV_MoTa").val("");
        $("#zonePBGV_Them").slideDown(150);
        $("#txtPBGV_SoLuong").focus();
    },
    pbgv_them: function () {
        var me = this;
        var r = me.pbgvRow || {};
        var strGV = $("#dropPBGV_GiangVien").val();
        var sl = $("#txtPBGV_SoLuong").val();
        if (!strGV) { edu.system.alert("Vui lòng chọn giảng viên."); return; }
        if ($("#dropPBGV_GiangVien option:selected").prop("disabled")) { edu.system.alert("Giảng viên này đã được phân bổ, sửa số lượng ở bảng bên dưới."); return; }
        if (sl === "" || isNaN(parseFloat(sl))) { edu.system.alert("Vui lòng nhập số lượng."); return; }
        var obj_save = {
            'action': 'NS_KLGD_ThongTin_MH/FSkkLAU0DSgkNAwuEy4vJhkgIg8pIC8P',
            'func': 'PKG_KLGV_V2_THONGTIN.ThemDuLieuMoRongXacNhan',
            'iM': edu.system.iM,
            'strKLGD_KeHoachChiTiet_Id': r.KLGD_KEHOACHCHITIET_ID,
            'strDuLieuXacNhan': r.DULIEUXACNHAN,
            'strNguoiDung_Id': strGV,
            'dSoLuong': parseFloat(sl),
            'strMoTa': $("#txtPBGV_MoTa").val(),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    $("#zonePBGV_Them").slideUp(150);
                    me.pbgv_getList();
                }
                else {
                    edu.system.alert("Thêm phân bổ: " + data.Message);
                }
            },
            error: function (er) { edu.system.alert(JSON.stringify(er)); },
            type: "POST",
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: []
        }, false, false, false, null);
    },
    pbgv_luu: function () {
        var me = this;
        var rows = $("#tblPBGV tbody tr.pbgv-doi");
        if (!rows.length) rows = $("#tblPBGV tbody .chkPBGV:checked").closest("tr");
        if (!rows.length) { edu.system.alert("Chưa có dòng nào thay đổi."); return; }
        var loi = [], ok = 0, viec = [];
        rows.each(function () {
            var sl = $(this).find(".txtPBGV_SL").val();
            if (sl === "" || isNaN(parseFloat(sl))) { loi.push("Dòng " + ($(this).index() + 1) + ": chưa nhập số lượng"); return; }
            viec.push({ id: this.id, sl: parseFloat(sl), mt: $(this).find(".txtPBGV_MT").val() });
        });
        viec.forEach(function (v) {
            var obj_save = {
                'action': 'NS_KLGD_ThongTin_MH/EjQgBTQNKCQ0DC4TLi8mGSAiDykgLwPP',
                'func': 'PKG_KLGV_V2_THONGTIN.SuaDuLieuMoRongXacNhan',
                'iM': edu.system.iM,
                'strId': v.id,
                'dSoLuong': v.sl,
                'strMoTa': v.mt,
                'strNguoiThucHien_Id': edu.system.userId,
            };
            edu.system.makeRequest({
                success: function (data) { if (data.Success) ok++; else loi.push(data.Message); },
                error: function (er) { loi.push(JSON.stringify(er)); },
                type: "POST",
                action: obj_save.action,
                contentType: true,
                async: false,
                data: obj_save,
                fakedb: []
            }, false, false, false, null);
        });
        edu.system.alert(loi.length ? ("Đã lưu " + ok + " dòng. Lỗi:<br/>" + loi.join("<br/>")) : ("Lưu phân bổ thành công (" + ok + " dòng)."));
        me.pbgv_getList();
    },
    pbgv_xoa: function () {
        var me = this;
        var ids = $("#tblPBGV tbody .chkPBGV:checked").map(function () { return $(this).closest("tr").attr("id"); }).get();
        if (!ids.length) { edu.system.alert("Vui lòng chọn dòng cần xóa."); return; }
        if (!window.confirm("Xóa " + ids.length + " dòng phân bổ giảng viên đã chọn?")) return;
        var loi = [];
        ids.forEach(function (id) {
            var obj_save = {
                'action': 'NS_KLGD_ThongTin_MH/GS4gBTQNKCQ0DC4TLi8mGSAiDykgLwPP',
                'func': 'PKG_KLGV_V2_THONGTIN.XoaDuLieuMoRongXacNhan',
                'iM': edu.system.iM,
                'strId': id,
                'strNguoiThucHien_Id': edu.system.userId,
            };
            edu.system.makeRequest({
                success: function (data) { if (!data.Success) loi.push(data.Message); },
                error: function (er) { loi.push(JSON.stringify(er)); },
                type: "POST",
                action: obj_save.action,
                contentType: true,
                async: false,
                data: obj_save,
                fakedb: []
            }, false, false, false, null);
        });
        if (loi.length) edu.system.alert("Lỗi khi xóa:<br/>" + loi.join("<br/>"));
        me.pbgv_getList();
    },
}
