/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Ham dung chung module Giam sat thi (API TP_GiamSatThi_MH, package PKG_THI_GIAMSAT)
----------------------------------------------*/
var GSThi = GSThi || {};

// Nap CSS dung chung (the <link> trong fragment khong duoc framework them tien to thu muc ung dung)
(function () {
    var v = '1.0.1.29';
    if (document.getElementById('gsThiCss_' + v.replace(/\./g, ''))) return;
    $('link[id^="gsThiCss_"]').remove();
    $('<link rel="stylesheet" id="gsThiCss_' + v.replace(/\./g, '') + '" href="ApisGiamSatThi/modules/giamsat/css/giamsat.css?v=' + v + '" />').appendTo('head');
})();

GSThi.A = {
    LayDSDotThi: 'TP_GiamSatThi_MH/DSA4BRIFLjUVKSgP',
    LayDSCaThi: 'TP_GiamSatThi_MH/DSA4BRICIBUpKAPP',
    LayDSPhongThi: 'TP_GiamSatThi_MH/DSA4BRIRKS4vJhUpKAPP',
    LayTTPhongThi: 'TP_GiamSatThi_MH/DSA4FRURKS4vJhUpKAPP',
    LayDSKhaoSat_SV_TheoPhong: 'TP_GiamSatThi_MH/DSA4BRIKKSAuEiA1HhIXHhUpJC4RKS4vJgPP',
    KiemTraKhaoSatBatBuoc: 'TP_GiamSatThi_MH/CigkLBUzIAopIC4SIDUDIDUDNC4i',
    LayTTKhaoSatCanTraLoi: 'TP_GiamSatThi_MH/DSA4FRUKKSAuEiA1AiAvFTMgDS4o',
    LayThongKeGiamSat: 'TP_GiamSatThi_MH/DSA4FSkuLyYKJAYoICwSIDUP',
    Them_Thi_GiamSat_BienBan: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4DKCQvAyAv',
    Sua_Thi_GiamSat_BienBan: 'TP_GiamSatThi_MH/EjQgHhUpKB4GKCAsEiA1HgMoJC8DIC8P',
    Xoa_Thi_GiamSat_BienBan: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HgMoJC8DIC8P',
    Them_Thi_GiamSat_ViPhamCBCT: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4XKBEpICwCAwIV',
    Xoa_Thi_GiamSat_ViPhamCBCT: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HhcoESkgLAIDAhUP',
    LayDSViPhamSV_TheoPhong: 'TP_GiamSatThi_MH/DSA4BRIXKBEpICwSFx4VKSQuESkuLyYP',
    Them_Thi_GiamSat_ViPhamSV: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4XKBEpICwSFwPP',
    Xoa_Thi_GiamSat_ViPhamSV: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HhcoESkgLBIX',
    LayThongKeViPhamSV: 'TP_GiamSatThi_MH/DSA4FSkuLyYKJBcoESkgLBIX',
    ChonNgauNhien_KhaoSat_SV: 'TP_GiamSatThi_MH/AikuLw8mIDQPKSgkLx4KKSAuEiA1HhIX',
    Them_Thi_GiamSat_KhaoSat_SV: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4KKSAuEiA1HhIX',
    Xoa_Thi_GiamSat_KhaoSat_SV: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HgopIC4SIDUeEhcP',
    TraLoi_KhaoSat_CauHoi: 'TP_GiamSatThi_MH/FTMgDS4oHgopIC4SIDUeAiA0CS4o',
    HoanThanh_KhaoSat: 'TP_GiamSatThi_MH/CS4gLxUpIC8pHgopIC4SIDUP',
    LayDSMauKhaoSat: 'TP_GiamSatThi_MH/DSA4BRIMIDQKKSAuEiA1',
    LayDSCauHoi_KS_Mau: 'TP_GiamSatThi_MH/DSA4BRICIDQJLigeChIeDCA0',
    LayDSKetQuaKhaoSat: 'TP_GiamSatThi_MH/DSA4BRIKJDUQNCAKKSAuEiA1',
    LayChiTietPhieuKhaoSat: 'TP_GiamSatThi_MH/DSA4AikoFSgkNREpKCQ0CikgLhIgNQPP',
    LayBaoCaoKhaoSat: 'TP_GiamSatThi_MH/DSA4AyAuAiAuCikgLhIgNQPP',
    LayCauHinhKhaoSat: 'TP_GiamSatThi_MH/DSA4AiA0CSgvKQopIC4SIDUP',
    Them_Thi_GiamSat_KS_Mau: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4KEh4MIDQP',
    Sua_Thi_GiamSat_KS_Mau: 'TP_GiamSatThi_MH/EjQgHhUpKB4GKCAsEiA1HgoSHgwgNAPP',
    Xoa_Thi_GiamSat_KS_Mau: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HgoSHgwgNAPP',
    Gan_Thi_GiamSat_KS_Mau_DotThi: 'TP_GiamSatThi_MH/BiAvHhUpKB4GKCAsEiA1HgoSHgwgNB4FLjUVKSgP',
    Them_Thi_GiamSat_KS_CauHoi: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4KEh4CIDQJLigP',
    Sua_Thi_GiamSat_KS_CauHoi: 'TP_GiamSatThi_MH/EjQgHhUpKB4GKCAsEiA1HgoSHgIgNAkuKAPP',
    DoiThuTu_Thi_GiamSat_KS_CauHoi: 'TP_GiamSatThi_MH/BS4oFSk0FTQeFSkoHgYoICwSIDUeChIeAiA0CS4o',
    Xoa_Thi_GiamSat_KS_CauHoi: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HgoSHgIgNAkuKAPP',
    Luu_CauHinhKhaoSat: 'TP_GiamSatThi_MH/DTQ0HgIgNAkoLykKKSAuEiA1',
    LayTTQuyenGiamSat: 'TP_GiamSatThi_MH/DSA4FRUQNDgkLwYoICwSIDUP',
    LayDSPhanCongGiamSat: 'TP_GiamSatThi_MH/DSA4BRIRKSAvAi4vJgYoICwSIDUP',
    TimCanBo_GiamSat: 'TP_GiamSatThi_MH/FSgsAiAvAy4eBiggLBIgNQPP',
    Them_Thi_GiamSat_PhanCong: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4RKSAvAi4vJgPP',
    Xoa_Thi_GiamSat_PhanCong: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HhEpIC8CLi8m'
};

