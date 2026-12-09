/*----------------------------------------------
--Author: AICreate
--Date of created: 09/12/2026
--Note: Ham dung chung module Giam sat thi (API TP_GiamSatThi_MH, package PKG_THI_GIAMSAT)
----------------------------------------------*/
var GSThi = GSThi || {};

// Nap CSS dung chung (the <link> trong fragment khong duoc framework them tien to thu muc ung dung)
(function () {
    var v = '1.0.1.8';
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
    ChonNgauNhien_KhaoSat_SV: 'TP_GiamSatThi_MH/AikuLw8mIDQPKSgkLx4KKSAuEiA1HhIX',
    Them_Thi_GiamSat_KhaoSat_SV: 'TP_GiamSatThi_MH/FSkkLB4VKSgeBiggLBIgNR4KKSAuEiA1HhIX',
    Xoa_Thi_GiamSat_KhaoSat_SV: 'TP_GiamSatThi_MH/GS4gHhUpKB4GKCAsEiA1HgopIC4SIDUeEhcP',
    TraLoi_KhaoSat_CauHoi: 'TP_GiamSatThi_MH/FTMgDS4oHgopIC4SIDUeAiA0CS4o',
    HoanThanh_KhaoSat: 'TP_GiamSatThi_MH/CS4gLxUpIC8pHgopIC4SIDUP'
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
        'Vui long chon dot thi hoac tu ngay': 'Vui lòng chọn đợt thi hoặc từ ngày.'
    };
    return map[s] || s;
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
