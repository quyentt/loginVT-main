/*----------------------------------------------
--Author: Văn Hiệp
--Phone: 
--Date of created: 
--Input: 
--Output:
--Note:
----------------------------------------------*/
function ThucHienIn() { };
ThucHienIn.prototype = {
    dtThucHienIn: [],
    strThucHienIn_Id: '',
    arrNhanSu_Id: [],
    arrSinhVien_Id: [],
    arrSinhVien: [],
    dtSinhVien: [],
    arrLop: [],
    arrKhoa: [],
    arrChuongTrinh: [],
    arrPrint: [],
    strFont: '',
    dtPhoi_current: [],
    dtLastData: [],
    strLastZone: '',
    _iLanTim: 0, // tăng mỗi lần Tìm kiếm — chặn kết quả kiểm tra "chưa gán mẫu" của lần tìm cũ ghi đè thông báo

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/

        //edu.system.loadToCombo_DanhMucDuLieu("TN.XACNHANVANBANG", "", "", me.loadBtnThucHienIn, "Tất cả tình trạng duyệt", "HESO1");
        //me.getList_ThoiGianDaoTao();
        //me.getList_ThucHienIn();
        me.getList_MauPhoiIn();
        me.getList_MauPhoiInBanSao();
        //me.getList_BtnThucHienIn();

        me.getList_HeDaoTao();
        me.getList_KhoaDaoTao();
        //me.getList_LopQuanLy();
        //me.getList_NamNhapHoc();
        //me.getList_KhoaQuanLy();
        //me.getList_PhanLoai();
        edu.system.loadToCombo_DanhMucDuLieu("TN.PHANLOAI", "dropSearch_PhanLoai,dropPhanLoai");
        // Sắp xếp thứ tự in (VD theo lớp quản lý) — cùng danh mục với trang Thông tin văn bằng (quanlythongtin.js)
        edu.system.loadToCombo_DanhMucDuLieu("TN.THONGTINVANBANG.SAPXEP", "dropSearch_TieuChiSapXep", "", "", "Chọn tiêu chí sắp xếp");

        $("#btnSearch").click(function (e) {
            me.getList_ThucHienIn();
        });
        $("#txtSearch").keypress(function (e) {
            if (e.which === 13) {
                me.getList_ThucHienIn();
            }
        });
        $("#btnSave_ThucHienIn").click(function (e) {
            var valid = edu.util.validInputForm(me.arrValid);

            if (valid) {
                me.save_ThucHienIn();
            }
        });
        $("[id$=chkSelectAll_ThucHienIn]").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblThucHienIn" });
        });

        $('#dropSearch_HeDaoTao').on('select2:select', function (e) {
            me.getList_KhoaDaoTao();
            me.getList_LopQuanLy();
        });
        $('#dropSearch_KhoaDaoTao').on('select2:select', function (e) {
            me.getList_ChuongTrinhDaoTao();
            me.getList_LopQuanLy();
        });
        $('#dropSearch_ChuongTrinh').on('select2:select', function (e) {
            me.getList_LopQuanLy();
        });
        $('#dropSearch_PhanLoai').on('select2:select', function (e) {
            me.getList_KeHoachXuLy();
        });

        $("#btnThucHienIn").click(function () {
            //var arrChecked_Id = edu.util.getArrCheckedIds("tblThucHienIn", "checkX");
            //if (arrChecked_Id.length == 0) {
            //    edu.system.alert("Vui lòng chọn đối tượng!");
            //    return;
            //}
            var x = $("#zoneMotherPhoi .zoneCon");
            //me.arrPrint = [];
            //for (var i = 0; i < x.length; i++) {
            //    me.arrPrint.push(x[i].id);
            //}
            //me.checkPrint();
            if (x.length > 0) {
                me.printHTML(x[0].id);
                me.save_InBang(x[0].id.substring(6));
            } else {
                me._baoChuaCoPhoi();
            }
        });
        async function saveAsImage() {
            const element = document.querySelector("#zoneMotherPhoi .zoneCon");

            const canvas = await html2canvas(element, {
                scale: window.devicePixelRatio * 3,
                backgroundColor: "#ffffff",
                useCORS: true,
                allowTaint: false,
                logging: false
            });

            const link = document.createElement("a");
            link.download = "bang-in.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
        }
        $("#btnLuuAnh").click(function () {
            var x = $("#zoneMotherPhoi .zoneCon");
            //me.arrPrint = [];
            //for (var i = 0; i < x.length; i++) {
            //    me.arrPrint.push(x[i].id);
            //}
            //me.checkPrint();
            if (x.length > 0) {
                me.printHTML("zoneMotherPhoi");
                // me.save_InBang(x[0].id.substring(6));
            } else {
                me._baoChuaCoPhoi();
            }
        });

        $("#btnCheDoTest").off('click').on('click', function () {
            me.toggleCheDoTest();
        });
        $("#btnResetTestPhoi").off('click').on('click', function () {
            me.resetTestValues();
        });
        $("#btnResetToaDo").off('click').on('click', function () {
            me.resetAllPos();
        });
        $("#chkChiHienKyHieu").off('change').on('change', function () {
            me._reRenderPhoi();
        });
        $("#tblTestPhoi tbody").off('blur change', '.inputTestPhoi').on('blur change', '.inputTestPhoi', function () {
            me.setTestValue($(this).data('field-id'), this.value);
            me._reRenderPhoi();
        });
        $("#tblTestPhoi tbody").off('click', '.btnClearOne').on('click', '.btnClearOne', function () {
            var strId = $(this).data('field-id');
            me.setTestValue(strId, "");
            me.setTestPos(strId, null);
            $('.inputTestPhoi[data-field-id="' + strId + '"]').val("");
            $('.tdPos[data-field-id="' + strId + '"]').text("(mặc định)");
            me.renderPanelTest(me.dtPhoi_current, (me.dtLastData && me.dtLastData.length > 0) ? me.dtLastData[0] : null);
            me._reBuildPhoi();
        });

        me._bindDragPhoi();
        me._veBannerQuyTrinh();
        $("#zoneCanhBaoToaDoTest").off('click').on('click', '.btnResetToaDoNhanh', function (e) {
            e.preventDefault();
            me.resetAllPos();
        });

        // Khôi phục trạng thái toggle từ lần trước
        if (me.isCheDoTestOn()) {
            $("body").addClass("che-do-test");
            $("#zoneTestPhoi").show();
            $("#btnCheDoTest").addClass("btn-success").removeClass("btn-warning");
        }
    },
    /*------------------------------------------
    --Discription: [1] ACCESS DB ==> KhoanThu
    --ULR: Modules
    -------------------------------------------*/
    getList_ThucHienIn: function () {
        var me = this;
        me._iLanTim++;
        var obj_list = me._thamSoDanhSach();
        //
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.dtThucHienIn = dtReRult;
                    me.genTable_ThucHienIn(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert((obj_list.func || obj_list.action) + " : " + data.Message, "s");
                }
            },
            error: function (er) {

                edu.system.alert((obj_list.func || obj_list.action) + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    // Tham số danh sách người học — dùng chung cho Tìm kiếm và lần gọi kiểm tra "chưa gán mẫu" (_thongBaoKhongCoNguoiHoc)
    _thamSoDanhSach: function () {
        //--Edit
        return {
            'action': 'TN_VanBang_ChungChi_MH/DSA4BRIVDx4KJDUQNCAeAi4vJg8pIC8eFwMP',
            'func': 'PKG_VANBANG_CHUNGCHI.LayDSTN_KetQua_CongNhan_VB',
            'iM': edu.system.iM,
            'strTuKhoa': edu.util.getValById('txtSearch'),
            'strPhanLoai_Id': edu.util.getValCombo('dropSearch_PhanLoai'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValCombo('dropSearch_HeDaoTao'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValCombo('dropSearch_KhoaDaoTao'),
            'strDaoTao_ChuongTrinh_Id': edu.util.getValCombo('dropSearch_ChuongTrinh'),
            'strDaoTao_KhoaQuanLy_Id': edu.util.getValCombo('dropSearch_KhoaQuanLy'),
            'strDaoTao_LopQuanLy_Id': edu.util.getValCombo('dropSearch_Lop'),
            'strNguoiDung_Id': edu.util.getValById('dropAAAA'),
            'strNguoiTao_Id': edu.util.getValById('dropAAAA'),
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strPhoi_MauPhoiIn_Id': edu.util.getValById('dropSearch_Phoi'),
            'strPhoi_MauPhoiIn_BanSao_Id': edu.util.getValById('dropMauPhoi_BanSao'),
            'dDoiTuongBenNgoai': edu.util.getValById('dropSearch_DoiTuong'),
            'strTinhTrangXacNhan_Id': edu.util.getValById('dropAAAA'),
            'strTN_KeHoach_Id': edu.util.getValById('dropSearch_KeHoach'),
            'strTieuChiSapXep': edu.util.getValById('dropSearch_TieuChiSapXep'),
			'strSoHieuBatDau' : edu.system.getValById('txtSoHieuBatDau'),
			'strSoHieuKetThuc' : edu.system.getValById('txtSoHieuKetThuc'),
        };
    },
    genTable_ThucHienIn: function (data, iPager) {
        var me = this;
        var strzoneId = "zoneMotherPhoi";
        var strFuntionName = "main_doc.ThucHienIn.getList_ThucHienIn()";
        var iDataRow = iPager;
        $("#lblThucHienIn_Tong").html(iPager);
        if (edu.util.checkValue(iDataRow) && iDataRow > 0) {
            //Trước đó chưa hiển thị phân trang thì sẽ hiển thị phân trang
            if (document.getElementsByClassName("zone-pag-footer" + strzoneId).length === 0) {
                edu.system.pagInfoRender(strzoneId);
                //Thay đổi sang ô tìm kiếm
                //edu.system.insertFilterToTable(strzoneId, strFuntionName);
                //Tùy chọn thay đổi change
                //edu.system.insertChangLenghtToTable([[24, 30, 50, 100, 200, -1], [24, 30, 50, 100, 200, 'Tất cả']], strzoneId);
                //Tùy chọn Cập nhật lại PageSizechange
                $("#dropPageSizechange" + strzoneId).val(edu.system.pageSize_default).trigger('change');
                //Tạo dải phân cách giữa 2 thằng sau sẽ xóa
                $(".zone-pag-clear" + strzoneId).replaceWith('');
                $("#" + strzoneId).before('<div class="zone-pag-clear' + strzoneId + '" style="clear: both;"></div>');
            }
            edu.system.pagButtonRender(strFuntionName, strzoneId, iDataRow);
        } else {
            $(".zone-pag-footer" + strzoneId).replaceWith('');
            $(".change-" + strzoneId).html('');
            $(".light-pagination" + strzoneId).remove();
            // Không ghi "Không tìm thấy dữ liệu" vào vùng phôi nữa: getList_NoiDungTheoMa xóa ngay -> màn hình trắng.
            // Lý do 0 người học được báo ở #zoneThongBaoIn (_thongBaoKhongCoNguoiHoc).
            $("#" + strzoneId).html("");
        }
        //edu.system.pagButtonRender("main_doc.ThucHienIn.getList_ThucHienIn()", "zoneMotherPhoi", iPager);
        var strPhoi = me._maMauDangChon();
        var iTong = parseInt(iPager, 10) || 0;
        if (iTong > 0) me._veThongBao("zoneThongBaoIn", null);
        else me._thongBaoKhongCoNguoiHoc(strPhoi);
        if (!strPhoi) {
            // Chưa chọn mẫu: không gọi CMS_MauPhoiIn_ChiTiet với strId rỗng; dọn phôi + panel test của lần trước
            $("#" + strzoneId).html("");
            me.dtLastData = [];
            me.dtPhoi_current = [];
            me.renderPanelTest([], null);
            if (iTong > 0) {
                me._veThongBao("zoneThongBaoIn", "info", '<b>Tìm thấy ' + iTong + ' người học nhưng chưa chọn mẫu phôi.</b> '
                    + 'Chọn <b>Mẫu phôi</b> (bản chính) hoặc <b>Mẫu bản sao</b> rồi bấm <b>Tìm kiếm</b> để hiện phôi và in.');
            }
            return;
        }
        me.getList_NoiDungTheoMa(strPhoi, strzoneId, data);
        return;
        var jsonForm = {
            strTable_Id: "tblThucHienIn",

            bPaginate: {
                strFuntionName: "main_doc.ThucHienIn.getList_ThucHienIn()",
                iDataRow: iPager,
            },
            aaData: data,
            colPos: {
                center: [0, 4, 5, 6, 7, 8, 9, 14, 15, 16],
            },
            aoColumns: [
                {
                    "mRender": function (nRow, aData) {
                        strAnh = edu.system.getRootPathImg(aData.ANH);
                        html = '<img src="' + strAnh + '" class= "table-img" />';
                        return html;
                    }
                },
                {
                    "mDataProp": "MASO"
                },
                {
                    //"mDataProp": "QLSV_NGUOIHOC_HOVATEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.returnEmpty(aData.HODEM) + " " + edu.util.returnEmpty(aData.TEN);
                    }
                },
                {
                    "mRender": function (nRow, aData) {

                        return edu.util.returnEmpty(aData.NGAYSINH) + "/" + edu.util.returnEmpty(aData.THANGSINH) + "/" + edu.util.returnEmpty(aData.NAMSINH);
                    }
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_GIOITINH"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_DANTOC"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_NOISINH"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_NGANHNGHE"
                },
                {
                    "mDataProp": "SOHIEUBANG"
                },
                {
                    "mDataProp": "SOVAOSOCAPBANG"
                },
                {
                    "mDataProp": "SOQUYETDINH"
                },
                {
                    "mDataProp": "NGAYQUYETDINH"
                },
                {
                    "mDataProp": "NGAYKYBANG"
                },
                {
                    "mDataProp": "NGAYVAOSOCAPBANG"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnEdit" id="' + aData.ID + '" title="Sửa"><i class="fa fa-edit color-active"></i></a></span>';
                    }
                }
                , {
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkX' + aData.ID + '"/>';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
    },
    /*------------------------------------------
    --Discription: [1] ACCESS DB ==>Systemroot
    --ULR: Modules
    -------------------------------------------*/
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
        var objList = {
            strHeDaoTao_Id: edu.util.getValCombo("dropSearch_HeDaoTao"),
            strCoSoDaoTao_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_KhoaDaoTao(objList, "", "", me.cbGenCombo_KhoaDaoTao);
    },
    getList_ChuongTrinhDaoTao: function () {
        var me = this;
        var objList = {
            strKhoaDaoTao_Id: edu.util.getValCombo("dropSearch_KhoaDaoTao"),
            strN_CN_LOP_Id: "",
            strKhoaQuanLy_Id: "",
            strToChucCT_Cha_Id: "",
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_ChuongTrinhDaoTao(objList, "", "", me.cbGenCombo_ChuongTrinhDaoTao);
    },
    getList_LopQuanLy: function () {
        var me = this;
        var objList = {
            strCoSoDaoTao_Id: "",
            strDaoTao_HeDaoTao_Id: edu.util.getValCombo("dropSearch_HeDaoTao"),
            strKhoaDaoTao_Id: edu.util.getValCombo("dropSearch_KhoaDaoTao"),
            strNganh_Id: "",
            strLoaiLop_Id: "",
            strToChucCT_Id: edu.util.getValCombo("dropSearch_ChuongTrinh"),
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000000
        }
        edu.system.getList_LopQuanLy(objList, "", "", me.cbGenCombo_LopQuanLy);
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
        //--Edit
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
    getList_PhanLoai: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TN_KeHoach/LayDSPhanLoaiXetTheoND2',
            'strNguoiDung_Id': edu.system.userId,
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var json = data.Data;
                    me.cbGenCombo_PhanLoai(json);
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
    },
    cbGenCombo_ThoiGianDaoTao: function (data) {
        var me = main_doc.ThucHienIn;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "DAOTAO_THOIGIANDAOTAO",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_ThoiGianDaoTao", "dropThucHienIn_ThoiGianDaoTao"],
            type: "",
            title: "Tất cả học kỳ",
        }
        edu.system.loadToCombo_data(obj);
    },
    genList_TrangThaiSV: function (data) {
        var me = this;
        main_doc.ThucHienIn.dtTrangThai = data;
        var row = '';
        row += '<div class="col-lg-3 checkbox-inline user-check-print">';
        row += '<input type="checkbox" class="ckbDSTrangThaiSV_ALL" style="float: left;"  checked="checked"/>';
        row += '<span><b>Tất cả</b></p></span>';
        row += '</div>';
        for (var i = 0; i < data.length; i++) {
            var strcheck = "";
            //if (dataKhoanThu[i].TEN.includes('ọc phí') || dataKhoanThu[i].TEN.includes('inh phí')) strcheck = 'checked="checked"'
            row += '<div class="col-lg-3 checkbox-inline user-check-print">';
            row += '<input checked="checked" type="checkbox" style="float: left;"  id="' + data[i].ID + '" class="ckbDSTrangThaiSV" title="' + data[i].TEN + '"' + strcheck + '/>';
            row += '<span><p>' + data[i].TEN + '</p></span>';
            row += '</div>';
        }
        $("#DSTrangThaiSV").html(row);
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
    },
    cbGenCombo_PhanLoai: function (data) {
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
            renderPlace: ["dropSearch_PhanLoai"],
            type: "",
            title: "Chọn phân loại",
        };
        edu.system.loadToCombo_data(obj);
    },


    getList_NoiDungTheoMa: function (strMa, zoneMauIn, dataIn, callback) {
        var me = this;
        var obj_list = {
            'action': 'CMS_MauPhoiIn_ChiTiet/LayDanhSach',
            'strId': strMa,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    if (dtReRult.length > 0) {
                        var iMaxTrang = 0;
                        me.strFont = dtReRult[0].FONT;
                        for (var i = 0; i < dtReRult.length; i++) {
                            if (dtReRult[i].TRANG > iMaxTrang) iMaxTrang = dtReRult[i].TRANG;
                        }
                        var strhead = '<style>.phoi{font-family:"' + dtReRult[0].FONT + '";position:absolute;cursor: pointer; font-size: ' + dtReRult[0].COCHU + 'px}</style>';
                        $("#" + zoneMauIn).html(strhead);
                        var strAnhNen = dtReRult[0].DUONGDANFILE;
                        if(dataIn && dataIn.length > 0 && dataIn[0].DUONGDANPHOIIN){
                            strAnhNen = dataIn[0].DUONGDANPHOIIN;
                        }
                        var strMagin = dtReRult[0].MARGIN_TOP ? 'margin-top: ' + dtReRult[0].MARGIN_TOP + 'px; margin-left: ' + dtReRult[0].MARGIN_LEFT + 'px;' : '';
                        if (strAnhNen != null && strAnhNen.indexOf("_") != -1) {
                            arrTemp = strAnhNen.split("_");
                            $("#" + zoneMauIn).css({ width: (parseInt(arrTemp[1]) + 40) })
                            for (var i = 0; i < iMaxTrang + 1; i++) {
                                $("#" + zoneMauIn).append('<div class="pr-containt" style="background: url(' + edu.system.getRootPathImg(strAnhNen) + ');background-repeat: no-repeat; background-size: ' + arrTemp[1] + 'px;height: ' + arrTemp[2] + 'px; ' + strMagin + '" ></div>');
                                // if (i < iMaxTrang) $("#" + zoneMauIn).append('<p style="page-break-before: always;">&nbsp;</p>');
                            }
                        } else {

                            for (var i = 0; i < iMaxTrang + 1; i++) {
                                $("#" + zoneMauIn).append('<div class="pr-containt" style="' + strMagin + '"></div>');
                                // if (i < iMaxTrang) $("#" + zoneMauIn).append('<p style="page-break-before: always;">&nbsp;</p>');
                            }
                        }

                        for (var i = 0; i < dtReRult.length; i++) {
                            var strFontSize = "";
                            if (dtReRult[i].FONTSIZE) strFontSize = ' font-size: ' + dtReRult[i].FONTSIZE + 'px;'

                            if (dtReRult[i].DORONGPHANTUCANLE) strFontSize += 'width: ' + dtReRult[i].DORONGPHANTUCANLE + 'px;';
                            // Áp dụng override tọa độ từ localStorage nếu có
                            var iTop = dtReRult[i].LETREN;
                            var iLeft = dtReRult[i].LETRAI;
                            var posOverride = me.getTestPos(dtReRult[i].ID);
                            if (posOverride) {
                                iTop = posOverride.top;
                                iLeft = posOverride.left;
                            }
                            var html = '<span id="' + dtReRult[i].ID + '" data-stt="' + (i + 1) + '" class="phoi" style="margin-top: ' + iTop + 'px; ' + strFontSize + ' margin-left: ' + iLeft + 'px; ' + edu.util.returnEmpty(dtReRult[i].DINHDANG) + '; ' + edu.util.returnEmpty(dtReRult[i].LEPHAI) + edu.util.returnEmpty(dtReRult[i].CANLE_TRAI_PHAI_GIUA) + '"></span>';
                            $("#" + zoneMauIn + " .pr-containt:eq(" + edu.util.returnZero(dtReRult[i].TRANG) + ")").append(html);

                        }
                        me.dtPhoi_current = dtReRult;
                        me.renderPanelTest(dtReRult, (dataIn && dataIn.length > 0) ? dataIn[0] : null);
                        if (typeof callback === "function") {
                            callback(dtReRult);
                        } else {
                            me.genData_Phoi(zoneMauIn, dataIn, dtReRult);
                        }
                    } else {
                        // Mẫu chưa khai báo ô nào -> trước đây im lặng giữ phôi cũ; giờ dọn và báo
                        $("#" + zoneMauIn).html("");
                        me.dtLastData = [];
                        me.dtPhoi_current = [];
                        me.renderPanelTest([], null);
                        me._veThongBao("zoneThongBaoIn", "warn", '<b>Mẫu phôi «' + me._esc(me._tenMauDangChon()) + '» chưa có ô nội dung nào.</b> '
                            + 'Khai báo các ô (biểu thức, tọa độ) ở màn <b>Mẫu phôi in</b> rồi bấm Tìm kiếm lại.');
                    }
                }
                else {
                    edu.system.alert((obj_list.func || obj_list.action) + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert((obj_list.func || obj_list.action) + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genData_Phoi: function (zoneMauIn, dataIn, dataPhoi) {
        var me = this;
        me.dtLastData = dataIn;
        me.strLastZone = zoneMauIn;
        var pointMauIn = $("#" + zoneMauIn);
        var htmlPhoi = pointMauIn.html();
        pointMauIn.html("");
        for (var i = 0; i < dataIn.length; i++) {
            pointMauIn.append('<div id="zoneIn' + dataIn[i].ID + '" class="zoneCon">' + htmlPhoi + '</div>');
            // if (i < dataIn.length - 1) $("#" + zoneMauIn).append('<p style="page-break-before: always;">&nbsp;</p>');
        }
        setTimeout(function () {
            for (var i = 0; i < dataIn.length; i++) {
                me.genData_ChiTiet("zoneIn" + dataIn[i].ID, dataIn[i], dataPhoi);
            }
        }, 1000);

    },
    genData_ChiTiet: function (zoneMauIn, aData, dataPhoi) {
        var me = this;
        try{
            if(aData.DUONGDANPHOIIN){
                var strAnhNen = aData.DUONGDANFILE;
                if (strAnhNen != null && strAnhNen.indexOf("_") != -1) {
                    arrTemp = strAnhNen.split("_");
                }
                $("#" + zoneMauIn + " .pr-containt").css({
                    background: 'url(' + edu.system.getRootPathImg(aData.DUONGDANPHOIIN) + ')',
                    'background-repeat': 'no-repeat',
                    'background-size': arrTemp[1] + 'px'
                })
            }
        }catch(ex){}
        var khoangcach = 30;
        if (dataPhoi.length > 0 && dataPhoi[0].KHOGIAY != null) khoangcach = dataPhoi[0].KHOGIAY;
        var bTest = me.isCheDoTestOn();
        var bOnlyKyHieu = bTest && $("#chkChiHienKyHieu").is(":checked");
        var arrCotBang = [];
        for (var i = 0; i < dataPhoi.length; i++) {
            var aPhoi_ChiTiet = dataPhoi[i];
            if (aPhoi_ChiTiet.NOIDUNG.includes("[x].")) {
                arrCotBang.push(aPhoi_ChiTiet);
                continue;
            }
            var strData = "";
            if (bOnlyKyHieu) {
                strData = "(" + (i + 1) + ")";
            } else {
                var strOverride = bTest ? me.getTestValue(aPhoi_ChiTiet.ID) : null;
                if (strOverride !== null && strOverride !== "") {
                    strData = strOverride;
                } else {
                    try {
                        if (aPhoi_ChiTiet.NOIDUNG.indexOf("me") != -1) console.log(aPhoi_ChiTiet.NOIDUNG)
                        strData = eval(aPhoi_ChiTiet.NOIDUNG);
                    } catch (ex) {
                        console.log(ex);
                        strData = undefined;
                    }
                }
            }
            if (strData !== null && strData !== undefined && strData !== "") {
                $("#" + zoneMauIn + " [id='" + aPhoi_ChiTiet.ID + "']").html(strData);
            }
        }
        for (var i = 0; i < arrCotBang.length; i++) {
            var strNoiDung = arrCotBang[i].NOIDUNG;
            var tenCotBang = strNoiDung.substring(0, strNoiDung.indexOf("[x]."));
            if (tenCotBang.includes(" ") != -1) tenCotBang = tenCotBang.substring(strNoiDung.indexOf("[x].") + 1);
            var pointClone = $("#" + zoneMauIn + " #" + arrCotBang[j].ID).clone();
            var dosau = point.style.marginTop.replace("px", "");
            for (var j = 0; j < aData[tenCotBang].length; j++) {
                pointClone.css({
                    marginTop: dosau + (i * khoangcach) + "px"
                });
                try {
                    pointClone.html(eval(arrCotBang[j].NOIDUNG.replace(/[x]./g, '[' + j + '].')));
                    $("#" + zoneMauIn).append(pointClone);
                } catch (ex) {
                    console.log(ex);
                }

            }
        }
        //if (arrCotBang.length > 0) {
        //    for (var i = 0; i < aData[dulieu].length; i++) {
        //        for (var j = 0; j < arrCotBang.length; j++) {
        //            try {
        //                strData = eval(arrCotBang[j].NOIDUNG.replace(/[x]./g, '[' + i + '].'));
        //            } catch (ex) {
        //                strData = undefined;
        //            }
        //            if (strData !== null && strData !== undefined && strData !== "") {
        //                $("#" + zoneMauIn + " #" + arrCotBang[j].ID).html(strData);
        //            }
        //        }
        //    }
        //}
    },
    makeQRCode: function (zone, qrcode, width, height) {
        try {
            var point = $(zone);
            if (point.length > 0) {
                for (var i = 0; i < point.length; i++) {
                    var qrcodeA = new QRCode(point[i], {
                        width: width,
                        height: height
                    });
                    qrcodeA.makeCode(qrcode);
                }
            }
        } catch (ex) {
            console.log(ex);
            console.log("ERR QR:" + zone);
        }

    },
    makePicture: function (zone, strAnh, width, height) {
        $(zone).html('<img src="' + edu.system.getRootPathImg(strAnh) + '" style="width: ' + (width / 2.54 * 96) + 'px; height: ' + (height / 2.54 * 96) + 'px">');
    },
    printHTML: function (divId) {
        var me = this;
        ////Get the HTML of div
        //var divElements = document.getElementById(divId).innerHTML;
        ////Get the HTML of whole page
        //var oldPage = document.body.innerHTML;

        ////Reset the page's HTML with div's HTML only
        //document.body.innerHTML = "<html><head><title></title></head><body>" + divElements + "</body>";
        ////Print Page
        //window.print();

        ////Restore orignal HTML
        //document.body.innerHTML = oldPage;

        //the second print
        var content = document.getElementById(divId).innerHTML;
        var mywindow = window.open('', '', 'height=600,width=800,status=0');
        var htmlFont = "";
        if (me.strFont == "Bitter-VariableFont_wght") {
            htmlFont = '@font-face {font-family: "Bitter-VariableFont_wght";src: url("App_Themes/Cms/fonts/Bitter-VariableFont_wght.ttf") format("truetype");}';
        } else {
            htmlFont = '@font-face {font-family: "UTM HelvetIns";src: url("App_Themes/Cms/fonts/HelvetIns.ttf") format("truetype");}';
        }

        mywindow.document.write('<html><head><title>Print</title><style>' + htmlFont + ' @media print{@page{margin:0}body{margin:0.0cm}}</style></head><body>' + content + '</body></html>');

        mywindow.document.close();
        mywindow.focus();
        mywindow.print();
        //mywindow.close();//chrome bị lỗi phải comment lại
        setTimeout(function () {
            mywindow.close();//chrome bị lỗi phải comment lại

            if(divId != "zoneMotherPhoi")$("#" + divId).remove();
            //me.arrPrint.shift();
            //me.checkPrint();
        }, 2000);
        return true;
    },
    //checkPrint: function () {
    //    var me = this;
    //    console.log(1111111);
    //    console.log(me.arrPrint[0]);
    //    if (me.arrPrint.length > 0) {
    //        me.printHTML(me.arrPrint[0]);
    //    }
    //}

    getList_MauPhoiIn: function () {
        var me = this;
        //--Edit
        me.strMauPhoiIn_Id = "";
        var obj_list = {
            'action': 'TN_PhoiIn/LayDS_MauPhoiIn_BanChinh',
            'strId': edu.util.getValById('txtAAAA')
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me["dtMauPhoiIn"] = data.Data;
                    me.genCombo_MauPhoiIn(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert((obj_list.func || obj_list.action) + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert((obj_list.func || obj_list.action) + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    genCombo_MauPhoiIn: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "MAPHOI",
                //selectOne: true
            },
            renderPlace: ["dropSearch_Phoi"],
            title: "Chọn mẫu phôi"
        };
        edu.system.loadToCombo_data(obj);
        // Mở từ Quy trình phôi in (ApisCMS): chọn sẵn mẫu đang làm
        var c = me._ctxQuyTrinh();
        if (c && c.mauId && (data || []).some(function (e) { return e.ID === c.mauId; })) {
            $("#dropSearch_Phoi").val(c.mauId).trigger("change");
        }
        me.getList_ThucHienIn();
    },

    getList_MauPhoiInBanSao: function () {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TN_PhoiIn/LayDS_MauPhoiIn_BanSao',
            'strId': edu.util.getValById('txtAAAA')
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.genCombo_MauPhoiInBanSao(dtReRult, data.Pager);
                }
                else {
                    edu.system.alert((obj_list.func || obj_list.action) + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert((obj_list.func || obj_list.action) + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_MauPhoiInBanSao: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "MAPHOI",
                //selectOne: true
            },
            renderPlace: ["dropMauPhoi_BanSao"],
            title: "Chọn mẫu bản sao"
        };
        edu.system.loadToCombo_data(obj);
        // Mở từ Quy trình phôi in với mẫu bản sao: chọn sẵn (khi mẫu không nằm ở danh sách bản chính)
        var c = me._ctxQuyTrinh();
        if (c && c.mauId && !$("#dropSearch_Phoi").val() && (data || []).some(function (e) { return e.ID === c.mauId; })) {
            $("#dropMauPhoi_BanSao").val(c.mauId).trigger("change");
        }
    },
    getList_TaoQR: function (strDivId, strNoiDung, dChieuDai) {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'CTT_Token/TaoQRCode',
            'strNoiDung': strNoiDung
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var strQRData = data.Data;
                    $("#" + strDivId).html('<img src="data:image/png;base64, ' + strQRData + '" alt="Red dot" style="width: ' + dChieuDai + 'px;" />')
                }
                else {
                    edu.system.alert((obj_list.func || obj_list.action) + " : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert((obj_list.func || obj_list.action) + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    save_InBang: function (strTN_KetQua_CongNhan_VB_Id) {
        var me = this;
        //--Edit
        var obj_save = {
            'action': 'TN_KetQua_CongNhan_VB/ThemMoi',
            'strTN_KetQua_CongNhan_VB_Id': strTN_KetQua_CongNhan_VB_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //default

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {

                    //edu.system.alert("Thực hiện thành công thành công!");
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
                edu.system.alert(" (er): " + JSON.stringify(er), "w");

            },
            type: 'POST',

            contentType: true,
            complete: function () {
                edu.system.start_Progress("zoneprocessQuanLyThongTin", function () {
                    me.getList_QuanLyThongTin();
                });
            },
            action: obj_save.action,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    getList_KeHoachXuLy: function () {
        var me = this;
        var obj_list = {
            'action': 'TN_ThongTin/LayDSTN_KeHoach',
            'strTuKhoa': edu.util.getValById('txtSearch'),
            'strPhanLoai_Id': edu.util.getValById('dropSearch_PhanLoai'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropSearch_ThoiGianDaoTao'),
            'strNguoiDung_Id': edu.util.getValById('dropAAAA'),
            'strNguoiTao_Id': edu.util.getValById('dropAAAA'),
            'pageIndex': 1,
            'pageSize': 1000000,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.cbGenCombo_KeHoachXuLy(data.Data);
                }
                else {
                    edu.system.alert(obj_list.action + " : " + data.Message, "s");
                }
            },
            error: function (er) {
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    cbGenCombo_KeHoachXuLy: function (data) {
        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TEN",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropSearch_KeHoach"],
            type: "",
            title: "Chọn kế hoạch",
        };
        edu.system.loadToCombo_data(obj);
    },

    /*------------------------------------------
    --Chế độ test: nhập giá trị + căn tọa độ các ô trên phôi.
    --Lưu localStorage theo user, không phụ thuộc server.
    -------------------------------------------*/
    _getUserKey: function () {
        return edu.system.userId || "anon";
    },
    _getEnabledKey: function () {
        return "TEST_PHOI_ENABLED_" + this._getUserKey();
    },
    _getFieldKey: function (strFieldId) {
        return "TEST_PHOI_" + this._getUserKey() + "_" + strFieldId;
    },
    _getPosKey: function (strFieldId) {
        return "TEST_PHOI_POS_" + this._getUserKey() + "_" + strFieldId;
    },
    isCheDoTestOn: function () {
        try { return localStorage.getItem(this._getEnabledKey()) === "1"; } catch (e) { return false; }
    },
    setCheDoTest: function (bOn) {
        try { localStorage.setItem(this._getEnabledKey(), bOn ? "1" : "0"); } catch (e) { }
    },
    getTestValue: function (strFieldId) {
        try { return localStorage.getItem(this._getFieldKey(strFieldId)); } catch (e) { return null; }
    },
    setTestValue: function (strFieldId, strValue) {
        try {
            if (strValue === null || strValue === undefined || strValue === "") {
                localStorage.removeItem(this._getFieldKey(strFieldId));
            } else {
                localStorage.setItem(this._getFieldKey(strFieldId), strValue);
            }
        } catch (e) { }
    },
    getTestPos: function (strFieldId) {
        try {
            var s = localStorage.getItem(this._getPosKey(strFieldId));
            if (!s) return null;
            var o = JSON.parse(s);
            if (typeof o.top === "number" && typeof o.left === "number") return o;
            return null;
        } catch (e) { return null; }
    },
    setTestPos: function (strFieldId, pos) {
        try {
            if (!pos) localStorage.removeItem(this._getPosKey(strFieldId));
            else localStorage.setItem(this._getPosKey(strFieldId), JSON.stringify(pos));
        } catch (e) { }
    },
    resetTestValues: function () {
        var me = this;
        var arr = me.dtPhoi_current || [];
        for (var i = 0; i < arr.length; i++) me.setTestValue(arr[i].ID, "");
        $("#tblTestPhoi .inputTestPhoi").val("");
        me._reRenderPhoi();
    },
    resetAllPos: function () {
        var me = this;
        var arr = me.dtPhoi_current || [];
        for (var i = 0; i < arr.length; i++) me.setTestPos(arr[i].ID, null);
        me._reBuildPhoi();
        me.renderPanelTest(arr, (me.dtLastData && me.dtLastData.length > 0) ? me.dtLastData[0] : null);
    },
    toggleCheDoTest: function () {
        var me = this;
        var bOn = !me.isCheDoTestOn();
        me.setCheDoTest(bOn);
        if (bOn) {
            $("body").addClass("che-do-test");
            $("#zoneTestPhoi").show();
            $("#btnCheDoTest").addClass("btn-success").removeClass("btn-warning");
        } else {
            $("body").removeClass("che-do-test");
            $("#zoneTestPhoi").hide();
            $("#btnCheDoTest").addClass("btn-warning").removeClass("btn-success");
        }
        // Chỉ re-render phôi hiện có, không fetch API lại
        me._reRenderPhoi();
    },
    // Chỉ re-điền nội dung các ô .phoi (không dựng lại khung phôi)
    _reRenderPhoi: function () {
        var me = this;
        if (!me.dtPhoi_current || me.dtPhoi_current.length === 0) return;
        if (!me.dtLastData || me.dtLastData.length === 0) return;
        for (var i = 0; i < me.dtLastData.length; i++) {
            me.genData_ChiTiet("zoneIn" + me.dtLastData[i].ID, me.dtLastData[i], me.dtPhoi_current);
        }
    },
    // Dựng lại toàn bộ khung phôi từ đầu (cần khi tọa độ thay đổi)
    _reBuildPhoi: function () {
        var me = this;
        if (!me.dtLastData || me.dtLastData.length === 0) return;
        var strPhoi = me._maMauDangChon();
        if (!strPhoi) return;
        me.getList_NoiDungTheoMa(strPhoi, "zoneMotherPhoi", me.dtLastData);
    },
    _bindDragPhoi: function () {
        var me = this;
        var $doc = $(document);
        var drag = { active: false, $el: null, fieldId: "", startX: 0, startY: 0, origTop: 0, origLeft: 0 };
        $doc.off('mousedown.phoiDrag').on('mousedown.phoiDrag', '.phoi', function (e) {
            if (!me.isCheDoTestOn()) return;
            drag.active = true;
            drag.$el = $(this);
            drag.fieldId = drag.$el.attr('id');
            drag.startX = e.pageX;
            drag.startY = e.pageY;
            drag.origTop = parseFloat(drag.$el.css('margin-top')) || 0;
            drag.origLeft = parseFloat(drag.$el.css('margin-left')) || 0;
            drag.$el.addClass('dragging');
            e.preventDefault();
        });
        $doc.off('mousemove.phoiDrag').on('mousemove.phoiDrag', function (e) {
            if (!drag.active || !drag.$el) return;
            var newTop = drag.origTop + (e.pageY - drag.startY);
            var newLeft = drag.origLeft + (e.pageX - drag.startX);
            // Áp dụng lên tất cả các zoneCon (mỗi bản ghi 1 clone cùng id)
            $('[id="' + drag.fieldId + '"]').css({
                'margin-top': newTop + 'px',
                'margin-left': newLeft + 'px'
            });
        });
        $doc.off('mouseup.phoiDrag').on('mouseup.phoiDrag', function () {
            if (!drag.active || !drag.$el) return;
            var top = parseFloat(drag.$el.css('margin-top')) || 0;
            var left = parseFloat(drag.$el.css('margin-left')) || 0;
            me.setTestPos(drag.fieldId, { top: top, left: left });
            $('.tdPos[data-field-id="' + drag.fieldId + '"]').text('T:' + Math.round(top) + ' L:' + Math.round(left));
            drag.$el.removeClass('dragging');
            drag.active = false;
            drag.$el = null;
            me.capNhatCanhBaoToaDoTest();
        });
    },
    /*------------------------------------------
    --Cảnh báo tọa độ test (18/11/2026): getList_NoiDungTheoMa áp tọa độ kéo ở Chế độ test (localStorage) cho MỌI lần in,
    --kể cả khi đã tắt Chế độ test -> máy này in khác máy khác, sửa mẫu xong vẫn in lệch như cũ. Hiện banner + nút Reset.
    -------------------------------------------*/
    capNhatCanhBaoToaDoTest: function () {
        var me = this, $z = $("#zoneCanhBaoToaDoTest");
        if (!$z.length) return;
        var arr = me.dtPhoi_current || [], n = 0, i;
        for (i = 0; i < arr.length; i++) if (me.getTestPos(arr[i].ID)) n++;
        if (!n) { $z.hide().html(""); return; }
        var esc = function (s) { return $("<div>").text(s == null ? "" : String(s)).html(); };
        $z.html('<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fffbeb;border:1px solid #fcd34d;border-left:4px solid #d97706;border-radius:8px;padding:10px 14px;margin:8px 0;color:#78350f;font-size:13px;line-height:1.45">'
            + '<i class="fa fa-exclamation-triangle" style="color:#d97706;font-size:16px"></i>'
            + '<div style="flex:1 1 360px;min-width:0"><b>Máy này đang có ' + n + '/' + arr.length + ' ô dùng tọa độ test</b> (lưu trong trình duyệt, tài khoản ' + esc(me._getUserKey()) + '). '
            + 'Khi in, các ô này đặt theo tọa độ test — KHÔNG theo mẫu đã lưu, kể cả khi đã tắt Chế độ test — nên máy khác sẽ in khác máy này. '
            + 'Muốn chốt tọa độ cho mọi máy: sửa ở màn Mẫu phôi in.</div>'
            + '<a href="#" class="btnResetToaDoNhanh" style="display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #d97706;color:#b45309;border-radius:6px;padding:7px 14px;font-weight:600;text-decoration:none"><i class="fa fa-crosshairs"></i> Reset tọa độ test</a>'
            + '</div>').show();
    },
    /*------------------------------------------
    --Mở từ trang Quy trình phôi in (ApisCMS/danhmuc/quytrinhphoiin): ngữ cảnh ở sessionStorage "PHOIIN_FLOW_CTX".
    --Bản rút gọn của PhoiInFlow (ApisCMS/Modules/danhmuc/script/phoiinflow.js) — khác app nên không nạp chéo script.
    -------------------------------------------*/
    _ctxQuyTrinh: function () {
        try {
            var c = JSON.parse(sessionStorage.getItem("PHOIIN_FLOW_CTX") || "null");
            if (!c || !c.ts || Date.now() - c.ts > 4 * 60 * 60 * 1000) return null;
            return c;
        } catch (e) { return null; }
    },
    _veBannerQuyTrinh: function () {
        var me = this, c = me._ctxQuyTrinh(), $z = $("#zoneQuyTrinhPhoi");
        if (!$z.length) return;
        if (!c) { $z.hide().html(""); return; }
        var esc = function (s) { return $("<div>").text(s == null ? "" : String(s)).html(); };
        $z.html('<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#eff6ff;border:1px solid #bfdbfe;border-left:4px solid #2563eb;border-radius:8px;padding:10px 14px;margin:0 0 12px 0;color:#0f172a;font-size:13px;line-height:1.45">'
            + '<i class="fa fa-sitemap" style="color:#2563eb;font-size:16px"></i>'
            + '<div style="flex:1 1 320px;min-width:0"><div style="font-weight:600">Đang làm theo quy trình: ' + esc(c.tenQuyTrinh) + '</div>'
            + '<div style="color:#334155">Bước ' + esc(c.thuTu) + '/' + esc(c.tong) + ' · <b>' + esc(c.tenBuoc) + '</b>'
            + (c.maPhoi ? ' · Mẫu <b>' + esc(c.maPhoi) + '</b> đã chọn sẵn — lọc 1–2 người học rồi bấm Tìm kiếm' : '')
            + (c.veVaiTroId && c.veVaiTroTen && c.veVaiTroId !== edu.system.appId ? ' · Về quy trình sẽ chuyển lại vai trò <b>' + esc(c.veVaiTroTen) + '</b>' : '') + '</div></div>'
            + '<a href="javascript:void(0)" class="qtpBack" style="display:inline-flex;align-items:center;gap:6px;background:#2563eb;color:#fff;border-radius:6px;padding:7px 14px;font-weight:600;text-decoration:none"><i class="fa fa-arrow-left"></i> Về quy trình</a>'
            + '<a href="javascript:void(0)" class="qtpClose" title="Ẩn (thoát chế độ làm theo quy trình)" style="color:#64748b;padding:4px 6px;text-decoration:none"><i class="fa fa-times"></i></a>'
            + '</div>').show();
        $z.off("click").on("click", ".qtpBack", function () {
            var list = (edu.system && edu.system.dtChucNang) || [], cn = null, i;
            for (i = 0; i < list.length; i++) {
                if (list[i].DUONGDANFILE && String(list[i].DUONGDANFILE).toLowerCase().replace(/\\/g, "/").indexOf("danhmuc/html/quytrinhphoiin.html") !== -1) { cn = list[i]; break; }
            }
            if (cn) {
                edu.system.initMain("#" + (String(cn.ID) + (edu.system.appId || "")).toLowerCase(), cn.DUONGDANFILE, cn.ID);
                return;
            }
            // Trang quy trình ở vai trò khác (vd "Quản trị hệ thống"): đổi lại vai trò đó như bấm ở khung chọn vai trò,
            // đặt trước strChucNang_Id để menu mới vẽ xong shell tự mở trang quy trình (giống PhoiInFlow.chuyenVaiTro)
            var c2 = me._ctxQuyTrinh() || c, vt = null, ds = edu.system.dtUngDung || [];
            for (i = 0; i < ds.length; i++) if (ds[i] && ds[i].ID === c2.veVaiTroId) { vt = ds[i]; break; }
            if (!vt || !c2.veChucNangId || typeof edu.system.setUngDung !== "function") {
                edu.system.alert("Vai trò đang đăng nhập chưa có chức năng «Quy trình phôi in» trong menu — đổi về vai trò có trang Quy trình phôi in.", "w");
                return;
            }
            try { sessionStorage.setItem("strChucNang_Id", c2.veChucNangId); } catch (e) { }
            $("#lbLogo_mini, #lbLogo_large").html(esc(vt.TENVAITRO));
            edu.system.setUngDung(vt);
        }).on("click", ".qtpClose", function () {
            try { sessionStorage.removeItem("PHOIIN_FLOW_CTX"); } catch (e) { }
            $z.hide().html("");
        });
    },
    renderPanelTest: function (dataPhoi, aDataSample) {
        var me = this;
        var $tbody = $("#tblTestPhoi tbody");
        $tbody.empty();
        var escapeHtml = function (s) { return $('<div>').text(s == null ? "" : String(s)).html(); };
        var arrLoi = [], arrNull = [], arrTrong = []; // ký hiệu các ô sẽ in sai -> banner #zoneCanhBaoMau
        for (var i = 0; i < dataPhoi.length; i++) {
            var f = dataPhoi[i];
            var strSaved = edu.util.returnEmpty(me.getTestValue(f.ID));
            var strNoiDungRaw = f.NOIDUNG || "";
            // Rút gọn biểu thức: bỏ prefix "aData." cho dễ đọc
            var strNoiDungShort = strNoiDungRaw.replace(/aData\./g, '');
            var strNoiDung = escapeHtml(strNoiDungShort);

            // Giá trị mẫu — eval NOIDUNG trên bản ghi đầu tiên; đồng thời gom các ô sẽ in sai
            var strSample = "";
            var strSampleCls = "text-muted";
            var strKyHieu = "(" + (i + 1) + ")";
            var strLoiCuPhap = me._kiemTraCuPhap(strNoiDungRaw);
            if (!strNoiDungRaw) {
                // ô không có biểu thức
            } else if (strLoiCuPhap) {
                // Lỗi cú pháp (VD thiếu dấu nháy) thì người học nào cũng lỗi -> báo được cả khi chưa có người học mẫu
                strSample = "(lỗi: " + strLoiCuPhap + ")";
                strSampleCls = "text-danger";
                arrLoi.push(strKyHieu);
            } else if (!aDataSample) {
                strSample = "(chưa có người học mẫu)";
            } else if (strNoiDungRaw.includes("[x].")) {
                strSample = "(template lặp)";
            } else if (/^\s*me\./.test(strNoiDungRaw)) {
                strSample = "(gọi hàm)";
            } else {
                try {
                    var aData = aDataSample;
                    var v = eval(strNoiDungRaw);
                    // Cùng điều kiện bỏ qua của genData_ChiTiet: null/undefined/"" -> ô in trống
                    if (v === null || v === undefined || v === "") { strSample = "(trống)"; arrTrong.push(strKyHieu); }
                    else if (typeof v === "string" || typeof v === "number") {
                        strSample = String(v);
                        strSampleCls = "";
                        // Ghép chuỗi với cột rỗng -> in ra chữ "null"/"undefined" trên bằng
                        if (/\b(null|undefined)\b/.test(strSample)) { strSampleCls = "text-danger"; arrNull.push(strKyHieu); }
                    }
                    else strSample = "(" + (typeof v) + ")";
                } catch (ex) {
                    strSample = "(lỗi: " + ex.message + ")";
                    strSampleCls = "text-danger";
                    arrLoi.push(strKyHieu);
                }
            }
            var strSampleEsc = escapeHtml(strSample);
            var strPlaceholder = (strSample && strSampleCls === "") ? ("VD: " + strSample.substring(0, 50)) : "Nhập giá trị test...";

            // Tọa độ hiện tại — ưu tiên override, fallback về giá trị mặc định trong DB
            var pos = me.getTestPos(f.ID);
            var strPos = pos ? ('T:' + Math.round(pos.top) + ' L:' + Math.round(pos.left)) : '(mặc định)';

            var html = "";
            html += '<tr>';
            html += '<td class="td-center">' + (i + 1) + '</td>';
            html += '<td class="td-center kyhieu">(' + (i + 1) + ')</td>';
            html += '<td><code style="font-size:12px">' + strNoiDung + '</code></td>';
            html += '<td class="' + strSampleCls + '" style="max-width:240px;word-break:break-word" title="' + strSampleEsc.replace(/"/g, '&quot;') + '">' + strSampleEsc + '</td>';
            html += '<td><input type="text" class="form-control inputTestPhoi" data-field-id="' + f.ID + '" value="' + strSaved.replace(/"/g, '&quot;') + '" placeholder="' + strPlaceholder.replace(/"/g, '&quot;') + '" /></td>';
            html += '<td class="td-center tdPos" data-field-id="' + f.ID + '">' + strPos + '</td>';
            html += '<td class="td-center"><a class="btn btn-danger btn-sm btnClearOne" data-field-id="' + f.ID + '" href="#" title="Xóa giá trị test & tọa độ ô này"><i class="fa fa-times"></i></a></td>';
            html += '</tr>';
            $tbody.append(html);
        }
        me.capNhatCanhBaoToaDoTest();
        // ẨN (01/12/2026, user yêu cầu bỏ banner "Mẫu phôi «...»: N ô sẽ in sai"). Mở lại: bỏ comment dòng dưới + thẻ #zoneCanhBaoMau trong thuchienin.html
        // me._veCanhBaoMau(arrLoi, arrNull, arrTrong, aDataSample);
    },

    /*------------------------------------------
    --Thông báo (01/12/2026): thay cho màn hình trắng / console.log / "[object Object]".
    --  #zoneThongBaoIn : vì sao chưa có phôi (chưa chọn kế hoạch, chưa chọn mẫu, người học chưa gán mẫu, mẫu chưa có ô)
    --  #zoneCanhBaoMau : ô sẽ in sai (biểu thức lỗi, in ra chữ "null", ô trống) — thử trên người học đầu tiên
    --                    -> ĐANG ẨN từ 01/12/2026 (user yêu cầu), xem "ẨN (01/12/2026" trong renderPanelTest
    -------------------------------------------*/
    _esc: function (s) {
        return $("<div>").text(s == null ? "" : String(s)).html();
    },
    _maMauDangChon: function () {
        return edu.util.getValById("dropSearch_Phoi") || edu.util.getValById("dropMauPhoi_BanSao") || "";
    },
    _tenMauDangChon: function () {
        var $d = edu.util.getValById("dropSearch_Phoi") ? $("#dropSearch_Phoi") : $("#dropMauPhoi_BanSao");
        return $.trim($d.find("option:selected").text());
    },
    // Trả "" nếu biểu thức NOIDUNG hợp lệ cú pháp, ngược lại trả thông báo lỗi (không chạy biểu thức)
    _kiemTraCuPhap: function (strBieuThuc) {
        if (!strBieuThuc) return "";
        try { new Function("aData", "me", "zoneMauIn", strBieuThuc); return ""; }
        catch (ex) { return ex.message; }
    },
    // strTone: "info" | "warn" | null (ẩn). strHtml đã escape phần dữ liệu.
    _veThongBao: function (strZoneId, strTone, strHtml) {
        var $z = $("#" + strZoneId);
        if (!$z.length) return;
        if (!strTone) { $z.hide().html(""); return; }
        var t = strTone === "warn"
            ? { bg: "#fffbeb", bd: "#fcd34d", accent: "#d97706", color: "#78350f", icon: "fa-exclamation-triangle" }
            : { bg: "#eff6ff", bd: "#bfdbfe", accent: "#2563eb", color: "#0f172a", icon: "fa-info-circle" };
        $z.html('<div style="display:flex;align-items:flex-start;gap:12px;background:' + t.bg + ';border:1px solid ' + t.bd + ';border-left:4px solid ' + t.accent + ';border-radius:8px;padding:10px 14px;margin:8px 0;color:' + t.color + ';font-size:13px;line-height:1.5">'
            + '<i class="fa ' + t.icon + '" style="color:' + t.accent + ';font-size:16px;margin-top:2px"></i>'
            + '<div style="flex:1 1 auto;min-width:0">' + strHtml + '</div></div>').show();
    },
    // Tìm ra 0 người học: nói rõ lý do. Có chọn mẫu thì gọi lại 1 lần KHÔNG lọc mẫu để biết có phải do người học chưa được gán mẫu
    // (BE lọc LayDSTN_KetQua_CongNhan_VB theo strPhoi_MauPhoiIn_Id — xác minh bằng Console 01/12/2026).
    _thongBaoKhongCoNguoiHoc: function (strPhoi) {
        var me = this;
        if (!edu.util.getValById("dropSearch_KeHoach")) {
            me._veThongBao("zoneThongBaoIn", "info", '<b>Chưa có người học để in.</b> Chọn <b>Phân loại</b> → <b>Kế hoạch</b> rồi bấm <b>Tìm kiếm</b>.');
            return;
        }
        var strKhongKhop = '<b>Không có người học nào khớp bộ lọc.</b> Kiểm tra lại Kế hoạch, Lớp, Đối tượng, Số hiệu hoặc từ khóa tìm kiếm.';
        if (!strPhoi) { me._veThongBao("zoneThongBaoIn", "info", strKhongKhop); return; }
        var bBanSao = !edu.util.getValById("dropSearch_Phoi");
        var strLoaiMau = bBanSao ? "mẫu bản sao" : "mẫu phôi";
        var strOGan = bBanSao ? "Mẫu phôi bản sao" : "Mẫu phôi";
        var strMau = me._esc(me._tenMauDangChon());
        var strChuaGan = '<b>Không có người học nào được gán ' + strLoaiMau + ' «' + strMau + '».</b> ';
        var strCachGan = 'Gán ở màn <b>Thông tin văn bằng</b>: Sửa người học → ô <b>' + strOGan + '</b> → Lưu, rồi quay lại bấm Tìm kiếm.';
        me._veThongBao("zoneThongBaoIn", "info", strChuaGan + 'Đang kiểm tra nguyên nhân…');
        var iLan = me._iLanTim;
        var obj = me._thamSoDanhSach();
        obj.strPhoi_MauPhoiIn_Id = "";
        obj.strPhoi_MauPhoiIn_BanSao_Id = "";
        obj.pageIndex = 1;
        edu.system.makeRequest({
            success: function (data) {
                if (iLan !== me._iLanTim) return; // đã bấm Tìm kiếm lần khác
                if (!data || !data.Success) { me._veThongBao("zoneThongBaoIn", "info", strChuaGan + strCachGan); return; }
                var n = parseInt(data.Pager, 10) || 0;
                if (n > 0) {
                    me._veThongBao("zoneThongBaoIn", "warn", '<b>Bộ lọc này có ' + n + ' người học nhưng chưa ai được gán ' + strLoaiMau + ' «' + strMau + '».</b> ' + strCachGan);
                } else {
                    me._veThongBao("zoneThongBaoIn", "info", strKhongKhop);
                }
            },
            error: function () {
                if (iLan !== me._iLanTim) return;
                me._veThongBao("zoneThongBaoIn", "info", strChuaGan + strCachGan);
            },
            type: 'GET',
            action: obj.action,
            contentType: true,
            data: obj,
            fakedb: []
        }, false, false, false, null);
    },
    // Bấm In lần lượt / Tải danh sách in khi không còn phôi nào
    _baoChuaCoPhoi: function () {
        var me = this;
        if (me.dtLastData && me.dtLastData.length > 0) {
            edu.system.alert("Đã in hết " + me.dtLastData.length + " phôi của trang này. Chuyển sang trang tiếp theo hoặc bấm Tìm kiếm để tải lại danh sách.", "w");
        } else {
            edu.system.alert("Chưa có phôi để in. Chọn Kế hoạch và Mẫu phôi rồi bấm Tìm kiếm.", "w");
        }
    },
    _veCanhBaoMau: function (arrLoi, arrNull, arrTrong, aDataSample) {
        var me = this;
        var n = arrLoi.length + arrNull.length + arrTrong.length;
        if (!n) { me._veThongBao("zoneCanhBaoMau", null); return; }
        var strNguoi = "";
        if (aDataSample && aDataSample.QLSV_NGUOIHOC_HOVATEN) {
            strNguoi = me._esc(aDataSample.QLSV_NGUOIHOC_HOVATEN) + (aDataSample.QLSV_NGUOIHOC_MASO ? ' – ' + me._esc(aDataSample.QLSV_NGUOIHOC_MASO) : '');
        }
        var arrDong = [];
        if (arrLoi.length) arrDong.push('<li><b>Biểu thức lỗi, ô in trống:</b> ' + arrLoi.join(", ") + ' — sửa biểu thức ở màn Mẫu phôi in.</li>');
        if (arrNull.length) arrDong.push('<li><b>In ra chữ "null":</b> ' + arrNull.join(", ") + ' — biểu thức ghép với cột dữ liệu đang rỗng; bổ sung dữ liệu hoặc sửa biểu thức ở màn Mẫu phôi in.</li>');
        if (arrTrong.length) arrDong.push('<li><b>Ô trống do thiếu dữ liệu:</b> ' + arrTrong.join(", ") + ' — cột dữ liệu đang rỗng, kiểm tra ở màn Thông tin văn bằng.</li>');
        me._veThongBao("zoneCanhBaoMau", "warn", '<b>Mẫu phôi «' + me._esc(me._tenMauDangChon()) + '»: ' + n + ' ô sẽ in sai</b>'
            + (strNguoi ? ' (kiểm tra trên người học đầu tiên: ' + strNguoi + ')' : '')
            + '<ul style="margin:4px 0 4px 18px;padding:0">' + arrDong.join("") + '</ul>'
            + '<span style="color:#92400e">Số trong ngoặc là ký hiệu ô — bật <b>Chế độ test</b> để xem vị trí trên phôi.</span>');
    },
}