/*------------------------------------------
--Discription: Quyen 2 cap (PKG_THI_GIAMSAT.LayTTQuyenGiamSat)
--  LAQUANLY = 1: can bo phong khao thi (moi dot, phan cong, mau phieu)
--  LAQUANLY = 0: can bo duoc phan cong theo dot (SODOT, DSDOTTHI)
-------------------------------------------*/
GSThi.quyen = null;
GSThi._choQuyen = null; // nap lai moi lan mo trang (file nay chay lai khi nap fragment)
GSThi.layQuyen = function (cb) {
    if (GSThi.quyen) { if (typeof cb === "function") cb(GSThi.quyen); return; }
    if (GSThi._choQuyen) { GSThi._choQuyen.push(cb); return; }
    GSThi._choQuyen = [cb];
    var xong = function (q) {
        GSThi.quyen = q;
        var a = GSThi._choQuyen || []; GSThi._choQuyen = null;
        a.forEach(function (f) { if (typeof f === "function") f(q); });
    };
    GSThi.goi('LayTTQuyenGiamSat', {}, function (dt) {
        var r = (Array.isArray(dt) ? dt[0] : dt) || {};
        xong({ laQuanLy: r.LAQUANLY == 1, soDot: parseInt(r.SODOT, 10) || 0, dsDot: r.DSDOTTHI || '' });
    }, function () {
        // API chua co ham (chua cap nhat) -> giu nhu cu, khong chan
        xong({ laQuanLy: true, soDot: 0, dsDot: '', loi: true });
    });
};

