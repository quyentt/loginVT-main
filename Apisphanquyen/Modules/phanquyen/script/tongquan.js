/*----------------------------------------------
--Màn hình : Tổng quan hệ thống phân quyền dữ liệu (bản kỹ thuật — trang đầu của module, html/tongquan.html)
--Hàm gọi  : chỉ ĐỌC, đúng hàm + tham số mà màn đích gửi khi mở không lọc:
--             PKG_CORE_QUANTRI_05.LayTongQuan (toàn bộ) → 4 thẻ số liệu + số ở thẻ Áp dụng / Tổng quan cấp quyền / Xem / sửa quyền của một người
--             PKG_CORE_QUANTRI_04.dm_loaidoituong_LayDS, dm_quanhe_phancap_LayDS, chucnang_duong_LT_LayDS, dm_nguon_phamvi_NV_LayDS,
--               dulieu_vaitro_PV_LayDS, dulieu_ND_PV_LayDS, pq_phamvi_nguon_LayDS (THUCONG) + pq_dieukien_bosung_LayDS,
--               dongbo_phamvi_log_LayDS (hôm nay)
--             PKG_CORE_QUANTRI_05.LayDSMauDongBo, LayDSNhatKy (30 ngày gần nhất, như Tổng quan cấp quyền)
--           KHÔNG tải 2 bảng rất lớn (Cây Khoa – Lớp – Sinh viên = closure, Quyền đang có hiệu lực) — thẻ ghi "Bảng lớn, không đếm sẵn".
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : Số trên thẻ = số dòng hàm LayDS trả về. 1 hàm lỗi → thẻ đó hiện "—", thẻ vẫn bấm mở màn được.
--           Bấm thẻ = PQB.moManHinh (bấm mục menu bên trái trỏ tới file đó).
----------------------------------------------*/
function TongQuan() { };
TongQuan.prototype = {
    // Hằng API chép nguyên từ script của màn đích (loaidoituong/quanhephancap dùng PQ.API của pqcommon.js)
    API: {
        GHIDE_LAYDS: { action: 'CMS_QuanTri04_MH/Iik0Ii8gLyYeJTQuLyYeDRUeDSA4BRIP', func: 'PKG_CORE_QUANTRI_04.chucnang_duong_LT_LayDS' },          // ghideduonglantruyen.js
        NGUON_LAYDS: { action: 'CMS_QuanTri04_MH/JSweLyY0Li8eMSkgLDcoHg8XHg0gOAUS', func: 'PKG_CORE_QUANTRI_04.dm_nguon_phamvi_NV_LayDS' },         // nguontusinh.js
        VAITRO_LAYDS: { action: 'CMS_QuanTri04_MH/JTQtKCQ0HjcgKDUzLh4RFx4NIDgFEgPP', func: 'PKG_CORE_QUANTRI_04.dulieu_vaitro_PV_LayDS' },         // quyentheovaitro.js
        UYQUYEN_LAYDS: { action: 'CMS_QuanTri04_MH/JTQtKCQ0Hg8FHhEXHg0gOAUS', func: 'PKG_CORE_QUANTRI_04.dulieu_ND_PV_LayDS' },                    // uyquyencanhan.js
        THUCONG_GT_LAYDS: { action: 'CMS_QuanTri04_MH/MTAeMSkgLDcoHi8mNC4vHg0gOAUS', func: 'PKG_CORE_QUANTRI_04.pq_phamvi_nguon_LayDS' },         // quanlythutay.js tab 1
        THUCONG_DK_LAYDS: { action: 'CMS_QuanTri04_MH/MTAeJSgkNCooJC8eIy4yNC8mHg0gOAUS', func: 'PKG_CORE_QUANTRI_04.pq_dieukien_bosung_LayDS' },   // quanlythutay.js tab 2
        DONGBO_LAYDS: { action: 'CMS_QuanTri04_MH/JS4vJiMuHjEpICw3KB4tLiYeDSA4BRIP', func: 'PKG_CORE_QUANTRI_04.dongbo_phamvi_log_LayDS' }         // nhatkydongbo.js
    },
    // = uyquyencanhan.js CO_HIEULUC_TAT_CA (cờ "lấy tất cả" của dulieu_ND_PV_LayDS, đang tạm là 1) — màn đó đổi thì đổi theo
    UQ_TAT_CA: 1,

    init: function () {
        var me = this;
        /*------------------------------------------
        --Discription: nút Tải lại + bấm thẻ mở màn tương ứng
        -------------------------------------------*/
        $('#btnTQ_TaiLai').click(function () { me.tai(); });
        $(document).off('click.pqnav').on('click.pqnav', '[data-pq-file]', function () { PQB.moManHinh($(this).attr('data-pq-file')); });
        me.tai();
    },

    tai: function () {
        var me = this;
        me.taiTongQuan();
        me.dem('lblTQ_SL_LoaiDoiTuong', PQ.API.LOAIDOITUONG_LAYDS, { 'strtukhoa': '' });
        me.dem('lblTQ_SL_QuanHe', PQ.API.QUANHE_LAYDS, { 'strtukhoa': '' });
        me.dem('lblTQ_SL_GhiDe', me.API.GHIDE_LAYDS, { 'strtukhoa': '' });
        me.dem('lblTQ_SL_Nguon', me.API.NGUON_LAYDS, { 'strtukhoa': '' });
        me.dem('lblTQ_SL_VaiTro', me.API.VAITRO_LAYDS, { 'strtukhoa': '' });
        me.dem('lblTQ_SL_UyQuyen', me.API.UYQUYEN_LAYDS, { 'strtukhoa': '', 'dchi_conhieuluc': me.UQ_TAT_CA });
        var homNay = PQ.dmyDate(new Date());
        me.dem('lblTQ_SL_NhatKy', me.API.DONGBO_LAYDS, { 'strtrangthai': '', 'strnguon_loai': '', 'strtungay': homNay, 'strdenngay': homNay });
        me.demThuCong();
        me.demMauDongBo();
        me.demNhatKyPQ();
    },

    /*------------------------------------------
    --Discription: ô số trên thẻ — n undefined = đang tải, null = lỗi, số = kết quả; bCanh = tô cam (có việc cần xem)
    -------------------------------------------*/
    datSo: function (strId, n, bCanh) {
        var $e = $('#' + strId);
        $e.closest('.pq-card-count').toggleClass('tq-canh', !!bCanh);
        if (n === undefined) { $e.html('<i class="fa fa-spinner fa-spin"></i>').removeAttr('title'); return; }
        if (n === null) { $e.text('—').attr('title', 'Không tải được số liệu'); return; }
        $e.text(PQB.soVN(n)).removeAttr('title');
    },
    // Số dòng 1 hàm LayDS trả về
    dem: function (strId, api, params) {
        var me = this;
        me.datSo(strId);
        PQ.call(api, params, function (data) {
            me.datSo(strId, (data && data.Success) ? (data.Data || []).length : null);
        }, function () { me.datSo(strId, null); });
    },
    // Sửa tay quan hệ cấp trên – cấp dưới = gán thẳng (nguồn THUCONG, tab 1) + điều kiện bổ sung (mọi nguồn, tab 2)
    demThuCong: function () {
        var me = this, strId = 'lblTQ_SL_ThuCong';
        var goi = function (api, params) {
            return function (fnXong) {
                PQ.call(api, params, function (data) {
                    fnXong((data && data.Success) ? (data.Data || []).length : null);
                }, function () { fnXong(null); });
            };
        };
        me.datSo(strId);
        PQ.whenAll([
            goi(me.API.THUCONG_GT_LAYDS, { 'strtukhoa': '', 'strnguon_loai': 'THUCONG' }),
            goi(me.API.THUCONG_DK_LAYDS, { 'strtukhoa': '', 'strnguon_loai': '' })
        ], function (kq) {
            me.datSo(strId, (kq[0] === null || kq[1] === null) ? null : kq[0] + kq[1]);
        });
    },
    demMauDongBo: function () {
        var me = this, strId = 'lblTQ_SL_MauDongBo';
        me.datSo(strId);
        PQB.goi(PQB.API.MAU_DONGBO, {}, function (dt) { me.datSo(strId, dt.length); }, function () { me.datSo(strId, null); });
    },
    // Nhật ký phân quyền 30 ngày: đếm LƯỢT lưu (gộp theo mã thao tác như màn Nhật ký phân quyền), không đếm từng dòng
    demNhatKyPQ: function () {
        var me = this, strId = 'lblTQ_SL_NhatKyPQ';
        var den = new Date(), tu = new Date(den.getTime() - 30 * 86400000);
        me.datSo(strId);
        PQB.goi(PQB.API.NHATKY, { 'strUngDung_Id': '', 'strTuNgay': PQ.dmyDate(tu), 'strDenNgay': PQ.dmyDate(den), 'strNguoi_Id': '' }, function (dt) {
            var luot = {}, n = 0;
            $.each(dt, function (i, r) {
                var k = PQ.g(r, 'MA_THAOTAC') || ('#' + i);
                if (!PQ.has(luot, k)) { luot[k] = 1; n++; }
            });
            me.datSo(strId, n);
        }, function () { me.datSo(strId, null); });
    },

    /*------------------------------------------
    --Discription: 4 thẻ số liệu + 3 thẻ màn dùng chỉ số của LayTongQuan
    -------------------------------------------*/
    taiTongQuan: function () {
        var me = this, arrSo = ['lblTQ_SL_ApDung', 'lblTQ_SL_CanXuLy', 'lblTQ_SL_NguoiCoQuyen'];
        $.each(arrSo, function (i, s) { me.datSo(s); });
        $('#zoneTQ_Kpi .pq-kpi-num').html('<i class="fa fa-spinner fa-spin" style="font-size:20px"></i>');
        PQB.goi(PQB.API.TONGQUAN, { 'strUngDung_Id': '', 'strNguoiDung_Id': '' }, function (dt) {
            var m = {};
            $.each(dt, function (i, r) { m[PQ.g(r, 'MA_CHISO')] = +PQ.g(r, 'SO_LUONG') || 0; });
            var g = function (k) { return m[k] || 0; };
            // Cùng 4 mục "Cần xử lý" của Tổng quan cấp quyền
            var nViec = (g('DONG_BO_LOI_24H') ? 1 : 0) + (g('DA_HET_HAN') ? 1 : 0) + (g('SAP_HET_HAN_30_NGAY') ? 1 : 0) + (g('DANG_TAM_KHOA') ? 1 : 0);
            me.datSo('lblTQ_SL_ApDung', g('CHUC_NANG_DA_BAT_LOC'));
            me.datSo('lblTQ_SL_CanXuLy', nViec, nViec > 0);
            me.datSo('lblTQ_SL_NguoiCoQuyen', g('SO_NGUOI_CO_QUYEN'));
            var nLoi = g('DONG_BO_LOI_24H'), nSap = g('SAP_HET_HAN_30_NGAY'), nHet = g('DA_HET_HAN');
            $('#zoneTQ_Kpi').html(
                PQB.kpiHtml('pq-ok', 'fa-filter', g('CHUC_NANG_DA_BAT_LOC'), 'Chức năng đã bật lọc', 'đang lọc dữ liệu theo quyền') +
                PQB.kpiHtml('', 'fa-users', g('SO_NGUOI_CO_QUYEN'), 'Người có quyền dữ liệu',
                    PQB.soVN(g('SO_DONG_CHO_PHEP')) + ' dòng cho phép · ' + PQB.soVN(g('SO_DONG_CHAN')) + ' dòng chặn') +
                PQB.kpiHtml((nSap || nHet) ? 'pq-warn' : '', 'fa-clock-o', nSap, 'Quyền sắp hết hạn (30 ngày)',
                    nHet ? PQB.soVN(nHet) + ' dòng đã hết hạn — nên thu hồi hoặc gia hạn' : 'không có dòng nào đã hết hạn') +
                PQB.kpiHtml(nLoi ? 'pq-err' : 'pq-ok', nLoi ? 'fa-exclamation-triangle' : 'fa-check-circle', nLoi, 'Đồng bộ lỗi (24 giờ)',
                    nLoi ? 'xem Nhật ký đồng bộ tự động' : 'quyền tự động cập nhật bình thường'));
        }, function (s) {
            $.each(arrSo, function (i, k) { me.datSo(k, null); });
            $('#zoneTQ_Kpi .pq-kpi-num').text('—');
            $('#zoneTQ_Kpi .pq-kpi-sub').text('Không tải được số liệu');
            $('#zoneTQ_Kpi .pq-kpi').attr('title', s);
        });
    }
};
