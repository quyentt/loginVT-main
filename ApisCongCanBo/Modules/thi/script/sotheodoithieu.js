/*----------------------------------------------
--Author: Claude
--Date of created: 13/12/2026 (UTT)
--Note: Sổ theo dõi phân coi thi / chấm thi DST / chấm thi túi — thêm phần "Thiếu phân công":
--      liệt kê danh sách thi (túi bài) chưa phân đủ số cán bộ cần.
--      Dùng chung cho coithi.html (loai COI), chamthi.html (CHAM), chamtui.html (TUI).
--      API: XLHV_AICreate_PhanCongThieu_MH (xulyhocvuapi) — package chỉ đọc AICREATE_THI_PHANCONG_THIEU.
----------------------------------------------*/
function SoTheoDoiThieu(strLoai) { this.strLoai = strLoai || 'COI'; };
SoTheoDoiThieu.prototype = {
    strLoai: 'COI',
    dtThieu: [],
    bDangXem: false,
    iTrang: 1,

    cfg: {
        COI: {
            action: 'XLHV_AICreate_PhanCongThieu_MH/DSA4BRIVKSgkNAIuKBUpKAPP',
            func: 'AICREATE_THI_PHANCONG_THIEU.LayDSThieuCoiThi',
            tieuDe: 'Danh sách thi chưa phân đủ cán bộ coi thi',
            cotGV: 'CB coi thi đã phân',
            ghiChu: 'Tính các danh sách thi có hình thức cần coi thi (Viết, trắc nghiệm...). Hình thức vấn đáp / thực hành / tiểu luận / bài tập lớn không tính.',
            bangGoc: 'tblCoiThi'
        },
        CHAM: {
            action: 'XLHV_AICreate_PhanCongThieu_MH/DSA4BRIVKSgkNAIpICwVKSgP',
            func: 'AICREATE_THI_PHANCONG_THIEU.LayDSThieuChamThi',
            tieuDe: 'Danh sách thi chưa phân đủ cán bộ chấm thi (DST)',
            cotGV: 'CB chấm thi đã phân',
            ghiChu: 'Tính các danh sách thi chấm theo DST (vấn đáp, thực hành, tiểu luận, bài tập lớn, báo cáo). Bài thi viết chấm theo túi — xem ở Sổ theo dõi chấm thi Túi.',
            bangGoc: 'tblChamThi'
        },
        TUI: {
            action: 'XLHV_AICreate_PhanCongThieu_MH/DSA4BRIVKSgkNAIpICwVKSgVNCgP',
            func: 'AICREATE_THI_PHANCONG_THIEU.LayDSThieuChamThiTui',
            tieuDe: 'Túi bài chưa phân đủ cán bộ chấm thi',
            cotGV: 'CB chấm thi đã phân',
            ghiChu: 'Tính các túi bài đã tạo trong đợt phách. Danh sách thi chưa đánh phách / chưa vào túi thì chưa có ở đây.',
            bangGoc: 'tblChamTui'
        }
    },

    init: function () {
        var me = this;
        var c = me.cfg[me.strLoai];
        if (!c || $("#btnSearchThieu").length) return;
        me.genGiaoDien(c);

        $("#btnSearchThieu").click(function () {
            me.getList_Thieu();
        });
        $("#btnSearch").click(function () {
            me.anThieu();
        });
        $("#btnXuatExcel_Thieu").click(function () {
            me.xuatExcel();
        });
        $("#dropThieu_PageSize").change(function () {
            me.iTrang = 1;
            me.renderTrang();
        });
        $("#zoneThieuPhanCong").on("click", ".stdt-pager [data-trang]", function (e) {
            e.preventDefault();
            var t = parseInt($(this).attr("data-trang"), 10);
            if (!t || $(this).closest("li").hasClass("disabled") || $(this).closest("li").hasClass("active")) return;
            me.iTrang = t;
            me.renderTrang();
            var top = $("#zoneThieuPhanCong").offset();
            if (top) $("html, body").animate({ scrollTop: Math.max(top.top - 70, 0) }, 150);
        });
        $("#txtSearch").keypress(function (e) {
            if (e.which === 13 && me.bDangXem) {
                setTimeout(function () { me.getList_Thieu(); }, 0);
            }
        });
    },

    genGiaoDien: function (c) {
        var me = this;
        var htmlNut = ''
            + '<select id="dropSearch_SoCanBo" class="form-select ms-3" style="width:auto;min-width:118px" title="Số cán bộ cần phân cho mỗi ' + (me.strLoai === 'TUI' ? 'túi bài' : 'danh sách thi') + '">'
            + '<option value="1">Cần 1 CB</option><option value="2" selected>Cần 2 CB</option><option value="3">Cần 3 CB</option><option value="4">Cần 4 CB</option>'
            + '</select>'
            + '<div id="btnSearchThieu" class="btn btn-warning ms-2 text-nowrap" title="' + me.escapeHtml(c.tieuDe) + '"><i class="fal fa-exclamation-triangle me-2"></i>Thiếu phân công</div>';
        $("#btnSearch").after(htmlNut);
        // Ô chứa nút đang là col-lg-2 / col-lg-3 -> co theo nội dung để các nút nằm một hàng
        $("#btnSearch").parent().removeClass("col-lg-2 col-lg-3").addClass("col-lg-auto align-items-start");

        var cot = me.strLoai === 'TUI'
            ? ['Đợt thi', 'Đợt phách', 'Túi bài', 'Mã học phần', 'Tên học phần', 'Danh sách thi', 'Ngày thi', 'Số bài']
            : ['Đợt thi', 'Khóa', 'Danh sách thi', 'Mã học phần', 'Tên học phần', 'Hình thức thi', 'Ngày thi', 'Ca thi', 'Phòng thi', 'Số SV'];
        var th = '<th class="text-center td-fix w-50px">STT</th>';
        cot.forEach(function (x) { th += '<th class="text-center">' + x + '</th>'; });
        th += '<th class="text-center">Đã phân</th><th class="text-center">Cần</th><th class="text-center">Thiếu</th><th class="text-center">' + c.cotGV + '</th>';

        var html = ''
            + '<div id="zoneThieuPhanCong" class="container-fluid px-20" style="display:none">'
            + '  <div class="d-flex align-items-center flex-wrap gap-2 mb-2">'
            + '    <h5 class="mb-0 fw-bold" style="color:#1f3c88"><i class="fal fa-exclamation-triangle me-2 text-warning"></i>' + c.tieuDe + '</h5>'
            + '    <span id="lblThieu_TomTat" class="ms-2 text-muted"></span>'
            + '    <div id="btnXuatExcel_Thieu" class="btn btn-outline-success btn-sm ms-auto"><i class="fal fa-file-excel me-1"></i>Xuất Excel</div>'
            + '  </div>'
            + '  <div class="small text-muted mb-2"><i class="fal fa-info-circle me-1"></i>' + c.ghiChu + ' Bộ lọc dùng chung với ô tìm kiếm phía trên.</div>'
            + '  <div class="d-flex align-items-center flex-wrap gap-2 mb-2 stdt-pager-top">'
            + '    <span class="text-muted">Hiển thị</span>'
            + '    <select id="dropThieu_PageSize" class="form-select form-select-sm" style="width:auto">'
            + '      <option value="10">10</option><option value="25" selected>25</option><option value="50">50</option><option value="100">100</option><option value="0">Tất cả</option>'
            + '    </select>'
            + '    <span class="text-muted">dòng / trang</span>'
            + '    <div class="ms-auto stdt-pager"></div>'
            + '  </div>'
            + '  <table class="table transcrip-table tabs-scores h-auto table-bordered table-noborder" id="tblThieuPhanCong">'
            + '    <thead><tr>' + th + '</tr></thead><tbody></tbody>'
            + '  </table>'
            + '  <div class="d-flex align-items-center flex-wrap gap-2 mb-3">'
            + '    <span id="lblThieu_TrangInfo" class="text-muted small"></span>'
            + '    <div class="ms-auto stdt-pager"></div>'
            + '  </div>'
            + '  <table id="tblThieuPhanCong_Xuat" style="display:none"><thead><tr>' + th + '</tr></thead><tbody></tbody></table>'
            + '</div>';
        var bang = $("#" + c.bangGoc);
        me.zoneGoc = bang.closest(".container-fluid");
        me.zoneGoc.after(html);
    },

    anThieu: function () {
        var me = this;
        me.bDangXem = false;
        $("#zoneThieuPhanCong").hide();
        if (me.zoneGoc) me.zoneGoc.show();
    },

    getList_Thieu: function () {
        var me = this;
        var c = me.cfg[me.strLoai];
        var obj_save = {
            'action': c.action,
            'func': c.func,
            'iM': edu.system.iM,
            'strTuKhoa': edu.system.getValById('txtSearch'),
            'strDaoTao_ThoiGianDaoTao_Id': edu.system.getValById('dropSearch_ThoiGian'),
            'strThi_DotThi_Id': edu.system.getValById('dropSearch_DotThi'),
            'strDaoTao_HocPhan_Id': edu.system.getValById('dropSearch_HocPhan'),
            'strSoCanBoCan': edu.system.getValById('dropSearch_SoCanBo') || '2',
            'strNguoiThucHien_Id': edu.system.userId,
        };
        if (me.strLoai === 'TUI') {
            obj_save['strThi_DotPhach_Id'] = edu.system.getValById('dropSearch_DotPhach');
        } else {
            obj_save['strThi_HinhThucThi_Id'] = edu.system.getValById('dropSearch_HinhThuc');
            obj_save['strTKB_PhongThi_Id'] = edu.system.getValById('dropSearch_PhongThi');
            obj_save['strNgayThi'] = edu.system.getValById('dropSearch_NgayThi');
        }
        if (!obj_save.strDaoTao_ThoiGianDaoTao_Id && !obj_save.strThi_DotThi_Id) {
            edu.system.alert('Vui lòng chọn học kỳ (thời gian) hoặc đợt thi trước khi xem thiếu phân công.', 'w');
            return;
        }
        me.bDangXem = true;
        if (me.zoneGoc) me.zoneGoc.hide();
        $("#zoneThieuPhanCong").show();
        $("#tblThieuPhanCong tbody").html('<tr><td colspan="20" class="text-center text-muted py-4"><i class="fal fa-spinner fa-spin me-2"></i>Đang tải dữ liệu...</td></tr>');
        $("#lblThieu_TomTat").html('');
        edu.system.makeRequest({
            success: function (data) {
                if (data.Success) {
                    me.dtThieu = data.Data || [];
                    me.genTable_Thieu(me.dtThieu);
                } else {
                    me.dtThieu = [];
                    $("#tblThieuPhanCong tbody").html('');
                    edu.system.alert(c.func + ': ' + data.Message, 'w');
                }
            },
            error: function (er) {
                $("#tblThieuPhanCong tbody").html('');
                edu.system.alert(c.func + ' (er): ' + JSON.stringify(er), 'w');
            },
            type: 'POST',
            action: obj_save.action,
            contentType: true,
            data: obj_save,
            fakedb: []
        }, false, false, false, null);
    },

    genTable_Thieu: function (data) {
        var me = this;
        me.dtThieu = data || [];
        me.iTrang = 1;
        var tongThieu = 0, chuaPhan = 0;
        me.dtThieu.forEach(function (r) {
            tongThieu += parseInt(r.SOTHIEU, 10) || 0;
            if ((parseInt(r.SODAPHAN, 10) || 0) === 0) chuaPhan++;
        });
        var donVi = me.strLoai === 'TUI' ? 'túi bài' : 'danh sách thi';
        $("#lblThieu_TomTat").html(me.dtThieu.length
            ? '<b>' + me.dtThieu.length + '</b> ' + donVi + ' thiếu (<b class="text-danger">' + chuaPhan + '</b> chưa phân ai), tổng thiếu <b>' + tongThieu + '</b> lượt cán bộ'
            : '');
        me.renderTrang();
    },

    rowHtml: function (r, i) {
        var me = this;
        var e = function (v) { return me.escapeHtml(v); };
        var daPhan = parseInt(r.SODAPHAN, 10) || 0;
        var thieu = parseInt(r.SOTHIEU, 10) || 0;
        var mau = daPhan === 0 ? 'bg-danger' : 'bg-warning text-dark';
        var html = '<tr><td class="text-center">' + (i + 1) + '</td>';
        if (me.strLoai === 'TUI') {
            html += '<td>' + e(r.THI_DOTTHI_TEN) + '</td>'
                + '<td>' + e(r.THI_DOTPHACH_TEN) + '</td>'
                + '<td>' + e(r.THI_TUIBAI_TEN) + '</td>'
                + '<td class="text-center">' + e(r.DAOTAO_HOCPHAN_MA) + '</td>'
                + '<td>' + e(r.DAOTAO_HOCPHAN_TEN) + '</td>'
                + '<td>' + e(r.THI_DANHSACHTHI_TEN) + '</td>'
                + '<td class="text-center">' + e(r.NGAYTHI) + '</td>'
                + '<td class="text-center">' + e(r.SOBAI) + '</td>';
        } else {
            html += '<td>' + e(r.THI_DOTTHI_TEN) + '</td>'
                + '<td class="text-center">' + e(r.DAOTAO_KHOADAOTAO_TEN) + '</td>'
                + '<td>' + e(r.THI_DANHSACHTHI_TEN) + '</td>'
                + '<td class="text-center">' + e(r.DAOTAO_HOCPHAN_MA) + '</td>'
                + '<td>' + e(r.DAOTAO_HOCPHAN_TEN) + '</td>'
                + '<td class="text-center">' + e(r.THI_HINHTHUCTHI_TEN) + '</td>'
                + '<td class="text-center">' + e(r.NGAYTHI) + '</td>'
                + '<td class="text-center">' + e(r.THI_CATHI_TEN) + '</td>'
                + '<td class="text-center">' + e(r.TKB_PHONGHOC_TEN) + '</td>'
                + '<td class="text-center">' + e(r.SOSV) + '</td>';
        }
        html += '<td class="text-center">' + daPhan + '</td>'
            + '<td class="text-center">' + e(r.SOCANPHAN) + '</td>'
            + '<td class="text-center"><span class="badge ' + mau + '" style="font-size:13px">' + thieu + '</span></td>'
            + '<td>' + (r.DSGIANGVIENDAPHAN ? e(r.DSGIANGVIENDAPHAN) : '<i class="text-muted">Chưa phân</i>') + '</td>'
            + '</tr>';
        return html;
    },

    renderTrang: function () {
        var me = this;
        var data = me.dtThieu || [];
        var tong = data.length;
        var size = parseInt($("#dropThieu_PageSize").val(), 10) || 0;
        var soTrang = size > 0 ? Math.max(Math.ceil(tong / size), 1) : 1;
        if (me.iTrang > soTrang) me.iTrang = soTrang;
        if (me.iTrang < 1) me.iTrang = 1;
        var tu = size > 0 ? (me.iTrang - 1) * size : 0;
        var den = size > 0 ? Math.min(tu + size, tong) : tong;

        var html = '';
        for (var i = tu; i < den; i++) html += me.rowHtml(data[i], i);
        if (!tong) {
            html = '<tr><td colspan="20" class="text-center py-4" style="color:#198754"><i class="fal fa-check-circle me-2"></i>Không có ' + (me.strLoai === 'TUI' ? 'túi bài' : 'danh sách thi') + ' nào thiếu phân công theo điều kiện đã chọn.</td></tr>';
        }
        $("#tblThieuPhanCong tbody").html(html);
        $("#lblThieu_TrangInfo").html(tong ? ((tu + 1) + ' đến ' + den + ' trong ' + tong + ' dữ liệu' + (soTrang > 1 ? ' — trang ' + me.iTrang + '/' + soTrang : '')) : '');
        $("#zoneThieuPhanCong .stdt-pager").html(me.pagerHtml(me.iTrang, soTrang));
    },

    pagerHtml: function (trang, soTrang) {
        if (soTrang <= 1) return '';
        var li = function (t, nhan, dk, tieuDe) {
            var cls = 'page-item' + (dk === 'active' ? ' active' : '') + (dk === 'disabled' ? ' disabled' : '');
            return '<li class="' + cls + '"><a class="page-link" href="#" data-trang="' + t + '"' + (tieuDe ? ' title="' + tieuDe + '"' : '') + '>' + nhan + '</a></li>';
        };
        var ds = [];
        var them = function (t) { if (ds.indexOf(t) < 0 && t >= 1 && t <= soTrang) ds.push(t); };
        them(1); them(2);
        for (var k = trang - 2; k <= trang + 2; k++) them(k);
        them(soTrang - 1); them(soTrang);
        ds.sort(function (a, b) { return a - b; });
        var h = '<ul class="pagination pagination-sm mb-0">';
        h += li(1, '&laquo;', trang === 1 ? 'disabled' : '', 'Trang đầu');
        h += li(trang - 1, '&lsaquo;', trang === 1 ? 'disabled' : '', 'Trang trước');
        var truoc = 0;
        ds.forEach(function (t) {
            if (truoc && t - truoc > 1) h += '<li class="page-item disabled"><span class="page-link">…</span></li>';
            h += li(t, t, t === trang ? 'active' : '');
            truoc = t;
        });
        h += li(trang + 1, '&rsaquo;', trang === soTrang ? 'disabled' : '', 'Trang sau');
        h += li(soTrang, '&raquo;', trang === soTrang ? 'disabled' : '', 'Trang cuối');
        return h + '</ul>';
    },

    xuatExcel: function () {
        var me = this;
        if (!me.dtThieu || !me.dtThieu.length) {
            edu.system.alert('Chưa có dữ liệu thiếu phân công để xuất.', 'w');
            return;
        }
        var c = me.cfg[me.strLoai];
        var html = '';
        me.dtThieu.forEach(function (r, i) { html += me.rowHtml(r, i); });
        $("#tblThieuPhanCong_Xuat tbody").html(html);
        me._ensureExporter(function (exp) {
            exp.exportTable("tblThieuPhanCong_Xuat", {
                fileName: (me.strLoai === 'COI' ? 'ThieuPhanCoiThi' : me.strLoai === 'CHAM' ? 'ThieuPhanChamThiDST' : 'ThieuPhanChamThiTui'),
                title: c.tieuDe.toUpperCase(),
                subTitles: [$("#lblThieu_TomTat").text()]
            });
        });
    },

    _ensureExporter: function (cb) {
        var ready = function () { return !!(window.edu && edu.exporter && typeof edu.exporter.exportTable === "function"); };
        var dangKy = function () { if (!ready() && typeof window.exportexcel === "function" && window.exportexcelApi) edu.exporter = new window.exportexcel(); };
        dangKy();
        if (ready()) { cb(edu.exporter); return; }
        if (!window.__stdtNapExporter) {
            window.__stdtNapExporter = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "Corei/exportexcel.js?v=1.9.4.0";
                s.onload = function () { resolve(); };
                s.onerror = function () { window.__stdtNapExporter = null; reject(new Error("không tải được Corei/exportexcel.js")); };
                document.head.appendChild(s);
            });
        }
        window.__stdtNapExporter.then(function () {
            dangKy();
            if (!ready()) throw new Error("Corei/exportexcel.js không đăng ký được edu.exporter");
            cb(edu.exporter);
        }).then(null, function (ex) {
            edu.system.alert("Chưa dùng được Xuất Excel: " + ex.message, "w");
        });
    },

    escapeHtml: function (v) {
        if (v === null || v === undefined) return '';
        return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
};