// Dai thong bao pham vi cho can bo khong phai phong khao thi (chen vao dau trang)
GSThi.hienPhamVi = function (strTrang_Id) {
    GSThi.layQuyen(function (q) {
        var $t = $("#" + strTrang_Id);
        $t.find(".gs-phamvi").remove();
        if (q.laQuanLy) return;
        var html = q.soDot
            ? '<i class="fa fa-user-circle-o"></i><div><b>Bạn được phân công giám sát ' + q.soDot + ' đợt thi</b><span>' + GSThi.esc(q.dsDot) + '</span><small>Danh sách và thống kê chỉ gồm các đợt này.</small></div>'
            : '<i class="fa fa-lock"></i><div><b>Bạn chưa được phân công giám sát đợt thi nào</b><small>Liên hệ phòng khảo thí để được phân công.</small></div>';
        $('<div class="gs-phamvi' + (q.soDot ? '' : ' trong') + '" role="status"></div>').html(html).insertAfter($t.children(".gs-dau").first());
    });
};

/*------------------------------------------
--Discription: Goi API (_MH All Post). cb(data.Data, data); cbErr(message) neu co
-------------------------------------------*/
// API nhieu ref cursor tra key dang rsXxxOUTRefCur -> them key rsXxx
GSThi.chuanHoa = function (d) {
    if (d && typeof d === 'object' && !Array.isArray(d)) {
        Object.keys(d).forEach(function (k) {
            var m = k.match(/^(.*?)(OUT)?RefCur$/i);
            if (m && m[1] && d[m[1]] === undefined) d[m[1]] = d[k];
        });
    }
    return d;
};

GSThi.goi = function (strFunc, objData, cb, cbErr) {
    var obj = $.extend({
        'action': GSThi.A[strFunc],
        'func': 'PKG_THI_GIAMSAT.' + strFunc,
        'iM': edu.system.iM,
        'strNguoiThucHien_Id': edu.system.userId
    }, objData || {});
    edu.system.makeRequest({
        success: function (data) {
            if (data.Success) {
                if (typeof cb === "function") cb(GSThi.chuanHoa(data.Data), data);
            }
            else if (typeof cbErr === "function") {
                cbErr(data.Message);
            }
            else {
                edu.system.alert(GSThi.loi(data.Message), "w");
            }
        },
        error: function (er) {
            if (typeof cbErr === "function") cbErr(JSON.stringify(er));
            else edu.system.alert(obj.func + " (er): " + JSON.stringify(er), "w");
        },
        type: 'POST',
        action: obj.action,
        contentType: true,
        data: obj,
        fakedb: []
    }, false, false, false, null);
};

// Thong bao loi tu package (khong dau) -> de doc
GSThi.loi = function (s) {
    var map = {
        'Vui long chon dot thi hoac ngay thi': 'Vui lòng chọn đợt thi hoặc ngày thi.',
        'Vui long chon tinh trang phong thi': 'Vui lòng chọn tình trạng phòng thi.',
        'Chi nguoi lap bien ban moi duoc sua': 'Chỉ người lập biên bản mới được sửa.',
        'Chi nguoi lap bien ban moi duoc xoa': 'Chỉ người lập biên bản mới được xóa.',
        'Chi nguoi lap bien ban moi duoc ghi vi pham': 'Chỉ người lập biên bản mới được ghi vi phạm.',
        'Vi pham nay da duoc ghi': 'Vi phạm này đã được ghi.',
        'Sinh vien da tra loi khao sat, khong xoa duoc': 'Sinh viên đã trả lời khảo sát, không xóa được.',
        'Vui long chon ngay thi hoac phong thi': 'Vui lòng chọn ngày thi hoặc phòng thi.',
        'Vui long chon dot thi hoac tu ngay': 'Vui lòng chọn đợt thi hoặc từ ngày.',
        'Vui long nhap ten mau phieu': 'Vui lòng nhập tên mẫu phiếu.',
        'Vui long nhap noi dung cau hoi': 'Vui lòng nhập nội dung câu hỏi.',
        'Loai cau hoi khong HOP LE': 'Loại câu hỏi không hợp lệ.',
        'Mau phieu khong ton tai': 'Mẫu phiếu không tồn tại.',
        'Du lieu khong ton tai': 'Dữ liệu không tồn tại (có thể đã bị xóa).',
        'Ban khong duoc phan cong giam sat dot thi cua phong nay': 'Bạn không được phân công giám sát đợt thi của phòng này.',
        'Chi can bo phong khao thi duoc sua mau phieu / cau hinh': 'Chỉ cán bộ phòng khảo thí được sửa mẫu phiếu / cấu hình khảo sát.',
        'Chi can bo phong khao thi duoc phan cong giam sat': 'Chỉ cán bộ phòng khảo thí được phân công giám sát.',
        'Chi can bo phong khao thi duoc xem phan cong giam sat': 'Chỉ cán bộ phòng khảo thí được xem phân công giám sát.',
        'Chi can bo phong khao thi duoc xoa phan cong giam sat': 'Chỉ cán bộ phòng khảo thí được xóa phân công.',
        'Khong the tu xoa quyen phong khao thi cua chinh minh': 'Không thể tự xóa quyền phòng khảo thí của chính mình.',
        'Chua chon can bo': 'Chưa chọn cán bộ.',
        'Chua chon dot thi': 'Chưa chọn đợt thi.'
    };
    if (map[s]) return map[s];
    var m = /^Mau da dung cho (\d+) phieu khao sat/.exec(s || '');
    if (m) return 'Mẫu đã dùng cho ' + m[1] + ' phiếu khảo sát nên không xóa được — hãy chuyển sang "Ngừng dùng".';
    m = /^Cau hoi da co (\d+) cau tra loi, khong doi loai/.exec(s || '');
    if (m) return 'Câu hỏi đã có ' + m[1] + ' câu trả lời nên không đổi loại câu hỏi được (vẫn sửa được nội dung).';
    return s;
};

