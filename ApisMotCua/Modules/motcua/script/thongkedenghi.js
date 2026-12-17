/*----------------------------------------------
--Author: AICreate
--Date of created: 10/12/2026
--Note: Thong ke de nghi 1 cua + thong ke sua diem theo hoc ky (PKG_MC_DENGHI)
----------------------------------------------*/
function MCThongKe() { };
MCThongKe.prototype = {
    dsSD: [],
    daTaiSD: false,

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: Initial system
        -------------------------------------------*/
        MC.napLoai("dropMCK_Loai");
        me.getTongHop();
        $("#btnMCK_Xem").click(function () { me.getTongHop(); });
        $("#dropMCK_Loai, #txtMCK_TuNgay, #txtMCK_DenNgay").on("change", function () { me.getTongHop(); });
        $("#tabMCK").on("click", "button[data-tab]", function () {
            var tab = this.getAttribute("data-tab");
            $("#tabMCK button").removeClass("on").attr("aria-selected", "false");
            $(this).addClass("on").attr("aria-selected", "true");
            $("#zoneMCK_TONGHOP").toggle(tab === 'TONGHOP');
            $("#zoneMCK_SUADIEM").toggle(tab === 'SUADIEM');
            if (tab === 'SUADIEM' && !me.daTaiSD) { me.daTaiSD = true; me.napHocKy(); }
        });
        $("#btnMCK_SDXem").click(function () { me.getSuaDiem(); });
        $("#dropMCK_HocKy, #txtMCK_SDTuNgay, #txtMCK_SDDenNgay").on("change", function () { me.getSuaDiem(); });
        $("#dropMCK_SDBoMon").on("change", function () { me.genSuaDiem(); });
        $("#txtMCK_SDLoc").on("input", function () {
            var q = MC.boDau($.trim(this.value));
            $("#tblMCK_SuaDiem tbody tr").each(function () { $(this).toggle(!q || MC.boDau($(this).text()).indexOf(q) >= 0); });
        });
        $("#btnMCK_Excel").click(function () {
            MC.xuat({ tieuDe: 'THỐNG KÊ ĐỀ NGHỊ MỘT CỬA', thongTin: me.thongTinLoc(), bang: [{ id: 'tblMCK_Loai', ten: 'Theo loại đề nghị' }, { id: 'tblMCK_DonVi', ten: 'Theo đơn vị' }] });
        });
        $("#btnMCK_SDExcel").click(function () {
            MC.xuat({ tieuDe: 'THỐNG KÊ SỬA ĐIỂM', thongTin: ['Học kỳ: ' + ($("#dropMCK_HocKy option:selected").text() || 'Tất cả'), 'Bộ môn: ' + ($("#dropMCK_SDBoMon option:selected").text() || 'Tất cả'), 'Ngày xuất: ' + MC.homNay()], bang: [{ id: 'tblMCK_SuaDiem', ten: 'Sửa điểm' }] });
        });
    },

    ngay: function (strId) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($("#" + strId).val() || '');
        return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
    },
    thongTinLoc: function () {
        var a = [];
        if ($("#dropMCK_Loai").val()) a.push('Loại: ' + $("#dropMCK_Loai option:selected").text());
        if (this.ngay("txtMCK_TuNgay") || this.ngay("txtMCK_DenNgay")) a.push('Thời gian gửi: ' + (this.ngay("txtMCK_TuNgay") || '…') + ' - ' + (this.ngay("txtMCK_DenNgay") || '…'));
        a.push('Ngày xuất: ' + MC.homNay());
        return a;
    },

    /*------------------------------------------
    --Discription: [1] ACCESS DB
    -------------------------------------------*/
    getTongHop: function () {
        var me = this;
        $("#tblMCK_Loai tbody, #tblMCK_DonVi tbody").html('<tr><td colspan="10" class="gs-mo" style="text-align:center;padding:24px"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        MC.goi('LayThongKeMC_DeNghi', {
            'strTuNgay': me.ngay("txtMCK_TuNgay"),
            'strDenNgay': me.ngay("txtMCK_DenNgay"),
            'strMC_Loai_Id': $("#dropMCK_Loai").val() || ''
        }, function (d) {
            me.genTongHop(MC.mang(d.rsTheoLoai), MC.mang(d.rsTheoDonVi));
        }, function (e) {
            $("#tblMCK_Loai tbody").html('<tr><td colspan="10"><div class="mc-tl-loi" style="padding:14px">' + MC.esc(e) + '</div></td></tr>');
            $("#tblMCK_DonVi tbody").html('');
        });
    },
    napHocKy: function () {
        var me = this;
        MC.goi('LayDSThoiGianDaoTao', {}, function (dt) {
            var a = MC.mang(dt);
            $("#dropMCK_HocKy").html('<option value="">Tất cả học kỳ</option>' + a.map(function (h) {
                return '<option value="' + MC.esc(h.ID) + '">' + MC.esc(h.TEN) + '</option>';
            }).join(''));
            if (a.length) $("#dropMCK_HocKy").val(a[0].ID);
            if ($.fn.select2) { try { $("#dropMCK_HocKy").select2({ width: '100%' }); } catch (e) { } }
            me.getSuaDiem();
        }, function () { me.getSuaDiem(); });
    },
    getSuaDiem: function () {
        var me = this;
        $("#tblMCK_SuaDiem tbody").html('<tr><td colspan="20" class="gs-mo" style="text-align:center;padding:24px"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
        MC.goi('LayDSThongKeSuaDiem', {
            'strDaoTao_ThoiGianDaoTao_Id': $("#dropMCK_HocKy").val() || '',
            'strTuNgay': me.ngay("txtMCK_SDTuNgay"),
            'strDenNgay': me.ngay("txtMCK_SDDenNgay")
        }, function (dt) {
            me.dsSD = MC.mang(dt);
            // [16/12/2026] o loc Bo mon lay tu du lieu tra ve (don vi quan ly hoc phan)
            var bm = {}, cu = $("#dropMCK_SDBoMon").val() || '';
            me.dsSD.forEach(function (r) { if (r.DONVI_ID) bm[r.DONVI_ID] = r.TENDONVI || r.DONVI_ID; });
            $("#dropMCK_SDBoMon").html('<option value="">Tất cả bộ môn</option>' + Object.keys(bm).sort(function (x, y) { return String(bm[x]).localeCompare(String(bm[y]), 'vi'); })
                .map(function (k) { return '<option value="' + MC.esc(k) + '">' + MC.esc(bm[k]) + '</option>'; }).join('')).val(bm[cu] ? cu : '');
            me.genSuaDiem();
        }, function (e) {
            $("#tblMCK_SuaDiem tbody").html('<tr><td colspan="20"><div class="mc-tl-loi" style="padding:14px">' + MC.esc(e) + '</div></td></tr>');
        });
    },

    /*------------------------------------------
    --Discription: [2] GEN HTML
    -------------------------------------------*/
    genTongHop: function (loai, donVi) {
        var so = function (x) { return +x || 0; };
        var t = { tong: 0, dang: 0, qh: 0, xong: 0, tc: 0 };
        loai.forEach(function (r) {
            t.tong += so(r.TONG); t.dang += so(r.CHODUYET) + so(r.CHOTHUCHIEN) + so(r.TRALAI); t.qh += so(r.QUAHAN);
            t.xong += so(r.HOANTHANH); t.tc += so(r.TUCHOI) + so(r.HUY);
        });
        $("#lblMCK_Tong").text(t.tong); $("#lblMCK_Dang").text(t.dang); $("#lblMCK_QuaHan").text(t.qh); $("#lblMCK_Xong").text(t.xong); $("#lblMCK_TuChoi").text(t.tc);
        var o = function (x, cls) { x = so(x); return '<td class="so">' + (x ? (cls ? '<b style="color:' + cls + '">' + x + '</b>' : x) : '<span class="gs-mo">0</span>') + '</td>'; };
        $("#tblMCK_Loai tbody").html(loai.length ? loai.map(function (r) {
            return '<tr><td><b>' + MC.esc(r.TENLOAI) + '</b>' + (r.NHOM ? '<div class="mc-phu">' + MC.esc(r.NHOM) + '</div>' : '') + '</td>' + o(r.TONG) + o(r.CHODUYET) + o(r.QUAHAN, '#c2560c') + o(r.TRALAI)
                + o(r.CHOTHUCHIEN) + o(r.HOANTHANH, '#15803d') + o(r.TUCHOI, '#c62828') + o(r.HUY)
                + '<td class="so">' + (r.GIOTRUNGBINH !== null && r.GIOTRUNGBINH !== undefined && r.GIOTRUNGBINH !== '' ? MC.esc((+r.GIOTRUNGBINH).toFixed(1)) : '<span class="gs-mo">—</span>') + '</td></tr>';
        }).join('') : '<tr><td colspan="10" class="gs-mo" style="text-align:center;padding:24px">Chưa có đề nghị nào trong khoảng này</td></tr>');
        $("#tblMCK_DonVi tbody").html(donVi.length ? donVi.map(function (r) {
            var pt = so(r.TONG) ? Math.round(so(r.HOANTHANH) * 100 / so(r.TONG)) : 0;
            return '<tr><td>' + MC.esc(r.TENDONVI || '(Chưa xác định đơn vị)') + '</td>' + o(r.TONG) + o(r.DANGXULY) + o(r.HOANTHANH, '#15803d') + o(r.TUCHOI, '#c62828')
                + '<td><div class="gs-tiendo"><div class="gs-tiendo-thanh"><div style="width:' + pt + '%"></div></div><span>' + pt + '%</span></div></td></tr>';
        }).join('') : '<tr><td colspan="6" class="gs-mo" style="text-align:center;padding:24px">Chưa có dữ liệu</td></tr>');
    },
    // [17/12/2026] ket qua sua: so diem sua thuc te (luc GV xac nhan hoan thanh sau mo khoa) voi diem de nghi
    ketQua: function (r) {
        var so = function (x) { x = String(x === null || x === undefined ? '' : x).trim().replace(',', '.'); return x === '' || isNaN(+x) ? null : +x; };
        if (r.DAXACNHAN == 1) {
            var a = so(r.DIEMTHUCTE), b = so(r.DIEMDENGHI);
            if (a !== null && b !== null && Math.abs(a - b) < 1e-9) return { ma: 'KHOP', html: '<span class="gs-nhan n-luc">Đúng đề nghị</span>' };
            return { ma: 'KHAC', html: '<span class="gs-nhan n-cam">Khác đề nghị</span>' };
        }
        if (r.NGAYMOKHOA) return { ma: 'CHOXN', html: '<span class="gs-nhan n-xam">Đã mở, chờ GV xác nhận</span>' };
        return { ma: 'CHUAMO', html: '<span class="gs-nhan n-xam">Chưa mở khóa</span>' };
    },
    genSuaDiem: function () {
        var me = this, bmLoc = $("#dropMCK_SDBoMon").val() || '', hp = {}, gv = {}, daSua = 0;
        var a = me.dsSD.filter(function (r) { return !bmLoc || r.DONVI_ID === bmLoc; });
        a.forEach(function (r) { hp[r.MAHOCPHAN] = 1; gv[r.NGUOIGUI] = 1; if (me.ketQua(r).ma === 'KHOP') daSua++; });
        $("#lblMCK_SDDong").text(a.length); $("#lblMCK_SDDaSua").text(daSua);
        $("#lblMCK_SDHP").text(Object.keys(hp).filter(Boolean).length); $("#lblMCK_SDGV").text(Object.keys(gv).filter(Boolean).length);
        $("#lblMCK_SDSo").text(a.length ? '(' + a.length + ' dòng)' : '');
        $("#txtMCK_SDLoc").val('');
        if (!a.length) {
            $("#tblMCK_SuaDiem tbody").html('<tr><td colspan="20" style="padding:0;border:0">' + MC.trong('fa-pencil-square-o', 'Chưa có đề nghị sửa điểm', 'Đề nghị sửa điểm có nhập điểm đề nghị sẽ hiện ở đây.') + '</td></tr>');
            return;
        }
        $("#tblMCK_SuaDiem tbody").html(a.map(function (r) {
            return '<tr><td><span class="mc-so">' + MC.esc(r.SODENGHI) + '</span></td><td>' + MC.esc(r.TENHOCKY) + '</td><td>' + MC.esc(r.MAHOCPHAN) + '</td><td>' + MC.esc(r.TENHOCPHAN) + '</td>'
                + '<td>' + MC.esc(r.TENLOP) + '</td><td>' + MC.esc(r.TENDONVI) + '</td><td>' + MC.esc(r.MASV) + '</td><td style="white-space:nowrap">' + MC.esc(r.HOTENSV) + '</td><td>' + MC.esc(r.THANHPHAN) + '</td>'
                + '<td class="so">' + MC.esc(r.DIEMCU) + '</td><td class="so"><b style="color:#15803d">' + MC.esc(r.DIEMDENGHI) + '</b></td>'
                + '<td class="so">' + (r.DAXACNHAN == 1 ? '<b>' + MC.esc(r.DIEMTHUCTE) + '</b>' : '<span class="gs-mo">—</span>') + '</td>'
                + '<td style="white-space:nowrap">' + me.ketQua(r).html + '</td>'
                + '<td style="white-space:nowrap">' + (r.DAXACNHAN == 1 ? MC.esc(r.NGUOIXACNHAN || '') + '<div class="mc-phu">' + MC.esc(r.NGAYXACNHAN || '') + '</div>' : (r.NGAYMOKHOA ? '<span class="gs-mo">Mở khóa ' + MC.esc(r.NGAYMOKHOA) + '</span>' : '')) + '</td>'
                + '<td class="so">' + MC.esc(r.DIEMHIENTAI) + '</td>'
                + '<td style="white-space:nowrap">' + MC.esc(r.NGUOISUACUOI || '') + (r.NGAYSUACUOI ? '<div class="mc-phu">' + MC.esc(MC.ngay(r.NGAYSUACUOI)) + '</div>' : '') + '</td>'
                + '<td style="white-space:nowrap">' + MC.esc(r.NGUOIGUI) + '</td><td style="white-space:nowrap">' + MC.esc(MC.ngay(r.NGAYGUI)) + '</td>'
                + '<td>' + MC.nhanTT(r.TRANGTHAI, r.TENTRANGTHAI) + '</td><td style="white-space:nowrap">' + MC.esc(r.NGUOIDUYETCUOI || '') + (r.NGAYKETTHUC ? '<div class="mc-phu">' + MC.esc(MC.ngay(r.NGAYKETTHUC)) + '</div>' : '') + '</td></tr>';
        }).join(''));
    }
};
