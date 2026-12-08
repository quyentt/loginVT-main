/*----------------------------------------------
--Màn: Sổ liên lạc điện tử (Mẫu số 08) — Cổng cán bộ
--Date of created: 07/12/2026
--Note: Bộ lọc Hệ → Khóa → Ngành (CTĐT) → Lớp, Học kỳ, Học phần dùng các hàm đã có
--      (giống ApisCongCanBo/Modules/nhapdiem/script/inbangdiem.js):
--      KHCT_ThongTin/LayDSDaoTao_HeDaoTaoQuyen, LayDSKS_DaoTao_KhoaDaoTaoQuyen,
--      KHCT_Quyen_ThongTin/LayDSKS_DaoTao_ToChucCTQuyen, LayDSKS_DaoTao_LopQuanLyQuyen,
--      edu.system.getList_ThoiGianDaoTao, edu.system.getList_HocPhan (theo CTĐT).
--      Dữ liệu các tab: SinhVienAPI SV_AICreate_SoLienLac_MH (package chỉ đọc AICREATE_TH_THONGTIN).
--      Chọn Lớp + Học kỳ → Bìa, DS nhà giáo, Tổng hợp, combo Học phần (học phần lớp học trong kỳ);
--      chọn thêm Học phần → Theo dõi học tập, Nội dung giảng dạy, Bảng điểm.
--      Tab Kiểm tra giảng dạy chưa có nguồn dữ liệu (giữ nguyên).
----------------------------------------------*/
function SoLienLac() { };
SoLienLac.prototype = {
    dtHeDaoTao: [],
    dtKhoaDaoTao: [],
    dtChuongTrinh: [],
    dtLop: [],
    dtThoiGian: [],
    dtHocPhanLop: [],
    dtNhaGiao: [],
    dtLopHP: [],
    dtBia: null,
    iLanTai: 0,

    ACT: {
        BIA: ["SV_AICreate_SoLienLac_MH/DSA4FRUDKCAP", "AICREATE_TH_THONGTIN.LayTTBia"],
        HOCPHAN: ["SV_AICreate_SoLienLac_MH/DSA4BRIJLiIRKSAvHhUpJC4NLjEP", "AICREATE_TH_THONGTIN.LayDSHocPhan_TheoLop"],
        NHAGIAO: ["SV_AICreate_SoLienLac_MH/DSA4BRIPKSAGKCAu", "AICREATE_TH_THONGTIN.LayDSNhaGiao"],
        THEODOI: ["SV_AICreate_SoLienLac_MH/DSA4FRUVKSQuBS4oCS4iFSAx", "AICREATE_TH_THONGTIN.LayTTTheoDoiHocTap"],
        LOPHP: ["SV_AICreate_SoLienLac_MH/DSA4BRINLjEJLiIRKSAv", "AICREATE_TH_THONGTIN.LayDSLopHocPhan"],
        NOIDUNG: ["SV_AICreate_SoLienLac_MH/DSA4BRIPLigFNC8mBiggLyYFIDgP", "AICREATE_TH_THONGTIN.LayDSNoiDungGiangDay"],
        BANGDIEM: ["SV_AICreate_SoLienLac_MH/DSA4FRUDIC8mBSgkLAPP", "AICREATE_TH_THONGTIN.LayTTBangDiem"],
        TONGHOP: ["SV_AICreate_SoLienLac_MH/DSA4BRIVLi8mCS4x", "AICREATE_TH_THONGTIN.LayDSTongHop"]
    },

    init: function () {
        var me = this;
        // Combo lọc có ô gõ tìm kiếm (select2) như các màn khác; page_load của khung đã gắn thì thôi
        $("#dropSearch_HeDaoTao, #dropSearch_KhoaDaoTao, #dropSearch_Nganh, #dropSearch_Lop, #dropSearch_HocKy, #dropSearch_HocPhan, #dropSearch_LopHocPhan").each(function () {
            if ($.fn.select2 && !$(this).hasClass("select2-hidden-accessible")) $(this).select2({ dropdownParent: $(document.body), width: "100%" });
        });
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
            me.taiTheoLop();
        });
        $("#dropSearch_HocKy").on("change", function () {
            me.hienThongTin();
            me.taiTheoLop();
        });
        $("#dropSearch_HocPhan").on("change", function () {
            me.hienThongTin();
            me.taiTheoHocPhan();
        });
        // Tab Theo dõi học tập: chọn lớp học phần (danh sách SV đăng ký của lớp học phần)
        $("#dropSearch_LopHocPhan").on("change", function () {
            me.taiTheoDoi(me.iLanTai);
        });
        // Nút In (bìa, bìa lót, các tab): chỉ in phần trang sổ của tab chứa nút (khung in riêng, không in cả màn)
        $(".aps-solenlop").on("click", "[id^='btnIn_'], #btnBia_In, #btnBiaLot_In, #btnBia_XuatPDF", function (e) {
            e.preventDefault();
            me.inTab($(this).closest(".tab-pane"));
        });
        // Nút Xuất Excel: xuất đúng nội dung trang sổ đang hiển thị của tab (tiêu đề, thông tin, bảng, người ký)
        $(".aps-solenlop").on("click", "[id^='btnExcel_']", function (e) {
            e.preventDefault();
            me.xuatExcelTab($(this).closest(".tab-pane"));
        });
        me.xoaDuLieu("Chọn lớp và học kỳ để xem sổ liên lạc.");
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
    // Đã chọn lớp + học kỳ: học phần lớp học trong kỳ (theo TKB); chưa chọn: học phần theo CTĐT
    getList_HocPhan: function () {
        var me = this;
        var fRender = function (nRow, aData) {
            return (aData.MA ? aData.MA + " - " : "") + (aData.TEN || "");
        };
        if (me.coLopHocKy()) {
            me.genCombo(me.dtHocPhanLop, "dropSearch_HocPhan", "TEN", "Chọn học phần", fRender);
            return;
        }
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
            if (me.coLopHocKy()) return;
            me.genCombo(data || [], "dropSearch_HocPhan", "TEN", "Chọn học phần", fRender);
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
        $("#" + strZone).val(bConLai ? strCu : "").trigger("change.select2");
        this.hienThongTin();
    },

    // Chọn lớp trước khi chọn hệ/khóa/ngành: tự điền các ô cha nếu lớp có sẵn ID
    chonTheoLop: function () {
        var me = this;
        var aLop = me.dtLop.find(function (e) { return e.ID === edu.util.getValById('dropSearch_Lop'); });
        if (!aLop) return;
        var dat = function (strZone, strId) {
            if (strId && !$("#" + strZone).val() && $("#" + strZone + " option[value='" + strId + "']").length) $("#" + strZone).val(strId).trigger("change.select2");
        };
        dat("dropSearch_HeDaoTao", aLop.DAOTAO_HEDAOTAO_ID);
        dat("dropSearch_KhoaDaoTao", aLop.DAOTAO_KHOADAOTAO_ID);
        var strNganhCu = $("#dropSearch_Nganh").val();
        dat("dropSearch_Nganh", aLop.DAOTAO_TOCHUCCHUONGTRINH_ID || aLop.DAOTAO_TOCHUCCT_ID);
        if ($("#dropSearch_Nganh").val() !== strNganhCu && !me.coLopHocKy()) me.getList_HocPhan();
    },

    /*------------------------------------------
    --Điền thông tin bìa, bìa lót, thẻ bên phải theo bộ lọc (khi chưa có dữ liệu từ DB)
    -------------------------------------------*/
    textCombo: function (strZone) {
        return $("#" + strZone).val() ? $.trim($("#" + strZone + " option:selected").text()) : "";
    },
    hienThongTin: function () {
        var me = this;
        var b = me.dtBia || {};
        var strHe = b.TRINHDO || me.textCombo("dropSearch_HeDaoTao");
        var strKhoa = b.TENKHOA || me.textCombo("dropSearch_KhoaDaoTao");
        var strNganh = b.NGHE || me.textCombo("dropSearch_Nganh");
        var strLop = b.TENLOP || me.textCombo("dropSearch_Lop");
        var strHocKy = me.textCombo("dropSearch_HocKy");

        $("#lblBia_Lop, #lblBiaLot_Lop, #lblThe_Lop, #lblTheLot_Lop").html(me.esc(strLop));
        $("#lblBia_Khoa, #lblBiaLot_Khoa, #lblThe_Khoa, #lblTheLot_Khoa").html(me.esc(strKhoa));
        $("#lblBia_TrinhDo, #lblBiaLot_TrinhDo, #lblThe_TrinhDo, #lblTheLot_TrinhDo").html(me.esc(strHe));
        $("#lblBia_Nghe, #lblBiaLot_Nghe, #lblThe_Nghe, #lblTheLot_Nghe").html(me.esc(strNganh));

        // Học kỳ dạng "2024-2025 - Học kỳ II": tách năm học và học kỳ
        var strNamHoc = "", strKy = strHocKy;
        var m = /^(\d{4}\s*-\s*\d{4})\s*-?\s*(.*)$/.exec(strHocKy);
        if (m) { strNamHoc = m[1]; strKy = m[2]; }
        if (b.HOCKY) strKy = b.HOCKY;
        if (b.NAMHOC_HIENTHI) strNamHoc = b.NAMHOC_HIENTHI;
        me.hk = { ky: strKy, nam: strNamHoc };
        $("#lblBiaLot_HocKy, #lblTheLot_HocKy").html(me.esc(strKy));
        $("#lblBiaLot_NamHoc, #lblTheLot_NamHoc").html(me.esc(strNamHoc));

        var strThoiGian = b.THOIGIANDAOTAO ? (/^\d+([.,]\d+)?$/.test(b.THOIGIANDAOTAO) ? b.THOIGIANDAOTAO + " năm" : b.THOIGIANDAOTAO) : "";
        $("#lblBia_ThoiGianDaoTao, #lblThe_ThoiGian").html(me.esc(strThoiGian));
        $("#lblBia_TuNam").html(me.esc(b.NAMNHAPHOC));
        $("#lblBia_DenNam").html(me.esc(b.NAMKETTHUC));
        $("#lblThe_NienKhoa").html(b.NAMNHAPHOC ? me.esc(b.NAMNHAPHOC + " – " + (b.NAMKETTHUC || "")) : "");
    },

    /*------------------------------------------
    --Gọi API SV_AICreate_SoLienLac_MH (POST, body mã hóa do makeRequest lo)
    -------------------------------------------*/
    goi: function (act, thamSo) {
        return new Promise(function (resolve, reject) {
            var obj = $.extend({
                action: act[0], func: act[1], iM: edu.system.iM,
                strDaoTao_LopQuanLy_Id: edu.util.getValById('dropSearch_Lop'),
                strDaoTao_ThoiGianDaoTao_Id: edu.util.getValById('dropSearch_HocKy'),
                strNguoiThucHien_Id: edu.system.userId
            }, thamSo);
            edu.system.makeRequest({
                success: function (data) {
                    if (!data || !data.Success) { reject(new Error((data && data.Message) || "API trả lỗi")); return; }
                    var kq = data.Data || [];
                    // Nhiều cursor: DAL đặt tên bảng "rsXxxOUTRefCur" → đổi về "rsXxx"
                    if (kq && !Array.isArray(kq) && typeof kq === "object") {
                        Object.keys(kq).forEach(function (k) {
                            var k2 = k.replace(/OUTRefCur$/i, "");
                            if (k2 !== k && kq[k2] === undefined) kq[k2] = kq[k];
                        });
                    }
                    resolve(kq);
                },
                error: function (er) {
                    reject(new Error(er && er.status ? ("Lỗi " + er.status + (er.statusText ? " " + er.statusText : "")) : "Không gọi được API"));
                },
                type: "POST", action: obj.action, contentType: true, data: obj, fakedb: []
            }, false, false, false, null);
        });
    },
    coLopHocKy: function () {
        return !!(edu.util.getValById('dropSearch_Lop') && edu.util.getValById('dropSearch_HocKy'));
    },
    baoLoi: function (strTab, e) {
        this.thongBaoBang(strTab, "Không lấy được dữ liệu: " + (e && e.message ? e.message : e));
    },

    // Lớp + học kỳ đổi: bìa, học phần, nhà giáo, tổng hợp; xong thì tải các tab theo học phần
    taiTheoLop: function () {
        var me = this;
        var iLan = ++me.iLanTai;
        me.dtBia = null; me.dtHocPhanLop = []; me.dtNhaGiao = [];
        if (!me.coLopHocKy()) {
            me.getList_HocPhan();
            me.hienThongTin();
            me.xoaDuLieu("Chọn lớp và học kỳ để xem sổ liên lạc.");
            return;
        }
        me.xoaDuLieu("Đang tải dữ liệu...");
        me.goi(me.ACT.BIA, {}).then(function (d) {
            if (iLan !== me.iLanTai) return;
            me.dtBia = (d && d[0]) || null;
            me.hienThongTin();
            me.hienKy("tabTongHop", me.dtBia && me.dtBia.GVCN);
        }).catch(function (e) { edu.system.alert("Thông tin lớp: " + e.message); });

        me.goi(me.ACT.TONGHOP, {}).then(function (d) {
            if (iLan === me.iLanTai) me.genTable_TongHop(d);
        }).catch(function (e) { me.baoLoi("tblTongHop", e); });

        Promise.all([me.goi(me.ACT.HOCPHAN, {}), me.goi(me.ACT.NHAGIAO, {})]).then(function (kq) {
            if (iLan !== me.iLanTai) return;
            me.dtHocPhanLop = kq[0] || [];
            me.dtNhaGiao = kq[1] || [];
            me.getList_HocPhan();
            me.genTable_NhaGiao(me.dtNhaGiao);
            me.taiTheoHocPhan();
        }).catch(function (e) {
            if (iLan !== me.iLanTai) return;
            me.baoLoi("tblDanhSachGV", e);
            me.taiTheoHocPhan();
        });
    },
    // Học phần đổi: theo dõi học tập, nội dung giảng dạy, bảng điểm
    taiTheoHocPhan: function () {
        var me = this;
        if (!me.coLopHocKy()) return;
        var iLan = me.iLanTai;
        var strHP = edu.util.getValById('dropSearch_HocPhan');
        var tham = { strDaoTao_HocPhan_Id: strHP };
        var strTenHP = strHP ? me.textCombo("dropSearch_HocPhan").replace(/^\S+\s-\s/, "") : "Tất cả học phần";
        var strGV = me.tenNhaGiao(strHP);
        me.datMeta("tabTheoDoiHocTap", { "MÔN HỌC": strTenHP, "Nhà giáo": strGV });
        me.datMeta("tabNoiDungGiangDay", { "MH/MĐ": strTenHP });
        me.datMeta("tabBangDiem", { "MÔN HỌC": strTenHP, "Nhà giáo": strGV });
        me.hienKy("tabNoiDungGiangDay", strGV);
        me.hienKy("tabBangDiem", strGV);

        me.thongBaoBang("tblTheoDoiHocTap", "Đang tải dữ liệu...");
        me.goi(me.ACT.LOPHP, tham).then(function (d) {
            if (iLan !== me.iLanTai) return;
            me.dtLopHP = d || [];
            me.genCombo(me.dtLopHP, "dropSearch_LopHocPhan", "MALOP", "Tất cả lớp học phần (" + me.dtLopHP.length + ")", function (nRow, e) {
                return e.MALOP + " - " + (e.TENHOCPHAN || "") + " (" + (e.SOSINHVIEN || 0) + " SV)";
            });
            me.taiTheoDoi(iLan);
        }).catch(function (e) {
            me.dtLopHP = [];
            me.genCombo([], "dropSearch_LopHocPhan", "MALOP", "Tất cả lớp học phần");
            me.taiTheoDoi(iLan);
        });

        me.thongBaoBang("tblNoiDungGiangDay", "Đang tải dữ liệu...");
        me.goi(me.ACT.NOIDUNG, tham).then(function (d) {
            if (iLan === me.iLanTai) me.genTable_NoiDung(d, !!strHP);
        }).catch(function (e) { me.baoLoi("tblNoiDungGiangDay", e); });

        if (!strHP) {
            me.genTable_BangDiem(null);
            return;
        }
        me.thongBaoBang("tblBangDiem", "Đang tải dữ liệu...");
        me.goi(me.ACT.BANGDIEM, tham).then(function (d) {
            if (iLan === me.iLanTai) me.genTable_BangDiem(d);
        }).catch(function (e) { me.baoLoi("tblBangDiem", e); });
    },

    // Theo dõi học tập: chọn 1 lớp học phần = 1 trang; để trống = mỗi lớp học phần của lớp 1 trang (in được tất cả)
    taiTheoDoi: function (iLan) {
        var me = this;
        if (!me.coLopHocKy()) return;
        var strHP = edu.util.getValById('dropSearch_HocPhan');
        var strLHP = edu.util.getValById('dropSearch_LopHocPhan');
        me.xoaTrangThem();
        var arrLHP = strLHP ? me.dtLopHP.filter(function (e) { return e.ID === strLHP; }) : me.dtLopHP.slice();
        if (!arrLHP.length) {
            // Không có danh sách lớp học phần: gộp theo lớp / học phần như cũ
            var strTenHP = strHP ? me.textCombo("dropSearch_HocPhan").replace(/^\S+\s-\s/, "") : "Tất cả học phần";
            me.datMeta("tabTheoDoiHocTap", { "MÔN HỌC": strTenHP, "Nhà giáo": me.tenNhaGiao(strHP) });
            me.thongBaoBang("tblTheoDoiHocTap", "Đang tải dữ liệu...");
            me.goi(me.ACT.THEODOI, { strDaoTao_HocPhan_Id: strHP, strTKB_LopMonHoc_Id: strLHP }).then(function (d) {
                if (iLan === me.iLanTai && strLHP === edu.util.getValById('dropSearch_LopHocPhan')) me.datChipTheoDoi([me.genTable_TheoDoi(d, !!(strHP || strLHP), null)], !!(strHP || strLHP));
            }).catch(function (e) { me.baoLoi("tblTheoDoiHocTap", e); });
            return;
        }
        // Trang đầu dùng sẵn, các lớp sau nhân bản trang đầu
        var $dau = me.trangDauTheoDoi();
        var arrTrang = arrLHP.map(function (e, i) {
            var $t = i === 0 ? $dau : $dau.clone().addClass("sll-trang-them").insertAfter(i === 1 ? $dau : $("#tabTheoDoiHocTap .sll-trang-them").last());
            if (i > 0) $t.find("table").removeAttr("id");
            me.datMetaTrang($t, e);
            me.thongBaoBangEl($t.find("table.sll-bang"), "Đang tải dữ liệu...");
            return $t;
        });
        var arrKQ = new Array(arrLHP.length), iTiep = 0, nXong = 0;
        var laConMoi = function () { return iLan === me.iLanTai && strLHP === edu.util.getValById('dropSearch_LopHocPhan'); };
        var chay = function () {
            if (iTiep >= arrLHP.length || !laConMoi()) return;
            var i = iTiep++;
            me.goi(me.ACT.THEODOI, { strDaoTao_HocPhan_Id: arrLHP[i].DAOTAO_HOCPHAN_ID || strHP, strTKB_LopMonHoc_Id: arrLHP[i].ID }).then(function (d) {
                if (!laConMoi()) return;
                arrKQ[i] = me.genTable_TheoDoi(d, true, arrLHP[i], arrTrang[i]);
            }).catch(function (e) {
                if (laConMoi()) me.thongBaoBangEl(arrTrang[i].find("table.sll-bang"), "Không lấy được dữ liệu: " + (e && e.message ? e.message : e));
            }).then(function () {
                if (!laConMoi()) return;
                nXong++;
                me.datChipTheoDoi(arrKQ.filter(Boolean), true, arrLHP.length > 1 ? (nXong < arrLHP.length ? "Đang tải " + nXong + "/" + arrLHP.length + " lớp học phần" : arrLHP.length + " lớp học phần") : "");
                chay();
            });
        };
        for (var k = 0; k < 3; k++) chay();
    },
    trangDauTheoDoi: function () {
        return $("#tblTheoDoiHocTap").closest(".sll-trang");
    },
    xoaTrangThem: function () {
        $("#tabTheoDoiHocTap .sll-trang-them").remove();
    },
    datMetaTrang: function ($t, aLHP) {
        var me = this;
        var o = { "MÔN HỌC": aLHP.TENHOCPHAN || "", "Lớp": aLHP.MALOP || "", "Nhà giáo": me.tenNhaGiao(aLHP.DAOTAO_HOCPHAN_ID) };
        $t.find(".sll-meta span").each(function () {
            var $b = $(this).children("b.sll-gt");
            if (!$b.length) return;
            var strNhan = $.trim($(this).clone().children().remove().end().text()).replace(/:$/, "");
            for (var k in o) { if (strNhan.indexOf(k) === 0) { $b.html(me.esc(o[k])); break; } }
        });
    },
    datChipTheoDoi: function (arrKQ, bTheoHP, strThem) {
        var me = this;
        var nSV = 0, nBuoi = 0, p = 0, k = 0;
        arrKQ.forEach(function (r) { nSV += r.nSV; nBuoi += r.nNgay; p += r.p; k += r.k; });
        me.datChip("tabTheoDoiHocTap", (strThem ? me.chip(strThem) : "") + me.chip(nSV + " HSSV") + me.chip(nBuoi + (bTheoHP ? " buổi" : " ngày có nghỉ")) +
            me.chip("P · nghỉ có phép: " + me.so(p) + " giờ", "p") +
            me.chip("K · nghỉ không phép: " + me.so(k) + " giờ", "k"));
    },

    /*------------------------------------------
    --Tiện ích hiển thị
    -------------------------------------------*/
    /*------------------------------------------
    --In / Xuất Excel phần trang sổ của một tab
    -------------------------------------------*/
    trangCuaTab: function ($tab) {
        // Các trang sổ đang hiển thị của tab (Theo dõi học tập có thể nhiều trang — mỗi lớp học phần một trang)
        return $tab.find(".sll-san > .sll-trang").filter(function () { return $(this).css("display") !== "none"; });
    },
    inTab: function ($tab) {
        var me = this;
        var $trang = me.trangCuaTab($tab);
        if (!$trang.length) { edu.system.alert("Không có nội dung để in."); return; }
        var bNgang = $trang.filter(".sll-trang--ngang, .sll-trang--kha").length > 0;
        var strCss = "";
        $("link[rel='stylesheet']").each(function () { if (this.href) strCss += '<link rel="stylesheet" href="' + me.esc(this.href) + '">'; });
        $("style").each(function () {
            if ((this.textContent || "").indexOf(".aps-solenlop") >= 0) strCss += "<style>" + this.textContent + "</style>";
        });
        strCss += "<style>" +
            "@page { size: A4 " + (bNgang ? "landscape" : "portrait") + "; margin: 8mm; }" +
            "html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }" +
            ".aps-solenlop .sll-san { display: block !important; padding: 0 !important; background: none !important; border-radius: 0; }" +
            ".aps-solenlop .sll-trang { margin: 0 auto; }" +
            ".aps-solenlop .sll-trang--vua, .aps-solenlop .sll-trang--kha, .aps-solenlop .sll-trang--ngang { width: 100% !important; }" +
            ".aps-solenlop .sll-trang + .sll-trang { break-before: page; page-break-before: always; }" +
            ".aps-solenlop .sll-giay { box-shadow: none !important; }" +
            ".aps-solenlop .sll-bangwrap { overflow: visible !important; max-height: none !important; }" +
            ".aps-solenlop .sll-bang thead { display: table-header-group; }" +
            ".aps-solenlop .sll-bang tr { break-inside: avoid; page-break-inside: avoid; }" +
            ".aps-solenlop .sll-an-khi-in { display: none !important; }" +
            "* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }" +
            "</style>";
        var strBody = "";
        $trang.each(function () {
            var $c = $(this).clone();
            $c.find(".sll-an-khi-in, .btn, script").remove();
            $c.find("[id]").removeAttr("id");
            strBody += $c[0].outerHTML;
        });
        var strTieuDe = $.trim($tab.find(".sll-tieude").first().text()) || "Sổ liên lạc";
        var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + me.esc(strTieuDe) + '</title>' + strCss +
            '</head><body><div class="aps-solenlop"><div class="sll-san">' + strBody + '</div></div></body></html>';

        $("#sllKhungIn").remove();
        var ifr = document.createElement("iframe");
        ifr.id = "sllKhungIn";
        ifr.setAttribute("style", "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;");
        document.body.appendChild(ifr);
        var doc = ifr.contentWindow.document;
        doc.open(); doc.write(html); doc.close();
        var bDaIn = false;
        var inNgay = function () {
            if (bDaIn) return;
            bDaIn = true;
            var w = ifr.contentWindow;
            var chay = function () {
                w.focus();
                w.print();
                setTimeout(function () { $(ifr).remove(); }, 1500);
            };
            // chờ phông chữ nạp xong để trang in không bị đổi phông
            if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { setTimeout(chay, 150); }, chay);
            else setTimeout(chay, 300);
        };
        ifr.onload = inNgay;
        if (doc.readyState === "complete") setTimeout(inNgay, 400);
        setTimeout(inNgay, 2500); // phòng khi onload không chạy (stylesheet lỗi)
    },
    xuatExcelTab: function ($tab) {
        var me = this;
        var $trang = me.trangCuaTab($tab);
        if (!$trang.find("table.sll-bang").length) { edu.system.alert("Không có nội dung để xuất."); return; }
        var VIEN = "border:0.5pt solid #000;";
        var soCot = function ($t) {
            var n = 0;
            $t.find("tr").each(function () {
                var k = 0;
                $(this).children("th,td").each(function () { k += parseInt($(this).attr("colspan") || "1", 10) || 1; });
                if (k > n) n = k;
            });
            return n || 1;
        };
        // độ rộng cột chung của cả file = bảng nhiều cột nhất (thead có rowspan: dòng đầu chưa đủ cột → lấy max mọi dòng)
        var N = 1;
        $trang.find("table.sll-bang").each(function () { N = Math.max(N, soCot($(this))); });
        var la = function (s) { return /^-?\d+([.,]\d+)?$/.test(s); };
        var o = "";
        var dong = function (strNoiDung, strStyle) {
            o += '<tr><td colspan="' + N + '" style="' + (strStyle || "") + '">' + strNoiDung + '</td></tr>';
        };
        $trang.each(function (iTrang) {
            var $g = $(this);
            if (iTrang > 0) { dong(""); dong(""); }
            var strTieuDe = $.trim($g.find(".sll-tieude").first().text());
            if (strTieuDe) dong(me.esc(strTieuDe), "font-weight:bold;font-size:14pt;text-align:center;height:24pt;");
            $g.find(".sll-meta__dong").each(function () {
                var arr = [];
                $(this).children().each(function () { var t = $.trim($(this).text().replace(/\s+/g, " ")); if (t) arr.push(me.esc(t)); });
                if (!arr.length) { var t = $.trim($(this).text().replace(/\s+/g, " ")); if (t) arr.push(me.esc(t)); }
                if (arr.length) dong(arr.join("&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"), "text-align:center;");
            });
            $g.find("table.sll-bang").each(function () {
                dong("");
                $(this).find("tr").each(function () {
                    var $tr = $(this);
                    var bHl = $tr.hasClass("sll-dong-hl"), bKt = $tr.hasClass("sll-dong-kt");
                    o += "<tr>";
                    $tr.children("th,td").each(function () {
                        var $c = $(this);
                        var bTh = this.tagName === "TH" || $c.closest("tfoot").length > 0;
                        var t = $.trim($c.text().replace(/\s+/g, " "));
                        var st = VIEN + "vertical-align:middle;";
                        if (bTh) st += "font-weight:bold;text-align:center;background:#f3f5fa;white-space:normal;";
                        else if ($c.hasClass("c")) st += "text-align:center;";
                        else if ($c.hasClass("r")) st += "text-align:right;";
                        if ($c.hasClass("b") || bKt) st += "font-weight:bold;";
                        if ($c.hasClass("sll-nghi--k")) st += "color:#b3261e;";
                        if (bHl && !bTh) st += "background:#fff6f6;";
                        if (bKt && !bTh) st += "background:#fffaf0;";
                        if (!la(t)) st += "mso-number-format:'\\@';";
                        var at = "";
                        if ($c.attr("colspan")) at += ' colspan="' + $c.attr("colspan") + '"';
                        if ($c.attr("rowspan")) at += ' rowspan="' + $c.attr("rowspan") + '"';
                        o += "<td" + at + ' style="' + st + '">' + me.esc(t) + "</td>";
                    });
                    o += "</tr>";
                });
            });
            $g.find(".sll-ky > div").each(function () {
                var $b = $(this).children("b");
                dong("");
                dong(me.esc($.trim($b.first().text())), "text-align:right;font-weight:bold;");
                dong(""); dong(""); dong("");
                if ($b.length > 1) dong(me.esc($.trim($b.last().text())), "text-align:right;font-weight:bold;");
            });
        });
        var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
            '<head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>SoLienLac</x:Name>' +
            '<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->' +
            '<style>td{font-family:"Times New Roman";font-size:11pt;}</style></head><body><table>' + o + '</table></body></html>';
        var strTab = $.trim($("#" + $tab.attr("id") + "-tab").text()) || "SoLienLac";
        var strLop = $.trim($("#dropSearch_Lop option:selected").text());
        var bo = function (s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, ""); };
        var strTen = "SoLienLac_" + bo(strTab) + (strLop ? "_" + bo(strLop) : "") + ".xls";
        var blob = new Blob(["﻿", html], { type: "application/vnd.ms-excel;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = strTen;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); $(a).remove(); }, 1000);
    },
    esc: function (s) {
        if (s === null || s === undefined) return "";
        return String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    so: function (v) {
        if (v === null || v === undefined || v === "") return "";
        var n = Number(String(v).replace(",", "."));
        if (isNaN(n)) return this.esc(v);
        return n % 1 === 0 ? String(n) : n.toFixed(1);
    },
    so2: function (v) {
        if (v === null || v === undefined || v === "") return "";
        var n = Number(String(v).replace(",", "."));
        return isNaN(n) ? this.esc(v) : String(Math.round(n * 100) / 100);
    },
    tong: function (arr, f) {
        return arr.reduce(function (s, e) { var n = Number(e[f]); return s + (isNaN(n) ? 0 : n); }, 0);
    },
    chip: function (strText, strLoai) {
        return '<span class="sll-chip' + (strLoai ? ' sll-chip--' + strLoai : '') + '">' + this.esc(strText) + '</span>';
    },
    datChip: function (strTab, strHtml) {
        $("#" + strTab + " .sll-thanh__trai").html(strHtml);
    },
    // Ô "Nhãn: <b class=sll-gt>" trong phần meta của tab: so theo chữ đầu nhãn
    datMeta: function (strTab, oGiaTri) {
        var me = this;
        $("#" + strTab + " .sll-meta span").each(function () {
            var $b = $(this).children("b.sll-gt");
            if (!$b.length) return;
            var strNhan = $.trim($(this).clone().children().remove().end().text()).replace(/:$/, "");
            for (var k in oGiaTri) {
                if (strNhan.indexOf(k) === 0) { $b.html(me.esc(oGiaTri[k])); break; }
            }
        });
    },
    hienKy: function (strTab, strTen) {
        $("#" + strTab + " .sll-ky b:last-child").html(this.esc(strTen || ""));
    },
    thongBaoBang: function (strTable, strMsg) {
        this.thongBaoBangEl($("#" + strTable), strMsg);
    },
    thongBaoBangEl: function ($t, strMsg) {
        var n = 0;
        $t.find("thead tr:first th").each(function () { n += parseInt($(this).attr("colspan") || "1", 10); });
        $t.find("tbody").html('<tr><td colspan="' + (n || 1) + '" class="c sll-trong">' + this.esc(strMsg) + '</td></tr>');
    },
    tenNhaGiao: function (strHP) {
        var arr = [];
        this.dtNhaGiao.forEach(function (e) {
            if ((!strHP || e.DAOTAO_HOCPHAN_ID === strHP) && e.HOTEN && arr.indexOf(e.HOTEN) < 0) arr.push(e.HOTEN);
        });
        return arr.join(", ");
    },
    xoaDuLieu: function (strMsg) {
        var me = this;
        me.xoaTrangThem();
        ["tblDanhSachGV", "tblTheoDoiHocTap", "tblNoiDungGiangDay", "tblBangDiem", "tblTongHop"].forEach(function (t) {
            me.thongBaoBang(t, strMsg);
        });
        ["tabDanhSachGV", "tabTheoDoiHocTap", "tabNoiDungGiangDay", "tabBangDiem", "tabTongHop"].forEach(function (t) {
            me.datChip(t, "");
            me.hienKy(t, "");
        });
        var strLop = me.textCombo("dropSearch_Lop");
        var o = { "Lớp": strLop, "Học kỳ": (me.hk && me.hk.ky) || "", "Năm học": (me.hk && me.hk.nam) || "", "MÔN HỌC": "", "MH/MĐ": "", "Nhà giáo": "", "Tổng số giờ": "" };
        ["tabDanhSachGV", "tabTheoDoiHocTap", "tabNoiDungGiangDay", "tabBangDiem", "tabTongHop"].forEach(function (t) { me.datMeta(t, o); });
    },

    /*------------------------------------------
    --d.3 Danh sách nhà giáo
    -------------------------------------------*/
    genTable_NhaGiao: function (data) {
        var me = this;
        data = data || [];
        var arrGV = [];
        var html = data.map(function (e, i) {
            if (e.GIAOVIEN_ID && arrGV.indexOf(e.GIAOVIEN_ID) < 0) arrGV.push(e.GIAOVIEN_ID);
            return '<tr><td class="c">' + (i + 1) + '</td><td>' + (e.GIAOVIEN_ID ? me.esc(e.HOTEN) : '<i style="color:#94a3b8">Chưa phân công giảng viên</i>') + '</td><td>' + me.esc(e.TENHOCPHAN) +
                '</td><td class="r">' + me.so(e.SOGIO) + '</td></tr>';
        }).join("");
        if (!data.length) { me.thongBaoBang("tblDanhSachGV", "Lớp chưa có lớp học phần trong học kỳ này."); }
        else $("#tblDanhSachGV tbody").html(html);
        me.datChip("tabDanhSachGV", me.chip(arrGV.length + " nhà giáo") + me.chip(me.so(me.tong(data, "SOGIO")) + " giờ"));
        me.datMeta("tabDanhSachGV", { "Lớp": me.textCombo("dropSearch_Lop") });
    },

    /*------------------------------------------
    --d.4 Theo dõi học tập: cột ngày (đã chọn học phần = mọi ngày học theo TKB, chưa chọn = ngày có HSSV nghỉ)
    -------------------------------------------*/
    genTable_TheoDoi: function (d, bTheoHP, aLHP, $trang) {
        var me = this;
        d = d || {};
        var $tbl = $trang ? $trang.find("table.sll-bang") : $("#tblTheoDoiHocTap");
        var dtSV = d.rsSinhVien || [], dtCT = d.rsChiTiet || [], dtNgay = d.rsNgay || [];
        var arrNgay = [];
        if (bTheoHP) {
            arrNgay = dtNgay.map(function (e) { return e.NGAY; });
        } else {
            dtCT.forEach(function (e) { if (arrNgay.indexOf(e.NGAY) < 0) arrNgay.push(e.NGAY); });
            arrNgay.sort(function (a, b) { return a.split("/").reverse().join("") < b.split("/").reverse().join("") ? -1 : 1; });
        }
        var nNgay = Math.max(arrNgay.length, 1);
        var map = {};
        dtCT.forEach(function (e) {
            var k = e.QLSV_NGUOIHOC_ID + "|" + e.NGAY;
            (map[k] = map[k] || []).push(e);
        });
        var thead = '<tr><th rowspan="2" class="w-tt">TT</th><th rowspan="2" class="w-ma">Mã HSSV</th><th rowspan="2" class="w-ten">Họ và tên HSSV</th><th rowspan="2" class="w-lop">Lớp</th><th colspan="' + nNgay +
            '">' + (bTheoHP ? 'Ngày học' : 'Ngày có HSSV nghỉ') + '</th><th colspan="3">Số giờ nghỉ</th></tr><tr>' +
            (arrNgay.length ? arrNgay.map(function (n) { return '<th class="sll-doc"><span>' + me.esc(n) + '</span></th>'; }).join("") : '<th class="sll-doc"><span></span></th>') +
            '<th class="w-so3">P</th><th class="w-so3">K</th><th class="w-so3">Tổng</th></tr>';
        $tbl.find("thead").html(thead);
        if (!dtSV.length) { me.thongBaoBangEl($tbl, "Lớp học phần chưa có HSSV đăng ký."); }
        else {
            $tbl.find("tbody").html(dtSV.map(function (sv, i) {
                var o = '<tr><td class="c">' + (i + 1) + '</td><td class="c">' + me.esc(sv.MASO) + '</td><td>' + me.esc(sv.HOTEN) + '</td><td>' + me.esc(sv.LOPQUANLY) + '</td>';
                if (!arrNgay.length) o += '<td></td>';
                arrNgay.forEach(function (n) {
                    var a = map[sv.QLSV_NGUOIHOC_ID + "|" + n];
                    if (!a) { o += '<td></td>'; return; }
                    var bK = a.some(function (x) { return x.KYHIEU === "K"; });
                    o += '<td class="c sll-nghi sll-nghi--' + (bK ? 'k' : 'p') + '" title="' + me.esc(a.map(function (x) { return x.GHICHU || ""; }).join(" ")) + '">' +
                        a.map(function (x) { return x.KYHIEU + me.so(x.SOGIO); }).join(" ") + '</td>';
                });
                var p = Number(sv.SOGIONGHI_P) || 0, k = Number(sv.SOGIONGHI_K) || 0;
                return o + '<td class="c">' + (p ? me.so(p) : '') + '</td><td class="c">' + (k ? me.so(k) : '') +
                    '</td><td class="c b">' + (p + k ? me.so(p + k) : '') + '</td></tr>';
            }).join(""));
        }
        if ($trang && aLHP) me.datMetaTrang($trang, aLHP);
        else me.datMeta("tabTheoDoiHocTap", { "Lớp": aLHP ? aLHP.MALOP : me.textCombo("dropSearch_Lop") });
        return { nSV: dtSV.length, nNgay: bTheoHP ? dtNgay.length : arrNgay.length, p: me.tong(dtSV, "SOGIONGHI_P"), k: me.tong(dtSV, "SOGIONGHI_K") };
    },

    /*------------------------------------------
    --d.5 Nội dung giảng dạy (buổi học theo TKB + nội dung bài học đã khai)
    -------------------------------------------*/
    genTable_NoiDung: function (data, bTheoHP) {
        var me = this;
        data = data || [];
        var nTong = me.tong(data, "SOGIO"), nCoND = 0;
        var html = data.map(function (e) {
            if (e.NOIDUNG) nCoND++;
            var nd = me.esc(e.NOIDUNG);
            if (!bTheoHP) nd = '<b>' + me.esc(e.TENHOCPHAN) + '</b>' + (nd ? ': ' + nd : '');
            return '<tr><td class="c">' + me.esc(e.NGAYLENLOP) + '</td><td class="c">' + me.so(e.SOGIO) + '</td><td>' + nd +
                '</td><td>' + me.esc(e.GHICHU) + '</td></tr>';
        }).join("");
        if (!data.length) { me.thongBaoBang("tblNoiDungGiangDay", "Chưa có buổi học trong học kỳ."); }
        else $("#tblNoiDungGiangDay tbody").html(html + '<tr><td></td><td class="c b">' + me.so(nTong) + '</td><td></td><td></td></tr>');
        me.datChip("tabNoiDungGiangDay", me.chip(data.length + " buổi") + me.chip(me.so(nTong) + " giờ") + me.chip(nCoND + " buổi đã khai nội dung"));
        me.datMeta("tabNoiDungGiangDay", { "Lớp": me.textCombo("dropSearch_Lop"), "Học kỳ": me.hk.ky, "Năm học": me.hk.nam, "Tổng số giờ": me.so(nTong) });
    },

    /*------------------------------------------
    --d.6 Bảng điểm: cột TX / DK / TB / thi lần 1-2 theo thành phần điểm có dữ liệu
    -------------------------------------------*/
    genTable_BangDiem: function (d) {
        var me = this;
        var $t = $("#tblBangDiem");
        var dtTP = (d && d.rsThanhPhan) || [], dtSV = (d && d.rsSinhVien) || [], dtDiem = (d && d.rsDiem) || [];
        var arrTX = dtTP.filter(function (e) { return e.NHOM === "TX"; });
        var arrDK = dtTP.filter(function (e) { return e.NHOM === "DK"; });
        var aTB = dtTP.filter(function (e) { return e.NHOM === "TB"; })[0];
        var aThi = dtTP.filter(function (e) { return e.NHOM === "THI"; })[0];
        var nTX = Math.max(arrTX.length, 1), nDK = Math.max(arrDK.length, 1);
        var thDoc = function (s, rs) { return '<th' + (rs ? ' rowspan="' + rs + '"' : '') + ' class="sll-doc"><span>' + me.esc(s) + '</span></th>'; };
        var thead = '<tr><th rowspan="3" class="w-tt">TT</th><th rowspan="3" class="w-ten">Họ và tên HSSV</th>' +
            '<th rowspan="2" colspan="' + nTX + '" class="w-tx">Điểm kiểm tra thường xuyên MH/MĐ</th><th colspan="' + nDK + '">Ngày kiểm tra</th>' +
            thDoc("Điểm TB kiểm tra", 3) + '<th colspan="2">Điểm thi kết thúc</th><th colspan="4">Điểm MH/MĐ</th>' + thDoc("Ghi chú", 3) + '</tr><tr>' +
            (arrDK.length ? arrDK.map(function (e) { return thDoc(e.NGAYKIEMTRA || e.KYHIEU); }).join("") : thDoc("")) +
            '<th colspan="2" class="sll-nho">' + me.esc(aThi ? aThi.NGAYKIEMTRA : "") + '</th>' +
            thDoc("Điểm số lần 1", 2) + thDoc("Điểm chữ lần 1", 2) + thDoc("Điểm số lần 2", 2) + thDoc("Điểm chữ lần 2", 2) + '</tr><tr>' +
            (arrTX.length ? arrTX.map(function (e) { return '<th class="w-so3" title="' + me.esc(e.NGAYKIEMTRA) + '">' + me.esc(e.KYHIEU) + '</th>'; }).join("") : '<th class="w-so3"></th>') +
            '<th colspan="' + nDK + '">Điểm kiểm tra định kỳ</th><th class="w-so3">Lần 1</th><th class="w-so3">Lần 2</th></tr>';
        $t.find("thead").html(thead);
        if (!d) {
            me.thongBaoBang("tblBangDiem", "Chọn học phần để xem bảng điểm.");
            me.datChip("tabBangDiem", "");
            return;
        }
        var map = {};
        dtDiem.forEach(function (e) { map[e.QLSV_NGUOIHOC_ID + "|" + e.DIEM_THANHPHANDIEM_ID + "|" + (e.LANTHI || 1)] = e.DIEM; });
        var oChu = {}, nHL = 0;
        var o = function (v, cls) { return '<td class="c' + (cls ? ' ' + cls : '') + '">' + me.so(v) + '</td>'; };
        var html = dtSV.map(function (sv, i) {
            var g = function (tp, lan) { return tp ? map[sv.QLSV_NGUOIHOC_ID + "|" + tp.DIEM_THANHPHANDIEM_ID + "|" + (lan || 1)] : ""; };
            var s = '<tr><td class="c">' + (i + 1) + '</td><td>' + me.esc(sv.HOTEN) + '</td>';
            s += arrTX.length ? arrTX.map(function (tp) { return o(g(tp)); }).join("") : '<td></td>';
            s += arrDK.length ? arrDK.map(function (tp) { return o(g(tp)); }).join("") : '<td></td>';
            s += o(g(aTB)) + o(g(aThi, 1)) + o(g(aThi, 2));
            var chu = sv.DIEMCHU_L2 || sv.DIEMCHU_L1;
            if (chu) { var c = String(chu).charAt(0).toUpperCase(); oChu[c] = (oChu[c] || 0) + 1; if (c === "F") nHL++; }
            var cls = function (x) { return x ? ' sll-chu sll-chu--' + String(x).charAt(0).toLowerCase() : ''; };
            s += o(sv.DIEM_L1, 'b') + '<td class="c b' + cls(sv.DIEMCHU_L1) + '">' + me.esc(sv.DIEMCHU_L1) + '</td>' +
                o(sv.DIEM_L2, 'b') + '<td class="c b' + cls(sv.DIEMCHU_L2) + '">' + me.esc(sv.DIEMCHU_L2) + '</td>' +
                '<td class="c">' + me.esc(sv.GHICHU) + '</td></tr>';
            return s;
        }).join("");
        if (!dtSV.length) me.thongBaoBang("tblBangDiem", "Lớp chưa có HSSV.");
        else $t.find("tbody").html(html);
        var strChip = me.chip(dtSV.length + " HSSV");
        ["A", "B", "C", "D", "F"].forEach(function (c) { if (oChu[c]) strChip += me.chip(c + ": " + oChu[c], c.toLowerCase()); });
        if (nHL) strChip += me.chip("Học lại (HL): " + nHL);
        if (!dtDiem.length) strChip += me.chip("Chưa có điểm thành phần");
        me.datChip("tabBangDiem", strChip);
        me.datMeta("tabBangDiem", { "Lớp": me.textCombo("dropSearch_Lop"), "Học kỳ": me.hk.ky, "Năm học": me.hk.nam });
    },

    /*------------------------------------------
    --d.7 Tổng hợp kết quả học tập, rèn luyện học kỳ
    -------------------------------------------*/
    genTable_TongHop: function (data) {
        var me = this;
        data = data || [];
        var html = data.map(function (e, i) {
            var tb = me.so2(e.DIEMTBTICHLUY_10);
            if (e.DIEMTBTICHLUY_4 !== null && e.DIEMTBTICHLUY_4 !== undefined && e.DIEMTBTICHLUY_4 !== "") tb += (tb ? " / " : "") + me.so2(e.DIEMTBTICHLUY_4);
            var rl = e.XEPLOAIRENLUYEN || "";
            if (e.DIEMRENLUYEN !== null && e.DIEMRENLUYEN !== undefined && e.DIEMRENLUYEN !== "") rl += (rl ? " (" + me.so(e.DIEMRENLUYEN) + ")" : me.so(e.DIEMRENLUYEN));
            var gc = [];
            if (e.DIEMTBHOCKY_10 !== null && e.DIEMTBHOCKY_10 !== undefined && e.DIEMTBHOCKY_10 !== "") gc.push("TB học kỳ: " + me.so2(e.DIEMTBHOCKY_10));
            if (e.SOTCTICHLUY) gc.push("TC tích lũy: " + me.so(e.SOTCTICHLUY));
            return '<tr><td class="c">' + (i + 1) + '</td><td>' + me.esc(e.HOTEN) + '</td><td class="c b">' + tb + '</td><td>' +
                me.esc(e.CANHBAOHOCTAP) + '</td><td class="c">' + me.esc(rl) + '</td><td>' + me.esc(gc.join("; ")) + '</td></tr>';
        }).join("");
        if (!data.length) me.thongBaoBang("tblTongHop", "Lớp chưa có HSSV.");
        else $("#tblTongHop tbody").html(html);
        var nCB = data.filter(function (e) { return e.CANHBAOHOCTAP; }).length;
        me.datChip("tabTongHop", me.chip(data.length + " HSSV") + (nCB ? me.chip(nCB + " cảnh báo học tập", "k") : ""));
        me.datMeta("tabTongHop", { "Lớp": me.textCombo("dropSearch_Lop"), "Học kỳ": me.hk.ky, "Năm học": me.hk.nam });
    }
};