GSThi.esc = function (s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
};

GSThi.homNay = function () {
    var d = new Date();
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
};

GSThi.ngayLech = function (n) {
    var d = new Date(); d.setDate(d.getDate() + (n || 0));
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
};

// Chu cai dau ten (avatar): "Nguyen Thi Thom" -> "TT"
GSThi.vietTat = function (s) {
    var a = $.trim(s || '').split(/\s+/);
    if (!a[0]) return '?';
    return ((a.length > 1 ? a[a.length - 2].charAt(0) : '') + a[a.length - 1].charAt(0)).toUpperCase();
};

GSThi.trong = function (strIcon, strTieuDe, strMoTa) {
    return '<div class="gs-trong"><i class="fa ' + strIcon + '"></i><b>' + GSThi.esc(strTieuDe) + '</b>' + GSThi.esc(strMoTa || '') + '</div>';
};

GSThi.ngayHopLe = function (s) {
    return !s || /^\d{2}\/\d{2}\/\d{4}$/.test(s);
};

GSThi.genOpt = function (strSelect_Id, data, strId, fnText, strTitle) {
    var html = strTitle ? '<option value="">' + GSThi.esc(strTitle) + '</option>' : '';
    (data || []).forEach(function (e) {
        html += '<option value="' + GSThi.esc(e[strId]) + '">' + GSThi.esc(fnText(e)) + '</option>';
    });
    $("#" + strSelect_Id).html(html);
};

