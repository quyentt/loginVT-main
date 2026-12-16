/*----------------------------------------------
--Author: AICreate
--Date of created: 10/12/2026
--Note: He thong 1 cua mo - loi dung chung (API CMS_MotCua_MH, package PKG_MC_DENGHI)
--  + MC.goi / MC.A          : goi API
--  + MC.moGui(op)           : popup gui de nghi (tu bat ky chuc nang nao, kem ngu canh)
--  + MC.moChiTiet(id, cb)   : popup xem / xu ly de nghi
--  + edu.motCua             : API cho man hinh khac: datNguCanh(loai, id, moTa), xoaNguCanh(), mo(op)
--  + Nut "De nghi" tren thanh duong dan chuc nang (canh Help), kem so de nghi cho xu ly
--  File nay nap duoc nhieu lan (Corei nap toan cuc + trang module nap lai) -> moi khoi deu idempotent.
----------------------------------------------*/
var MC = window.MC || {};
window.MC = MC;
MC.v = '1.0.0.6';
MC.goc = 'ApisMotCua/modules/motcua/';

(function () {
    var id = 'mcCss_' + MC.v.replace(/\./g, '');
    if (document.getElementById(id)) return;
    $('link[id^="mcCss_"]').remove();
    $('<link rel="stylesheet" id="' + id + '" href="' + MC.goc + 'css/motcua.css?v=' + MC.v + '" />').appendTo('head');
})();

MC.A = {
    LayDSMC_Loai: 'CMS_MotCua_MH/DSA4BRIMAh4NLiAo',
    LayTTMC_Loai: 'CMS_MotCua_MH/DSA4FRUMAh4NLiAo',
    LayDSMC_HanhDong: 'CMS_MotCua_MH/DSA4BRIMAh4JIC8pBS4vJgPP',
    LayDSDonVi: 'CMS_MotCua_MH/DSA4BRIFLi8XKAPP',
    LayDSVaiTro: 'CMS_MotCua_MH/DSA4BRIXICgVMy4P',
    TimNguoiDung: 'CMS_MotCua_MH/FSgsDyY0LigFNC8m',
    LayDSLoaiDuocGui: 'CMS_MotCua_MH/DSA4BRINLiAoBTQuIgY0KAPP',
    LayTTNguCanh: 'CMS_MotCua_MH/DSA4FRUPJjQCIC8p',
    LayDSMC_DeNghi: 'CMS_MotCua_MH/DSA4BRIMAh4FJA8mKSgP',
    LayTTMC_DeNghi: 'CMS_MotCua_MH/DSA4FRUMAh4FJA8mKSgP',
    LayDemMC_DeNghi: 'CMS_MotCua_MH/DSA4BSQsDAIeBSQPJiko',
    LayThongKeMC_DeNghi: 'CMS_MotCua_MH/DSA4FSkuLyYKJAwCHgUkDyYpKAPP',
    LayDSThongKeSuaDiem: 'CMS_MotCua_MH/DSA4BRIVKS4vJgokEjQgBSgkLAPP',
    LayDSThoiGianDaoTao: 'CMS_MotCua_MH/DSA4BRIVKS4oBiggLwUgLhUgLgPP',
    Them_MC_Loai: 'CMS_MotCua_MH/FSkkLB4MAh4NLiAo',
    Sua_MC_Loai: 'CMS_MotCua_MH/EjQgHgwCHg0uICgP',
    Xoa_MC_Loai: 'CMS_MotCua_MH/GS4gHgwCHg0uICgP',
    Luu_MC_Loai_Truong: 'CMS_MotCua_MH/DTQ0HgwCHg0uICgeFTM0Li8m',
    Xoa_MC_Loai_Truong: 'CMS_MotCua_MH/GS4gHgwCHg0uICgeFTM0Li8m',
    Luu_MC_Loai_Buoc: 'CMS_MotCua_MH/DTQ0HgwCHg0uICgeAzQuIgPP',
    Xoa_MC_Loai_Buoc: 'CMS_MotCua_MH/GS4gHgwCHg0uICgeAzQuIgPP',
    Them_MC_NguoiNhan: 'CMS_MotCua_MH/FSkkLB4MAh4PJjQuKA8pIC8P',
    Xoa_MC_NguoiNhan: 'CMS_MotCua_MH/GS4gHgwCHg8mNC4oDykgLwPP',
    Gui_MC_DeNghi: 'CMS_MotCua_MH/BjQoHgwCHgUkDyYpKAPP',
    GuiLai_MC_DeNghi: 'CMS_MotCua_MH/BjQoDSAoHgwCHgUkDyYpKAPP',
    Huy_MC_DeNghi: 'CMS_MotCua_MH/CTQ4HgwCHgUkDyYpKAPP',
    XuLy_MC_DeNghi: 'CMS_MotCua_MH/GTQNOB4MAh4FJA8mKSgP'
};

MC.SEP = '#;#';
MC.SEP2 = '#:#';

/*------------------------------------------
--Discription: Goi API (_MH All Post). cb(data, raw); cbErr(message) neu co
-------------------------------------------*/
MC.chuanHoa = function (d) {
    if (d && typeof d === 'object' && !Array.isArray(d)) {
        Object.keys(d).forEach(function (k) {
            var m = k.match(/^(.*?)(OUT)?RefCur$/i);
            if (m && m[1] && d[m[1]] === undefined) d[m[1]] = d[k];
        });
    }
    return d;
};

MC.goi = function (strFunc, objData, cb, cbErr) {
    var obj = $.extend({
        'action': MC.A[strFunc],
        'func': 'PKG_MC_DENGHI.' + strFunc,
        'iM': edu.system.iM,
        'strNguoiThucHien_Id': edu.system.userId
    }, objData || {});
    edu.system.makeRequest({
        success: function (data) {
            if (data.Success) {
                if (typeof cb === "function") cb(MC.chuanHoa(data.Data), data);
            }
            else if (typeof cbErr === "function") cbErr(MC.loi(data.Message));
            else edu.system.alert(MC.loi(data.Message), "w");
        },
        error: function (er) {
            if (typeof cbErr === "function") cbErr("Lỗi kết nối: " + JSON.stringify(er));
            else edu.system.alert(obj.func + " (er): " + JSON.stringify(er), "w");
        },
        type: 'POST',
        action: obj.action,
        contentType: true,
        data: obj,
        fakedb: []
    }, false, false, false, null);
};

MC.mang = function (d) { return Array.isArray(d) ? d : (d && Array.isArray(d.rs) ? d.rs : []); };

// Thong bao package (khong dau) -> tieng Viet
MC.loi = function (s) {
    s = s || '';
    var map = {
        'Chua dang nhap': 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.',
        'Khong tim thay loai de nghi': 'Không tìm thấy loại đề nghị.',
        'Loai de nghi da ngung hieu luc': 'Loại đề nghị này đã ngừng sử dụng.',
        'Loai de nghi chua cau hinh buoc xu ly': 'Loại đề nghị chưa được cấu hình bước xử lý — liên hệ quản trị.',
        'Chua chon nguoi nhan de nghi': 'Vui lòng chọn người nhận đề nghị.',
        'Loai de nghi nay bat buoc dinh kem minh chung': 'Loại đề nghị này bắt buộc đính kèm minh chứng (bản scan / ảnh).',
        'Chua nhap noi dung de nghi': 'Vui lòng nhập nội dung đề nghị.',
        'Chi nguoi gui moi duoc gui lai': 'Chỉ người gửi mới được gửi lại.',
        'De nghi khong o trang thai tra lai': 'Đề nghị không ở trạng thái trả lại.',
        'Chi nguoi gui moi duoc huy': 'Chỉ người gửi mới được hủy.',
        'De nghi da xu ly xong, khong huy duoc': 'Đề nghị đã xử lý xong, không hủy được.',
        'Khong tim thay de nghi': 'Không tìm thấy đề nghị (có thể đã bị xóa).',
        'Ban khong co quyen xem de nghi nay': 'Bạn không có quyền xem đề nghị này.',
        'Khong co quyen': 'Bạn không có quyền thực hiện.',
        'Chua nhap y kien': 'Vui lòng nhập ý kiến.',
        'Ban khong phai nguoi xu ly buoc hien tai hoac de nghi da duoc xu ly': 'Bạn không phải người xử lý bước hiện tại, hoặc đề nghị đã được người khác xử lý.',
        'Can nhap ly do': 'Vui lòng nhập lý do (ý kiến) khi trả lại / từ chối.',
        'Buoc nay khong duoc tra lai': 'Bước này không cho phép trả lại.',
        'De nghi khong o trang thai cho thuc hien': 'Đề nghị không ở trạng thái chờ thực hiện.',
        'Chi nguoi xu ly buoc cuoi moi duoc thuc hien': 'Chỉ người xử lý bước cuối mới được thực hiện.'
    };
    if (map[s]) return map[s];
    var m = /^Chua nhap: (.*)$/.exec(s);
    if (m) return 'Chưa nhập: ' + m[1];
    if (/^Loai de nghi nay phai gui tu man hinh co lop hoc phan/.test(s)) return 'Loại đề nghị này phải gửi từ màn hình Nhập điểm (đang mở một lớp học phần).';
    if (/^Loai de nghi nay phai gui tu man hinh co danh sach thi/.test(s)) return 'Loại đề nghị này phải gửi từ màn hình Nhập điểm theo danh sách thi (đang mở một danh sách thi).';
    if (/^Ban khong co quyen cau hinh/.test(s)) return 'Bạn không có quyền cấu hình hệ thống một cửa (cần chức năng MC.CAUHINH).';
    if (/^Khong tim thay du lieu ngu canh/.test(s)) return 'Không tìm thấy lớp học phần / danh sách thi đang chọn.';
    return s;
};

