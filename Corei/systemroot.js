/*----------------------------------------------
--Author: nxduong
--Phone: 0983029603
--Description:
--Date of created: 13/09/2016
--Updated by: nnthuong & tvhiep
--Date of updated: 06/06/2018
----------------------------------------------*/
// [AUTO-THU-VAI][early] Nếu tab mới mở để thủ vai SV mà URL còn hash cũ (do browser clone khi window.open) → replace URL sạch ngay, không cho bất cứ flow nào đọc hash cũ. Chạy sớm nhất khi script load.
(function () {
    try {
        if (typeof localStorage !== 'undefined' && localStorage.getItem('pendingThuVaiSV') && window.location.hash) {
            console.log('[AUTO-THU-VAI][early] có pending + hash =', window.location.hash, '→ location.replace URL sạch');
            window.location.replace(window.location.pathname + window.location.search);
        }
    } catch (ex) { console.error('[AUTO-THU-VAI][early] err', ex); }
})();
function systemroot() { }
systemroot.prototype = {
    userId: null,
    langId: null,
    rootPath: '',
    rootPathUpload: '',
    rootPathReport: '',
    folderAvatar: '',
    folderDoc: '',
    appId: '',
    browsername: '',
    clientIP: '',
    appCode: '',
    apiUrl: null,
    apiUrlTemp: null,
    ctPlacehoder: '',
    pageIndex_default: 1,
    pageSize_default: 10,
    button_adress: null,
    urllocal: '',
    combonode: '',
    treenode: '',
    icolumn: 0,
    arrId: [],
    arrMulFileUp: [],
    node_submenu: '',
    arrMenu_HasChild: [],
    dataCache: [],
    strChucNang_Id: '',
    dtChucNang: [],
    pathChucNang: '',
    // Cổng Help: {functionId} = ID chức năng; v=1 = giao diện cũ (bản _v2 gửi v=2). Để rỗng = giữ nút "?" cũ
    strHelpUrl: 'https://help.api-apis.com/mo?ma={functionId}&code={functionCode}&vaitro={roleCode}&v=1', // ID chức năng khác nhau giữa các trường → gửi thêm mã chức năng + mã vai trò đang đăng nhập
    tokenJWT: '',
    flag_alert: false,
    iSoLuong: 0,
    iGioiHanLuong: 10,
    flag_luong: false,
    arrtask: [],
    objLog: {},
    objApi: {},
    arrcheckcontent: [],
    arrStt: [],
    strhost: '',
    viMessageMap: {
        "du lieu khong hop le": "Dữ liệu không hợp lệ",
        "du lieu khong ton tai": "Dữ liệu không tồn tại",
        "thanh cong": "Thành công",
        "luu thanh cong": "Lưu thành công",
        "xoa thanh cong": "Xóa thành công",
        "loi he thong": "Lỗi hệ thống",
        "loi khi luu du lieu": "Lỗi khi lưu dữ liệu",
        "loi khi xoa du lieu": "Lỗi khi xóa dữ liệu",
        "khong co quyen": "Không có quyền",
        "khong co quyen truy cap": "Không có quyền truy cập",
        "khong co du lieu": "Không có dữ liệu",
        "khong tim thay du lieu": "Không tìm thấy dữ liệu",
        "vui long chon doi tuong": "Vui lòng chọn đối tượng",
        "vui long chon doi tuong?": "Vui lòng chọn đối tượng?",
        "vui long chon du lieu": "Vui lòng chọn dữ liệu",
        "ban co chac chan luu du lieu khong?": "Bạn có chắc chắn lưu dữ liệu không?",
        "ban co chac chan xoa du lieu khong?": "Bạn có chắc chắn xóa dữ liệu không?",
        "ban chua dang nhap": "Bạn chưa đăng nhập",
        "phien lam viec da het han": "Phiên làm việc đã hết hạn"
    },
    //Chỗ biến này chỉ dùng cho load bảng động
    strTempValue: 0,//Thay đổi dữ liệu sẽ lưu xuống db: trên giao diện nhập từng ô input trong bảng: onfocus sẽ gán temp, outfocus sẽ check với strTemp để lưu
    iLuuDon: 0,//Chia trường hợp lưu từng ô một hoặc có nút cập nhật trên cùng sẽ lưu toàn bộ nội dung bên trong bảng
    socket: null,
    arrLog: [],

    startApp: function () {
        var me = this;
        try {
            me["iM"] = "Azz";
            me["iShk"] = false;
            var check = localStorage.getItem("iShk");
            if (check == "true") me.iShk = true;

            var check = localStorage.getItem("strIM");
            if (check == "false") me.iM = "";

        } catch{

        }
        window.history.pushState("object or string", "Title", "/" + window.location.href.substring(window.location.href.indexOf('/') + 1).split("?")[0]);
        me.pagInfoRender_specialedition();
        //widow event
        window.addEventListener('offline', function (e) { me.alert(edu.constant.getting("LABLE", "OFFLINE")); });
        window.addEventListener('online', function (e) { me.alert(edu.constant.getting("LABLE", "ONLINE")); });
        me.ctPlacehoder = constant.setting.initsystem.content_placehoder;
        me.pageIndex = constant.setting.initsystem.page_index;
        me.pageSize = constant.setting.initsystem.page_size;

        $("#txtSearch_Fun").on("keyup", function () {
            var value = $(this).val().toLowerCase();
            $("#menu_vertical .treeview").filter(function () {
                $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
            }).css("color", "red");
        });
        //search html for Apps(modules) 
        $("#txtSearch_App").on("keyup", function () {
            var value = $(this).val().toLowerCase();
            $("#tblApp tbody tr").filter(function () {
                $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
            }).css("color", "red");
        });
        //get dtcache
        if (typeof Storage !== "undefined") {
            me.dataCache = me.getCache_LocalStore("dataCache");
        }
        $(document).delegate(".btnEdit", "click", function () {
            $(".myModalLabel").html('.. <i class="fa fa-pencil"></i> Chỉnh sửa - ');
            $(".btnOpenDelete").show();
            $(".zoneOpenNew").hide();
        });
        $(document).delegate(".btnAdd", "click", function () {
            $(".myModalLabel").html('<i class="fa fa-plus"></i> Thêm mới - ');
            $(".btnOpenDelete").hide();
            $(".zoneOpenNew").show();
        });
        $(document).delegate('input', 'keypress', function (e) {
            if (e.which == 13) {
                e.preventDefault();
            }
        });
        $(document).delegate('.btn', 'click', function (e) {
            var x = $(this);
            if (x.attr("data-toggle") == "dropdown") return;
            var point = this;
            this.classList.add("btn-lg");
            var obj = {
                id: point.id,
                name: x.attr("name"),
                title: x.attr("title"),
                class: point.classList.toString(),
                tenhienthi: point.innerHTML.trim()
            };
            x.attr("data-loading-text", "<i class='fa fa-spinner fa-spin '></i>");
            x.button('loading');
            setTimeout(function () { x.button('reset'); point.classList.remove("btn-lg") }, 1000);
            me.makeLog("BUTTON", JSON.stringify(obj));
        });
        $(document).delegate('#btnYes', 'click', function (e) {
            me.makeLog("CONFIRM", $("#lblConfirmContent").html());
        });
        $(document).keydown(function (event) {
            if (event.ctrlKey) {
                switch (event.which) {
                    case 81: me.showReportAndImportTable(); break;
                    case 71: me.showReportAndImportTable_User(); break;
                    case 188: me.showBaoCao(); break;
                    case 89: me.showAllId(); break;
                }
            }
        });

        $(document.body).on('show.bs.modal shown.bs.modal hide.bs.modal hidden.bs.modal', function () {
            $('body').css('padding-right', '0');
        });

        $("#tblApp").delegate('.ungdung', 'click', function (e) {
            var strId = this.id;
            var objUngDung = me.dtUngDung.find(e => e.ID === strId);
            me.setUngDung(objUngDung);
            $("#btnSileApp").trigger("click")
        });
        $(document).delegate(".refeshlogo", "click", function () {
            me.appId = "";
            sessionStorage.removeItem('strChucNang');
            sessionStorage.removeItem('strChucNang_Id');
            location.href="./index.aspx"
        });
        //async Upload
        //$(me.ctPlacehoder).append('<script src="' + me.rootPathUpload + '/Core/uploadfile.js?v=1.0.0.11"></script>');
        //$(me.ctPlacehoder).append('<script src="' + me.rootPathUpload + '/Core/uploadavatar.js?v=1.0.0.11"></script>');

        //async Node Chat async
        if (me.objApi.urlNode) {
            me["idemNode"] = 0;
            $(me.ctPlacehoder).append('<script async src="' + me.objApi.urlNode + '/socket.io/socket.io.js"></script>');
            setTimeout(function () { me.nodeChat(me.objApi.urlNode); }, 1000);
        }
        var strModal = '';
        strModal += '<div class="modal-content">';
        strModal += '<div class="modal-header">';
        strModal += '<button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span><span class="sr-only">Close</span></button>';
        strModal += '<h4 class="modal-title"><span class="myModalLabel1"><i class="fa fa-plus"></i></span> <span class="lang" key=""></span> </h4>';
        strModal += '</div>';
        strModal += '<div class="modal-body" id="modal_body"></div>';
        strModal += '<div class="modal-footer">';
        strModal += '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa-regular fa-xmark"></i> <span class="lang" key="">Đóng</span></button>';
        strModal += '</div>';
        strModal += '</div>';
        $(me.ctPlacehoder).after('<div class="modal fade" id="modalBaoCao" role="dialog" aria-labelledby="myModalLabel" aria-hidden="true"><div class="modal-dialog" style="width: ' + (window.screen.width - 40) + 'px">' + strModal + '</div></div>');

        
        //me.nodeChat(urlNode)
        //function check() {
        //    if(ty)
        //}
        $(document).delegate('.chkSystemSelectAll', 'click', function (e) {
            var point = this.parentNode.parentNode.parentNode.parentNode;
            if (point.nodeName == "TABLE") {
                edu.util.checkedAll_BgRow(this, { table_id: point.id });
            }
        });
        $(document).delegate(".btnReportAllInput", "click", function (e) {
            e.preventDefault();
            var strLoaiBaoCao = $(this).attr("name");
            var strTable_Id = strLoaiBaoCao.substring(15);
            me.reportAllTable_Input(strTable_Id);
        });
        $(document).delegate(".btnImportAllInput", "click", function (e) {
            e.preventDefault();
            me.showReportAndImportTable();
        });
        $(document).delegate(".btnImportWithProce", "click", function (e) {
            e.preventDefault();
            edu.system.showImportChungV2($(this).attr("title"), $(this).attr("name"));
        });
        
        // [2026-11-27] Tu lam moi khi co ban moi:
        //  - Config.js doi (deploy ban moi) -> tai lai ca trang; man html dang mo doi -> nap lai noi dung man.
        //  - Kiem tra moi 5 phut va moi khi quay lai tab. So sanh NOI DUNG (truoc day chi so do dai, va
        //    vong lap 5 phut bi comment nen chi chay 1 lan).
        //  - Khong tai lai khi nguoi dung dang thao tac tren tab: danh dau, cho ho chuyen tab roi quay lai.
        setTimeout(function () {
            // [2026-12-11] Chay ca trang http (truoc chi https -> truong http khong tu tai lai, het token sau 2 ngay); chi bo qua may dev.
            if (/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return;
            me["isActive"] = !document.hidden;
            me.versionMainJS();
            document.addEventListener("visibilitychange", function () {
                me["isActive"] = !document.hidden;
                if (document.hidden) return;
                me.kiemTraTaiLaiHangNgay(); // [2026-11-27] mo qua 24 gio -> tai lai lay token moi
                if (me["canTaiLaiTrang"]) { location.reload(); return; }
                if (me["canTaiLaiHtml"] && me.urlPage) {
                    me["canTaiLaiHtml"] = false;
                    me.loadPage($(me.ctPlacehoder), me.urlPage, null, null, me.appCode);
                }
                me.versionMainJS();
                me.versionPageJS(); // [2026-12-11] quay lai tab: kiem tra ca man html dang mo
            });
            me["iMoTrangLuc"] = Date.now();
            (function kiemTraDinhKy() {
                setTimeout(function () {
                    me.kiemTraTaiLaiHangNgay();
                    me.versionMainJS();
                    kiemTraDinhKy();
                }, 60000); // [2026-12-11] 5 phut -> 1 phut
            })();
        }, 1000);
        $(document).delegate(".btnEdit_MauBaoCao", "click", function (e) {
            e.preventDefault();
            var strBaoCao_Id = this.id;
            me["strMauBaoCao_Id"] = strBaoCao_Id;
            var data = me.dtMauBaoCao.find(e => e.ID == strBaoCao_Id);

            var html = '<div class="row">';
            html += '<div class="pull-left" style="padding-bottom: 5px">';
            html += '<a id="btnDownload_MauFileBaoCao" href="' + me.strhost + data.SUAFILEBAOCAO + '" class="btn btn-default"><i class="fa fa-cloud-download"></i> Tải mẫu chuẩn</a>';
            html += '</div>';
            html += '<div class="pull-right" style="padding-bottom: 5px">';
            html += '<a class="btn btn-primary btnAdd" id="btnAdd_MauFileBaoCao" href="#"><i class="fa fa-plus"></i> Thêm mới</a>';
            html += '<a id="btnDelete_MauFileBaoCao" class="btn btn-default"><i class="fa fa-trash"></i> Xóa</a>';
            html += '</div>';

            //html += '<div class="col-sm-3 item-search">Danh sách mẫu báo cáo<ul>'
            //me.dtMauBaoCao.forEach((e, i) => {
            //    if (!e.SUAFILEBAOCAO) return;
            //    html += '<li class="btnBaoCao"  id="' + e.ID +'"><a   href="#"> ' + (i + 1) + '. ' + e.MAUIMPORT_TENFILEMAU + ' </a></li>';
            //})
            //html += '</ul></div>'

            html += '<div class="col-sm-12 item-search">'
            html += '<table id="tblMauBaoCao" class="table table-hover table-bordered table-noborder">';
            html += '<thead>';
            html += '<th>Stt</th>';
            html += '<th>Tên báo cáo</th>';
            html += '<th>Tải báo cáo</th>';
            html += '<th>Tải mẫu</th>';
            html += '<th class="td-fixed td-center">Sửa</th>';
            html += '<th class="td-center td-fixed"><input type="checkbox" class="chkSystemSelectAll"></th>';
            html += '</thead>';
            html += '<tbody></tbody>';
            html += '</table>'
            html += '</div>'

            html += '</div>';

            $("#modalBaoCao #modal_body").html(html)
            $("#modalBaoCao").modal("show");
            
            me.getList_MauFileBaoCao();
            $("#modalBaoCao .myModalLabel1").html('<i class="fa fa-plus"></i></span> <span class="lang" key="">Báo cáo - ' + data.MAUIMPORT_TEN + '</span>')
            $("#modalBaoCao").delegate(".btnBaoCao", "click", function () {
                var strId = this.id;
                me["strMauBaoCao_Id"] = strId;
                var data = me.dtMauBaoCao.find(e => e.ID == strId);
                me.getList_MauFileBaoCao();
            });

            $("#tblMauBaoCao").delegate(".btnEdit", "click", function () {
                var strId = this.id;
                var data = me.dtMauFileBaoCao.find(e => e.ID == strId);
                me["strMauFileBaoCao_Id"] = data.ID;
                edu.util.viewValById("txtTenHienThiMauBaoCao", data.TENHIENTHI);
                edu.util.viewValById("dropSearch_BangA", data.TEN);
                $("#modalMauBaoCao").modal("show");
                if (data.DUONGDAN) {
                    edu.util.viewValById("importToCheck", data.DUONGDAN);
                    $("#zoneFileDinhKemimportToCheck").html('<ul class="mailbox-attachments"><li><span class="mailbox-attachment-icon"><i style="color: green" class="fa fa-file-excel-o"></i><a style="left: 0px; top: 0px; z-index: 99999999999;" class="btn btn-default btn-xs pull-right btnDeleteFileUpimportToCheck" name="importToCheck" href="#"><i class="fa fa-times-circle"></i></a></span><div class="mailbox-attachment-info"><div class="mailbox-attachment-name" href="#" style="text-overflow: ellipsis; overflow: hidden;height: 20px; display: inline - block;white-space: nowrap;"></div></div></li><div></div></ul>')

                }
            });
            $("#tblMauBaoCao").delegate(".btnDownLoadBaoCao", "click", function () {
                var strId = this.id;
                var dataBC = me.dtMauBaoCao.find(e => e.ID == me.strMauBaoCao_Id);

                var data = me.dtMauFileBaoCao.find(e => e.ID == strId);
                var strMauBaoCao = dataBC.MAUIMPORT_MA;
                var strDuongDan = dataBC.MAUIMPORT_DUONGDAN;
                var strDuongDanFileBaoCao = data.DUONGDAN;
                me.report(strMauBaoCao, strDuongDan, me.callbackBaoCao, null, null, null, function (addKeyValue) {
                    addKeyValue("strDuongDanFileBaoCao", strDuongDanFileBaoCao);
                    addKeyValue("BAOCAO_NGUOIDUNG_TEMPLATE_ID", strId);
                });
            });
            //$("#tblMauBaoCao").delegate(".btnDownLoadMau", "click", function () {
            //    var strId = this.id;
            //    var strDuongDanFileBaoCao = $(this).attr("name");
            //    location.href = strDuongDanFileBaoCao;
            //});
            $("#btnAdd_MauFileBaoCao").click(function () {
                var data = {};
                me["strMauFileBaoCao_Id"] = data.ID;
                edu.util.viewValById("txtTenHienThiMauBaoCao", data.TENHIENTHI);
                edu.util.viewValById("dropSearch_BangA", data.TEN);
                $("#modalMauBaoCao").modal("show");
                $("#zoneFileDinhKemimportToCheck").html('');
            });

            $("#btnDelete_MauFileBaoCao").click(function () {
                var arrChecked_Id = edu.util.getArrCheckedIds("tblMauBaoCao", "checkX");
                if (arrChecked_Id.length == 0) {
                    edu.system.alert("Vui lòng chọn đối tượng cần xóa?");
                    return;
                }
                edu.system.confirm("Bạn có chắc chắn xóa dữ liệu không?");
                $("#btnYes").click(function (e) {
                    edu.system.alert('<div id="zoneprocessXXXX"></div>');
                    edu.system.genHTML_Progress("zoneprocessXXXX", arrChecked_Id.length);
                    for (var i = 0; i < arrChecked_Id.length; i++) {
                        me.delete_MauFileBaoCao(arrChecked_Id[i]);
                    }
                });
            });
            $("#btnDownload_MauFileBaoCao").click(function () {
                var data = me.dtMauBaoCao.find(e => e.ID == me.strMauBaoCao_Id);
            });

            if ($("#modalMauBaoCao").length == 0) {
                
                
                var strModal = '';
                strModal += '<div class="modal-content">';
                strModal += '<div class="modal-header">';
                strModal += '<button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span><span class="sr-only">Close</span></button>';
                strModal += '<h4 class="modal-title"><span class="myModalLabel"><i class="fa fa-plus"></i></span> <span class="lang" key=""> Mẫu Báo cáo</span> </h4>';
                strModal += '</div>';
                strModal += '<div class="modal-body">';

                strModal += '<div class="row">';
                strModal += '<div class="col-sm-3">';
                strModal += '<label style="font-weight: normal"><span class="lang" key="">Tên hiển thị</span></label>';
                strModal += '</div>';
                strModal += '<div class="col-sm-9">';
                strModal += '<input type="text" id="txtTenHienThiMauBaoCao" class="form-control" />';
                strModal += '</div>';
                strModal += '<div class="clear"></div>';
                strModal += '</div>';
                strModal += '<div class="row">';
                strModal += '<div class="col-sm-3">';
                strModal += '<label style="font-weight: normal"><span class="lang" key="">Upload file</span></label>';
                strModal += '</div>';
                strModal += '<div class="col-sm-9">';
                strModal += '<div id="importToCheck"></div>';
                strModal += '</div>';
                strModal += '<div class="clear"></div>';
                strModal += '</div>';
                strModal += '<div class="row">';
                strModal += '<div class="col-sm-3">';
                strModal += '<label style="font-weight: normal"><span class="lang" key="">Sheet</span></label>';
                strModal += '</div>';
                strModal += '<div class="col-sm-9">';
                strModal += '<select id="dropSearch_BangA" class="select-opt" style="width: 100% !important"></select>';
                strModal += '</div>';
                strModal += '<div class="clear"></div>';
                strModal += '</div>';

                strModal += '</div>';
                strModal += '<div class="modal-footer">';
                strModal += '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle-o"></i> <span class="lang" key="">Đóng</span></button>';
                strModal += '<a class="submit btn btn-primary" id="btnSave_MauFileBaoCao"><i class="fa fa-check-circle"></i><span class="lang" key=""> Lưu</span></a>';
                strModal += '</div>';
                strModal += '</div>';
                $(me.ctPlacehoder).parent().append('<div class="modal fade" id="modalMauBaoCao" role="dialog" aria-labelledby="myModalLabel" aria-hidden="true"><div class="modal-dialog">' + strModal + '</div></div>');

                edu.system.uploadImport(["importToCheck"], me.getList_DataImport);

                $("#btnSave_MauFileBaoCao").click(function () {
                    me.save_MauFileBaoCao();
                });
            }
        });

        me.getIp();
    },
    versionPageJS: function () {
        var me = this;
        if (!me.urlPage) return;
        var strUrlDangKiem = me.urlPage;
        jQuery.ajax({
            url: me.rootPath + "/" + me.appCode + me.urlPage + "?v=" + edu.util.uuid(),
            type: "GET",
            dataType: "html",
            cache: false
        }).done(function (responseText) {
            if (strUrlDangKiem !== me.urlPage) return; // nguoi dung da chuyen man khac
            var bKhac = (me["urlPageText"] !== undefined) ? (responseText !== me["urlPageText"]) : (responseText.length != me.urlPageLength);
            if (!bKhac) return;
            if (document.hidden) {
                me.loadPage($(me.ctPlacehoder), me.urlPage, null, null, me.appCode);
            } else {
                me["canTaiLaiHtml"] = true; // nap lai khi nguoi dung quay lai tab, tranh mat du lieu dang nhap
            }
        });
    },
    versionMainJS: function () {
        var me = this;
        jQuery.ajax({
            url: "Config.js?v=" + edu.util.uuid(),
            type: "GET",
            dataType: "html",
            cache: false
        }).done(function (responseText) {
            if (me["versionJSText"] === undefined) { me["versionJSText"] = responseText; return; }
            if (responseText === me["versionJSText"]) return;
            if (document.hidden) location.reload();
            else me["canTaiLaiTrang"] = true; // tai lai khi nguoi dung quay lai tab
        });
    },
    /*----------------------------------------------
    -- [2026-11-27] Moi ngay tu tai lai trang 1 lan de lay token moi (token han 2 ngay, index.aspx sinh token moi moi lan tai).
    -- Trang mo qua 24 gio: tab dang an thi tai lai ngay; dang xem thi chi danh dau, tai lai khi nguoi dung quay lai tab
    -- (khong mat du lieu dang nhap).
    ----------------------------------------------*/
    kiemTraTaiLaiHangNgay: function () {
        var me = this;
        if (!me["iMoTrangLuc"]) me["iMoTrangLuc"] = Date.now();
        if (Date.now() - me["iMoTrangLuc"] < 86400000) return;
        if (document.hidden) location.reload();
        else me["canTaiLaiTrang"] = true;
    },
    /*----------------------------------------------
    -- [2026-11-27] Ten ham de hien trong thong bao loi.
    -- Action _MH dang "Controller_MH/<ma>", ma = AE(tenHam, "A") roi doi "=" cuoi thanh "P" (RoseTool sinh)
    -- -> giai nguoc ra "Controller_MH/TenHam" de nguoi doc biet loi o ham nao. Action thuong tra nguyen.
    ----------------------------------------------*/
    tenHam: function (strAction) {
        var a = String(strAction || ""), i = a.indexOf("/");
        if (i < 0 || !/_MH$/i.test(a.substring(0, i)) || typeof AD !== "function") return a;
        var ma = a.substring(i + 1);
        var arrThu = [ma.replace(/PP$/, "==").replace(/([^P=])P$/, "$1="), ma];
        for (var k = 0; k < arrThu.length; k++) {
            try {
                var t = AD(arrThu[k], "A");
                if (/^[A-Za-z_]\w*$/.test(t)) return a.substring(0, i) + "/" + t;
            } catch (e) { }
        }
        return a;
    },
    /*----------------------------------------------
    -- [2026-11-27] API tra 401 (token het han / bi thu hoi): tai lai trang de lay token moi tu phien dang nhap.
    -- Chong lap: neu vua tai lai trong 2 phut ma van 401 thi phien that su het han -> bao va dang xuat.
    ----------------------------------------------*/
    xuLy401: function () {
        var me = this;
        if (me["dangXuLy401"]) return;
        me["dangXuLy401"] = true;
        var strKey = "edu401TaiLaiLuc", iNow = Date.now(), iLast = 0;
        try { iLast = parseInt(sessionStorage.getItem(strKey) || "0", 10) || 0; } catch (e) { }
        if (iNow - iLast > 120000) {
            try { sessionStorage.setItem(strKey, String(iNow)); } catch (e) { }
            location.reload();
            return;
        }
        try { sessionStorage.removeItem(strKey); } catch (e) { }
        alert("Tài khoản đã đăng nhập ở nơi khác hoặc phiên đăng nhập đã hết hạn. Hãy đăng nhập lại!");
        location.href = "Logout.aspx";
    },
    randomInt: function (len, charSet) {
        charSet = charSet || '0123456789';
        var randomString = '';
        for (var i = 0; i < len; i++) {
            var randomPoz = Math.floor(Math.random() * charSet.length);
            randomString += charSet.substring(randomPoz, randomPoz + 1);
        }
        return randomString;
    },
    setSessionUser: function () {

    },
    // Chon dropdownParent cho select2 theo ngu canh cua the select:
    // - Nam trong modal: phai gan vao chinh modal do. Neu gan vao body, popup nam ngoai
    //   DOM cua modal nen Bootstrap enforceFocus se keo focus tra ve modal => o tim kiem
    //   cua select2 khong giu duoc focus, go phim khong an.
    // - Ngoai modal: gan vao body de popup khong bi clip boi container cha
    //   co overflow/stacking context (bug dropdown bi an sau row ke tiep trong form).
    getSelect2Parent: function (el) {
        var $parent = $(el).closest(".modal-content");
        if (!$parent.length) $parent = $(el).closest(".modal");
        return $parent.length ? $parent : $(document.body);
    },
    page_load: function () {
        var me = this;
        $(".select-opt").each(function () {
            $(this).select2({ dropdownParent: me.getSelect2Parent(this) });
        });
        $(".select-opt-img").each(function () {
            $(this).select2({
                templateResult: me.formatState,
                dropdownParent: me.getSelect2Parent(this)
            });
        });
        //$(document).delegate('.input-datepicker', 'blur', function () {
        //    var point = this;
        //    var strdate = point.value;
        //    if (!edu.util.dateValid(point.value)) {
        //        point.value = "";
        //        point.placeholder = "dd/mm/yyyy";
        //    }
        //});
        edu.util.resetchkSelect();
        //me.getList_HangDoi({}, "", "", "");
        //me.getList_NgonNgu();
        //reset all alert
        $("#alert").html('');
        $(".modal-backdrop").remove();
        /*Start Cấu hình curency*/
        $('[data-ax5formatter]').ax5formatter();
        $(document).delegate('input', 'keypress', function (e) {
            if (e.which == 13) {
                e.preventDefault();
            }
        });
        me.pickerdate();


    },
    /*
     *************************************************************************
     ********* orde: [1] *****************************************************
     ********* name: KHOI HAM XU LY CHUNG ************************************
     ********* disc: *********************************************************
     *************************************************************************
    */
    makeRequest: function (params, inc_user, inc_code, inc_lang, container, urlService, block) {
        var op = params;
        var me = this;
        //1. checking...
        var onSuccess = function () { };
        if (op.hasOwnProperty('success')) {
            if (typeof op.success === 'function') {
                onSuccess = op.success;
            }
        }
        //2. checking...
        var onError = function () { };
        if (op.hasOwnProperty('error')) {
            if (typeof op.error === 'function') {
                onError = op.error;
            }
        }
        if (block != true) {
            if (me.iSoLuong > me.iGioiHanLuong || me.flag_luong == true) {
                if (me.arrtask.indexOf(params) !== 0) me.arrtask.push(params);
                if (me.flag_luong == false) me.fixThreading();
                return;
            }
        }
        var dataPost = op.data;
        var strtokenJWT = 'Bearer ' + me.tokenJWT;
        //7. check API version
        var strKeySwitch = op.action.substring(0, op.action.indexOf("_"));
        var strUrl = me.apiUrlTemp + me.objApi[strKeySwitch] + '/' + op.action;
        if (me.objApi[strKeySwitch].indexOf("http") === 0) {
            strUrl = me.objApi[strKeySwitch] + '/' + op.action;
            //strtokenJWT = undefined;
        }
        me.iSoLuong++;
        if (me.iSoLuong == 1) document.getElementById('overlay').style.display = "";
        if (!dataPost.strChucNang_Id) dataPost["strChucNang_Id"] = edu.system.strChucNang_Id;
        if (!dataPost.strNguoiThucHien_Id) dataPost["strNguoiThucHien_Id"] = edu.system.userId;
        if (!dataPost.strVaiTroDangNhap_Id) dataPost["strVaiTroDangNhap_Id"] = edu.system.appId;
        if (!dataPost.strChucNangHeThong_Id) dataPost["strChucNangHeThong_Id"] = edu.system.strChucNang_Id;
        //AzzMH
        let dtShow = dataPost;
        if (dataPost.iM) {
            op.type = "POST";
            let keycheck = op.action.substring(op.action.indexOf("/") + 1);
            dataPost = { 'A': AE(JSON.stringify(dataPost), keycheck) };
            try{
                if(dtShow.func){
                    iViTri = dtShow.func.indexOf(".");
                    if(iViTri>0){
                        let check = dtShow.func.substring(iViTri+1);
                        check = AE(check, "A").replace(/=/g, 'P');
                        if(check != keycheck) dtShow["fund"] = "Sai hàm";
                    }
                }
            }catch{}
        }
        $.ajax({
            type: op.type,
            crossDomain: true,
            url: strUrl,
            headers: { 'Authorization': strtokenJWT },
            data: dataPost,
            cache: false,
            dataType: op.dataType || constant.setting.method.DATA_TYPE,
            contentType: op.contentType2,
            success: function (d, s, x) {
                me.iSoLuong--;
                if (me.iSoLuong == 0) {
                    //document.getElementById('overlay').style.display = "none";
                    $("#overlay").hide();
                    if (me["CheckDangNhap"]) {
                        me.xuLy401();
                    }
                }
                var result = d;
                if (result) {
                    try {
                        if (result.Data && result.Data.B) {
                            let dtA = AD(result.Data.B, op.data.iM);
                            result.Data = JSON.parse(dtA);
                            onSuccess(result);

                        } else {
                            onSuccess(result);
                        }
                        // Log mọi request/response — TẮT theo yêu cầu 11/09/2026.
                        // Bật lại: bỏ comment 3 dòng dưới (điều kiện gốc giữ nguyên,
                        // gồm localStorage "iShk" = "true" và IP 14.232.210.131).
                        if ((me["iShk"] || me.clientIP =="14.232.210.131") && dtShow.iM) {
                            dtShow["data"] = result;
                            console.log(dtShow)
                        }
                    } catch (ex) {
                        onSuccess(result);
                    }
                }

            },
            error: function (x, t, m) {
                me.iSoLuong--;
                try {
                    var logLoi = Object.assign({ ham: (dtShow && dtShow.func) || op.func || op.action, url: String(strUrl || "").split("?")[0], kieu: op.type, loiJq: t }, JSON.parse(JSON.stringify(x)));
                    me.makeLog("ERRORAPI", JSON.stringify(logLoi));
                } catch (e) { } // [2026-12-02] goi API loi -> ghi log ERRORAPI (bang logError tren SystemCall)
                if (x.status === 401) {
                    me["CheckDangNhap"] = true;
                    me.xuLy401(); // [2026-11-27] tai lai trang lay token moi
                }
                if (me.iSoLuong == 0) {
                    //document.getElementById('overlay').style.display = "none";
                    $("#overlay").hide();
                }

                onError(x);
            },
            complete: function (x, t, m) {


                if (op.hasOwnProperty('complete')) {
                    if (typeof op.complete == 'function') {
                        op.complete(x, t);
                    }
                }
            },
            async: op.async,
            timeout: op.timeout !== undefined ? op.timeout : 3000000
        });
        if (op.type === "POST") me.makeLog("POST", JSON.stringify(dataPost), strUrl);
    },
    makeLog: function (strHanhDong, strMoTa, strUrl) {
        var me = this;
        switch (strHanhDong) {
            case "VAOCHUCNANG": {
                if (me.socket) {
                    me.socket.emit("client-vao-chucnang", { strChucNang_Id: me.strChucNang_Id, strDuongDanFile: strMoTa });
                }
            }; break;
        }
        if (strHanhDong == "POST") {
            /* log tham so API 
            console.log(strUrl)
            strMoTa = JSON.parse(strMoTa);
            delete strMoTa["action"];
            delete strMoTa["strChucNang_Id"];
            var z = "";
            for (var x in strMoTa) {
                 z+="\n"+x;
            }
            console.log(z);
            strMoTa = JSON.stringify(strMoTa);
            strMoTa = strMoTa.replace(/,/g, ',\n\t');
            strMoTa = strMoTa.replace(/{/g, '{\n\t');
            strMoTa = strMoTa.replace(/}/g, '\n}');
            console.log(strMoTa)
            */
        }

        $.ajax({
            type: "POST",
            crossDomain: true,
            url: me.objApi.urlNode + "/LuuCacThongTinHoatDong",
            dataType: constant.setting.method.DATA_TYPE,
            contentType: 'application/json',
            data: JSON.stringify({
                'strDonVi': me.objApi.DonVi,
                'strChucNang_Id': me.strChucNang_Id,
                'strUngDung_Id': me.appId,
                'strNguoiDung_Id': me.userId,
                'strHoatDong': strHanhDong,
                'strDiaChiMayTramTruyCap': me.clientIP,//me.objLog.myip,
                'strTrinhDuyetSuDungTruyCap': me.browsername,//me.objLog.brower,
                'strTaiKhoanDangNhap': '',
                'strThoiGianMayTram': '',
                'strTenThietBi': navigator.userAgent,
                'strMoTa': strMoTa,
            }),
            cache: false,
        });
    },

    fixThreading: function () {
        var me = this;
        rnBlock();
        me.flag_luong = true;

        function rnBlock() {
            while (me.arrtask.length > 0) {
                if (me.iSoLuong < me.iGioiHanLuong) {
                    var dtTemp = me.arrtask.shift();
                    me.makeRequest(dtTemp, false, false, null, null, "", true);
                }
                else {
                    setTimeout(function () {
                        console.log('waiting thread');
                        rnBlock();
                    }, 200);
                    return;
                }
            }
            me.flag_luong = false;
        }
    },
    /*
    -- author:
    -- discription: loading global
    -- date: 
    */
    beginLoading: function () {
        //document.getElementById('overlay').style.display = "";
    },
    endLoading: function () {
        //document.getElementById('overlay').style.display = "none";
    },
    beginLoadings: function () {
        document.getElementById('overlay').style.display = "";
    },
    endLoadings: function () {
        document.getElementById('overlay').style.display = "none";
    },
    /*
    -- author:
    -- discription:  Hiển thị loadding khi click button
    -- date: 
    */
    buttonLoading: function (iTimeOut) {
        var me = this;
        if (iTimeOut == undefined) iTimeOut = 10000;
        $('.btnwaitsucces').on('click', function () {
            var x = $(this);
            if (me.button_adress) {
                me.button_adress.button('reset');
            }
            me.button_adress = x;
            this.classList.add("btn-lg");
            x.attr("data-loading-text", "<i class='fa fa-spinner fa-spin '></i> Đang gửi");
            x.button('loading');
            setTimeout(function () { me.button_adress.button('reset'); }, iTimeOut);
        });
    },
    buttonEndLoading: function () {
        if (this.button_adress) this.button_adress.button('reset');
    },
    /*
    -- author: 
    -- discription: load html page
    -- date: 
    */
    initMain: function (strDisplayedPath, strRootPath, strChucNang_Id) {
        var me = this;
        console.log('[AUTO-THU-VAI][initMain] call — strDisplayedPath =', strDisplayedPath, '| strRootPath =', strRootPath, '| strChucNang_Id =', strChucNang_Id, '| pending =', localStorage.getItem('pendingThuVaiSV'));
        console.trace('[AUTO-THU-VAI][initMain] stack');
        if (!strChucNang_Id) {
            var temp = me.dtChucNang.find(e => e.DUONGDANFILE == strRootPath);
            if (temp) strChucNang_Id = temp.ID;
            else strChucNang_Id = "";
        }
        if (strRootPath && strRootPath.indexOf('http') == 0) {
            window.open(strRootPath, "_blank");
        }
        if (window.innerWidth < 737) {
            $(".sidebar-toggle").trigger('click');
        }
        me.strChucNang_Id = strChucNang_Id;
        var objChucNang = me.dtChucNang.find(e => e.ID === strChucNang_Id);
        if (objChucNang) {
            me.appCode = objChucNang.MAUNGDUNG;
            me.rootPathReport = objChucNang.TENFILEDINHKEM;
            sessionStorage.setItem("strChucNang_Id", objChucNang.ID);
            let strTenAnh = objChucNang.TENANH ? objChucNang.TENANH.trim() : "";
            // Cổng sinh viên (Bootstrap 5) luôn về index.aspx, bất kể icon — xem Core/systemroot.js initMain (16/11).
            var isCongSinhVien = objChucNang.MAUNGDUNG === 'ApisCongSinhVien';
            if (objChucNang.DUONGDANFILE && (isCongSinhVien || !strTenAnh || strTenAnh.indexOf('fa ') != 0)) {
                location.href = "./index.aspx"
            }
            //$("#sidebar-menu .active").removeClass('active');
            //if (objChucNang.CHUCNANGCHA_ID) {
            //    document.getElementById("chucnang" + strChucNang_Id).classList.add("active");
            //    document.getElementById("chucnang" + objChucNang.CHUCNANGCHA_ID).parentNode.classList.add("active");
            //}
            //else {
            //    document.getElementById("chucnang" + strChucNang_Id).parentNode.classList.add("active");
            //}
            //sessionStorage.setItem("strChucNang_Id", objChucNang.ID);
        }
        $(window).scrollTop(1);
        me.pageIndex_default = 1;
        me.pageSize_default = 10;
        me.iGioiHanLuong = 10;
        var m = "";
        if (strRootPath == undefined || strRootPath == null) {
            strRootPath = localStorage.strRootPath;
        }
        if (strDisplayedPath == undefined || strDisplayedPath == null) {
            var hash = window.location.hash, hashArr = hash.split('/'), params = [];

            if (hashArr.length > 1) {
                for (var i = 0; i < hashArr.length; i++) {
                    params.push(hashArr[i]);
                }
            }
            if (params != undefined && params != "") {
                m = params[0];
            }
            else {
                m = "#" + window.location.hash.substr(1);
            }
        }
        else {
            m = strDisplayedPath;
        }
        var path = m;
        location.href = path;
        if (typeof (Storage) !== "undefined") {
            if (strRootPath != undefined || strRootPath != null) {
                try {
                    localStorage.setItem("strRootPath", strRootPath);

                } catch (ex) {
                    localStorage.clear();
                }
            }
        }
        me.loadFunctionPath(strRootPath);
    },
    checkPermissionByUser: function (userName, strDisplayedPath, strRootPath) {
        var me = this;
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.init(FunctionUrl);
                }
                else {
                    $(me.ctPlacehoder).html("");
                    $(me.ctPlacehoder).html("<div class='IMSNotesWrapper'>Bạn không có quyền truy cập chức năng này!</div>");
                }
            },
            error: function (er) {
                $(me.ctPlacehoder).html("");
                $(me.ctPlacehoder).html("<div class='IMSNotesWrapper'>Bạn không có quyền truy cập chức năng này!</div>");
            },
            action: 'NguoiDung/checkPermissionByUser',
            data: {
                'userName': userName,
                'functionPath': strDisplayedPath
            },
            fakedb: [
            ]
        }, false, false, false, null);
    },
    loadFunctionPath: function (strRootPath) {
        var me = this;
        var main_place = me.ctPlacehoder;
        var urlPage = strRootPath;
        //do
        $(main_place).html("");
        if (main_place == null || main_place == "" || main_place == undefined) {
            main_place = constant.setting.initsystem.content_placehoder;
        }
        if (urlPage != null && urlPage != "") {
            //$(main_place).fadeOut('slow').load(strRootPath).fadeIn('slow', );
            me.loadPage($(main_place), strRootPath, function () {
                //check existance path
                if ($(main_place).children("div").length <= 0) {
                    console.log("Không tìm thấy đường dẫn trang: " + strRootPath);
                    return false;
                }
            });
            // $(main_place).fadeOut('slow').load(strRootPath).fadeIn('slow', function () {
            //     //check existance path
            //     if ($(main_place).children("div").length <= 0) {
            //         console.log("Không tìm thấy đường dẫn trang: " + strRootPath);
            //         return false;
            //     }
            // });

        }
        else {
            $(main_place).html("<div class='IMSNotesWrapper'>Chức năng chưa được kích hoạt!</div>");
        }


    },

    /*--------------------------------------
    -- author: tvhiep
    -- discription: Sửa lại hàm load $(main_place).load(strRootPath)
    -- date:  13/11/2018
    -- Mục đích: chống cache bằng cách cộng thêm version cho file .html và file .js
    */
    loadPage: function (self, url, params, callback, appCode) {
        var me = this;
        if (!appCode) appCode = me.appCode;
        var selector, type, response,
            off = url.indexOf(" ");
        me["urlPage"] = url;
        EditUrlHtml();
        if (off > -1) {
            selector = stripAndCollapse(url.slice(off));
            url = url.slice(0, off);
        }

        // If it's a function
        if (jQuery.isFunction(params)) {

            // We assume that it's the callback
            callback = params;
            params = undefined;

            // Otherwise, build a param string
        } else if (params && typeof params === "object") {
            type = "POST";
        }

        // If we have elements to modify, make the request
        if (self.length > 0) {
            jQuery.ajax({
                url: url,

                // If "type" variable is undefined, then "GET" method will be used.
                // Make value of this field explicit since
                // user can override it through ajaxSetup method
                type: type || "GET",
                dataType: "html",
                cache: false, // (2026-08-28) tránh browser cache HTML module cũ — mọi lần deploy đều load bản mới nhất
                data: params
            }).done(function (responseText) {
                me["urlPageLength"] = responseText.length;
                me["urlPageText"] = responseText;
                me["canTaiLaiHtml"] = false;
                responseText = EditUrlJS(responseText);
                // Save response for use in complete callback
                response = arguments;
                //console.log(responseText);
                self.html(responseText);
                me.page_load();
                if (me.strChucNang_Id != "") me.genPath_ChucNang();
                if (!me["isPageCheckRun"]) { checkChangeHtml(); me["isPageCheckRun"] = true; }
                // If the request succeeds, this function gets "data", "status", "jqXHR"
                // but they are ignored because response was set above.
                // If it fails, this function gets "jqXHR", "status", "error"
            }).always(callback && function (jqXHR, status) {
                self.each(function () {
                    callback.apply(this, response || [jqXHR.responseText, status, jqXHR]);
                });
            });
        }
        //Cộng thêm version cho file html
        function EditUrlHtml() {
            url = me.rootPath + "/" + appCode + url;
            var newVersion = "v=" + randomInt(32);
            if (url.indexOf('?') != -1) {
                url += "&" + newVersion
            }
            else {
                url += "?" + newVersion;
            }
        }

        function EditUrlJS(strData) {
            var newVersion = "?v=" + randomInt(32);
            // [2026-12-17] Menu cheo ung dung (DUONGDANFILE '/../ApisX/...'): script cua man lay theo ung dung chua file html
            var jsApp = appCode, mApp = /^\/\.\.\/(Apis[^\/]+)\//i.exec(me["urlPage"] || "");
            if (mApp) jsApp = mApp[1];
            var iStart = 0;
            while (1) {
                var ivitri = strData.indexOf("<script", iStart);
                if (ivitri == -1) break;
                iStart = ivitri + 5;
                var strSrc = strData.substring(iStart, strData.indexOf(">", iStart));
                if (strSrc.indexOf('src="') != -1) {
                    strSrc = strSrc.substring(strSrc.indexOf('src="') + 5);
                    if (strSrc.indexOf('http') != -1) continue;
                    var ivitrijs = strSrc.indexOf(".js") + 3;
                    var strVersion = strSrc.substring(ivitrijs, strSrc.indexOf('"', ivitrijs));
                    if (strVersion == "" || strVersion == undefined) {
                        var strNewSrc = jsApp + "/" + strSrc.substring(0, ivitrijs) + '"';
                    }
                    else {
                        var strNewSrc = jsApp + "/" + strSrc.replace(strVersion, newVersion);
                    }
                    strData = strData.replace(strSrc, strNewSrc);
                }
                else {
                    continue;
                }
            }
            return strData;
        }

        function randomInt(len, charSet) {
            charSet = charSet || '0123456789';
            var randomString = '';
            for (var i = 0; i < len; i++) {
                var randomPoz = Math.floor(Math.random() * charSet.length);
                randomString += charSet.substring(randomPoz, randomPoz + 1);
            }
            return randomString;
        }

        function checkChangeHtml() {
            setTimeout(function () {
                me.versionPageJS();
                checkChangeHtml();
            }, 60000) // [2026-12-11] -> 1 phut
        }
    },
    /*--------------------------------------
    -- author: tvhiep
    -- discription: Xủ lý upload nhiều file
    -- date:  13/10/2018
    */
    uploadFiles: function (arrZoneId, strFolderExtend, callback) {
        //in html: <div id="uploadFile_PN"></div>
        //in html: <div id="zoneHienThiFIle"></div>
        //in js: edu.system.uploadImage(["uploadFile_PN"], "");
        //edu.system.uploadImage(["uploadFile_PN:zoneHienThiFIle"], "");
        //Nếu có dấu : tức là sẽ có tùy chọn zone hiển thị riêng không sử dụng mặc định nữa
        //callback sẽ gồm 2 tham số: strId == arrZoneId[i], danh sách tên file trả về. Mỗi khi thêm hoặc xóa file đều gọi callback
        //Danh sách tên file trả về mặc định lưu ở textarea id="txtFiles" + arrZoneId[i]
        //in html: <div id="uploadPicture_PN"></div>
        //in js: edu.system.singleFileUp(["uploadPicture_PN"], "");
        //if (typeof (UploadFile) != "function") {
        //    //var newVersion = "v=" + randomInt(4) + ".0.0.1";
        //    $(me.ctPlacehoder).append('<script src="' + me.rootPathUpload + '/Core/uploadfile.js"></script>');
        //    setTimeout(function () {
        //        me.uploadFiles(arrZoneId, strFolderExtend, callback);
        //    }, 100);
        //    return;
        //}
        var me = this;
        UploadFile(arrZoneId, me.appCode, me.folderDoc, strFolderExtend, callback);
        //function randomInt(len, charSet) {
        //    charSet = charSet || '0123456789';
        //    var randomString = '';
        //    for (var i = 0; i < len; i++) {
        //        var randomPoz = Math.floor(Math.random() * charSet.length);
        //        randomString += charSet.substring(randomPoz, randomPoz + 1);
        //    }
        //    return randomString;
        //}
    },
    uploadAvatar: function (arrZoneId, strFolderExtend, callback, iWidth, iHeight) {
        var me = this;
        //if (typeof (UploadAvatar) != "function") {

        //    //var newVersion = "v=" + randomInt(4) + ".0.0.1";
        //    $(me.ctPlacehoder).append('<script src="' + me.rootPathUpload + '/Core/uploadavatar.js"></script>');
        //    setTimeout(function () {
        //        me.uploadAvatar(arrZoneId, strFolderExtend, callback, iWidth, iHeight);
        //    }, 100);
        //    return;
        //}
        if (!edu.util.checkValue(iWidth)) iWidth = 336;
        if (!edu.util.checkValue(iHeight)) iHeight = 448;
        console.log(me.appCode);
        UploadAvatar(arrZoneId, me.appCode, me.folderAvatar, strFolderExtend, callback, iWidth, iHeight);
        //function randomInt(len, charSet) {
        //    charSet = charSet || '0123456789';
        //    var randomString = '';
        //    for (var i = 0; i < len; i++) {
        //        var randomPoz = Math.floor(Math.random() * charSet.length);
        //        randomString += charSet.substring(randomPoz, randomPoz + 1);
        //    }
        //    return randomString;
        //}
    },
    uploadImport: function (arrZoneId, callback) {
        //in html: <div id="uploadFile_PN"></div>
        //in html: <div id="zoneHienThiFIle"></div>
        //in js: edu.system.uploadImage(["uploadFile_PN"], "");
        //edu.system.uploadImage(["uploadFile_PN:zoneHienThiFIle"], "");
        //Nếu có dấu : tức là sẽ có tùy chọn zone hiển thị riêng không sử dụng mặc định nữa
        //callback sẽ gồm 2 tham số: strId == arrZoneId[i], danh sách tên file trả về. Mỗi khi thêm hoặc xóa file đều gọi callback
        //Danh sách tên file trả về mặc định lưu ở textarea id="" + arrZoneId[i]
        //in html: <div id="uploadPicture_PN"></div>
        //in js: edu.system.singleFileUp(["uploadPicture_PN"], "");
        var me = this;
        var strModule_Name = "";
        var strFolderExtend = "";
        var strLinkUpload = "";
        var strOutFolderPath = "Upload/File/";
        if (!edu.util.checkValue(strFolderExtend)) {
            strFolderExtend = "";
        }
        //if (!edu.util.checkValue(arrZoneId)) {
        //    me.alert("Chưa truyền vào arrZoneId", "w");
        //    return false;
        //}
        //Kiểm tra id file có tồn tại không
        for (var i = 0; i < arrZoneId.length; i++) {
            var temp = arrZoneId[i];
            //Nếu file chứa dấu : kiểm tra xem có tồn tại id đó không
            if (temp.indexOf(":") != -1) {
                if (document.getElementById(temp.substring(0, temp.indexOf(":"))) == undefined) {
                    //me.alert("Không tồn tại id: " + temp, "w");
                    continue;
                }
            }
            else {
                if (document.getElementById(temp) == undefined) {
                    //me.alert("Không tồn tại id: " + temp, "w");
                    continue;
                }
            }
        }
        var arrMulFileUp = [];// Mảng 2 chiều [["newFileName1", "FileName2"],["newFileName1", "FileName2"]]
        var loadFileSuccess = 0; //Lưu tình trạng tải file: 0 có thể gửi, 1 đang tải file đính kèm lên server, 2 đã hoàn thành tải file lên server
        //Thêm thư viện
        //var row = "";
        //row += '<link href="' + strLinkUpload + 'Core/jquery-ui.structure.min.css" rel="stylesheet" />';
        //row += '<link href="' + strLinkUpload + 'Core/jquery-ui.theme.min.css" rel="stylesheet" />';
        //$(me.ctPlacehoder).append(row);
        uploadFile(arrZoneId);

        function uploadFile(arrFile) {
            for (var i = 0; i < arrFile.length; i++) {
                var elementId = arrFile[i];
                var strZoneFileDinhKem = "";
                //Nếu file chứa dấu : tức là có zone upload riêng
                if (elementId.indexOf(":") != -1) {
                    strZoneFileDinhKem = elementId.substring(elementId.indexOf(":") + 1);
                    elementId = elementId.substring(0, elementId.indexOf(":"));
                }
                else {
                    strZoneFileDinhKem = "zoneFileDinhKem" + elementId;
                }
                var row = "";
                row += '<input id="divupload' + elementId + '" type="image" src="' + me.rootPathUpload + '/Core/images/file_add.png" value="Upload" />';
                //row += '<input id="uploader' + elementId + '" type="file" style="display: none">';
                row += '<textarea id="' + elementId + '" style="display: none"></textarea>';
                row += '<div class="clear"></div>';
                row += '<div id="zoneFileDinhKem' + elementId + '"></div>';
                row += '<div class="clear"></div>';
                row += ' <div id="progress-bar' + elementId + '" style="position: relative; display: none">';
                row += '<span id="progressbar-label' + elementId + '" style="position: absolute; left: 0%; top: 20%;">Please Wait...</span>';
                row += '</div>';
                $("#" + elementId).replaceWith("<div id='zoneFileUp" + elementId + "'>" + row + "</div>");
                //Sự kiện khi nhấn 

                var strUuid = edu.util.uuid();
                $("#divupload" + elementId).click(function (e) {
                    e.preventDefault();
                    me.viewFiles(elementId, "");
                    $("#uploader" + strUuid).remove();
                    strUuid = edu.util.uuid();
                    $("#zoneFileUp" + elementId).append('<input id="uploader' + strUuid + '" type="file" style="display: none">');
                    document.getElementById("uploader" + strUuid).addEventListener("change", function () {
                        upLoadFiles(elementId, strZoneFileDinhKem, strUuid);
                    });
                    $("#uploader" + strUuid).trigger("click");
                });

                //document.getElementById("uploader" + elementId).addEventListener("change", function () {
                //    upLoadFiles(elementId, strZoneFileDinhKem);
                //});

                //Sự kiến xóa file khi click vào nút xóa tại mỗi ô file upload
                $(document).delegate(".btnDeleteFileUp" + elementId, "click", function (e) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    var point = this;
                    //console.log(elementId);
                    //var strId = $(this).attr("name");
                    //var strNewFileName = $(this).attr("title");
                    //$(point.parentNode.parentNode).replaceWith('');
                    var pointNode = point.parentNode;
                    while (pointNode != null && pointNode.nodeName != "UL") {
                        pointNode = pointNode.parentNode;
                    }
                    if (pointNode != null) $(pointNode).remove();
                    //Khac ban chinh
                    //$.ajax({
                    //    url: strLinkUpload + 'Handler/del_file_v2.ashx?strFileDel=' + strNewFileName,
                    //    method: 'post',
                    //    success: function (data) {
                    //        $(point.parentNode.parentNode).replaceWith('');
                    //        outThongTinDinhKem(strId);
                    //    }
                    //});
                    //Thay đổi hiển thị nút upload
                    $("#divupload" + elementId).attr("src", me.rootPathUpload + "/Core/images/file_add.png");
                    $("#" + elementId).val("")
                });
            }
        }

        function upLoadFiles(elementId, strZoneUp, strUuid) {
            //Cập nhật trạng thái đang up file
            loadFileSuccess = 1;
            var uploadedFiles = $('#uploader' + strUuid)[0].files;
            //Chứa danh sách tên file cho lần upload hiện tại trên giao diện
            var arrFileName = [];
            //Lấy lại danh sách file bao gồm file lưu dưới db và tên file hiển thị
            arrMulFileUp = getDSFile(elementId);
            //Chỉnh sửa lại arrMulFileUp
            //Số file select trên giao diện
            if (uploadedFiles.length > 0) {
                var formData = new FormData();
                //Kiểm tra sự trùng lặp file khi upload
                for (var i = 0; i < uploadedFiles.length; i++) {
                    var icheck = true;
                    for (var j = 0; j < arrMulFileUp.length; j++) {
                        //Kiểm tra dự vào file name
                        if (uploadedFiles[i].name == arrMulFileUp[j][1]) icheck = false;
                    }
                    if (icheck) {
                        //Kiểm tra đuôi file
                        var strFileName = uploadedFiles[i].name;
                        var vitri = strFileName.lastIndexOf(".");
                        var strExtensionFile = strFileName.substring(vitri + 1);
                        var strCheck = checkFileImport(strExtensionFile);
                        //if (strCheck == "") {
                        //    me.alert("File <b>" + strFileName + "</b> không hợp lệ!", 'w');
                        //    return;
                        //}
                        formData.append(strFileName, uploadedFiles[i]);
                        arrFileName.push(strFileName);
                    }
                }
            }
            else {
                me.alert("Bạn chưa chọn file nào!", 'w');
                return;
            }
            //Kiểm tra nếu không có new file thoát ra
            if (arrFileName.length <= 0) {
                me.alert("Không có file nào mới!", 'w');
                return;
            }

            var progressbarLabel = $('#progressbar-label' + elementId);
            var progressbarDiv = $('#progress-bar' + elementId);
            $.ajax
                ({
                    url: me.rootPath + "/Handler/up_fileImport.ashx?outFolderPath=" + strOutFolderPath,
                    method: 'POST',
                    headers: me.tokenJWT ? { 'Authorization': 'Bearer ' + me.tokenJWT } : {},
                    contentType: false,
                    processData: false,
                    data: formData,
                    success: function (response) {
                        //

                        //Cập nhật trạng thái load thành công
                        loadFileSuccess = 2;
                        //Thông báo lỗi khi response trả về có chứa "Loi System"
                        if (/loi system/i.test(String(response))) { // [2026-12-14] handler tra 'Loi system' (s thuong) -> so khong phan biet hoa thuong
                            me.alert(response, 'w');
                            return;
                        }
                        progressbarLabel.text('Tải lên server thành công!', 'w');
                        if (arrFileName.length > 1) {
                            var arrfile = response.split(",");
                            if (arrfile.length != arrFileName.length) {
                                me.alert("File đính kèm không hợp lệ. Vui lòng thử lại", "w");
                                return;
                            }
                            for (var i = 0; i < arrfile.length; i++) {
                                arrMulFileUp.push([arrfile[i], arrFileName[i]]);
                            }
                        }
                        else {
                            if (arrFileName.length > 0) arrMulFileUp = [[response, arrFileName[0]]];
                        }
                        //Hiển thị lại danh sách
                        viewFileDinhKem(elementId, strZoneUp);
                        progressbarDiv.fadeOut(2000);
                    },
                    error: function (err) {
                        console.log(11111);
                        loadFileSuccess = 2;
                        progressbarDiv.hide();
                        if (err.status === 401) { me.xuLy401(); return; }
                        me.alert(err.statusText);
                    }
                });
            progressbarLabel.text('Vui lòng chờ đợi...');
            progressbarDiv.progressbar({
                value: false
            }).fadeIn(1000);
        }

        function viewFileDinhKem(elementId, strZoneUp) {
            $("#" + strZoneUp).html("");
            var row = '';
            for (var i = 0; i < arrMulFileUp.length; i++) {
                //Hiện thị hình ảnh đuôi mở rộng
                var strFileName = arrMulFileUp[i][1];
                var strFileNameInStorage = arrMulFileUp[i][0];
                vitri = strFileNameInStorage.lastIndexOf(".");
                var strExtensionFile = strFileNameInStorage.substr(vitri + 1, strFileNameInStorage.length);

                var strColor = "black";
                var strFileStyle = "fa fa-file";
                switch (strExtensionFile.trim()) {
                    case "jpg":
                    case "png":
                    case "jpeg":
                    case "gif":
                        strFileStyle = "fa fa-file-image-o";
                        strColor = "pink";
                        break;
                    case "doc":
                    case "docx":
                        strFileStyle = "fa fa-file-word-o";
                        strColor = "blue";
                        break;
                    case "xls":
                    case "xlsx":
                        strFileStyle = "fa fa-file-excel-o";
                        strColor = "green";
                        break;
                    case "pdf":
                        strFileStyle = "fa fa-file-pdf-o";
                        strColor = "red";
                        break;
                    case "rar":
                        strFileStyle = "fa fa-file-archive-o";
                        strColor = "purple";
                        break;
                }
                var content = '';
                if (strExtensionFile == "jpg" || strExtensionFile == "png" || strExtensionFile == "png" || strExtensionFile == "png") {
                    var pictureUp = strLinkUpload + strFileNameInStorage;
                    content = '<img class="user-image" style="height: 111px; witdh: 80px; overflow: hidden" src="' + pictureUp + '"/>';
                }
                else {
                    content += '<i style="color: ' + strColor + '" class="' + strFileStyle + '" title="' + strFileName + '"></i>';
                }

                row += '<li>';
                row += '<span class="mailbox-attachment-icon">';
                row += content;
                row += '<a style="left: 0px; top: 0px; z-index: 99999999999;" class="btn btn-default btn-xs pull-right btnDeleteFileUp' + elementId + '" name="' + elementId + '" title="' + strFileNameInStorage + '" filename="' + strFileName + '" href="#">';
                row += '<i class="fa fa-times-circle"></i>';
                row += '</a>';
                row += '</span>';
                row += '<div class="mailbox-attachment-info">';
                row += '<div class="mailbox-attachment-name" href="#" title="' + strFileName + '" style="text-overflow: ellipsis; overflow: hidden;height: 20px; display: inline - block;white-space: nowrap;">';
                row += strFileName;
                row += '</div>';
                row += '</div>';
                row += '</li>';
                //Cập nhật danh sách file upload
            }
            $("#" + strZoneUp).append('<ul class="mailbox-attachments">' + row + '</ul>');
            outThongTinDinhKem(elementId);
        }

        function outThongTinDinhKem(elementId) {
            var row = "";
            var x = document.getElementsByClassName("btnDeleteFileUp" + elementId);
            for (var i = 0; i < x.length; i++) row += x[i].title + ",";
            row = row.substring(0, row.length - 1);
            row = row.replace(/\\/g, '\\\\');//Khac ban chinh
            $("#" + elementId).val(row);
            if (typeof (callback) == 'function') {
                callback(elementId, row, loadFileSuccess);
            }
        }

        function getDSFile(elementId) {
            var arrTemp = [];
            var x = document.getElementsByClassName("btnDeleteFileUp" + elementId);
            for (var i = 0; i < x.length; i++) {
                var point = x[i];
                arrTemp.push([$(point).attr("title"), $(point).attr("filename")]);
            }
            return arrTemp;
        }

        function checkFileImport(extention) {
            extention = extention.toLowerCase();
            //Kiểm tra những file được phép đi xuống
            //Dưới file server cũng check lại như vậy
            var check = "";
            var strTypeOfFile = "";
            check += ".xls.xlsx.doc.docx";//".csv.doc.docx.djvu.odp.ods.odt.pps.ppsx.ppt.pptx.pdf.ps.eps.rtf.txt.wks.wps.xls.xlsx.xps.svg";// định dạng text
            if (check.indexOf('.' + extention) != -1) strTypeOfFile = "text";
            else {
                check = ".7z.zip.rar.jar.tar.tar.gz.cab";// định dạng file nén
                if (check.includes('.' + extention)) strTypeOfFile = "file";
                else {
                    check = ".bmp.exr.gif.ico.jp2.jpeg.pbm.pcx.pgm.png.ppm.psd.tiff.tga.jpg";// định dạng ảnh
                    if (check.includes('.' + extention)) strTypeOfFile = "picture";
                    else {
                        check = ".3gp.avi.flv.m4v.mkv.mov.mp4.mpeg.ogv.wmv.webm";// định dạng video
                        if (check.includes('.' + extention)) strTypeOfFile = "video";
                        else {
                            check = ".aac.ac3.aiff.amr.ape.au.flac.m4a.mka.mp3.mpc.ogg.ra.wav.wma";// định dạng audio
                            if (check.includes('.' + extention)) strTypeOfFile = "audio";
                            else {
                                check = ".chm.epub.fb2.lit.lrf.mobi.pdb.rb.tcr";// định dạng sách
                                if (check.includes('.' + extention)) strTypeOfFile = "book";
                            }
                        }
                    }
                }
            }
            return strTypeOfFile;
        }
    },
    viewFiles: function (strZoneId, strDuLieu_Id, strApi, callback) {
        var me = this;
        ////Load file nếu chưa tồn tại
        //if (typeof (UploadFile) != "function") {
        //    setTimeout(function () {
        //        getList_File();
        //    }, 500);
        //}
        //else {
        //    getList_File();
        //}
        //Xóa trắng vùng hiển thị nếu nhập sai dữ liệu
        if (!edu.util.checkValue(strDuLieu_Id)) {
            viewFile(strZoneId, "");
            return;
        }
        if (strApi == undefined) {
            console.log("ViewFile: " + strZoneId + " : " + strDuLieu_Id + " : " + strApi);
            return;
        }
        getList_File();
        //
        $(document).delegate(".btnDelUploadedFile", "click", function (e) {
            if (strApi == undefined) return;
            e.stopImmediatePropagation();
            var strId = $(this).attr("name");
            var strFileName = $(this).attr("title");
            me.confirm("Bạn có chắc chắn muốn xóa dữ liệu?");
            $("#btnYes").click(function (e) {
                delete_File(strId, strFileName);
            });
        });

        function getList_File() {

            var obj_detail = {
                'action': strApi + '/LayDanhSach',

                'strDuLieu_Id': strDuLieu_Id
            };
            //
            me.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        var json = data.Data;
                        if (json != null) {
                            viewFile(strZoneId, json, callback);
                        } else {
                            console.log("Lỗi ");
                        }
                    } else {
                        console.log("Thông báo: có lỗi xảy ra!");
                    }

                },
                error: function (er) { },
                type: "GET",
                action: obj_detail.action,

                contentType: true,

                data: obj_detail,
                fakedb: []
            }, false, false, false, null);
        }
        function delete_File(strIds, strFileNames) {
            //--Edit
            var obj_delete = {
                'action': strApi + '/Xoa',

                'strIds': strIds,
                'strNguoiThucHien_Id': me.userId
            };
            //default

            me.makeRequest({
                success: function (data) {
                    deleteFiles(strFileNames);
                },
                error: function (er) {
                    me.alert(JSON.stringify(er));
                },
                type: "POST",
                action: obj_delete.action,

                contentType: true,

                data: obj_delete,
                fakedb: [
                ]
            }, false, false, false, null);
        }
    },
    getRootPathImg: function (ImageName, imageType, isLocal) {
        //old_name getImageUrl ===> getRootPathImg
        var me = this;
        var urlRootUpload = me.rootPathUpload;
        var strDefault = "/Core/images/no-avatar.png";
        var strFileNotFound = "/Core/images/no-avatarfound.png";

        if (!edu.util.checkValue(ImageName)) {
            return urlRootUpload + strDefault;
        }
        else {
            //update vanhiep
            //Kiểm tra sự tồn tại của file
            var strUrl = "";
            //var x = $.ajax({
            //    url: edu.system.rootPathUpload + '/Handler/checkFileAvailable.ashx?strFileName=' + ImageName,
            //    method: 'post',
            //    async: false,
            //    success: function (data) {
            //        if (data == "404" || data == 404) {
            //            strUrl = urlRootUpload + strFileNotFound;
            //        } else {
            //            strUrl = urlRootUpload + "/" + ImageName;
            //        }
            //    }
            //});
            return urlRootUpload + "/" + ImageName;;
            //sử dụng trực tiếp không cần switch nữa
            //switch (imageType) {
            //    case constant.setting.EnumImageType.ACCOUNT:
            //        return urlRootUpload + "/" + me.appCode + "/" + me.folderAvatar + "/" + ImageName;
            //    case constant.setting.EnumImageType.DOCUMENT:
            //        return urlRootUpload + "/" + me.appCode + "/" + me.folderDoc + "/" + ImageName;
            //    default:
            //        return urlRootUpload + "/" + me.appCode + "/" + me.folderAvatar + "/" + "no-avatar.png";
            //}
        }
    },
    saveFiles: function (strZone, strDuLieu_Id, strApi, callback) {
        var me = this;
        //Kiểm tra tồn tại của id đầu vào
        if (document.getElementById(strZone) == undefined) {
            me.alert("Không tìm thấy: " + strZone, "w");
            return;
        }
        //Kiểm tra xem đã truyền tên Controller chưa, nếu chưa sẽ lấy từ ...
        if (!edu.util.checkValue(strApi)) {
            var strNewApi = $("#" + strZone).attr(name);
            if (strNewApi != undefined) {
                strApi = strNewApi;
            }
        }
        //Lấy toàn bộ file chưa lưu (chưa có dữ liệu trong trường id)
        var item = $(".btnDeleteFileUp" + strZone + "[name ='']");
        if (item.length == 0) return;
        //Thực hiện lưu những file trong zone mà chưa lưu
        for (var i = 0; i < item.length; i++) {
            let strTenHienThi = $(item[i]).attr("filename");
            let strFileMinhChung = me.copyFile($(item[i]).attr("title"), strDuLieu_Id);
            var obj_save = {
                'action': strApi + '/ThemMoi',

                'strDuLieu_Id': strDuLieu_Id,
                'strTenHienThi': strTenHienThi,
                'strThongTinMinhChung': '',
                'strFileMinhChung': strFileMinhChung,
                'strNguoiThucHien_Id': me.userId,
                'keyVals': [{ 'strKey': strFileMinhChung, 'strVal': strTenHienThi }]
            };

            me.makeRequest({
                success: function (data) {
                    if (data.Success) {
                    }
                    else {
                        me.alert("Lỗi: " + data.Message, "w");
                    }

                },
                error: function (er) { },
                type: "POST",
                action: obj_save.action,

                contentType: true,

                data: obj_save,
                fakedb: [
                ]
            }, false, false, false, null);
        }

    },
    getImage: function (strZoneUpload_Id, strId) {
        var me = this;
        var sourceFile = edu.util.getValById(strZoneUpload_Id);
        if (sourceFile.includes("unsave_")) {
            return me.copyFile(sourceFile, strId);
        }
        return sourceFile;
    },
    copyFile: function (sourceFile, strId) {
        var me = this;
        var result = "";
        var x = $.ajax({
            url: me.rootPathUpload + '/Handler/copyfile.ashx?sourceFile=' + sourceFile + '&strId=' + strId + "&userId=" + edu.system.userId,
            headers: { 'Authorization': 'Bearer ' + edu.system.tokenJWT }, // ATTT 2026-11: handler upload xac thuc bang JWT
            method: 'post',
            async: false,
            success: function (data) {
                if (data.indexOf("Sys_error") != 0) {
                    result = data;
                }
                else {
                    console.log(data);
                    result = sourceFile;
                }
            }
        });
        return result;
    },
    /*--------------------------------------
    -- author: 
    -- discription: date server
    -- date:  
    */

    /*
     *************************************************************************
     ********* orde: [2] *****************************************************
     ********* name: KHOI HAM BIND DU LIEU ***********************************
     ********* disc: *********************************************************
     *************************************************************************
    */
    /*
    -- author:
    -- discription:  Xữ lý phân trang
                    1. Hàm render html số trang tùy chọn và thông tin dữ liệu hiển thị
                    2. Hàm setup thông tin phân trang và xữ lý sự kiện next page (strFuntionName: Tên khai báo hàm trong file js,
                    strTable_Id: Id bảng dữ liệu, iDataRow: Tổng số dữ liệu)
                    Cách gọi như sau:
                    1. Tại hàm init gọi hàm pagInfoRender để render html
                    2. Tại hàm load dữ liệu sau khi trả về kết quả json thì gọi hàm pagButtonRender
    -- date: 
    */
    pagInfoRender_specialedition: function (strClassName) {
        var me = this;
        if (!edu.util.checkValue(strClassName))
            strClassName = "tbl-pagination";

        var x = document.getElementsByClassName(strClassName);
        for (var i = 0; i < x.length; i++) {
            var strTable_Id = x[i].id;
            var strPageSize_Id = "change" + strTable_Id;
            $("#" + strTable_Id).parent().before('<div class="clear"></div>');
            var class_pull_left = '';
            class_pull_left += '<div class="pull-left col-lg-6" id="' + strPageSize_Id + '" style="padding-left:0px; font-style:itali"></div>';
            $("#" + strTable_Id).before(class_pull_left);

            var strFilter_Id = strTable_Id + '_filter';
            var class_pull_right = '';
            class_pull_right += '<div id="' + strFilter_Id + '" class="col-lg-6 pull-right"></div>';
            $("#" + strTable_Id).before(class_pull_right);

            var row_change = "";
            row_change += '<div class="aps-hienthi"  style="padding-left:0 !important; margin-top:10px; float:left; font-style:italic">';
            row_change += '<label>Hiển thị</label>';
            row_change += '</div>';
            row_change += '<div class="aps-hienthi-input" style="width: 70px; padding-left:3px !important; float:left">';
            row_change += '<select id="dropPageSize' + strPageSize_Id + '" class="select-opt">';
            row_change += '<option value="10"> 10 </option>';
            row_change += '<option value="15"> 15 </option>';
            row_change += '<option value="25"> 25 </option>';
            row_change += '<option value="50"> 50 </option>';
            row_change += '<option value="100000"> Tất cả </option>';
            row_change += '</select>';
            row_change += '</div>';
            row_change += '<div class="aps-dulieu" style="padding-left:3px !important; margin-top:10px; float:left; font-style:italic">';
            row_change += '<label>dữ liệu</label>';
            row_change += '</div>';
            $("#" + strPageSize_Id).html(row_change);
            $(".select-opt").select2();


            var row_pagesize_top = '';
            row_pagesize_top += '<div class="pull-right">';
            row_pagesize_top += '<div class="light-pagination' + strTable_Id + '" style="float:right"></div>';
            row_pagesize_top += '</div>';
            $("#" + strFilter_Id).html(row_pagesize_top);

            var row_info = '';
            row_info += '<div style="width:100%; float:right; margin-top: 10px">';
            row_info += '<div id="tbldata_info' + strTable_Id + '" style="width: 40%; float:left"></div>';
            row_info += '<input type="hidden" id="hr_total_rows' + strTable_Id + '" value="0" />';
            row_info += '<div id="light-pagination' + strTable_Id + '" class="light-pagination' + strTable_Id + '" style="float:right; width: 60%"></div>';
            row_info += '</div>';
            $("#" + strTable_Id).after(row_info);

            row_inputhiden = '';
            row_inputhiden += '<input type="hidden" value="10" id="' + strTable_Id + '_DataRow" />';
            $("#" + strTable_Id).after(row_inputhiden);
            me.getLocalStorage(strTable_Id);
        }
    },
    pagInfoRender: function (strTable_Id) {
        $(".zone-pag-header" + strTable_Id).replaceWith('');
        $(".zone-pag-footer" + strTable_Id).replaceWith('');
        var zonePagHeader = '<div class="zone-pag-header' + strTable_Id + '">';
        zonePagHeader += '<div class="clear"></div>';
        //html change top left
        zonePagHeader += '<div class="pull-left col-lg-6 change-' + strTable_Id + '" id="change' + strTable_Id + '" style="padding-left:0px; font-style:itali">';
        zonePagHeader += '<div class="aps-hienthi" style="padding-left:0 !important; margin-top:10px; float:left; font-style:italic">';
        zonePagHeader += '<label>Hiển thị</label>';
        zonePagHeader += '</div>';
        zonePagHeader += '<div class="aps-hienthi-input" style="width: 70px; padding-left:3px !important; float:left">';
        zonePagHeader += '<select id="dropPageSizechange' + strTable_Id + '" class="select-opt">';
        zonePagHeader += '<option value="10"> 10 </option>';
        zonePagHeader += '<option value="15"> 15 </option>';
        zonePagHeader += '<option value="25"> 25 </option>';
        zonePagHeader += '<option value="50"> 50 </option>';
        zonePagHeader += '<option value="100000"> Tất cả </option>';
        zonePagHeader += '</select>';
        zonePagHeader += '</div>';
        zonePagHeader += '<div class="aps-dulieu" style="padding-left:3px !important; margin-top:10px; float:left; font-style:italic">';
        zonePagHeader += '<label>dữ liệu</label>';
        zonePagHeader += '</div>';
        zonePagHeader += '</div>';
        //End left

        //html button to change the page top right
        zonePagHeader += '<div class="filter-' + strTable_Id + ' col-lg-6 pull-right">';
        zonePagHeader += '<div class="pull-right">';
        zonePagHeader += '<div class="light-pagination' + strTable_Id + '" style="float:right"></div>';
        zonePagHeader += '</div>';
        //End top right
        zonePagHeader += '</div>';
        $("#" + strTable_Id).before(zonePagHeader);
        //$("#dropPageSizechange" + strTable_Id).select2();
        $('#dropPageSizechange' + strTable_Id).select2({
            tags: true,
            createTag: params => /^\d+$/.test(params.term) ? { id: params.term, text: params.term } : null,
        });

        //End zone page header
        // Cho phép gõ số và nhấn Enter để load ngay
        let ddlId = '#dropPageSizechange' + strTable_Id;
        let $ddl = $(ddlId);

        $ddl.on('select2:open', function () {
            const $search = $('.select2-container--open .select2-search__field');

            // Gỡ binding cũ để tránh nhân đôi
            $search.off('keydown.pagesize').on('keydown.pagesize', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopImmediatePropagation(); // Chặn Select2 chọn option mặc định

                    const val = $(this).val().trim();
                    if (!/^\d+$/.test(val)) return; // chỉ nhận số

                    // Thêm option nếu chưa có
                    if ($ddl.find("option[value='" + val + "']").length === 0) {
                        $ddl.append('<option value="' + val + '">' + val + '</option>');
                    }

                    // Gán giá trị
                    $ddl.val(val);

                    // Gọi load dữ liệu ngay
                    if (typeof dropPageSizeChange === 'function') {
                        dropPageSizeChange($ddl[0]);
                    }

                    // Đóng dropdown sau 1 tick
                    setTimeout(() => $ddl.select2('close'), 30);
                }
            });
        });



        var zonePagFooter = '';
        zonePagFooter += '<div class="zone-pag-footer' + strTable_Id + '" style="width:100%; float:right; margin-top: 10px">';
        zonePagFooter += '<div class="color-888 line-38 info-' + strTable_Id + '" style="width: 40%; float:left"></div>';
        zonePagFooter += '<div id="light-pagination' + strTable_Id + '" class="light-pagination' + strTable_Id + '" style="float:right; width: 60%"></div>';
        zonePagFooter += '</div>';
        $("#" + strTable_Id).after(zonePagFooter);
        // Cho phép nhập số rồi Enter trong dropdown phân trang

    },
    pagButtonRender: function (strFuntionName, strTable_Id, iDataRow, obj) {
        var me = this;
        //option
        var pageIndex = me.pageIndex_default;
        var pageSize = me.pageSize_default;
        if (obj != null && obj != undefined) {
            if (obj.bChange == false && obj.bChange != undefined) $(".change-" + strTable_Id).replaceWith('');
            if (obj.bInfo == false && obj.bInfo != undefined) $(".info-" + strTable_Id).replaceWith('');
            if (obj.bLeft == false) $(".filter-" + strTable_Id).replaceWith('');
            if (edu.util.checkValue(obj.pageSize)) pageSize = obj.pageSize;
        }


        var first_item = 1;
        if (pageIndex != 1) {
            first_item = (pageSize * pageIndex) - pageSize + 1;
        }
        if (pageSize == 1000000) {
            first_item = 1;
        }
        var items_in = "";
        if (parseInt(iDataRow) < parseInt(pageSize)) {
            items_in = iDataRow.toString();
        }
        else {
            items_in = (pageSize * pageIndex).toString();
        }
        if (parseInt(iDataRow) < parseInt(items_in)) {
            items_in = iDataRow.toString();
        }
        $(".info-" + strTable_Id).html('<span class="italic">' + first_item + ' đến ' + items_in + ' trong ' + iDataRow + ' dữ liệu<span>');
        me.pagInit(strFuntionName, strTable_Id, pageSize, iDataRow);
    },
    pagInit: function (strFuntionName, strTable_Id, pageSize_default, totalRows) {
        var me = this;
        $('.light-pagination' + strTable_Id).pagination({
            items: totalRows,
            itemsOnPage: pageSize_default,
            currentPage: me.pageIndex_default,
            cssStyle: 'compact-theme',
            onPageClick: function (pageNumber, event) {
                event.preventDefault();
                me.pageIndex_default = pageNumber;
                eval(strFuntionName);
            }
        });
        $('#dropPageSizechange' + strTable_Id).on('select2:select', function (e) {
            e.stopImmediatePropagation();
            me.pageIndex_default = 1;
            me.pageSize_default = $("#dropPageSizechange" + strTable_Id).val();
            me.setLocalStorage(strTable_Id);
            if (me.pageSize_default == "-1" || me.pageSize_default == -1) {
                me.pageSize_default = 1000000;
            }
            eval(strFuntionName);
            return false;
        });
    },
    insertFilterToTable: function (strTable_Id, strFuntionName, iPager) {
        var me = this;
        var row_filter = '';

        row_filter += '<div class="input-group pull-right">';
        row_filter += '<input id="' + strTable_Id + '_input" type="text" name="q" class="form-control" style="width: 250px; float: right" placeholder="Tìm theo từ khóa">';
        if (iPager == 1) {
            row_filter += '<span>';
            row_filter += '<a id="lblRow' + strTable_Id + '"></a>';
            row_filter += '</span>';
        } else {
            row_filter += '<span class="input-group-btn">';
            row_filter += '<a type="submit" name="search" id="' + strTable_Id + '_search_btn" class="btn btn-flat" style="margin-left: -36px; z-index:4; height: 26px"><i class="fa fa-search"></i></a>';
            row_filter += '</span>';
        }
        row_filter += '</div>';
        $('.filter-' + strTable_Id).html(row_filter);
        if (iPager == 1) {
            $("#" + strTable_Id + "_input").on("keyup", function () {
                var value = edu.system.change_alias($(this).val().toLowerCase());
                $("#" + strTable_Id + " tbody tr").filter(function () {
                    $(this).toggle(edu.system.change_alias($(this).text().toLowerCase()).indexOf(value) > -1)
                }).css("color", "red");
                let rowCount = $(this).val() ? $('#' + strTable_Id + ' tbody tr:visible').length : "";
                $("#lblRow" + strTable_Id).html(rowCount);
            });
        } else {
            $("#" + strTable_Id + "_input").keypress(function (e) {
                e.stopImmediatePropagation();
                if (e.which == 13) {
                    e.preventDefault();
                    me.pageIndex_default = 1;
                    eval(strFuntionName);
                }
            });
            $("#" + strTable_Id + "_search_btn").click(function (e) {
                e.preventDefault();
                e.stopImmediatePropagation();
                me.pageIndex_default = 1;
                eval(strFuntionName);
            });
        }

    },
    insertChangLenghtToTable: function (arraySetMenuChange, strTable_Id) {
        var i;
        var getList = "";
        for (i = 0; i < arraySetMenuChange[0].length; i++) {
            getList += "<option value='" + arraySetMenuChange[0][i] + "'>" + arraySetMenuChange[1][i] + "</option>";
        }
        var tbCombo = $('[id$=dropPageSizechange' + strTable_Id + ']');
        tbCombo.html('');
        tbCombo.html(getList);
        tbCombo.val(arraySetMenuChange[0][0]).trigger("change");
    },
    setLocalStorage: function (strTable_Id) {
        if (this.urllocal == '') {
            var x = window.location.href;
            var vitribatdau = x.lastIndexOf("#");
            this.urllocal = x.substring(vitribatdau + 1);
        }

        var url = this.urllocal + strTable_Id;
        localStorage.setItem(url, $("#dropPageSizechange" + strTable_Id).val());
    },
    getLocalStorage: function (strTable_Id) {
        if (this.urllocal == '') {
            var x = window.location.href;
            var vitribatdau = x.lastIndexOf("#");
            this.urllocal = x.substring(vitribatdau + 1);
        }

        var url = this.urllocal + strTable_Id;
        try {
            var strVar = eval("localStorage." + url);
            if (strVar != "" && strVar != null && strVar != undefined) {
                this.pageSize_default = parseInt(strVar);
                $('#dropPageSizechange' + strTable_Id).val(strVar).trigger("change");
            }
        }
        catch (ex) {
            return;
        }
    },
    /*
    -- author: tvhiep
    -- discription: Render data into <Table> and pagination
    -- date: 02/06/2018
   */
    loadToTable_data: function (obj) {
        var me = this;
        var strTableId = obj.strTable_Id;
        var jsonData = obj.aaData;
        if ($("#" + strTableId + " tbody").length === 0) {
            console.log("Không tìm thấy: " + strTableId);
            return;
        }
        else {
            console.log("loadToTable_data: " + obj.strTable_Id);
        }
        mainTable();
        //
        function mainTable() {
            $("#" + strTableId + " tbody").html("");
            if (edu.util.checkValue(jsonData)) {
                if (jsonData.length > 0) {
                    addPagination();
                    fillTable();
                    sortAndOrder();
                    changeStyle();
                    posColumn();
                    addClassName();
                    hidden_Order();
                    hidden_Header();
                }
                else {
                    dataIsNull();
                    return;
                }
            }
            else {
                dataIsNull();
            }
        }
        function dataIsNull() {
            var html_Table = "";
            html_Table = '<tr><td colspan ="' + (obj.aoColumns.length + 1) + '" class="td-center"><span class="lang" key="">Không tìm thấy dữ liệu!</span></td></tr>';
            $("#" + strTableId + " tbody").html(html_Table);
            $(".light-pagination" + strTableId).remove();
            $(".info-" + strTableId).remove();
            $(".change-" + strTableId).html('');
        }
        function fillTable() {
            var html_table = "";
            var html_row = "";
            var col_name = '';
            var td_value = '';
            var col_func = '';
            var record_id = '';
            var stt = 0;
            var bcheck_orowid = false;
            if (edu.util.checkValue(obj.orowid)) {
                if (edu.util.checkValue(obj.orowid.id)) {
                    bcheck_orowid = true;
                }
                if (edu.util.checkValue(obj.orowid.prefixId)) {
                    record_id = obj.orowid.prefixId;
                }
            }
            for (var i = 0; i < jsonData.length; i++) {
                me.icolumn = 0;
                stt++;
                html_row = "";
                var newId = "";
                bcheck_orowid ? newId = record_id + jsonData[i][obj.orowid.id] : newId = record_id + jsonData[i].ID;
                //process
                html_row += "<tr id='" + newId + "'>";
                html_row += '<td>' + stt + '</td>';
                for (var j = 0; j < obj.aoColumns.length; j++) {
                    col_name = obj.aoColumns[j].mDataProp;
                    html_row += '<td>';
                    switch (edu.util.checkValue(col_name)) {
                        case true:
                            td_value = jsonData[i][col_name];
                            html_row += edu.util.checkEmpty(td_value);
                            break;
                        case false:
                            col_func = obj.aoColumns[j].mRender;
                            if (edu.util.checkValue(col_func)) {
                                html_row += col_func(i, jsonData[i]);
                            }
                            break;
                    }
                    html_row += "</td>";
                }
                html_row += "</tr>";
                html_table += html_row;
            }
            $("#" + strTableId).append(html_table);
            //me.common_setup_page();//select situation -->nnthuong comment
        }
        function addPagination() {
            if (obj.bPaginate != undefined && obj.bPaginate != false) {
                if (!edu.util.checkValue(obj.bPaginate.iDataRow) || obj.bPaginate.iDataRow == 0) obj.bPaginate.iDataRow = jsonData.length;
                if (!edu.util.checkValue($("#light-pagination" + strTableId).html())) {
                    me.pagInfoRender(strTableId);
                    if (obj.bPaginate.bFilter == true) me.insertFilterToTable(strTableId, obj.bPaginate.strFuntionName, obj.bPaginate.iDataRow);
                    if (obj.bPaginate.lengthMenu != undefined && obj.bPaginate.lengthMenu != false) {
                        me.insertChangLenghtToTable(obj.bPaginate.lengthMenu, strTableId);
                    }
                    if (obj.bPaginate.saveChange == true) {
                        me.getLocalStorage(strTableId);
                        if (obj.bPaginate.saveChange == true) eval(obj.bPaginate.strFuntionName);
                    }
                }
                if (obj.bPaginate.strFuntionName != undefined) me.pagButtonRender(obj.bPaginate.strFuntionName, strTableId, obj.bPaginate.iDataRow, obj.bPaginate);
                var x = $("#dropPageSizechange" + strTableId + " option[value=" + me.pageSize_default + "]");
                if (x.length > 0) $("#dropPageSizechange" + strTableId).val(me.pageSize_default).trigger('change');
            }
        }
        function sortAndOrder() {
            if (obj.sort != undefined && obj.sort != false) {
                if (obj.order != undefined) {
                    sortTable(strTableId).sortTable($("#" + strTableId), obj.order[0][0], obj.order[0][1]);
                } else {
                    sortTable(strTableId);
                }
            }
            else {
                if (obj.order != undefined) {
                    sortTable().sortTable($("#" + strTableId), obj.order[0][0], obj.order[0][1]);
                }
            }
        }
        function changeStyle() {
            if (obj.addClass != undefined) {
                for (var i = 0; i < obj.addClass.length; i++)
                    addClassToColumn(strTableId, obj.addClass[i][0], obj.addClass[i][1]);
            }
        }
        function posColumn() {
            if (obj.colPos != undefined) {
                if (obj.colPos.fix != undefined) {
                    for (var i = 0; i < obj.colPos.fix.length; i++) {
                        addClassToColumn(strTableId, obj.colPos.fix[i], "td-fix");
                    }
                } if (obj.colPos.center != undefined) {
                    for (var i = 0; i < obj.colPos.center.length; i++) {
                        changeStyleTd(strTableId, obj.colPos.center, "text-align: center");
                    }
                } if (obj.colPos.right != undefined) {
                    for (var i = 0; i < obj.colPos.right.length; i++) {
                        changeStyleTd(strTableId, obj.colPos.right, "text-align: right");
                    }
                } if (obj.colPos.left != undefined) {
                    for (var i = 0; i < obj.colPos.left.length; i++) {
                        changeStyleTd(strTableId, obj.colPos.left, "text-align: left");
                    }
                }
            }
        }
        function changeStyleTd(strTableId, listTd, style) {
            if (listTd.length == 0) return null;
            x = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
            for (var i = 0; i < listTd.length; i++) {
                for (var j = 0; j < x.length; j++) {
                    x[j].cells[listTd[i]].style = style;
                }
            }
        }
        function addClassToColumn(strTableId, iColumn, strClassName) {
            if (iColumn == undefined) return null;
            x = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
            for (var j = 0; j < x.length; j++) {
                x[j].cells[iColumn].className += strClassName;
            }
        }
        function sortTable(strTableId) {
            var myTable = "#" + strTableId;
            var myTableBody = myTable + " tbody";
            var myTableRows = myTableBody + " tr";
            var myTableColumn = myTable + " th";
            var arrTableColumn = [];

            //Starting table state
            function initTable() {
                $(myTableColumn).each(function () {
                    if (this.innerHTML.indexOf("Sửa") === -1 && this.innerHTML.indexOf("input") === -1) arrTableColumn.push(this);
                });

                $(arrTableColumn).addClass("sorting");
                $(arrTableColumn).addClass("poiter");

            }

            //Table starting state
            initTable();

            //Table sorting function
            function sortTable(table, column, order) {
                var asc = order === 'asc';
                var tbody = table.find('tbody');
                //Sort the table using a custom sorting function by switching 
                //the rows order, then append them to the table body
                tbody.find('tr').sort(function (a, b) {
                    var aa = $('td:eq(' + column + ')', a).text();
                    var bb = $('td:eq(' + column + ')', b).text();
                    if (!isNaN(aa)) {
                        x = parseFloat(aa);
                        y = parseFloat(bb);
                        if (asc) {
                            if (x > y)
                                return 1;
                            else
                                return -1;
                        }
                        else {
                            if (x > y)
                                return -1;
                            else
                                return 1;
                        }
                    }
                    else {
                        if (asc) {
                            return aa.localeCompare(bb);
                        } else {
                            return bb.localeCompare(aa);
                        }
                    }
                }).appendTo(tbody);

            }
            //Heading click
            $(arrTableColumn).click(function () {
                //Remove the sort classes for all the column, but not the first
                $(arrTableColumn).not($(this)).removeClass("sorted-asc sorted-desc");

                //Set or change the sort direction
                if ($(this).hasClass("sorted-asc") || $(this).hasClass("sorted-desc")) {
                    $(this).toggleClass("sorted-asc sorted-desc");
                } else {
                    $(this).addClass("sorted-asc");
                }

                //Sort the table using the current sorting order
                sortTable($(myTable),
                    $(this).index(),
                    $(this).hasClass("sorted-asc") ? "asc" : "desc");

            });
            return {
                sortTable: sortTable
            };
        }
        function addClassName() {
            if (edu.util.checkValue(obj.arrClassName)) {
                var arrClassName = obj.arrClassName;
                var x = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
                for (var i = 0; i < x.length; i++) {
                    for (var j = 0; j < arrClassName.length; j++) {
                        x[i].classList.add(arrClassName[j]);
                    }

                }
            }
        }
        function hidden_Order() {
            if (obj.bHiddenOrder == true) {
                var x = document.getElementById(strTableId).getElementsByTagName('tbody')[0].rows;
                for (var i = 0; i < x.length; i++) {
                    x[i].cells[0].style.display = 'none';
                }
            }
        }
        function hidden_Header() {
            if (edu.util.checkValue(obj.bHiddenHeader)) {
                if (obj.bHiddenHeader) {
                    $(".zone-pag-header" + strTableId).hide();
                }
            }
        }
    },
    /*
    -- author: tvhiep
    -- discription: Render pagination to any <div>
    -- date: 02/06/2018
   */
    loadPagination: function (strzoneId, strFuntionName, iDataRow, obj) {
        var me = this;
        //Dữ liệu null
        if (edu.util.checkValue(iDataRow) && iDataRow > 0) {
            //Trước đó chưa hiển thị phân trang thì sẽ hiển thị phân trang
            if (document.getElementsByClassName("zone-pag-footer" + strzoneId).length === 0) {
                me.pagInfoRender(strzoneId);
                ////Tùy chọn Cập nhật lại PageSizechange
                $("#dropPageSizechange" + strzoneId).val(me.pageSize_default).trigger('change');
                //Tạo dải phân cách giữa 2 thằng sau sẽ xóa
                $(".zone-pag-clear" + strzoneId).replaceWith('');
                $("#" + strzoneId).before('<div class="zone-pag-clear' + strzoneId + '" style="clear: both;"></div>');
            }
            me.pagButtonRender(strFuntionName, strzoneId, iDataRow, obj);
        } else {
            $(".zone-pag-footer" + strzoneId).replaceWith('');
            $(".change-" + strzoneId).html('');
            $("#" + strzoneId).html("Không tìm thấy dữ liệu");
        }
    },

    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <Select2_combo>
    -- date: 02/06/2018
   */
    /* [2026-12-01] O chon co nhieu dong TRUNG TEN (vd "Hoc thuc hanh/thuc tap ngoai truong" x6, CTDT cung ten giua cac khoa) -> tu ghep ma
       vao sau ten cac dong trung: "Ten (Ma)". Ma lay theo renderInfor.code, khong co thi cot MA / MA... / ..._MA dau tien co gia tri.
       Ten khong trung giu nguyen; ten da chua ma thi thoi. Goi trong loadToCombo_data (bindData) nen ap cho moi o chon dung ham nay. */
    ghepMaKhiTrungTen: function (strDrop, data, strId, strCode) {
        try {
            if (!data || data.length < 2 || !strId) return;
            var $o = $(strDrop).find("option").filter(function () { return this.value !== "" && this.value !== "SELECTALL"; });
            if ($o.length < 2) return;
            var dem = {}, coTrung = false, k;
            $o.each(function () { var t = $.trim($(this).text()).toLowerCase(); dem[t] = (dem[t] || 0) + 1; });
            for (k in dem) if (dem[k] > 1) { coTrung = true; break; }
            if (!coTrung) return;
            var theoId = {};
            for (var i = 0; i < data.length; i++) if (data[i] && data[i][strId] != null) theoId[String(data[i][strId])] = data[i];
            var giaTri = function (v) { return v == null ? "" : String(v).trim(); };
            var layMa = function (r) {
                if (strCode && giaTri(r[strCode])) return giaTri(r[strCode]);
                if (giaTri(r.MA)) return giaTri(r.MA);
                for (var key in r) if ((/^MA[A-Z_]+$/.test(key) || /_MA$/.test(key)) && key !== "MAU" && giaTri(r[key])) return giaTri(r[key]);
                return "";
            };
            $o.each(function () {
                var t = $.trim($(this).text());
                if (dem[t.toLowerCase()] < 2) return;
                var r = theoId[String(this.value)];
                if (!r) return;
                var ma = layMa(r);
                if (!ma || t.indexOf(ma) >= 0) return;
                $(this).text(t + " (" + ma + ")");
            });
        } catch (ex) { }
    },
    loadToCombo_data: function (obj) {
        var me = this;
        var render_places = obj.renderPlace;
        var render = obj.renderInfor;
        var data = obj.data;
        //
        var dropToGen = "";
        var getList = "";
        var style = "";
        var stt = 0;
        var default_val = "";
        //
        var id = "";
        var parent_id = "";
        var name = "";
        var code = "";
        var type = "";
        var avatar = "";
        for (var i = 0; i < render_places.length; i++) {
            getList = "";
            type = "";
            avatar = "";
            stt = 0;
            //determine where to generate.. [how many places to gen?]
            if (edu.util.checkId(render_places[i].trim())) {
                dropToGen = "#" + render_places[i].trim();
                $(dropToGen).html("");
            }
            //determine data to generate
            if (data != undefined && data.length > 0) {
                if (edu.util.checkValue(render)) {//..[user]
                    id = render.id;
                    parent_id = edu.util.returnEmpty(render.parentId);
                    name = render.name;
                    code = render.code;
                    type = obj.type;
                    avatar = edu.util.returnEmpty(render.avatar);
                }
                else {//..[default]
                    id = 'ID';
                    parent_id = 'QUANHECHA_ID';
                    name = 'TEN';
                    code = 'MA';
                    type = obj.type;
                }
                comboRender();
            }
            else {
                getList += "<option value=''>-- Không tìm thấy dữ liệu! --</option>";
            }
            bindData();
            if (!default_val) onCache(render_places[i], $(dropToGen));

        }
        //processing function
        function comboRender() {
            getList += checkTitle();//check title
            //Lấy phần tử đầu tiên
            if (render != undefined) {
                default_val = render.default_val;
                if (default_val == 1) {
                    if (data.length > 0) {
                        default_val = data[0][render.id];
                    }
                }
            }
            for (var j = 0; j < data.length; j++) {
                //old code, i changed on 13/12/2018 into code behind
                //if (!edu.util.checkValue(data[j][parent_id])) {
                //    switch (type) {
                //        case 'order':
                //            stt++;
                //            style = stt + ".";
                //            extraRender(j);
                //            break;
                //        case 'unorder':
                //            style = "-";
                //            extraRender(j);
                //            break;
                //        default:
                //            style = "";
                //            extraRender(j);
                //    }
                //}
                if (data[j].THONGTIN8 === "CHON") {
                    default_val = data[j][id];
                    $(dropToGen).attr("resetto", data[j][id]);
                }
                switch (type) {
                    case 'order':
                        stt++;
                        style = stt + ".";
                        extraRender(j);
                        break;
                    case 'unorder':
                        style = "-";
                        extraRender(j);
                        break;
                    default:
                        style = "";
                        extraRender(j);
                }
            }
        }
        function checkTitle() {
            var title = '';
            if (edu.util.checkValue(obj.title)) {
                title += "<option value=''>" + obj.title + "</option>";
            }
            else {
                if (edu.util.checkValue(data[0].CHUNG_TENDANHMUC_TEN)) {
                    title += "<option value=''>Chọn " + data[0].CHUNG_TENDANHMUC_TEN.toLowerCase() + "</option>";
                }
            }
            if ($(dropToGen).attr("multiple") != undefined) {
                title += "<option value='SELECTALL'> Chọn tất cả</option>";
            }
            return title;
        }
        function extraRender(j) {
            if (render == undefined) {
                getList += "<option id='" + data[j][avatar] + "' value='" + data[j][id] + "' name='" + data[j][code] + "'>" + style + " " + data[j][name] + "</option>";
            }
            else {
                if (render.Render == undefined) {
                    var strName = "";
                    if (render != undefined && render.mRender != undefined) {
                        strName = render.mRender(j, data[j]);
                    } else {
                        strName = data[j][name];
                    }
                    getList += "<option id='" + data[j][avatar] + "' value='" + data[j][id] + "' name='" + data[j][code] + "'>" + style + " " + strName + "</option>";
                } else {
                    if (render.Render != undefined) {
                        getList += render.Render(j, data[j]);
                    }
                }
            }


            if (data.length > 1) {
                me.combonode = "";
                if (render != undefined && render.selectFirst == true) {
                    default_val = data[0][id];
                }

                if (edu.util.checkValue(parent_id)) {
                    getList += me.recursive_combo(obj, data[j][id], style);
                }
            }
            else {
                if (render != undefined && render.selectOne == true)
                    default_val = data[j][id];
                if (render != undefined && render.selectFirst == true) {
                    default_val = data[0][id];
                }
            }
        }
        function bindData() {

            $(dropToGen).html(getList);//fill data
            me.ghepMaKhiTrungTen(dropToGen, data, id, code); // [2026-12-01] ten trung -> ghep ma

            if ($(dropToGen).attr("multiple") !== undefined) {
                $(dropToGen).val("").trigger("change");
                $(dropToGen).on('select2:select', function (e) {
                    var dropId = "#" + this.id
                    var x = $(this).val();
                    if (x.length == 2) {
                        if (x[0] == "") {
                            $(this).val(x[1]).trigger("change");
                        }
                    }
                    if (x.includes("SELECTALL")) {
                        e.stopImmediatePropagation();
                        var arr = [];
                        var arrID = $(dropId + " option");
                        for (var k = 0; k < arrID.length; k++) {
                            var temVal = arrID[k].value;
                            if (temVal !== "" && temVal !== "SELECTALL") arr.push(temVal);
                        }
                        $(dropId).val(arr).trigger("change").trigger({ type: 'select2:select' });

                    }
                });
            }

            if (default_val) {
                $(dropToGen).val(default_val).trigger("change").trigger({ type: 'select2:select' });
            }
        }
        function onCache(strId, dropToGen) {
            var strDropBox_Id = "";
            if (me.onCache !== "2") strDropBox_Id = edu.system.strChucNang_Id + strId;

            if (me.onCache) {
                if (me.onCache.indexOf("#") !== -1) {
                    if (me.onCache.indexOf(strId) !== -1) {
                        var tempSave = localStorage.getItem(strDropBox_Id);
                        if (tempSave) {
                            if (data.find(e => e.ID === tempSave)) {
                                dropToGen.val(tempSave);
                                if (strId.indexOf("dr") === 0) {
                                    dropToGen.trigger("change");
                                    dropToGen.trigger({ type: 'select2:select' });
                                }
                            }
                        }
                        if (strId.indexOf("dr") === 0) {
                            dropToGen.on("select2:select", function () {
                                localStorage.setItem(strDropBox_Id, this.value);
                            });
                        }
                    }
                } else {
                    var tempSave = localStorage.getItem(strDropBox_Id);
                    if (tempSave) {
                        if (data.find(e => e.ID === tempSave)) {
                            dropToGen.val(tempSave).trigger("change");
                            dropToGen.trigger({ type: 'select2:select' });
                        }
                    }
                    dropToGen.on("select2:select", function () {
                        localStorage.setItem(strDropBox_Id, this.value);
                    });
                }

            }
        }
    },
    recursive_combo: function (obj, parentid, parentStyle) {
        var me = this;
        var data = obj.data;
        //
        var id = '';
        var parent_id = '';
        var name = '';
        var code = '';
        var type = '';
        var avatar = "";
        var style;
        var stt;
        if (data.length > 0) {
            var render = obj.renderInfor;
            if (edu.util.checkValue(render)) {//determine data to generate..[user]
                id = render.id;
                parent_id = render.parentId;
                name = render.name;
                code = render.code;
                type = obj.type;
                avatar = edu.util.returnEmpty(render.avatar);
            }
            else {//determine data to generate..[default]
                id = 'ID';
                parent_id = 'QUANHECHA_ID';
                name = 'TEN';
                code = 'MA';
                type = obj.type;
            }
            comboRender();
        }
        return me.combonode;
        //processing function
        function comboRender() {
            stt = 0;
            for (var i = 0; i < data.length; i++) {
                if (data[i][parent_id] == parentid) {
                    switch (type) {
                        case 'order':
                            stt++;
                            style = parentStyle + stt + ".";
                            extraRender(i);
                            break;
                        case 'unorder':
                            style = parentStyle + "--";
                            extraRender(i);
                            break;
                        default:
                            style = parentStyle + "--";
                            extraRender(i);
                    }
                }
            }
        };
        function extraRender(i) {
            me.combonode += "<option id='" + data[i][avatar] + "' value='" + data[i][id] + "'>" + style + " " + data[i][name] + "</option>";
            me.recursive_combo(obj, data[i][id], style);
        };
    },
    loadToCombo_detail: function (dropToGen, activeId) {
        var checkId = edu.util.checkId(dropToGen);
        if (checkId) {
            var dropToGen_Id = "#" + dropToGen;
            $(dropToGen_Id).val(activeId).trigger("change");//active data
        }
    },
    localStorageDrop: function (strId) {
        $('#' + strId).on('select2:select', function (e) {
            localStorage.setItem(edu.system.strChucNang_Id + strId, edu.util.getValById(strId));
        });
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <Radio>
    -- date: 10/01/2019
    */
    loadToCheckBox_data: function (obj) {
        //usage:
        //var obj = {
        //    renderPlace: "zone",
        //    data: [],
        //    prefix: "toanha_",
        //    name:"TEN",
        //    id: "ID"
        //};
        //edu.system.loadToCheckBox_data(obj);

        var me = this;
        var render = obj.renderPlace;
        var data = obj.data;
        var prefix = obj.prefix;
        var name = obj.name;
        var id = obj.id;

        var place = "#" + render;
        var html = '';
        $(place).html(html);
        for (var i = 0; i < data.length; i++) {
            html += '<div class="checkbox">';
            html += '<label>';
            html += '<input type="checkbox" id="' + prefix + data[i][id] + '"> ' + data[i][name];
            html += '</label>';
            html += '</div>';
        }
        $(place).html(html);
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <Radio>
    -- date: 24/11/2018
    */
    loadToRadio_data: function (obj) {
        var me = this;
        var render_places = obj.renderPlace;
        var name = obj.name;
        var data = obj.data;
        var title = obj.title;

        var place = "#" + render_places;
        var html = '';
        $(place).html(html);
        if (edu.util.checkValue(title)) {
            html += '<span class="italic">' + title + ": </span>";
        }
        for (var i = 0; i < data.length; i++) {
            html += '<div class="radio">';
            html += '<label>';
            html += '<input type="radio" id="' + name + data[i].ID + '" name="' + name + '" class="' + name + '" value="' + data[i].ID + '"/>';
            html += ' ' + data[i].TEN + " ";
            html += '</label>';
            html += '</div >';
        }
        $(place).html(html);
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <Treejs>
    -- date: 02/06/2018
    */
    loadToTreejs_data: function (obj) {
        var me = this;
        var data = obj.data;
        var render = obj.renderInfor;
        var render_places = obj.renderPlaces;
        var iStringSplit = obj.splitString;

        if (iStringSplit == undefined) iStringSplit = 30;
        if (render == undefined) render = {
            id: "ID",
            parentId: "CHUCNANGCHA_ID",
            name: "TENCHUCNANG",
            code: ""
        };

        var id = render.id;
        var parent_id = render.parentId;
        var name = render.name;

        var place = "";
        for (var p = 0; p < render_places.length; p++) {
            var node = "";
            node += '<ul>';
            if (edu.util.checkId(render_places[p])) {//determine where to generate.. [how many places to gen?]
                place = "#" + render_places[p];
                $(place).html("");
                $(place).jstree('destroy');
            }
            if (data.length > 0) {
                node += userRender(data, null);
            }
            else {
                node += '<li>Không tìm thấy dữ liệu!</li>';
            }
            node += '</ul>';
            $(place).append(node);
            configTreejs();
        }
        //processing functions
        function userRender(obj, parentId) {
            var row = "";
            for (var i = 0; i < obj.length; i++) {
                if (obj[i][parent_id] == parentId) {
                    if (render.Render == undefined) {
                        var strName = "";
                        if (render != undefined && render.mRender != undefined) {
                            strName = render.mRender(i, obj[i]);
                        } else {
                            strName = obj[i][name];
                        }
                        row += '<li class="btnEvent jstree-open" id="' + obj[i][id] + '" title="' + obj[i][name] + '">' + edu.util.splitString(strName, iStringSplit);
                    } else {
                        if (render.Render != undefined) {
                            row += render.Render(i, obj[i]);
                        }
                    }
                    row += '<ul>';
                    row += userRender(obj, obj[i][id]);
                    row += '</ul>';
                    row += '</li>';
                }
            }
            return row;
        }

        function configTreejs() {
            //1. check
            if (edu.util.checkValue(obj.check)) {
                var arr_checked = obj.arrChecked;
                //1. config to allow check in treejs
                $(place).jstree({
                    "checkbox": {
                        "keep_selected_style": false
                    },
                    "plugins": ["checkbox"]
                });
                //2.the way to refresh treejs --> when update something new
                $(place).one("refresh.jstree", function (e, data) {
                    if (edu.util.checkValue(arr_checked)) {
                        for (var i = 0; i < arr_checked.length; i++) {
                            data.instance.select_node(arr_checked[i]);
                        }
                    }
                }).jstree(true).refresh();
            }
            //2. style user
            else {
                if (edu.util.checkValue(obj.style)) {//user style-user
                    $(place).jstree({
                        "types": {
                            "default": {
                                "icon": obj.style
                            }
                        },
                        "plugins": ["types"]
                    });
                }
                else {
                    $(place).jstree();//default user
                }
                $(place).jstree(true).refresh();
                $(place).one("refresh.jstree").jstree(true).refresh();
            }
        }
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <List>Render data into <List>
    -- date: 02/06/2018
    */
    loadToList_data: function (obj) {
        var me = this;
        var data = obj.data;
        var renderInfor = obj.renderInfor;
        var id = renderInfor.id;
        var name = renderInfor.name;
        var amount = renderInfor.amount;
        var render_places = obj.renderPlaces;
        var place = "";
        var list_html = '';

        for (var p = 0; p < render_places.length; p++) {
            list_html = '';
            if (edu.util.checkId(render_places[p])) {//determine where to generate.. [how many places to gen?]
                place = "#" + render_places[p];
                $(place).html("");
            }
            for (var i = 0; i < data.length; i++) {
                list_html += '<li class="list-group-item">' + (i + 1) + ". " + data[i][name] + '<span class="badge">' + (i + 1) + '</span></li>';
            }
            $(place).append(list_html);
        }
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <Tab>
    -- date: 02/06/2018
    */
    loadToTab_data: function (obj) {
        var me = this;
        var data = obj.data;
        var renderInfor = obj.renderInfor;
        var id = renderInfor.id;
        var name = renderInfor.name;
        var renderPlace = obj.renderPlace;

        var tabhead_html = '';
        var tab_index = 0;
        var active_id = '';
        var active = "";
        if (edu.util.checkId(renderPlace)) {
            var tabhead_id = '#' + renderPlace;
            $(tabhead_id).html("");
        }
        for (var i = 0; i < data.length; i++) {
            tab_index = (i + 1);
            if (i == 0) {
                active = 'active';
                active_id = data[i][id];
            } else {
                active = '';
            }
            tabhead_html += '<li class="' + active + '"><a href="#tab' + tab_index + '" data-toggle="tab" aria-expanded="false" id="' + data[i][id] + '">' + data[i][name] + '</a></li>';
        }

        $(tabhead_id).append(tabhead_html);
        return active_id;
    },
    switchTab: function (openTab_id) {
        var x = $('a[href="#' + openTab_id + '"]')[0].parentElement.parentElement;
        var arrli = x.getElementsByTagName('li');
        var arrId = [];
        for (var i = 0; i < arrli.length; i++) {
            arrId.push($(arrli[i].getElementsByTagName('a')[0]).attr('href').replace(/#/g, ""));
        }

        for (var i = 0; i < arrli.length; i++) {
            arrli[i].classList.remove("active");
        }

        for (var i = 0; i < arrId.length; i++) {
            document.getElementById(arrId[i]).classList.remove("active");
        }

        $('a[href="#' + openTab_id + '"]')[0].parentElement.classList.add("active");
        document.getElementById(openTab_id).classList.add("active");
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render data into <popover>
    -- date: 02/06/2018
    */
    loadToPopover_data: function (obj) {
        //Usage
        //var objParam = {
        //    obj: obj,
        //    title: "",
        //    content: function(){ do html and then return html},
        //    event: 'hover',
        //    place: 'right',
        //}
        //edu.system.loadToPopover_data(objParam);

        $(obj.obj).popover({
            title: obj.title,
            content: obj.content,
            trigger: obj.event,
            html: true,
            placement: obj.place,
        });
        $(obj.obj).popover('show');
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render progressBar
    -- date: 02/06/2018
    */
    getProgressBar: function (obj) {
        //--date    : 30/05/2018
        //--Object  : obj{title, items, renderPlace}
        var me = this;
        var html = '';
        var render_place = '';
        var tile = '';
        var items = '';
        var objNotify = {};
        //1. check renderPlace
        if (edu.util.checkValue(obj.renderPlace)) {
            render_place = obj.renderPlace;
        }
        else {
            objNotify = {
                content: "Not found place to gen html - wrong id name!",
                type: "w"
            }
            me.alertOnModal(objNotify);
            return false;
        }
        if (!edu.util.checkId(render_place)) {
            objNotify = {
                content: "Not found place to gen html- wrong id name!",
                type: "w"
            }
            me.alertOnModal(objNotify);
            return false;
        }
        //2. check title
        if (edu.util.checkValue(obj.title)) {
            tile = obj.title;
        }
        else {
            tile = "Tổng số lượng";
        }
        //3. check title
        if (edu.util.checkValue(obj.items)) {
            items = obj.items;
        }
        else {
            items = 'Chưa xác định!';
        }
        //4. gen html
        html += '<div class="box-body" style="padding: 1px 3px">';
        html += '<div class="box-body" style="padding-left:0px; padding-right:0px;">';
        html += '<div class="clearfix">';
        html += '<span class="pull-left">' + tile + ': <span id="items_' + render_place + '">' + items + '</span></span>';
        html += '<small id="percent_lable_' + render_place + '" class="pull-right" style="font-weight:bold; font-size:15px">0%</small>';
        html += '</div>';
        html += '<div class="progress progress-sm active" style="margin-bottom:0px;">';
        html += '<div id="percent_' + render_place + '" class="progress-bar progress-bar-success" role="progressbar" aria-valuenow="20" aria-valuemin="0" aria-valuemax="100" style="width: 0%;">';
        html += '</div>';
        html += '</div>';
        html += '</div>';
        html += '<div class="clear"></div>';
        html += '</div>';
        $("#" + render_place).html(html);
        //remove effect
        var $percent = "#percent_" + render_place;
        me.removeEffectProgressBar($percent);
    },
    updateProgressBar: function (obj) {
        //--date    : 30/05/2018
        //--Render  : percent_lable_, percent_, 
        //--Object  : obj{items, completed, renderPlace}
        var me = this;
        var render_place = '';
        var items = 0;
        var completed = 0;
        //1. check renderPlace
        if (edu.util.checkValue(obj.renderPlace)) {
            render_place = obj.renderPlace;
        }
        else {
            objNotify = {
                content: "Not found place to gen html - wrong id name!",
                type: "w"
            }
            me.alertOnModal(objNotify);
            return false;
        }
        if (!edu.util.checkId(render_place)) {
            objNotify = {
                content: "Not found place to gen html- wrong id name!",
                type: "w"
            }
            me.alertOnModal(objNotify);
            return false;
        }
        if (edu.util.checkValue(obj.items)) {
            items = obj.items;
        }
        else {
            objNotify = {
                content: "Not indentify param_items!",
                type: "w"
            }
            me.alertOnModal(objNotify);
        }
        if (edu.util.checkValue(obj.completed)) {
            completed = obj.completed;
        }
        else {
            objNotify = {
                content: "Not indentify param_completed!",
                type: "w"
            }
            me.alertOnModal(objNotify);
        }
        //2. get id - process
        var $percent_lable = "#percent_lable_" + render_place;
        var $percent = "#percent_" + render_place;
        var iPercent = ((completed / items) * 100).toFixed(2);
        //3. update percent
        $($percent_lable).html(iPercent + "%");
        $($percent).css("width", iPercent + "%");
        if (completed == items) {
            objNotify = {
                content: "Tiến trình chạy thành công!",
                type: "i"
            }
            me.alertOnModal(objNotify);
            $("#" + render_place).html('');
        }
        me.addEffectProgressBar($percent);
    },
    addEffectProgressBar: function ($percent) {
        $($percent).addClass("progress-bar-striped");
    },
    removeEffectProgressBar: function ($percent) {
        $($percent).removeClass("progress-bar-striped");
    },
    /*--------------------------------------
    Discri: Cache data (chrome - 4.0, ie - 8.0, firefox - 3.5, opera - 11.5)
    Author: nnthuong
    DateOf: 05/06/2018 
    */
    getCache_LocalStore: function (name, key) {
        //name  : name of the param localstorage, 
        //key   : value to compare and get data from db or cache? if key is null --> get all
        //obj   : {key: {}, data: [{}]}
        var obj;
        if (typeof Storage !== "undefined") {
            if (edu.util.checkValue(localStorage.getItem(name))) {
                var dtCached = JSON.parse(localStorage.getItem(name));
                if (edu.util.checkValue(key)) {//return by key
                    var strKey = '';
                    var dtData = '';
                    for (var i = 0; i < dtCached.length; i++) {
                        strKey = dtCached[i].key;
                        dtData = dtCached[i].data;
                        if (strKey == key) {
                            obj = dtData;
                        }
                    }
                }
                else {//return all
                    obj = dtCached;
                }
            }
            else {//cache not initial
                obj = [];
            }
        }
        else {// cache not support
            obj = [];
            alert("Bạn nên nâng cấp trình duyệt để được hỗ trợ tốt hơn!");
        }
        return obj;
    },
    setCache_LocalStore: function (name, dtCache) {
        if (typeof Storage !== "undefined") {
            //0. value is a arr obj: example --> [{key: "", data: [{"ID":"", "":""},{"ID":""}]}, {key: "", data: [{}, {}]}]
            //1. check name befor create a new name of param
            //2. update for the same key
            //3. create a new name of param
            localStorage.setItem(name, JSON.stringify(dtCache));
        }
        else {
            alert("Bạn nên nâng cấp trình duyệt để được hỗ trợ tốt hơn!");
        }
    },
    delCache_LocalStore: function (name) {
        localStorage.removeItem(name);
    },
    /*--------------------------------------
    -- author: nnthuong
    -- discription: Render chartjs
    -- date: 02/06/2018
    */
    barChart: function (obj) {
        //Usage
        //var datasets = [
        //    {
        //        label: "Tổng",
        //        data: me.data_NhanSuTong,
        //        backgroundColor: '#eeff56'
        //    },
        //    {
        //        label: 'Tăng',
        //        data: me.data_NhanSuTang,
        //        backgroundColor: '#36a2eb'
        //    }
        //];
        //var labels = me.arr_month;
        //var objChart = {
        //    placement: "barChart",
        //    data: datasets,
        //    labels: labels,
        //    title: "BIỂU ĐỒ THỐNG KÊ TÀI CHÍNH THEO KHÓA "
        //}
        //edu.system.barChart(objChart);

        var ctx = document.getElementById(obj.placement).getContext('2d');
        var config = {
            type: 'bar',
            data: {
                datasets: obj.data,
                labels: obj.labels
            },
            options: {
                responsive: true,
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    position: 'bottom',
                    text: obj.title
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                },
                scales: {
                    yAxes: [{
                        ticks: {
                            beginAtZero: true,
                            callback: function (value, index, values) {
                                if (parseInt(value) >= 1000) {
                                    return '$' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                                } else {
                                    return '$' + value;
                                }
                            }
                        }
                    }]
                },
                tooltips: {
                    callbacks: {
                        label: function (tooltipItem, data) {
                            return tooltipItem.yLabel.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                        },
                    },
                }
            }
        };
        //create a new chart in the intefacce
        var myChart = new Chart(ctx, config);
    },
    lineChart: function (obj) {
        //Usage
        //var datasets = [
        //    {
        //        label: "Tieu de",
        //        data: me.data_SameAge
        //    }
        //];
        //var labels = me.data_UniqAge;
        //var obj = {
        //    placement: "areaChart_Tuoi",
        //    data: datasets,
        //    labels: labels,
        //    titletooltip: labels,
        //    title: "THỐNG KÊ THEO ĐỘ TUỔI"
        //}
        //edu.system.lineChart(obj);


        var ctx = document.getElementById(obj.placement).getContext('2d');
        var config = {
            type: 'line',
            data: {
                newTitleTooltips: obj.titletooltip,
                labels: obj.labels,
                datasets: obj.data
            },
            options: {
                responsive: true,
                legend: {
                    display: true,
                    position: 'top',
                },
                title: {
                    display: true,
                    position: 'bottom',
                    text: obj.title
                },
                tooltips: {
                    mode: 'point',
                    callbacks: {
                        title: function (tooltipItems, data) {
                            var newtitle_tooltip = "";
                            tooltipItems.forEach(function (tooltipItem) {
                                newtitle_tooltip = data.newTitleTooltips[tooltipItem.index];
                            });
                            return newtitle_tooltip;
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        };
        var myLineChart = new Chart(ctx, config);
    },
    doughnutChart: function (obj) {
        //-------------
        //- CHART -
        //-------------
        //var datasets = [
        //    {
        //        data: [me.iGioiTinhNam, me.iGioiTinhNu],
        //        backgroundColor: ['#eeff56', '#36a2eb']
        //    }
        //];
        //var objChart = {
        //    placement: "pieChart_GioiTinh",
        //    data: datasets,
        //    title: "THỐNG KÊ TỶ LỆ GIỚI TÍNH",
        //    labels: ["Nam", "Nữ"],
        //    type: "pie" //pie or dougnut
        //}
        //edu.system.doughnutChart(objChart);

        if (!edu.util.checkValue(obj.labels)) {
            obj.labels = [];
        }
        if (!edu.util.checkValue(obj.type)) {
            obj.type = "doughnut"
        }

        var ctx = document.getElementById(obj.placement).getContext('2d');
        var config = {
            type: obj.type,
            data: {
                datasets: obj.data,
                labels: obj.labels
            },
            options: {
                responsive: true,
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    position: 'bottom',
                    text: obj.title
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        };
        var myPieChart = new Chart(ctx, config);
    },
    /*
     **************************************************************************
     ********* orde: [3] ******************************************************
     ********* name: KHOI HAM TRUY VAN DU LIEU DB *****************************
     ********* disc: **********************************************************
     **************************************************************************
     */
    /*----------------------------------------------
    --Author: nnthuong
    --Date of created: 22/05/2018
    --Discription: [1] HangDoi from db (1 HangDoi <==> 1 Task)
    ----------------------------------------------*/
    getList_HangDoi: function (obj, resolve, reject, callback) {
        var me = this;
        var strLoaiNhiemVu_Id = obj.strLoaiNhiemVu;
        var strNguoiThucHien_Id = me.userId;
        var strTuKhoa = "";
        var pageIndex = 1;
        var pageSize = 1000;

        me.beginLoading();
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                        else {
                            me.taskControl(dtResult);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve(dtResult);
                        }
                        else if (typeof callback === "function") {
                            callback(dtResult);
                        }
                        else {
                            me.taskControl(dtResult);
                        }
                    }
                }
                else {
                    me.endLoading();
                    me.alert("CMS_HangDoiTuTao.LayDanhSachHangDoi: " + data.Message, "w");
                }
                me.endLoading();
            },
            error: function (er) {
                me.endLoading();
                me.alert("CMS_HangDoiTuTao.LayDanhSachHangDoi (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: 'CMS_HangDoiTuTao/LayDanhSach',

            contentType: true,

            data: {
                'strLoaiNhiemVu_Id': strLoaiNhiemVu_Id,
                'strNguoiThucHien_Id': strNguoiThucHien_Id,
                'strTuKhoa': strTuKhoa,
                'pageIndex': pageIndex,
                'pageSize': pageSize
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getDetail_HangDoi: function (obj, resolve, reject, callback) {
        var me = this;
        var strId = obj.strHangDoi_Id;

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var objRespond = {
                        id: "",
                        iTongDuLieuDaHoanThanh: 0,
                        iTongDuLieuCanThucHien: 0,
                    };
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                        //create objRespond
                        objRespond.id = obj.strHangDoi_Id;
                        objRespond.iTongDuLieuDaHoanThanh = dtResult[0].TONGDULIEUDAHOANTHANH;
                        objRespond.iTongDuLieuCanThucHien = dtResult[0].TONGDULIEUCANTHUCHIEN;
                        //
                        console.log("objRespond_Queue: " + objRespond);
                        if (typeof resolve === "function") {
                            resolve(objRespond);
                            //me.updateStatus_Task(obj);
                            //me.getList_XuLyNhiemVu(strHangDoi_Id);
                        }
                        else if (typeof callback === "function") {
                            callback(objRespond, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve(objRespond);
                        }
                        else if (typeof callback === "function") {
                            callback(objRespond);
                        }
                    }
                }
                else {
                    me.endLoading();
                    me.alert("CMS_HangDoiTuTao.LayChiTietHangDoi: " + data.Message, "w");
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("CMS_HangDoiTuTao.LayChiTietHangDoi (er): " + JSON.stringify(er), "w");
                reject();
            },
            type: 'GET',
            action: 'CMS_HangDoiTuTao/LayChiTiet',

            contentType: true,

            data: {
                'strId': strId
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    getList_XuLyNhiemVu: function (obj, resolve) {
        var me = this;
        var iTinhTrang = 0;
        var strHangDoi_Id = obj.strHangDoi_Id;
        var strNguoiThucHien_Id = me.userId;
        var strTuKhoa = obj.strTuKhoa;
        var pageIndex = obj.pageIndex;
        var pageSize = obj.pageSize;

        me.makeRequest({
            success: function (data) {
                if (typeof resolve == "function") {
                    resolve(data, obj.strHangDoi_Id);
                }
            },
            error: function (er) {
                resolve(data, obj.strHangDoi_Id, JSON.stringify(er));
            },
            type: 'GET',
            action: 'CMS_HangDoiTuTao/LayDSXuLyNhiemVu_HangDoi',

            contentType: true,

            data: {
                'dTinhTrang': iTinhTrang,
                'strHangDoi_Id': strHangDoi_Id,
                'strNguoiThucHien_Id': strNguoiThucHien_Id,
                'strTuKhoa': strTuKhoa,
                'pageIndex': pageIndex,
                'pageSize': pageSize
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    save_XuLyNhiemVu: function (obj, resolve, reject, callback) {
        var me = this;
        //data, strHangHoi_Id
        var strNguoiThucHien_Id = me.userId;
        var strNhiemVu_Id = obj.strNhiemVu_Id;
        //for(obj.data){
        me.makeRequest({
            success: function (data) {
                if (typeof resolve == "function") {
                    resolve(data, obj.strHangDoi_Id);
                }
            },
            error: function (er) {
                resolve(data, obj.strHangDoi_Id, JSON.stringify(er));
            },
            type: 'POST',
            action: 'CMS_HangDoiTuTao/XuLyNhiemVu_HangDoi',

            contentType: true,

            data: {
                'strNguoiThucHien_Id': strNguoiThucHien_Id,
                'strId': strNhiemVu_Id
            },
            fakedb: [
            ]
        }, false, false, false, null);
        //}
    },

    createHangDoi: function (objHangDoi) {
        var me = edu.system;
        $("#tblTaskBar_" + objHangDoi.strName).delegate('.btnStart', 'click', function (e) {
            e.stopImmediatePropagation()
            var strId = this.id;
            var strHangDoi_Id = strId.replace(/start_hangdoi/g, "");
            if (edu.util.checkValue(strHangDoi_Id)) {
                me.excuteHangDoi(objHangDoi, strHangDoi_Id);
            }
        });
        $("#tblTaskBar_" + objHangDoi.strName).delegate('.btnCancle', 'click', function (e) {
            e.stopImmediatePropagation()
            var strId = this.id;
            strHangDoi_Id = strId.replace(/cancle_hangdoi/g, "");
            if (edu.util.checkValue(strHangDoi_Id)) {
                //huy
                console.log("Huy");
            }
            //me.enableButton_Start(strHangDoi_Id);
        });
        getList_HangDoi();
        function getList_HangDoi() {
            var strLoaiNhiemVu_Id = objHangDoi.strLoaiNhiemVu;
            var strNguoiThucHien_Id = me.userId;
            var strTuKhoa = "";
            var pageIndex = 1;
            var pageSize = 1000;

            me.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        genHTML_HangDoi(data.Data, data.Pager);
                        genHistory_HangDoi(data.Data, data.Pager);
                    }
                    else {
                        me.alert("CMS_HangDoiTuTao.LayDanhSachHangDoi: " + data.Message, "w");
                    }
                },
                error: function (er) {
                    me.alert("CMS_HangDoiTuTao.LayDanhSachHangDoi (er): " + JSON.stringify(er), "w");
                },
                type: 'GET',
                action: 'CMS_HangDoiTuTao/LayDanhSach',

                contentType: true,

                data: {
                    'strLoaiNhiemVu_Id': strLoaiNhiemVu_Id,
                    'strNguoiThucHien_Id': strNguoiThucHien_Id,
                    'strTuKhoa': strTuKhoa,
                    'pageIndex': pageIndex,
                    'pageSize': pageSize
                },
                fakedb: [

                ]
            }, false, false, false, null);
        }
        function genHTML_HangDoi(data, iPager) {
            var obj = {};
            var html = "";
            var place = "#tblTaskBar_" + objHangDoi.strName + ">tbody";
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
                        var iper = Math.round((((iTongDuLieu_HoanThanh / iTongDuLieu) * 100)), 0);
                        html = "";
                        html += '<tr id="thanhtientrinh_' + objHangDoi.strName + strHangDoi_Id + '" style="margin-bottom: 5px">';
                        html += '<td style="width: 200px">- Thanh tiến trình ' + edu.util.returnEmpty(data[i].TEN) + '</td>';
                        html += '<td class="td-right">';
                        html += '<div id="probar_' + objHangDoi.strName + strHangDoi_Id + '">';
                        html += '</div>';
                        html += '</td>';
                        html += '<td style="width: 100px">';
                        html += '<div id="action_' + objHangDoi.strName + '" class="pull-right">';
                        html += '<a class="btn btn-primary btnStart" id="start_hangdoi' + strHangDoi_Id + '"><i class="fa fa-play"></i> Bắt đầu</a>';
                        html += '</div></td>';
                        html += '</tr>';
                        $(place).append(html);
                        me.genHTML_Progress('probar_' + objHangDoi.strName + strHangDoi_Id, iTongDuLieu);
                        $("#probar_" + objHangDoi.strName + strHangDoi_Id + " #percentInDS").attr("style", "width:" + iper + "%");
                        if (iTongDuLieu_HoanThanh !== 0) {
                            $("#probar_" + objHangDoi.strName + strHangDoi_Id + " #zonepercentInDS").attr("title", iTongDuLieu_HoanThanh);
                            $("#probar_" + objHangDoi.strName + strHangDoi_Id + " #zoneShowLog").html("" + iTongDuLieu_HoanThanh + "/" + iTongDuLieu + " (" + iper + "%)");
                        }

                    }
                    else {
                        count_HangDoi++;
                    }
                }
                //.check exitance HangDoi
                if (count_HangDoi == data.length) {
                    $(place).append("");
                } else {
                    var row = '<div class="col-sm-3 item-search" style="min-width: 220px">';
                    row += '<select id="dropSearch_SoLuong_' + objHangDoi.strName + '" class="select-opt" style="width:100% !important">';
                    row += '<option id="" value="10">10 luồng cùng chạy</option>';
                    row += '<option id="" value="2">Chạy tuần tự</option>';
                    row += '<option id="" value="30">30 luồng cùng chạy</option>';
                    row += '<option id="" value="50">50 luồng cùng chạy</option>';
                    row += '<option id="" value="100">100 luồng cùng chạy</option>';
                    row += '</select>';
                    row += '</div>';
                    $(place).prepend(row);
                    $('#dropSearch_SoLuong_' + objHangDoi.strName).on('change', function () {
                        me.iGioiHanLuong = $('#dropSearch_SoLuong_' + objHangDoi.strName).val();
                    });
                }
            }
        }

        function genHistory_HangDoi(data, iPager) {
            var strTable_Id = "tblHistory_" + objHangDoi.strName;
            var html = '';
            html += '<tr>';
            html += '<th class="td-center td-fixed">#</th>';
            html += '<th>Người thực hiện</th>';
            html += '<th>Ngày thực hiện</th>';
            html += '<th class="td-center">Tổng thực hiện</th>';
            html += '<th class="td-center">Tổng hoàn thành</th>';
            html += '</tr>';
            $("#" + strTable_Id + " thead").html(html);
            var jsonForm = {
                strTable_Id: strTable_Id,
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
            me.loadToTable_data(jsonForm);
        }
    },
    excuteHangDoi: function (objHangDoi, strHangDoi_Id) {
        var me = edu.system;
        var iThanhCong = 0;
        var iThatBai = 0;
        var iTongDuLieu = 0;
        //me.iGioiHanLuong = 1;

        // Trang khai objHangDoi.process = { title, fileName, ... } (xem edu.process.runHangDoi trong Corei/processrun.js)
        // thì "Bắt đầu" chạy từng nhiệm vụ trong form tiến trình chung; không khai (hoặc máy khách chưa có processrun mới) thì chạy kiểu cũ bên dưới.
        if (objHangDoi.process && edu.process && typeof edu.process.runHangDoi === "function") {
            var pc = {}, k;
            for (k in objHangDoi.process) pc[k] = objHangDoi.process[k];
            pc.queueId = strHangDoi_Id;
            // dòng "Hàng đợi: ..." lấy từ chữ đang hiện ở thanh tiến trình ("- Thanh tiến trình <tên>: <ngày giờ tạo>")
            var strTenHangDoi = $("#thanhtientrinh_" + objHangDoi.strName + strHangDoi_Id + " td").first().text().replace(/^\s*-\s*Thanh tiến trình\s*/i, "").trim();
            pc.subTitles = [].concat(strTenHangDoi ? ["Hàng đợi: " + strTenHangDoi] : [], pc.subTitles || []);
            // ô "n luồng cùng chạy" trên thanh tiến trình: "Chạy tuần tự" (giá trị 2) = từng nhiệm vụ một
            pc.concurrency = pc.concurrency || function () { return me.iGioiHanLuong == 2 ? 1 : (parseInt(me.iGioiHanLuong, 10) || 10); };
            pc.onClose = function (sum) {
                if (typeof objHangDoi.callback == "function") objHangDoi.callback();
                me.createHangDoi(objHangDoi);//vẽ lại thanh tiến trình theo số liệu thật của máy chủ (hàng đợi xong thì biến mất)
                if (typeof objHangDoi.process.onClose == "function") objHangDoi.process.onClose(sum);
            };
            edu.process.runHangDoi(pc);
            return;
        }

        getList_XuLyNhiemVu();
        function getList_XuLyNhiemVu() {
            var iTinhTrang = 0;
            var strNguoiThucHien_Id = me.userId;
            var strTuKhoa = "";
            var pageIndex = 1;
            var pageSize = 1000000;

            me.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        iTongDuLieu = data.Data.length;
                        if (me.iGioiHanLuong == 2) {
                            me.genHTML_Progress('probar_' + objHangDoi.strName + strHangDoi_Id, Math.ceil(iTongDuLieu / 20));
                            //me.iGioiHanLuong = 1;
                            var arrId = [];
                            for (var i = 0; i < iTongDuLieu; i++) {
                                arrId.push(data.Data[i].ID);
                                if (arrId.length == 20) {
                                    save_XuLyNhiemVu(arrId, i);
                                    arrId = [];
                                }
                            }
                        } else {
                            me.genHTML_Progress('probar_' + objHangDoi.strName + strHangDoi_Id, iTongDuLieu);
                            //me.iGioiHanLuong = 1;
                            for (var i = 0; i < iTongDuLieu; i++) {
                                //if (data.Data[i].TINHTRANG == 0) continue;
                                save_XuLyNhiemVu([data.Data[i].ID], i);
                            }
                        }

                    }
                    else {
                        me.alert('CMS_HangDoiTuTao/LayDSXuLyNhiemVu_HangDoi: ' + data.Message, "w");
                    }
                },
                error: function (er) {
                    me.alert('CMS_HangDoiTuTao/LayDSXuLyNhiemVu_HangDoi: ' + JSON.stringify(er), "w");
                },
                type: 'GET',
                action: 'CMS_HangDoiTuTao/LayDSXuLyNhiemVu_HangDoi',

                contentType: true,

                data: {
                    'dTinhTrang': iTinhTrang,
                    'strHangDoi_Id': strHangDoi_Id,
                    'strNguoiThucHien_Id': strNguoiThucHien_Id,
                    'strTuKhoa': strTuKhoa,
                    'pageIndex': pageIndex,
                    'pageSize': pageSize,
                },
                fakedb: [

                ]
            }, false, false, false, null);
        }
        function save_XuLyNhiemVu(strNhiemVu_Id, iTongDuLieu_HoanThanh) {
            var strNguoiThucHien_Id = me.userId;
            //for(obj.data){
            me.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        iThanhCong += strNhiemVu_Id.length;
                    }
                    else {
                        edu.system.alert(data.Message);
                        iThanhCong += strNhiemVu_Id.length;
                        //iThatBai += strNhiemVu_Id.length;
                    }
                },
                error: function (er) {
                    iThatBai += strNhiemVu_Id.length;
                    me.alert('CMS_HangDoiTuTao/XuLyNhiemVu_HangDoi: ' + JSON.stringify(er), "w");
                },
                type: 'POST',
                action: 'CMS_HangDoiTuTao/XuLyNhiemVu_HangDoi',
                complete: function () {
                    edu.system.start_Progress("probar_" + objHangDoi.strName + strHangDoi_Id, function () {
                        //me.iGioiHanLuong = 10;
                        //
                        if (typeof objHangDoi.callback == "function") objHangDoi.callback();
                        me.alert('Tổng dữ liệu: ' + iTongDuLieu + '.</br> Tiến trình đã xử lý: <span style="color: blue">' + iThanhCong + '</span>', "s");
                        if (iThatBai) {
                            me.confirm('Bạn có muốn chạy lại không');
                            $("#btnYes").click(function (e) {
                                iThanhCong = 0;
                                iThatBai = 0;
                                iTongDuLieu = 0;
                                getList_XuLyNhiemVu();
                            });
                        } else {
                            $("#thanhtientrinh_" + objHangDoi.strName + strHangDoi_Id).remove();
                        }

                    });
                },
                contentType: true,
                //async: false,
                data: {
                    'strNguoiThucHien_Id': strNguoiThucHien_Id,
                    'strId': strNhiemVu_Id.toString()
                },
                fakedb: [
                ]
            }, false, false, false, null);
        }
    },
    /*
    -- author: nnthuong
    -- discription: [ThoiGianDaoTao] Get data from db 
    -- date: 30/07/2018
    */
    getList_ThoiGianDaoTao: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strNam_Id: "",
        //    strNguoiThucHien_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_ThoiGianDaoTao(obj, resolve, reject, callback);

        var strDAOTAO_Nam_Id = edu.util.returnEmpty(obj.strNam_Id);
        var strNguoiThucHien_Id = edu.util.returnEmpty(obj.strNguoiThucHien_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);

        $("#dropSearch_ThoiGian").val("").trigger("change");
        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIFIC4VIC4eFSkuKAYoIC8FIC4VIC4P',
            'func': 'pkg_kehoach_thongtin.LayDSDaoTao_ThoiGianDaoTao',
            'iM': edu.system.iM,
            'strDAOTAO_Nam_Id': strDAOTAO_Nam_Id,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.beginLoading();
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.endLoading();
                    me.alert(": " + data.Message, "w");
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("(er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [HeDaoTao] Get data from db 
    -- date: 30/07/2018
    */
    getList_HeDaoTao: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strHinhThucDaoTao_Id: "",
        //    strBacDaoTao_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_HeDaoTao(obj, resolve, reject, callback);

        var strDAOTAO_HinhThucDaoTao_Id = edu.util.returnEmpty(obj.strHinhThucDaoTao_Id);
        var strDaoTao_BacDaoTao_Id = edu.util.returnEmpty(obj.strBacDaoTao_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);


        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIFIC4VIC4eCSQFIC4VIC4P',
            'func': 'pkg_kehoach_thongtin.LayDSDaoTao_HeDaoTao',
            'iM': edu.system.iM,
            'strDAOTAO_HinhThucDaoTao_Id': strDAOTAO_HinhThucDaoTao_Id,
            'strDaoTao_BacDaoTao_Id': strDaoTao_BacDaoTao_Id,
            'strNguoiThucHien_Id': "",
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert(": " + data.Message, "w");
                    me.endLoading();
                    return false;
                }
            },
            error: function (er) {
                me.alert("(er): " + JSON.stringify(er), "w");
                me.endLoading();
                return false;
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [KhoaDaoTao] Get data from db 
    -- date: 30/07/2018
    */
    getList_KhoaDaoTao: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strHeDaoTao_Id: "",
        //    strCoSoDaoTao_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_KhoaDaoTao(obj, resolve, reject, callback);

        $("#dropSearch_KhoaDaoTao").val("").trigger("change");
        var strDAOTAO_HeDaoTao_Id = edu.util.returnEmpty(obj.strHeDaoTao_Id);
        var strDaoTao_CoSoDaoTao_Id = edu.util.returnEmpty(obj.strCoSoDaoTao_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);

        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eCikuIAUgLhUgLgPP',
            'func': 'pkg_kehoach_thongtin.LayDSKS_DaoTao_KhoaDaoTao',
            'iM': edu.system.iM,
            'strDAOTAO_HeDaoTao_Id': strDAOTAO_HeDaoTao_Id,
            'strDaoTao_CoSoDaoTao_Id': strDaoTao_CoSoDaoTao_Id,
            'strNguoiThucHien_Id': "",
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert(data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert(JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [ChuongTrinhDaoTao] Get data from db 
    -- date: 30/07/2018
    */
    getList_ChuongTrinhDaoTao: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strKhoaDaoTao_Id: "",
        //    strN_CN_LOP_Id: "",
        //    strKhoaQuanLy_Id: "",
        //    strToChucCT_Cha_Id: "",
        //    strNguoiThucHien_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 10000,
        //};
        //edu.system.getList_ChuongTrinhDaoTao(obj, resolve, reject, callback);
        //---------------------------------------------------------------------
        $("#dropSearch_ChuongTrinh").val("").trigger("change");
        $("#dropSearch_ChuongTrinhDaoTao").val("").trigger("change");
        var strDaoTao_HeDaoTao_Id = edu.util.returnEmpty(obj.strDaoTao_HeDaoTao_Id);
        var strDAOTAO_KhoaDaoTao_Id = edu.util.returnEmpty(obj.strKhoaDaoTao_Id);
        var strDaoTao_N_CN_LOP_Id = edu.util.returnEmpty(obj.strN_CN_LOP_Id);
        var strDaoTao_KhoaQuanLy_Id = edu.util.returnEmpty(obj.strKhoaQuanLy_Id);
        var strDaoTao_ToChucCT_Cha_Id = edu.util.returnEmpty(obj.strToChucCT_Cha_Id);
        var strNguoiThucHien_Id = edu.util.returnEmpty(obj.strNguoiThucHien_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);

        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eFS4CKTQiAhUP',
            'func': 'pkg_kehoach_thongtin.LayDSKS_DaoTao_ToChucCT',
            'iM': edu.system.iM,
            'strDaoTao_HeDaoTao_Id': strDaoTao_HeDaoTao_Id,
            'strDaoTao_KhoaDaoTao_Id': strDAOTAO_KhoaDaoTao_Id,
            'strDaoTao_N_CN_Id': strDaoTao_N_CN_LOP_Id,
            'strDaoTao_KhoaQuanLy_Id': strDaoTao_KhoaQuanLy_Id,
            'strDaoTao_ToChucCT_Cha_Id': strDaoTao_ToChucCT_Cha_Id,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    me.alert("CM_ChuongTrinhDaoTao.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("CM_ChuongTrinhDaoTao.LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [NganhDaoTao] Get data from db 
    -- date: 30/07/2018
    */
    getList_NganhDaoTao: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [CoSoDaoTao] Get data from db 
    -- date: 14/08/2018
    */
    getList_CoSoDaoTao: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strNguoiThucHien_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_CoSoDaoTao(obj, resolve, reject, callback);
        //---------------------------------------------------------------------

        var strNguoiThucHien_Id = edu.util.returnEmpty(obj.strNguoiThucHien_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);

        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIFIC4VIC4eAi4SLgUgLhUgLgPP',
            'func': 'pkg_kehoach_thongtin.LayDSDaoTao_CoSoDaoTao',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert("CM_CoSoDaoTao.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("CM_CoSoDaoTao.LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [LopQuanLy] Get data from db 
    -- date: 30/07/2018
    */
    getList_LopQuanLy: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strCoSoDaoTao_Id: "",
        //    strKhoaDaoTao_Id: "",
        //    strNganh_Id: "",
        //    strLoaiLop_Id: "",
        //    strToChucCT_Id: "",
        //    strNguoiThucHien_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_LopQuanLy(obj, resolve, reject, callback);
        //---------------------------------------------------------------------
        $("#dropSearch_Lop").val("").trigger("change");
        $("#dropSearch_LopQuanLy").val("").trigger("change");
        var strDaoTao_HeDaoTao_Id = edu.util.returnEmpty(obj.strDaoTao_HeDaoTao_Id);
        var strDaoTao_CoSoDaoTao_Id = edu.util.returnEmpty(obj.strCoSoDaoTao_Id);
        var strDaoTao_KhoaDaoTao_Id = edu.util.returnEmpty(obj.strKhoaDaoTao_Id);
        var strDaoTao_KhoaQuanLy_Id = edu.util.returnEmpty(obj.strDaoTao_KhoaQuanLy_Id);
        var strDaoTao_Nganh_Id = edu.util.returnEmpty(obj.strNganh_Id);
        var strDaoTao_LoaiLop_Id = edu.util.returnEmpty(obj.strLoaiLop_Id);
        var strDaoTao_ToChucCT_Id = edu.util.returnEmpty(obj.strToChucCT_Id);
        var strNguoiThucHien_Id = edu.util.returnEmpty(obj.strNguoiThucHien_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);

        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eDS4xEDQgLw04',
            'func': 'pkg_kehoach_thongtin.LayDSKS_DaoTao_LopQuanLy',
            'iM': edu.system.iM,
            'strDaoTao_CoSoDaoTao_Id': strDaoTao_CoSoDaoTao_Id,
            'strDaoTao_HeDaoTao_Id': strDaoTao_HeDaoTao_Id,
            'strDaoTao_KhoaDaoTao_Id': strDaoTao_KhoaDaoTao_Id,
            'strDaoTao_KhoaQuanLy_Id': strDaoTao_KhoaQuanLy_Id,
            'strDaoTao_Nganh_Id': strDaoTao_Nganh_Id,
            'strDaoTao_LoaiLop_Id': strDaoTao_LoaiLop_Id,
            'strDaoTao_ToChucCT_Id': strDaoTao_ToChucCT_Id,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert("CM_LopQuanLy.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("CM_LopQuanLy.LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    /*
    -- author: nnthuong
    -- discription: [LopQuanLy] Get data from db 
    -- date: 30/07/2018
    */
    getList_NamNhapHoc: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //};
        //edu.system.getList_LopHocPhan(obj, resolve, reject, callback);
        //---------------------------------------------------------------------

        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIPICwPKSAxCS4i',
            'func': 'pkg_kehoach_thongtin.LayDSNamNhapHoc',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': me.userId
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert(obj_save.action + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: 
    -- discription: [LopQuanLy] Get data from db 
    -- date: 30/07/2018
    */
    getList_KhoaQuanLy: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //};
        //edu.system.getList_LopHocPhan(obj, resolve, reject, callback);
        //---------------------------------------------------------------------


        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIKKS4gEDQgLw04',
            'func': 'pkg_kehoach_thongtin.LayDSKhoaQuanLy',
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': me.userId
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert(obj_save.action + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert(obj_save.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [LopQuanLy] Get data from db 
    -- date: 30/07/2018
    */
    getList_LopHocPhan: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strCoSoDaoTao_Id: "",
        //    strKhoaDaoTao_Id:"",
        //    strThoiGianDaoTao_Id:"",
        //    strHocPhan_Id: "",
        //    strNguoiThucHien_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_LopHocPhan(obj, resolve, reject, callback);
        //---------------------------------------------------------------------

        var strCoSoDaoTao_Id = edu.util.returnEmpty(obj.strCoSoDaoTao_Id);
        var strKhoaDaoTao_Id = edu.util.returnEmpty(obj.strKhoaDaoTao_Id);
        var strThoiGianDaoTao_Id = edu.util.returnEmpty(obj.strThoiGianDaoTao_Id);
        var strHocPhan_Id = edu.util.returnEmpty(obj.strHocPhan_Id);
        var strNguoiThucHien_Id = edu.util.returnEmpty(obj.strNguoiThucHien_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);
        $("#dropSearch_Lop").val("").trigger("change");
        $("#dropSearch_LopHocPhan").val("").trigger("change");
        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIKEh4FIC4VIC4eCS4iESkgLx4NLjEP',
            'func': 'pkg_kehoach_thongtin.LayDSKS_DaoTao_HocPhan_Lop',
            'iM': edu.system.iM,
            'strDaoTao_CoSoDaoTao_Id': strCoSoDaoTao_Id,
            'strDaoTao_KhoaDaoTao_Id': strKhoaDaoTao_Id,
            'strDaoTao_ThoiGianDaoTao_Id': strThoiGianDaoTao_Id,
            'strDaoTao_HocPhan_Id': strHocPhan_Id,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert("CM_HocPhan.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("CM_HocPhan.LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [LopQuanLy] Get data from db 
    -- date: 30/07/2018
    */
    getList_HocPhan: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strChuongTrinh_Id: "",
        //    strNguoiThucHien_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //};
        //edu.system.getList_HocPhan(obj, resolve, reject, callback);
        //---------------------------------------------------------------------

        var strChuongTrinh_Id = edu.util.returnEmpty(obj.strChuongTrinh_Id);
        var strNguoiThucHien_Id = edu.util.returnEmpty(obj.strNguoiThucHien_Id);
        var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        var pageIndex = edu.util.returnZero(obj.pageIndex);
        var pageSize = edu.util.returnZero(obj.pageSize);

        $("#dropSearch_HocPhan").val("").trigger("change");
        var obj_save = {
            'action': 'KHCT_ThongTin_MH/DSA4BRIKEh4JLiIRKSAvHgIpNC4vJhUzKC8p',
            'func': 'pkg_kehoach_thongtin.LayDSKS_HocPhan_ChuongTrinh',
            'iM': edu.system.iM,
            'strDaoTao_ChuongTrinh_Id': strChuongTrinh_Id,
            'strNguoiThucHien_Id': strNguoiThucHien_Id,
            'strTuKhoa': strTuKhoa,
            'pageIndex': pageIndex,
            'pageSize': pageSize
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([]);
                        }
                    }
                }
                else {
                    me.alert("CM_HocPhan.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.endLoading();
                me.alert("CM_HocPhan.LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [CoCauToChuc] Get data from db 
    -- date: 30/07/2018
    */
    getList_CoCauToChuc: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strCCTC_Loai_Id: "",
        //    strCCTC_Cha_Id:"",
        //    iTrangThai:1
        //};
        //edu.system.getList_CoCauToChuc(obj, resolve, reject, callback);

        var strCCTC_Loai_Id = obj.strCCTC_Loai_Id;
        var strCCTC_Cha_Id = obj.strCCTC_Cha_Id;
        var iTrangThai = obj.iTrangThai;

        var obj_save = {
            'action': 'NS_HoSo_V2_MH/DSA4BSAvKRIgIikVLiAvAy4P',
            'func': 'pkg_nhansu_hoso_v2.LayDanhSachToanBo',
            'iM': edu.system.iM,
            'dTrangThai': iTrangThai,
            'strLoaiCoCauToChuc_Id': strCCTC_Loai_Id,
            'strCoCauToChucCha_Id': strCCTC_Cha_Id,
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    me.alert("CM_CoCauToChuc.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CM_CoCauToChuc.LayDanhSach (er): " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'POST',
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [DanhMuc] Get data from db 
    -- date: 30/07/2018
    */
    getList_DanhMucDulieu: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strMaBangDanhMuc: "",
        //    strTenCotSapXep:"",
        //    iTrangThai:1
        //};
        //edu.system.getList_DanhMucDulieu(obj, resolve, reject, callback);

        var strMaBangDanhMuc = obj.strMaBangDanhMuc;
        var strTenCotSapXep = obj.strTenCotSapXep;
        var iTrangThai = obj.iTrangThai;

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    me.alert("CM_DuLieuDanhMuc.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CM_DuLieuDanhMuc.LayDanhSach (er): " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': strMaBangDanhMuc,
                'strTieuChiSapXep': strTenCotSapXep,
                'dTrangThai': iTrangThai
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [DanhMuc] Get data from db 
    -- date: 30/07/2018
    */
    getList_DMDL_Cap1: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strMaBangDanhMuc: "",
        //    strTenCotSapXep:""
        //};
        //edu.system.getList_DMDL_Cap1(obj, resolve, reject, callback);

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    me.alert("CM_DuLieuDanhMuc.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CM_DuLieuDanhMuc.LayDanhSach (er): " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': obj.strMaBangDanhMuc,
                'strTieuChiSapXep': obj.strTenCotSapXep
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [DanhMuc] Get data from db 
    -- date: 30/07/2018
    */
    getList_DMDL_TheoCha: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strCha_Id: "",
        //    strTuKhoa:"",
        //    strDanhMucTenBang_Id:"",
        //    strTenCotSapXep:"",
        //    pageIndex:1,
        //    pageSize:10000
        //};
        //edu.system.getList_DMDL_TheoCha(obj, resolve, reject, callback);
        var obj_save = {
            'action': 'CMS_DanhMuc_MH/DSA4BSAvKRIgIikFNA0oJDQFIC8pDDQi',
            'func': 'pkg_chung_danhmuc.LayDanhSachDuLieuDanhMuc',
            'iM': edu.system.iM,
            'strQUANHECHA_Id': obj.strCha_Id,
            'strTuKhoa': obj.strTuKhoa,
            'strCHUNG_TENDANHMUC_Id': obj.strDanhMucTenBang_Id,
            'strTieuChiSapXep': obj.strTenCotSapXep,
            'pageIndex': obj.pageIndex,
            'pageSize': obj.pageSize,
            'dTrangThai': 1,
        };

        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve === "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback === "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve === "function") {
                            resolve([]);
                        }
                        else if (typeof callback === "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    me.alert("CM_DuLieuDanhMuc.LayDanhSach: " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CM_DuLieuDanhMuc.LayDanhSach (er): " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'POST',
            action: obj_save.action,

            contentType: false,
            //
            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [HocVien] Get data from db 
    -- date: 30/07/2018
    */
    getList_HocVien: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [NghienCuuSinh] Get data from db 
    -- date: 30/07/2018
    */
    getList_NghienCuuSinh: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [NguoiDung] Get data from db 
    -- date: 30/07/2018
    */
    getList_NguoiDung: function (obj, resolve, reject, callback) {
        var me = this;

    },
    /*
    -- author: nnthuong
    -- discription: [NhaKhoaHoc] Get data from db 
    -- date: 30/07/2018
    */
    getList_NhaKhoaHoc: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [NhanSu] Get data from db 
    -- date: 30/07/2018
    */
    getList_NhanSu: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 100000,
        //    strCoCauToChuc_Id: "",
        //    strNguoiThucHien_Id:""
        //};
        //edu.system.getList_NhanSu(obj, resolve, reject, callback);

        //var strTuKhoa = obj.strTuKhoa;
        //var pageIndex = obj.pageIndex;
        //var pageSize = obj.pageSize;
        //var strCoCauToChuc_Id = obj.strCoCauToChuc_Id;
        //var strNguoiThucHien_Id = obj.strNguoiThucHien_Id;
        //var dLaCanBoNgoaiTruong = obj.dLaCanBoNgoaiTruong;
        //var strTinhTrangNhanSu_Id = obj.strTinhTrangNhanSu_Id;

        var obj_save = {
            'action': 'NS_HoSo_V2_MH/DSA4BRIPKSAvEjQeCS4SLh43cwPP',
            'func': 'pkg_nhansu_hoso_v2.LayDSNhanSu_HoSo_v2',
            'iM': edu.system.iM,
            'strTuKhoa': obj.strTuKhoa,
            'strDaoTao_CoCauToChuc_Id': obj.strCoCauToChuc_Id,
            'dLaCanBoNgoaiTruong': obj.dLaCanBoNgoaiTruong,
            'strTinhTrangNhanSu_Id': obj.strTinhTrangNhanSu_Id,
            'strChucVu_Id': edu.util.getValById('dropAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
            'pageIndex': obj.pageIndex,
            'pageSize': obj.pageSize,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve == "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback == "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve == "function") {
                            resolve([]);
                        }
                        else if (typeof callback == "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    edu.system.alert(obj_save.action + " : " + data.Message, "s");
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
    /*
    -- author: nnthuong
    -- discription: [Notify] Get data from db 
    -- date: 30/07/2018
    */
    getList_Notify: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [Queue] Get data from db 
    -- date: 30/07/2018
    */
    getList_Queue: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [SinhVien] Get data from db 
    -- date: 30/07/2018
    */
    getList_SinhVien: function (obj, resolve, reject, callback) {
        var me = this;
        //--------------------------Usage------------------------------------
        //var obj = {
        //    strHeDaoTao_Id: "",
        //    strKhoaDaoTao_Id: "",
        //    strChuongTrinh_Id: "",
        //    strLopQuanLy_Id: "",
        //    strTuKhoa: "",
        //    pageIndex: 1,
        //    pageSize: 1000000
        //};
        //edu.system.getList_SinhVien(obj, resolve, reject, callback);

        //var strHeDaoTao_Id = edu.util.returnEmpty(obj.strHeDaoTao_Id);
        //var strKhoaDaoTao_Id = edu.util.returnEmpty(obj.strKhoaDaoTao_Id);
        //var strChuongTrinh_Id = edu.util.returnEmpty(obj.strChuongTrinh_Id);
        //var strLopQuanLy_Id = edu.util.returnEmpty(obj.strLopQuanLy_Id);
        //var strTuKhoa = edu.util.returnEmpty(obj.strTuKhoa);
        //var pageIndex = edu.util.returnZero(obj.pageIndex);
        //var pageSize = edu.util.returnZero(obj.pageSize);

        var obj_save = {
            'action': 'SV_HoSoHocVien_MH/DSA4BSAvKRIgIikJLhIu',
            'func': 'pkg_hosohocvien.LayDanhSachHoSo',
            'iM': edu.system.iM,
            'strTuKhoa': obj.strTuKhoa,
            'strHeDaoTao_Id': obj.strHeDaoTao_Id,
            'strKhoaDaoTao_Id': obj.strKhoaDaoTao_Id,
            'strChuongTrinh_Id': obj.strChuongTrinh_Id,
            'strLopQuanLy_Id': obj.strLopQuanLy_Id,
            'strQLSV_TrangThaiNguoiHoc_Id': '',
            'dLocTheoDuLieuImport': -1,
            'strNguoiThucHien_Id': edu.system.userId,
            'strChucNang_Id': edu.system.strChucNang_Id,
            'strTuNgay': edu.util.getValById('txtAAAA'),
            'strDenNgay': edu.util.getValById('txtAAAA'),
            'pageIndex': edu.system.pageIndex_default,
            'pageSize': edu.system.pageSize_default,
        };
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (edu.util.checkValue(data.Data)) {
                        if (typeof resolve == "function") {
                            resolve(data.Data);
                        }
                        else if (typeof callback == "function") {
                            callback(data.Data, data.Pager);
                        }
                    }
                    else {
                        if (typeof resolve == "function") {
                            resolve([]);
                        }
                        else if (typeof callback == "function") {
                            callback([], 0);
                        }
                    }
                }
                else {
                    edu.system.alert(obj_save.action + " : " + data.Message, "s");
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
    /*
    -- author: nnthuong
    -- discription: [VaiTro] Get data from db 
    -- date: 30/07/2018
    */
    getList_VaiTro: function () {

    },
    /*
    -- author: nnthuong
    -- discription: [UNGDUNG] Get data from db 
    -- date: 02/06/2018
    */
    getListByUser_UngDung: function () {
        var me = this;
        var strNgonNgu_Id = me.langId;
        var strNguoiDung_Id = me.userId;

    },
    /*
    -- author: nnthuong
    -- discription: [CHUCNANG] Get data from db 
    -- date: 02/06/2018
    */

    checkChucNang: function () {
        var me = this;
        // [AUTO-THU-VAI] Tab mới mở để thủ vai SV: xoá sessionStorage kế thừa + xoá URL hash cũ để không có flow phụ nào đọc và mount chức năng cũ.
        console.log('[AUTO-THU-VAI][checkChucNang] start — pending =', localStorage.getItem('pendingThuVaiSV'), '| hash =', window.location.hash);
        try {
            if (localStorage.getItem('pendingThuVaiSV')) {
                console.log('[AUTO-THU-VAI][checkChucNang] có pending → clear sessionStorage + URL hash');
                sessionStorage.removeItem('strChucNang');
                sessionStorage.removeItem('strChucNang_Id');
                me.appId = null; me.appCode = null; me.rootPathReport = null;
                if (window.location.hash && window.history && window.history.replaceState) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                }
            }
        } catch (ex) { console.error('[AUTO-THU-VAI][checkChucNang] clear err', ex); }
        // [2026-11-29] Link thang toi chuc nang: indexi.aspx#<ChucNang_Id 32 ky tu><VaiTro_Id 32 ky tu> (vd nut "Di den chuc nang").
        // Khac voi chuc nang dang mo trong tab (sessionStorage) -> bo session cu, cho nap danh sach vai tro roi tu vao (moLinkThang).
        if (!me.appId) {
            var objLinkThang = me.docLinkThang();
            if (objLinkThang) {
                var strAppCu = "";
                try { strAppCu = String((JSON.parse(sessionStorage.getItem("strChucNang") || "{}").appId) || "").toLowerCase(); } catch (exLT) { }
                var strCnCu = String(sessionStorage.getItem("strChucNang_Id") || "").toLowerCase();
                if (!(strAppCu === objLinkThang.vaiTro && strCnCu === objLinkThang.chucNang)) {
                    sessionStorage.removeItem("strChucNang");
                    sessionStorage.removeItem("strChucNang_Id");
                    me._linkThang = objLinkThang;
                }
            }
        }
        if (!me.appId) {
            var strChucNang_Id = sessionStorage.getItem("strChucNang_Id");
            if (!strChucNang_Id && !me._linkThang) location.href = "./index.aspx";
            var strChucNang = sessionStorage.getItem("strChucNang");
            if (strChucNang) {
                var objChucNang = JSON.parse(strChucNang);
                console.log(objChucNang);
                me.appId = objChucNang.appId;
                me.appCode = objChucNang.appCode;
                me.rootPathReport = objChucNang.rootPathReport;
                me.getlistByUser_ChucNang();
            }

            var obj_save = {
                'action': 'CMS_QuanTri01_MH/DSA4BRIXICgVMy4PJjQuKAU0LyYP',
                'func': 'PKG_CORE_QUANTRI_01.LayDSVaiTroNguoiDung',
                'iM': edu.system.iM,
                'strChucNang_Id': '',
                'strNguoiThucHien_Id': edu.system.userId,
            };
            //default
            edu.system.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        data = data.Data;
                        me["dtUngDung"] = data;
                        console.log('[AUTO-THU-VAI][dtUngDung] loaded', (data || []).length, 'app(s)');
                        // [AUTO-THU-VAI] Nếu có yêu cầu thủ vai SV đang chờ (từ click SV bên cổng cán bộ) → xử lý và dừng render dashboard bình thường
                        try {
                            var strPending = localStorage.getItem('pendingThuVaiSV');
                            console.log('[AUTO-THU-VAI][dtUngDung] pendingThuVaiSV =', strPending);
                            if (strPending) {
                                var pending = JSON.parse(strPending);
                                localStorage.removeItem('pendingThuVaiSV');
                                if (pending && pending.strMSSV) {
                                    console.log('[AUTO-THU-VAI][dtUngDung] → gọi _autoThuVaiSV, pending =', pending);
                                    me._autoThuVaiSV(pending);
                                    return;
                                }
                            }
                        } catch (ex) { console.error('[AUTO-THU-VAI][dtUngDung] parse err', ex); }
                        // [2026-11-29] Link thang: co vai tro trong duong dan thi vao vai tro do va mo chuc nang
                        // [2026-12-03] Tai khoan sinh vien (XacMinhTaiKhoanDangNhap = THISINH) -> chuyen sang cong sinh vien
                        if (me.chuyenCongSinhVienNeuLaSV()) return;
                        if (me._linkThang && me.moLinkThang(data)) return;
                        if (data.length === 1) {
                            me.setUngDung(data[0]);
                        } else {
                            me["dtUngDung"] = data;
                            var html = '';
                            //var arrMau = ["#26465e", "#7aacf3", "#d36f51", "#0232b9", "#a12529", "#71b636", "#f94341", "#f6c531"];
                            data.forEach((e, index) => {
                                let strAnhIcon = e.TENANH ? e.TENANH : 'fa fa-cart-plus';
                                html += '<tr class="dashboad-item ungdung" id="' + e.ID + '">';
                                html += '<td class="td-middle fa-app">';
                                html += '<a title="' + e.TENVAITRO + '"><span class="fa-stack"><i class="fa fa-circle fa-stack-2x user-icon-bg"></i><i class="' + strAnhIcon + ' fa-stack-1x text-primary user-icon"></i></span></a>';
                                html += '</td>';
                                html += '<td class="td-middle">';
                                html += '<a title="' + e.TENVAITRO + '" >' + e.TENVAITRO + '</a>';
                                html += '</td>';
                                html += '</tr>';
                                //html += '<div class="dashboad-item ungdung" id="' + e.ID + '">';
                                //html += '<a href="#" class="dashboad-item-box " style="border-color:' + arrMau[index % 8] + '">';
                                //html += '<img src="' + e.TENANH + '" alt="' + e.TENANH + '">';
                                //html += '<div class="dashboad-title ">';
                                //html += e.TENVAITRO;
                                //html += '</div>';
                                //html += '</a>';
                                //html += '</div>';
                            });

                            if (html) $("#tblApp tbody").html(html);
                            if (me.appId) {
                                var objUngDung = me.dtUngDung.find(e => e.ID === me.appId);
                                $("#lbLogo_mini").html(objUngDung.TENVAITRO);
                                $("#lbLogo_large").html(objUngDung.TENVAITRO);
                                
                            }
                        }
                    }
                    else {
                        edu.system.alert(obj_save.action + " (er): " + data.Message);
                    }
                },
                error: function (er) {
                    //edu.system.alertOnModal(obj_notify);
                },
                type: "POST",
                action: obj_save.action,

                contentType: true,
                data: obj_save,
                fakedb: [
                ]
            }, false, false, false, null);
        } else {
            return true;
        }

    },
    // [2026-12-03] Sinh viên đăng nhập nhầm vào cổng quản trị (/qtdh) → chuyển sang cổng sinh viên.
    // Kiểm tra bằng TS_TaiKhoanDangNhap/XacMinhTaiKhoanDangNhap (pkg_tuyensinh_chung.XacMinhTaiKhoanDangNhap):
    // trả "THISINH" khi người dùng có PERSON_CONTEXT = STUDENT, ngược lại "CANBO".
    // Config.js (Init_API) có thể đặt: urlCongSinhVien: "/sinhvien" (mặc định "/congthongtin"),
    //   chuyenCongSinhVien: false (tắt).
    chuyenCongSinhVienNeuLaSV: function () {
        var me = this;
        try {
            var api = me.objApi || {};
            if (api.chuyenCongSinhVien === false) return false;
            if (me.currentThuVai || !edu.system.userId) return false;
            var laSV = false;
            var obj_save = {
                'action': 'TS_TaiKhoanDangNhap/XacMinhTaiKhoanDangNhap',
                'type': 'POST',
                'strNguoiDung_Id': edu.system.userId,
            };
            edu.system.makeRequest({
                success: function (data) {
                    if (data.Success && data.Data == "THISINH") laSV = true;
                },
                error: function (er) { },
                type: 'POST',
                async: false,
                contentType: true,
                complete: function () { },
                action: obj_save.action,
                data: obj_save,
                fakedb: []
            }, false, false, false, null, null, true); // block=true: không xếp hàng, cần kết quả ngay
            if (!laSV) return false;
            var strUrl = api.urlCongSinhVien || "/congthongtin";
            console.log("[CONG-SV] tài khoản sinh viên → chuyển sang", strUrl);
            $("#zonedashbroad").html('<div style="padding:24px;color:#475569">Tài khoản sinh viên — đang chuyển sang Cổng sinh viên...</div>');
            sessionStorage.removeItem("strChucNang");
            sessionStorage.removeItem("strChucNang_Id");
            window.location.replace(strUrl);
            return true;
        } catch (ex) {
            console.error("[CONG-SV] lỗi kiểm tra tài khoản sinh viên", ex);
            return false;
        }
    },
    // [AUTO-THU-VAI] Tự động thủ vai 1 SV theo MSSV rồi mở chức năng chỉ định.
    // Được gọi khi user click 1 SV từ cổng cán bộ (module xét TN, học bổng, học vụ, ...).
    // Input: pending = { strMSSV, strHashChucNang } — hash chức năng dạng (chucNang_Id + appId).toLowerCase()
    _autoThuVaiSV: function (pending) {
        var me = this;
        console.log('[AUTO-THU-VAI][_autoThuVaiSV] start, dtUngDung =', me.dtUngDung);
        var objSV = (me.dtUngDung || []).find(function (e) { return e.CHOPHEPTHUVAI == 1; });
        console.log('[AUTO-THU-VAI][_autoThuVaiSV] objSV (CHOPHEPTHUVAI=1) =', objSV);
        if (!objSV) {
            console.warn('[AUTO-THU-VAI][_autoThuVaiSV] KHÔNG có ứng dụng nào CHOPHEPTHUVAI=1');
            edu.system.alert("Không tìm thấy ứng dụng cho phép thủ vai sinh viên.");
            return;
        }
        me["strNguoiThucVai_Id"] = edu.system.userId;
        var strTenVaiTro = objSV.TENVAITRO || objSV.TENUNGDUNG || 'sinh viên';
        var obj_save = {
            'action': 'CMS_QuanTri02_MH/CigkLBUzIBUpLi8mFSgvBSgvKQUgLykP',
            'func': 'PKG_CORE_QUANTRI_02.KiemTraThongTinDinhDanh',
            'iM': edu.system.iM,
            'strThongTinDinhDanh': pending.strMSSV,
            'strNguoiThucHien_Id': edu.system.userId,
            'strVaiTroDangNhap_Id': objSV.ID,
            'strChucNangHeThong_Id': objSV.ID,
            'strHanhDong_Code': ''
        };
        console.log('[AUTO-THU-VAI][_autoThuVaiSV] call KiemTraThongTinDinhDanh, MSSV =', pending.strMSSV);
        me.makeRequest({
            success: function (data) {
                console.log('[AUTO-THU-VAI][KiemTraThongTinDinhDanh] response', data);
                if (!data.Success) { edu.system.alert(data.Message || 'Không tìm được sinh viên.'); return; }
                var rs = [];
                if (data.Data && data.Data.rs) rs = data.Data.rs;
                else if (Array.isArray(data.Data)) rs = data.Data;
                console.log('[AUTO-THU-VAI][KiemTraThongTinDinhDanh] rs.length =', rs.length, rs);
                if (!rs.length) { edu.system.alert('Không tìm thấy sinh viên có MSSV: ' + pending.strMSSV); return; }
                var record = rs[0];
                edu.system.userId = record.ID || record.Id || record.id;
                edu.system.currentThuVai = {
                    ten: record.FULLNAME || record.HOTEN || record.HoTen || record.ten || '',
                    ma: record.NAME || record.MSSV || record.MA || record.ma || '',
                    email: record.EMAIL || record.Email || record.email || '',
                    tenVaiTro: strTenVaiTro
                };
                console.log('[AUTO-THU-VAI][_autoThuVaiSV] set userId =', edu.system.userId, '| currentThuVai =', edu.system.currentThuVai);
                // Nếu có yêu cầu mở chức năng cụ thể → set trước vào sessionStorage để setUngDung → menu load xong sẽ tự trigger (systemroot.js:6276-6277)
                if (pending.strHashChucNang) {
                    var strHash = String(pending.strHashChucNang).toLowerCase();
                    var strAppIdLower = String(objSV.ID || '').toLowerCase();
                    var strChucNang_IdLower = strHash;
                    if (strAppIdLower && strHash.indexOf(strAppIdLower) === 0) {
                        strChucNang_IdLower = strHash.substring(strAppIdLower.length);
                    } else if (strAppIdLower && strHash.length > strAppIdLower.length && strHash.substring(strHash.length - strAppIdLower.length) === strAppIdLower) {
                        strChucNang_IdLower = strHash.substring(0, strHash.length - strAppIdLower.length);
                    }
                    me._pendingChucNang_IdLower = strChucNang_IdLower;
                    console.log('[AUTO-THU-VAI][_autoThuVaiSV] _pendingChucNang_IdLower =', strChucNang_IdLower, '(strip appId', strAppIdLower, 'khỏi', strHash + ')');
                }
                console.log('[AUTO-THU-VAI][_autoThuVaiSV] → setUngDung objSV');
                me.setUngDung(objSV);
            },
            error: function (er) { console.error('[AUTO-THU-VAI][KiemTraThongTinDinhDanh] err', er); edu.system.alert('Lỗi thủ vai: ' + JSON.stringify(er)); },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: []
        }, false, false, false, null);
    },
    /*----------------------------------------------
    -- [2026-11-29] Link thang toi chuc nang: "#<ChucNang_Id><VaiTro_Id>" (2 Id 32 ky tu hex, viet thuong nhu initMain tao ra).
    ----------------------------------------------*/
    docLinkThang: function () {
        var m = /^#([0-9a-fA-F]{32})([0-9a-fA-F]{32})$/.exec(window.location.hash || "");
        return m ? { chucNang: m[1].toLowerCase(), vaiTro: m[2].toLowerCase() } : null;
    },
    // dtVaiTro = danh sach vai tro cua nguoi dang nhap (LayDSVaiTroNguoiDung). Co vai tro -> chon vai tro, menu ve xong tu mo chuc nang.
    moLinkThang: function (dtVaiTro) {
        var me = this;
        var obj = me._linkThang;
        me._linkThang = null;
        if (!obj) return false;
        var objVaiTro = (dtVaiTro || []).find(function (e) { return String(e.ID || "").toLowerCase() === obj.vaiTro; });
        if (!objVaiTro) {
            me.alert("Bạn không có vai trò chứa chức năng trong đường dẫn. Hãy liên hệ quản trị để được gán vai trò.", "w");
            return false;
        }
        me._pendingChucNang_IdLower = obj.chucNang;
        me._linkThangKiemTra = true;
        $("#lbLogo_mini").html(objVaiTro.TENVAITRO);
        $("#lbLogo_large").html(objVaiTro.TENVAITRO);
        me.setUngDung(objVaiTro);
        return true;
    },
    setUngDung: function (objUngDung) {
        var me = this;
        var objChucNang = {
            appId: objUngDung.ID,
            appCode: objUngDung.MAUNGDUNG,
            rootPathReport: objUngDung.TENFILEDINHKEM
        };
        me.appId = objChucNang.appId;
        me.appCode = objChucNang.appCode;
        me.rootPathReport = objUngDung.TENFILEDINHKEM;
        me.getlistByUser_ChucNang();
        sessionStorage.setItem("strChucNang", JSON.stringify(objChucNang));
    },
    getlistByUser_ChucNang: function () {
        var me = this;
        if (!me.checkChucNang()) return;
        var obj_save = {
            'action': 'CMS_QuanTri01_MH/DSA4BRICKTQiDyAvJg8mNC4oBTQvJgPP',
            'func': 'PKG_CORE_QUANTRI_01.LayDSChucNangNguoiDung',
            'iM': edu.system.iM,
            'strChucNang_Id': '',
            'strVaiTro_Id': me.appId,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                    }
                    if (dtResult.length == 0) {
                        me.appId = "";
                        sessionStorage.removeItem('strChucNang');
                        sessionStorage.removeItem('strChucNang_Id');
                        //if (!me.checkChucNang()) return;
                        //location.reload();
                    } else {

                        me.dtChucNang = dtResult.rs;
                        me.genHTML_MenuVertical(dtResult.rs);
                        //me.getList_ChucNangTheoPhanLoai();
                        //me.save_KiemTraThongBao();
                        //if (me.objApi["urlKhaoSat"]) me.save_KiemTraTaiKhoan();
                    }
                }
                else {
                    me.alert(me.tenHam(obj_save.action) + ": " + data.Message, "w");
                }
            },
            error: function (er) {
                me.alert(me.tenHam(obj_save.action) + ": " + JSON.stringify(er), "w");
            },
            type: 'POST',
            action: obj_save.action,

            contentType: true,

            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    /*
    -- author: nnthuong
    -- discription: [NGONNGU] Get data from db 
    -- date: 02/06/2018
    */
    getList_NgonNgu: function () {
        var me = this;

    },
    /*
    -- author: nnthuong
    -- discription: [DANHMUC] Get data from db and load to COMBO
    -- date: 02/06/2018
    */
    loadToCombo_DanhMucDuLieu: function (strCode, zone_id, type, callback, title, strTenCotSapXep) {
        //--------------------------Usage------------------------------------
        //edu.system.loadToCombo_DanhMucDuLieu(strCode, zone_id, type);
        if (strTenCotSapXep == undefined) strTenCotSapXep = "";
        var me = this;
        if (!edu.util.checkValue(type)) {
            type = "";
        }
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var jsonResult = data.Data;
                    if (edu.util.checkValue(jsonResult)) {
                        //zone_id 
                        var zoneId = zone_id.split(",");
                        //call
                        var obj = {
                            data: jsonResult,
                            renderPlace: zoneId,
                            type: type,
                            title: title
                        };
                        me.loadToCombo_data(obj);
                    }
                    if (typeof callback === "function") {
                        callback(jsonResult);
                    }
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': strCode,
                'strTieuChiSapXep': strTenCotSapXep,
                'dTrangThai': 1
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    loadToList_DanhMucDuLieu: function (strCode, zone_id, type, callback, title, strTenCotSapXep) {
        //--------------------------Usage------------------------------------
        //edu.system.loadToCombo_DanhMucDuLieu(strCode, zone_id, type);
        if (strTenCotSapXep == undefined) strTenCotSapXep = "";
        var me = this;
        //if (!edu.util.checkValue(type)) {
        //    type = "12";
        //}
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var jsonResult = data.Data;
                    if (edu.util.checkValue(jsonResult)) {
                        //zone_id 
                        var row = '';
                        //call
                        if (typeof callback === "function") {
                            callback(jsonResult);
                            return;
                        }
                        if (type == undefined) {
                            type = jsonResult.length;
                        }
                        if (typeof (type) == 'object' && type.length == jsonResult.length) {
                            for (var i = 0; i < jsonResult.length; i++) {
                                row += '<div class="col-sm-' + type[i] + '"><a class="btn btn-white btnSelectInList" id="' + jsonResult[i].ID + '" href="#" >' + jsonResult[i].TEN + ' </a></div>';
                            }
                            $("#" + zone_id).html(row);
                            return;
                        }
                        for (var i = 0; i < jsonResult.length; i++) {
                            row += '<div class="col-sm-' + type + '"><a class="btn btn-white btnSelectInList" id="' + jsonResult[i].ID + '" href="#" >' + jsonResult[i].TEN + ' </a></div>';
                        }
                        $("#" + zone_id).html(row);
                    }
                    me.endLoading();
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': strCode,
                'strTieuChiSapXep': strTenCotSapXep,
                'dTrangThai': 1
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    loadToRadio_DMDL: function (strCode, zone_id, type, callback, title, strTenCotSapXep) {
        //--------------------------Usage------------------------------------
        //edu.system.loadToCombo_DanhMucDuLieu(strCode, zone_id, type);
        if (strTenCotSapXep == undefined) strTenCotSapXep = "";
        var me = this;
        //if (!edu.util.checkValue(type)) {
        //    type = "12";
        //}
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var jsonResult = data.Data;
                    if (edu.util.checkValue(jsonResult)) {
                        //zone_id 
                        var row = '';
                        //call
                        if (typeof callback === "function") {
                            callback(jsonResult);
                            return;
                        }
                        if (type == undefined) {
                            type = 12 / (jsonResult.length);
                        }
                        if (typeof (type) == 'object' && type.length == jsonResult.length) {
                            for (var i = 0; i < jsonResult.length; i++) {
                                row += '<div class="col-sm-' + type[i] + '"><input id="' + jsonResult[i].ID + '" type="radio" name="' + jsonResult[i].CHUNG_TENDANHMUC_MA + '" value="' + jsonResult[i].MA + '"><label for="' + jsonResult[i].ID + '"> ' + jsonResult[i].TEN + '</label></div>';
                            }
                            $("#" + zone_id).html(row);
                            return;
                        }
                        for (var i = 0; i < jsonResult.length; i++) {
                            row += '<div class="col-sm-' + type + '"><input id="' + jsonResult[i].ID + '" type="radio" name="' + jsonResult[i].CHUNG_TENDANHMUC_MA + '" value="' + jsonResult[i].MA + '"><label for="' + jsonResult[i].ID + '"> ' + jsonResult[i].TEN + '</label></div>';
                        }
                        $("#" + zone_id).html(row);
                    }
                    me.endLoading();
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': strCode,
                'strTieuChiSapXep': strTenCotSapXep,
                'dTrangThai': 1
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    loadToCheckBox_DMDL: function (strCode, zone_id, type, callback, title, strTenCotSapXep) {
        //--------------------------Usage------------------------------------
        //edu.system.loadToCombo_DanhMucDuLieu(strCode, zone_id, type);
        if (strTenCotSapXep == undefined) strTenCotSapXep = "";
        var me = this;
        //if (!edu.util.checkValue(type)) {
        //    type = "12";
        //}
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var jsonResult = data.Data;
                    if (edu.util.checkValue(jsonResult)) {
                        //zone_id 
                        var row = '';
                        //call
                        if (typeof callback === "function") {
                            callback(jsonResult);
                            return;
                        }
                        if (type == undefined) {
                            type = 12 / (jsonResult.length);
                        }
                        if (typeof (type) == 'object' && type.length == jsonResult.length) {
                            for (var i = 0; i < jsonResult.length; i++) {
                                row += '<div class="col-sm-' + type[i] + '"><input id="' + jsonResult[i].ID + '" type="checkbox" name="' + jsonResult[i].CHUNG_TENDANHMUC_MA + '" value="' + jsonResult[i].MA + '"><label for="' + jsonResult[i].ID + '"> ' + jsonResult[i].TEN + '</label></div>';
                            }
                            $("#" + zone_id).html(row);
                            return;
                        }
                        for (var i = 0; i < jsonResult.length; i++) {
                            row += '<div class="col-sm-' + type + '"><input id="' + jsonResult[i].ID + '" type="checkbox" name="' + jsonResult[i].CHUNG_TENDANHMUC_MA + '" value="' + jsonResult[i].MA + '"><label for="' + jsonResult[i].ID + '"> ' + jsonResult[i].TEN + '</label></div>';
                        }
                        $("#" + zone_id).html(row);
                    }
                    me.endLoading();
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': strCode,
                'strTieuChiSapXep': strTenCotSapXep,
                'dTrangThai': 1
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_DMDL_Cap1: function (strCode, zone_id, type) {
        //--------------------------Usage------------------------------------
        //edu.system.genCombo_DMDL_Cap1(strCode, zone_id, type);
        var me = this;
        if (!edu.util.checkValue(type)) {
            type = "";
        }
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var jsonResult = data.Data;
                    if (edu.util.checkValue(jsonResult)) {
                        //zone_id 
                        var zoneId = zone_id.split(",");
                        //call
                        var obj = {
                            data: jsonResult,
                            renderPlace: zoneId,
                            type: type
                        };
                        me.loadToCombo_data(obj);
                    }
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': strCode,
                'strTieuChiSapXep': ""
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    genCombo_DMDL_TheoCha: function (strCode, strCha_Id, zone_id, type) {
        //--------------------------Usage------------------------------------
        //edu.system.genCombo_DMDL_TheoCha(strCode, strCha_Id, zone_id, type);
        var me = this;
        if (!edu.util.checkValue(type)) {
            type = "";
        }
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var jsonResult = data.Data;
                    if (edu.util.checkValue(jsonResult)) {
                        //zone_id 
                        var zoneId = zone_id.split(",");
                        //call
                        var obj = {
                            data: jsonResult,
                            renderPlace: zoneId,
                            type: type
                        };
                        me.loadToCombo_data(obj);
                    }
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + strCode + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strCha_Id': strCha_Id,
                'strTuKhoa': "",
                'strDanhMucTenBang_Id': strCode,
                'strTieuChiSapXep': "",
                'pageIndex': 1,
                'pageSize': 100000,
                'iTrangThai': 1
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    setItemDefault_DanhMuc: function (strMaBangDanhMuc, zone_id, strMaDuLieu) {
        var me = this;

    },
    getList_DLDM_Cache: function (strDanhMuc_Ma) {
        var me = this;
        var strMaBangDanhMuc = strDanhMuc_Ma;
        if (!edu.util.objEqualVal(me.dataCache, "key", strDanhMuc_Ma)) {//still not cache yet
            me.makeRequest({
                success: function (data) {
                    if (data.Success) {
                        var dtResult = [];
                        var obj = {};
                        if (edu.util.checkValue(data.Data)) {
                            dtResult = data.Data;
                            obj = {
                                key: strDanhMuc_Ma,
                                data: dtResult
                            };
                            //1. push current data
                            me.dataCache.push(obj);
                            //2. cache
                            me.setCache_LocalStore("dataCache", me.dataCache);
                        }
                    }
                    else {
                        console.log(data.Message);
                    }
                },
                error: function (er) {
                    me.endLoading();
                },
                type: 'GET',
                action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

                contentType: true,
                async: false,
                //authen: false,
                data: {
                    'strMaBangDanhMuc': strMaBangDanhMuc,
                    'strTieuChiSapXep': "",
                    'dTrangThai': 1
                },
                fakedb: [

                ]
            }, false, false, false, null);
        }
        else {//already cached
            console.log("exist in dtCache");
        }
    },
    /*
    -- author: nnthuong
    -- discription: [DANHMUC] Get data from db and load to RADIO
    -- date: 24/11/2018
    */
    loadToRadio_DanhMucDuLieu: function (obj) {
        var me = this;
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var mystring = JSON.stringify(data.Data);
                    var dtResult = $.parseJSON(mystring);
                    if (edu.util.checkValue(dtResult)) {
                        //load to radio
                        var objParam = {
                            data: dtResult,
                            renderPlace: obj.renderPlace,
                            name: obj.nameRadio,
                            title: obj.title
                        }
                        me.loadToRadio_data(objParam);
                    }
                }
                else {
                    me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + obj.code + ": " + data.Message, "w");
                    me.endLoading();
                }
            },
            error: function (er) {
                me.alert("CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM - " + obj.code + ": " + JSON.stringify(er), "w");
                me.endLoading();
            },
            type: 'GET',
            action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',

            contentType: true,
            //authen: false,
            data: {
                'strMaBangDanhMuc': obj.code,
                'strTieuChiSapXep': "",
                'dTrangThai': 1
            },
            fakedb: [

            ]
        }, false, false, false, null);
    },
    /*
     **************************************************************************
     ********* orde: [4]*******************************************************
     ********* name: GEN HTML *************************************************
     ********* disc: **********************************************************
     **************************************************************************
     */
    /*
    -- author: nnthuong
    -- discription: modal
    -- date: 02/06/2018
    */
    updateModal: function (obj, objHTML) {
        var selected_id = obj.id;
        objHTML.tl_update = '<i class="fa fa-pencil color-active"></i> Cập nhật dữ liệu';
        if (selected_id == "" || selected_id == null || selected_id == undefined) {
            selected_id = "";
            return selected_id;
        }
        else {
            $("#myModalLabel").html(objHTML.tl_update);
            var btn_Id = "#" + objHTML.btn_save_id;
            $(btn_Id).html('<i class="fa fa-ellipsis-h"></i> Cập nhật');
            return selected_id;
        }
    },
    copyModal: function (objHTML) {
        objHTML.tl_copy = "<i class='fa fa-clipboard color-active'></i> Sao chép dữ liệu";
        var btn_Id = "#" + objHTML.btn_save_id;
        $("#myModalLabel").html(objHTML.tl_copy);
        $(btn_Id).html('<i class="fa fa-clipboard"></i> ' + objHTML.btn_save_tl);
    },
    createModal: function (objHTML) {
        objHTML.tl_addnew = "<i class='fa fa-pencil color-active'></i> Thêm mới dữ liệu";
        var btn_Id = "#" + objHTML.btn_save_id;
        $("#myModalLabel").html(objHTML.tl_addnew);
        $(btn_Id).html('<i class="fa fa-pencil"></i> ' + objHTML.btn_save_tl);
    },
    /*
    -- author: nnthuong
    -- discription: Notify, Alert, Confirm
    -- date: 02/06/2018
    */
    alert: function (content, code, title) {
        var me = this;
        var alert = "";
        if (content === null || content === undefined) return;
        if (typeof content === "string") {
            var _viKey = content.trim().toLowerCase();
            if (me.viMessageMap && me.viMessageMap[_viKey]) content = me.viMessageMap[_viKey];
        }
        main();
        function main() {
            if (!title) {
                switch (code) {
                    case "w":
                        title = '<i class="fa fa-exclamation-triangle fa-notify fa-warning"> ' + edu.constant.getting("LABLE", "CODE_W") + '</i>';
                        genBox_Alert();
                        break;
                    case "h":
                        title = '<i class="fa fa-question-circle fa-notify fa-help"> ' + edu.constant.getting("LABLE", "CODE_H") + '</i>';
                        genBox_Alert();
                        break;
                    default:
                        title = '<i class="fa fa-info-circle fa-default"> ' + edu.constant.getting("LABLE", "CODE_I") + '</i>';
                        genBox_Alert();
                        break;
                }
            } else {
                title = '<i class="fa fa-info-circle fa-default"> ' + title + '</i>';
            }
        }
        function genBox_Alert() {
            if (!me.flag_alert) {

                alert += '<div id="myModalAlert" class="modal fade modal-alert" role="dialog" style=""><div class="modal-dialog">';
                alert += '<div class="modal-content"><div class="modal-header">';
                alert += '<h4 class="modal-title">' + title + '</h4>';
                alert += '<button type="button" class="close" data-dismiss="modal">&times;</button>';
                alert += ' </div>';
                alert += '<div class="modal-body" id="alert_content">';
                alert += '</div>';
                alert += '<div class="modal-footer">';
                alert += '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> ' + edu.constant.getting("BUTTON", "CLOSE") + '</button>';
                alert += '</div>';
                alert += '</div>';

                $("#alert").html(alert);
                $('#alert>#myModalAlert').modal('show');
                genContent_Alert();
                me.flag_alert = true;

                $("#btnYes").hide();

                $('#myModalAlert').on('hidden.bs.modal', function () {
                    $("#myModalAlert").remove();
                    me.flag_alert = false;
                    me.arrcheckcontent = [];
                    me.arrStt = [];
                });

            }
            else {
                genContent_Alert();
            }
        }
        function genContent_Alert() {
            var strhtmlcontent = change_alias(content);
            var iThuTu = me.arrcheckcontent.indexOf(strhtmlcontent);
            if (iThuTu == -1) {
                var hasHtmlTag = /<\s*\/?\s*[a-z][a-z0-9]*[\s>\/]/i.test(String(content));
                var $p = hasHtmlTag ? $('<p>').html(content) : $('<p>').text(content);
                $p.append(' ').append($('<span>').attr('id', strhtmlcontent));
                $('#myModalAlert #alert_content').append($p);
                me.arrcheckcontent.push(strhtmlcontent);
                me.arrStt.push(1);
            } else {
                var iSoLuong = me.arrStt[iThuTu] + 1;
                me.arrStt[iThuTu] = iSoLuong;
                $("#" + strhtmlcontent).html("(" + iSoLuong + ")");
            }
        }
        function change_alias(alias) {
            var str = alias;
            str = str.toLowerCase();
            str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
            str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
            str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
            str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
            str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
            str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
            str = str.replace(/đ/g, "d");
            str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|_|`|-|{|}|\||\\/g, "");
            str = str.replace(/ + /g, "");
            str = str.replace(/ /g, "");
            return str;
        }
    },
    confirm: function (content, code) {
        var me = this;
        //$(".wrapper>#alert").html('');
        var confirm = "";
        var title = "";
        switch (code) {
            case "w":
                title = '<i class="fa fa-exclamation-triangle fa-notify fa-warning"> ' + edu.constant.getting("LABLE", "CODE_W") + '</i>';
                break;
            case "h":
                title = '<i class="fa fa-question-circle fa-help"> ' + edu.constant.getting("LABLE", "CODE_H") + '</i>';
                break;
            case "q":
                title = '<i class="fa fa-question-circle fa-default"> ' + edu.constant.getting("LABLE", "CODE_Q") + '</i>';
                break;
            default:
                title = '<i class="fa fa-info-circle fa-default"> ' + edu.constant.getting("LABLE", "CODE_I") + '</i>';
                break;
        }
        genBox_Alert();
        function genBox_Alert() {
            if (!me.flag_alert) {
                confirm += '<div id="myModalAlert" class="modal fade modal-confirm" role="dialog"><div class="modal-dialog">';
                confirm += '<div class="modal-content"><div class="modal-header">';
                confirm += '<h4 class="modal-title" id="lblConfirmTitle">' + title + '</h4>';
                confirm += '<button type="button" class="close" data-dismiss="modal">&times;</button>';
                confirm += ' </div>';
                confirm += '<div class="modal-body" id="alert_content">';
                confirm += '</div>';
                confirm += '<div class="modal-footer">';
                confirm += '<button type="button" class="btn btn-primary" id="btnYes"><i class="fa fa-check-circle"></i> ' + edu.constant.getting("BUTTON", "YES") + '</button>';
                confirm += '<button type="button" class="btn btn-default" data-dismiss="modal"><i class="fa fa-times-circle"></i> ' + edu.constant.getting("BUTTON", "CLOSE") + '</button>';
                confirm += '</div>';
                confirm += '</div>';

                $("#alert").html(confirm);
                $('#alert>#myModalAlert').modal('show');
                me.flag_alert = true;
                $('#myModalAlert').on('hidden.bs.modal', function () {
                    $("#myModalAlert").remove();
                    me.flag_alert = false;
                    me.arrcheckcontent = [];
                    me.arrStt = [];
                });
                $("#btnYes").click(function (e) {
                    $("#btnYes").hide();
                    if ($("#alert_content").html().indexOf('<input') == -1) $("#alert_content").html("");
                });
            }
            if (document.getElementById("btnYes") == undefined) $("#myModalAlert .modal-footer").prepend('<button type="button" class="btn btn-primary" id="btnYes"><i class="fa fa-check-circle"></i> ' + edu.constant.getting("BUTTON", "YES") + '</button>');
            $('#myModalAlert #alert_content').append('<p>' + content + '</p>');


        }
    },
    afterComfirm: function (objHTML) {
        var me = this;
        me.alert(objHTML.content, objHTML.code);
    },
    alertOnModal: function (obj) {
        var me = this;

        $("#btnNotifyModal").remove();
        //select type
        switch (obj.type) {
            case "s":
                obj.type = "alert-success";
                break;
            case "i":
                obj.type = "alert-info";
                break;
            case "w":
                obj.type = "alert-warning";
                break;
            default:
                obj.type = "";
        }
        //title default
        if (obj.title == "" || obj.title == undefined || obj.title == null) {
            obj.title = "Thông báo";
        }
        //notifyZone default
        if (obj.prePos == "" || obj.prePos == undefined || obj.prePos == null) {
            obj.prePos = "#notify";
        }
        var pointPos = $(obj.prePos);
        pointPos.show();
        if (pointPos.is(":hidden") || pointPos.length == 0) {
            var x = $(".modal-content");
            for (var i = 0; i < x.length; i++) {
                var check = x.find("#notify");
                if (check.length > 0 && check.is(":visible")) pointPos = check;
                break;
            }
            if (pointPos.is(":hidden") || pointPos.length == 0) {
                me.alert(obj.content, obj.type);
                return;
            }
        }
        //gen html
        var html = "<div id='btnNotifyModal' class='alert " + obj.type + " alert-dismissible' style='text-align:center;'>" +
            "<a href='#' class='close' data-dismiss='alert' aria-label='close'>&times;</a>" +
            "<strong><span style='font-size:16px;'>" + obj.title + ": " + obj.content + "</span></strong>" +
            "</div>";
        pointPos.append(html);
        pointPos.slideDown("slow");
        setTimeout(function () {
            pointPos.append("");
            pointPos.slideUp("slow");
        }, 2500);
        /*colorCode: - 'alert-danger' - 'alert-dismissible' - 'alert-info' - 'alert-link' - 'alert-success'- 'alert-warning' */
    },
    alertTimer: function (obj) {
        var me = this;
        var html = "";
        var title = "";
        var content = "";
        var time = "";
        //check exist
        if (edu.util.checkValue(obj.title)) {
            title = obj.title;
        }
        else {
            title = edu.constant.getting("LABLE", "CODE_I");
        }
        if (edu.util.checkValue(obj.content)) {
            content = obj.content;
        }
        else {
            title = edu.constant.getting("NOTIFY", "PROCESS_S");
        }
        if (edu.util.checkValue(obj.time)) {//check exist
            if (edu.util.intValid(obj.time)) {//check interger type
                time = obj.time;
            }
            else {
                time = 2000;
            }
        }
        else {
            time = 2000;
        }
        //
        $(".alert_timer").html(html);
        html += '<li class="header">';
        html += '<span>' + title + ': </span>';
        html += '<span id="">' + content + '</span>';
        html += '</li>';

        $(".alert_timer").append(html);
        $(".alert_timer").fadeIn(500);
        setTimeout(function () {
            $(".alert_timer").fadeOut(1000);
        }, time);
    },
    notifyLocal: function (obj) {
        var me = this;

        var title = obj.title;
        var renderPlace = obj.renderPlace;
        var type = obj.type;
        var autoClose = obj.autoClose;
        var content_html_befor = "";
        var class_event_befor = "";
        //-----------------------------
        main();
        //-----------------------------
        function main() {
            //[0] call funtion tem
            check_param_input();
            color_warning();
            //[1] get content befor show notity (value same all)
            content_html_befor = $("#" + renderPlace).html();
            class_event_befor = $("#" + renderPlace).attr("class");
            //[2] show notify and remove class_event
            $("#" + renderPlace).html('<span class="' + type + ' notify">' + title + ' <a class="btn btn-default btn-circle btnClose" id="closeZone_' + renderPlace + '"><i class="fa fa-times-circle"></i></a></span>');
            $("#" + renderPlace).removeClass(class_event_befor);
            //[3] return back content befor and class_event and remove notity
            if (autoClose) {
                setTimeout(function () {
                    recover(renderPlace);
                }, 1200);
            }
            else {
                $("#" + renderPlace).delegate(".btnClose", "click", function () {
                    var closeZone_id = this.id;
                    closeZone_id = edu.util.cutPrefixId(/closeZone_/g, closeZone_id);
                    recover(closeZone_id);
                });
            }
        }
        function check_param_input() {
            //[1] check param input
            if (!edu.util.checkValue(title)) {
                title = "";
            }
            if (!edu.util.checkId(renderPlace)) {
                return false;
            }
            if (!edu.util.checkValue(autoClose)) {
                autoClose = false;
            }
            if (!edu.util.checkValue(type)) {
                type = "";
            }
        }
        function color_warning() {
            //[2] color_warning
            switch (type) {
                case "s":
                    //success
                    type = "badge bg-green";
                    break;
                case "w":
                    //warning
                    type = "badge bg-yellow";
                    break;
                case "d":
                    //danger
                    type = "badge bg-red";
                    break;
                default:
                    //info
                    type = "";
            }
        }
        function recover(closeZone) {
            $("#" + closeZone).html(content_html_befor);
            $("#" + closeZone).addClass(class_event_befor);
            $("#" + closeZone + ">.notify").remove('');
        }
    },
    /*
    -- author: 
    -- discription: datePicker
    -- date: 02/06/2018
    */
    pickerdate: function (strClassName) {
        var me = this;
        if (strClassName == undefined || strClassName == null || strClassName == "")
            strClassName = "input-datepicker";
        var x = document.getElementsByClassName(strClassName);
        var check = window.innerWidth > 800; // không hiển thị với màn hình nhỏ
        for (var i = 0; i < x.length; i++) {
            var strInput_Id = x[i].id;
            var cleave = new Cleave(x[i], {
                date: true,
                datePattern: ['d', 'm', 'Y']
            });

            //if (check) {
            //    $(x[i]).datepicker({//bootstrap
            //        todayHighlight: true,
            //        autoclose: true,
            //        format: "dd/mm/yyyy",
            //        changeMonth: true,
            //        changeYear: true,
            //        clearBtn: false,
            //        forceParse: false
            //    });
            //    //$(x[i]).keypress(function (e) {
            //    //    if (e.which == 13) {
            //    //        e.stopImmediatePropagation();
            //    //    }
            //    //});
            //}
        }
        //Update bắt buộc ngày phải đúng định dạng
        //$(document).delegate('.input-datepicker', 'keyup', function (e) {
        //    var point = this;
        //    if (e.which == 13) {
        //        point.value = me.strdate;
        //    }
        //});
        //$(document).delegate('.input-datepicker', 'keypress', function (e) {
        //    var point = this;
        //    if (e.which != 13) {
        //        console.log(point.value);
        //        me.strdate = point.value;
        //    }
        //});

        //$(document).delegate('.input-datepicker', 'blur', function () {
        //    var point = this;
        //    var strdate = point.value;
        //    if (!edu.util.dateValid(point.value)) {
        //        point.value = "";
        //        point.placeholder = "dd/mm/yyyy";
        //    }
        //    //$(point).datepicker({//bootstrap
        //    //    todayHighlight: false,
        //    //    autoclose: false,
        //    //    format: "dd/mm/yyyy",
        //    //    changeMonth: true,
        //    //    changeYear: true
        //    //});
        //    //if (check) {
        //    //    $(x[i]).datepicker({//bootstrap
        //    //        todayHighlight: true,
        //    //        autoclose: false,
        //    //        format: "dd/mm/yyyy",
        //    //        changeMonth: true,
        //    //        changeYear: true,
        //    //        clearBtn: false,
        //    //        forceParse: false
        //    //    });
        //    //    $(x[i]).keypress(function (e) {
        //    //        if (e.which == 13) {
        //    //            e.stopImmediatePropagation();
        //    //        }
        //    //    });
        //    //}
        //});
    },
    lunarCalendar: function (place) {
        var me = this;
        var place = "." + place;
        $(place).append('<IFRAME src="' + me.rootPath + '/App_Themes/Plugins/amlich-js/currentmonth.html" style="width:100%; height: 250px" name="CurentMonth" scrolling="no" frameborder=0></IFRAME>');
    },
    pickerNumber: function (strClassName, thousand) {
        if (!strClassName) strClassName = "input-number";
        var x = document.getElementsByClassName(strClassName);
        for (var i = 0; i < x.length; i++) {
            new Cleave(x[i], {
                numeral: true,
                numeralThousandsGroupStyle: thousand
            })

        }
    },
    /*
    -- author: nnthuong
    -- discription: date to combo
    -- date: 11/10/2018
    */
    dateYearToCombo: function (year, dropName, title, activeOption) {
        //year: display the starting year, ex 1930, 1990... until this year
        var me = this;
        var dropControl = "";
        if (activeOption === undefined) activeOption = edu.util.thisYear();
        //only one dropName
        if (dropName.indexOf(",") == -1) {
            dropControl = "#" + dropName;
            $(dropControl).html("");
            if (title == "" || title == null || title == undefined) {
                title = "-- Chọn dữ liệu --";
            }
            else {
                title = "-- " + title + " --";
            }
            $(dropControl).append($('<option value=""></option>').html(title));
            for (i = new Date().getFullYear() + 5; i > year; i--) {
                $(dropControl).append($('<option />').val(i).html(i));
            }
            //plugin select2 need these code below more.
            $(".chosen-select").select();
            $(dropControl).val(activeOption).trigger("change");
        }
        //dropNames
        else {
            dropControl = dropName.split(",");
            for (var i = 0; i < dropControl.length; i++) {
                dropControl[i] = "#" + dropControl[i];
                $(dropControl[i]).html("");
                if (title == "" || title == null || title == undefined) {
                    title = "-- Chọn dữ liệu --";
                }
                else {
                    title = "-- " + title + " --";
                }
                $(dropControl[i]).append($('<option value=""></option>').html(title));
                for (j = new Date().getFullYear(); j > year; j--) {
                    $(dropControl[i]).append($('<option />').val(j).html(j));
                }
                //plugin select2 need these code below more.
                $(".chosen-select").select();
                $(dropControl[i]).val(activeOption).trigger("change");
            }
        }

    },
    dateMonthToCombo: function (dropName, title) {
        //month: display the month
        var me = this;
        var dropControl = "";
        var d = new Date();
        var activeOption = "" + (d.getMonth() + 1);
        var month_text = 0;
        var month_val = 0;
        if (dropName.indexOf(",") == -1) {  //only one dropName
            dropControl = "#" + dropName;
            $(dropControl).html("");
            if (title == "" || title == null || title == undefined) {
                title = "-- Chọn dữ liệu --";
            }
            else {
                title = "-- " + title + " --";
            }
            $(dropControl).append($('<option value=""></option>').html(title));
            for (i = 0; i < 12; i++) {
                month_text = edu.util.addZeroToDate(i + 1);
                month_val = i + 1;
                $(dropControl).append($('<option />').val(month_val).html(month_text));
            }
            //plugin select2 need these code below more.
            $(".chosen-select").select();
            $(dropControl).val(activeOption).trigger("change");
        }
        else {                              //arr dropName seprate by ','
            dropControl = dropName.split(",");
            for (var i = 0; i < dropControl.length; i++) {
                dropControl[i] = "#" + dropControl[i];
                $(dropControl[i]).html("");
                if (title == "" || title == null || title == undefined) {
                    title = "-- Chọn dữ liệu --";
                }
                else {
                    title = "-- " + title + " --";
                }
                $(dropControl[i]).append($('<option value=""></option>').html(title));
                for (j = 0; j < 12; j++) {
                    month = edu.util.addZeroToDate(j + 1);
                    $(dropControl[i]).append($('<option />').val(month).html(month));
                }
                //plugin select2 need these code below more.
                $(".chosen-select").select();
                $(dropControl[i]).val(activeOption).trigger("change");
            }
        };
    },
    daysOfWeekToCombo: function (dropName, title) {
        //day: display the days of the week
        var me = this;
        var dropControl = "";
        //var activeOption = edu.util.thisDay();
        if (dropName.indexOf(",") == -1) {  //only one dropName
            dropControl = "#" + dropName;
            $(dropControl).html("");
            if (title == "" || title == null || title == undefined) {
                title = "-- Chọn dữ liệu --";
            }
            else {
                title = "-- " + title + " --";
            }
            $(dropControl).append($('<option value=""></option>').html(title));
            for (i = 2; i < 9; i++) {
                if (i < 8) {
                    $(dropControl).append($('<option />').val(i).html("T" + i));
                }
                else {
                    $(dropControl).append($('<option />').val(i).html("CN"));
                }
            }
            //plugin select2 need these code below more.
            $(".chosen-select").select();
            //$(dropControl).val(activeOption).trigger("change");
        }
        else {                              //arr dropName seprate by ','
            dropControl = dropName.split(",");
            for (var i = 0; i < dropControl.length; i++) {
                dropControl[i] = "#" + dropControl[i];
                $(dropControl[i]).html("");
                if (title == "" || title == null || title == undefined) {
                    title = "-- Chọn dữ liệu --";
                }
                else {
                    title = "-- " + title + " --";
                }
                $(dropControl[i]).append($('<option value=""></option>').html(title));
                for (j = 2; j < 9; j++) {
                    if (j < 8) {
                        $(dropControl[i]).append($('<option />').val(j).html("T" + j));
                    }
                    else {
                        $(dropControl).append($('<option />').val(i).html("CN"));
                    }
                }
                //plugin select2 need these code below more.
                $(".chosen-select").select();
                //$(dropControl[i]).val(activeOption).trigger("change");
            }
        };
    },
    /*
    -- author: nnthuong
    -- discription: Plugin Editor
    -- date: 02/06/2018
    */
    LoadEditor: function (editorName) {
        var me = this;
        if (typeof (CKEDITOR) != "undefined") {
            var configCK = {
                customConfig: '',
                height: '320px',
                width: '100%',
                language: 'vi',
                entities: false,
                fullPage: false,
                toolbarCanCollapse: false,
                resize_enabled: false,
                startupOutlineBlocks: true,
                colorButton_enableMore: false,
                toolbar:
                    [
                        { name: 'document', items: ['Source'] },
                        { name: 'tools', items: ['Maximize'] },
                        { name: 'basicstyles', items: ['Bold', 'Italic', 'Underline', 'TextColor', 'BGColor', 'Link', 'Unlink'] },
                        { name: 'paragraph', items: ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight'] },
                        { name: 'insert', items: ['Image', 'Table', 'HorizontalRule', 'SpecialChar', 'Iframe', 'Preview'] },
                        { name: 'styles', items: ['Styles', 'Format', 'Font', 'FontSize'] },
                    ],
                filebrowserImageUploadUrl: me.rootPath + '/Editor/Upload.ashx',
                filebrowserBrowseUrl: me.rootPath + '/Editor/ckfinder/ckfinder.html'
            };
            var editor = CKEDITOR.replace(editorName, configCK);
            CKEDITOR.on('instanceReady', function (e) {
                CKFinder.setupCKEditor(editor, me.rootPath + '/Editor/ckfinder/');
            });
        }
    },
    LoadEditor_Basic: function (editorName) {
        var me = this;
        if (typeof (CKEDITOR) != "undefined") {
            var configCK = {
                customConfig: '',
                height: '320px',
                width: '100%',
                language: 'vi',
                entities: false,
                fullPage: false,
                toolbarCanCollapse: false,
                resize_enabled: false,
                startupOutlineBlocks: true,
                colorButton_enableMore: false,
                toolbar:
                    [
                        { name: 'document', items: ['Source'] },
                        { name: 'tools', items: ['Maximize'] },
                        { name: 'basicstyles', items: ['Bold', 'Italic', 'Underline', 'TextColor', 'BGColor'] },
                        { name: 'paragraph', items: ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight'] },
                        { name: 'insert', items: ['HorizontalRule', 'SpecialChar'] },
                        { name: 'styles', items: ['Styles', 'Format', 'Font', 'FontSize'] },
                    ],
                filebrowserImageUploadUrl: me.rootPath + '/App_Themes/Plugins/Upload.ashx',
                filebrowserBrowseUrl: me.rootPath + '/App_Themes/Plugins/ckfinder/ckfinder.html'
            };
            var editor = CKEDITOR.replace(editorName, configCK);
            CKEDITOR.on('instanceReady', function (e) {
                CKFinder.setupCKEditor(editor, me.rootPath + '/App_Themes/Plugins/ckfinder/');
            });
        }
    },
    /*
     -- author: nnthuong
     -- discription: Plugin Select 2 - for loading image into combo
     -- date: 02/06/2018
     */
    formatState: function (state) {
        if (!state.id) { return state.text; }
        var $state = $(
            '<span><img src="' + state.element.id + '" class="drop-img" /> ' + state.text + '</span>'
        );
        return $state;
    },
    /*
     -- author: nnthuong
     -- discription: HangDoi gen html taskbar/content
     -- date: 02/06/2018
     */
    taskControl: function (data) {
        var me = this;
        //1. initial params
        var $renderPlace = '#sysTask_Content';
        $($renderPlace).html("");
        var numberTask = 0;
        var html = '';
        var obj = {
            id: '',
            ten: '',
            iTongDuLieuDaHoanThanh: '',
            iTongDuLieuCanThucHien: '',
        }
        //2. main func
        for (var i = 0; i < data.length; i++) {
            html = '';
            obj = {};
            //create obj
            obj.id = data[i].ID;
            obj.ten = data[i].TEN;
            obj.iTongDuLieuDaHoanThanh = data[i].TONGDULIEUDAHOANTHANH;
            obj.iTongDuLieuCanThucHien = data[i].TONGDULIEUCANTHUCHIEN;
            //exclude finished ones
            if (obj.iTongDuLieuDaHoanThanh != obj.iTongDuLieuCanThucHien) {
                numberTask++;
                //1. gender khung task
                html = me.genHTML_TaskContent(obj);
                $($renderPlace).append(html);
                //2. update status
                me.updateStatus_Task(obj);
            }
        }
        $("#sysTask_Notify").html(numberTask);
    },
    genHTML_TaskContent: function (obj) {
        var $btnStart = 'btnStart_Queue';
        var $btn_bg = 'btn-primary';
        var html = '';
        html += '<div class="box-body" style="padding: 1px 3px">';
        html += '<div class="box" style="margin-bottom:0px; border-radius:0px;">';
        html += '<div class="box-body" style="padding-left:0px; padding-right:0px;">';
        html += '<div class="clearfix">';
        html += '<span class="pull-left">' + obj.ten + ' (<span id="task_items' + obj.id + '">' + obj.iTongDuLieuCanThucHien + '</span>)</span>';
        html += '<small id="task_lblpercent' + obj.id + '" class="pull-right" style="font-weight:bold; font-size:15px">0%</small>';
        html += '</div>';
        html += '<div class="progress progress-sm active" style="margin-bottom:0px;">';
        html += '<div id="task_percent' + obj.id + '" class="progress-bar progress-bar-success" role="progressbar" aria-valuenow="20" aria-valuemin="0" aria-valuemax="100" style="width: 0%">';
        html += '</div>';
        html += '</div>';
        html += '</div>';
        html += '</div>';
        html += '</div>';
        html += '</div>';
        return html;
    },
    updateStatus_Task: function (obj) {
        //get id
        var $task_lblpercent = "#task_lblpercent" + obj.id;
        var $task_percent = "#task_percent" + obj.id;
        //process
        console.log("obj.iTongDuLieuDaHoanThanh: " + obj.iTongDuLieuDaHoanThanh);
        console.log("obj.iTongDuLieuCanThucHien: " + obj.iTongDuLieuCanThucHien);
        var iPercent = ((obj.iTongDuLieuDaHoanThanh / obj.iTongDuLieuCanThucHien) * 100).toFixed(2);

        //update percent
        $($task_lblpercent).html(iPercent + "%");
        $($task_percent).css("width", iPercent + "%");
        if (obj.iTongDuLieuDaHoanThanh == obj.iTongDuLieuCanThucHien) {
            me.alert("Thông báo", "Tiến trình chạy thành công, tổng dữ liệu xử lý là " + obj.iTongDuLieuDaHoanThanh);
            me.getList_HangDoi();
        }
    },
    addEffect_Task: function ($task_percent) {
        $($task_percent).addClass("progress-bar-striped");
    },
    removeEffect_Task: function ($task_percent) {
        $($task_percent).removeClass("progress-bar-striped");
    },
    enableBtnStop_Queue: function (id) {
        //1. add class btnStart
        //2. add class btn-primary
        //3. remove class btn-default
        var $btnStart = "#start_queue_" + id;
        var $btnStop = "#stop_queue_" + id;

        $($btnStart).removeClass("btn-primary btnStart_Queue");
        $($btnStart).addClass("btn-default");

        $($btnStop).removeClass("btn-default");
        $($btnStop).addClass("btn-primary btnStop_Queue");

    },
    enableBtnStart_Queue: function (id) {
        //1. add class btnStart
        //2. add class btn-primary
        //3. remove class btn-default
        var $btnStart = "#start_queue_" + id;
        var $btnStop = "#stop_queue_" + id;

        $($btnStop).removeClass("btn-primary btnStop_Queue");
        $($btnStop).addClass("btn-default");

        $($btnStart).removeClass("btn-default");
        $($btnStart).addClass("btn-primary btnStart_Queue");
    },
    /*
     -- author: nnthuong
     -- discription: Menu VERTICAL
     -- date: 27/088/2018
     */
    genHTML_MenuVertical: function (data) {
        var me = this;
        var strDuongDanHienThi = "";
        var strDuongDanFile = "";
        var node = '';
        me.arrMenu_HasChild = [];
        if (window.innerWidth < 737) {
            $(".sidebar-toggle").trigger('click');
            me['sidebar'] = true;
        }

        $("#menu_vertical").html("");

        node += '<li class="sidebar-menu-home">'
              + '  <a href="javascript:void(0)" '
              + '     onclick="$(\'.refeshlogo\').first().trigger(\'click\');return false;">'
              + '    <i class="fa-light fa-house-window"></i> <span>Trang chủ</span>'
              + '  </a>'
              + '</li>';

        for (var j = 0; j < data.length; j++) {
            if (data[j].CHUCNANGCHA_ID == null || data[j].CHUCNANGCHA_ID == "") {//get parents
                strDuongDanHienThi = data[j].DUONGDANHIENTHI;
                strDuongDanFile = data[j].DUONGDANFILE;

                node += '<li id="chucnang' + data[j].ID + '" class="treeview btnMenuVertical">';
                if (strDuongDanHienThi == null || strDuongDanHienThi == undefined || strDuongDanHienThi == "null" || strDuongDanHienThi == "") {
                    node += '<a href="javascript:void(0)">';
                    node += '<i class="' + data[j].TENANH + '""></i> <span id="mark_submenu' + data[j].ID + '">' + data[j].TENCHUCNANG + '</span>';
                }
                else {
                    strDuongDanHienThi = "#" + (data[j].ID + me.appId).toLowerCase();
                    node += '<a onclick="edu.system.initMain(' + "\'" + strDuongDanHienThi + "\'" + ',' + "\'" + strDuongDanFile + "\'" + ',' + "\'" + data[j].ID + "\'" + ')" href="' + strDuongDanHienThi + '">';
                    node += '<i class="' + data[j].TENANH + '""></i> <span>' + data[j].TENCHUCNANG + '</span>';
                }
                node += ' </a>';
                me.node_submenu = "";
                node += me.genHTML_MenuVertical_Recusive(data, data[j].ID, node);
                node += '</li>';
            }
        }
        //1. Append to left_content_tree
        $("#menu_vertical").append(node);
        var strChucNang_Id = sessionStorage.getItem("strChucNang_Id");
        // [AUTO-THU-VAI] Nếu có hash chức năng đang chờ (đến từ luồng thủ vai SV tự động) → tìm và mount trực tiếp bằng initMain (tránh $.trigger("click") không gọi được inline onclick).
        if (me._pendingChucNang_IdLower) {
            var strTargetLower = me._pendingChucNang_IdLower;
            me._pendingChucNang_IdLower = null;
            var arrChucNang = me.dtChucNang || [];
            console.log('[AUTO-THU-VAI][menu-render] target chucNang_Id (lower) =', strTargetLower, '| dtChucNang.length =', arrChucNang.length);
            var cnMatch = arrChucNang.find(function (cn) { return cn.ID && String(cn.ID).toLowerCase() === strTargetLower; });
            if (!cnMatch && me._linkThangKiemTra) me.alert("Vai trò trong đường dẫn không có chức năng này (hoặc bạn chưa được phân quyền chức năng này).", "w");
            me._linkThangKiemTra = false;
            console.log('[AUTO-THU-VAI][menu-render] cnMatch =', cnMatch);
            if (cnMatch) {
                // Nếu hash trỏ tới parent group (DUONGDANFILE = null) → tự tìm child đầu tiên có DUONGDANFILE để mount
                if (!cnMatch.DUONGDANFILE) {
                    var arrChild = arrChucNang.filter(function (cn) { return cn.CHUCNANGCHA_ID === cnMatch.ID && cn.DUONGDANFILE; });
                    arrChild.sort(function (a, b) { return (parseInt(a.THUTU, 10) || 0) - (parseInt(b.THUTU, 10) || 0); });
                    console.log('[AUTO-THU-VAI][menu-render] hash trỏ tới parent "' + cnMatch.TENCHUCNANG + '", có', arrChild.length, 'child. Dùng child đầu:', arrChild[0]);
                    if (arrChild.length) cnMatch = arrChild[0];
                }
                strChucNang_Id = cnMatch.ID;
                // Expand parent nếu chức năng con
                if (cnMatch.CHUCNANGCHA_ID) {
                    var elCha = document.getElementById("chucnang" + cnMatch.CHUCNANGCHA_ID);
                    var elCollapse = document.getElementById("collapse" + cnMatch.CHUCNANGCHA_ID);
                    if (elCha) elCha.classList.remove("collapsed");
                    if (elCollapse) elCollapse.classList.add("show");
                }
                // Gọi initMain trực tiếp thay vì trigger click (inline onclick không được jQuery trigger)
                var strDuongDanHienThi = "#" + (cnMatch.ID + me.appId).toLowerCase();
                console.log('[AUTO-THU-VAI][menu-render] initMain(', strDuongDanHienThi, ',', cnMatch.DUONGDANFILE, ',', cnMatch.ID, ')');
                if (cnMatch.DUONGDANFILE) {
                    edu.system.initMain(strDuongDanHienThi, cnMatch.DUONGDANFILE, cnMatch.ID);
                    return;
                }
            }
        }
        console.log('[AUTO-THU-VAI][menu-render] triggerChucNang_Id ->', strChucNang_Id);
        console.log(strChucNang_Id)
        if (strChucNang_Id != "" || strChucNang_Id != undefined) {
            var x = edu.util.objGetOneDataInData(strChucNang_Id, data, "ID");
            if (x.ID != undefined) {
                $("#chucnang" + strChucNang_Id).find("a").trigger("click");
                if (x.CHUCNANGCHA_ID != null && x.CHUCNANGCHA_ID != "") {
                    var pointChucNang = document.getElementById("chucnang" + x.CHUCNANGCHA_ID);
                    pointChucNang.classList.add("menu-open");
                    $(pointChucNang).find("ul").attr("style", "display: block");
                    var y = edu.util.objGetOneDataInData(x.CHUCNANGCHA_ID, data, "ID");
                    if (y.ID != undefined) {
                        var pointChucNang = document.getElementById("chucnang" + x.CHUCNANGCHA_ID);
                        pointChucNang.classList.add("menu-open");
                        $(pointChucNang).find("ul").attr("style", "display: block");
                    }
                }
            }
        }
        //2. mark the parent has child
        me.genHTML_MenuVertical_Mark();
        //3. reset
        node = "";
    },
    genHTML_MenuVertical_Recusive: function (data, parent_id, nodeMenuVertical) {
        var me = this;
        var strDuongDanHienThi = "";
        var strDuongDanFile = "";

        me.node_submenu += '<ul class="treeview-menu">';
        for (var i = 0; i < data.length; i++) {
            if (data[i].CHUCNANGCHA_ID == parent_id) {
                //1. check menu has child, and push into arr
                if (!edu.util.arrCheckExist(me.arrMenu_HasChild, parent_id)) {
                    me.arrMenu_HasChild.push(parent_id);
                }
                //2. get val of sub menu
                strDuongDanHienThi = data[i].DUONGDANHIENTHI;
                strDuongDanFile = data[i].DUONGDANFILE;

                me.node_submenu += '<li id="chucnang' + data[i].ID + '" class="treeview btnMenuVertical">';
                if (strDuongDanHienThi == null || strDuongDanHienThi == undefined || strDuongDanHienThi == "null" || strDuongDanHienThi == "") {
                    me.node_submenu += '<a href="javascript:void(0)">';
                }
                else {
                    strDuongDanHienThi = "#" + (data[i].ID + me.appId).toLowerCase();
                    me.node_submenu += '<a onclick="edu.system.initMain(' + "\'" + strDuongDanHienThi + "\'" + ',' + "\'" + strDuongDanFile + "\'" + ',' + "\'" + data[i].ID + "\'" + ')" href="' + strDuongDanHienThi + '">';
                }
                me.node_submenu += '<i class="' + data[i].TENANH + '""></i> <span>' + data[i].TENCHUCNANG + '</span>';
                //me.node_submenu += '<span class="pull-right-container"><i class="fa fa-angle-left pull-right"></i></span>';
                me.node_submenu += ' </a>';
                me.genHTML_MenuVertical_Recusive(data, data[i].ID, nodeMenuVertical);
                me.node_submenu += '</li>';
            }
        }
        me.node_submenu += '</ul>';
        return me.node_submenu;
    },
    genHTML_MenuVertical_Mark: function () {
        //mark the parent has child
        var me = this;
        var mark_submenu = "";
        for (var i = 0; i < me.arrMenu_HasChild.length; i++) {
            mark_submenu = "#mark_submenu" + me.arrMenu_HasChild[i];
            $(mark_submenu).after('<span class="pull-right-container"><i class="fa fa-angle-left pull-right"></i></span>');
        }
    },
    genPath_ChucNang: function () {
        var me = edu.system;
        var data = edu.util.objGetDataInData(me.strChucNang_Id, me.dtChucNang, "ID");
        me.pathChucNang = '<a onclick="" class="list-group-a"><span class="fa fa-home"></span> Bảng điều khiển</a>';
        me.pathChucNang += getNameChucNang(data[0]);
        if (edu.util.checkValue(data[0].DUONGDANHUONGDANSUDUNG)) {
            if (data[0].DUONGDANHUONGDANSUDUNG.indexOf('http') == 0) {
                me.pathChucNang += '<a id="btnHuongDanSuDung" name= "' + data[0].DUONGDANHUONGDANSUDUNG + '" style="float:right; cursor: pointer" data-toggle="popover" data-placement="left" title="' + data[0].DUONGDANHUONGDANSUDUNG + '" data-content="intro.user"><i class="fa fa-youtube-play" style="color:red"> Hướng dẫn sử dụng</i></a>';
            }
            if (data[0].DUONGDANHUONGDANSUDUNG.indexOf("$") != -1) {
                eval(data[0].DUONGDANHUONGDANSUDUNG);
            }
        }
        if (me.strHelpUrl) {
            me.pathChucNang += '<a id="btnCongHelp" href="' + me.strHelpUrl.replace('{functionId}', encodeURIComponent(data[0].ID)).replace('{functionCode}', encodeURIComponent(data[0].MACHUCNANG || '')).replace('{roleCode}', encodeURIComponent(((me.dtUngDung || []).filter(function (e) { return e.ID === me.appId; })[0] || {}).MAVAITRO || '')) + '" target="_blank" rel="noopener" title="Hướng dẫn sử dụng" style="float:right; cursor: pointer; margin-left: 10px"><i class="fa fa-question-circle fa-customer"></i></a>';
        }
        else if (!edu.util.checkValue(data[0].DUONGDANHUONGDANSUDUNG)) {
            me.pathChucNang += '<a style="float:right; cursor: pointer" data-toggle="popover" data-placement="left" title="Help" data-content="intro.user"><i class="fa fa-question-circle fa-customer"></i></a>';
        }
        if (typeof (Storage) !== "undefined") {
            sessionStorage.setItem("strChucNang_Id", data[0].ID);
        }
        $("#lblPath_ChucNang").html(me.pathChucNang);
        $("#btnHuongDanSuDung").click(function () {
            var url = this.name;
            var win = window.open(url, '_blank');
            win.focus();
        });
        var strThongTinKhongHienThi = data[0].THONGTINKHONGHIENTHI;
        if (edu.util.checkValue(strThongTinKhongHienThi)) me.hiddenElement(strThongTinKhongHienThi);

        me["onCache"] = data[0].LUUTHONGTINTHEONGUOIDUNG;
        //
        console.log(22321);
        if (typeof ReplicaWithDom === "function") {
            var objReplace = ReplicaWithDom();
            if (objReplace.All !== undefined) {
                for (var xR in objReplace.All) {
                    $(xR).html(objReplace.All[xR]);
                }
            }
        }

        me.makeLog("VAOCHUCNANG", data[0].DUONGDANFILE);
        function getNameChucNang(json) {
            var row = '<span class="sub-path opacity-5"> / ' + json.TENCHUCNANG + '</span>';
            if (json.CHUCNANGCHA_ID != null && json.CHUCNANGCHA_ID != "") {
                return getNameChucNang(edu.util.objGetOneDataInData(json.CHUCNANGCHA_ID, me.dtChucNang, "ID")) + row;
            }
            return row;
        }
    },
    hiddenElement: function (strHidden) {
        console.log("hiddenElement: " + strHidden);
        //strHidden = '{"me":"","father":"","parent":"", "readonly": "","readonlyselect2": ""}';
        var objHidden = JSON.parse(strHidden);
        hiddenMe();
        hiddenParent();
        hiddenFather();
        readonly();
        readonlyselect2();


        function hiddenMe() {
            var strValue = objHidden.me;
            if (strValue != undefined && strValue != "") {
                var arrValue = [strValue];
                if (strValue.includes(",")) {
                    arrValue = strValue.split(",");
                }
                for (var i = 0; i < arrValue.length; i++) {
                    $(arrValue[i]).hide();
                }
            }
        }

        function hiddenFather() {
            var strValue = objHidden.father;
            if (strValue != undefined && strValue != "") {
                var arrValue = [strValue];
                if (strValue.includes(",")) {
                    arrValue = strValue.split(",");
                }
                for (var i = 0; i < arrValue.length; i++) {
                    $(arrValue[i]).parent().hide();
                }
            }
        }

        function hiddenParent() {
            var strValue = objHidden.parent;
            if (strValue != undefined && strValue != "") {
                var arrValue = [strValue];
                if (strValue.includes(",")) {
                    arrValue = strValue.split(",");
                }
                for (var i = 0; i < arrValue.length; i++) {
                    var x = $(arrValue[i]).parent();
                    x.hide();
                    x.prev().hide();
                }
            }
        }

        function readonly() {
            var strValue = objHidden.readonly;
            if (strValue != undefined && strValue != "") {
                $(strValue).attr("readonly", "readonly");
            }
        }

        function readonlyselect2() {
            var strValue = objHidden.readonlyselect2;
            if (strValue != undefined) {
                $(strValue).select2("enable", false);
            }
        }
    },
    genHTML_Progress: function (strDiv_Id, iToTal, iBatDau) {
        if (strDiv_Id == "" || strDiv_Id == undefined) {
            edu.system.alert('<div id="zoneprogessXXX"></div>');
            strDiv_Id = "zoneprogessXXX";
        }
        if (!iBatDau) iBatDau = 0;
        var row = '';
        row += '<div class="progress" id="zonepercentInDS" name="' + iToTal + '" title="0">';
        row += '<div id="percentInDS" class="progress-bar progress-bar-success progress-bar-striped" role="progressbar"';
        row += 'aria-valuenow="40" aria-valuemin="0" aria-valuemax="100" style="width:0%">';
        row += '</div>';
        row += '<div id="zoneShowLog">' + iBatDau + '/' + iToTal + ' (0%)</div>';
        row += '</div>';
        $("#" + strDiv_Id).html(row);
    },
    start_Progress: function (strDiv_Id, callback) {
        if (strDiv_Id == "" || strDiv_Id == undefined) {
            strDiv_Id = "zoneprogessXXX";
        }
        var x = $("#" + strDiv_Id + " #zonepercentInDS");
        var iDem = parseInt(x.attr("title")) + 1;
        x.attr("title", iDem);
        var iTotal = x.attr("name");
        if (iDem == iTotal) {
            setTimeout(function () {
                $("#" + strDiv_Id + " #zonepercentInDS").remove();
                if ($("#myModalAlert #alert_content").text().length === 1) $("#myModalAlert").modal("hide");
            }, 500);
            if (jQuery.type(callback) == "function") {
                callback();
            }
        }
        else {
            var iper = Math.round((((iDem / iTotal) * 100)), 0);
            $("#" + strDiv_Id + " #percentInDS").attr("style", "width:" + iper + "%");
            $("#" + strDiv_Id + " #zoneShowLog").html("" + iDem + "/" + iTotal + " (" + iper + "%)");
        }
    },
    /*------------------------------------------
    --Discription: [4] GenHTML mẫu import
    --ULR:  Modules
    -------------------------------------------*/
    getList_MauImport: function (strZoneButton, callback) {
        var me = this;
        me["callbackBaoCao"] = callback;
        $("#" + strZoneButton).delegate(".btnBaoCao_LHD", "click", function (e) {
            e.preventDefault();
            me.report($(this).attr("name"), $(this).attr("duongdan"), callback);
        });
        $("#" + strZoneButton).delegate(".btnReportAllTable", "click", function (e) {
            e.preventDefault();
            var strLoaiBaoCao = $(this).attr("name");
            var strTable_Id = strLoaiBaoCao.substring(15);
            me.reportAllTable(strTable_Id, strLoaiBaoCao, $(this).attr("duongdan"), callback);
        });

        $("#" + strZoneButton + "_DatLich").delegate(".btnBaoCao_LHD", "click", function (e) {
            e.preventDefault();
            me.report($(this).attr("name"), $(this).attr("duongdan"), callback, undefined, undefined, true);
        });
        //
        //$("#" + strZoneButton).click(function (e) {
        //    var check = $("#" + strZoneButton + " ul li a");
        //    if (check.length === 1) {
        //        //e.stopImmediatePropagation();
        //        //console.log(check.attr("class"));
        //        if (check.attr("class") == "btnBaoCao_LHD") {
        //            me.report(check.attr("name"), check.attr("duongdan"), callback);
        //            return;
        //        }
        //        if (check.attr("class") == "btnReportAllTable") {
        //            var strLoaiBaoCao = check.attr("name");
        //            var strTable_Id = strLoaiBaoCao.substring(15);
        //            me.reportAllTable(strTable_Id, strLoaiBaoCao, check.attr("duongdan"), callback);
        //            return;
        //        }
        //        if (check.attr("class") == "btnReportAllInput") {
        //            var strLoaiBaoCao = check.attr("name");
        //            var strTable_Id = strLoaiBaoCao.substring(15);
        //            me.reportAllTable_Input(strTable_Id);
        //            return;
        //        }
        //        if (check.attr("class") == "btnImportAllInput") {
        //            me.showReportAndImportTable();
        //            return;
        //        }
        //        if (check.attr("class") == "btnImportWithProce") {
        //            edu.system.showImportChung(check.attr("title"), check.attr("name"));
        //            return;
        //        }
        //    }
        //});
        //--Edit
        var obj_list = {
            'action': 'SYS_Import_PhanQuyen/LayDanhSach',


            'strTuKhoa': '',
            'strNguoiTao_Id': '',
            'strUngDung_Id': me.appId,
            'strChucNang_Id': me.strChucNang_Id,
            'strNguoiDung_Id': me.userId,
            'strMauImport_Id': '',
            'pageIndex': 1,
            'pageSize': 100000,
        };


        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me["dtMauBaoCao"] = data.Data;
                    me.cbGenCombo_MauImport(data.Data, strZoneButton);
                }
                else {
                    me.alert(obj_list.action + ": " + data.Message, "w");
                }
            },
            error: function (er) {
                me.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
            },
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    cbGenCombo_MauImport: function (data, strZoneButton) {
        var me = this;
        var strPoint = $("#" + strZoneButton);
        var pointDatLich = $("#" + strZoneButton + "_DatLich");
        var pointImport = $("#" + strZoneButton + "_Import");

        var html = "";
        var htmlimport = "";
        for (var i = 0; i < data.length; i++) {
            var strCheck = "";
            if (data[i].MAUIMPORT_MA && data[i].MAUIMPORT_MA.length > 14) {
                strCheck = data[i].MAUIMPORT_MA.substring(0, 14).toUpperCase();
            }
            let htmlSuaFile = '';
            if (data[i].SUAFILEBAOCAO) htmlSuaFile = '<a style="margin-left: auto; cursor: pointer" id="' + data[i].ID + '" class="btnEdit_MauBaoCao">Sửa mẫu</a>'
            switch (strCheck) {
                case "REPORTALLTABLE": html += '<li><a class="btnReportAllTable" name="' + data[i].MAUIMPORT_MA + '" duongdan="' + edu.util.returnEmpty(data[i].MAUIMPORT_DUONGDAN) + '" href="#"> ' + (i + 1) + '. ' + data[i].MAUIMPORT_TENFILEMAU + ' - <i class="fa fa-eye" style="color:red"></i> </a></li>';
                    break;
                case "REPORTALLINPUT": html += '<li><a class="btnReportAllInput" name="' + data[i].MAUIMPORT_MA + '" href="#"> ' + (i + 1) + '. ' + data[i].MAUIMPORT_TENFILEMAU + ' - <i class="fa fa-eye" style="color:red"></i> </a></li>';
                    break;
                case "IMPORTALLINPUT": htmlimport += '<li><a class="btnImportAllInput" href="#"> ' + (i + 1) + '. ' + data[i].MAUIMPORT_TENFILEMAU + ' - <i class="fa fa-cloud-upload" style="color:red"></i> </a></li>';
                    break;
                case "IMPORTWITHPROC": htmlimport += '<li><a class="btnImportWithProce" name="' + data[i].MAUIMPORT_MA + '" title="' + data[i].MAUIMPORT_TENFILEMAU + '" href="#"> ' + (i + 1) + '. ' + data[i].MAUIMPORT_TENFILEMAU + '</a></li>';
                    break;
                default: html += '<li style="display: flex"><a class="btnBaoCao_LHD" name="' + data[i].MAUIMPORT_MA + '" duongdan="' + edu.util.returnEmpty(data[i].MAUIMPORT_DUONGDAN) + '"  href="#"> ' + (i + 1) + '. ' + data[i].MAUIMPORT_TENFILEMAU + ' </a> ' + htmlSuaFile +'</li>';
            }

        }


        if (html != "") {
            var row = '';
            row += '<button class="btn btn-success dropdown-toggle" type="button" data-toggle="dropdown">';
            row += '<i class="fa fa fa-file-excel-o"></i> Xuất báo cáo <span class="caret"></span>';
            row += '</button>';
            row += '<ul class="dropdown-menu form-container" style="width: unset !important">';
            row += html;
            row += '</ul>';
            strPoint.html(row);
            strPoint.show();
        }
        else {
            if (strPoint.html() == "") {
                strPoint.hide();
            }
        };
        if (pointDatLich.length > 0) {
            var row = '';
            row += '<button class="btn btn-default dropdown-toggle" type="button" data-toggle="dropdown">';
            row += '<i class="fa fa-calendar-check-o"></i> Đặt tự động <span class="caret"></span>';
            row += '</button>';
            row += '<ul class="dropdown-menu form-container" style="width: unset !important">';
            row += html;
            row += '</ul>';
            pointDatLich.html(row);
            pointDatLich.show();
        }
        else {
            if (pointDatLich.html() == "") {
                pointDatLich.hide();
            }
        };

        if (htmlimport != "") {
            var rowimport = '';
            rowimport += '<button class="btn btn-success dropdown-toggle" type="button" data-toggle="dropdown">';
            rowimport += '<i class="fa fa-cloud-upload"></i> Import <span class="caret"></span>';
            rowimport += '</button>';
            rowimport += '<ul class="dropdown-menu form-container" style="width: unset !important">';
            rowimport += htmlimport;
            rowimport += '</ul>';
            pointImport.html(rowimport);
            pointImport.show();
        }
        else {
            if (pointImport.html() == "") {
                pointImport.hide();
            }
        };
    },
    reportDanhMuc: function (aData, strEmail, strMaDanhMuc) {
        //strEmail = 'vanhieptn95@gmail.com';
        //var strMaDanhMuc = "NH.GNH";
        edu.system.loadToCombo_DanhMucDuLieu(strMaDanhMuc, "", "", dtDanhMuc => {
            if (dtDanhMuc.length === 0) return;
            edu.system.report("DANHMUC_DON", "", function (addKeyValue) {
                var aDM = dtDanhMuc[0];
                addKeyValue("strMaDanhMuc", strMaDanhMuc);
                addKeyValue("strFileName", aDM.THONGTIN5 && aDM.THONGTIN5.indexOf('aData.') !== -1 ? eval(aDM.THONGTIN5) : aDM.THONGTIN5);
                addKeyValue("strEmail", strEmail);
                addKeyValue("strTieuDe", aDM.THONGTIN3 && aDM.THONGTIN3.indexOf('aData.') !== -1 ? eval(aDM.THONGTIN3) : aDM.THONGTIN3);
                addKeyValue("strNoiDung", aDM.THONGTIN4 && aDM.THONGTIN4.indexOf('aData.') !== -1 ? eval(aDM.THONGTIN4) : aDM.THONGTIN4);
                dtDanhMuc.forEach(e => {
                    addKeyValue(e.MA, e.TEN && e.TEN.indexOf('aData.') !== -1 ? eval(e.TEN) : aData[e.TEN]);
                });
            });
        }, "", "HESO1");
    },
    report: function (strLoaiBaoCao, strDuongDan, callback, strTable_Id, checkBaoCao, bDatLich, callback2) {
        var me = this;
        var arrTuKhoa = [];
        var arrDuLieu = [];
        checkBaoCao = me.dtMauBaoCao ? me.dtMauBaoCao.find(e => e.MAUIMPORT_MA == strLoaiBaoCao) : {};
        //
        if (strTable_Id) addKeyValue("strTable_Id", strTable_Id);
        addKeyValue("strLoaiBaoCao", strLoaiBaoCao);
        addKeyValue("strReportCode", strLoaiBaoCao);
        addKeyValue("strNguoiThucHien_Id", me.userId);
        if (checkBaoCao && checkBaoCao.XEMFILE) addKeyValue("saveFile", checkBaoCao.XEMFILE);
        if (bDatLich) {
            if (arrTuKhoa.indexOf("saveFile") == -1) addKeyValue("saveFile", "xlsx");
            addKeyValue("CHAYTUDONG", "TUDONG");
        }

        if (jQuery.type(callback) == "function") {
            var check = callback(addKeyValue);
            console.log(check);
            if (check == false) return;
        }
        if (jQuery.type(callback2) == "function") {
            var check = callback2(addKeyValue);
            if (check == false) return;
        }
        //không sửa ở đây

        var obj_save = {
            'arrTuKhoa': arrTuKhoa,
            'arrDuLieu': arrDuLieu,
            'strNguoiThucHien_Id': me.userId
        };
        console.log(obj_save);
        //return;
        me.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var strBaoCao_Id = data.Message;
                    if (!edu.util.checkValue(strBaoCao_Id)) {
                        me.alert("Chưa lấy được dữ liệu báo cáo!");
                        return false;
                    }
                    else {
                        if (bDatLich) {
                            let htmlLich = '';
                            htmlLich += '<div class="row">';
                            htmlLich += '<div class="col-sm-3">';
                            htmlLich += '<label style="font-weight: normal"><span class="lang" key="">Chu kỳ chạy</span></label>';
                            htmlLich += '</div>';
                            htmlLich += '<div class="col-sm-9"><input style="display: none" />';

                            htmlLich += '<select id="dropChuKyBaoCao" class="select-opt">';

                            htmlLich += '<option value="HANGNGAY">Hàng ngày</option>';
                            htmlLich += '<option value="CUOINGAY">Cuối ngày</option>';
                            htmlLich += '<option value="DAUTUAN">Đầu tuần</option>';
                            htmlLich += '<option value="CUOITUAN">Cuối tuần</option>';
                            htmlLich += '<option value="DAUTHANG">Đầu tháng</option>';
                            htmlLich += '<option value="CUOITHANG">Cuối tháng</option>';
                            htmlLich += '</select > ';
                            htmlLich += '</div>';
                            htmlLich += '<div class="clear"></div>';
                            htmlLich += '</div>';
                            edu.system.confirm(htmlLich, "Đặt lịch");
                            $("#btnYes").click(function (e) {
                                //$('#myModalAlert').modal('hide');
                                let strReport = strDuongDan ? strDuongDan : me.rootPathReport;
                                if (strReport && strReport.indexOf("http") == -1) strReport = me.strhost + strReport;
                                me.save_ChuKyDatLich(strBaoCao_Id, strReport)
                            });
                            return;
                        }
                        var url_report = me.rootPathReport + "?id=" + strBaoCao_Id;
                        console.log(strDuongDan);
                        if (edu.util.checkValue(strDuongDan) && strDuongDan != "undefined") {
                            url_report = strDuongDan + "?id=" + strBaoCao_Id;
                            console.log(url_report);
                        }
                        if (strDuongDan && strDuongDan.indexOf("http") == -1) url_report = me.strhost + url_report;
                        console.log(url_report);
                        //window.open(url_report, '_blank').focus();
                        if (checkBaoCao && checkBaoCao.XEMFILE) {

                            console.log("Xem file");
                            getList_BaoCao(url_report);
                        } else location.href = url_report;
                    }
                }
                else {
                    me.alert("Có lỗi xảy ra vui lòng thử lại!");
                }
            },
            type: "POST",
            action: 'SYS_Report/ThemMoi',

            contentType: true,
            contentType2: "application/json",
            data: JSON.stringify(obj_save),
            fakedb: [
            ]
        }, false, false, false, null);

        function addKeyValue(strTuKhoa, strDulieu) {
            arrTuKhoa.push(strTuKhoa);
            arrDuLieu.push(strDulieu);
        }


        function getList_BaoCao(strUrl, strToken) {

            me.iSoLuong++;
            if (document.getElementById('overlay').style.display == "none") document.getElementById('overlay').style.display = "";
            //--Edit 123
            $.ajax({
                type: "GET",
                crossDomain: true,
                url: strUrl,
                success: function (d, s, x) {
                    if (d.Success) {
                        $("#modalBaoCao #modal_body").html('<iframe src="' + me.strhost + d.Data + '" width="' + (window.screen.width - 100) + 'px" height="' + (window.screen.width - 300) + 'px"></iframe>');
                        $("#modalBaoCao").modal("show");
                        $("#modalBaoCao .myModalLabel1").html('<i class="fa fa-plus"></i></span> <span class="lang" key="">Báo cáo</span>')

                    } else {
                        edu.system.alert(d.Message);
                    }

                },
                complete: function (x, t, m) {
                    me.iSoLuong--;
                    if (me.iSoLuong < 1) {
                        //document.getElementById('overlay').style.display = "none";
                        $("#overlay").hide();
                    }
                },
                error: function (x, t, m) {
                    edu.system.alert(x);
                },
                data: {
                },
                cache: false,
            });
        }
    },

    getColWidths: function (strTable_Id) {
        try {
            var tbl = document.getElementById(strTable_Id);
            if (!tbl) return "";
            var map = {};
            var rows = tbl.rows;
            for (var r = 0; r < rows.length; r++) {
                var cells = rows[r].cells;
                for (var c = 0; c < cells.length; c++) {
                    var cell = cells[c];
                    if (cell.colSpan && cell.colSpan > 1) continue;
                    if (cell.style && cell.style.display === "none") continue;
                    if ($(cell).hasClass("tdhidden")) continue;
                    var rect = cell.getBoundingClientRect();
                    var w = Math.round(rect.width);
                    if (w <= 0) continue;
                    var key = Math.round(rect.left);
                    if (!map[key] || w > map[key]) map[key] = w;
                }
            }
            var keys = Object.keys(map).map(Number).sort(function (a, b) { return a - b; });
            var arr = [];
            for (var i = 0; i < keys.length; i++) arr.push(map[keys[i]]);
            return arr.join(",");
        } catch (e) { return ""; }
    },
    reportAllTable: function (strTable_Id, strLoaiBaoCao, strDuongDan, callback) {
        var me = this;
        var uuid = edu.util.uuid();
        var arrTemp = [];
        //remove select
        var arrSelect = $("#" + strTable_Id + " select");
        for (var i = 0; i < arrSelect.length; i++) {
            var strTempValue = "";
            if ($(arrSelect[i]).val() != "") {
                strTempValue = $(arrSelect[i]).find("option:selected").text();
            }
            $(arrSelect[i]).replaceWith(strTempValue);
        }
        //remove input
        var arrInput = $("#" + strTable_Id + " input");
        for (var i = 0; i < arrInput.length; i++) {
            $(arrInput[i]).replaceWith($(arrInput[i]).val());
        }
        var i = 0;
        //var totalRow = $("#" + strTable_Id + " thead").length + $("#" + strTable_Id + " tbody").length + $("#" + strTable_Id + " tfoot").length;

        //console.log(document.getElementById("zonereportalltable"));
        //edu.system.alert('<div id="zonereportalltable"></div>');
        //if (document.getElementById("zonereportalltable") === null || document.getElementById("zonereportalltable") === undefined) {
        //    edu.system.alert('<div id="zonereportalltable"></div>');
        //}
        i += addValueV2("#" + strTable_Id + " thead", "HEAD", i, 0);
        i += addValueV2("#" + strTable_Id + " tbody", "BODY", i, 0);
        i += addValueV2("#" + strTable_Id + " tfoot", "HEAD", i, 0);
        $("#" + strTable_Id + " .tdhidden").remove();
        //edu.system.genHTML_Progress("zonereportalltable", 1);
        if (document.getElementById("zonereportalltable") === null || document.getElementById("zonereportalltable") === undefined) {
            edu.system.alert('<div id="zonereportalltable"></div>');
        }
        var iCount = 0;
        for (var i = 0; i < arrTemp.length; i += 500) {
            iCount++;
        }
        edu.system.genHTML_Progress("zonereportalltable", iCount);

        for (var i = 0; i < arrTemp.length; i += 500) {
            save(arrTemp.slice(i, i + 500));
        }

        function addValueV2(strZone, strType, iBatDauDong, iBatDauCot) {

            if ($(strZone).length === 0) return 0;
            var head = $(strZone)[0].rows;
            for (var i = 0; i < head.length; i++) {
                if ($(head[i]).html() == "") break;
            }
            var lhang = i;
            var iRowMinus = head.length - i;
            for (i = 0; i < lhang; i++) {
                var lCot = head[i].cells.length;
                for (var j = 0; j < lCot; j++) {
                    if (head[i].cells[j].rowSpan > 1) {
                        for (var k = 1; k < head[i].cells[j].rowSpan - iRowMinus; k++) {
                            if (j == 0) {
                                $(head[i + k]).prepend('<td class="tdhidden" style="display:none"></td>');

                            }
                            else {
                                if (head[i + k].cells[j - 1] == undefined) {
                                    $(head[i + k]).append('<td class="tdhidden" style="display:none"></td>');
                                } else {

                                    $(head[i + k].cells[j - 1]).after('<td class="tdhidden" style="display:none"></td>');
                                }
                            }
                        }

                        //head[i].cells[j].rowSpan = 1;
                    }
                    if (head[i].cells[j].colSpan > 1) {
                        for (var k = 1; k < head[i].cells[j].colSpan; k++) {
                            $(head[i].cells[j]).after('<td class="tdhidden" style="display:none"></td>');
                            lCot++;
                        }
                        //head[i].cells[j].colSpan = 1;
                    }
                }
            }
            for (var i = 0; i < lhang; i++) {
                for (var j = 0; j < head[i].cells.length; j++) {
                    var cell = head[i].cells[j];
                    if (cell.style.display != "none") {
                        var strValue = "";
                        var cellrowspan = cell.rowSpan;
                        if (cellrowspan > 1) cellrowspan = cellrowspan - iRowMinus;
                        var arrImg = $(cell).find(".upload-img");
                        var arrFile = $(cell).find(".upload-file");
                        for (var k = 0; k < arrImg.length; k++) {
                            strValue += ";" + $(arrImg[k]).attr("src");
                        }
                        for (var k = 0; k < arrFile.length; k++) {
                            strValue += ";" + edu.system.rootPathUpload + "/" + $(arrFile[k]).attr("name");
                        }
                        if (strValue != "") strValue = strValue.substring(1);
                        else strValue = $(cell).text();
                        arrTemp.push({
                            strTable_Id: uuid,
                            strTable: strTable_Id,
                            iRow: i + iBatDauDong,
                            iCol: j + iBatDauCot,
                            iRowSpan: cellrowspan,
                            iColSpan: cell.colSpan,
                            strData_Cell: strValue,
                            strData_Align: strType
                        });
                    }
                }
            }
            return i;
        }
        function addValue(strZone, strType, iBatDauDong, iBatDauCot) {
            if ($(strZone).length === 0) return 0;
            var head = $(strZone)[0].rows;
            var arrTangSen = [];
            for (i = 0; i < head.length; i++) {
                var iTangSen = 0;//Vị trí lệch cột, sẽ được cộng dồn 
                var iThuTuTangSen = 0;
                for (var j = 0; j < head[i].cells.length; j++) {
                    var cell = head[i].cells[j];
                    if (i == 0) {//Tạo 1 mảng tương ứng với cột của bảng trong đó phần tử tương ứng với số rowspan
                        arrTangSen.push(cell.rowSpan - 1);//Thêm 1 phần tử vào mảng check tăng xích
                        for (var k = 1; k < cell.colSpan; k++) {//Đối với col span sẽ thêm cộng dồn
                            arrTangSen.push(0);
                        }
                    } else {
                        //So sánh với mảng tăng xích, bằng vòng lặp while đến khi xích hết trùng
                        //iThuTuTangSen tăng lần lượt đến khi hết các cột và reset khi bắt đầu dòng mới
                        if (j > iThuTuTangSen) iThuTuTangSen = j;
                        while (iThuTuTangSen < arrTangSen.length && iThuTuTangSen >= 0) {
                            if (arrTangSen[iThuTuTangSen] > 0) {
                                arrTangSen[iThuTuTangSen] = arrTangSen[iThuTuTangSen] - 1;
                                iTangSen++;
                            } else {
                                if (cell.rowSpan > 1) {
                                    arrTangSen[iThuTuTangSen] = arrTangSen[iThuTuTangSen] + cell.rowSpan - 1;
                                }
                                iThuTuTangSen++;
                                break;
                            }

                            iThuTuTangSen++;
                        }
                    }
                    arrTemp.push({
                        strTable_Id: uuid,
                        strTable: strTable_Id,
                        iRow: i + iBatDauDong,
                        iCol: j + iTangSen + iBatDauCot,
                        iRowSpan: cell.rowSpan,
                        iColSpan: cell.colSpan,
                        strData_Cell: $(cell).text(),
                        strData_Align: strType
                    });
                    iTangSen += cell.colSpan - 1;

                }
            }
            return i;
        }

        function report() {
            if (edu.util.checkValue(strDuongDan)) {
                me.report(strLoaiBaoCao, strDuongDan, callback, uuid);
            } else {
                var strColWidth = edu.system.getColWidths(strTable_Id);
                var url_report = edu.system.strhost + "/reportcms/Modules/Common/BaoCao.aspx?id=" + uuid + "&table=" + strTable_Id + "&colwidth=" + encodeURIComponent(strColWidth);
                location.href = url_report;
            }
        }

        function save(obj) {
            edu.system.makeRequest({

                type: "POST",
                action: 'SYS_Report/AllTable_Element',
                dataType: "text",

                contentType2: 'application/json',
                complete: function () {
                    edu.system.start_Progress("zonereportalltable", function () {
                        report();
                    });
                },
                data: JSON.stringify(obj),
                fakedb: [
                ]
            }, false, false, false, null);
        }
    },
    reportAllTable_Input: function (strTable_Id) {
        var me = this;
        var uuid = edu.util.uuid();
        var arrTemp = [];
        //if (document.getElementById("zonereportalltable") === null || document.getElementById("zonereportalltable") === undefined) {
        //    edu.system.alert('<div id="zonereportalltable"></div>');
        //}
        var i = 0;
        i += addValueV2("#" + strTable_Id + " thead", "HEAD", i, 0);
        i += addValueV2("#" + strTable_Id + " tbody", "BODY", i, 0);
        i += addValueV2("#" + strTable_Id + " tfoot", "HEAD", i, 0);
        $("#" + strTable_Id + " .tdhidden").remove();
        //edu.system.genHTML_Progress("zonereportalltable", arrTemp.length);
        if (document.getElementById("zonereportalltable") === null || document.getElementById("zonereportalltable") === undefined) {
            edu.system.alert('<div id="zonereportalltable"></div>');
        }
        var iCount = 0;
        for (var i = 0; i < arrTemp.length; i += 500) {
            iCount++;
        }
        edu.system.genHTML_Progress("zonereportalltable", iCount);

        for (var i = 0; i < arrTemp.length; i += 500) {
            save(arrTemp.slice(i, i + 500));
        }

        function addValueV2(strZone, strType, iBatDauDong, iBatDauCot) {

            if ($(strZone).length === 0) return 0;
            var head = $(strZone)[0].rows;
            for (var i = 0; i < head.length; i++) {
                if ($(head[i]).html() == "") break;
            }
            var lhang = i;
            var iRowMinus = head.length - i;
            for (i = 0; i < lhang; i++) {
                var lCot = head[i].cells.length;
                for (var j = 0; j < lCot; j++) {
                    if (head[i].cells[j].rowSpan > 1) {
                        for (var k = 1; k < head[i].cells[j].rowSpan - iRowMinus; k++) {
                            if (j == 0) {
                                $(head[i + k]).prepend('<td class="tdhidden" style="display:none"></td>');

                            }
                            else {
                                if (head[i + k].cells[j - 1] == undefined) {
                                    $(head[i + k]).append('<td class="tdhidden" style="display:none"></td>');
                                } else {

                                    $(head[i + k].cells[j - 1]).after('<td class="tdhidden" style="display:none"></td>');
                                }
                            }
                        }

                        //head[i].cells[j].rowSpan = 1;
                    }
                    if (head[i].cells[j].colSpan > 1) {
                        for (var k = 1; k < head[i].cells[j].colSpan; k++) {
                            $(head[i].cells[j]).after('<td class="tdhidden" style="display:none"></td>');
                            lCot++;
                        }
                        //head[i].cells[j].colSpan = 1;
                    }
                }
            }
            for (var i = 0; i < lhang; i++) {
                for (var j = 0; j < head[i].cells.length; j++) {
                    var cell = head[i].cells[j];
                    if (cell.style.display != "none") {
                        var point = cell;
                        var strValue = "";
                        var strTempId = "";
                        var arrSelect = $(point).find("select");
                        var arrInput = $(point).find("input,textarea");
                        var arrImg = $(point).find(".upload-img");
                        var arrFile = $(point).find(".upload-file");
                        for (var k = 0; k < arrSelect.length; k++) {
                            var strTempValue = "";
                            if ($(arrSelect[k]).val() != "") {
                                strTempValue = $(arrSelect[k]).find("option:selected").text();
                            }
                            strValue += ";" + strTempValue;
                            strTempId += ";" + arrSelect[k].id + "#select";
                        }
                        for (var k = 0; k < arrInput.length; k++) {
                            strValue += ";" + $(arrInput[k]).val();
                            strTempId += ";" + arrInput[k].id + "#input";
                        }
                        for (var k = 0; k < arrImg.length; k++) {
                            strValue += ";" + $(arrImg[k]).attr("src");
                        }
                        for (var k = 0; k < arrFile.length; k++) {
                            strValue += ";" + edu.system.rootPathUpload + "/" + $(arrFile[k]).attr("name");
                        }
                        if (strValue != "") strValue = strValue.substring(1);
                        else strValue = $(cell).text();
                        if (strTempId != "") strTempId = strTempId.substring(1);

                        var cellrowspan = cell.rowSpan;
                        if (cellrowspan > 1) cellrowspan = cellrowspan - iRowMinus;
                        arrTemp.push({
                            strTable_Id: uuid,
                            strTable: strTable_Id,
                            iRow: i + iBatDauDong,
                            iCol: j + iBatDauCot,
                            iRowSpan: cellrowspan,
                            iColSpan: cell.colSpan,
                            strData_Cell: strValue,
                            strData_TempId: strTempId,
                            strData_Align: strType
                        });
                    }
                }
            }
            return i;
        }
        function addValue(strZone, strType, iBatDauDong, iBatDauCot) {
            if ($(strZone).length === 0) return 0;
            var head = $(strZone)[0].rows;
            var arrTangSen = [];
            for (i = 0; i < head.length; i++) {
                var iTangSen = 0;//Vị trí lệch cột, sẽ được cộng dồn 
                var iThuTuTangSen = 0;
                for (var j = 0; j < head[i].cells.length; j++) {
                    var cell = head[i].cells[j];
                    if (i == 0) {//Tạo 1 mảng tương ứng với cột của bảng trong đó phần tử tương ứng với số rowspan
                        arrTangSen.push(cell.rowSpan - 1);//Thêm 1 phần tử vào mảng check tăng xích
                        for (var k = 1; k < cell.colSpan; k++) {//Đối với col span sẽ thêm cộng dồn
                            arrTangSen.push(0);
                        }
                    } else {
                        //So sánh với mảng tăng xích, bằng vòng lặp while đến khi xích hết trùng
                        //iThuTuTangSen tăng lần lượt đến khi hết các cột và reset khi bắt đầu dòng mới
                        if (j > iThuTuTangSen) iThuTuTangSen = j;
                        while (iThuTuTangSen < arrTangSen.length && iThuTuTangSen >= 0) {
                            if (arrTangSen[iThuTuTangSen] > 0) {
                                arrTangSen[iThuTuTangSen] = arrTangSen[iThuTuTangSen] - 1;
                                iTangSen++;
                            } else {
                                if (cell.rowSpan > 1) {
                                    arrTangSen[iThuTuTangSen] = arrTangSen[iThuTuTangSen] + cell.rowSpan - 1;
                                }
                                iThuTuTangSen++;
                                break;
                            }

                            iThuTuTangSen++;
                        }
                    }
                    var point = cell;
                    var strValue = "";
                    var strTempId = "";
                    var arrSelect = $(point).find("select");
                    var arrInput = $(point).find("input,textarea");
                    for (var k = 0; k < arrSelect.length; k++) {
                        var strTempValue = "";
                        if ($(arrSelect[k]).val() != "") {
                            strTempValue = $(arrSelect[k]).find("option:selected").text();
                        }
                        strValue += ";" + strTempValue;
                        strTempId += ";" + arrSelect[k].id + "#select";
                    }
                    for (var k = 0; k < arrInput.length; k++) {
                        strValue += ";" + $(arrInput[k]).val();
                        strTempId += ";" + arrInput[k].id + "#input";
                    }
                    if (strValue != "") strValue = strValue.substring(1);
                    else strValue = $(cell).text();
                    if (strTempId != "") strTempId = strTempId.substring(1);

                    arrTemp.push({
                        strTable_Id: uuid,
                        strTable: strTable_Id,
                        iRow: i + iBatDauDong,
                        iCol: j + iTangSen + iBatDauCot,
                        iRowSpan: cell.rowSpan,
                        iColSpan: cell.colSpan,
                        strData_Cell: strValue,
                        strData_TempId: strTempId,
                        strData_Align: strType
                    });
                    iTangSen += cell.colSpan - 1;

                }
            }
            return i;
        }

        function report() {
            var colreport = "";
            if ($("#" + strTable_Id).attr("colreport")) colreport = $("#" + strTable_Id).attr("colreport");
            var strColWidth = edu.system.getColWidths(strTable_Id);
            var url_report = edu.system.strhost + "/reportcms/Modules/Common/BaoCao.aspx?id=" + uuid + "&type=input&table=" + strTable_Id + "&colreport=" + colreport + "&colwidth=" + encodeURIComponent(strColWidth);
            location.href = url_report;
        }

        function save(obj) {
            edu.system.makeRequest({

                type: "POST",
                action: 'SYS_Report/AllTable_Element',
                dataType: "text",

                contentType2: 'application/json',
                complete: function () {
                    edu.system.start_Progress("zonereportalltable", function () {
                        report();
                    });
                },
                data: JSON.stringify(obj),
                fakedb: [
                ]
            }, false, false, false, null);
        }
    },
    importAllTable_Input: function (a, strPath) {
        var me = this;
        //--Edit
        var obj_list = {
            'action': 'SYS_Import/Import_AllTable',

            'strPath': strPath,
            'strNguoiThucHien_Id': edu.system.userId
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var coltable = data.Data.coltable;
                    if (coltable != null && coltable != -1) {
                        var dtResult = data.Data.lKeyValue;
                        var strTable_Id = data.Data.strTable_Id;
                        var rows = document.getElementById(strTable_Id).getElementsByTagName("tbody")[0].rows;
                        for (var i = 0; i < rows.length; i++) {
                            var strCheck = rows[i].cells[coltable].innerText;
                            var dtTemp = dtResult.filter(e => e.strTemp === strCheck);
                            Xeload(dtTemp, rows[i].id);
                        }
                    } else {
                        Xeload(data.Data.lKeyValue)
                    }

                }
                else {
                    edu.system.alert(data.Message);
                }

            },
            error: function (er) {

                edu.system.alert("CMS_SVQT/LayDanhSach (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_list.action,

            contentType2: 'application/json',
            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);

        function Xeload(arrData, strRow_Id) {
            for (var i = 0; i < arrData.length; i++) {
                var aData = arrData[i];
                var strKeyId = aData.strKey;
                var arrTemp = strKeyId.split('#');
                var strPoint_Id = arrTemp[0];
                if (strRow_Id) {
                    var pointNode = $("#" + strPoint_Id)[0];
                    while (pointNode != null && pointNode.nodeName != "TR") {
                        pointNode = pointNode.parentNode;
                    }
                    console.log("strRow_Id:" + strRow_Id);
                    console.log("strPoint_Id:" + pointNode.id);
                    strPoint_Id = strPoint_Id.replace(pointNode.id, strRow_Id);
                }
                if (arrTemp[1] == "input") {
                    $("#" + strPoint_Id).val(aData.strValue);
                } else {
                    var x = $("#" + strPoint_Id);
                    x.find("option").each(function () {
                        if ($(this).text() == aData.strValue) {
                            x.val(this.value).trigger("change");
                        }
                    });
                }
            }
        }
    },
    reportAllTable_User: function (strTable_Id) {
        var me = this;
        var uuid = edu.util.uuid();
        var type = "";
        var arrTemp = [];

        var i = 0;
        i += addValueV2("#" + strTable_Id + " thead", "HEAD", i, 0);
        i += addValueV2("#" + strTable_Id + " tbody", "BODY", i, 0);
        i += addValueV2("#" + strTable_Id + " tfoot", "HEAD", i, 0);
        $("#" + strTable_Id + " .tdhidden").remove();

        if (document.getElementById("zonereportalltable") === null || document.getElementById("zonereportalltable") === undefined) {
            edu.system.alert('<div id="zonereportalltable"></div>');
        }
        var iCount = 0;
        for (var i = 0; i < arrTemp.length; i += 500) {
            iCount++;
        }
        edu.system.genHTML_Progress("zonereportalltable", iCount);

        for (var i = 0; i < arrTemp.length; i += 500) {
            save(arrTemp.slice(i, i + 500));
        }

        function addValueV2(strZone, strType, iBatDauDong, iBatDauCot) {
            console.log(iBatDauDong);
            if ($(strZone).length === 0) return 0;
            var head = $(strZone)[0].rows;
            for (var i = 0; i < head.length; i++) {
                if ($(head[i]).html() == "") break;
            }
            var lhang = i;
            var iRowMinus = head.length - i;
            for (i = 0; i < lhang; i++) {
                var lCot = head[i].cells.length;
                for (var j = 0; j < lCot; j++) {
                    if (head[i].cells[j].rowSpan > 1) {
                        for (var k = 1; k < head[i].cells[j].rowSpan - iRowMinus; k++) {
                            if (j == 0) {
                                $(head[i + k]).prepend('<td class="tdhidden" style="display:none"></td>');

                            }
                            else {
                                if (head[i + k].cells[j - 1] == undefined) {
                                    $(head[i + k]).append('<td class="tdhidden" style="display:none"></td>');
                                } else {

                                    $(head[i + k].cells[j - 1]).after('<td class="tdhidden" style="display:none"></td>');
                                }
                            }
                        }

                        //head[i].cells[j].rowSpan = 1;
                    }
                    if (head[i].cells[j].colSpan > 1) {
                        for (var k = 1; k < head[i].cells[j].colSpan; k++) {
                            $(head[i].cells[j]).after('<td class="tdhidden" style="display:none"></td>');
                            lCot++;
                        }
                        //head[i].cells[j].colSpan = 1;
                    }
                }
            }
            for (var i = 0; i < lhang; i++) {
                for (var j = 0; j < head[i].cells.length; j++) {
                    var cell = head[i].cells[j];
                    if (cell.style.display != "none") {
                        var point = cell;
                        var strValue = "";
                        var strTempId = "";
                        var arrSelect = $(point).find("select");
                        var arrInput = $(point).find("input,textarea");
                        var arrImg = $(point).find(".upload-img");
                        var arrFile = $(point).find(".upload-file");


                        for (var k = 0; k < arrSelect.length; k++) {
                            var strTempValue = "";
                            if ($(arrSelect[k]).val() != "") {
                                strTempValue = $(arrSelect[k]).find("option:selected").text();
                            }
                            strValue += ";" + strTempValue;
                            strTempId += ";" + arrSelect[k].id + "#select";
                        }
                        for (var k = 0; k < arrInput.length; k++) {
                            if ($(arrInput[k]).attr("type") == "checkbox") continue;
                            strValue += ";" + $(arrInput[k]).val();
                            strTempId += ";" + arrInput[k].id + "#input";
                        }
                        for (var k = 0; k < arrImg.length; k++) {
                            strValue += "\n" + $(arrImg[k]).attr("src");
                        }
                        for (var k = 0; k < arrFile.length; k++) {
                            strValue += "\n" + edu.system.rootPathUpload + "/" + $(arrFile[k]).attr("name");
                        }
                        if (strValue != "") strValue = strValue.substring(1);
                        else strValue = $(cell).text();
                        if (strTempId != "") {
                            strTempId = strTempId.substring(1);
                            type = "input";
                        }
                        var cellrowspan = cell.rowSpan;
                        if (cellrowspan > 1) cellrowspan = cellrowspan - iRowMinus;
                        arrTemp.push({
                            strTable_Id: uuid,
                            iRow: i + iBatDauDong,
                            iCol: j + iBatDauCot,
                            iRowSpan: cellrowspan,
                            iColSpan: cell.colSpan,
                            strData_Cell: strValue,
                            strData_TempId: strTempId,
                            strData_Align: strType
                        });
                    }
                }
            }
            return i;
        }

        function report() {
            var colreport = "";
            if ($("#" + strTable_Id).attr("colreport")) colreport = $("#" + strTable_Id).attr("colreport");
            var strColWidth = edu.system.getColWidths(strTable_Id);
            var url_report = edu.system.strhost + "/reportcms/Modules/Common/BaoCao.aspx?id=" + uuid + "&type=" + type + "&table=" + strTable_Id + "&colreport=" + colreport + "&colwidth=" + encodeURIComponent(strColWidth);
            location.href = url_report;
        }

        function save(obj) {
            edu.system.makeRequest({

                type: "POST",
                action: 'SYS_Report/AllTable_Element',
                dataType: "text",

                contentType2: 'application/json',
                complete: function () {
                    edu.system.start_Progress("zonereportalltable", function () {
                        report();
                    });
                },
                data: JSON.stringify(obj),
                fakedb: [
                ]
            }, false, false, false, null);
        }
    },
    showReportAndImportTable: function () {
        var me = this;
        var option = "";
        $("#main-content-wrapper table:visible").each(function () {
            if (this.id != "") {
                option += '<option value="' + this.id + '" name="view">' + this.id + ' - View</option>';
                option += '<option value="' + this.id + '" name="input">' + this.id + ' - Input</option>';
            }
        });
        if (option == "") {
            edu.system.alert("Bạn cần hiện thị dữ liệu trước khi thao tác!");
            return;
        }
        var row = '';
        row += '<div class="col-sm-12">';
        row += '<div class="col-sm-4">- Download: </div><div class="col-sm-8"><select class="select-opt" id="downloadAllTable"><option value=""> Select table </option>' + option + '</select></div>';
        row += '<div class="col-sm-4">- Upload: </div><div class="col-sm-8"><div id="importAllTable"></div></div>';
        row += '<div class="col-sm-12"><i>Chú ý: Cần hiển thị bảng trước khi xuất và import</i></div>';
        row += '</div><div class="clear"></div>';
        edu.system.alert(row, 'w');
        $("#downloadAllTable").select2();
        $("#downloadAllTable").on("select2:select", function () {
            if ($("#downloadAllTable option:selected").attr("name") == "input") {
                me.reportAllTable_Input($("#downloadAllTable").val());
            } else {
                me.reportAllTable($("#downloadAllTable").val());
            }
        });
        edu.system.uploadImport(["importAllTable"], me.importAllTable_Input);
    },
    showReportAndImportTable_User: function (bUpload) {
        var me = this;
        var option = "";
        var strTable_Id = "";
        var iSoLuong = 0;
        $("#main-content-wrapper table:visible").each(function () {
            if (this.id != "") {
                iSoLuong++;
                strTable_Id = this.id;
                option += '<option value="' + this.id + '">' + this.id + '</option>';
            }
        });
        if (iSoLuong == 0) {
            edu.system.alert("Bạn cần hiện thị dữ liệu trước khi thao tác!");
            return;
        }
        var row = '';
        row += '<div class="col-sm-12">';
        if (bUpload === undefined) {
            row += '<div class="col-sm-4">- Xuất kết quả: </div><div class="col-sm-8">';
            if (iSoLuong > 1) {
                row += '<select class="select-opt" id="downloadAllTable_User"><option value=""> Select table </option>' + option + '</select>';
            } else {
                row += '<a class="btn btn-primary" id="btnDownloadAllTable" title="' + strTable_Id + '" href="#"><i class="fa fa-cloud-download"></i> Tải file</a>';
            }
            row += '</div>';
        }
        row += '<div id="zoneImportAllInput"><div class="col-sm-4" >- Thực hiện import: </div><div class="col-sm-8"><div id="importAllTable"></div></div></div>';
        row += '</div><div class="clear"></div>';
        //row += '<a><span class="poiter" title="Kéo xuống"><i class="fa fa-angle-double-down"></i> Tùy chỉnh</span></a>';
        //row += '<div><div class="clear"></div>';
        edu.system.alert(row);
        $("#downloadAllTable_User").select2();
        $("#downloadAllTable_User").on("select2:select", function () {
            me.reportAllTable_User($("#downloadAllTable_User").val());
        });
        $("#btnDownloadAllTable").click(function () {
            me.reportAllTable_User(this.title);
        });
        edu.system.uploadImport(["importAllTable"], me.importAllTable_Input);
    },
    showImportChung: function (strTenHienThi, strMaDanhMuc) {
        var me = this;
        if (strTenHienThi === undefined) strTenHienThi = "";
        var row = "";
        var sCallback = $("a[name='" + strMaDanhMuc + "']").attr("callback");
        row += '<div class="col-sm-12">';
        row += '<div class="col-sm-4" style="overflow: hidden; height: 30px">- Upload ' + strTenHienThi + ': </div><div class="col-sm-8"><div id="zoneImportChung"></div></div>';
        if (strMaDanhMuc != undefined && strMaDanhMuc != "") {
            var url_report = edu.system.strhost + "/reportcms/Modules/Common/MauImport.aspx?Ma=" + strMaDanhMuc;
            row += '<div class="col-sm-4" style="overflow: hidden; height: 30px">- Mẫu ' + strTenHienThi + ': </div><div class="col-sm-8"><a id="btnHSLL_Import" href="' + url_report + '"><i class="fa-solid fa-file-import"></i></a></div>';
        }
        row += '</div><div class="clear"></div>';
        // Panel tiến trình import (2026-09-17). Id có hậu tố 1 để không đụng bản V2 bên dưới.
        // Bản này import tự chạy ngay sau khi upload xong, trước đó không có phản hồi nào.
        row += '<div id="zoneImportProgress1" style="display:none;margin:12px 0;padding:14px 16px;border:1px solid #dbe4f3;border-radius:8px;background:#f8fbff">';
        row += '<div style="display:flex;align-items:center;margin-bottom:10px">';
        row += '<i class="fa fa-spinner fa-spin" style="color:#2563eb;font-size:16px;margin-right:10px"></i>';
        row += '<b id="lblImportProgress1" style="color:#1e40af">Đang import...</b>';
        row += '</div>';
        row += '<div class="progress" style="height:18px;margin:0;background:#e8eefb;border-radius:9px;overflow:hidden">';
        row += '<div class="progress-bar progress-bar-striped active" role="progressbar" style="width:100%;background-color:#2563eb"></div>';
        row += '</div>';
        row += '<div style="margin-top:8px;font-size:12.5px;color:#64748b">Máy chủ đang xử lý toàn bộ file. Vui lòng không đóng cửa sổ này.</div>';
        row += '<div id="lblImportNote1" style="margin-top:6px;font-size:12.5px;color:#b45309"></div>';
        row += '</div>';
        row += '<div id="zoneImportMsg1" style="display:none;margin:10px 0;padding:11px 14px;border-radius:6px;font-size:13.5px"></div>';
        edu.system.alert(row);
        edu.system.uploadImport(["zoneImportChung"], GetDuLieuDanhMuc);

        // Biến điều khiển tiến trình + giới hạn retry (2026-09-17)
        var _iImportRetry = 0;
        var _timerImport = null;
        var _bImportRunning = false;

        function _showImportMsg(strNoiDung, bLoi) {
            var strMau = bLoi === false
                ? "background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46"
                : "background:#fef2f2;border:1px solid #fecaca;color:#991b1b";
            var strIcon = bLoi === false ? "fa-circle-check" : "fa-triangle-exclamation";
            $("#zoneImportMsg1")
                .attr("style", "display:block;margin:10px 0;padding:11px 14px;border-radius:6px;font-size:13.5px;" + strMau)
                .html('<i class="fa-solid ' + strIcon + '" style="margin-right:8px"></i>' + strNoiDung);
        }

        function _startImportProgress() {
            var dStart = new Date().getTime();
            _bImportRunning = true;
            $("#lblImportNote1").html("");
            $("#zoneImportMsg1").hide().html("");
            $("#zoneImportProgress1").show();
            var fnTick = function () {
                var iGiay = Math.floor((new Date().getTime() - dStart) / 1000);
                var strPhut = ("0" + Math.floor(iGiay / 60)).slice(-2);
                var strGiay = ("0" + (iGiay % 60)).slice(-2);
                $("#lblImportProgress1").html("Đang import — đã chạy " + strPhut + ":" + strGiay);
            };
            fnTick();
            if (_timerImport) clearInterval(_timerImport);
            _timerImport = setInterval(fnTick, 1000);
        }

        function _stopImportProgress() {
            _bImportRunning = false;
            if (_timerImport) { clearInterval(_timerImport); _timerImport = null; }
            $("#lblImportNote1").html("");
            $("#zoneImportProgress1").hide();
        }

        function GetDuLieuDanhMuc(a, strPath) {
            if (_bImportRunning) return;
            // Callback của uploadImport chạy cả khi người dùng GỠ file (strPath rỗng) — 2026-09-17
            if (strPath === undefined || strPath === null || strPath === "") {
                $("#zoneImportMsg1").hide().html("");
                return;
            }
            _iImportRetry = 0;
            _startImportProgress();
            var obj_list = {
                'action': 'SYS_Import/SImport',
                'strPath': strPath,
                'strApp_Id': edu.system.appId,
                'strMaDanhMuc': strMaDanhMuc,
                'strChucNang_Id': edu.system.strChucNang_Id,
                'strNguoiThucHien_Id': edu.system.userId,
                'lKeyVal': []
            };
            if (strMaDanhMuc === undefined || strMaDanhMuc === "") {
                // Thiếu return ở đây khiến import bị gọi 2 lần — 2026-09-17
                ImportData(obj_list);
                return;
            }
            me.makeRequest({
                success: function (data) {
                    // lKeyVal khai báo ngoài if: Success=false thì trước đây obj_list.lKeyVal = undefined
                    var lKeyVal = [];
                    if (data.Success) {
                        for (var i = 0; i < data.Data.length; i++) {
                            if (edu.util.checkValue(data.Data[i].THONGTIN5)) {
                                //obj_list[data.Data[i].MA] = eval(data.Data[i].THONGTIN5);
                                lKeyVal.push({ strKey: data.Data[i].MA, strVal: eval(data.Data[i].THONGTIN5) });
                            }
                        }
                    }
                    obj_list.lKeyVal = lKeyVal;
                    ImportData(obj_list);

                },
                error: function (er) {
                    _stopImportProgress();
                    _showImportMsg("Không lấy được cấu hình danh mục import. Vui lòng thử lại.");
                },
                type: 'GET',
                action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',
                contentType: true,
                data: {
                    'strMaBangDanhMuc': strMaDanhMuc,
                    'strTieuChiSapXep': "",
                    'dTrangThai': 995
                },
                fakedb: [

                ]
            }, false, false, false, null);
        }

        function ImportData(obj_list) {

            //

            edu.system.makeRequest({
                success: function (data) {
                    _stopImportProgress();
                    if (data.Success) {
                        data = data.Data || [];
                        $(".tableError").remove();
                        if (data.length > 0) {
                            var iThanhCong = 0;
                            var iThatBai = 0;
                            var row = '';
                            row += '<table class="table table-hover table-bordered tableError">';
                            row += '<tbody>';
                            row += '<tr>';
                            row += '<td>Dữ liệu</td>';
                            row += '<td>Lỗi</td>';
                            row += '</tr>';
                            for (var i = 0; i < data.length; i++) {
                                row += '<tr>';
                                if (edu.util.checkValue(data[i].VALUE)) {
                                    iThatBai++;
                                    row += '<td>' + edu.util.returnEmpty(data[i].KEY) + '</td>';
                                    row += '<td>' + edu.util.returnEmpty(data[i].VALUE) + '</td>';
                                } else {
                                    iThanhCong++;
                                }
                                row += '</tr>';
                            }
                            row += '</tbody>';
                            row += '<thead><tr><td colspan="2">Thành công <span class="italic color-active">' + iThanhCong + '</span>; Thất bại: <span class="italic color-warning">' + iThatBai + '</span></td></tr></thead>';
                            row += '</table>';
                            if (iThatBai === 0) {
                                _showImportMsg("Import thành công " + iThanhCong + " dòng dữ liệu.", false);
                            } else {
                                edu.system.alert(row);
                            }
                        } else {
                            _showImportMsg("Import dữ liệu thành công!", false);
                        }
                        if (sCallback != undefined && sCallback != "undefined" && sCallback != "") {
                            eval(sCallback);
                        }
                    }
                    else {
                        _showImportMsg("Import không thực hiện được: " + edu.util.returnEmpty(data.Message));
                    }
                },
                error: function (er) {
                    // Trước đây đổ thẳng JSON.stringify(er) ra alert — 2026-09-17
                    _iImportRetry++;
                    if (_iImportRetry <= 2) {
                        $("#lblImportNote1").html('<i class="fa-solid fa-rotate-right" style="margin-right:6px"></i>Kết nối lỗi, đang thử lại lần ' + _iImportRetry + "/2...");
                        setTimeout(function () {
                            ImportData(obj_list);
                        }, 1000);
                        return;
                    }
                    _stopImportProgress();
                    _showImportMsg("Import thất bại: không gọi được máy chủ sau 3 lần thử. Vui lòng kiểm tra lại file rồi thực hiện lại.");
                },
                type: 'POST',
                action: obj_list.action,

                contentType: true,

                data: obj_list,
                fakedb: [

                ]
            }, false, false, false, null);
        }

    },
    showImportChungV2: function (strTenHienThi, strMaDanhMuc) {
        var me = this;
        if (strTenHienThi === undefined) strTenHienThi = "";
        var row = "";
        var sCallback = $("a[name='" + strMaDanhMuc + "']").attr("callback");
        //row += '<div class="col-sm-12">';
        //row += '<div class="col-sm-4" style="overflow: hidden; height: 30px">- Upload ' + strTenHienThi + ': </div><div class="col-sm-8"><div id="zoneImportChung"></div></div>';
        //row += '<div class="col-sm-4" style="overflow: hidden; height: 30px">- Sheet : </div><div class="col-sm-8"><select id="dropSearch_BangA" class="select-opt"></select></div>';
        //row += '<div class="col-sm-4" style="overflow: hidden; height: 30px"></div><div class="col-sm-8"><div class="pull-right"><a class="btn btn-primary" id="btnThucHienImport" href="#"><i class="fa fa-plus"></i> Thực hiện import</a></div></div>';
        //if (strMaDanhMuc != undefined && strMaDanhMuc != "") {
        //    var url_report = edu.system.strhost + "/reportcms/Modules/Common/MauImport.aspx?Ma=" + strMaDanhMuc;
        //    row += '<div class="col-sm-4" style="overflow: hidden; height: 30px">- Mẫu ' + strTenHienThi + ': </div><div class="col-sm-8"><a id="btnHSLL_Import" href="' + url_report + '"><i class="fa fa-cloud-download"></i></a></div>';
        //}
        //row += '</div><div class="clear"></div>';
        ///
        if (strMaDanhMuc != undefined && strMaDanhMuc != "") {
            var url_report = edu.system.strhost + "/reportcms/Modules/Common/MauImport.aspx?Ma=" + strMaDanhMuc;
        }
        var row = '';
        row += '<div class="box-upload-file col-sm-6">';
        row += '<div class="row"><div class="col-sm-4" ><i class="fa-solid fa-circle-check bold mr-5 color-blue"></i> Upload ' + strTenHienThi + ' </div><div class="col-sm-2"><div id="importToCheck"></div></div></div>';
        row += '<div class="row"><div class="col-sm-4" ><i class="fa-solid fa-circle-check bold mr-5 color-blue"></i> Mẫu ' + strTenHienThi + ' </div><div class="col-sm-2"><a id="btnHSLL_Import" href="' + url_report + '"><i class="fa-solid fa-file-import"></i></a></div></div>';
        row += '</div>';
        row += '<div class="box-import-sheet col-sm-6">';
        row += '<div class="clear"><i class="fa-light fa-file-spreadsheet"></i> Sheet import</div>';
        row += '<div>';
        row += '<div style="width: 400px;margin-top:5px" class="form-select-2"><select id="dropSearch_BangA" class="select-opt select2"></select></div>';
        row += '</div>';
        row += '</div>';
        row += '<div class="clear"></div>';
        // Panel tiến trình import (2026-09-17): trước đây bấm "Thực hiện import" không có phản hồi nào
        // ngoài overlay spinner toàn cục, người dùng tưởng máy treo rồi một lúc mới thấy bảng lỗi.
        // Panel đặt ngay trong modal nên không phụ thuộc z-index của #overlay.
        row += '<div id="zoneImportPanel" style="display:none"></div>';
        row += '<div id="zoneImportProgress" style="display:none;margin:10px 0;padding:14px 16px;border:1px solid #dbe4f3;border-radius:8px;background:#f8fbff">';
        row += '<div style="display:flex;align-items:center;margin-bottom:10px">';
        row += '<i class="fa fa-spinner fa-spin" style="color:#2563eb;font-size:16px;margin-right:10px"></i>';
        row += '<b id="lblImportProgress" style="color:#1e40af">Đang import...</b>';
        row += '</div>';
        row += '<div class="progress" style="height:18px;margin:0;background:#e8eefb;border-radius:9px;overflow:hidden">';
        row += '<div class="progress-bar progress-bar-striped active" id="barImportProgress" role="progressbar" style="width:100%;background-color:#2563eb"></div>';
        row += '</div>';
        row += '<div style="margin-top:8px;font-size:12.5px;color:#64748b">Máy chủ đang xử lý toàn bộ file. Vui lòng không đóng cửa sổ này.</div>';
        // Dòng riêng cho thông báo retry — nếu ghi chung vào #lblImportProgress sẽ bị đồng hồ đè mỗi giây
        row += '<div id="lblImportNote" style="margin-top:6px;font-size:12.5px;color:#b45309"></div>';
        row += '</div>';
        // Banner thông báo inline. KHÔNG dùng edu.system.alert ở đây: alert của BS3 chồng lên
        // #modalBaoCao đang mở, khi tắt alert nó gỡ body.modal-open làm modal import tự đóng theo.
        row += '<div id="zoneImportMsg" style="display:none;margin:10px 0;padding:11px 14px;border-radius:6px;font-size:13.5px"></div>';
        row += '<div class="zone-content" id="tblChuaImport">';
        row += '<div class="box-header with-border">';
        row += '<h3 class="box-title"><i class="fa fa-list-alt"></i> Danh sách</h3>';
        row += '<div class="pull-right"><a class="btn btn-soft-primary" id="btnThucHienImport" href="#"><i class="fa-duotone fa-solid fa-file-import"></i> Thực hiện import</a></div>';
        row += '</div>';
        row += '<div class="clear"></div>';
        row += '<div class="row row-align">';
        row += '<table id="tblBangA" class="table table-hover table-bordered">';
        row += '<tbody></tbody>';
        row += '</table>';
        row += '</div>';
        row += '</div>';

        row += '<div class="clear"></div>';
        row += '<div class="zone-content" id="tblImportLoi" style="display:none">';
        row += '<div class="box-header with-border">';
        row += '<h3 class="box-title"><i class="fa-duotone fa-regular fa-triangle-exclamation"></i>Danh sách Lỗi</h3>';
        row += '<div class="pull-right"><a class="btn btn-primary" id="btnDownloadAllTableLoi" title="tblBangB" href="#" ><i class="fa-duotone fa-solid fa-download"></i> Tải file</a></div>';
        row += '</div>';
        row += '<div class="clear"></div>';
        row += '<div class="row row-align">';
        row += '<table id="tblBangB" class="table table-hover table-bordered">';
        row += '<tbody></tbody>';
        row += '</table>';
        row += '</div>';
        row += '</div>';
        
        $("#modalBaoCao #modal_body").html(row);
        $("#modalBaoCao").modal("show");
        edu.system.uploadImport(["importToCheck"], me.getList_DataImport);
        // Panel tiến trình + kết quả import dùng chung (Corei/processrun.js, edu.process.importPanel): đồng hồ, tổng hợp thành công/lỗi,
        // bảng từng dòng, xuất Excel dòng lỗi. Chưa có file mới trên máy khách thì dùng lại cách hiển thị cũ bên dưới.
        var ip = null;
        if (window.edu && edu.process && typeof edu.process.importPanel === "function") {
            ip = edu.process.importPanel({
                container: "#zoneImportPanel",
                title: strTenHienThi ? "Import " + strTenHienThi : "Kết quả import",
                fileName: "KetQuaImport",
                source: function () { return me.dtImport ? me.dtImport[$("#dropSearch_BangA").val()] : null; },
                onBack: function () { ip.reset(); $("#tblChuaImport").show(); $("#tblImportLoi").hide(); }
            });
            $("#modalBaoCao").off("hidden.bs.modal.eduip").on("hidden.bs.modal.eduip", function () { ip.reset(); });
        }
        $('#dropSearch_BangA').on('change', function () {
            if (ip) ip.reset();
            $("#tblChuaImport").show();
            $("#tblImportLoi").hide();
            me.genTable_Import_View(me.dtImport[$("#dropSearch_BangA").val()], "tblBangA")
        });
        // Biến điều khiển tiến trình + giới hạn retry (2026-09-17)
        var _iImportRetry = 0;
        var _timerImport = null;

        function _showImportMsg(strNoiDung, bLoi) {
            var strMau = bLoi === false
                ? 'background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46'
                : 'background:#fef2f2;border:1px solid #fecaca;color:#991b1b';
            var strIcon = bLoi === false ? 'fa-circle-check' : 'fa-triangle-exclamation';
            $("#zoneImportMsg").attr("style", "display:block;margin:10px 0;padding:11px 14px;border-radius:6px;font-size:13.5px;" + strMau)
                .html('<i class="fa-solid ' + strIcon + '" style="margin-right:8px"></i>' + strNoiDung);
        }

        function _hideImportMsg() {
            $("#zoneImportMsg").hide().html("");
        }

        function _startImportProgress() {
            var iTong = 0;
            try {
                var dtSheet = me.dtImport[$("#dropSearch_BangA").val()];
                if (dtSheet && dtSheet.length) iTong = dtSheet.length;
            } catch (ex) { }
            var dStart = new Date().getTime();
            var btn = $("#btnThucHienImport");
            if (!btn.attr("data-html-goc")) btn.attr("data-html-goc", btn.html());
            btn.addClass("disabled").css("pointer-events", "none")
                .html('<i class="fa fa-spinner fa-spin"></i> Đang import...');
            if (ip) {
                $("#zoneImportMsg").hide().html("");
                ip.start(iTong);
                $("#overlay").hide();
                return;
            }
            $("#lblImportNote").html("");
            $("#zoneImportProgress").show();
            var fnTick = function () {
                var iGiay = Math.floor((new Date().getTime() - dStart) / 1000);
                var strPhut = ("0" + Math.floor(iGiay / 60)).slice(-2);
                var strGiay = ("0" + (iGiay % 60)).slice(-2);
                $("#lblImportProgress").html("Đang import" + (iTong > 0 ? " " + iTong + " dòng" : "") + " — đã chạy " + strPhut + ":" + strGiay);
            };
            fnTick();
            if (_timerImport) clearInterval(_timerImport);
            _timerImport = setInterval(fnTick, 1000);
        }

        function _stopImportProgress() {
            if (_timerImport) { clearInterval(_timerImport); _timerImport = null; }
            $("#lblImportNote").html("");
            $("#zoneImportProgress").hide();
            var btn = $("#btnThucHienImport");
            btn.removeClass("disabled").css("pointer-events", "");
            var strHtmlGoc = btn.attr("data-html-goc");
            if (strHtmlGoc) btn.html(strHtmlGoc);
        }

        $("#btnThucHienImport").click(function (e) {
            if (e && e.preventDefault) e.preventDefault();
            if ($(this).hasClass("disabled")) return;
            // Chặn gọi API khi chưa có file / chưa chọn sheet — trước đây vẫn bắn request rồi mới lỗi
            var strPathFile = edu.util.getValById("importToCheck");
            if (strPathFile === undefined || strPathFile === null || strPathFile === "") {
                _showImportMsg("Vui lòng chọn file import trước khi thực hiện.");
                return;
            }
            var strSheetVal = $("#dropSearch_BangA").val();
            if (strSheetVal === undefined || strSheetVal === null || strSheetVal === "") {
                _showImportMsg("Vui lòng chọn sheet import.");
                return;
            }
            _hideImportMsg();
            _iImportRetry = 0;
            _startImportProgress();
            GetDuLieuDanhMuc();
        });
        $("#btnDownloadAllTableLoi").click(function () {
            me.reportAllTable_User(this.title);
        });

        //edu.system.alert(row);
        //edu.system.uploadImport(["zoneImportChung"], me.getList_DataImport);

        function GetDuLieuDanhMuc(a, strPath) {
            var obj_list = {
                'action': 'SYS_Import/SImport',
                'strPath': edu.util.getValById("importToCheck"),
                'strApp_Id': edu.system.appId,
                'strMaDanhMuc': strMaDanhMuc,
                'strChucNang_Id': edu.system.strChucNang_Id,
                'strNguoiThucHien_Id': edu.system.userId,
                'strSheet': $("#dropSearch_BangA option:selected").text(),
                'lKeyVal': []
            };
            if (strMaDanhMuc === undefined || strMaDanhMuc === "") {
                // Thiếu return ở đây khiến import bị gọi 2 lần (một lần tại đây, một lần trong
                // success của request lấy danh mục bên dưới) — 2026-09-17
                ImportData(obj_list);
                return;
            }
            me.makeRequest({
                success: function (data) {
                    // lKeyVal khai báo ngoài if: nếu request danh mục trả Success=false thì trước đây
                    // obj_list.lKeyVal = undefined — 2026-09-17
                    var lKeyVal = [];
                    if (data.Success) {
                        for (var i = 0; i < data.Data.length; i++) {
                            if (edu.util.checkValue(data.Data[i].THONGTIN5)) {
                                //obj_list[data.Data[i].MA] = eval(data.Data[i].THONGTIN5);
                                lKeyVal.push({ strKey: data.Data[i].MA, strVal: eval(data.Data[i].THONGTIN5) });
                            }
                            if (data.Data[i].THONGTIN4 == "1") {
                                me["strMaCotImport"] = data.Data[i].THONGTIN1
                            }
                        }
                    }
                    obj_list.lKeyVal = lKeyVal;
                    ImportData(obj_list);

                },
                error: function (er) {
                    // Không tắt tiến trình ở đây thì thanh quay mãi khi bước lấy danh mục lỗi — 2026-09-17
                    _stopImportProgress();
                    if (ip) ip.fail("Không lấy được cấu hình danh mục import. Vui lòng thử lại.");
                    else _showImportMsg("Không lấy được cấu hình danh mục import. Vui lòng thử lại.");
                },
                type: 'GET',
                action: 'CMS_DanhMucThuocTinh/LayDanhSachDuLieuTheoBangDM',
                contentType: true,
                data: {
                    'strMaBangDanhMuc': strMaDanhMuc,
                    'strTieuChiSapXep': "",
                    'dTrangThai': 995
                },
                fakedb: [

                ]
            }, false, false, false, null);
        }

        function ImportData(obj_list) {

            //

            edu.system.makeRequest({
                success: function (data) {
                    // Tắt thanh tiến trình trước khi dựng bảng lỗi, vì edu.system.alert bên dưới
                    // mở modal khác đè lên — 2026-09-17
                    _stopImportProgress();
                    if (ip && data.Success) {
                        // Kết quả hiển thị ngay trong modal import (không mở thêm hộp thoại chồng lên)
                        ip.finish(data.Data);
                        $("#tblChuaImport").hide();
                        $("#tblImportLoi").hide();
                        if (sCallback != undefined && sCallback != "undefined" && sCallback != "") {
                            eval(sCallback);
                        }
                        return;
                    }
                    if (data.Success) {
                        data = data.Data;
                        var arrDataLoi = [];
                        $(".tableError").remove();
                        if (data.length > 0) {
                            var iThanhCong = 0;
                            var iThatBai = 0;
                            var row = '';
                            row += '<table class="table table-hover table-bordered tableError">';
                            row += '<tbody>';
                            row += '<tr>';
                            row += '<td>Dữ liệu</td>';
                            row += '<td>Lỗi</td>';
                            row += '</tr>';
                            for (var i = 0; i < data.length; i++) {
                                row += '<tr>';
                                if (edu.util.checkValue(data[i].VALUE)) {
                                    iThatBai++;
                                    row += '<td>' + edu.util.returnEmpty(data[i].KEY) + '</td>';
                                    row += '<td>' + edu.util.returnEmpty(data[i].VALUE) + '</td>';
                                    try {
                                        let iErr = -1;
                                        if (data[i].KEY.indexOf(":") != -1) {
                                            iErr = data[i].KEY.split(':')[0];
                                            iErr = parseInt(iErr)
                                        }
                                        if (iErr > 0) {
                                            var tempIP = me.dtImport[$("#dropSearch_BangA").val()][iErr - 1];
                                            tempIP["Lỗi"] = data[i].VALUE;
                                            arrDataLoi.push(tempIP);
                                        }
                                    } catch {

                                    }
                                } else {
                                    iThanhCong++;
                                }
                                row += '</tr>';
                            }
                            row += '</tbody>';
                            row += '<thead><tr><td colspan="2">Thành công <span class="italic color-active">' + iThanhCong + '</span>; Thất bại: <span class="italic color-warning">' + iThatBai + '</span></td></tr></thead>';
                            row += '</table>';
                            edu.system.alert(row);
                        }
                        $("#tblChuaImport").hide();
                        $("#tblImportLoi").show();
                        me.genTable_Import_View(arrDataLoi, "tblBangB")
                        if (sCallback != undefined && sCallback != "undefined" && sCallback != "") {
                            eval(sCallback);
                        }
                    }
                    else {
                        // Trước đây Success=false là im lặng hoàn toàn — 2026-09-17
                        if (ip) ip.fail("Import không thực hiện được: " + edu.util.returnEmpty(data.Message));
                        else _showImportMsg("Import không thực hiện được: " + edu.util.returnEmpty(data.Message));
                    }
                },
                error: function (er) {
                    // Trước đây retry vô hạn mỗi 1 giây, không đếm lần và không báo gì:
                    // người dùng chỉ thấy màn hình đứng im rồi bất chợt hiện lỗi — 2026-09-17
                    _iImportRetry++;
                    if (_iImportRetry <= 2) {
                        if (ip) ip.note("Kết nối lỗi, đang thử lại lần " + _iImportRetry + "/2...");
                        else $("#lblImportNote").html('<i class="fa-solid fa-rotate-right" style="margin-right:6px"></i>Kết nối lỗi, đang thử lại lần ' + _iImportRetry + "/2...");
                        setTimeout(function () {
                            ImportData(obj_list);
                        }, 1000);
                        return;
                    }
                    _stopImportProgress();
                    if (ip) ip.fail("Import thất bại: không gọi được máy chủ sau 3 lần thử. Vui lòng kiểm tra lại file rồi thực hiện lại.");
                    else _showImportMsg("Import thất bại: không gọi được máy chủ sau 3 lần thử. Vui lòng kiểm tra lại file rồi thực hiện lại.");
                },
                type: 'POST',
                action: obj_list.action,

                contentType: true,

                data: obj_list,
                fakedb: [

                ]
            }, false, false, false, null);
        }

    },

    change_alias: function (alias) {
        var str = alias;
        str = str.toLowerCase();
        str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
        str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
        str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
        str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
        str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
        str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
        str = str.replace(/đ/g, "d");
        str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|_|`|-|{|}|\||\\/g, " ");
        str = str.replace(/ + /g, " ");
        str = str.trim();
        return str;
    },
    collageInTable: function (obj) {
        var me = this;
        var strTable_Id = obj.strTable_Id
        var iBatDau = obj.iBatDau;//Cột bắt đầu thực hiện collage
        var iKetThuc = obj.iKetThuc;//Cột kết thúc thực hiện collage
        var arrStr = obj.arrStr;//Mảng các cột sẽ được cộng dồn dữ liệu khi collage
        var arrFloat = obj.arrFloat;//Mảng số thực sẽ được tính tổng khi collage
        var iInputCheck = obj.iInputCheck;//Vị trí ô check box nếu có

        var row = $("#" + strTable_Id + ' tbody')[0].rows;
        for (var i = 0; i < row.length; i++) {
            row[i].id = "";
        }
        checkData(row, iBatDau);

        function checkData(rows, iSet) {
            if (iSet > iKetThuc) return;//Kết thúc đề quy khi vị trí xét = vị trí kết thúc
            var temp = rows[0];//Lấy dòng đầu tiên đem so sánh với các dòng tiếp theo nếu trùng nhau thì sẽ thực hiện collage. Khác nhau sẽ thúc khối dữ liệu này sang khối khác
            var arrResult = [];
            var bLanDau = true;//Để không thực hiện collage khi chỉ có 1 loại dữ liệu
            for (var i = 1; i < rows.length; i++) {
                var strTempHTML = temp.cells[iSet].innerHTML;
                if (rows[i].cells[iSet].innerHTML === strTempHTML) {
                    if (strTempHTML === "" || rows[i].id.length === 32) continue;
                    arrResult.push(rows[i]);
                }
                else {
                    if (arrResult.length > 0) {
                        addValue(arrResult, temp, iSet);
                        bLanDau = false;
                    }
                    temp = rows[i];
                    arrResult = [];
                }
            }

            if (arrResult.length > 0 && !bLanDau) {
                addValue(arrResult, temp, iSet);
            }
            else {//
                if (arrResult.length > 0 && bLanDau) {
                    checkData(rows, iSet + 1);
                }
            }
        }

        function addValue(arrResult, temp, iSet) {
            //temp rows đầu tiên của tất cả row đang xét
            //arrResult là mảng rows tiếp theo của tất cả row đang xét
            if (temp.id.length === 32) return;//Thoát khi nó là thằng đã đc sinh ra từ collage
            if (iSet > iKetThuc) return;
            var charSet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            var randomString = '';
            for (var i = 0; i < 32; i++) {
                var randomPoz = Math.floor(Math.random() * charSet.length);
                randomString += charSet.substring(randomPoz, randomPoz + 1);
            }
            //
            var strParentClassName = $(temp).attr("class");
            if (edu.util.checkValue(strParentClassName)) {
                $(temp).before('<tr style="font-weight: bold; display: none" id="' + randomString + '" class="' + strParentClassName + '">' + temp.innerHTML + '</tr>');
            }
            else {
                $(temp).before('<tr style="font-weight: bold;" id="' + randomString + '">' + temp.innerHTML + '</tr>');
            }
            //
            var pointHienThi = document.getElementById(randomString);
            //Hiện thị string
            for (i = 0; i < arrStr.length; i++) {
                var ivitriSelect = arrStr[i];
                var strHienThi = temp.cells[ivitriSelect].innerHTML;
                for (var j = 0; j < arrResult.length; j++) {
                    var strTempCheck = arrResult[j].cells[ivitriSelect].innerHTML;
                    if (strHienThi.includes(strTempCheck)) continue;
                    strHienThi += ', ' + strTempCheck;
                }
                pointHienThi.cells[ivitriSelect].innerHTML = strHienThi;
            }

            arrResult.unshift(temp);
            //Hiện thị số
            for (i = 0; i < arrFloat.length; i++) {
                var ivitriSelect = arrFloat[i];
                var dHienThi = 0.0;
                dHienThi = parseFloat(dHienThi);
                for (var i = 0; i < arrResult.length; i++) {
                    var xxx = (arrResult[i].cells[ivitriSelect].innerHTML).replace(/ /g, "").replace(/,/g, "");
                    dHienThi += parseFloat(xxx);
                }
                dHienThi = edu.util.formatCurrency(dHienThi);
                pointHienThi.cells[ivitriSelect].innerHTML = dHienThi;
            }
            //
            if (edu.util.checkValue(iInputCheck)) {
                pointHienThi.cells[iInputCheck].innerHTML = '<input type="checkbox" name="input' + randomString + '" class="inputParent" />';
            }

            //Add class cho từng tr và input tại cell cuối
            for (i = 0; i < arrResult.length; i++) {
                arrResult[i].cells[iSet].innerHTML = "";
                arrResult[i].style.display = 'none';
                $(arrResult[i]).attr("class", "");
                arrResult[i].classList.add(randomString);
            }
            //Add action đóng mở 
            pointHienThi.cells[iSet].innerHTML = '<i class="fa fa-plus collapeParent" name="' + randomString + '" style="cursor: pointer;"></i> ' + pointHienThi.cells[iSet].innerHTML;
            //
            checkData(arrResult, iSet + 1);
        }

        function collageAll(point) {
            point.classList.remove('fa-minus');
            point.classList.add('fa-plus');

            var id = $(point).attr("name");
            $('#' + strTable_Id + ' tbody tr.' + id).each(function () {
                this.style.display = 'none';
                var id = this.id;
                //Xử lý những thằng con
                if (id.length === 32) {
                    var x = $('#' + strTable_Id + ' tbody')[0].getElementsByClassName("collapeParent");
                    for (var i = 0; i < x.length; i++) {
                        var pointChild = x[i];
                        if ($(pointChild).hasClass('fa-minus') && $(pointChild).attr('name') === id) {
                            collageAll(pointChild);
                        }
                    }
                }
            });
        }

        $(document).delegate(".collapeParent", "click", function (e) {
            e.stopImmediatePropagation();
            var point = $(this);
            var id = point.attr('name');
            if (point.hasClass('fa-plus')) {
                this.classList.remove('fa-plus');
                this.classList.add('fa-minus');
                $('#' + strTable_Id + ' tbody tr.' + id).each(function () {
                    this.style.display = '';
                });
            } else {
                collageAll(this);
            }
        });

        if (edu.util.checkValue(iInputCheck)) {
            $(document).delegate(".inputParent", "click", function (e) {
                var id = this.name.replace(/input/g, '');
                var checked_status = $(this).is(':checked');
                checkuncheckAll(id, checked_status);
            });

            function checkuncheckAll(id, checked_status) {
                $('#' + strTable_Id + ' tbody tr.' + id + ' input').each(function () {
                    $(this).attr('checked', checked_status);
                    $(this).prop('checked', checked_status);
                    if (checked_status) {
                        this.parentNode.parentNode.classList.add('tr-bg');
                    }
                    else {
                        this.parentNode.parentNode.classList.remove('tr-bg');
                    }
                    var id = this.name.replace(/input/g, '');
                    if (id.length == 32 && $(this).hasClass('inputParent')) {
                        checkuncheckAll(id, checked_status);
                    }
                });
            }
        }
    },
    //Core phục vụ lưu động
    beingSpin: function (id, iTime) {
        //id là id vị trí của biến cần hiển thị cái quay quay
        //iTime là thời gian quay không có mặc định sẽ là 2s
        if (!edu.util.checkValue(iTime)) iTime = 2000;
        $("#" + id).parent().append('<i id="extend_spin_id' + id + '" style="color:#007acc" class="fa fa-refresh fa-spin"></i>');
        document.getElementById(id).style.display = "none";

        setTimeout(function () {
            //Khi kết thúc thời gian iTime sẽ xóa hoàn toàn ô xoay xoay
            $("#extend_spin_id" + id).replaceWith('');
            document.getElementById(id).style = "text-align:center";
        }, iTime);
    },
    checkData: function (icheckData, value) {
        //Nếu icheckData bằng null sẽ bỏ qua
        var bcheck = true;
        switch (icheckData) {
            case 1: bcheck = edu.util.floatValid(value); break;
        }
        return bcheck;
    },
    initLuuDon: function (strPointId, strBtnCapNhatId, callback_Load) {
        var me = this;
        //strPointId là selected là lựa chọn chế độ lưu đơn và cập nhật(1: bật lưu đơn, 0: tắt lưu đơn);
        //Tắt nút cập nhật khi chuyển sang chế chộ lưu đơn (Nút cập nhật chỉ phục vụ cho lưu tổng thể)
        //callback ở đây là hàm load lại getList dữ liệu, hoặc có thể sẽ là load lại trang
        if (me.iLuuDon === 1) document.getElementById(strPointId).style.display = "none";
        //Cập nhật lại chế độ lưu khi mới gọi gàm
        $("#" + strPointId).val(me.iLuuDon).trigger("change");
        //Mỗi khi có sự thay đổi select chế độ ẩn hoặc mở nút Cập nhật, cập nhật trạng thái lưu đơn, gọi callback
        $('#' + strPointId).on('select2:select', function () {
            var checkLuuDon = $('#' + strPointId).val();
            if (checkLuuDon === 1) document.getElementById(strBtnCapNhatId).style.display = "none";
            else {
                document.getElementById(strBtnCapNhatId).style.display = "";
            }
            me.iLuuDon = checkLuuDon;
            if (callback_Load !== undefined) callback_Load();
        });
    },
    //Bộ phục vụ load bảng động input
    get_TempValue_FromHtml: function (adress) {//Sử dụng để kiểm tra lưu thay đổi giá trị trong ô nhập
        //adress là địa chỉ của ô hiện tại tương đương với this
        this.strTempValue = $(adress).val();
    },
    checkChangeLuuDonToSave: function (strPointId, callBack_Save, icheckData) {
        var me = this;
        //strPointId là id đối tượng con trỏ đang chỉ vào trên bảng
        //callBack ở đây sẽ là hàm lưu khi 
        //Kiểm tra xem có đúng chế độ lưu đơn không thì đi tiếp
        //Lấy giá trị của nó kiểm tra xem có giống với nó trước đó không
        //
        if (me.iLuuDon === 0) return;
        var value = $("#" + strPointId).val();
        if (me.strTempValue === value) return;
        else {
            //Kiểm tra loại dữ liệu xem có thỏa mãn không. Nếu không thỏa mãn thoát luôn
            if (!me.checkData(icheckData, value)) {
                $("#" + strPointId).val(me.strTempValue);
                return;
            }
            me.beingSpin(strPointId);
            //Đây là hàm lưu nhé
            callBack_Save(strPointId);
        }
    },
    checkChangeToSave: function (zone_id, eventClick_Id, callBack_Save, icheckData) {
        var me = this;
        //zone_id thường là id của table
        //eventClick_Id là nút cập nhật chỉ dành cho chế độ lưu nhiều
        //callBack_Save gọi lại hàm lưu sau khi đã kiểm duyệt các đối tượng đã thỏa mãn
        //icheckData là loại check dữ liệu
        //Đưa toàn bộ giá trị của mảng hiện tại vào bảng tạm
        //Khi có sự kiện nút cập nhật sẽ lấy toàn bộ giá trị của bảng biến tạm, kiểm tra có khác so với, rồi lưu luôn
        //Dựng toàn bộ địa chỉ đối tượng cần kiểm tra vào bảng tạm
        var arrElement = $("#" + zone_id).find("input, select, textarea");
        var arrVal = [];
        for (var i = 0; i < arrElement.length; i++) {
            arrVal.push($("#" + arrElement[i].id).val());
        }
        //Mỗi khi ấn nút cập nhật sẽ:
        //1.Kiểm tra xem dữ liệu có thay đổi không
        //2. Kiểm tra loại dữ liệu
        //3. Gọi hàm lưu và thông báo những thông tin đó ra ngoài
        $("#" + eventClick_Id).click(function (e) {
            e.stopImmediatePropagation();
            var icount = 0;
            var arrID = [];
            for (var i = 0; i < arrElement.length; i++) {
                var temp = $("#" + arrElement[i].id).val();
                if (temp !== arrVal[i]) {
                    if (!me.checkData(icheckData, temp)) {
                        $("#" + arrElement[i].id).val(arrVal[i]);
                        continue;
                    }
                    arrVal[i] = temp;
                    icount++;
                    me.beingSpin(arrElement[i].id);
                    callBack_Save(arrElement[i].id);
                }
            }
            if (icount > 0) {
                me.alert("Có " + icount + " liệu đã được gửi đi. Hãy kiểm tra lại!", "pow");
            }
            else me.alert("Không có dữ liệu nào được thay đổi", "pow");
        });
    },

    //Bộ phục vụ load bảng động checkbox
    checkChangeToSave_CheckBox: function (zone_id, eventClick_Id, callBack, icheckData) {
        var me = this;
        //zone_id là id của table cần lấy dữ liệu
        //Tương tự như lưu đơn dành cho đa dữ liệu
        var arrElement = $("#" + zone_id).find("input");
        var arrVal = [];
        for (var i = 0; i < arrElement.length; i++) {
            arrVal.push($("#" + arrElement[i].id).is(':checked'));
        }
        var arrValCheck = arrVal;
        $("#" + eventClick_Id).click(function (e) {
            e.stopImmediatePropagation();
            var icount = 0;
            for (var i = 0; i < arrElement.length; i++) {
                var temp = $("#" + arrElement[i].id).is(':checked');
                //Kiểm tra id lớn hơn 63 do sợ đó là input thừa
                if (arrElement[i].id.length > 63) {
                    if (temp !== arrValCheck[i]) {
                        if (!me.checkData(icheckData)) {
                            if ($("#" + arrElement[i].id).is(':checked')) {
                                document.getElementById(arrElement[i].id).checked = false;
                            }
                            else {
                                document.getElementById(arrElement[i].id).checked = true;
                            }
                            continue;
                        }
                        arrVal[i] = temp;
                        icount++;
                        me.beingSpin(arrElement[i].id);
                        callBack(arrElement[i].id);
                    }
                }
            }
            var strThongBao = "";
            if (icount > 0) {
                strThongBao += "Đã có " + icount + " dữ liệu thay đổi. Hãy kiểm tra lại";
                me.alert(strThongBao, "pow");
            }
            else me.alert("Không có dữ liệu nào được thay đổi", "pow");
        });
    },
    checkChangeLuuDonToSave_CheckBox: function (zone_id, callBack, icheckData) {
        var me = this;
        //zone_id là id của table
        $(document).delegate('#' + zone_id + ' input[type="checkbox"]', "click", function () {
            //Kiểm tra xem có đúng chế độ lưu đơn không thì đi tiếp
            //Lấy giá trị của nó kiểm tra xem có giống với nó trước đó không
            //
            if (me.iLuuDon === 0) return;
            var id = this.id;
            me.beingSpin(id);
            //Đây là hàm lưu nhé
            callBack(id);
        });
    },

    insertSumAfterTable: function (strTable_Id, arrId) {
        var me = this;
        //arrId là mảng chỉ số cột [1, 4, 6] cần tỉnh tổng hiện cuối bảng
        //Quét toàn các cột arrId xong gọi gàm tính tổng
        x = document.getElementById(strTable_Id).getElementsByTagName('tbody')[0].rows;
        if (x[0] == undefined) return;
        var tfoot = "<tr style='font-weight: bold'><td>Tổng</td>";
        var iLCell = x[0].cells.length;

        if (arrId === undefined) {
            for (var i = 1; i < iLCell; i++) {
                var sum = me.countFloat(strTable_Id, i);
                if (sum !== 0.0) tfoot += "<td>" + sum + "</td>";
                else tfoot += "<td></td>";
            }
        }
        else {
            for (var i = 1; i < iLCell; i++) {
                var sum = 0.0;
                for (var j = 0; j < arrId.length; j++) {
                    if (arrId[j] == i) {
                        sum = me.countFloat(strTable_Id, i);
                        break;
                    }
                }
                if (sum !== 0.0) tfoot += "<td>" + sum + "</td>";
                else tfoot += "<td></td>";
            }
        }
        tfoot += "</tr>";
        $("#" + strTable_Id + " tfoot").html(tfoot);
    },
    countFloat: function (strTable_Id, icol, iinput, icolHeSo) {
        var me = this;
        //iinput là số cột nếu không check sẽ không tính
        x = document.getElementById(strTable_Id).getElementsByTagName('tbody')[0].rows;
        if (x[0] == undefined) return;
        if (x[0].cells.length == 1) return;
        //Tính tổng được cho cả cell có chứa input hoặc bất kỳ thẻ gì dạng lấy html
        var sum = 0.0;
        for (var j = 0; j < x.length; j++) {
            //Cột không chính xác chuyển sang cột khác
            //Lấy giá trị của cell. Nếu cell có chứa thẻ đặc biệt thì lấy dữ liệu chính xác bên trong nó
            //Nếu vị trí check không được check sẽ bỏ qua
            if (iinput !== undefined) {
                var binput = x[j].cells[iinput].getElementsByTagName('input')[0].checked;
                if (binput === false) continue;
            }
            if (x[j].cells[icol] === undefined) continue;
            var val = (x[j].cells[icol].innerHTML);
            //Dữ liệu chỉ dành cho iput
            if (val.indexOf('<input') === 0) {
                if (val.includes('checkbox')) break;
                val = x[j].cells[icol].getElementsByTagName('input')[0].value;
            }
            else {
                //Xử lý dành cho các thẻ lấy dạng html
                var ibatdau = val.indexOf('>');
                if (ibatdau !== -1) {
                    var iketthuc = val.indexOf('<', ibatdau);
                    val = val.substring(ibatdau + 1, iketthuc);
                }
            }
            var iHeSo = 1;
            if (icolHeSo != undefined) {
                if (x[j].cells[icolHeSo] === undefined) continue;
                var valHeSo = (x[j].cells[icolHeSo].innerHTML);
                //Dữ liệu chỉ dành cho iput
                if (valHeSo.indexOf('<input') === 0) {
                    if (valHeSo.includes('checkbox')) break;
                    valHeSo = x[j].cells[icolHeSo].getElementsByTagName('input')[0].value;
                }
                else {
                    //Xử lý dành cho các thẻ lấy dạng html
                    var ibatdau = valHeSo.indexOf('>');
                    if (ibatdau !== -1) {
                        var iketthuc = valHeSo.indexOf('<', ibatdau);
                        valHeSo = valHeSo.substring(ibatdau + 1, iketthuc);
                    }
                }
                if (valHeSo === "") val = 1;
                var iHeSo = parseFloat(valHeSo);
            }
            val = val.replace(/ /g, "").replace(/,/g, "");
            if (val === "") val = 0;
            var dHeSo = parseFloat(val);
            if (edu.util.floatValid(dHeSo)) {
                sum += iHeSo * dHeSo;
            }
        }
        sum = Math.floor(sum * 100) / 100;
        sum = me.convertFloat(sum);
        return sum;
    },
    convertFloat: function (sum) {
        //Check dữ liệu xem có đúng là kiểu float không
        if (!edu.util.checkValue(sum) || sum === 0) {
            return '0';
        }
        sum = "" + sum;
        sum = sum.replace(/,/g, '');
        var strextend = "";
        if (sum.indexOf('.') !== -1) {
            strextend = sum.substring(sum.indexOf('.'));
            sum = sum.substr(0, sum.indexOf('.'));
        }
        sum = edu.util.formatCurrency(sum) + strextend;
        return sum;
    },
    checkSoTienInput: function (point, bQuaSoTien) {
        var fCheck = $(point).attr('name');
        fCheck = edu.util.formatCurrency(fCheck);
        //Lấy giá trị ô input dựa theo thằng cha
        var pointChinhSua = point;
        var x = pointChinhSua.value;
        if (x[x.length - 1] == "." || x[x.length - 1] == ",") return false;
        x = x.replace(/,/g, '');
        if (x != '' && !edu.util.floatValid(x)) {
            pointChinhSua.value = fCheck;
            return false;
        }
        //Khi rút tiền sẽ không cho rút quá
        if (bQuaSoTien) {
            x = parseFloat(x);
            var strSoTienGoc = fCheck.replace(/,/g, '');
            strSoTienGoc = parseFloat(strSoTienGoc);
            if (x > strSoTienGoc) {
                pointChinhSua.value = fCheck;
                return false;
            }
        }
        //Hiển thị lại giá trị sau khi sửa
        pointChinhSua.value = edu.util.formatCurrency(pointChinhSua.value.replace(/,/g, ''));
        return true;
    },

    actionRowSpanForACol: function (strTableId, icol) {
        x = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
        var tempCellobj = x[0].cells[icol];
        for (var i = 1; i < x.length; i++) {
            if (tempCellobj == "" || x[i].cells[icol].innerHTML !== tempCellobj.innerHTML) {
                tempCellobj = x[i].cells[icol];
            } else {
                tempCellobj.rowSpan++;
                x[i].deleteCell(icol);
            }
        }
    },
    //Chưa làm 
    sortTable_Master: function (strTableId) {
        //Lưu toàn bộ row ra ngoài
        //Multi sort - hoàn thiện - viết lại
        //Lưu ý: phá huỷ để tái thiết lập

        //Dựng clone: Lấy toàn bộ row lưu vào bảng tạm
        //Sort dữ liệu trong bảng rồi append ngược lại

        //x = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
        //for (var i = 0; i < x.length; i++) {

        //}
        sortTable(strTableId, 1);

        function sortTable(table, column) {
            var asc = true;
            //var node = document.getElementById("myList2").lastChild;
            //console.log(node);
            //console.log(document.getElementById("myList1"));
            //document.getElementById("myList1").appendChild(node);
            //
            var tbody = document.getElementById(table).getElementsByTagName('tbody')[0].rows[0];
            document.getElementById('tbldata_BLCS_LoaiKhoan').getElementsByTagName('tbody')[0].appendChild(tbody.cloneNode(true));
            // console.log(document.getElementById('tbldata_BLCS_LoaiKhoan2'));
            //$("#" + table + " tbody").html('');

            //Sort the table using a custom sorting function by switching 
            //the rows order, then append them to the table body
            //table.sort(function (a, b) {
            //    console.log(a);
            //    console.log(b);
            //    console.log("break");
            //    //var aa = a.cells[column].innerHTML;
            //    //var bb = b.cells[column].innerHTML;
            //    //
            //    var aa = $('td:eq(' + column + ')', a).text();
            //    var bb = $('td:eq(' + column + ')', b).text();
            //    console.log(aa);
            //    console.log(bb);
            //    console.log("break");
            //    if (asc) {
            //        return aa.localeCompare(bb);
            //    } else {
            //        return bb.localeCompare(aa);
            //    }
            //}).appendTo(tbody);

            //table.find('tr').sort(function (a, b) {
            //    console.log(a);
            //    console.log(b);
            //    var aa = $('td:eq(' + column + ')', a).text();
            //    var bb = $('td:eq(' + column + ')', b).text();
            //    console.log(aa);
            //    console.log(bb);
            //    if (!asc) {
            //        return aa.localeCompare(bb);
            //    } else {
            //        return bb.localeCompare(aa);
            //    }
            //}).appendTo(table);
        }
    },

    //edu.systemextend.actionRowSpan("tbldata_BLCS_LoaiKhoan", [1, [0, [4, [5, 6]], 7, 8, 9]]); || [1, 7, 8, 9]]
    actionRowSpan: function (strTableId, arrCol) {
        //1. Lấy toàn bộ rows tưởng tượng nó có thể chia thành nhiều khối với mỗi khối là các rows hoặc row (không xử lý row đơn)
        //2. Nếu chỉ là rowspan bình thưởng chuyển sang hàm rowspan đơn giản
        //3. row phức tạp theo hình thức đệ quy cha con được cấu trúc như trên sẽ được xử dụng theo các bước
        //3.1 truyền khối rows đó vào có truyển mảng con cẩn xử lý (function rowACol có arrChild là 1 phần mảng đầu vào. 1, [0, [4, 5, 6] Mảng con là [4, 5, 6], mảng con có thể đệ quy là 1 mảng lớn
        //3.2 duyệt từ đầu đến cuối khối xem có phần tử giống nhau thì đẩy sang 1 mảng delete (nếu xóa ngay sẽ không thao tác được tiếp vì số rows và cols trong khối rows đó đã thay đổi)
        //3.3 chuyển tiếp xử lý đến từng phẩn tử con trong mảng đầu vào nếu là mảng lớn thì có truyền arrChild trong rowACol
        //3.4 Xử lý theo tuần tự từ đầu mảng đến cuối mảng không lắt léo
        //3.5 Xóa và rowspan các phần tử đã vào danh sách đen trong quá trình xử lý
        x = document.getElementById(strTableId).getElementsByTagName("tbody")[0].rows;
        var bcheck = true;
        //Kiểm tra xem arr có phải là row span đơn giản không
        for (var i = 0; i < arrCol.length; i++) {
            if (typeof (arrCol[i]) !== 'number') {
                bcheck = false;
                break;
            }
        }
        if (bcheck) {//Chuyển sang row span đơn giản
            rowSpanSimple(x, arrCol);
            return;
        }
        //
        var arrCellsDelete = [];
        //Bắt đầu tiểm điểm chung giữa các cells
        rowACol(x, arrCol[0], 0, arrCol[1]);
        //Sau khi tìm xong các cells cần xóa bắt đầu xóa lần lượt
        deleteCells();
        //Check phần tử trùng nhau
        function rowACol(rows, icol, iBatDau, arrChild) {
            //Rows là 1 khối dòng 
            //icol là cột đem so sánh
            //iBatDau là số dòng bắt đầu
            //arrChild mảng con cần so sánh nếu có
            //Đây là đệ quy nhé. Nếu row thấp tự hủy luôn
            if (rows === undefined || rows === null || rows.length < 2) return;
            if (typeof (icol) !== 'number') return;
            var iKetThuc = 0;//Đây là số dòng trong mảng giống nhau
            var tempCellobj = rows[0].cells[icol].innerHTML;//Bắt đầu lấy phần tử đầu tiên đem so sánh
            for (var i = 1; i < rows.length; i++) {//Nếu khác nhau thực hiện chuyển tiếp và thực hiện 
                if (tempCellobj == "" || rows[i].cells[icol].innerHTML !== tempCellobj) {
                    tempCellobj = rows[i].cells[icol].innerHTML;
                    nextRowSpan(icol, iBatDau, iKetThuc, arrChild);
                    //reset
                    iBatDau = i;
                    iKetThuc = 0;
                } else {//Nếu giống nhau số dòng giống nhau tăng thêm 1. Nếu đến cuối mảng vẫn giống nhau chuyển sang bên kia
                    iKetThuc++;
                    if (i === rows.length - 1) nextRowSpan(icol, iBatDau, iKetThuc, arrChild);
                }
            }
        }
        //Thực hiện chuyển tiếp nếu có arrChild
        function nextRowSpan(icol, iBatDau, iKetThuc, arrChild) {
            if (iKetThuc === 0) return; //Thoát ra khi có lỗi không có row nào
            arrCellsDelete.push([icol, iBatDau, iKetThuc]);// Đẩy bộ 3 số để row span số cột, dòng bắt đầu, dòng kết thúc
            var arr = arrChild;//
            if (arr === undefined || arr.length < 1) return;//arrChild không tồn tại
            var rows = [x[iBatDau]];// bắt đầy đầy các dòng vào row
            for (i = 0; i < iKetThuc; i++) {
                rows.push(x[iBatDau + i + 1]);
            }
            for (i = 0; i < arr.length; i++) {
                if (typeof (arr[i]) === 'number') {
                    rowACol(rows, arr[i], iBatDau, undefined);//Rowspan với không mảng con đệ quy
                }
                else {
                    if (typeof (arr[i]) === 'object') {
                        rowACol(rows, arr[i][0], iBatDau, arr[i][1]);//Rowspan với mảng con đệ quy
                    }
                }
            }
        }

        function deleteCells() {
            //Sort cells in theo thứ tự giảm dần để tránh sự sai sót khi xóa dữ liệu
            for (var i = 0; i < arrCellsDelete.length - 1; i++) {
                for (var j = i + 1; j < arrCellsDelete.length; j++) {
                    if (arrCellsDelete[j][0] < arrCellsDelete[i][0]) {
                        var arrTempSwitch = arrCellsDelete[j];
                        arrCellsDelete[j] = arrCellsDelete[i];
                        arrCellsDelete[i] = arrTempSwitch;
                    }
                }
            }
            //Thực hiện rowspan và xóa cells thừa. Đi 
            for (var i = arrCellsDelete.length - 1; i >= 0; i--) {
                var iCot = arrCellsDelete[i][0];
                var iBatDau = arrCellsDelete[i][1];
                var iKetThuc = arrCellsDelete[i][2];
                var tempCellobj = x[iBatDau].cells[iCot];
                for (var j = 0; j < iKetThuc; j++) {
                    tempCellobj.rowSpan++;
                    x[iBatDau + j + 1].deleteCell(iCot);
                }
            }
        }

        function rowSpanSimple(rows, arrCol) {
            //Sắp xếp theo thứ tự giảm dần mảng arrCol để xóa không có lỗi
            for (var i = 0; i < arrCol.length - 1; i++) {
                for (var j = i + 1; j < arrCol.length; j++) {
                    if (arrCol[j] > arrCol[i]) {
                        var itemArrSwitch = arrCol[i];
                        arrCol[i] = arrCol[j];
                        arrCol[j] = itemArrSwitch;
                    }
                }
            }
            //
            for (var i = 0; i < arrCol.length; i++) {
                var icol = arrCol[i];
                var tempCellobj = rows[0].cells[icol];//Lấy giữ liệu thằng đầu dòng đem so sánh.
                for (var j = 1; j < rows.length; j++) {//Nếu trùng thằng nào ++ rowspan và xóa luôn
                    if (rows[j].cells[icol].innerHTML !== tempCellobj.innerHTML) {
                        tempCellobj = rows[j].cells[icol];
                    } else {
                        tempCellobj.rowSpan++;
                        rows[j].deleteCell(icol);
                    }
                }
            }
        }
    },

    actionColSpan: function (strTableId, arrRow) {//Xóa các cột trùng nhau trong 1 row.
        x = document.getElementById(strTableId).rows;
        for (var k = 1; k < arrRow.length; k++) {
            var i = arrRow[k];
            if (typeof (i) !== 'number') continue;
            var tempCellobj = x[i].cells[0];//Lấy giá trị đầu tiền đem so sánh với các thông tin tiếp theo. Nếu khác nhau thực hiện cộng colspan và xóa cell đó
            for (var j = 1; j < x[i].cells.length; j++) {
                if (x[i].cells[j].innerHTML !== tempCellobj.innerHTML) {
                    tempCellobj = x[i].cells[j];
                } else {
                    tempCellobj.colSpan++;
                    x[i].deleteCell(j);
                    j--;
                }
            }
        }
    },
    switchLoaiKhac: function (dropA, txtB, bshow) {
        setTimeout(function () {
            if ($("#" + dropA).is(":visible")) {
                edu.system.hiddenElement('{"parent":"#' + txtB + '"}');
            }
        }, 1000);

        $("#" + dropA).on("select2:select", function () {
            var check = $("#" + dropA + " option:selected").attr("name");
            console.log(check);
            if (check == "ZLOAIKHAC") {
                var x = $("#" + txtB).parent();
                x.show();
                x.prev().show();
                if (bshow) x.after('<div class="clear showclear"></div>');
            }
            else {
                var x = $("#" + txtB).parent();
                x.hide();
                x.prev().hide();
                if (bshow) $(".showclear").remove();
            }
        });
    },

    /*------------------------------------------
    --Discription: [3] AcessDB DanhMucDuLieu -->VaiTro
    --ULR:  Modules
    -------------------------------------------*/
    getList_RangBuoc: function (strTableDB, strId) {
        var me = this;
        $(".dashedred").each(function () {
            this.classList.remove("dashedred");
        });
        $(".comment_lydo").remove();
        //--Edit
        var obj_list = {
            'action': 'CMS_RangBuoc_Cot/LayTTRangBuocCot',
            'strTenBangChinh': strTableDB,
            'strNguoiThucHien_Id': edu.system.userId,
            'strDuLieu_Id': strId,
        };


        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    var dtResult = [];
                    var iPager = 0;
                    if (edu.util.checkValue(data.Data)) {
                        dtResult = data.Data;
                    }
                    for (var i = 0; i < dtResult.length; i++) {
                        var check = document.getElementById(dtResult[i].KYHIEUCOT);
                        if (edu.util.checkValue(dtResult[i].LYDO)) $(check.parentNode).append('<p class="comment_lydo" style="color: orange;font-style: italic">' + dtResult[i].LYDO + '</p>');
                        if (dtResult[i].KYHIEUCOT.indexOf("drop") == 0) check = check.parentNode;
                        if (check != undefined) {
                            check.classList.add("dashedred");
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
            type: "GET",
            action: obj_list.action,

            contentType: true,

            data: obj_list,
            fakedb: [

            ]
        }, false, false, false, null);
    },

    move_ThroughInTable: function (strTable_Id, strDoiTuongDiChuyyen) { // di chuyển giữa các inpnut trong bảng
        if (strDoiTuongDiChuyyen === "" || strDoiTuongDiChuyyen === undefined || strDoiTuongDiChuyyen === null) strDoiTuongDiChuyyen = "input, select, textarea";
        //Lấy toàn bộ địa chỉ các phần từ cần di chuyển (input, select,textarea)  lưu vào bảng nhớ
        var arrElement = $("#" + strTable_Id).find("tbody").find("tr").find("td").find(strDoiTuongDiChuyyen);
        //Lấy chiều dài bảng tương ứng với chiều dài dòng đầu tiên
        var iChieuDaiBang = $("#" + strTable_Id).find("tbody").find("tr:eq(0)").find(strDoiTuongDiChuyyen).length;
        //Khi table có click sẽ chỉ xác nhận với các key di chuyển đã quy định
        $("#" + strTable_Id + " tbody tr td " + strDoiTuongDiChuyyen).keydown(function (e) {
            //Tìm địa chỉ hiện tại của đối tượng trước khi di chuyển bằng cách kiểm tra địa chỉ có nó xem có trùng với thằng nào trong bảng nhớ trên
            var iVitri = IndexOf(arrElement, this);
            //Vị trí = -1 với trường hợp không tìm thấy địa chỉ hiện tại
            if (iVitri == -1) return;
            switch (parseInt(e.which, 10)) {
                case 39: //Sang phải bằng cách lây vị trí của nó cộng với 1
                    $(arrElement[iVitri + 1]).focus();
                    break;
                case 38: //Lên trên bằng cách lấy địa chỉ của nó bằng cách lấy dòng hiện tại(x) - 1(key: di chuyển lên trên) nhân chiều dài bảng và cộng với vị trí cột (y): "(x-1)*ly + y"
                    var idongthu = Math.floor(iVitri / iChieuDaiBang);
                    var icotthu = iVitri % iChieuDaiBang;
                    $(arrElement[((idongthu - 1) * iChieuDaiBang) + icotthu]).focus();
                    break;
                case 37: //Sang trái bằng cách lây vị trí của nó trừ đi 1
                    $(arrElement[iVitri - 1]).focus();
                    break;
                case 13:// nút enter
                case 40: //Xuống dưới bằng cách lấy địa chỉ của nó bằng cách lấy dòng hiện tại(x)  1(key: di chuyển xuống dưới) nhân chiều dài bảng và cộng với vị trí cột (y): "(x+1)*ly + y"
                    var idongthu = Math.floor(iVitri / iChieuDaiBang);
                    var icotthu = iVitri % iChieuDaiBang;
                    $(arrElement[((idongthu + 1) * iChieuDaiBang) + icotthu]).focus();
                    break;
            }
        });

        function IndexOf(arrX, eY) {
            for (var i = 0; i < arrX.length; i++) {
                if (eY == arrX[i]) return i;
            }
            return -1;
        }
    },
    autoWithDiv: function (divA, divB) {
        var iHeightA = $("#" + divA).height();
        var iHeightB = $("#" + divB).height();
        if (iHeightA > iHeightB) {
            $("#" + divB).attr("style", "height: " + (iHeightA + 20) + "px");
        } else {
            $("#" + divA).attr("style", "height: " + (iHeightB + 20) + "px");
        }
    },

    nodeChat: function (urlNode) {
        var me = this;
        me["arrUsersChat"] = [];
        // Node chat
        //$("#zoneAllMessage").show();
        try {
            console.log(typeof io !== "undefined");
            if (typeof io !== "undefined") {
                console.log("Vao io", urlNode);

                $("#zoneUserChat").delegate('.userChat', 'click', function (e) {
                    var userChat = $(this).attr("userId");
                    var userName = $(this).attr("userName");
                    var userAvatar = $(this).attr("userAvatar");
                    selectUser(userChat, userName, userAvatar);
                });
                if (me.appCode.toUpperCase() == "APISCMS") $("#zoneAllMessage").parent().show();
                var socket = io(urlNode);
                var objUser = {
                    UserName: $(".user-menu .hidden-xs").text(),
                    UserID: me.userId,
                    UserMa: '',
                    UserServer: me.objApi.DonVi,
                    UserModule: me.appCode,
                    strChucNang_Id: me.strChucNang_Id,
                    UserAvatar: $(".user-menu .user-image").attr("src")
                };
                me.socket = socket;
                me["arrUsersChat"] = [objUser];
                socket.on('connect', () => {
                    socket.emit("client-send-User", objUser);
                });
                socket.on("invite-room", function (obj) {
                    socket.emit("join-room", { roomId: obj.roomId, pairId: obj.UserID });
                    var userCheck = me["arrUsersChat"].find(user => user.UserID === obj.UserID);
                    if (userCheck === undefined || userCheck.length == 0) {
                        me["arrUsersChat"].push({
                            UserName: obj.UserName,
                            UserID: obj.UserID,
                            UserMa: obj.UserMa,
                            UserServer: me.objApi.DonVi,
                            UserAvatar: obj.UserAvatar
                        });
                    }
                });

                socket.on("user-send-message", function (data) {
                    genMessage(data);
                });

                socket.on("toi-dang-go-chu", function (data) {
                    $("#userDangNhan" + data.roomId).html(data.UserName + " đang nhắn");
                });

                socket.on("toi-ngung-go-chu", function (data) {
                    $("#userDangNhan" + data.roomId).html('');
                });

                socket.on("location-reload", function (data) {
                    console.log("onreload");
                    document.location.reload(true);
                });

                $(document).delegate('.btnSendMessage', 'click', function (e) {
                    var roomId = this.title;
                    if ($("#txtMessage" + roomId).val() == "") return;
                    socket.emit("user-send-message", { data: $("#txtMessage" + roomId).val(), roomId: roomId });
                    $("#txtMessage" + roomId).val("");
                });
                $(document).delegate('.txtSendMessage', 'keypress', function (e) {
                    if (e.which === 13) {
                        var roomId = this.title;
                        if ($("#txtMessage" + roomId).val() == "") return;
                        socket.emit("user-send-message", { data: $("#txtMessage" + roomId).val(), roomId: roomId });
                        $("#txtMessage" + roomId).val("");
                    }
                });
                $(document).delegate('.txtSendMessage', 'focusin', function (e) {
                    socket.emit("toi-dang-go-chu", this.title);
                });
                $(document).delegate('.txtSendMessage', 'focusout', function (e) {
                    socket.emit("toi-ngung-go-chu", this.title);
                });
                $("#tblUserOnline").delegate('.userChat', 'click', function (e) {
                    var userChat = this.id;
                    var userName = $(this).find("td:eq(2)").text();
                    var userAvatar = $(this).find(".table-img").attr("src");
                    selectUser(userChat, userName, userAvatar);
                });
                $("#txtUserOnline_TuKhoa").on("keyup", function () {
                    var value = $(this).val().toLowerCase();
                    $("#tblUserOnline tbody tr").filter(function () {
                        $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
                    }).css("color", "red");
                });
                $("#btnReload").click(function () {
                    var arrChecked_Id = edu.util.getArrCheckedIds("tblUserOnline", "checkX");
                    if (arrChecked_Id.length == 0) {
                        edu.system.alert("Vui lòng chọn đối tượng cần xóa?");
                        return;
                    }
                    console.log("reload", arrChecked_Id);
                    socket.emit("admin-send-reload", { arrCheck: arrChecked_Id });
                });
                $("#chkSelectAll_Online").on("click", function () {
                    edu.util.checkedAll_BgRow(this, { table_id: "tblUserOnline" });
                });
                //
                $("#tblUserBanBe").delegate('.userChat', 'click', function (e) {
                    var userChat = this.id;
                    var userName = $(this).find("td:eq(2)").text();
                    var userAvatar = $(this).find(".table-img").attr("src");
                    selectUser(userChat, userName, userAvatar);
                });
                $("#txtUserBanBe_TuKhoa").on("keyup", function () {
                    var value = $(this).val().toLowerCase();
                    $("#tblUserBanBe tbody tr").filter(function () {
                        $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
                    }).css("color", "red");
                });
                //
                $("#tblUserKhac").delegate('.userChat', 'click', function (e) {
                    var userChat = this.id;
                    var userName = $(this).find("td:eq(2)").text();
                    var userAvatar = $(this).find(".table-img").attr("src");
                    selectUser(userChat, userName, userAvatar);
                });

                $("#btnUserKhac_Search").click(function () {
                    me.getUserKhacChat();
                });

                //getAllUser();
                $("#btnAddUserChat").click(function () {
                    getUserOnline();
                    getAllUser();
                    $("#myModalRoomChat").modal("show");
                    me.getUserKhacChat();
                });

                $("#zoneAllMessage").click(function () {
                    getUserChat();
                });

            }
            else {
                setTimeout(function () { if (me["idemNode"]++ < 10) me.nodeChat(urlNode); }, 1000);
            }
        } catch (Ex) {
            console.log(Ex);
        }

        function getUserOnline() {
            $.ajax({
                type: "GET",
                crossDomain: true,
                url: urlNode + "/user",
                success: function (data, s, x) {
                    var html = '';
                    var idem = 1;
                    for (var i = 0; i < data.length; i++) {
                        if (data[i].UserID == me.userId) continue;
                        html += '<tr id="' + data[i].UserID + '" class="poiter userChat">';
                        html += '<td style="text-align: center">' + idem++ + '</td>';
                        html += '<td><img class="table-img" src="' + data[i].UserAvatar + '"></td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].UserName) + '</td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].UserServer) + '</td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].UserModule) + '</td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].strDuongDanFile) + '</td>';
                        html += '<td style="text-align: center"><input type="checkbox" id="checkX' + data[i].socketID + '"/></td>';
                        html += '</tr>';
                    }
                    $("#tblUserOnline tbody").html(html);

                },
                error: function (x, t, m) {
                },
                cache: false
            });
        }

        function getAllUser() {
            $.ajax({
                type: "GET",
                crossDomain: true,
                url: urlNode + "/alluser",
                success: function (data, s, x) {
                    var html = '';
                    var idem = 1;
                    for (var i = 0; i < data.length; i++) {
                        if (data[i].userID == me.userId) continue;
                        html += '<tr id="' + data[i].userID + '" class="poiter userChat">';
                        html += '<td style="text-align: center">' + idem++ + '</td>';
                        html += '<td><img class="table-img" src="' + data[i].userAvatar + '"></td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].userName) + '</td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].userModule) + '</td>';
                        html += '<td>' + edu.util.returnEmpty(data[i].userServer) + '</td>';
                        html += '<td>' + convertTimeChat(data[i].dateAccess) + '</td>';
                        html += '<td style="text-align: center"><input type="checkbox" id="chkSelectAll_Chat" /></td>';
                        html += '</tr>';
                    }
                    $("#tblUserBanBe tbody").html(html);
                },
                error: function (x, t, m) {
                },
                cache: false
            });
        }

        function getUserChat() {
            $.ajax({
                type: "GET",
                crossDomain: true,
                url: urlNode + "/userchat",
                success: function (data, s, x) {
                    var rUserChat = "";
                    for (var i = 0; i < data.length; i++) {
                        if (data[i].chat == null) continue;
                        var you = "";
                        if (data[i].chat.userId === me.userId) you = "You: ";
                        rUserChat += '<li class="userChat poiter" roomId="' + data[i].room.roomId + '" userId="' + data[i].user.userID + '" userName="' + data[i].user.userName + '" userAvatar="' + data[i].user.userAvatar + '">';
                        rUserChat += '<a>';
                        rUserChat += '<div class="pull-left">';
                        rUserChat += '<img src="' + data[i].user.userAvatar + '" class="img-circle" alt="' + data[i].user.userName + '">';
                        rUserChat += '</div>';
                        rUserChat += '<h4>';
                        rUserChat += data[i].user.userName;
                        rUserChat += '<small><i class="fa fa-clock-o"></i> ' + convertTimeChat(data[i].chat.date) + '</small>';
                        rUserChat += '</h4>';
                        rUserChat += '<p>' + you + data[i].chat.data + '</p>';
                        rUserChat += '</a>';
                        rUserChat += '</li>';
                    }
                    $("#zoneUserChat").html(rUserChat);
                },
                error: function (x, t, m) {
                },
                data: {
                    'userId': me.userId
                },
                cache: false
            });
        }
        function convertTimeChat(date) {
            if (date === null || date === undefined || date === "") return "";
            x = Date.now() - date;
            x = x / 1000;
            if (x < 60) return "Now";
            x = x / 60;
            if (x < 60) return Math.floor(x) + " mins ago";
            x = x / 60;
            if (x < 60) return Math.floor(x) + " hours ago";
            x = x / 24;
            return Math.floor(x) + " days ago";
        }

        function getRoom(userChat, userName) {
            $.ajax({
                type: "GET",
                crossDomain: true,
                url: urlNode + "/roomid",
                success: function (data, s, x) {
                    var room = edu.util.uuid();
                    if (data.Data.length > 0) {
                        room = data.Data[0].roomId;
                    }

                    if ($("#zoneChat #" + room).length == 0) {
                        genHtmlChat(room, userName);
                        socket.emit("get-invite-room", { roomId: room, UserID: userChat });
                        socket.emit("join-room", { roomId: room, pairId: userChat });
                        getDataRoom(room, userChat);
                    }
                },
                error: function (x, t, m) {
                },
                data: {
                    'userId': me.userId,
                    'pairId': userChat
                },
                cache: false
            });
        }

        function getDataRoom(room, userId) {
            $.ajax({
                type: "GET",
                crossDomain: true,
                url: urlNode + "/RoomChat",
                success: function (data, s, x) {
                    if (data.Data.length > 0) {
                        for (var i = 0; i < data.Data.length; i++) {
                            var userCheck = me["arrUsersChat"].find(user => user.UserID === data.Data[i].userId);
                            genMessage({
                                roomId: room,
                                UserName: userCheck.UserName,
                                UserAvatar: userCheck.UserAvatar,
                                UserMa: userCheck.UserMa,
                                UserID: data.Data[i].userId,
                                date: data.Data[i].date,
                                dulieu: data.Data[i].data
                            });
                        }
                    }
                },
                error: function (x, t, m) {
                },
                data: {
                    'roomId': room,
                    'limit': 50000,
                    'skip': 0
                },
                cache: false
            });
        }

        function genHtmlChat(room, userName) {
            var rChat = "";
            rChat += '<div id="' + room + '" class="box box-success direct-chat direct-chat-success" style="float: right; width: 400px; margin-right: 5px">';
            rChat += '<div class="box-header with-border">';
            rChat += '<h3 class="box-title">' + userName + '</h3>';
            rChat += '<div class="box-tools pull-right">';
            //rChat += '<span data-toggle="tooltip" title="" class="badge bg-yellow" data-original-title="3 New Messages">3</span>';
            rChat += '<button type="button" class="btn btn-box-tool" data-widget="collapse"><i class="fa fa-minus"></i>';
            rChat += '</button>';
            rChat += '<button type="button" class="btn btn-box-tool" data-widget="remove"><i class="fa fa-times"></i>';
            rChat += '</button>';
            rChat += '</div>';
            rChat += '</div>';
            rChat += '<div class="box-body">';
            rChat += '<div class="direct-chat-messages">';
            rChat += '</div>';
            rChat += '</div>';
            rChat += '<div class="box-footer">';
            rChat += '<div id="userDangNhan' + room + '"></div>';
            rChat += '<div>';
            rChat += '<div class="input-group">';
            rChat += '<input type="text" name="message" id="txtMessage' + room + '" placeholder="Type Message ..." class="form-control txtSendMessage" title="' + room + '">';
            rChat += '<span class="input-group-btn">';
            rChat += '<button type="button" class="btn btn-success  btn-flat btnSendMessage" title="' + room + '">Send</button>';
            rChat += '</span>';
            rChat += '</div>';
            rChat += '</div>';
            rChat += '</div>';
            rChat += '</div>';

            $("#zoneChat").append(rChat);
            $('#' + room).boxWidget();
        }

        function genMessage(data) {
            if ($("#zoneChat #" + data.roomId).length == 0) {
                genHtmlChat(data.roomId, data.UserName);
                getDataRoom(data.roomId);
            }
            var classPosition = "";
            var show = "";
            if (data.UserID == me.userId) { classPosition = "right"; show = "pull-right"; }
            var rMess = "";
            rMess += '<div class="direct-chat-msg ' + classPosition + '" title="' + data.date + '">';
            rMess += '<div class="direct-chat-info clearfix">';
            rMess += '<span class="direct-chat-name ' + show + '">' + data.UserName + '</span>';
            //rMess += '<span class="direct-chat-timestamp pull-left">23 Jan 2:05 pm</span>';
            rMess += '</div>';
            rMess += '<img class="direct-chat-img" src="' + data.UserAvatar + '" alt="' + data.UserMa + '">';

            rMess += '<div class="direct-chat-text">';
            rMess += data.dulieu;
            rMess += '</div>';
            rMess += '<!-- /.direct-chat-text -->';
            rMess += '</div>';
            var pointChat = $("#zoneChat #" + data.roomId + " .direct-chat-messages");
            pointChat.append(rMess);
            var objDiv = pointChat[0];
            objDiv.scrollTop = objDiv.scrollHeight;
        }

        function selectUser(userChat, userName, userAvatar) {
            var userCheck = me["arrUsersChat"].find(user => user.UserID === userChat);
            if (userCheck === undefined || userCheck.length == 0) {
                me["arrUsersChat"].push({
                    UserName: userName,
                    UserID: userChat,
                    UserMa: getUserMa(userName),
                    UserServer: '',
                    UserAvatar: userAvatar
                });
            }
            getRoom(userChat, userName);
        }

        function getUserMa(userName) {
            userName = userName.trim();
            var arrName = [userName];
            if (userName.indexOf(" ") != -1) {
                arrName = userName.split(" ");
            }
            var strMa = "";
            for (var i = 0; i < arrName.length; i++) {
                strMa += arrName[i][0].toUpperCase();
            }
            return strMa
        }
    },
    getUserKhacChat: function () {
        var me = this;
        var strApi_DonVi = edu.util.getValById("dropSearch_DonViChat");
        if (strApi_DonVi == undefined || strApi_DonVi == "" || strApi_DonVi == "TRONGTRUONG") strApi_DonVi = me.apiUrlTemp + me.objApi["CMS"];
        $.ajax({
            type: "GET",
            crossDomain: true,
            headers: { 'Authorization': me.tokenJWT },
            url: strApi_DonVi + "/CMS_NguoiDung/LayDanhSach",
            data: {
                'strTuKhoa': edu.util.getValById("txtUserKhac_TuKhoa"),
                'pageIndex': edu.system.pageIndex_default,
                'pageSize': edu.system.pageSize_default,
                'iTrangThai': 1,
                'strChung_DonVi_Id': "",
                'strVaiTro_Id': "",
                'strPhanLoaiDoiTuong': edu.util.getValById("dropSearch_PhanLoaiSuDung"),
                'strCapXuLy_Id': "",
                'strTinhThanh_Id': ""
            },
            success: function (data, s, x) {
                var jsonForm = {
                    strTable_Id: "tblUserKhac",
                    aaData: data.Data,
                    bPaginate: {
                        strFuntionName: "edu.system.getUserKhacChat()",
                        iDataRow: data.Pager
                    },
                    colPos: {
                        center: [0, 1, 5],
                        //right: [5]
                    },
                    arrClassName: ["userChat"],
                    aoColumns: [
                        {
                            "mRender": function (nRow, aData) {
                                var strAnh = edu.system.getRootPathImg(aData.HINHDAIDIEN);
                                var html = '<img src="' + strAnh + '" class= "table-img" />';
                                return html;
                            }
                        },
                        {
                            "mDataProp": "TENDAYDU"
                        },
                        {
                            "mDataProp": "TAIKHOAN"
                        },
                        {
                            "mDataProp": "EMAIL"
                        }
                        , {
                            "mRender": function (nRow, aData) {
                                return '<input type="checkbox" id="checkHS' + aData.ID + '"/>';
                            }
                        }
                    ]
                };
                edu.system.loadToTable_data(jsonForm);
            },
            error: function (x, t, m) {
            },
            cache: false
        });
    },
    showAllId: function () {
        var arrId = [];
        $(".form-control").each((index, point) => {
            if (point.id) arrId.push("#" + point.id);
        });

        $(".select-opt").each((index, point) => {
            if (point.id) arrId.push("#" + point.id);
        });

        $(".btn").each((index, point) => {
            if (point.id) arrId.push("#" + point.id);
        });

        // Loại bỏ phần tử có độ dài > 36
        arrId = arrId.filter(item => item.length <= 36);

        setTimeout(function () {
            localStorage.setItem("arrIdChucNang", arrId.toString())

            console.log(localStorage.getItem("arrIdChucNang"))
            edu.system.alert(arrId.toString());
        }, 200);
    },
    getBrowser: function () {

        var ua = navigator.userAgent, browser;

        // helper functions to deal with common regex
        function getFirstMatch(regex) {
            var match = ua.match(regex);
            return (match && match.length > 1 && match[1]) || '';
        }

        function getSecondMatch(regex) {
            var match = ua.match(regex);
            return (match && match.length > 1 && match[2]) || '';
        }

        // start detecting
        if (/opera|opr/i.test(ua)) {
            browser = {
                name: 'Opera',
                type: 'opera',
                version: getFirstMatch(/version\/(\d+(\.\d+)?)/i) || getFirstMatch(/(?:opera|opr)[\s\/](\d+(\.\d+)?)/i)
            }
        } else if (/msie|trident/i.test(ua)) {
            browser = {
                name: 'Internet Explorer',
                type: 'msie',
                version: getFirstMatch(/(?:msie |rv:)(\d+(\.\d+)?)/i)
            }
        } else if (/chrome.+? edge/i.test(ua)) {
            browser = {
                name: 'Microsft Edge',
                type: 'msedge',
                version: getFirstMatch(/edge\/(\d+(\.\d+)?)/i)
            }
        } else if (/chrome|crios|crmo/i.test(ua)) {
            browser = {
                name: 'Google Chrome',
                type: 'chrome',
                version: getFirstMatch(/(?:chrome|crios|crmo)\/(\d+(\.\d+)?)/i)
            }
        } else if (/firefox/i.test(ua)) {
            browser = {
                name: 'Firefox',
                type: 'firefox',
                version: getFirstMatch(/(?:firefox)[ \/](\d+(\.\d+)?)/i)
            }
        } else if (!(/like android/i.test(ua)) && /android/i.test(ua)) {
            browser = {
                name: 'Android',
                type: 'android',
                version: getFirstMatch(/version\/(\d+(\.\d+)?)/i)
            }
        } else if (/safari/i.test(ua)) {
            browser = {
                name: 'Safari',
                type: 'safari',
                version: getFirstMatch(/version\/(\d+(\.\d+)?)/i)
            }
        } else {
            browser = {
                name: getFirstMatch(/^(.*)\/(.*) /),
                version: getSecondMatch(/^(.*)\/(.*) /)
            }
            browser.type = browser.name.toLowerCase().replace(/\s/g, '');
        }
        return browser;
    },
    btoa: function (r, e) { if (r = atob(r), !e) { var o = new Date(Date.now()); e = "" + o.getFullYear() + (o.getMonth() + 1) }; for (var t = Array.from(e), a = [], n = 0; n < r.length; n++) { var h = r.charCodeAt(n) ^ t[n % t.length].charCodeAt(0); a.push(String.fromCharCode(h)) } return a.join("") },
    atob: function (r, e) { if (!e) { var t = new Date(Date.now()); e = "" + t.getFullYear() + (t.getMonth() + 1) } for (var a = Array.from(e), n = [], o = 0; o < r.length; o++) { var h = r.charCodeAt(o) ^ a[o % a.length].charCodeAt(0); n.push(String.fromCharCode(h)) } return btoa(n.join("")) },

    getList_DataImport: function () {
        var me = edu.system;

        $("#tblChuaImport").show();
        $("#tblImportLoi").hide();
        //--Edit
        var obj_list = {
            'action': 'SYS_Import/getDataFormFileImport',
            'versionAPI': 'v1.0',

            'strPath': edu.util.getValById("importToCheck")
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
                    $("#dropSearch_BangA").html(html);
                    me.genTable_Import_View(me.dtImport["Table1"], "tblBangA")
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
                setTimeout(function () {
                    me.getList_DataImport();
                }, 1000);
                //edu.system.alert(obj_list.action + " (er): " + JSON.stringify(er), "w");
                //edu.system.endLoading();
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
    genTable_Import_View: function (data, strTable) {
        var me = this;
        var row = "";
        row += '<thead>';
        row += '<tr>';
        for (var x in data[0]) {
            row += '<th>' + edu.util.returnEmpty(x) + '</td>';
        }
        row += '</thead>';
        row += '<tbody>';
        row += '</tr>';
        for (var i = 0; i < data.length; i++) {
            row += '<tr>';
            for (var x in data[0]) {
                row += '<td>' + edu.util.returnEmpty(data[i][x]) + '</td>';
            }
            row += '</tr>';
        }
        row += '</tbody>';
        $("#" + strTable).html(row);
        me.showCot(strTable, "dropSearch_CotA")
    },
    showBaoCao: function () {
        var me = this;

        var option = "";
        $("#main-content-wrapper table:visible").each(function () {
            if (this.id != "") {
                option += '<option value="' + this.id + '">' + this.id + '</option>';
            }
        });
        var row = '';
        row += '<div class="row"><div class="col-sm-2" >- Thực hiện import: </div><div class="col-sm-2"><div id="importToCheck"></div></div></div>';

        row += '<div class="group-title">';
        row += '<p class="titleSearchContent" id="colthongbao" data-toggle="collapse" data-target="#showthongbao">';
        row += '<i class="fa fa-window-restore">';
        row += '</i> <span class="lang" key="">Nâng cao</span>';
        row += '</p>';
        row += '</div>';

        row += '<div class="area-search"><div id="showthongbao" class="inputSearch collapse in" >';
        row += '<div class="clear">Bảng import</div>';
        row += '<div class="area-search">';
        row += '<div class="col-sm-3 item-search"><select id="dropSearch_BangA" class="select-opt"></select></div>';
        row += '<div class="col-sm-3 item-search"><select id="dropSearch_CotA" class="select-opt"></select></div>';
        //row += '<div class="col-sm-3 item-search"><input id="txtCotA" class="form-control" placeholder="Thứ tự Cột" /></div>';
        row += '</div>';
        row += '<div class="clear">Bảng cần check theo mã</div>';
        row += '<div class="area-search">';
        row += '<div class="col-sm-3 item-search"><select id="dropSearch_BangB" class="select-opt">' + option + '</select></div>';
        row += '<div class="col-sm-3 item-search"><select id="dropSearch_CotB" class="select-opt"></select></div>';
        //row += '<div class="col-sm-3 item-search"><input id="txtCotB" class="form-control" placeholder="Thứ tự Cột" /></div>';
        row += '</div>';
        row += '</div>';
        row += '</div>';

        row += '<div class="clear"></div>';
        row += '<div class="zone-content">';
        row += '<div class="box-header with-border">';
        row += '<h3 class="box-title"><i class="fa fa-list-alt"></i> Danh sách</h3>';
        row += '<div class="pull-right"><a class="btn btn-primary" id="btnThucHienCheck" href="#"><i class="fa fa-plus"></i> Thực hiện so sánh và check</a></div>';
        row += '</div>';
        row += '<div class="clear"></div>';
        row += '<div class="row row-align">';
        row += '<table id="tblBangA" class="table table-hover table-bordered">';
        row += '<tbody></tbody>';
        row += '</table>';
        row += '</div>';
        row += '</div>';
        $("#modalBaoCao #modal_body").html(row);
        $("#modalBaoCao").modal("show");
        edu.system.uploadImport(["importToCheck"], me.getList_DataImport);
        $('#dropSearch_BangA').on('change', function () {
            me.genTable_Import_View(me.dtImport[$("#dropSearch_BangA").val()], "tblBangA")
        });
        me.showCot($("#dropSearch_BangB").val(), "dropSearch_CotB");
        $('#dropSearch_BangB').on('change', function () {
            me.showCot($("#dropSearch_BangB").val(), "dropSearch_CotB");
        });
        $("#btnThucHienCheck").click(function () {
            let iCotA = $("#dropSearch_CotA").val()
            let iCotB = $("#dropSearch_CotB").val()
            let strBangB = $("#dropSearch_BangB").val();

            $("#" + strBangB + " tbody tr").each(function () {
                let pGH = $(this).find("input[type=checkbox]");
                $(pGH).attr('checked', false);
                $(pGH).prop('checked', false);
            })
            $("#tblBangA tbody tr").each(function () {
                let tempGT = $(this).find("td:eq(" + iCotA + ")").text().trim();
                $("#" + strBangB + " tbody tr").each(function () {
                    let tempGH = $(this).find("td:eq(" + iCotB + ")").text().trim();
                    if (tempGH && tempGH.indexOf(tempGT) != -1) {
                        let pGH = $(this).find("input[type=checkbox]");
                        $(pGH).attr('checked', true);
                        $(pGH).prop('checked', true);
                    }
                })
            })
            $("#modalBaoCao").modal("hide");
        });
        $("#colthongbao").trigger("click");
    },
    showCot: function (strTable_Id, strDrop_Id) {
        var temp = "";
        let iThu = -1;
        $("#" + strTable_Id + " thead tr:eq(0) th").each(function () {
            let checktext = this.innerText;
            iThu++;
            if (checktext.toLowerCase().trim() == "stt" || checktext.toLowerCase().trim() == "thứ tự" || checktext.toLowerCase().trim() == "") return;
            temp += '<option value="' + iThu + '">' + checktext + '</option>';
        });
        $("#" + strDrop_Id).html(temp);
    },
    getValById: function (id) {
        var me = this;
        var result = "";
        var idName = "#" + id;
        result = $(idName).val();
        if (!result) result = undefined;
        if (id.indexOf("drop") == 0 && $(idName).attr("multiple")) {
            result = result.toString().replace("SELECTALL,", "");
            if (result.indexOf(",") == 0) {
                result = result.substr(1);
            }
        }
        return result;
    },


    save_ChuKyDatLich: function (strBaoCao_Id, strDuongDanBaoCao) {
        var me = this;
        var obj_notify = {};
        //--Edit
        var obj_save = {
            'action': 'TC_ThuChi2_MH/FSkkLB4DIC4CIC4eFRUeFTQFLi8mHg0oIikP',
            'func': 'PKG_TAICHINH_THUCHI2.Them_BaoCao_TT_TuDong_Lich',
            'iM': edu.system.iM,
            'strBaoCao_Id': strBaoCao_Id,
            'strNgayChay': edu.system.getValById('dropChuKyBaoCao'),
            'strDuongDanBaoCao': strDuongDanBaoCao,
            'dGio': edu.system.getValById('txtAAAA'),
            'dPhut': edu.system.getValById('txtAAAA'),
            'dGiay': edu.system.getValById('txtAAAA'),
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {

                    edu.system.alert("Thêm mới thành công!");
                    me.save_DatTuDong(strBaoCao_Id)
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },

    save_DatTuDong: function (strBaoCao_Id) {
        var me = this;
        var obj_notify = {};
        //--Edit
        var obj_save = {
            'action': 'TC_ThuChi2_MH/BSA1FTQFLi8mAyAuAiAu',
            'func': 'PKG_TAICHINH_THUCHI2.DatTuDongBaoCao',
            'iM': edu.system.iM,
            'strBaoCao_Id': strBaoCao_Id,
            'strNguoiThucHien_Id': edu.system.userId,
        };
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {

                    edu.system.alert("Đặt tự động thành công!");
                }
                else {
                    edu.system.alert(data.Message);
                }
            },
            error: function (er) {
            },
            type: "POST",
            action: obj_save.action,

            contentType: true,
            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    save_MauFileBaoCao: function () {
        var me = this;
        var obj_notify = {};
        console.log(111111);
        //--Edit
        var obj_save = {
            'action': 'CM_Report/THEM_BC_NGUOIDUNG_TEMPLATE',
            'strId': me.strMauFileBaoCao_Id,
            'strNGUOIDUNG_ID': edu.system.getValById('txtAAAA'),
            'strBAOCAO_ID': me.strMauBaoCao_Id,
            'strCHUCNANG_ID': edu.system.getValById('txtAAAA'),
            'strDUONGDAN': edu.util.getValById("importToCheck"),
            'strTENHIENTHI': edu.system.getValById('txtTenHienThiMauBaoCao'),
            'strNGUOITHUCHIEN_ID': edu.system.getValById('txtAAAA'),
            'strNGAYTAO': edu.system.getValById('txtAAAA'),
        };
        if (obj_save.strId) {
            obj_save.action = 'CM_Report/UPDATE_BC_NGUOIDUNG_TEMPLATE';
        }
        //default
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    if (!obj_save.strId) {
                        edu.system.alert("Thêm mới thành công!");
                    }
                    else {
                        edu.system.alert("Cập nhật thành công!");
                    }
                    me.getList_MauFileBaoCao();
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
    getList_MauFileBaoCao: function () {
        var me = this;
        var obj_save = {
            'action': 'CM_Report/LayDSBAOCAO_NGUOIDUNG_TEMPLATE',
            'strTuKhoa': edu.system.getValById('txtAAAA'),
            'strNGUOIDUNG_ID': edu.system.getValById('txtAAAA'),
            'strBAOCAO_ID': me.strMauBaoCao_Id,
            'strCHUCNANG_ID': edu.system.getValById('txtAAAA'),
            'PageNumber': 1,
            'ItemPerPage': 100000,
        };
        //

        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    
                    me["dtMauFileBaoCao"] = data.Data;
                    me.genTable_MauFileBaoCao(data.Data);
                }
                else {
                    edu.system.alert(" : " + data.Message, "s");
                }

            },
            error: function (er) {

                edu.system.alert(" (er): " + JSON.stringify(er), "w");
            },
            type: 'GET',
            action: obj_save.action,

            contentType: true,
            data: obj_save,
            fakedb: [

            ]
        }, false, false, false, null);
    },
    delete_MauFileBaoCao: function (Ids) {
        var me = this;
        //--Edit
        var obj_save = {
            'action': 'CM_Report/XOA_BC_NGUOIDUNG_TEMPLATE',
            'strId': Ids,
            'strNguoiThucHien_Id': edu.system.userId,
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
                        content: data.Message,
                        code: "w"
                    };
                    edu.system.afterComfirm(obj);
                }

            },
            error: function (er) {

                obj = {
                    title: "",
                    content: JSON.stringify(er),
                    code: "w"
                };
                edu.system.afterComfirm(obj);
            },
            type: "POST",
            action: obj_save.action,

            complete: function () {
                edu.system.start_Progress("zoneprocessXXXX", function () {
                    me.getList_MauFileBaoCao();
                });
            },
            contentType: true,

            data: obj_save,
            fakedb: [
            ]
        }, false, false, false, null);
    },
    /*------------------------------------------
    --Discription: [4] GenHTML Tiến độ đề tài
    --ULR:  Modules
    -------------------------------------------*/
    genTable_MauFileBaoCao: function (data, iPager) {
        $("#lblMauBaoCao_Tong").html(iPager);
        let url = new URL(window.location.href);
        let parts = url.pathname.split('/').filter(Boolean);

        let result = `${url.origin}/${parts[0]}`;
        var jsonForm = {
            strTable_Id: "tblMauBaoCao",
            aaData: data,
            //bPaginate: {
            //    strFuntionName: "main_doc.DonGia.getList_MauFileBaoCao()",
            //    iDataRow: iPager
            //},
            colPos: {
                center: [0],
                //right: [5]
            },
            aoColumns: [
                {
                    "mDataProp": "TENHIENTHI"
                },
                {
                    "mRender": function (nRow, aData) {
                        return '<span><a class="btn btn-default btnDownLoadBaoCao" id="' + aData.ID + '" title="Sửa"><i class="fa fa-cloud-download"></i></a></span>';
                    }
                },
                {
                    "mRender": function (nRow, aData) {
                        var strDuongDan = aData.DUONGDAN;
                        if (strDuongDan) {
                            strDuongDan = strDuongDan.replace(/\\\\/g, '/');
                            strDuongDan = strDuongDan.substring(strDuongDan.indexOf('Upload/File'));
                            strDuongDan = result + '/' + strDuongDan;
                            return '<span><a class="btn btn-default" href="' + strDuongDan + '" title="Sửa"><i class="fa fa-cloud-download"></i></a></span>';

                        } else {
                            return "";
                        }
                    }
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
        /*III. Callback*/
    },

    getIp: function () {
        var me = this;
        getPublicIP();
        async function getPublicIP() {
            try {
                const res = await fetch("https://api.ipify.org?format=json");

                if (!res.ok) {
                    throw new Error(`HTTP error: ${res.status}`);
                }

                const data = await res.json();
                me.clientIP = data.ip;
            } catch (error) {
                console.error("Lỗi lấy IP:", error);
                return null;
            }
        }
        /*III. Callback*/
    },
}
;
/* Plugin "Yêu cầu hỗ trợ" (assets/plugin/btn-yeucau-hotro — bản dùng chung với _v2, dong-goi.py chép ra gốc). Đặt CUỐI TỆP để chạy ngay
   khi systemroot được nạp (thẻ script nằm sau </body>) → có cả ở trang chủ / danh sách vai trò, không chờ page_load (2/11: page_load chỉ chạy
   sau khi mở một màn, đứng ở trang chủ gõ console báo "not defined"). KHÔNG sửa index.aspx / indexi.aspx trên host.
   TẠM ẨN (an: true): nút nổi chưa dựng, mở bằng console `btnYeuCauHoTro.hien()`. Bỏ ẩn: đổi an: false. Chế độ nhúng (nhung) như _v2.
   Đường dẫn tương đối gốc ứng dụng, ?v= ngẫu nhiên như loadPage() để không dính cache. */
try {
    if (!window.UMS_HOTRO_CONFIG) window.UMS_HOTRO_CONFIG = { nhung: true, an: false };
    if (!document.querySelector('script[src*="btn-yeucau-hotro.js"]')) {
        var sHoTro = document.createElement('script');
        sHoTro.src = 'assets/plugin/btn-yeucau-hotro/btn-yeucau-hotro.js?v=' + Date.now();
        (document.body || document.head).appendChild(sHoTro);
    }
} catch (ex) { console.warn('[yeu-cau-ho-tro] không nạp được plugin', ex); }