/*------------------------------------------
--Discription: Combo dot thi / ca thi
-------------------------------------------*/
GSThi.boDau = function (s) {
    return (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
};

GSThi.loadDotThi = function (strSelect_Id, cb, strTitle) {
    var $sel = $("#" + strSelect_Id);
    GSThi.goi('LayDSDotThi', {}, function (dt) {
        dt = dt || [];
        var html = '<option value="">' + GSThi.esc(strTitle === undefined ? '-- Tất cả đợt thi --' : strTitle) + '</option>';
        dt.forEach(function (e) {
            html += '<option value="' + GSThi.esc(e.ID) + '" data-dang="' + (e.DANGDIENRA == 1 ? 1 : 0) + '" data-ngay="'
                + GSThi.esc(e.NGAYBATDAU ? e.NGAYBATDAU + ' – ' + (e.NGAYKETTHUC || '') : '') + '">' + GSThi.esc(e.TENDOTTHI) + '</option>';
        });
        $sel.html(html);
        GSThi.chonTimKiem($sel, 'Gõ tên đợt thi để tìm (không cần dấu)…');
        if (typeof cb === "function") cb(dt);
        $sel.trigger('change.select2');
    });
};

/*------------------------------------------
--Discription: Select2 co o tim kiem (khong dau), dong co ngay + nhan dang dien ra
-------------------------------------------*/
GSThi.chonTimKiem = function ($sel, strGoiY) {
    if (!$.fn.select2) return;
    if ($sel.hasClass('select2-hidden-accessible')) $sel.select2('destroy');
    var fnDong = function (o, bChon) {
        if (!o.id) return $('<span class="gs-s2-trong">' + GSThi.esc(o.text) + '</span>');
        var $o = $(o.element), dang = $o.attr('data-dang') == 1, ngay = $o.attr('data-ngay') || '';
        if (bChon) return $('<span class="gs-s2-chon">' + (dang ? '<i class="gs-s2-cham"></i>' : '') + GSThi.esc(o.text) + '</span>');
        return $('<div class="gs-s2-dong"><div class="gs-s2-ten">' + GSThi.esc(o.text) + '</div><div class="gs-s2-phu">'
            + (ngay ? '<span><i class="fa fa-calendar-o"></i> ' + GSThi.esc(ngay) + '</span>' : '')
            + (dang ? '<span class="gs-s2-nhan">Đang diễn ra</span>' : '') + '</div></div>');
    };
    $sel.select2({
        width: '100%',
        dropdownParent: $sel.closest('.modal-content').length ? $sel.closest('.modal-content') : $(document.body),
        language: { noResults: function () { return 'Không tìm thấy đợt thi phù hợp'; }, searching: function () { return 'Đang tìm…'; } },
        templateResult: function (o) { return fnDong(o, false); },
        templateSelection: function (o) { return fnDong(o, true); },
        matcher: function (params, o) {
            var q = GSThi.boDau($.trim(params.term || ''));
            if (!q) return o;
            var s = GSThi.boDau(o.text + ' ' + ($(o.element).attr('data-ngay') || ''));
            return q.split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; }) ? o : null;
        }
    });
    $sel.off('select2:open.gs').on('select2:open.gs', function () {
        setTimeout(function () {
            var s2 = $sel.data('select2');
            if (s2 && s2.$dropdown) s2.$dropdown.find('.select2-dropdown').addClass('gs-s2-dd');
            var $o = $('.select2-container--open .select2-search__field');
            $o.attr('placeholder', strGoiY || 'Tìm…');
            if ($o[0]) $o[0].focus();
        }, 0);
    });
};

// Thong tin dau bien ban (UTT)
GSThi.tenTruong = 'TRƯỜNG ĐẠI HỌC CÔNG NGHỆ GIAO THÔNG VẬN TẢI';
GSThi.tenDonVi = 'BAN GIÁM SÁT THI';
GSThi.diaDanh = 'Hà Nội';

// Hop xac nhan: dong hop roi moi chay fn (tranh bam Dong y nhieu lan, thong bao bi chen vao hop cu)
GSThi.xacNhan = function (strNoiDung, fn) {
    edu.system.confirm(strNoiDung);
    $("#btnYes").off("click").one("click", function () {
        $("#btnYes").prop("disabled", true).hide();
        var $m = $("#myModalAlert");
        var chay = function () {
            if ($(".modal.show, .modal.in").length) $("body").addClass("modal-open");
            fn();
        };
        if ($m.length && ($m.hasClass("show") || $m.hasClass("in"))) { $m.one("hidden.bs.modal", function () { setTimeout(chay, 0); }); $m.modal("hide"); }
        else chay();
    });
};

GSThi.xepThuTu = function (dt) {
    // danh muc: xep theo HESO2 (thu tu), "Khac" (ma KHAC) luon cuoi
    return (dt || []).slice().sort(function (x, y) {
        var kx = x.MA == 'KHAC' ? 1 : 0, ky = y.MA == 'KHAC' ? 1 : 0;
        if (kx != ky) return kx - ky;
        return (parseFloat(x.HESO2) || 999) - (parseFloat(y.HESO2) || 999);
    });
};

