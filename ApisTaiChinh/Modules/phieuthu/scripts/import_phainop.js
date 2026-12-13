/*----------------------------------------------
--Author: nnthuong
--Phone: 
--Date of created: 20/06/2018
--Input: 
--Output:
--Note:
----------------------------------------------*/
function Import_PhaiNop() { };
Import_PhaiNop.prototype = {
    objParam_KH: '',
    dtImport: null,
    dtPhaiNop: [],
    strPath: '',
    strMaMau: '',

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        
        /*------------------------------------------
        --Discription: Initial local
        -------------------------------------------*/
        edu.system.loadToCombo_DanhMucDuLieu("TAICHINH.IMPORT.BANGDULIEU.CHI", "dropBangDuLieu");
        me.getList_DaImport();
        me.getList_KhoanThu();
        me.getList_MaThongTin();
        me.getList_ThoiGianDaoTao();
        me.getList_MauImport();
        /*------------------------------------------
        --Discription: Load Select 
        -------------------------------------------*/
        $("#btnImport_PN").click(function (e) {
            var urlfile = $("#uploadFile_PN").val();
            if (urlfile == "" || urlfile == null || urlfile == undefined) {
                edu.system.alert("Vui lòng chọn file trước khi thực hiện import dữ liệu!");
                return false;
            }
            var strSheet = $("#dropDataSheet").val();
            if (strSheet == "" || strSheet == null || strSheet == undefined) {
                edu.system.alert("Vui lòng chọn sheet trước khi thực hiện import dữ liệu!");
                return false;
            }
            var strMau = $("#dropMauImport").val();
            if (strMau == "" || strMau == null || strMau == undefined) {
                edu.system.alert("Vui lòng chọn mẫu import trước khi thực hiện import dữ liệu!");
                return false;
            }
            var rowHienThi = "";
            rowHienThi += "Học kỳ import: <span style='color: red'>" + getNameInSelect("dropThoiGianDaoDao_PN") + "</span>";
            rowHienThi += "<br/>Import cho khoản phí: <span style='color: red'>" + getNameInSelect("dropLoaiKhoanThu_PN") + "</span>";
            rowHienThi += "<br/><span style='color: red'>" + getNameInSelect("dropChuyenKeToan_PN") + "</span>" + " thực hiện hạch toán";
            rowHienThi += "<br/>Loại kiểm tra: <span style='color: red'>" + getNameInSelect("dropKiemTra_PN") + "</span>";
            rowHienThi += "<br/>Ngày phát sinh công nợ: <span style='color: red'>" + edu.util.getValById("txtSearch_CongNo_PN") + "</span>";
            rowHienThi += "<br/>Mã đợt import: <span style='color: red'>" + edu.util.getValById("txtSearch_MaDotImport_PN") + "</span>";
            rowHienThi += "<br/>Chú ý: Học kỳ và khoản thu bắt buộc phải chọn ?";
            rowHienThi += "<br/>Bạn có chắc chắn muốn import không ?";
            edu.system.confirm(rowHienThi);
            $("#btnYes").click(function (e) {
                me.import_PhaiNop();
            });
        });
        

        $(".btnSearchDaImport").click(function () {
            me.getList_DaImport();
        });
        $("#txtSearch_TuKhoa").keypress(function (e) {
            if (e.which === 13) {
                e.preventDefault();
                me.getList_DaImport();
            }
        });
        //$("[id$=chkSelectAll_Import]").on("click", function () {
        //    edu.util.checkedAll_BgRow(this, { table_id: "tblDaImport" });
        //});
        // Handler goc: chi tick visible page. Smart select-all da chuyen ra
        // indexi.aspx global handler (fix 2026-09-05) — tu dong hoi user
        // load tat ca khi total > visible, khong can lam per-file nua.
        $("#chkSelectAll_Import").on("click", function () {
            var checked_status = $(this).is(':checked');
            $("#tblDaImport tbody").find('input:checkbox').each(function () {
                $(this).attr('checked', checked_status);
                $(this).prop('checked', checked_status);
            });
        });
        $("#btnChuyenKeToan").click(function () {
            edu.util.ActionInCheckedIds("tblDaImport", "checkImport", me.save_ChuyenKeToan, "chuyển kế toán");
            //if (arrTable_Id.length == 0) {
            //    edu.system.alert("Vui lòng chọn dữ liệu cần chuyển kế toán?");
            //    return;
            //}
            //edu.system.confirm("Bạn có chắc chắn muốn chuyển kế toán <span style='color: red'>" + arrTable_Id.length + "</span> dữ liệu không ?");
            //$("#btnYes").click(function (e) {
            //    for (var i = 0; i < arrTable_Id.length - 1; i++) {
            //        me.save_ChuyenKeToan(arrTable_Id[i], false);
            //    }
            //    me.save_ChuyenKeToan(arrTable_Id[arrTable_Id.length - 1], true);
            //});
        });
        $("#btnRefresh").click(function () {
            me.getList_DaImport();
        })
        $("#btnDelete").click(function () {

            edu.util.ActionInCheckedIds("tblDaImport", "checkImport", me.delete_DaImport, "xóa");
        });
        /*------------------------------------------
        --Discription: Loadfile
        -------------------------------------------*/
        edu.system.uploadImport(["uploadFile_PN"]);
        $("#btnDocFile").click(function () {
            var urlfile = $("#uploadFile_PN").val();
            if (urlfile == "" || urlfile == null || urlfile == undefined) {
                edu.system.alert("Vui lòng chọn file trước khi thực hiện import dữ liệu!");
                return false;
            }
            me["iDemLanLoi"] = 0;
            main_doc.Import_PhaiNop.getList_DataImport();
        });
        $("#btnHienThiDuLieu").click(function () {
            var strSheet = $("#dropDataSheet").val();
            if (strSheet == "" || strSheet == null || strSheet == undefined) {
                edu.system.alert("Vui lòng chọn sheet trước khi thực hiện import dữ liệu!");
                return false;
            }
            me.dtPhaiNop = me.dtImport[strSheet];
            me.genTable_Import_View(me.dtPhaiNop, "tblImport");
            edu.system.switchTab("tab_2");
        });
        function getNameInSelect(strDropId) {
            var x = edu.util.getValById(strDropId);
            if (edu.util.checkValue(x)) {
                return $("#" + strDropId + " option:selected").text();
            }
            return "";
        }

        $("#btnExport_ThanhCong").click(function (e) {
            me.report_Data("ImportThanhCong", "tblImport_ThanhCong", [0, 1, 2, 3, 4]);
        });
        $("#btnExport_Loi").click(function (e) {
            me.report_Data("ImportThatBai", "tblImport_ThatBai", [0, 1, 2, 3, 4, 5]);
        });
        $("#btnTaiFileMau").click(function (e) {
            // FIX 2026-09-05: Kiem tra mau import da chon chua truoc khi tai file,
            // tranh location.href = undefined -> nhay 404 /undefined page.
            var strMau = $("#dropMauImport").val();
            if (strMau == "" || strMau == null || strMau == undefined) {
                edu.system.alert("Vui lòng chọn mẫu import trước khi tải file mẫu!");
                return;
            }
            var url_report = $("#dropMauImport option:selected").attr("name");
            if (!url_report || url_report === 'undefined' || url_report === 'null') {
                edu.system.alert("Mẫu import này chưa cấu hình file mẫu để tải. Vui lòng liên hệ quản trị viên!");
                return;
            }
            if (url_report.indexOf('http') == -1) url_report = edu.system.strhost + "/" + url_report
            location.href = url_report;
        });
        $("#tblDaImport").delegate('input', 'click', function (e) {
            var x = $(this);
            var point = this;
            this.classList.add("btn-lg");
            x.attr("data-loading-text", "<i class='fa fa-spinner fa-spin '></i>");
            x.button('loading');
            setTimeout(function () { x.button('reset'); point.classList.remove("btn-lg") }, 500);
        });
        //Nhớ xóa
        //edu.system.rootPath = "http://localhost:49806/";
        /*------------------------------------------
        --Discription: Loadfile
        -------------------------------------------*/
        $("#btnSearchDaImport_DaHachToan").click(function () {
            me.getList_DaHachToan();
        });
        $("#txtSearch_TuKhoa_DaHachToan").keypress(function (e) {
            if (e.which === 13) {
                e.preventDefault();
                me.getList_DaHachToan();
            }
        });
        $("[id$=chkSelectAll_DaHachToan]").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblDaImport_DaHachToan" });
        });
        $("#btnSave_DaHachToan").click(function () {
            edu.util.ActionInCheckedIds("tblDaImport_DaHachToan", "checkImport", me.save_ChuyenKeToan, "chuyển kế toán");
        });
        $("#btnRefresh_DaHachToan").click(function () {
            me.getList_DaImport();
        });
        $("#btnDelete_DaHachToan").click(function () {
            edu.util.ActionInCheckedIds("tblDaImport_DaHachToan", "checkImport", me.delete_DaImport, "xóa");
        });
    },
    /*------------------------------------------
    --Discription: Hàm chung 
    -------------------------------------------*/

    getList_DaImport: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'TC_Import/LayDS_Import_PhaiNop',
            'versionAPI': 'v1.0',
            'strNguoiTao_Id': edu.system.userId,
            'strTuKhoa': edu.util.getValById("txtSearch_TuKhoa"),
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById("dropSearch_LoaiKhoan"),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById("dropSearch_HocKy"),
            'strDaoTao_CoSoDaoTao_id': edu.util.getValById("dropSearch_CoSoDaoTao"),
            'strBangDuLieu_Chi_Id': edu.util.getValById("dropBangDuLieu"),
            'strQLSV_NguoiHoc_Id': "",
            'dDaChuyenKeToan': 0,
            'strThongTinImport': edu.util.getValById("dropSearch_MaDotImport"),
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me.genTable_DaImport(dtResult, iPager);
                }
                else {
                    edu.system.alert(obj_list + ": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
                edu.system.endLoading();
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            authen: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_DaHachToan: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'TC_Import/LayDS_Import_PhaiNop',
            'versionAPI': 'v1.0',
            'strNguoiTao_Id': edu.system.userId,
            'strTuKhoa': edu.util.getValById("txtSearch_TuKhoa_DaHachToan"),
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById("dropSearch_LoaiKhoan"),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById("dropSearch_HocKy"),
            'strDaoTao_CoSoDaoTao_id': edu.util.getValById("dropSearch_CoSoDaoTao"),
            'strQLSV_NguoiHoc_Id': "",
            'dDaChuyenKeToan': 1,
            'strThongTinImport': edu.util.getValById("txtSearch_MaDotImport_PN"),
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        iPager = data.Pager;
                    }
                    me.genTable_DaHachToan(dtResult, iPager);
                }
                else {
                    edu.system.alert(obj_list + ": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.alert(obj_list + " (er): " + JSON.stringify(er), "w");
                edu.system.endLoading();
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            authen: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_DataImport: function () {
        var me = main_doc.Import_PhaiNop;

        //--Edit
        var obj_list = {
            'action': 'SYS_Import/getDataFormFileImport',
            'versionAPI': 'v1.0',

            'strPath': edu.util.getValById("uploadFile_PN")
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    var arrSheet = [data.Id];
                    if (edu.util.checkValue(data.Id)) {
                        if (data.Id.includes("$")) {
                            arrSheet = data.Id.split("$");
                        }
                    }
                    else { return; }
                    me.dtImport = data.Data;
                    var html = "";
                    for (var i = 0; i < arrSheet.length; i++) {
                        html += "<option value='Table" + (i + 1) + "'>" + arrSheet[i] + "</option>";
                    }
                    $("#dropDataSheet").html(html);
                    $("#dropDataSheet").select2();
                    //me.dtPhaiNop = data.Data["Table1"];
                    //me.genTable_Import(data.Data["Table1"], "tblImport");//Table1 tương ứng với vị trí đầu mảng
                    //edu.system.switchTab("tab_2");
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                me["iDemLanLoi"]++;
                if(me["iDemLanLoi"] > 2){
                    edu.system.alert("Hãy tối ưu lại file up load, copy dữ liệu cần import sang file mới");
                    return;
                }
                setTimeout(function () {
                    me.getList_DataImport();
                }, 1000);
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            authen: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    import_PhaiNop: function () {
        var me = this;
        var iChiSoImport = $("#dropMauImport option:selected").attr("title");
        if (iChiSoImport == undefined) iChiSoImport = "0";
        var obj_save = {
            'action': 'TC_Import_PhaiNop/Import',
            'versionAPI': 'v1.0',
            'strPath': edu.util.getValById("uploadFile_PN"),
            'strSheetName': $("#dropDataSheet option:selected").text(),
            'dChuyenKeToan': edu.util.getValById("dropChuyenKeToan_PN"),
            'dNganh1_2': "1",
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById("dropLoaiKhoanThu_PN"),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById("dropThoiGianDaoDao_PN"),
            'strDaoTao_CoSoDaoTao_Id': edu.util.getValById("dropCoSoDaoTao_PN"),
            'strThongTinImport': edu.util.getValById("txtSearch_MaDotImport_PN"),
            'strNgayPhatSinhCongNo': edu.util.getValById("txtSearch_CongNo_PN"),
            'dCheDoKiemTraDuLieu': edu.util.getValById("dropKiemTra_PN"),
            'strNguoiThucHien_Id': edu.system.userId,
            'strMaImport': edu.util.getValById("dropMauImport"),
            'strBangDuLieu_Chi_Id': edu.util.getValById("dropBangDuLieu"),
            'iChiSoImport': iChiSoImport,
        }

        if (obj_save.strDaoTao_ThoiGianDaoTao_Id == "" || obj_save.strTaiChinh_CacKhoanThu_Id == "" || obj_save.strNguoiThucHien_Id == "" || obj_save.strMaImport == "") {
            edu.system.alert("Bạn cần chọn thời gian, khoản thu và mẫu import!");
            return;
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                edu.system.endLoading();
                if (data.Success) {
                    if (data.Data.Table2.length > 0) {
                        edu.system.switchTab("tab_4");
                        $("#tblImport_ThatBai_Tong").html(data.Data.Table2.length);
                    }
                    else {
                        edu.system.switchTab("tab_3");
                    }
                    me.genTable_Import(data.Data.Table1, "tblImport_ThanhCong");
                    me.genTable_Import_View(data.Data.Table2, "tblImport_ThatBai");
                    obj_notify = {
                        type: "s",
                        content: "Thực hiện import hoàn tất. Hãy kiểm tra thông tin",
                    }
                    edu.system.afterComfirm(obj_notify);
                    $("#zoneFileDinhKemuploadFile_PN ul").html('');
                    $("#dropDataSheet").html('<option value="">-- Bạn cần chọn sheet dữ liệu để import--</option>');
                    $("#dropDataSheet").select2();
                    $("#uploadFile_PN").val();
                    me.genTable_Import([], "tblImport");
                    me.getList_DaImport();
                }
                else {
                    edu.system.alert(obj_save.action + ": " + data.Message, "w");
                }
            },
            error: function (er) {
                edu.system.endLoading();
                obj_notify = {
                    type: "w",
                    content: "er_ " + JSON.stringify(er),
                }
                edu.system.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_save.action,
            versionAPI: obj_save.versionAPI,
            contentType: true,
            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    delete_DaImport: function (Ids, bcheck) {
        var me = main_doc.Import_PhaiNop;
        //--Edit
        var obj_delete = {
            'action': 'TC_Import_PhaiNop/Xoa',
            'versionAPI': 'v1.0',
            'strIds': Ids,
            'strNguoiThucHien_Id': edu.system.userId
        };
        //default
        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //if (bcheck == true) {
                    //    setTimeout(function () {
                    //        me.getList_DaImport();
                    //    }, 500);
                    //    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                    //}
                }
                else {
                    var strPreAlert = $("#checkImport" + Ids).attr("title");
                    edu.system.alert(strPreAlert + data.Message);
                }
                if (bcheck == true) {
                    setTimeout(function () {
                        me.getList_DaImport();
                    }, 500);
                    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                }
                edu.system.start_Progress("myModalAlert #alert_content");
            },
            error: function (er) {
                edu.system.endLoading();
                edu.system.afterComfirm(er);
                if (bcheck == true) {
                    setTimeout(function () {
                        me.getList_DaImport();
                    }, 500);
                    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                }
                edu.system.start_Progress("myModalAlert #alert_content");
            },
            type: "POST",
            action: obj_delete.action,
            versionAPI: obj_delete.versionAPI,
            contentType: true,
            authen: true,
            data: obj_delete,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
    --Discription: Generating html on interface NCS
    --ULR: Modules
    -------------------------------------------*/
    genTable_Import_View: function (data, strTable) {
        var row = "";
        row += '<tr>';
        for (var x in data[0]) {
            row += '<td>' + edu.util.returnEmpty(x) + '</td>';
        }
        row += '</tr>';
        for (var i = 0; i < data.length; i++) {
            row += '<tr>';
            for (var x in data[0]) {
                row += '<td>' + edu.util.returnEmpty(data[i][x]) + '</td>';
            }
            row += '</tr>';
        }
        $("#" + strTable + " tbody").html(row);
    },
    genTable_Import: function (data, strTable) {
        edu.util.viewHTMLById(strTable + "_Tong", data.length);
        var jsonForm = {
            strTable_Id: strTable,
            aaData: data,
            colPos: {
                center: [0, 1, 2, 3, 4, 5]
            },
            aoColumns: [
                {
                    "mDataProp": "MASO"
                }
                ,
                {
                    "mData": "FULLNAME",

                    "mRender": function (row, aData) {
                        return edu.util.returnEmpty(aData.HODEM) + " " + edu.util.returnEmpty(aData.TEN);
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (row, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                },
                {
                    "mDataProp": "MAGIAODICHCHUYENTIEN"
                }
                , {
                    "mDataProp": "NOIDUNG"
                }
            ]
        };
        if (strTable == "tblImport_ThatBai") jsonForm.aoColumns.push({
            "mDataProp": "NOIDUNGLOI"
        })
        edu.system.loadToTable_data(jsonForm);
        edu.system.endLoading();
    },
    genTable_DaImport: function (data, iPager) {
        var me = this;
        edu.util.viewHTMLById("tblDaImport_Tong", iPager);
        var jsonForm = {
            strTable_Id: "tblDaImport",
            aaData: data,
            bPaginate: {
                strFuntionName: "main_doc.Import_PhaiNop.getList_DaImport()",
                iDataRow: iPager,
            },
            colPos: {
                center: [0, 1, 2, 3, 4, 5]
            },
            aoColumns: [
                {
                    "mDataProp": "MASO"
                }
                ,
                {
                    "mData": "FULLNAME",
                    "mRender": function (row, aData) {
                        return edu.util.returnEmpty(aData.HODEM) + " " + edu.util.returnEmpty(aData.TEN);
                    }
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (row, aData) {
                        return edu.util.formatCurrency(aData.SOTIEN);
                    }
                }
                , {
                    "mDataProp": "NOIDUNG"
                }
                , {
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkImport' + aData.ID + '">';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        //me.report_Data("DataInData", "tblDaImport", [0, 1, 2, 3, 4]);
    },
    genTable_DaHachToan: function (data, iPager) {
        var me = this;
        edu.util.viewHTMLById("tblImport_DaHachToan_Tong", iPager);
        var jsonForm = {
            strTable_Id: "tblDaImport_DaHachToan",
            aaData: data,
            bPaginate: {
                strFuntionName: "main_doc.Import_PhaiNop.getList_DaHachToan()",
                iDataRow: iPager,
            },
            colPos: {
                center: [0, 1, 2, 3, 4, 5, 6, 7, 8]
            },
            aoColumns: [
                {
                    "mDataProp": "MASO"
                }
                ,
                {
                    "mData": "FULLNAME",
                    "mRender": function (row, aData) {
                        return edu.util.returnEmpty(aData.HODEM) + " " + edu.util.returnEmpty(aData.TEN);
                    }
                },
                {
                    "mDataProp": "DAOTAO_THOIGIANDAOTAO"
                },
                {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
                , {
                    "mData": "SOTIEN",
                    "mRender": function (row, aData) {
                        return '<input id="txtSoTien_DaHachToan' + aData.ID + '" class="form-control" value="' + aData.SOTIEN + '" />';
                    }
                }
                , {
                    "mData": "NOIDUNG",
                    "mRender": function (row, aData) {
                        return '<input id="txtNoiDung_DaHachToan' + aData.ID + '" class="form-control" value="' + aData.NOIDUNG + '" />';
                    }
                },
                {
                    "mDataProp": "CHUNGTU_SO"
                }
                , { 
                    "mRender": function (nRow, aData) {
                        return '<input type="checkbox" id="checkImport' + aData.ID + '" title="' + aData.MASO + ': ' + aData.SOTIEN + '">';
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        //me.report_Data("DataInData", "tblDaImport", [0, 1, 2, 3, 4]);
    },
    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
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
            renderPlace: ["dropSearch_HocKy", "dropThoiGianDaoDao_PN"],
            type: "",
            title: "Chọn thời gian đào tạo",
        }
        edu.system.loadToCombo_data(obj);
    },
    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_KhoanThu: function () {
        var me = main_doc.Import_PhaiNop;

        //--Edit
        var obj_list = {
            'action': 'TC_KhoanThu/LayDanhSach',
            'versionAPI': 'v1.0',

            'strTuKhoa': "",
            'strNhomCacKhoanThu_Id': "",
            'strNguoiTao_Id': "",
            'strcanboquanly_id': "",
            'pageIndex': 1,
            'pageSize': 10000,
            'strNguoiThucHien_Id': '',
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (edu.util.checkValue(data.Message)) {
                    edu.system.alert(data.Message);
                    return;
                }
                if (data.Success) {
                    me.cbGenCombo_KhoanThu(data.Data);
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            authen: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_KhoanThu: function (data) {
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
            renderPlace: ["dropSearch_LoaiKhoan", "dropLoaiKhoanThu_PN"],
            type: "",
            title: "Chọn loại khoản thu",
        }
        edu.system.loadToCombo_data(obj);
    },

    /*------------------------------------------
    --Discription: [1] AcessDB ChuyenPhong
    -------------------------------------------*/
    save_ChuyenKeToan: function (strNguonDuLieu_Id, bcheck) {
        var me = main_doc.Import_PhaiNop;
        var obj_notify = {};
        //--Edit
        var obj_save = {
            'action': 'TC_Import_PhaiNop/ChuyenDuLieu_PhaiNop',
            'versionAPI': 'v1.0',
            'strNguonDuLieu_Id': strNguonDuLieu_Id,
            'strNguoiThucHien_Id': edu.system.userId
        };
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //if (bcheck == true) {
                    //    setTimeout(function () {
                    //        me.getList_DaImport();
                    //    }, 500);
                    //    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                    //}
                    //edu.system.alert(strPreAlert + "Chuyển thành công");
                }
                else {

                    var strPreAlert = $("#checkImport" + strNguonDuLieu_Id).attr("title");
                    edu.system.alert(strPreAlert + data.Message);
                }
                if (bcheck == true) {
                    setTimeout(function () {
                        me.getList_DaImport();
                    }, 500);
                    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                }
                edu.system.start_Progress("myModalAlert #alert_content");
            },
            error: function (er) {
                edu.system.endLoading();
                obj_notify = {
                    type: "s",
                    content: obj_save.action + " (er): " + er.Message,
                }
                edu.system.alert(obj_save.action + " (er): " + er.Message);
                if (bcheck == true) {
                    setTimeout(function () {
                        me.getList_DaImport();
                    }, 500);
                    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                }
                edu.system.start_Progress("myModalAlert #alert_content");
            },
            type: "POST",
            action: obj_save.action,
            versionAPI: obj_save.versionAPI,
            contentType: true,
            authen: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    save_HoachToan: function (strNguonDuLieu_Id, bcheck) {
        var me = main_doc.Import_PhaiNop;
        var obj_notify = {};
        var strSoTien = $("#txtSoTien_DaHachToan" + strNguonDuLieu_Id).val();
        var strNoiDung = $("#txtNoiDung_DaHachToan" + strNguonDuLieu_Id).val();
        //--Edit
        var obj_save = {
            'action': 'TC_Import_PhaiNop/Sua_Import_PhaiNop_DaChuyenKT',
            'versionAPI': 'v1.0',
            'strId': strNguonDuLieu_Id,
            'strSoTien': strSoTien,
            'strNoiDung': strNoiDung,
            'strNguoiThucHien_Id': edu.system.userId
        };
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    //if (bcheck == true) {
                    //    setTimeout(function () {
                    //        me.getList_DaImport();
                    //    }, 500);
                    //    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                    //}
                    //edu.system.alert(strPreAlert + "Chuyển thành công");
                }
                else {

                    var strPreAlert = $("#checkImport" + strNguonDuLieu_Id).attr("title");
                    edu.system.alert(strPreAlert + data.Message);
                }
                if (bcheck == true) {
                    setTimeout(function () {
                        me.getList_DaHachToan();
                    }, 500);
                    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                }
                edu.system.start_Progress("myModalAlert #alert_content");
            },
            error: function (er) {
                edu.system.endLoading();
                obj_notify = {
                    type: "s",
                    content: obj_save.action + " (er): " + er.Message,
                }
                edu.system.alertOnModal(obj_notify);
                if (bcheck == true) {
                    edu.system.endLoading();
                    setTimeout(function () {
                        me.getList_DaHachToan();
                    }, 500);
                    $('#myModalAlert #alert_content').append('<p>Thực hiện thành công. Hãy kiểm tra lại</p>');
                }
                edu.system.start_Progress("myModalAlert #alert_content");
            },
            type: "POST",
            action: obj_save.action,
            versionAPI: obj_save.versionAPI,
            contentType: true,
            authen: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_MaThongTin: function () {
        var me = main_doc.Import_PhaiNop;

        //--Edit
        var obj_list = {
            'action': 'TC_Import/LayDSThongTinImport_PhaiNop',
            'versionAPI': 'v1.0',

            'dChuaChuyenKeToan': 0,
            'strBangDuLieu_Chi_Id': edu.util.getValById("dropBangDuLieu"),
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (edu.util.checkValue(data.Message)) {
                    edu.system.alert(data.Message);
                    return;
                }
                if (data.Success) {
                    me.cbGenCombo_MaThongTin(data.Data);
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            authen: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_MaThongTin: function (data) {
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
            renderPlace: ["dropSearch_MaDotImport"],
            type: "",
            title: "Chọn mã đợt import",
        }
        edu.system.loadToCombo_data(obj);
    },
    report_Data: function (strReportCode, strTableId, arrcol, arrColName, strFileName) {
        var me = main_doc.Import_PhaiNop;
        var arrTuKhoa = [];
        var arrDuLieu = [];
        var arrColPos = [
            "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "AA", "AB", "AC", "AD", "AE", "AF", "AG", "AH", "AI", "AJ", "AK", "AL", "AM", "AN", "AO", "AP", "AQ", "AR", "AS", "AT", "AU", "AV", "AW", "AX", "AY", "AZ",
            "BA", "BB", "BC", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BK", "BL", "BM", "BN", "BO", "BP", "BQ", "BR", "BS", "BT", "BU", "BV", "BW", "BX", "BY", "BZ", "CA", "CB", "CC", "CD", "CE", "CF", "CG", "CH", "CI", "CJ", "CK", "CL", "CM", "CN", "CO", "CP", "CQ", "CR", "CS", "CT", "CU", "CV", "CW", "CX", "CY", "CZ",
            "DA", "DB", "DC", "DD", "DE", "DF", "DG", "DH", "DI", "DJ", "DK", "DL", "DM", "DN", "DO", "DP", "DQ", "DR", "DS", "DT", "DU", "DV", "DW", "DX", "DY", "DZ", "EA", "EB", "EC", "ED", "EE", "EF", "EG", "EH", "EI", "EJ", "EK", "EL", "EM", "EN", "EO", "EP", "EQ", "ER", "ES", "ET", "EU", "EV", "EW", "EX", "EY", "EZ",
            "FA", "FB", "FC", "FD", "FE", "FF", "FG", "FH", "FI", "FJ", "FK", "FL", "FM", "FN", "FO", "FP", "FQ", "FR", "FS", "FT", "FU", "FV", "FW", "FX", "FY", "FZ", "GA", "GB", "GC", "GD", "GE", "GF", "GG", "GH", "GI", "GJ", "GK", "GL", "GM", "GN", "GO", "GP", "GQ", "GR", "GS", "GT", "GU", "GV", "GW", "GX", "GY", "GZ",
        ];
        // Dành cho trường hợp tạo file tự động
        //Truyền vào ds cột cho tên
        if (strFileName != undefined) {
            var y = document.getElementById(strTableId).getElementsByTagName("thead")[0].rows[0];
            if (arrColName != undefined && arrColName.length == arrcol.length) {
                for (var i = 0; i < arrcol.length; i++) {
                    addKeyValue(arrColPos[arrcol[i]] + 1, arrColName[i]);
                }
            }
            else {
                for (var i = 0; i < arrcol.length; i++) {
                    addKeyValue(arrColPos[arrcol[i]] + 1, y.cells[arrcol[i]].innerHTML);
                }
            }
            for (var i = 0; i < arrcol.length; i++) {
                addKeyValue("colwidth" + i, y.cells[arrcol[i]].style.width);
            }
        }

        var y = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
        for (var i = 0; i < y.length; i++) {
            for (var j = 0; j < arrcol.length; j++) {
                addKeyValue(arrColPos[arrcol[j]] + (i + 2), y[i].cells[arrcol[j]].innerHTML);
            }
        }
        //
        addKeyValue("strReportCode", strReportCode);
        if (strFileName != undefined) {
            addKeyValue("strFileName", strFileName);
        }


        var obj_save = {
            'strTuKhoa': arrTuKhoa.toString(),
            'strDuLieu': arrDuLieu.toString(),
            'strNguoiThucHien_Id': edu.system.userId
        };

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var strBaoCao_Id = data.Message;
                    if (!edu.util.checkValue(strBaoCao_Id)) {
                        edu.system.alert("Chưa lấy được dữ liệu báo cáo!");
                        return false;
                    }
                    else {
                        var url_report = edu.system.rootPathReport + "?id=" + strBaoCao_Id;
                        location.href = url_report;
                    }
                }
                else {
                    edu.system.alert("Thông báo", "Có lỗi xảy ra vui lòng thử lại!");
                }
            },
            type: "POST",
            action: 'Sys_Report/ThemMoi',
            versionAPI: 'v1.0',
            contentType: true,
            authen: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);

        function addKeyValue(strTuKhoa, strDulieu) {
            arrTuKhoa.push(strTuKhoa);
            arrDuLieu.push(strDulieu);
        }
    },

    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_MauImport: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'func': 'pkg_phanquyen_dulieu.LayDS_PhanQuyen_MauImport',
            'iM': edu.system.iM,
            'action': 'CMS_PhanQuyen_MH/DSA4BRIeESkgLxA0OCQvHgwgNAgsMS4zNQPP',
            'versionAPI': 'v1.0',

            'strTuKhoa': '',
            'strNguoiTao_Id': '',
            'strUngDung_Id': edu.system.appId,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strNguoiDung_Id': edu.system.userId,
            'strMauImport_Id': '',
            'pageIndex': 1,
            'pageSize': 100000,
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (edu.util.checkValue(data.Message)) {
                    edu.system.alert(data.Message);
                    return;
                }
                if (data.Success) {
                    me.cbGenCombo_MauImport(data.Data);
                }
                else {
                    edu.system.alert(obj_list.action + ": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            authen: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_MauImport: function (data) {
        var me = this;
        var obj = {
            data: data,
            renderInfor: {
                id: "MauImport_Ma",
                parentId: "",
                name: "MauImport_TenFileMau",
                code: "",
                avatar: "",
                Render: function (nRow, aData) {
                    return "<option id='" + aData.ID + "' value='" + aData.MAUIMPORT_MA + "' name='" + aData.MAUIMPORT_DUONGDANFILEMAU + "' title='" + aData.CHISODONGDOCDULIEUTUFILE + "'>" + aData.MAUIMPORT_TENFILEMAU + "</option>";
                }
            },
            renderPlace: ["dropMauImport"],
            type: "",
            title: "Chọn mẫu import",
        }
        edu.system.loadToCombo_data(obj);
    },
}