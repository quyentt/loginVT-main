/*----------------------------------------------
--Author: AICreate
--Date of created: 10/12/2026
--Note: Danh sach de nghi 1 cua — dung chung cho 2 man:
--  denghicuatoi.html (cheDo CUATOI) va xulydenghi.html (tab CHOTOI / DAXULY / TATCA)
--  op: { khung: id section, tienTo: 'MCT' | 'MCX', cheDo, coNguoiGui }
----------------------------------------------*/
function MCDanhSach(op) { this.op = op || {}; };
MCDanhSach.prototype = {
    ds: [],
    cheDo: '',

    init: function () {
        var me = this, t = me.op.tienTo;
        me.cheDo = me.op.cheDo;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        MC.napLoai("drop" + t + "_Loai");
        me.getDS();
        if (t === 'MCX') me.demCho();

        $("#btn" + t + "_Xem").click(function () { me.getDS(); });
        $("#txt" + t + "_TuKhoa").keydown(function (e) { if (e.key === "Enter") me.getDS(); });
        $("#drop" + t + "_Loai, #drop" + t + "_TrangThai, #txt" + t + "_TuNgay, #txt" + t + "_DenNgay").on("change", function () { me.getDS(); });
        $("#btnMCT_Gui").click(function () {
            MC.moGui({ sau: function () { me.getDS(); } });
        });
        $("#tabMCX").on("click", "button[data-chedo]", function () {
            $("#tabMCX button").removeClass("on").attr("aria-selected", "false");
            $(this).addClass("on").attr("aria-selected", "true");
            me.cheDo = this.getAttribute("data-chedo");
            me.getDS();
        });
        $("#tbl" + t).on("click keydown", "tr[data-i]", function (e) {
            if (e.type === "keydown" && e.key !== "Enter") return;
            var r = me.ds[+this.getAttribute("data-i")];
            if (r) MC.moChiTiet(r.ID, function () { me.getDS(); if (t === 'MCX') me.demCho(); });
        });
        $("#btn" + t + "_Excel").click(function () {
            MC.xuat({
                tieuDe: t === 'MCT' ? 'DANH SÁCH ĐỀ NGHỊ CỦA TÔI' : 'DANH SÁCH ĐỀ NGHỊ',
                thongTin: ['Ngày xuất: ' + MC.homNay()],
                bang: [{ id: 'tbl' + t, ten: 'Đề nghị' }]
            });
        });
        // mo truc tiep 1 de nghi qua ?mcid= (link tu thong bao)
        var m = /[?&#]mcid=([A-Za-z0-9]+)/.exec(location.href);
        if (m) MC.moChiTiet(m[1], function () { me.getDS(); });
    },

    ngay: function (strId) {
        var v = $("#" + strId).val() || '';
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
        return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
    },

    /*------------------------------------------
    --Discription: [1] ACCESS DB
    -------------------------------------------*/
    getDS: function () {
        var me = this, t = me.op.tienTo, n = me.op.coNguoiGui ? 8 : 7;
        $("#tbl" + t + " tbody").html('<tr><td colspan="' + n + '" class="gs-mo" style="text-align:center;padding:30px"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        MC.goi('LayDSMC_DeNghi', {
            'strTuKhoa': $.trim($("#txt" + t + "_TuKhoa").val()),
            'strCheDo': me.cheDo,
            'strMC_Loai_Id': $("#drop" + t + "_Loai").val() || '',
            'strTrangThai': $("#drop" + t + "_TrangThai").val() || '',
            'strTuNgay': me.ngay("txt" + t + "_TuNgay"),
            'strDenNgay': me.ngay("txt" + t + "_DenNgay")
        }, function (dt) {
            me.ds = MC.mang(dt);
            me.genTable();
        }, function (e) {
            $("#tbl" + t + " tbody").html('<tr><td colspan="' + n + '"><div class="mc-tl-loi" style="padding:16px">' + MC.esc(e) + '</div></td></tr>');
        });
    },

    demCho: function () {
        MC.goi('LayDemMC_DeNghi', {}, function (dt) {
            var r = MC.mang(dt)[0] || {};
            $("#lblMCX_DemCho").text(+r.CHOTOI || 0);
        }, function () { });
    },

    /*------------------------------------------
    --Discription: [2] GEN HTML
    -------------------------------------------*/
    genTable: function () {
        var me = this, t = me.op.tienTo, n = me.op.coNguoiGui ? 8 : 7;
        $("#lbl" + t + "_So").text(me.ds.length ? '(' + me.ds.length + ')' : '');
        if (t === 'MCT') {
            var dem = { dang: 0, tl: 0, xong: 0, tc: 0 };
            me.ds.forEach(function (r) {
                if (r.TRANGTHAI === 'CHODUYET' || r.TRANGTHAI === 'DADUYET') dem.dang++;
                else if (r.TRANGTHAI === 'TRALAI') dem.tl++;
                else if (r.TRANGTHAI === 'HOANTHANH') dem.xong++;
                else dem.tc++;
            });
            $("#lblMCT_Dang").text(dem.dang); $("#lblMCT_TraLai").text(dem.tl); $("#lblMCT_Xong").text(dem.xong); $("#lblMCT_TuChoi").text(dem.tc);
        }
        if (!me.ds.length) {
            var tb = me.cheDo === 'CHOTOI' ? ['fa-inbox', 'Không có đề nghị nào chờ bạn xử lý', 'Khi có đề nghị gửi đến bạn, số đếm sẽ hiện ở nút "Đề nghị" trên thanh chức năng.']
                : me.cheDo === 'CUATOI' ? ['fa-paper-plane-o', 'Bạn chưa gửi đề nghị nào', 'Bấm "Gửi đề nghị mới", hoặc bấm nút "Đề nghị" ngay trên màn hình đang làm (ví dụ màn Nhập điểm).']
                    : ['fa-search', 'Không có đề nghị phù hợp', 'Thử bỏ bớt điều kiện lọc.'];
            $("#tbl" + t + " tbody").html('<tr><td colspan="' + n + '" style="padding:0;border:0">' + MC.trong(tb[0], tb[1], tb[2]) + '</td></tr>');
            return;
        }
        $("#tbl" + t + " tbody").html(me.ds.map(function (r, i) {
            var buoc = (r.TRANGTHAI === 'CHODUYET' || r.TRANGTHAI === 'TRALAI') && r.TENBUOC
                ? MC.esc(r.TENBUOC) + ' <span class="gs-mo">(' + (r.THUTUBUOC || '?') + '/' + (r.TONGSOBUOC || '?') + ')</span>' : '<span class="gs-mo">—</span>';
            var tt = MC.nhanTT(r.TRANGTHAI, r.TENTRANGTHAI);
            if (r.LAXULY == 1 && r.TRANGTHAI === 'CHODUYET') tt += ' <span class="gs-nhan n-chinh" title="Bạn là người xử lý bước này">Đến lượt bạn</span>';
            if (r.LOIHANHDONG) tt += '<div class="mc-tl-loi"><i class="fa fa-exclamation-triangle"></i> Thực hiện tự động lỗi</div>';
            var phu = [MC.esc(r.TENLOAI)];
            if (r.SODIEM > 0) phu.push(r.SODIEM + ' điểm');
            if (r.SOTEP > 0) phu.push('<i class="fa fa-paperclip"></i> ' + r.SOTEP);
            return '<tr class="mc-dong' + (r.QUAHAN == 1 ? ' mc-qh' : '') + '" data-i="' + i + '" tabindex="0" title="Bấm để xem chi tiết">'
                + '<td><span class="mc-so">' + MC.esc(r.SODENGHI) + '</span></td>'
                + '<td><div class="mc-tieude">' + MC.esc(r.TIEUDE || r.TENLOAI) + '</div><div class="mc-phu">' + phu.join(' · ') + '</div></td>'
                + (me.op.coNguoiGui ? '<td>' + MC.esc(r.NGUOIGUI) + (r.TENDONVI ? '<div class="mc-phu">' + MC.esc(r.TENDONVI) + '</div>' : '') + '</td>' : '')
                + '<td>' + (r.NGUCANH_MOTA ? MC.esc(r.NGUCANH_MOTA) : '<span class="gs-mo">—</span>') + '</td>'
                + '<td>' + buoc + '</td>'
                + '<td>' + tt + '</td>'
                + '<td style="white-space:nowrap">' + MC.esc(MC.ngay(r.NGAYGUI)) + '</td>'
                + '<td style="white-space:nowrap">' + (r.TRANGTHAI === 'CHODUYET' && r.HANXULY ? MC.esc(MC.ngay(r.HANXULY)) + (r.QUAHAN == 1 ? ' <span class="gs-nhan n-cam">Quá hạn</span>' : '') : '<span class="gs-mo">—</span>') + '</td>'
                + '</tr>';
        }).join(''));
    }
};