GSThi.loadCaThi = function (strSelect_Id, strDotThi_Id, strNgayThi, cb) {
    if (!strDotThi_Id && !strNgayThi) {
        GSThi.genOpt(strSelect_Id, [], 'ID', null, '-- Tất cả ca thi --');
        return;
    }
    GSThi.goi('LayDSCaThi', { 'strThi_DotThi_Id': strDotThi_Id, 'strNgayThi': strNgayThi }, function (dt) {
        GSThi.genOpt(strSelect_Id, dt, 'ID', function (e) {
            return (e.TENCATHI || e.MACATHI || '') + ' (' + e.THOIGIAN + ')';
        }, '-- Tất cả ca thi --');
        if (typeof cb === "function") cb(dt);
    });
};

/*------------------------------------------
--Discription: Xuat cac bang HTML ra 1 file Excel (.xls)
-------------------------------------------*/
GSThi.xuatExcel = function (arrTable_Id, strTenFile) {
    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">'
        + '<head><meta charset="utf-8"/><style>td,th{border:1px solid #999;mso-number-format:"\\@";} th{background:#e8eef7;}</style></head><body>';
    arrTable_Id.forEach(function (strId) {
        var $t = $("#" + strId);
        if (!$t.length) return;
        var cap = $t.attr("data-tieude");
        if (cap) html += '<h3>' + GSThi.esc(cap) + '</h3>';
        var $c = $t.clone();
        $c.find(".gs-khongxuat").remove();
        html += $c[0].outerHTML + '<br/>';
    });
    html += '</body></html>';
    var blob = new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (strTenFile || 'GiamSatThi') + '.xls';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};

/*------------------------------------------
--Discription: Xuat Excel theo chuan chung cua he thong (edu.system.reportAllTable_User -> reportcms BaoCao.aspx, file .xlsx)
--  op: { tieuDe, thongTin: [chuoi...], bang: [{id, ten}], tenFile }
--  Ghep cac bang vao 1 bang tam (an ngoai man hinh) roi goi ham xuat chung; khong co ham chung thi xuat .xls cu
-------------------------------------------*/
GSThi.xuatChuan = function (op) {
    var dsBang = (op.bang || []).filter(function (b) { return $("#" + b.id).length; });
    if (!dsBang.length) return;
    if (!edu.system || typeof edu.system.reportAllTable_User !== "function") {
        GSThi.xuatExcel(dsBang.map(function (b) { return b.id; }), op.tenFile);
        return;
    }
    var chu = function (el) {
        var $c = $(el).clone();
        $c.find(".gs-khongxuat, .gs-mo-xuat").remove();
        return GSThi.esc($.trim($c.text().replace(/\s+/g, ' ')));
    };
    var phan = [], N = 1;
    dsBang.forEach(function (b) {
        var $t = $("#" + b.id);
        var dau = [];
        $t.find("thead tr:last th, thead tr:last td").each(function () { if (!$(this).hasClass("gs-khongxuat")) dau.push(chu(this)); });
        var dong = [];
        $t.find("tbody tr").each(function () {
            var o = [];
            $(this).children("td").each(function () { if (!$(this).hasClass("gs-khongxuat")) o.push(chu(this)); });
            if (o.length <= 1 && dau.length > 1) return; // dong trong / thong bao
            dong.push(o);
            if (op.chen && typeof op.chen[b.id] === "function") (op.chen[b.id](o) || []).forEach(function (x) { dong.push(x); });
        });
        N = Math.max(N, dau.length);
        phan.push({ ten: b.ten || $t.attr("data-tieude") || '', dau: dau, dong: dong, cuoi: (op.cuoi && op.cuoi[b.id]) || [] });
    });
    var hang = function (o, strStyle) {
        var s = '<tr>';
        o.forEach(function (x, i) {
            var cs = (i === o.length - 1 && o.length < N) ? ' colspan="' + (N - o.length + 1) + '"' : '';
            s += '<td' + cs + (strStyle ? ' style="' + strStyle + '"' : '') + '>' + x + '</td>';
        });
        return s + '</tr>';
    };
    var html = '<thead><tr><th colspan="' + N + '">' + GSThi.esc(op.tieuDe || 'BÁO CÁO') + '</th></tr></thead><tbody>';
    (op.thongTin || []).forEach(function (x) { html += hang([GSThi.esc(x)]); });
    phan.forEach(function (p, i) {
        html += hang(['']);
        if (phan.length > 1) html += hang([(i + 1) + '. ' + GSThi.esc(p.ten).toUpperCase()], 'font-weight:bold');
        html += hang(p.dau, 'font-weight:bold');
        if (!p.dong.length) html += hang(['(Không có dữ liệu)']);
        p.dong.forEach(function (o) { html += hang(o); });
        p.cuoi.forEach(function (o) { html += hang(o, 'font-style:italic'); });
    });
    html += '</tbody>';
    $("#tblGS_XuatTam").remove();
    $('<table id="tblGS_XuatTam" style="position:absolute;left:-20000px;top:0;border-collapse:collapse;font-size:13px"></table>').html(html).appendTo("body");
    $("#tblGS_XuatTam td, #tblGS_XuatTam th").css({ padding: "4px 10px", "white-space": "nowrap" });
    edu.system.reportAllTable_User("tblGS_XuatTam");
};

