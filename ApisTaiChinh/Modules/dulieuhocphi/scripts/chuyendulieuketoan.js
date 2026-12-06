/*----------------------------------------------
--Author: 
--Phone: 
--Date of created: 23/08/2018
--Input: 
--Output:
--Note:
----------------------------------------------*/
function ChuyenDuLieu() { };
ChuyenDuLieu.prototype = {
    arrHangDoi_Id: [],
    countQueue: 0,
    iThread_Queue: 10,
    objHangDoi: {},

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        
        me.getList_HeDaoTao();
        me.getList_CoSoDaoTao(); // [2026-12-07] CMC
        me.getList_KhoaDaoTao();
        me.getList_ThoiGianDaoTao();
        me.getList_LoaiKhoan();
        me.getList_TrangThaiSV();
        edu.system.loadToCombo_DanhMucDuLieu("QLTC.NVAP", "dropNghiepVu_CDL", "Chọn nghiệp vụ áp dụng");
        $('#dropHeDaoTao_CDL').on('select2:select', function () {
            var strHeHaoTao_Id = edu.util.getValById("dropHeDaoTao_CDL");
            me.getList_KhoaDaoTao(strHeHaoTao_Id);
        });
        $('#dropKhoaDaoTao_CDL').on('select2:select', function () {
            var strKhoaDaoTao_Id = edu.util.getValById("dropKhoaDaoTao_CDL");
            var strChuongTrinhDaoTao_Id = edu.util.getValById("dropChuongTrinhDaoTao_CDL");
            me.getList_LopQuanLy(strKhoaDaoTao_Id, strChuongTrinhDaoTao_Id);
        });
        $('#dropLopQuanLy_CDL').on('select2:select', function () {
            me.getList_SinhVien();
        });
        $('#dropThoiGianDaoTao_TP').on('select2:select', function () {
            me.getList_KeHoachDangKy();
        });
        $('#dropNghiepVu_CDL').on('select2:select', function () {
            me.getList_LoaiKhoan();
        });
        /*------------------------------------------
        --Discription: Load Select 
        -------------------------------------------*/
        //var obj_Queue = {
        //    strLoaiNhiemVu: "CHUYENKETOANTUDONG" + $("#dropNghiepVu_CDL").val()
        //}
        //edu.system.getList_HangDoi(obj_Queue, "", "", me.genHTML_HangDoi);
        me.objHangDoi = {
            strLoaiNhiemVu: "CHUYENKETOANTUDONG" + $("#dropNghiepVu_CDL").val(),
            strName: "ChuyenDuLieu",
            callback: me.endHangDoi
        };
        edu.system.createHangDoi(me.objHangDoi);
        /*------------------------------------------
        --Author: nnthuong
        --Discription: main action  
        -------------------------------------------*/
        $("#btnChuyenDuLieu").click(function () {
            edu.system.confirm("Bạn có chắc chắn <span class='italic color-warning'>Tính học phí</span> không?");
            $("#btnYes").click(function (e) {
                me.TaoHangDoi_ChuyenDuLieu_TuDong();
            });

        });
        //$("#tblTaskBar_ChuyenDuLieu").delegate('.btnStart', 'click', function () {
        //    var strId = this.id;
        //    var strHangDoi_Id = strId.replace(/start_hangdoi/g, "");
        //    if (edu.util.checkValue(strHangDoi_Id)) {
        //        me.arrHangDoi_Id.push(strHangDoi_Id);
        //        me.proSeqMain_HangDoi(strHangDoi_Id);
        //        //me.enableButton_Stop(strHangDoi_Id);
        //    }
        //});
        //$("#tblTaskBar_ChuyenDuLieu").delegate('.btnCancle', 'click', function () {
        //    var strId = this.id;
        //    strHangDoi_Id = strId.replace(/cancle_hangdoi/g, "");
        //    if (edu.util.checkValue(strHangDoi_Id)) {
        //        //huy
        //        console.log("Huy");
        //    }
        //    //me.enableButton_Start(strHangDoi_Id);
        //});

        // Nút nằm ngoài bảng #tblTaskBar_ChuyenDuLieu nên không delegate trên bảng được
        $("#btnXemDanhSach").click(function () {
            me.getList_NienChe();
            me.getList_TinChi();
        });
        /*------------------------------------------
        --Author: nnthuong
        --Discription: main action  
        -------------------------------------------*/
        $("#btnRefresh").click(function () {
            me.getList_TinChi();
        });
        $("#btnRefreshNienChe").click(function () {
            me.getList_NienChe();
        });
        $("#tblTinChi_ChuyenDuLieu").delegate(".btnChiTiet", "click", function () {
            var selected_id = this.id;
            edu.util.toggle_overide("zone-bus", "zone_input");
            me.getDetail_TinChi(selected_id);
        });
        $(".btnClose").click(function () {
            edu.util.toggle_overide("zone-bus", "zone_main");
        });
        //Xuất báo cáo
        edu.system.getList_MauImport("zonebtnBaoCao_CKT", function (addKeyValue) {
            addKeyValue("strHeDaoTao", edu.util.getValById("dropHeDaoTao_CDL"));
            addKeyValue("strKhoaDaoTao", edu.util.getValById("dropKhoaDaoTao_CDL"));
            addKeyValue("strThoiGianDaoTao", edu.util.getValCombo("dropThoiGianDaoTao_CDL"));
            addKeyValue("strKhoanThu", edu.util.getValById("dropKhoanThu_CDL"));
            addKeyValue("strNghiepVu", edu.util.getValById("dropNghiepVu_CDL"));
        });
        $(document).delegate(".ckbDSTrangThaiSV_CKT_ALL", "click", function (e) {
            e.stopImmediatePropagation();
            var checked_status = this.checked;
            $(".ckbDSTrangThaiSV_CKT").each(function () {
                this.checked = checked_status;
            });
        });

        $("#chkSelectAll").on("click", function () {
            edu.util.checkedAll_BgRow(this, { table_id: "tblSinhVien" });
        });
        $('#dropThoiGianDaoTao_CDL').on('select2:select', function () {
            me.getList_KeHoachDangKy();
        });
    },
    /*------------------------------------------
    --Discription: Hàm chung 
    -------------------------------------------*/
    loadProgressBar: function (obj) {

        //1. nap du lieu
        var objProBar = {
            title: 'Tổng dữ liệu',
            items: obj.items,
            renderPlace: obj.renderPlace,
        }
        edu.system.getProgressBar(objProBar);
        //2. update progressbar
        var objProBar = {
            items: obj.items,
            completed: obj.completed,
            renderPlace: obj.renderPlace,
        };
        edu.system.updateProgressBar(objProBar);
        //3. remove effect
        var $percent = "#percent_" + obj.renderPlace;
        edu.system.removeEffectProgressBar($percent);
    },
    /*----------------------------------------------
    --Author: nnthuong
    --Date of created: 23/08/2018
    --Discription: generating HangDoi db
    ----------------------------------------------*/
    TaoHangDoi_ChuyenDuLieu_TuDong: function () {
        var me = this;
        var obj_notify = {};
        var arrChecked_Id = edu.util.getArrCheckedIds("tblSinhVien", "checkX");
        //--Edit
        var obj_save = {
            'action': 'TC_HangDoi_MH/FSAuCSAvJgUuKB4CKTQ4JC8KJBUuIC8eFTQFLi8m',
            'func': 'TAICHINH_NHIEMVU_HANGDOI.TaoHangDoi_ChuyenKeToan_TuDong',
            'iM': edu.system.iM,
            // [2026-12-07] CMC: loc theo co so dao tao
            'strDaoTao_CoSoDaTao_Id': edu.util.getValById('dropCoSoDaoTao_CDL'),
            'versionAPI': 'v1.0',

            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById('dropKhoanThu_CDL'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValCombo('dropThoiGianDaoTao_CDL'),
            'strDaoTao_HeDaoTao_Id': edu.util.getValById('dropHeDaoTao_CDL'),
            'strDaoTao_KhoaDaoTao_Id': edu.util.getValById('dropKhoaDaoTao_CDL'),
            'strNghiepVuApDung_Id': edu.util.getValById('dropNghiepVu_CDL'),
            'strDangKy_KeHoachDangKy_Id': edu.util.getValById('dropKeHoachDangKy_TP'),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_CKT').toString(),
            'strNguoiThucHien_Id': edu.system.userId,
            'strQLSV_NguoiHoc_Id': arrChecked_Id.toString(),
            'strDaoTao_LopQuanLy_Id': edu.util.getValCombo('dropLopQuanLy_CDL'),
        };
        //default
        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var obj = {
                        content: "Khởi tạo dữ liệu thành công, vui lòng chạy tiến trình để thực hiện!",
                        code: "",
                    }
                    edu.system.afterComfirm(obj);
                    //var obj_Queue = {
                    //    strLoaiNhiemVu: "CHUYENKETOANTUDONG" +  $("#dropNghiepVu_CDL").val()
                    //}
                    //edu.system.getList_HangDoi(obj_Queue, "", "", me.genHTML_HangDoi);
                    edu.system.createHangDoi(me.objHangDoi);
                }
                else {
                    var obj = {
                        content: "QLTC_HangDoi.TaoHangDoi_ChuyenDuLieu_TuDong: " + data.Message,
                        code: "w",
                    }
                    edu.system.afterComfirm(obj);
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                var obj = {
                    content: "QLTC_HangDoi.TaoHangDoi_ChuyenDuLieu_TuDong (er): " + JSON.stringify(er),
                    code: "w",
                }
                edu.system.afterComfirm(obj);
            },
            type: "POST",
            action: obj_save.action,
            versionAPI: obj_save.versionAPI,
            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    endHangDoi: function () {
        var me = main_doc.ChuyenDuLieu;
        me.getList_TinChi();
        me.getList_NienChe();
    },
    /*----------------------------------------------
    --Author: nnthuong
    --Date of created: 24/08/2018 console.log("[ index ----------------------> " + index + " ]");
    --Discription: processing HangDoi sequence (1 HangDoi <==> n Task ==> process each task util finish all task)
    ----------------------------------------------*/
    proSeqMain_HangDoi: function (strHangDoi_Id) {
        var me = main_doc.ChuyenDuLieu;

        return new Promise(function (resolve, reject) {
            var obj_Task = {
                strHangDoi_Id: strHangDoi_Id,
                strTuKhoa: '',
                pageIndex: 1,
                pageSize: me.iThread_Queue,
            }
            edu.system.getList_XuLyNhiemVu(obj_Task, resolve, reject, "");

        }).then(function (objData) {
            if (objData.length > 0) {
                me.proSeqLoop_HangDoi(objData, me.proSeqItem_HangDoi, strHangDoi_Id).then(function () {
                    // all done here
                }, function (reason) {
                    // rejection happened
                    alert("Rejection in proSeqMain_HangDoi(): " + reason);
                });
            }
            else {
                return false;
            }
        });
    },
    proSeqLoop_HangDoi: function (obj, fun, strHangDoi_Id) {
        var index = 0;
        return new Promise(function (resolve, reject) {
            function next() {
                if (index < obj.length) {
                    fun(obj[index++], strHangDoi_Id).then(next, reject);
                } else {
                    resolve();
                }
            }
            next();
        });
    },
    proSeqItem_HangDoi: function (obj, strHangDoi_Id) {
        var me = main_doc.ChuyenDuLieu;
        me.countQueue++;
        var renderPlace_Progress = "probar_ChuyenDuLieu" + strHangDoi_Id
        return new Promise(function (resolve, reject) {
            var obj_Task = {
                strHangDoi_Id: strHangDoi_Id,
                strNhiemVu_Id: obj.ID//(n id)
            }
            edu.system.save_XuLyNhiemVu(obj_Task, resolve, reject, "");

        }).then(function (obj) {
            return new Promise(function (resolve, reject) {
                var obj_Task = {
                    strHangDoi_Id: strHangDoi_Id,
                }
                edu.system.getDetail_HangDoi(obj_Task, resolve, reject, "");

            }).then(function (obj) {
                //1. get info
                var iTongDuLieu = obj.iTongDuLieuCanThucHien;
                var iTongDuLieu_HoanThanh = obj.iTongDuLieuDaHoanThanh;
                //2. update progressbar
                var objProBar = {
                    items: iTongDuLieu,
                    completed: iTongDuLieu_HoanThanh,
                    renderPlace: renderPlace_Progress,
                };
                edu.system.updateProgressBar(objProBar);
                //3.loop
                if (me.countQueue == me.iThread_Queue) {
                    me.proSeqMain_HangDoi(strHangDoi_Id);
                    me.countQueue = 0;
                }
                //4. 
                if (iTongDuLieu == iTongDuLieu_HoanThanh) {
                    //4.1 --> update table
                    var obj_Queue = {
                        strLoaiNhiemVu: "CHUYENKETOANTUDONG" +  $("#dropNghiepVu_CDL").val()
                    }
                    edu.system.getList_HangDoi(obj_Queue, "", "", me.genHTML_HangDoi);
                    //4.2 --> show notify and hide action
                    $("#" + renderPlace_Progress).html("<span class='color-active italic'>Tiến trình thực hiện thành công!</span>");
                    $("#action_ChuyenDuLieu").hide();
                    me.getList_TinChi();
                    me.getList_NienChe();
                }
            });

        });
        //
    },
    /*----------------------------------------------
    --Author: nnthuong
    --Date of created: 24/08/2018
    --Discription: genHTML HangDoi
    ----------------------------------------------*/
    genHTML_HangDoi: function (data, iPager) {
        var me = main_doc.ChuyenDuLieu;

        me.genHistory_HangDoi(data, iPager);
        var obj = {};
        var html = "";
        var place = "#tblTaskBar_ChuyenDuLieu tbody";
        var strHangDoi_Id = "";
        var iTongDuLieu = 0;
        var iTongDuLieu_HoanThanh = 0;
        var count_HangDoi = 0;
        $(place).html("");

        if (data.length > 0) {
            for (var i = 0; i < data.length; i++) {
                strHangDoi_Id = data[i].ID;
                iTongDuLieu = edu.util.returnZero(data[i].TONGDULIEUCANTHUCHIEN);
                iTongDuLieu_HoanThanh = edu.util.returnZero(data[i].TONGDULIEUDAHOANTHANH);

                if (iTongDuLieu != iTongDuLieu_HoanThanh) {
                    //1. gen form contain taskbar
                    html = "";
                    html += '<tr>';
                    html += '<td class="">- Thanh tiến trình ' + (i + 1) + '</td>';
                    html += '<td class="td-right">';
                    html += '<div id="probar_ChuyenDuLieu' + strHangDoi_Id + '">';
                    html += '</div>';
                    html += '<div id="action_ChuyenDuLieu" class="pull-right">';
                    html += '<a class="btn btn-primary btnStart" id="start_hangdoi' + strHangDoi_Id + '"><i class="fa fa-play"></i> Bắt đầu</a>'
                    html += '</div>';
                    html += '</td>';
                    html += '</tr>';
                    $(place).append(html);
                    //2. gen taskbar
                    obj = {};
                    obj.items = iTongDuLieu;
                    obj.completed = iTongDuLieu_HoanThanh;
                    obj.renderPlace = "probar_ChuyenDuLieu" + strHangDoi_Id;
                    me.loadProgressBar(obj);
                }
                else {
                    count_HangDoi++;
                }
            }
            //.check exitance HangDoi
            if (count_HangDoi == data.length) {
                $(place).append("<tr><td colspan='2' class='color-warning italic'>Không có tiến trình nào cần xử lý!</td></tr>");
            }
        }

    },
    genHistory_HangDoi: function (data, iPager) {
        var me = this;
        var jsonForm = {
            strTable_Id: "tblHistory_ChuyenDuLieu",
            aaData: data,
            sort: true,
            colPos: {
                left: [1, 2],
                center: [0, 3, 4],
                fix: [0]
            },
            aoColumns: [
                {
                    "mDataProp": "NGUOITHUCHIEN_TENDAYDU"
                }
                , {
                    "mDataProp": "NGAYTAO_DD_MM_YYYY_HHMMSS"
                }
                , {
                    "mDataProp": "TONGDULIEUCANTHUCHIEN"
                }
                , {
                    "mDataProp": "TONGDULIEUDAHOANTHANH"
                }
                , {
                    "mDataProp": "TAICHINH_CACKHOANTHU_TEN"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        /*III. Callback*/
    },
    /*------------------------------------------
	--Discription: [2] ACCESS DB ==> Systemroot HeDaoTao/KhoaDaoTao/ChuongTrinhDaoTao
    --Author:
	-------------------------------------------*/
    getList_HeDaoTao: function () {
        var me = this;
        var obj_HeDT = {
            strHinhThucDaoTao_Id: "",
            strBacDaoTao_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 1000
        };
        edu.system.getList_HeDaoTao(obj_HeDT, "", "", me.cbGenCombo_HeDaoTao);
    },
    getList_KhoaDaoTao: function (strHeDaoTao_Id) {
        var me = this;
        var obj_KhoaDT = {
            strHeDaoTao_Id: strHeDaoTao_Id,
            strCoSoDaoTao_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 10000
        };
        if (!edu.util.checkValue(me.dtKhoaDaoTao)) {//call only one time
            edu.system.getList_KhoaDaoTao(obj_KhoaDT, "", "", me.cbGenCombo_KhoaDaoTao);
        }
        else {
            edu.util.objGetDataInData(strHeDaoTao_Id, me.dtKhoaDaoTao, "DAOTAO_HEDAOTAO_ID", me.cbGenCombo_KhoaDaoTao);
        }
    },
    getList_ThoiGianDaoTao: function () {
        var me = this;
        var strDAOTAO_Nam_Id = "";
        var strTuKhoa = "";
        var pageIndex = 1;
        var pageSize = 10000;


        var obj_list = {
            'action': 'CM_ThoiGianDaoTao/LayDSDAOTAO_ThoiGianDaoTao',
            'versionAPI': 'v1.0',

            'strDAOTAO_Nam_Id': strDAOTAO_Nam_Id,
            'strNguoiThucHien_Id': "",
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        }

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                    }
                    else {
                        dtResult = [];
                    }
                    me.loadToCombo_ThoiGianDaoTao(dtResult);
                }
                else {
                    edu.system.alert("CM_ThoiGianDaoTao.LayDanhSach_ThoiGianDaoTao: " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                edu.system.alert("CM_ThoiGianDaoTao.LayDanhSach_ThoiGianDaoTao (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_LoaiKhoan: function () {
        var me = this;

        var obj_list = {
            'action': 'TC_TinhTien/LayDSKhoanPhiTheoNghiepVu',
            'type': 'GET',
            'strNghiepVuApDung_Id': edu.util.getValById('dropNghiepVu_CDL'),
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                    }
                    else {
                        dtResult = [];
                    }
                    me.dtLoaiKhoan = dtResult;
                    me.cbGenCombo_KhoanThu(dtResult);
                }
                else {
                    edu.system.alert("T: " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                edu.system.alert("(er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_LopQuanLy: function (strKhoaDaoTao_Id, strToChucCT_Id) {
        var me = this;
        var obj_LopQL = {
            strCoSoDaoTao_Id: "",
            strKhoaDaoTao_Id: strKhoaDaoTao_Id,
            strNganh_Id: "",
            strLoaiLop_Id: "",
            strToChucCT_Id: strToChucCT_Id,
            strNguoiThucHien_Id: "",
            strTuKhoa: "",
            pageIndex: 1,
            pageSize: 10000
        };
        edu.system.getList_LopQuanLy(obj_LopQL, "", "", me.cbGenCombo_LopQuanLy);
    },
    getList_KeHoachDangKy: function () {
        var me = this;
        var obj_list = {
            'action': 'DKH_KeHoachDangKy/LayDSKeHoachTheoThoiGian',
            'type': 'GET',
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValById('dropThoiGianDaoTao_CDL'),
            'strNguoiThucHien_Id': edu.system.userId,
        };

        edu.system.beginLoading();
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    dtResult = data.Data;
                    me.cbGenCombo_KeHoachDangKy(dtResult);
                }
                else {
                    edu.system.alert(": " + data.Message, "w");
                }
                edu.system.endLoading();
            },
            error: function (er) {
                edu.system.endLoading();
                //edu.system.alert("TC_ThietLapThamSo_DanhMucLoaiKhoanThu.LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
	--Discription: [2] GEN HTML ==> HeDaoTao/KhoaDaoTao/ChuongTrinhDaoTao
	--ULR:  
	-------------------------------------------*/
    /*------------------------------------------
    --Discription: [2026-12-07] CMC - danh sach co so dao tao (Ha Noi / Ho Chi Minh) loc khi tinh phi / chuyen ke toan
    -------------------------------------------*/
    getList_CoSoDaoTao: function () {
        var me = this;
        var obj_list = { 'action': 'KHCT_CoSoDaoTao/LayDanhSach', 'type': 'GET', 'pageIndex': 1, 'pageSize': 10000 };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) me.cbGenCombo_CoSoDaoTao(data.Data);
                else console.log("KHCT_CoSoDaoTao/LayDanhSach: " + data.Message);
            },
            error: function (er) { console.log("KHCT_CoSoDaoTao/LayDanhSach (er): " + JSON.stringify(er)); },
            type: 'GET',
            action: obj_list.action,
            contentType: true,
            data: obj_list,
            fakedb: []
        }, false, false, false, null);
    },
    cbGenCombo_CoSoDaoTao: function (data) {
        var obj = {
            data: data,
            renderInfor: { id: "ID", parentId: "", name: "TEN", code: "", avatar: "" },
            renderPlace: ["dropCoSoDaoTao_CDL"],
            type: "",
            title: "Tất cả cơ sở đào tạo",
        };
        edu.system.loadToCombo_data(obj);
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
            renderPlace: ["dropHeDaoTao_CDL"],
            type: "",
            title: "Chọn hệ đào tạo",
        }
        edu.system.loadToCombo_data(obj);
    },
    cbGenCombo_KhoaDaoTao: function (data) {
        var me = this

        var obj = {
            data: data,
            renderInfor: {
                id: "ID",
                parentId: "",
                name: "TENKHOA",
                code: "",
                avatar: ""
            },
            renderPlace: ["dropKhoaDaoTao_CDL"],
            type: "",
            title: "Chọn khóa đào tạo",
        }
        edu.system.loadToCombo_data(obj);
    },
    loadToCombo_ThoiGianDaoTao: function (data) {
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
            renderPlace: ["dropThoiGianDaoTao_CDL"],
            type: "",
            title: "Chọn học kỳ",
        }
        edu.system.loadToCombo_data(obj);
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
            renderPlace: ["dropKhoanThu_CDL"],
            type: "",
            title: "Chọn khoản thu",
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
            renderPlace: ["dropLopQuanLy_CDL"],
            type: "",
            title: "Chọn lớp quản lý",
        }
        edu.system.loadToCombo_data(obj);
    },
    cbGenCombo_KeHoachDangKy: function (data) {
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
            renderPlace: ["dropKeHoachDangKy_TP"],
            type: "",
            title: "Chọn kế hoạch đăng ký",
        }
        edu.system.loadToCombo_data(obj);
    },
    /*------------------------------------------
	--Discription: [2] GEN HTML ==> HeDaoTao/KhoaDaoTao/ChuongTrinhDaoTao
	--ULR:  
	-------------------------------------------*/
    getList_TinChi: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'TC_TinhPhi_MH/DSA4BRIKJDUQNCAFIBUoLykRKSgeBQoeAik0IAoV',
            'func': 'PKG_TAICHINH_TINHPHI.LayDSKetQuaDaTinhPhi_DK_ChuaKT',
            'iM': edu.system.iM,
            // [2026-12-07] CMC: loc theo co so dao tao
            'strDaoTao_CoSoDaTao_Id': edu.util.getValById('dropCoSoDaoTao_CDL'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValCombo('dropThoiGianDaoTao_CDL'),
            'strHeDaoTao_Id': edu.util.getValById('dropHeDaoTao_CDL'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropKhoaDaoTao_CDL'),
            'strNghiepVuApDung_Id': edu.util.getValById('dropNghiepVu_CDL'),
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById('dropKhoanThu_CDL'),
            'strNguoiThucHien_Id': edu.system.userId,

        }

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.genTable_TinChi(data.Data, (data.Pager != undefined ? data.Pager : (data.Data ? data.Data.length : 0)));
                }
                else {
                    console.log(data.Message);
                }
            },
            error: function (er) { },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getDetail_TinChi: function (strQLSV_NguoiHoc_Id) {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'TC_KetQuaDaTinhPhi_NC/LayDanhSach',
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValCombo('dropThoiGianDaoTao_CDL'),
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById('dropKhoanThu_CDL'),
            'strNguoiThucHien_Id': edu.system.userId,
            'strNghiepVuApDung_Id': edu.util.getValById('dropNghiepVu_CDL'),

            'strChuongTrinh_Id': "",
            'strQLSV_NguoiHoc_Id': strQLSV_NguoiHoc_Id,
        }

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.genDeTail_TinChi(data.Data, data.Pager);
                }
                else {
                    console.log(data.Message);
                }
            },
            error: function (er) { },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_TinChi: function (data, iPager) {
        var me = this;
        $("#tblTinChi_ChuyenDuLieu_Tong").html(iPager);
        var strTable_Id = "tblTinChi_ChuyenDuLieu";
        var jsonForm = {
            strTable_Id: strTable_Id,
            aaData: data,
            colPos: {
                left: [1, 2, 5, 6, 7],
                center: [3, 4, 8, 9, 10, 11, 12, 13, 14, 15],
                fix: [0],
            },
            aoColumns: [
                {
                    "mRender": function (nRow, aData) {
                        return '<a title="Sửa" class="btnChiTiet" id="' + aData.QLSV_NGUOIHOC_ID + '" href="#">' + aData.QLSV_NGUOIHOC_MASO + '</a>';
                    }
                },
                {
                    "mDataP": "TEN",
                    "mRender": function (nRow, aData) {
                        return aData.QLSV_NGUOIHOC_HODEM + " " + aData.QLSV_NGUOIHOC_TEN;
                    }
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_NGAYSINH"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_TINHTRANG"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_LOP"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_CHUONGTRINH"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_KHOAHOC"
                },
                {
                    "mDataProp": "SOHOCPHAN"
                },
                {
                    "mDataProp": "SOTINCHI"
                },
                {
                    "mDataProp": "SOTIEN_HOCDI"
                },
                {
                    "mDataProp": "SOTIEN_HOCLAI"
                },
                {
                    "mDataProp": "SOTIEN_HOCNANGDIEM"
                },
                {
                    "mDataProp": "PHANTRAMMIEN"
                },
                {
                    "mDataProp": "SOTIENMIEN"
                },
                {
                    "mDataProp": "SOTIENPHAINOP"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable(strTable_Id, [8, 9, 10, 11, 12, 14, 15]);
        /*III. Callback*/
    },
    genDeTail_TinChi: function (data, iPager) {
        var me = this;
        var strTable_Id = "tblChiTiet";
        var jsonForm = {
            strTable_Id: strTable_Id,
            aaData: data,
            colPos: {
                left: [1, 2],
                center: [3, 4, 5, 6, 7, 8],
                fix: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "DAOTAO_HOCPHAN_MA"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TEN"
                },
                {
                    "mDataProp": "DAOTAO_HOCPHAN_TINCHI"
                },
                {
                    "mDataProp": "SOTIEN"
                },
                {
                    "mDataProp": "KIEUHOC_TEN"
                },
                {
                    "mDataProp": "PHANTRAMMIEN"
                },
                {
                    "mData": "SOTIENMIEN",
                    "mRender": function (nRow, aData) {
                        return parseInt(aData.SOTIEN) - parseInt(aData.SOTIENMIEN);
                    }
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable(strTable_Id, [4, 5, 7, 8]);
        /*III. Callback*/
    },
    /*------------------------------------------
	--Discription: [2] GEN HTML ==> HeDaoTao/KhoaDaoTao/ChuongTrinhDaoTao
	--ULR:  
	-------------------------------------------*/
    getList_NienChe: function () {
        var me = this;

        //--Edit
        var obj_list = {
            'action': 'TC_TinhPhi_MH/DSA4BRIKJDUQNCAFIBUoLykRKSgeDwIeAik0IAoV',
            'func': 'PKG_TAICHINH_TINHPHI.LayDSKetQuaDaTinhPhi_NC_ChuaKT',
            'iM': edu.system.iM,
            // [2026-12-07] CMC: loc theo co so dao tao
            'strDaoTao_CoSoDaTao_Id': edu.util.getValById('dropCoSoDaoTao_CDL'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.util.getValCombo('dropThoiGianDaoTao_CDL'),
            'strHeDaoTao_Id': edu.util.getValById('dropHeDaoTao_CDL'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropKhoaDaoTao_CDL'),
            'strNghiepVuApDung_Id': edu.util.getValById('dropNghiepVu_CDL'),
            'strTaiChinh_CacKhoanThu_Id': edu.util.getValById('dropKhoanThu_CDL'),
            'strNguoiThucHien_Id': edu.system.userId,

        }

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.genTable_NienChe(data.Data, (data.Pager != undefined ? data.Pager : (data.Data ? data.Data.length : 0)));
                }
                else {
                    console.log(data.Message);
                }
            },
            error: function (er) { },
            type: "GET",
            versionAPI: "v1.0",
            contentType: true,
            action: obj_list.action,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genTable_NienChe: function (data, iPager) {
        var me = this;
        $("#tblNienChe_ChuyenDuLieu_Tong").html(iPager);
        var strTable_Id = "tblNienChe_ChuyenDuLieu";
        var jsonForm = {
            strTable_Id: strTable_Id,
            aaData: data,
            colPos: {
                left: [1, 2, 5, 6, 7],
                center: [3, 4, 8, 9, 10, 11],
                fix: [0],
            },
            aoColumns: [
                {
                    "mDataProp": "QLSV_NGUOIHOC_MASO"
                },
                {
                    "mDataP": "TEN",
                    "mRender": function (nRow, aData) {
                        return aData.QLSV_NGUOIHOC_HODEM + " " + aData.QLSV_NGUOIHOC_TEN;
                    }
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_NGAYSINH"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_TINHTRANG"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_LOP"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_CHUONGTRINH"
                },
                {
                    "mDataProp": "QLSV_NGUOIHOC_KHOAHOC"
                },
                {
                    "mDataProp": "SOTIEN"
                },
                {
                    "mDataProp": "PHANTRAMMIEN"
                },
                {
                    "mDataProp": "SOTIENMIEN"
                },
                {
                    "mDataProp": "SOTIENPHAINOP"
                }
            ]
        };
        edu.system.loadToTable_data(jsonForm);
        edu.system.insertSumAfterTable(strTable_Id, [8, 10, 11]);
        /*III. Callback*/
    },
    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_TrangThaiSV: function () {
        var me = this;
        var obj_list = {
            'action': 'CM_DanhMucDuLieu/LayDanhSach',
            'versionAPI': 'v1.0',
            'strMaBangDanhMuc': 'QLSV.TRANGTHAI',
        }

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.genList_TrangThaiSV(data.Data);
                }
                else {
                    console.log(data.Message);
                }
            },
            error: function (er) { },
            type: "GET",
            action: obj_list.action,
            versionAPI: obj_list.versionAPI,
            contentType: true,
            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genList_TrangThaiSV: function (data) {
        var me = this;
        var row = '';
        row += '<div class="col-lg-3 checkbox-inline user-check-print">';
        row += '<input style="float: left; margin-right: 5px" type="checkbox" class="ckbDSTrangThaiSV_CKT_ALL" checked="checked"/>';
        row += '<span><b>Tất cả</b></p></span>';
        row += '</div>';
        for (var i = 0; i < data.length; i++) {
            var strcheck = "";
            //if (dataKhoanThu[i].TEN.includes('ọc phí') || dataKhoanThu[i].TEN.includes('inh phí')) strcheck = 'checked="checked"'
            row += '<div class="col-lg-3 checkbox-inline user-check-print">';
            row += '<input checked="checked" style="float: left; margin-right: 5px" type="checkbox" id="' + data[i].ID + '" class="ckbDSTrangThaiSV_CKT" title="' + data[i].TEN + '"' + strcheck + '/>';
            row += '<span><p>' + data[i].TEN + '</p></span>';
            row += '</div>';
        }
        $("#DSTrangThaiSV_CKT").html(row);
    },

    /*------------------------------------------
    --Discription: [0] GEN HTML ==> Systemroot
    --ULR: Modules
    -------------------------------------------*/
    getList_SinhVien: function (strDanhSach_Id) {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'TC_NguoiHoc_HoSo/LayDanhSach',
            'versionAPI': 'v1.0',
            'pageIndex': 1,
            'pageSize': 100000,
            'strChuongTrinh_Id': edu.util.getValById('dropSearch_ChuongTrinh_CDL'),
            'strKhoaDaoTao_Id': edu.util.getValById('dropKhoaDaoTao_CDL'),
            'strHeDaoTao_Id': edu.util.getValById('dropHeDaoTao_CDL'),
            'strLopHoc_Id': edu.util.getValById('dropLopQuanLy_CDL'),
            'strTuKhoa': edu.util.getValById('txtTuKhoa_Search').trim(),
            'strTrangThaiNguoiHoc_Id': edu.extend.getCheckedCheckBoxByClassName('ckbDSTrangThaiSV_CKT').toString(),
            'strQLSV_NguoiHoc_Id': "",
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtReRult = data.Data;
                    me.genTable_SinhVien(dtReRult, data.Pager);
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
    genTable_SinhVien: function (data, iPager) {
        var jsonForm = {
            strTable_Id: "tblSinhVien",
            aaData: data,
            colPos: {
                center: [0, 3]
                //right: [5]
            },
            aoColumns: [
                {
                    "mDataProp": "MASO"
                },
                {
                    "mData": "PHAMVIAPDUNG_TEN",
                    "mRender": function (nRow, aData) {
                        return edu.util.checkEmpty(aData.HODEM) + " " + edu.util.checkEmpty(aData.TEN);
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
        /*III. Callback*/
    },
}