MC.esc = function (s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
};
// yyyymmddhh24miss -> dd/mm/yyyy hh:mi
MC.ngay = function (s, bKhongGio) {
    s = (s || '') + '';
    if (!/^\d{8}/.test(s)) return s;
    var r = s.substr(6, 2) + '/' + s.substr(4, 2) + '/' + s.substr(0, 4);
    if (!bKhongGio && s.length >= 12) r += ' ' + s.substr(8, 2) + ':' + s.substr(10, 2);
    return r;
};
MC.homNay = function (n) {
    var d = new Date(); d.setDate(d.getDate() + (n || 0));
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
};
MC.ngayHopLe = function (s) { return !s || /^\d{2}\/\d{2}\/\d{4}$/.test(s); };
MC.boDau = function (s) {
    return (s || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
};
MC.mauTT = { CHODUYET: 'n-chinh', TRALAI: 'n-cam', TUCHOI: 'n-do', DADUYET: 'n-cam', HOANTHANH: 'n-luc', HUY: 'n-xam' };
MC.nhanTT = function (tt, ten) {
    return '<span class="gs-nhan ' + (MC.mauTT[tt] || 'n-xam') + '">' + MC.esc(ten || tt) + '</span>';
};
MC.tenThaoTac = {
    GUI: 'Gửi đề nghị', GUILAI: 'Gửi lại sau bổ sung', DUYET: 'Đồng ý / chuyển bước', TUCHOI: 'Từ chối', TRALAI: 'Trả lại để bổ sung',
    HANHDONG: 'Hệ thống thực hiện tự động', HOANTHANH: 'Đánh dấu đã thực hiện', HUY: 'Người gửi hủy', YKIEN: 'Ý kiến'
};
MC.iconLoai = function (nhom) {
    var n = MC.boDau(nhom);
    if (n.indexOf('diem') >= 0) return 'fa-pencil-square-o';
    if (n.indexOf('thi') >= 0) return 'fa-unlock-alt';
    return 'fa-paper-plane-o';
};
MC.trong = function (strIcon, strTieuDe, strMoTa) {
    return '<div class="gs-trong"><i class="fa ' + strIcon + '"></i><b>' + MC.esc(strTieuDe) + '</b>' + MC.esc(strMoTa || '') + '</div>';
};
MC.urlTep = function (p) {
    if (!p) return '#';
    if (/^https?:\/\//i.test(p)) return p;
    return (edu.system.rootPathUpload || '') + '/' + String(p).replace(/^\/+/, '');
};
// Hop thong bao / xac nhan he thong (#myModalAlert) luon noi tren cac modal dang mo (chi tiet de nghi...)
MC.noiAlert = function () {
    var $m = $("#myModalAlert");
    if (!$m.length) return;
    var z = 1050;
    $(".modal.show, .modal.in").not($m).each(function () { var v = parseInt($(this).css("z-index"), 10) || 1050; if (v > z) z = v; });
    // Lop nen cung phai tinh: indexi.aspx ep .modal-backdrop z-index 10050 !important -> neu chi lay modal khac (khong co)
    // thi hop = 1070 nam DUOI lop nen, ca man hinh bi khoa (UTT 12/12). Lop nen cuoi khi co >1 la cua chinh hop nay -> bo qua.
    var $bd = $(".modal-backdrop");
    $bd.each(function (i) { if ($bd.length > 1 && i == $bd.length - 1) return; var v = parseInt($(this).css("z-index"), 10) || 0; if (v > z) z = v; });
    $m[0].style.setProperty("z-index", String(z + 20), "important"); // giao dien truong ep .modal z-index !important
    if ($bd.length > 1) $bd.last()[0].style.setProperty("z-index", String(z + 10), "important");
};
if (!MC.ganNoiAlert) {
    MC.ganNoiAlert = true;
    $(document).on("show.bs.modal shown.bs.modal", "#myModalAlert", function () { MC.noiAlert(); setTimeout(MC.noiAlert, 0); });
}
MC.xacNhan = function (strNoiDung, fn) {
    $("#myModalAlert #alert_content").empty(); // tranh lap noi dung khi bam 2 lan
    edu.system.confirm(strNoiDung);
    MC.noiAlert(); setTimeout(MC.noiAlert, 0);
    $("#btnYes").off("click").one("click", function () {
        $("#btnYes").prop("disabled", true).hide();
        var $m = $("#myModalAlert");
        var chay = function () { if ($(".modal.show, .modal.in").length) $("body").addClass("modal-open"); fn(); };
        if ($m.length && ($m.hasClass("show") || $m.hasClass("in"))) { $m.one("hidden.bs.modal", function () { setTimeout(chay, 0); }); $m.modal("hide"); }
        else chay();
    });
};
MC.moModal = function ($m) { $m.modal({ backdrop: 'static' }); $m.modal('show'); };

/*------------------------------------------
--Discription: Chuc nang dang mo + ngu canh (man hinh dat qua edu.motCua.datNguCanh)
-------------------------------------------*/
MC.chucNang = function () {
    var id = edu.system.strChucNang_Id;
    var r = (edu.system.dtChucNang || []).filter(function (e) { return e.ID === id; })[0] || {};
    return { id: id || '', ma: r.MACHUCNANG || '', ten: r.TENCHUCNANG || '' };
};
MC.nguCanh = MC.nguCanh || null; // {loai, id, moTa, chucNang_Id}
// ma chuc nang (VIET HOA) cua cac man nhap diem co san -> tu nhan ngu canh
MC.cnLHP = ['CCB.NHAPDIEM', 'QLD.NHAPDIEM', 'QLD.NHAPDIEMTEST'];
MC.cnDST = ['CBB.NDDST', 'TP.NHDST'];
MC.layNguCanh = function () {
    var n = MC.nguCanh;
    if (n && n.id && (!n.chucNang_Id || n.chucNang_Id === edu.system.strChucNang_Id)) return n;
    // Tu nhan ngu canh tu man Nhap diem co san (khong can sua file cua man do):
    //  - Nhap diem theo DST (ApisCongCanBo / ApisThiPhach nhapdiemdst.js): main_doc.NhapDiem.strTuiBai_Id = THI_DANHSACHTHI.ID
    //  - Nhap diem lop HP (ApisCongCanBo / ApisQuanLyDiem nhapdiem.js): main_doc.NhapDiem.strDSDiem_Id = DIEM_DANHSACHHOC.ID
    var nd = window.main_doc && window.main_doc.NhapDiem, ma = String((MC.chucNang() || {}).ma || '').toUpperCase();
    if (nd) {
        if (nd.strTuiBai_Id && MC.cnDST.indexOf(ma) >= 0) return { loai: 'DANHSACHTHI', id: nd.strTuiBai_Id, moTa: '' };
        if (nd.strDSDiem_Id && MC.cnLHP.indexOf(ma) >= 0) return { loai: 'LOPHOCPHAN', id: nd.strDSDiem_Id, moTa: '' };
    }
    return null;
};

/*------------------------------------------
--Discription: Popup gui de nghi
--  op: { loaiMa: ma loai chon san, nguCanh: {loai,id,moTa}, sua: {dn, duLieu} (gui lai), sau: fn(id) }
-------------------------------------------*/
MC.htmlGui = function () {
    return '<div class="modal fade gs-modal" id="modalMC_Gui" data-v="' + MC.v + '" tabindex="-1" role="dialog" aria-labelledby="lblMC_GuiTen">'
        + '<div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable" role="document"><div class="modal-content">'
        + '<div class="gs-mh"><div class="gs-mh-trai"><div class="gs-mh-icon"><i class="fa fa-paper-plane"></i></div>'
        + '<div style="min-width:0"><div class="gs-mh-ten" id="lblMC_GuiTen">Gửi đề nghị</div>'
        + '<div class="gs-mh-phu" id="lblMC_GuiPhu">Chọn loại đề nghị, điền nội dung và gửi — đề nghị tự chuyển tới đúng người xử lý</div></div></div>'
        + '<button type="button" class="gs-mh-dong" data-dismiss="modal" data-bs-dismiss="modal" aria-label="Đóng"><i class="fa fa-times"></i></button></div>'
        + '<div class="modal-body">'
        + '<div id="zoneMC_GuiLoi"></div>'
        + '<div id="zoneMC_GuiNguCanh" style="margin-bottom:14px"></div>'
        + '<div class="gs-khoi" id="zoneMC_KhoiLoai"><div class="gs-khoi-ten"><span class="gs-buoc-so">1</span>Loại đề nghị</div><div id="zoneMC_DSLoai" class="mc-loai-ds"></div></div>'
        + '<div id="zoneMC_Form" style="display:none">'
        + '<div class="gs-khoi"><div class="gs-khoi-ten"><span class="gs-buoc-so">2</span>Nội dung</div>'
        + '<div id="zoneMC_HuongDan"></div>'
        + '<div class="gs-o" style="margin-bottom:12px"><label>Quy trình xử lý</label><ul class="mc-luong" id="zoneMC_Luong"></ul></div>'
        + '<div class="gs-o"><label for="txtMC_TieuDe">Tiêu đề</label><input id="txtMC_TieuDe" class="form-control" maxlength="300" placeholder="Để trống sẽ dùng tên loại đề nghị" /></div>'
        + '<div id="zoneMC_Truong"></div>'
        + '<div class="gs-o"><label for="txtMC_NoiDung">Nội dung / lý do <span class="gs-batbuoc" id="lblMC_NDBatBuoc">*</span></label><textarea id="txtMC_NoiDung" class="form-control mc-noidung" rows="8" maxlength="4000" placeholder="Trình bày rõ đề nghị, lý do…"></textarea></div>'
        + '<div class="gs-o" id="zoneMC_NguoiNhan" style="display:none"><label for="txtMC_TimNguoi">Người nhận <span class="gs-batbuoc">*</span></label>'
        + '<div class="mc-nguoi-o"><input id="txtMC_TimNguoi" class="form-control" placeholder="Bấm để chọn người nhận, hoặc gõ tài khoản / họ tên để lọc…" autocomplete="off" /><button type="button" class="mc-nguoi-mo" tabindex="-1" aria-label="Mở danh sách"><i class="fa fa-chevron-down"></i></button>'
        + '<div id="zoneMC_KQNguoi" class="mc-nguoi-kq" style="display:none"></div></div><div id="zoneMC_DaChonNguoi"></div></div>'
        + '</div>'
        + '<div class="gs-khoi" id="zoneMC_KhoiDiem" style="display:none"><div class="gs-khoi-ten"><span class="gs-buoc-so">3</span>Điểm đề nghị sửa <span style="text-transform:none;font-weight:500;color:#6b7280">— chỉ nhập ở dòng cần sửa</span></div>'
        + '<div class="gs-o" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input id="txtMC_LocDiem" class="form-control" style="flex:1 1 260px" placeholder="Lọc theo mã / tên sinh viên, thành phần…" autocomplete="off" />'
        + '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho" id="btnMC_MauDiem" title="Tải file Excel gồm toàn bộ SV × thành phần của lớp, điền cột Điểm đề nghị rồi nhập lại"><i class="fa fa-download"></i> Tải mẫu Excel</button>'
        + '<button type="button" class="gs-nut gs-nut-phu gs-nut-nho" id="btnMC_NhapDiem" title="Nhập điểm đề nghị từ file Excel (cột Mã SV, Thành phần, Điểm đề nghị)"><i class="fa fa-upload"></i> Nhập từ Excel</button>'
        + '<input type="file" id="fileMC_Diem" accept=".xlsx,.xls,.csv" style="display:none" /></div>'
        + '<div id="zoneMC_KQNhapDiem"></div>'
        + '<div class="mc-bang-boc"><table class="gs-bang" id="tblMC_Diem"><thead><tr><th>Mã SV</th><th>Họ tên</th><th>Thành phần</th><th style="text-align:center">Điểm hiện tại</th><th style="text-align:center">Điểm đề nghị</th></tr></thead><tbody></tbody></table></div>'
        + '<div class="gs-mo" style="font-size:12.5px;margin-top:6px" id="lblMC_SoDiem"></div></div>'
        + '<div class="gs-khoi"><div class="gs-khoi-ten"><span class="gs-buoc-so" id="lblMC_SoBuocTep">3</span>Minh chứng đính kèm <span class="gs-batbuoc" id="lblMC_TepBatBuoc" style="display:none">*</span></div>'
        + '<div id="zoneMC_TepCu" class="gs-nhan-hang" style="margin-bottom:8px"></div>'
        + '<div id="uploadMC_Tep"></div><div class="gs-mo" style="font-size:12.5px;margin-top:6px">Bản scan / ảnh chụp / PDF (tờ trình, bài thi, biên bản…).</div></div>'
        + '</div>'
        + '</div>'
        + '<div class="gs-chan"><button type="button" class="gs-nut gs-nut-phu" data-dismiss="modal" data-bs-dismiss="modal">Đóng</button>'
        + '<button type="button" class="gs-nut gs-nut-chinh" id="btnMC_Gui" disabled><i class="fa fa-paper-plane"></i> Gửi đề nghị</button></div>'
        + '</div></div></div>';
};

MC.gui = MC.gui || { op: {}, loai: null, dsLoai: [], truong: [], diem: [], nguCanh: null, nguoiNhan: null, tepCu: [] };

MC.moGui = function (op) {
    op = op || {};
    // [16/12/2026] popup tao boi ban motcua.js cu (Corei nap ban cache) -> dung lai theo ban moi
    if ($("#modalMC_Gui").length && $("#modalMC_Gui").attr("data-v") !== MC.v && !$("#modalMC_Gui").is(":visible")) $("#modalMC_Gui").remove();
    if (!$("#modalMC_Gui").length) {
        $("body").append(MC.htmlGui());
        MC.ganSuKienGui();
    }
    var g = MC.gui;
    g.op = op; g.loai = null; g.truong = []; g.diem = []; g.nguoiNhan = null; g.tepCu = [];
    g.nguCanh = op.sua ? (op.sua.dn.NGUCANH_LOAI ? { loai: op.sua.dn.NGUCANH_LOAI, id: op.sua.dn.NGUCANH_ID, moTa: op.sua.dn.NGUCANH_MOTA } : null)
        : (op.nguCanh || MC.layNguCanh());
    var $m = $("#modalMC_Gui");
    $("#zoneMC_GuiLoi").html('');
    $("#zoneMC_Form").hide();
    $("#btnMC_Gui").prop("disabled", true).html('<i class="fa fa-paper-plane"></i> ' + (op.sua ? 'Gửi lại' : 'Gửi đề nghị'));
    $("#lblMC_GuiTen").text(op.sua ? 'Bổ sung & gửi lại đề nghị ' + (op.sua.dn.SODENGHI || '') : 'Gửi đề nghị');
    $("#txtMC_TieuDe, #txtMC_NoiDung, #txtMC_TimNguoi, #txtMC_LocDiem").val('');
    $("#zoneMC_DaChonNguoi, #zoneMC_KQNguoi, #zoneMC_TepCu, #zoneMC_KQNhapDiem").html('');
    $("#zoneMC_KQNguoi").hide();
    MC.veNguCanh();
    MC.taiNguCanh();
    // vung tai tep
    $("#uploadMC_Tep").html('');
    if (typeof UploadFile === "function") {
        try { edu.system.uploadFiles(["uploadMC_Tep"], "MotCua"); } catch (e) { $("#uploadMC_Tep").html('<div class="mc-loi">Không mở được vùng tải tệp: ' + MC.esc(e.message) + '</div>'); }
    } else {
        $("#uploadMC_Tep").html('<div class="gs-mo">Trang hiện tại chưa nạp bộ tải tệp — mở lại từ màn hình khác nếu cần đính kèm.</div>');
    }
    MC.moModal($m);

    if (op.sua) {
        $("#zoneMC_KhoiLoai").hide();
        MC.chonLoai({ ID: op.sua.dn.MC_LOAI_ID, TEN: op.sua.dn.TENLOAI, NGUCANH: op.sua.dn.NGUCANH_LOAI, BATBUOCMINHCHUNG: op.sua.dn.BATBUOCMINHCHUNG, HUONGDAN: op.sua.dn.HUONGDAN });
        return;
    }
    $("#zoneMC_KhoiLoai").show();
    $("#zoneMC_DSLoai").html('<div class="gs-mo"><i class="fa fa-spinner fa-spin"></i> Đang tải loại đề nghị…</div>');
    var cn = MC.chucNang();
    MC.goi('LayDSLoaiDuocGui', {
        'strMaChucNang': cn.ma,
        'strNguCanh_Loai': g.nguCanh ? g.nguCanh.loai : '',
        'strLoaiDoiTuong': 'CANBO'
    }, function (dt) {
        g.dsLoai = MC.mang(dt);
        if (!g.dsLoai.length) { $("#zoneMC_DSLoai").html('<div class="gs-mo">Chưa có loại đề nghị nào được mở cho bạn ở chức năng này.</div>'); return; }
        $("#zoneMC_DSLoai").html(g.dsLoai.map(function (l, i) {
            return '<button type="button" class="mc-loai" data-i="' + i + '"><i class="fa ' + MC.iconLoai(l.NHOM) + '"></i><span><b>' + MC.esc(l.TEN) + '</b>'
                + (l.MOTA ? '<small>' + MC.esc(l.MOTA) + '</small>' : '')
                + '<small>' + (l.SOBUOC || 0) + ' bước xử lý' + (l.SOGIOXULY ? ' · hạn ' + l.SOGIOXULY + ' giờ/bước' : '') + '</small>'
                + (l.GANCHUCNANG == 1 ? '<span class="mc-goiy">Dành cho chức năng này</span>' : '') + '</span></button>';
        }).join(''));
        var chon = null;
        if (op.loaiMa) chon = g.dsLoai.filter(function (l) { return l.MA === op.loaiMa; })[0];
        if (!chon && g.dsLoai.length === 1) chon = g.dsLoai[0];
        if (chon) $('#zoneMC_DSLoai .mc-loai[data-i="' + g.dsLoai.indexOf(chon) + '"]').trigger('click');
        else if (op.loaiMa) $("#zoneMC_GuiLoi").html('<div class="mc-loi">Loại đề nghị yêu cầu chưa được mở ở chức năng này hoặc thiếu ngữ cảnh.</div>');
    }, function (e) { $("#zoneMC_DSLoai").html('<div class="mc-loi">' + MC.esc(e) + '</div>'); });
};

MC.veNguCanh = function () {
    var n = MC.gui.nguCanh, cn = MC.chucNang();
    if (!n) {
        $("#zoneMC_GuiNguCanh").html(cn.ten ? '<div class="mc-ngucanh"><i class="fa fa-th-large"></i><div><small>Gửi từ chức năng</small><b>' + MC.esc(cn.ten) + '</b></div></div>' : '');
        return;
    }
    $("#zoneMC_GuiNguCanh").html('<div class="mc-ngucanh"><i class="fa ' + (n.loai === 'DANHSACHTHI' ? 'fa-list-alt' : n.loai === 'TUIBAI' ? 'fa-archive' : 'fa-users') + '"></i><div><small>'
        + (n.loai === 'DANHSACHTHI' ? 'Danh sách thi đang mở' : n.loai === 'TUIBAI' ? 'Túi bài (phách) đang mở' : 'Lớp học phần đang mở') + (cn.ten ? ' · ' + MC.esc(cn.ten) : '') + '</small><b id="lblMC_NguCanhTen">'
        + MC.esc(n.moTa || 'Đang tải…') + '</b></div></div>');
};

MC.ganSuKienGui = function () {
    var g = MC.gui;
    $("#zoneMC_DSLoai").on("click", ".mc-loai", function () {
        $("#zoneMC_DSLoai .mc-loai").removeClass("on");
        $(this).addClass("on");
        MC.chonLoai(g.dsLoai[+this.getAttribute("data-i")]);
    });
    $("#btnMC_Gui").on("click", function () { MC.guiDi(); });
    // [2026-12-11] O Nguoi nhan: bam vao la mo danh sach can bo (TimNguoiDung tu khoa rong), go de loc ngay;
    // go >= 2 ky tu thi tim them tren toan bo tai khoan. Package chua tra danh sach khi tu khoa rong -> chi hien goi y go.
    var tg = null, soLan = 0;
    g.dsCanBo = null;
    var dongNguoi = function (u) {
        return '<button type="button" data-u="' + MC.esc(JSON.stringify({ ID: u.ID, TAIKHOAN: u.TAIKHOAN, HOTEN: u.HOTEN })) + '"><i class="fa fa-user-circle-o mc-nguoi-ic"></i><span class="mc-nguoi-tt"><b>' + MC.esc(u.HOTEN) + '</b><small>' + MC.esc(u.TAIKHOAN) + (u.TENDONVI ? ' · ' + MC.esc(u.TENDONVI) : (u.EMAIL ? ' · ' + MC.esc(u.EMAIL) : '')) + '</small></span></button>';
    };
    var veDSNguoi = function (q, dsTim) {
        var qq = MC.boDau(q), da = {}, a = [];
        (g.dsCanBo || []).forEach(function (u) {
            if (!qq || MC.boDau(u.HOTEN + ' ' + u.TAIKHOAN + ' ' + (u.TENDONVI || '')).indexOf(qq) >= 0) { da[u.ID] = 1; a.push(u); }
        });
        (dsTim || []).forEach(function (u) { if (!da[u.ID]) { da[u.ID] = 1; a.push(u); } });
        var h;
        if (a.length) h = a.slice(0, 300).map(dongNguoi).join('') + (a.length > 300 ? '<div class="gs-trong-nho">Còn ' + (a.length - 300) + ' người — gõ thêm để lọc</div>' : '');
        else if (!g.dsCanBo || !g.dsCanBo.length) h = '<div class="gs-trong-nho">' + (q.length < 2 ? 'Gõ tài khoản hoặc họ tên (ít nhất 2 ký tự) để tìm' : (dsTim ? 'Không tìm thấy' : 'Đang tìm…')) + '</div>';
        else h = '<div class="gs-trong-nho">' + (q.length >= 2 && !dsTim ? 'Đang tìm…' : 'Không tìm thấy') + '</div>';
        $("#zoneMC_KQNguoi").show().html(h);
    };
    var moDSNguoi = function () {
        var q = $.trim($("#txtMC_TimNguoi").val());
        if (g.dsCanBo) { veDSNguoi(q); return; }
        $("#zoneMC_KQNguoi").show().html('<div class="gs-trong-nho">Đang tải danh sách…</div>');
        MC.goi('TimNguoiDung', { 'strTuKhoa': '' }, function (dt) {
            g.dsCanBo = MC.mang(dt);
            if ($("#zoneMC_KQNguoi").is(":visible")) veDSNguoi($.trim($("#txtMC_TimNguoi").val()));
        }, function () { g.dsCanBo = []; veDSNguoi(q); });
    };
    $("#txtMC_TimNguoi").on("focus click", moDSNguoi);
    $("#zoneMC_NguoiNhan").on("click", ".mc-nguoi-mo", function () { $("#txtMC_TimNguoi").trigger("focus"); moDSNguoi(); });
    $("#txtMC_TimNguoi").on("input", function () {
        clearTimeout(tg);
        var q = $.trim(this.value), lan = ++soLan;
        veDSNguoi(q);
        if (q.length < 2) return;
        tg = setTimeout(function () {
            MC.goi('TimNguoiDung', { 'strTuKhoa': q }, function (dt) {
                if (lan === soLan) veDSNguoi(q, MC.mang(dt));
            });
        }, 300);
    });
    $("#txtMC_TimNguoi").on("keydown", function (e) {
        if (e.key === 'Escape' && $("#zoneMC_KQNguoi").is(":visible")) { e.stopPropagation(); $("#zoneMC_KQNguoi").hide(); }
    });
    $(document).off("mousedown.mcnguoi").on("mousedown.mcnguoi", function (e) {
        if (!$(e.target).closest("#zoneMC_NguoiNhan").length) $("#zoneMC_KQNguoi").hide();
    });
    $("#zoneMC_KQNguoi").on("click", "button[data-u]", function () {
        g.nguoiNhan = JSON.parse(this.getAttribute("data-u"));
        $("#zoneMC_KQNguoi").hide();
        $("#txtMC_TimNguoi").val('');
        $("#zoneMC_DaChonNguoi").html('<span class="mc-chon-nguoi"><i class="fa fa-user"></i> ' + MC.esc(g.nguoiNhan.HOTEN + ' (' + g.nguoiNhan.TAIKHOAN + ')') + ' <button type="button" aria-label="Bỏ chọn">×</button></span>');
    });
    $("#zoneMC_DaChonNguoi").on("click", "button", function () { g.nguoiNhan = null; $("#zoneMC_DaChonNguoi").html(''); });
    $("#txtMC_LocDiem").on("input", function () {
        var q = MC.boDau($.trim(this.value));
        $("#tblMC_Diem tbody tr").each(function () {
            $(this).toggle(!q || MC.boDau($(this).text()).indexOf(q) >= 0);
        });
    });
    // [16/12/2026] nhap diem de nghi tu Excel (sai ca lop / nhieu SV)
    $("#btnMC_MauDiem").on("click", function () { MC.taiMauDiem(); });
    $("#btnMC_NhapDiem").on("click", function () { $("#fileMC_Diem").val('').trigger("click"); });
    $("#fileMC_Diem").on("change", function () { if (this.files && this.files[0]) MC.nhapDiemFile(this.files[0]); });
    $("#tblMC_Diem").on("input", "input.mc-o-diem", function () {
        $(this).closest("tr").toggleClass("co", $.trim(this.value) !== '');
        MC.demDiem();
    });
    $("#zoneMC_TepCu").on("click", "button[data-bo]", function () {
        g.tepCu.splice(+this.getAttribute("data-bo"), 1);
        MC.veTepCu();
    });
};

MC.chonLoai = function (l) {
    var g = MC.gui, op = g.op;
    g.loai = l;
    $("#zoneMC_GuiLoi").html('');
    $("#zoneMC_Form").show();
    $("#zoneMC_HuongDan").html(l.HUONGDAN ? '<div class="mc-huongdan"><i class="fa fa-info-circle"></i><div>' + MC.esc(l.HUONGDAN).replace(/\n/g, '<br/>') + '</div></div>' : '');
    $("#lblMC_TepBatBuoc").toggle(l.BATBUOCMINHCHUNG == 1);
    $("#zoneMC_Luong").html('<li class="gs-mo">Đang tải…</li>');
    $("#zoneMC_Truong").html('');
    $("#zoneMC_NguoiNhan").hide();
    $("#zoneMC_KhoiDiem").hide();
    $("#lblMC_SoBuocTep").text('3');
    MC.goi('LayTTMC_Loai', { 'strId': l.ID }, function (d) {
        var buoc = MC.mang(d.rsBuoc), truong = MC.mang(d.rsTruong), loai = (MC.mang(d.rsLoai)[0]) || {};
        g.truong = truong;
        $("#zoneMC_Luong").html(buoc.length ? buoc.map(function (b, i) {
            return '<li><b>' + (i + 1) + '</b>' + MC.esc(b.TEN) + (b.LUATNGUOINHAN === 'NGUOIGUICHON' ? ' <span class="mc-nn">(bạn chọn người nhận)</span>' : '') + '</li>';
        }).join('') + '<li><b><i class="fa fa-check"></i></b>' + MC.esc(loai.TENHANHDONG ? 'Tự động: ' + loai.TENHANHDONG : 'Hoàn thành') + '</li>' : '<li class="gs-mo">Chưa cấu hình bước</li>');
        $("#zoneMC_NguoiNhan").toggle(!!buoc[0] && buoc[0].LUATNGUOINHAN === 'NGUOIGUICHON');
        $("#zoneMC_Truong").html(truong.map(function (t, i) {
            var id = 'mcTruong_' + i, bb = t.BATBUOC == 1 ? ' <span class="gs-batbuoc">*</span>' : '', o;
            var goiy = MC.esc(t.GOIY || '');
            if (t.KIEU === 'TEXTAREA') o = '<textarea id="' + id + '" class="form-control" rows="3" placeholder="' + goiy + '"></textarea>';
            else if (t.KIEU === 'CHON') o = '<select id="' + id + '" class="form-control"><option value="">-- Chọn --</option>' + (t.GIATRICHON || '').split(';').filter(function (x) { return $.trim(x); }).map(function (x) { return '<option>' + MC.esc($.trim(x)) + '</option>'; }).join('') + '</select>';
            else if (t.KIEU === 'SO') o = '<input id="' + id + '" type="number" step="any" class="form-control" placeholder="' + goiy + '" />';
            else if (t.KIEU === 'NGAY') o = '<input id="' + id + '" class="form-control" placeholder="dd/mm/yyyy" maxlength="10" />';
            else o = '<input id="' + id + '" class="form-control" maxlength="1000" placeholder="' + goiy + '" />';
            return '<div class="gs-o"><label for="' + id + '">' + MC.esc(t.TEN) + bb + '</label>' + o + '</div>';
        }).join(''));
        $("#lblMC_NDBatBuoc").toggle(!truong.length);
        // gui lai: dien lai du lieu cu
        if (op.sua) {
            var dn = op.sua.dn, dl = op.sua.duLieu || [];
            $("#txtMC_TieuDe").val(dn.TIEUDE || '');
            $("#txtMC_NoiDung").val(dn.NOIDUNG || '');
            dl.filter(function (x) { return x.NHOM === 'TRUONG'; }).forEach(function (x) {
                var i = truong.map(function (t) { return t.MA; }).indexOf(x.MA);
                if (i >= 0) $("#mcTruong_" + i).val(x.GIATRI || '');
            });
            g.tepCu = dl.filter(function (x) { return x.NHOM === 'TEP'; }).map(function (x) { return { duongDan: x.MA, ten: x.TEN }; });
            MC.veTepCu();
        }
        $("#btnMC_Gui").prop("disabled", false);
    }, function (e) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">' + MC.esc(e) + '</div>'); });

    if (l.NGUCANH && g.diem.length) MC.veDiem(); // [16/12] lop HP hoac DST
};

// ngu canh: mo ta + bang diem (dung khi loai gan lop hoc phan) — tai 1 lan khi mo popup
MC.taiNguCanh = function () {
    var g = MC.gui, n = g.nguCanh;
    if (!n || !n.id) return;
    MC.goi('LayTTNguCanh', { 'strNguCanh_Loai': n.loai, 'strNguCanh_Id': n.id }, function (d) {
        if (g.nguCanh !== n) return;
        var r = MC.mang(d.rsNguCanh)[0];
        if (r) { n.moTa = r.MOTA + (r.TENHOCKY ? ' · ' + r.TENHOCKY : ''); $("#lblMC_NguCanhTen").text(n.moTa); }
        else $("#lblMC_NguCanhTen").text('(không tìm thấy lớp / danh sách thi đang mở)');
        g.diem = MC.mang(d.rsDiem);
        if (g.loai && g.loai.NGUCANH && g.diem.length) MC.veDiem();
    }, function () { $("#lblMC_NguCanhTen").text(n.moTa || n.id); });
};

MC.veDiem = function () {
    var g = MC.gui, cu = {};
    if (g.op.sua) (g.op.sua.duLieu || []).filter(function (x) { return x.NHOM === 'DIEM'; }).forEach(function (x) { cu[x.MA + '|' + x.THAMCHIEU_ID] = x.GIATRI; });
    $("#zoneMC_KhoiDiem").show();
    $("#lblMC_SoBuocTep").text('4');
    $("#tblMC_Diem tbody").html(g.diem.map(function (r, i) {
        var v = cu[r.QLSV_NGUOIHOC_ID + '|' + r.DIEM_THANHPHANDIEM_ID];
        return '<tr' + (v !== undefined && v !== null && v !== '' ? ' class="co"' : '') + '><td>' + MC.esc(r.MASV) + '</td><td>' + MC.esc(r.HOTEN) + '</td><td>' + MC.esc(r.TENTHANHPHAN || r.KYHIEUTHANHPHAN) + '</td>'
            + '<td style="text-align:center">' + MC.esc(r.DIEM === null || r.DIEM === undefined ? '' : r.DIEM) + '</td>'
            + '<td style="text-align:center"><input class="mc-o-diem" data-i="' + i + '" inputmode="decimal" maxlength="10" aria-label="Điểm đề nghị ' + MC.esc(r.MASV + ' ' + (r.TENTHANHPHAN || '')) + '" value="' + MC.esc(v === undefined || v === null ? '' : v) + '" /></td></tr>';
    }).join(''));
    MC.demDiem();
};
MC.demDiem = function () {
    var n = $("#tblMC_Diem input.mc-o-diem").filter(function () { return $.trim(this.value) !== ''; }).length;
    $("#lblMC_SoDiem").text(n ? 'Đã nhập ' + n + ' điểm đề nghị sửa.' : 'Chưa nhập điểm nào (không bắt buộc nếu chỉ xin mở quyền).');
};
/*------------------------------------------
--[16/12/2026] Diem de nghi tu Excel: tai mau (SV x thanh phan cua lop) -> GV dien cot "Diem de nghi" -> nhap lai
--  Khop theo Ma SV + Thanh phan (ten hoac ky hieu); file chi co 1 thanh phan / khong co cot Thanh phan thi khop theo Ma SV
-------------------------------------------*/
MC.napXlsx = function (fn) {
    if (typeof XLSX !== "undefined" && XLSX.utils && XLSX.read) { fn(); return; }
    var cho = window.__mcXlsxCho = window.__mcXlsxCho || [];
    cho.push(fn);
    if (window.__mcXlsxNap) return;
    window.__mcXlsxNap = true;
    var ds = ["https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js",
        "https://unpkg.com/xlsx-js-style@1.2.0/dist/xlsx.bundle.js",
        "https://cdnjs.cloudflare.com/ajax/libs/xlsx-js-style/1.2.0/xlsx.bundle.js"], i = 0;
    var thu = function () {
        if (i >= ds.length) { window.__mcXlsxNap = false; window.__mcXlsxCho = []; edu.system.alert("Không tải được thư viện Excel (máy không ra được Internet?). Hãy lưu file dạng CSV rồi nhập lại.", "w"); return; }
        var s = document.createElement("script");
        s.src = ds[i];
        s.onload = function () { window.__mcXlsxNap = false; window.__mcXlsxCho.splice(0).forEach(function (f) { f(); }); };
        s.onerror = function () { i++; thu(); };
        document.head.appendChild(s);
    };
    thu();
};
MC.taiMauDiem = function () {
    var g = MC.gui;
    if (!g.diem.length) { edu.system.alert("Chưa có danh sách điểm của lớp.", "w"); return; }
    MC.napXlsx(function () {
        var dong = [["Mã SV", "Họ tên", "Thành phần", "Điểm hiện tại", "Điểm đề nghị"]];
        $("#tblMC_Diem input.mc-o-diem").each(function () {
            var r = g.diem[+this.getAttribute("data-i")];
            if (r) dong.push([r.MASV || '', r.HOTEN || '', r.TENTHANHPHAN || r.KYHIEUTHANHPHAN || '', r.DIEM === null || r.DIEM === undefined ? '' : r.DIEM, $.trim(this.value)]);
        });
        var ws = XLSX.utils.aoa_to_sheet(dong);
        ws["!cols"] = [{ wch: 16 }, { wch: 28 }, { wch: 18 }, { wch: 13 }, { wch: 14 }];
        for (var r = 1; r < dong.length; r++) { var a = XLSX.utils.encode_cell({ r: r, c: 0 }); if (ws[a]) { ws[a].t = 's'; ws[a].z = '@'; } }
        for (var c = 0; c < 5; c++) { var h = XLSX.utils.encode_cell({ r: 0, c: c }); if (ws[h]) ws[h].s = { font: { bold: true }, fill: { fgColor: { rgb: c === 4 ? "FFF2CC" : "E5E7EB" } } }; }
        var wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "DiemDeNghi");
        var ten = String((g.nguCanh && g.nguCanh.moTa) || 'Lop').split(' - ')[0].replace(/[\\\/:*?"<>|·\s]+/g, '_').slice(0, 60);
        XLSX.writeFile(wb, 'DiemDeNghi_' + ten + '.xlsx');
    });
};
MC.nhapDiemFile = function (file) {
    var g = MC.gui, $kq = $("#zoneMC_KQNhapDiem");
    $kq.html('<div class="gs-mo" style="font-size:12.5px;margin:6px 0"><i class="fa fa-spinner fa-spin"></i> Đang đọc file…</div>');
    MC.napXlsx(function () {
        var rd = new FileReader();
        rd.onload = function (e) {
            var rows;
            try {
                var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
                rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
            } catch (ex) { $kq.html('<div class="mc-loi">Không đọc được file: ' + MC.esc(ex.message) + '</div>'); return; }
            MC.apDiemTuBang(rows);
        };
        rd.readAsArrayBuffer(file);
    });
};
MC.apDiemTuBang = function (rows) {
    var g = MC.gui, $kq = $("#zoneMC_KQNhapDiem"), chuan = function (s) { return MC.boDau($.trim(String(s === null || s === undefined ? '' : s))).replace(/\s+/g, ' '); };
    // tim dong tieu de (trong 10 dong dau) co cot Ma SV + Diem de nghi
    var iDau = -1, cMa = -1, cTP = -1, cDiem = -1;
    for (var i = 0; i < Math.min(rows.length, 10) && iDau < 0; i++) {
        var h = (rows[i] || []).map(chuan);
        h.forEach(function (x, j) {
            if (cMa < 0 && (x === 'ma sv' || x === 'masv' || x === 'ma sinh vien' || x === 'ma nguoi hoc' || x === 'ma so')) cMa = j;
            if (cTP < 0 && (x === 'thanh phan' || x === 'thanh phan diem' || x === 'ky hieu')) cTP = j;
            if (cDiem < 0 && (x === 'diem de nghi' || x === 'diem moi' || x === 'diem sua' || x === 'diem dung')) cDiem = j;
        });
        if (cMa >= 0 && cDiem >= 0) iDau = i; else { cMa = cTP = cDiem = -1; }
    }
    if (iDau < 0) { $kq.html('<div class="mc-loi">File phải có dòng tiêu đề với cột "Mã SV" và "Điểm đề nghị" (dùng nút Tải mẫu Excel).</div>'); return; }
    // chi muc o nhap theo SV + thanh phan
    var $o = $("#tblMC_Diem input.mc-o-diem"), theoMa = {}, soTP = {};
    $o.each(function () {
        var r = g.diem[+this.getAttribute("data-i")];
        if (!r) return;
        var ma = chuan(r.MASV);
        (theoMa[ma] = theoMa[ma] || []).push({ o: this, tp: [chuan(r.TENTHANHPHAN), chuan(r.KYHIEUTHANHPHAN)] });
        soTP[chuan(r.TENTHANHPHAN || r.KYHIEUTHANHPHAN)] = 1;
    });
    var motTP = Object.keys(soTP).length === 1, nOk = 0, khongCo = [], sai = [], moHo = [];
    for (var k = iDau + 1; k < rows.length; k++) {
        var d = rows[k] || [], ma = chuan(d[cMa]), v = $.trim(String(d[cDiem] === undefined ? '' : d[cDiem])).replace(',', '.');
        if (!ma || v === '') continue;
        if (!/^\d+(\.\d+)?$/.test(v)) { sai.push(d[cMa] + ': ' + v); continue; }
        var ds = theoMa[ma];
        if (!ds) { khongCo.push(d[cMa]); continue; }
        var tp = cTP >= 0 ? chuan(d[cTP]) : '', khop = ds.filter(function (x) { return tp && x.tp.indexOf(tp) >= 0; });
        if (!khop.length && (ds.length === 1 || (!tp && motTP))) khop = ds.slice(0, 1);
        if (khop.length !== 1) { moHo.push(d[cMa] + (tp ? ' / ' + d[cTP] : '')); continue; }
        khop[0].o.value = v;
        $(khop[0].o).closest("tr").addClass("co");
        nOk++;
    }
    MC.demDiem();
    var ds3 = function (a) { return MC.esc(a.slice(0, 15).join(', ')) + (a.length > 15 ? '… (+' + (a.length - 15) + ')' : ''); };
    var h2 = '<div class="mc-ok" style="font-size:12.5px;margin:6px 0;color:#15803d"><i class="fa fa-check-circle"></i> Đã điền ' + nOk + ' điểm đề nghị từ file. Kiểm tra lại các dòng tô xanh trước khi gửi.</div>';
    if (khongCo.length) h2 += '<div class="mc-loi">Mã SV không có trong lớp / danh sách này (' + khongCo.length + '): ' + ds3(khongCo) + '</div>';
    if (moHo.length) h2 += '<div class="mc-loi">Không xác định được thành phần điểm (' + moHo.length + ') — thêm cột "Thành phần" đúng tên trong bảng: ' + ds3(moHo) + '</div>';
    if (sai.length) h2 += '<div class="mc-loi">Điểm không hợp lệ (' + sai.length + '): ' + ds3(sai) + '</div>';
    $kq.html(h2);
};
MC.veTepCu = function () {
    $("#zoneMC_TepCu").html(MC.gui.tepCu.map(function (t, i) {
        return '<span class="mc-chon-nguoi"><i class="fa fa-paperclip"></i> ' + MC.esc(t.ten) + ' <button type="button" data-bo="' + i + '" aria-label="Bỏ tệp">×</button></span>';
    }).join(''));
};

// Tep vua tai len (chua luu): copy sang thu muc chinh thuc -> [{duongDan, ten}]
MC.layTepMoi = function () {
    var kq = [], strTam = 'MC' + Date.now();
    $(".btnDeleteFileUpuploadMC_Tep").each(function () {
        var src = $(this).attr("title"), ten = $(this).attr("filename") || src;
        if (!src) return;
        var p = src;
        try { if (src.indexOf("unsave_") >= 0) p = edu.system.copyFile(src, strTam) || src; } catch (e) { p = src; }
        kq.push({ duongDan: p, ten: ten });
    });
    return kq;
};

MC.guiDi = function () {
    var g = MC.gui, op = g.op, l = g.loai;
    if (!l) return;
    $("#zoneMC_GuiLoi").html('');
    var dsTruong = [], thieu = null;
    g.truong.forEach(function (t, i) {
        var v = $.trim($("#mcTruong_" + i).val() || '');
        if (t.BATBUOC == 1 && !v && !thieu) thieu = t.TEN;
        if (t.KIEU === 'NGAY' && v && !MC.ngayHopLe(v) && !thieu) thieu = t.TEN + ' (dd/mm/yyyy)';
        if (v) dsTruong.push(t.MA + MC.SEP2 + v.replace(/#[;:]#/g, ' '));
    });
    if (thieu) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Chưa nhập: ' + MC.esc(thieu) + '</div>'); return; }
    var nd = $.trim($("#txtMC_NoiDung").val());
    var dsDiem = [], diemSai = null;
    $("#tblMC_Diem input.mc-o-diem").each(function () {
        var v = $.trim(this.value).replace(',', '.');
        if (!v) return;
        if (!/^\d+(\.\d+)?$/.test(v) && !diemSai) diemSai = v;
        var r = g.diem[+this.getAttribute("data-i")];
        if (r) dsDiem.push(r.QLSV_NGUOIHOC_ID + MC.SEP2 + r.DIEM_THANHPHANDIEM_ID + MC.SEP2 + v);
    });
    if (diemSai) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Điểm đề nghị không hợp lệ: ' + MC.esc(diemSai) + '</div>'); return; }
    if (!nd && !dsTruong.length && !dsDiem.length) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Vui lòng nhập nội dung đề nghị.</div>'); return; }
    if ($("#zoneMC_NguoiNhan").is(":visible") && !g.nguoiNhan && !op.sua) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Vui lòng chọn người nhận đề nghị.</div>'); return; }
    var tep = g.tepCu.concat(MC.layTepMoi());
    if (l.BATBUOCMINHCHUNG == 1 && !tep.length) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Loại đề nghị này bắt buộc đính kèm minh chứng (bản scan / ảnh).</div>'); return; }
    var dsTep = tep.map(function (t) { return t.duongDan + MC.SEP2 + String(t.ten || '').replace(/#[;:]#/g, ' '); });
    var quaDai = [[dsTruong.join(MC.SEP), 'các trường thông tin'], [dsTep.join(MC.SEP), 'danh sách tệp']].filter(function (x) { return x[0].length > 3900; })[0];
    if (quaDai) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Dữ liệu quá dài: ' + quaDai[1] + '. Hãy tách thành nhiều đề nghị.</div>'); return; }
    // [16/12/2026] danh sach diem > ~45 dong (API gioi han 4000 ky tu) -> tu tach thanh nhieu de nghi cung lop, cung minh chung
    var phan = [], cur = [];
    dsDiem.forEach(function (x) {
        if (cur.length && (cur.join(MC.SEP) + MC.SEP + x).length > 3900) { phan.push(cur); cur = []; }
        cur.push(x);
    });
    if (cur.length) phan.push(cur);
    if (phan.length > 1) {
        if (op.sua) { $("#zoneMC_GuiLoi").html('<div class="mc-loi">Danh sách điểm quá dài để gửi lại trong 1 đề nghị (' + dsDiem.length + ' dòng, tối đa khoảng 45). Hãy gửi đề nghị mới.</div>'); return; }
        if (!window.confirm('Có ' + dsDiem.length + ' điểm đề nghị sửa, quá giới hạn 1 đề nghị (khoảng 45 dòng).\nHệ thống sẽ tự gửi thành ' + phan.length + ' đề nghị cho cùng lớp, cùng nội dung và minh chứng.\n\nTiếp tục?')) return;
    }
    var $b = $("#btnMC_Gui").prop("disabled", true).html('<i class="fa fa-spinner fa-spin"></i> Đang gửi…');
    var xong = function (id) {
        $("#modalMC_Gui").modal('hide');
        edu.system.alert(op.sua ? 'Đã gửi lại đề nghị.' : 'Đã gửi đề nghị. Bạn theo dõi tiến độ ở "Đề nghị của tôi".', 's');
        MC.capNhatDem();
        if (typeof op.sau === "function") op.sau(id);
    };
    var loi = function (e) {
        $b.prop("disabled", false).html('<i class="fa fa-paper-plane"></i> ' + (op.sua ? 'Gửi lại' : 'Gửi đề nghị'));
        $("#zoneMC_GuiLoi").html('<div class="mc-loi">' + MC.esc(e) + '</div>');
        $("#modalMC_Gui .modal-body").scrollTop(0);
    };
    var data = {
        'strTieuDe': $.trim($("#txtMC_TieuDe").val()),
        'strNoiDung': nd,
        'strDSTruong': dsTruong.join(MC.SEP),
        'strDSDiem': dsDiem.join(MC.SEP),
        'strDSTep': dsTep.join(MC.SEP)
    };
    if (op.sua) {
        data.strId = op.sua.dn.ID;
        MC.goi('GuiLai_MC_DeNghi', data, function () { xong(op.sua.dn.ID); }, loi);
        return;
    }
    var cn = MC.chucNang(), n = g.nguCanh;
    $.extend(data, {
        'strMC_Loai_Id': l.ID,
        'strMaChucNang': cn.ma,
        'strTenChucNang': cn.ten,
        'strNguCanh_Loai': n ? n.loai : '',
        'strNguCanh_Id': n ? n.id : '',
        'strNguoiNhanChon_Id': g.nguoiNhan ? g.nguoiNhan.ID : '',
        'strLoaiDoiTuong': 'CANBO'
    });
    if (phan.length <= 1) { MC.goi('Gui_MC_DeNghi', data, function (d, raw) { xong(raw && raw.Id); }, loi); return; }
    var guiPhan = function (k, idDau) {
        if (k >= phan.length) {
            $("#modalMC_Gui").modal('hide');
            edu.system.alert('Đã gửi ' + phan.length + ' đề nghị (' + dsDiem.length + ' điểm). Bạn theo dõi tiến độ ở "Đề nghị của tôi".', 's');
            MC.capNhatDem();
            if (typeof op.sau === "function") op.sau(idDau);
            return;
        }
        $b.html('<i class="fa fa-spinner fa-spin"></i> Đang gửi ' + (k + 1) + '/' + phan.length + '…');
        var dk = $.extend({}, data, {
            'strTieuDe': (data.strTieuDe || l.TEN || 'Đề nghị sửa điểm') + ' (phần ' + (k + 1) + '/' + phan.length + ')',
            'strDSDiem': phan[k].join(MC.SEP)
        });
        MC.goi('Gui_MC_DeNghi', dk, function (d, raw) { guiPhan(k + 1, idDau || (raw && raw.Id)); },
            function (e) { loi((k ? 'Đã gửi ' + k + '/' + phan.length + ' phần; phần ' + (k + 1) + ' lỗi: ' : '') + e); });
    };
    guiPhan(0, null);
};

/*------------------------------------------
--Discription: Popup chi tiet / xu ly de nghi
-------------------------------------------*/
MC.htmlCT = function () {
    return '<div class="modal fade gs-modal" id="modalMC_CT" tabindex="-1" role="dialog" aria-labelledby="lblMC_CTTen">'
        + '<div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable" role="document"><div class="modal-content">'
        + '<div class="gs-mh"><div class="gs-mh-trai"><div class="gs-mh-icon"><i class="fa fa-file-text-o"></i></div>'
        + '<div style="min-width:0"><div class="gs-mh-ten" id="lblMC_CTTen">Đề nghị</div><div class="gs-mh-chip" id="zoneMC_CTChip"></div></div></div>'
        + '<button type="button" class="gs-mh-dong" data-dismiss="modal" data-bs-dismiss="modal" aria-label="Đóng"><i class="fa fa-times"></i></button></div>'
        + '<div class="modal-body" id="zoneMC_CTThan"></div>'
        + '<div class="gs-chan" style="flex-direction:column;align-items:stretch" id="zoneMC_CTChan"></div>'
        + '</div></div></div>';
};

MC.ct = MC.ct || { id: null, d: null, cb: null };

MC.moChiTiet = function (strId, cbDoi) {
    if (!$("#modalMC_CT").length) {
        $("body").append(MC.htmlCT());
        $("#zoneMC_CTChan").on("click", "button[data-tt]", function () { MC.xuLy(this.getAttribute("data-tt"), this.getAttribute("data-ly")); });
    }
    MC.ct.id = strId; MC.ct.cb = cbDoi;
    $("#zoneMC_CTThan").html('<div class="gs-trong-nho"><i class="fa fa-spinner fa-spin"></i> Đang tải…</div>');
    $("#zoneMC_CTChan").html('');
    MC.moModal($("#modalMC_CT"));
    MC.taiChiTiet();
};

MC.taiChiTiet = function () {
    MC.goi('LayTTMC_DeNghi', { 'strId': MC.ct.id }, function (d) {
        MC.ct.d = d;
        MC.veChiTiet(d);
    }, function (e) { $("#zoneMC_CTThan").html('<div class="mc-loi">' + MC.esc(e) + '</div>'); });
};

MC.veChiTiet = function (d) {
    var dn = MC.mang(d.rsDeNghi)[0];
    if (!dn) { $("#zoneMC_CTThan").html('<div class="mc-loi">Không tìm thấy đề nghị.</div>'); return; }
    var dl = MC.mang(d.rsDuLieu), xl = MC.mang(d.rsXuLy), buoc = MC.mang(d.rsBuoc);
    $("#lblMC_CTTen").text(dn.TIEUDE || dn.TENLOAI);
    $("#zoneMC_CTChip").html('<span>' + MC.esc(dn.SODENGHI) + '</span><span>' + MC.esc(dn.TENLOAI) + '</span><span>' + MC.esc(dn.TENTRANGTHAI) + '</span>');
    var tt = function (k, v) { return v ? '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>' : ''; };
    var h = '';
    if (dn.LOIHANHDONG) h += '<div class="mc-loi"><b>Thực hiện tự động chưa thành công:</b> ' + MC.esc(dn.LOIHANHDONG) + '</div>';
    else if (dn.KETQUAHANHDONG && dn.TRANGTHAI === 'HOANTHANH') h += '<div class="mc-ok"><i class="fa fa-check-circle"></i> ' + MC.esc(dn.KETQUAHANHDONG) + '</div>';
    h += '<div class="gs-khoi"><div class="gs-khoi-ten"><i class="fa fa-random"></i> Tiến độ</div><ul class="mc-luong">'
        + buoc.map(function (b, i) {
            return '<li class="' + MC.esc(b.TINHTRANG) + '"><b>' + (b.TINHTRANG === 'DAQUA' ? '<i class="fa fa-check"></i>' : (i + 1)) + '</b>' + MC.esc(b.TEN)
                + (b.NGUOINHAN ? ' <span class="mc-nn">· ' + MC.esc(b.NGUOINHAN) + '</span>' : ' <span class="mc-nn">· (quản lý loại đề nghị)</span>') + '</li>';
        }).join('') + '</ul></div>';
    h += '<div class="gs-khoi"><div class="gs-khoi-ten"><i class="fa fa-info-circle"></i> Thông tin</div><div class="gs-tt">'
        + tt('Người gửi', MC.esc(dn.NGUOIGUI)) + tt('Đơn vị', MC.esc(dn.TENDONVI)) + tt('Ngày gửi', MC.esc(MC.ngay(dn.NGAYGUI)))
        + tt('Hạn xử lý bước hiện tại', dn.TRANGTHAI === 'CHODUYET' ? MC.esc(MC.ngay(dn.HANXULY)) : '')
        + tt('Gửi từ chức năng', MC.esc(dn.TENCHUCNANG)) + tt('Lớp HP / danh sách thi', MC.esc(dn.NGUCANH_MOTA))
        + tt('Học kỳ', MC.esc(dn.TENHOCKY)) + tt('Người nhận do người gửi chọn', MC.esc(dn.NGUOINHANCHON))
        + tt('Bước hiện tại', dn.TRANGTHAI === 'CHODUYET' || dn.TRANGTHAI === 'TRALAI' ? MC.esc(dn.TENBUOC) : '')
        + tt('Kết thúc', MC.esc(MC.ngay(dn.NGAYKETTHUC))) + '</div>';
    var truong = dl.filter(function (x) { return x.NHOM === 'TRUONG'; });
    if (truong.length || dn.NOIDUNG) {
        h += '<div class="gs-tt" style="margin-top:12px">' + truong.map(function (x) { return tt(MC.esc(x.TEN), MC.esc(x.GIATRI)); }).join('') + '</div>';
        if (dn.NOIDUNG) h += '<div style="margin-top:12px"><div class="k" style="font-size:12px;color:#6b7280">Nội dung</div><div class="mc-tl-nd" style="background:#f7f9fc;border-radius:8px;padding:9px 12px;white-space:pre-wrap">' + MC.esc(dn.NOIDUNG) + '</div></div>';
    }
    h += '</div>';
    var diem = dl.filter(function (x) { return x.NHOM === 'DIEM'; });
    if (diem.length) {
        h += '<div class="gs-khoi"><div class="gs-khoi-ten"><i class="fa fa-pencil-square-o"></i> Điểm đề nghị sửa (' + diem.length + ')</div><div class="mc-bang-boc"><table class="gs-bang"><thead><tr><th>Sinh viên</th><th>Thành phần</th><th style="text-align:center">Lúc gửi</th><th style="text-align:center">Đề nghị</th><th style="text-align:center">Hiện tại</th><th>Sửa gần nhất</th></tr></thead><tbody>'
            + diem.map(function (x) {
                var daSua = x.DIEMHIENTAI !== null && x.DIEMHIENTAI !== undefined && String(x.DIEMHIENTAI) === String(x.GIATRI);
                return '<tr><td>' + MC.esc(x.TEN) + '</td><td>' + MC.esc(x.THAMCHIEU_TEN) + '</td><td style="text-align:center"><span class="mc-diem-cu">' + MC.esc(x.GIATRICU) + '</span></td>'
                    + '<td style="text-align:center"><span class="mc-diem-moi">' + MC.esc(x.GIATRI) + '</span></td>'
                    + '<td style="text-align:center">' + MC.esc(x.DIEMHIENTAI) + (daSua ? ' <i class="fa fa-check" style="color:#15803d" title="Đã sửa đúng điểm đề nghị"></i>' : '') + '</td>'
                    + '<td><span class="gs-mo">' + MC.esc((x.NGUOISUACUOI || '') + (x.NGAYSUACUOI ? ' · ' + MC.ngay(x.NGAYSUACUOI) : '')) + '</span></td></tr>';
            }).join('') + '</tbody></table></div></div>';
    }
    var tep = dl.filter(function (x) { return x.NHOM === 'TEP'; });
    h += '<div class="gs-khoi"><div class="gs-khoi-ten"><i class="fa fa-paperclip"></i> Minh chứng (' + tep.length + ')</div><div class="gs-nhan-hang">'
        + (tep.length ? tep.map(function (x) { return '<a class="mc-tep" href="' + MC.esc(MC.urlTep(x.MA)) + '" target="_blank" rel="noopener"><i class="fa fa-file-o"></i><span>' + MC.esc(x.TEN) + '</span></a>'; }).join('') : '<span class="gs-mo">Không có tệp đính kèm</span>')
        + '</div></div>';
    h += '<div class="gs-khoi"><div class="gs-khoi-ten"><i class="fa fa-history"></i> Lịch sử xử lý</div><ul class="mc-tl">'
        + xl.map(function (x) {
            return '<li class="t-' + MC.esc(x.THAOTAC) + '"><span class="mc-cham"></span><div class="mc-tl-dau"><span><b>' + MC.esc(MC.tenThaoTac[x.THAOTAC] || x.THAOTAC) + '</b>'
                + (x.TENBUOC ? ' <span class="gs-mo">· ' + MC.esc(x.TENBUOC) + '</span>' : '') + '</span><span class="mc-tl-gio">' + MC.esc(x.NGUOITHUCHIEN || '') + ' · ' + MC.esc(MC.ngay(x.NGAYTHUCHIEN)) + '</span></div>'
                + (x.YKIEN ? '<div class="mc-tl-nd">' + MC.esc(x.YKIEN) + '</div>' : '') + (x.KETQUA ? '<div class="mc-tl-kq">' + MC.esc(x.KETQUA) + '</div>' : '') + '</li>';
        }).join('') + '</ul></div>';
    $("#zoneMC_CTThan").html(h);

    // nut theo vai tro
    var nut = [];
    var buocCuoi = buoc.length && buoc[buoc.length - 1].TINHTRANG === 'HIENTAI';
    if (dn.LAXULY == 1 && dn.TRANGTHAI === 'CHODUYET' && dn.MALOAI === 'XIN_SUADIEM' && buocCuoi) {
        // [16/12/2026] UTT: Khao thi co 3 lua chon - Mo / Khong mo (qua han) / Khong mo (minh chung chua dam bao)
        nut.push('<button type="button" class="gs-nut gs-nut-xoa" data-tt="TUCHOI" data-ly="Không mở: quá hạn sửa điểm"><i class="fa fa-clock-o"></i> Không mở – quá hạn</button>');
        nut.push('<button type="button" class="gs-nut gs-nut-xoa" data-tt="TUCHOI" data-ly="Không mở: minh chứng chưa đảm bảo"><i class="fa fa-file-excel-o"></i> Không mở – minh chứng chưa đảm bảo</button>');
        if (dn.DUOCTRALAI != 0) nut.push('<button type="button" class="gs-nut gs-nut-cam" data-tt="TRALAI"><i class="fa fa-reply"></i> Trả lại bổ sung</button>');
        nut.push('<button type="button" class="gs-nut gs-nut-luc" data-tt="DUYET"><i class="fa fa-unlock"></i> Mở cho sửa điểm</button>');
    } else if (dn.LAXULY == 1 && dn.TRANGTHAI === 'CHODUYET') {
        nut.push('<button type="button" class="gs-nut gs-nut-xoa" data-tt="TUCHOI"><i class="fa fa-ban"></i> Từ chối</button>');
        if (dn.DUOCTRALAI != 0) nut.push('<button type="button" class="gs-nut gs-nut-cam" data-tt="TRALAI"><i class="fa fa-reply"></i> Trả lại bổ sung</button>');
        nut.push('<button type="button" class="gs-nut gs-nut-luc" data-tt="DUYET"><i class="fa fa-check"></i> Đồng ý' + (buoc.length && buoc[buoc.length - 1].TINHTRANG === 'HIENTAI' ? (dn.TENHANHDONG ? ' & ' + MC.esc(dn.TENHANHDONG.toLowerCase()) : '') : ' & chuyển bước') + '</button>');
    }
    if (dn.LAQUANLY == 1 && dn.TRANGTHAI === 'DADUYET') {
        if (dn.TENHANHDONG) nut.push('<button type="button" class="gs-nut gs-nut-phu" data-tt="THUCHIEN"><i class="fa fa-refresh"></i> Thực hiện lại: ' + MC.esc(dn.TENHANHDONG) + '</button>');
        nut.push('<button type="button" class="gs-nut gs-nut-luc" data-tt="HOANTHANH"><i class="fa fa-check-square-o"></i> Đánh dấu đã thực hiện</button>');
    }
    if (dn.LANGUOIGUI == 1 && (dn.TRANGTHAI === 'CHODUYET' || dn.TRANGTHAI === 'TRALAI')) nut.unshift('<button type="button" class="gs-nut gs-nut-xoa" data-tt="HUY"><i class="fa fa-times"></i> Hủy đề nghị</button>');
    if (dn.LANGUOIGUI == 1 && dn.TRANGTHAI === 'TRALAI') nut.push('<button type="button" class="gs-nut gs-nut-chinh" data-tt="GUILAI"><i class="fa fa-pencil"></i> Bổ sung & gửi lại</button>');
    $("#zoneMC_CTChan").html('<div class="gs-o mc-ykien" style="margin:0 0 10px"><label for="txtMC_YKien">Ý kiến / lý do</label><textarea id="txtMC_YKien" class="form-control" rows="2" maxlength="4000" placeholder="Bắt buộc khi trả lại hoặc từ chối"></textarea></div>'
        + '<div class="mc-nut-xl"><button type="button" class="gs-nut gs-nut-phu" data-tt="YKIEN"><i class="fa fa-comment-o"></i> Gửi ý kiến</button>' + nut.join('')
        + '<button type="button" class="gs-nut gs-nut-phu" data-dismiss="modal" data-bs-dismiss="modal">Đóng</button></div>');
};

function buocCuoiCT(d) { var b = MC.mang(d && d.rsBuoc); return b.length && b[b.length - 1].TINHTRANG === 'HIENTAI'; }
MC.xuLy = function (tt, strLyDo) {
    var d = MC.ct.d, dn = MC.mang(d && d.rsDeNghi)[0];
    if (!dn) return;
    var yk = $.trim($("#txtMC_YKien").val());
    if (strLyDo) yk = strLyDo + (yk ? '. ' + yk : ''); // lua chon "Khong mo" cua Khao thi
    if (tt === 'GUILAI') {
        $("#modalMC_CT").modal('hide');
        MC.moGui({ sua: { dn: dn, duLieu: MC.mang(d.rsDuLieu) }, sau: function () { if (typeof MC.ct.cb === "function") MC.ct.cb(); } });
        return;
    }
    if ((tt === 'TUCHOI' || tt === 'TRALAI' || tt === 'YKIEN') && !yk) {
        edu.system.alert(tt === 'YKIEN' ? 'Vui lòng nhập ý kiến.' : 'Vui lòng nhập lý do trả lại / từ chối.', 'w');
        $("#txtMC_YKien").focus();
        return;
    }
    var ten = strLyDo ? strLyDo.toLowerCase() : null;
    if (!ten && tt === 'DUYET' && dn.MALOAI === 'XIN_SUADIEM' && buocCuoiCT(d)) ten = 'mở cho sửa điểm';
    ten = ten || { DUYET: 'đồng ý', TUCHOI: 'từ chối', TRALAI: 'trả lại', THUCHIEN: 'thực hiện lại hành động', HOANTHANH: 'đánh dấu đã thực hiện', HUY: 'hủy' }[tt];
    var chay = function () {
        var $b = $('#zoneMC_CTChan button[data-tt="' + tt + '"]').prop("disabled", true);
        var xong = function () {
            edu.system.alert('Đã cập nhật đề nghị.', 's');
            MC.capNhatDem();
            if (typeof MC.ct.cb === "function") MC.ct.cb();
            MC.taiChiTiet();
        };
        var loi = function (e) { $b.prop("disabled", false); edu.system.alert(e, 'w'); };
        if (tt === 'HUY') MC.goi('Huy_MC_DeNghi', { 'strId': dn.ID, 'strYKien': yk }, xong, loi);
        else MC.goi('XuLy_MC_DeNghi', { 'strId': dn.ID, 'strThaoTac': tt, 'strYKien': yk }, xong, loi);
    };
    if (tt === 'YKIEN') chay();
    else MC.xacNhan('Xác nhận ' + ten + ' đề nghị ' + MC.esc(dn.SODENGHI) + '?', chay);
};

/*------------------------------------------
--Discription: Nut "De nghi" tren thanh duong dan chuc nang + so dem
-------------------------------------------*/
MC.dem = MC.dem || null;
MC.capNhatDem = function () {
    MC.goi('LayDemMC_DeNghi', {}, function (dt) {
        var r = MC.mang(dt)[0] || {};
        MC.dem = { choToi: +r.CHOTOI || 0, traLai: +r.TRALAI || 0, dangXuLy: +r.DANGXULY || 0 };
        MC.veNut();
    }, function () { MC.dem = { loi: true }; MC.veNut(); });
};
MC.veNut = function () {
    var $p = $("#lblPath_ChucNang");
    if (!$p.length || (MC.dem && MC.dem.loi)) { $("#btnMC_DeNghi").remove(); return; }
    var $b = $("#btnMC_DeNghi");
    if (!$b.length) {
        $b = $('<a id="btnMC_DeNghi" role="button" tabindex="0" title="Gửi đề nghị (một cửa) từ chức năng này"><i class="fa fa-paper-plane-o"></i> Đề nghị</a>');
        $p.prepend($b);
    }
    var n = MC.dem ? MC.dem.choToi + MC.dem.traLai : 0;
    $b.find(".mc-dem").remove();
    if (n) $b.append('<span class="mc-dem" title="' + MC.dem.choToi + ' đề nghị chờ bạn xử lý, ' + MC.dem.traLai + ' đề nghị bị trả lại">' + (n > 99 ? '99+' : n) + '</span>');
};

window.edu = window.edu || {};
edu.motCua = edu.motCua || {};
edu.motCua.datNguCanh = function (strLoai, strId, strMoTa) {
    MC.nguCanh = strId ? { loai: strLoai, id: strId, moTa: strMoTa || '', chucNang_Id: edu.system.strChucNang_Id } : null;
};
edu.motCua.xoaNguCanh = function () { MC.nguCanh = null; };
edu.motCua.mo = function (op) { MC.moGui(op); };
edu.motCua.xem = function (strId, cb) { MC.moChiTiet(strId, cb); };

if (!MC._daGanNut) {
    MC._daGanNut = true;
    $(document).on("click keydown", "#btnMC_DeNghi", function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        MC.moGui();
    });
    var gan = function () {
        var el = document.getElementById("lblPath_ChucNang");
        if (!el || el._mcObs) return !!el;
        el._mcObs = new MutationObserver(function () {
            if (!document.getElementById("btnMC_DeNghi")) MC.veNut();
        });
        el._mcObs.observe(el, { childList: true });
        return true;
    };
    var thu = 0, t = setInterval(function () {
        if (gan() || ++thu > 60) {
            clearInterval(t);
            if (window.edu && edu.system && edu.system.userId) MC.capNhatDem();
        }
    }, 1000);
    setInterval(function () { if (MC.dem && !MC.dem.loi && document.visibilityState === "visible") MC.capNhatDem(); }, 5 * 60 * 1000);
}

/*------------------------------------------
--Discription: Xuat Excel cac bang (giong GSThi.xuatChuan): op {tieuDe, thongTin[], bang[{id, ten}]}
-------------------------------------------*/
MC.xuat = function (op) {
    var dsBang = (op.bang || []).filter(function (b) { return $("#" + b.id).length; });
    if (!dsBang.length) return;
    var chu = function (el) {
        var $c = $(el).clone();
        $c.find(".mc-khongxuat").remove();
        return MC.esc($.trim($c.text().replace(/\s+/g, ' ')));
    };
    var phan = [], N = 1;
    dsBang.forEach(function (b) {
        var $t = $("#" + b.id), dau = [], dong = [];
        $t.find("thead tr:last th").each(function () { if (!$(this).hasClass("mc-khongxuat")) dau.push(chu(this)); });
        $t.find("tbody tr:visible").each(function () {
            var o = [];
            $(this).children("td").each(function () { if (!$(this).hasClass("mc-khongxuat")) o.push(chu(this)); });
            if (o.length <= 1 && dau.length > 1) return;
            dong.push(o);
        });
        N = Math.max(N, dau.length);
        phan.push({ ten: b.ten || '', dau: dau, dong: dong });
    });
    var hang = function (o, st) {
        var s = '<tr>';
        o.forEach(function (x, i) {
            var cs = (i === o.length - 1 && o.length < N) ? ' colspan="' + (N - o.length + 1) + '"' : '';
            s += '<td' + cs + (st ? ' style="' + st + '"' : '') + '>' + x + '</td>';
        });
        return s + '</tr>';
    };
    var html = '<thead><tr><th colspan="' + N + '">' + MC.esc(op.tieuDe || 'BÁO CÁO') + '</th></tr></thead><tbody>';
    (op.thongTin || []).forEach(function (x) { html += hang([MC.esc(x)]); });
    phan.forEach(function (p, i) {
        html += hang(['']);
        if (phan.length > 1) html += hang([(i + 1) + '. ' + MC.esc(p.ten).toUpperCase()], 'font-weight:bold');
        html += hang(p.dau, 'font-weight:bold');
        if (!p.dong.length) html += hang(['(Không có dữ liệu)']);
        p.dong.forEach(function (o) { html += hang(o); });
    });
    html += '</tbody>';
    $("#tblMC_XuatTam").remove();
    $('<table id="tblMC_XuatTam" style="position:absolute;left:-20000px;top:0;border-collapse:collapse;font-size:13px"></table>').html(html).appendTo("body");
    $("#tblMC_XuatTam td, #tblMC_XuatTam th").css({ padding: "4px 10px", "white-space": "nowrap" });
    if (edu.system && typeof edu.system.reportAllTable_User === "function") edu.system.reportAllTable_User("tblMC_XuatTam");
    else edu.system.alert("Trang chưa hỗ trợ xuất Excel.", "w");
};

// Do combo loai de nghi (cho bo loc)
MC.napLoai = function (strDrop_Id, strNhanTatCa, cb) {
    MC.goi('LayDSMC_Loai', { 'strTuKhoa': '', 'strHieuLuc': '' }, function (dt) {
        var a = MC.mang(dt);
        $("#" + strDrop_Id).html('<option value="">' + MC.esc(strNhanTatCa || 'Tất cả loại') + '</option>' + a.map(function (l) {
            return '<option value="' + MC.esc(l.ID) + '">' + MC.esc(l.TEN) + (l.HIEULUC == 0 ? ' (ngừng)' : '') + '</option>';
        }).join(''));
        if (typeof cb === "function") cb(a);
    }, function () { });
};