/*------------------------------------------
--Discription: Menu nut (dropdown don gian) — $nut: nut, $menu: .gs-menu ngay sau nut
-------------------------------------------*/
GSThi.ganMenu = function (strNut_Id, strMenu_Id, fnChon) {
    var $nut = $("#" + strNut_Id), $menu = $("#" + strMenu_Id);
    $nut.attr({ "aria-haspopup": "true", "aria-expanded": "false" }).off("click.gsm").on("click.gsm", function (e) {
        e.stopPropagation();
        var mo = !$menu.hasClass("mo");
        $(".gs-menu.mo").removeClass("mo");
        $menu.toggleClass("mo", mo);
        $nut.attr("aria-expanded", mo ? "true" : "false");
        // Canh menu: mac dinh mep phai trung nut; neu tran sang trai (bi menu trai che) thi canh trai
        if (mo) {
            $menu.removeClass("gs-menu-trai");
            var r = $menu[0].getBoundingClientRect(), $vung = $nut.closest(".gs-trang");
            var trai = $vung.length ? $vung[0].getBoundingClientRect().left : 0;
            if (r.left < trai + 4) $menu.addClass("gs-menu-trai");
        }
    });
    $menu.off("click.gsm").on("click.gsm", "button[data-chon]", function (e) {
        e.stopPropagation();
        $menu.removeClass("mo"); $nut.attr("aria-expanded", "false");
        fnChon(this.getAttribute("data-chon"));
    });
    $(document).off("click.gsm").on("click.gsm", function () { $(".gs-menu.mo").removeClass("mo"); });
    $(document).off("keydown.gsm").on("keydown.gsm", function (e) { if (e.key === "Escape") $(".gs-menu.mo").removeClass("mo"); });
};

/*------------------------------------------
--Discription: Van ban A4 trong iframe -> in / luu PDF, tai Word (dung chung bien ban, bao cao)
-------------------------------------------*/
GSThi.inIframe = function (strIframe_Id, strTenFile) {
    var f = document.getElementById(strIframe_Id);
    if (!f || !f.contentWindow) return;
    var doc = f.contentWindow.document, cu = doc.title;
    doc.title = strTenFile || cu;
    f.contentWindow.focus();
    f.contentWindow.print();
    setTimeout(function () { doc.title = cu; }, 1000);
};

GSThi.taiWord = function (strHtml, strTenFile) {
    if (!strHtml) return;
    var html = strHtml.replace('<html>', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">')
        .replace(/<style id="gs-xem">[\s\S]*?<\/style>/, '');
    var blob = new Blob(['﻿', html], { type: 'application/msword' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (strTenFile || 'VanBan') + '.doc';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};

GSThi.tenFile = function (s) { return String(s || '').replace(/[\\/:*?"<>|\s()]+/g, '_'); };
