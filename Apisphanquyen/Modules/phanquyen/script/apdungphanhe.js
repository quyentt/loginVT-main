/*----------------------------------------------
--Màn hình : Bật phân quyền dữ liệu theo phân hệ (bản nghiệp vụ B5.1 + B5.2)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayTongQuan / LayDSChucNangApDung / BatLocChucNang / LayDSNguoiQuanTri / KhaiChucNangQuanTri
--            + AICREATE_PQDL_HIENTHI.LayDSNguoiDungTheoId; danh mục chức năng (để biết phân hệ đã khai "CN_QT_PQ" chưa)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : Bật / tạm dừng lọc chỉ người phân quyền toàn trường làm được (-20126).
--           "Giao người phân quyền đầu tiên" = PKG_CORE_QUANTRI_04.KhoiTaoQuanTri (chỉ khi phân hệ đã khai và chưa có ai).
----------------------------------------------*/
function ApDungPhanHe() { };
ApDungPhanHe.prototype = {
    dsCN: [],
    strPH: '',
    dong: null,     // chức năng đang bật / tạm dừng

    init: function () {
        var me = this;
        PQB.css();
        PQ.whenAll([PQB.napPhanHe, PQ.loadChucNang, PQ.loadLoaiDoiTuong], function (kq) {
            PQ.loadCombo(['dropADP_PhanHe'], kq[0], '-- Chọn phân hệ --');
            me.dsCN = kq[1];
            PQB.mapLoai = PQ.mapOf(kq[2], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
        });
        $('#dropADP_PhanHe').on('change', function () { me.chon($(this).val()); });
        $('#btnADP_TaiLai').click(function () { if (me.strPH) me.chon(me.strPH); });
        $('#tabADP').on('click', 'a', function () {
            var t = $(this).attr('data-tab');
            $('#tabADP a').removeClass('on').filter(this).addClass('on');
            $('[data-pane]').hide().filter('[data-pane="' + t + '"]').show();
        });
        $('#tblADP_CN').on('click', '[data-bat]', function () {
            me.moBat($(this).attr('data-id'), $(this).attr('data-bat') === '1');
        });
        $('#zoneADP_ChuaKhai').on('click', '#btnADP_Khai', function () { me.khai(); });
        $('#btnADP_Ok').click(function () { me.bat(); });
        me.pickerGD = PQ.pickerNguoiDung({ txt: 'txtADP_GD_TimND', btn: 'btnADP_GD_TimND', drop: 'dropADP_GD_NguoiDung', hint: 'hintADP_GD_ND', notify: 'notifyADP_GD' });
        $('#btnADP_GiaoDau').click(function () {
            me.pickerGD.reset();
            $('#lblADP_GD_PhanHe').text(me.tenPH());
            $('#myModalADP_GD').modal('show');
        });
        $('#btnADP_GD_Ok').click(function () { me.giaoDau(); });
        // Thanh trên bảng (tiêu đề + số chức năng) có sẵn trong html; nút Xuất Excel gắn vào bên phải thanh
        PQ.attachExport({ table: 'tblADP_CN', title: 'CHỨC NĂNG ÁP DỤNG PHÂN QUYỀN DỮ LIỆU', fileName: 'ChucNangApDung', omit: ['Xử lý'],
            filters: [[{ label: 'Phân hệ', id: 'dropADP_PhanHe' }]] });
        PQ.attachExport({ table: 'tblADP_QT', title: 'NGƯỜI PHÂN QUYỀN CỦA PHÂN HỆ', fileName: 'NguoiPhanQuyenPhanHe',
            filters: [[{ label: 'Phân hệ', id: 'dropADP_PhanHe' }]] });
    },

    tenPH: function () { return this.strPH ? $.trim($('#dropADP_PhanHe option:selected').text()) : ''; },
    daKhai: function () {
        var ten = this.tenPH();
        return $.grep(this.dsCN, function (c) { return $.trim(c.UD) === ten && String(c.MA).toUpperCase() === 'CN_QT_PQ'; }).length > 0;
    },

    chon: function (id) {
        var me = this;
        me.strPH = id || '';
        $('#lblADP_CN_Count, #lblADP_QT_Count').text('');
        if (!id) { $('#zoneADP_Chinh').hide(); $('#zoneADP_Trong').show(); return; }
        $('#zoneADP_Trong').hide(); $('#zoneADP_Chinh').show();
        $('#zoneADP_ChuaKhai').html(me.daKhai() ? '' :
            '<div class="pqb-banner" style="border-color:#fcd34d;background:#fffbeb;color:#92400e"><i class="fa fa-exclamation-triangle"></i>'
            + '<span>Phân hệ này <b>chưa được khai “Phân quyền dữ liệu”</b> — chưa ai giao / cấp quyền dữ liệu được trong phân hệ.</span>'
            + '<a class="btn btn-primary" id="btnADP_Khai" href="javascript:void(0)"><i class="fa fa-plus-circle"></i> Khai phân quyền cho phân hệ</a></div>');
        me.taiTongQuan();
        me.taiCN();
        me.taiQT();
    },

    taiTongQuan: function () {
        var id = this.strPH;
        $('#zoneADP_Kpi').html('');
        PQB.goi(PQB.API.TONGQUAN, { 'strUngDung_Id': id, 'strNguoiDung_Id': '' }, function (dt) {
            var m = {};
            $.each(dt, function (i, r) { m[PQ.g(r, 'MA_CHISO')] = +PQ.g(r, 'SO_LUONG') || 0; });
            $('#zoneADP_Kpi').html(
                PQB.kpiHtml('pq-ok', 'fa-filter', m.CHUC_NANG_DA_BAT_LOC, 'Chức năng đã bật lọc') +
                PQB.kpiHtml('', 'fa-users', m.SO_NGUOI_CO_QUYEN, 'Người có quyền dữ liệu') +
                PQB.kpiHtml(m.SAP_HET_HAN_30_NGAY ? 'pq-warn' : '', 'fa-clock-o', m.SAP_HET_HAN_30_NGAY, 'Quyền sắp hết hạn', 'trong 30 ngày tới') +
                PQB.kpiHtml(m.DONG_BO_LOI_24H ? 'pq-err' : '', 'fa-refresh', m.DONG_BO_LOI_24H, 'Lỗi đồng bộ 24 giờ'));
        }, function () { });
    },

    taiCN: function () {
        var me = this, id = me.strPH;
        $('#tblADP_CN tbody').html(PQB.dangTai(7));
        $('#lblADP_CN_Count').text('');
        PQB.goi(PQB.API.CN_APDUNG, { 'strUngDung_Id': id }, function (dt) {
            if (id !== me.strPH) return;
            PQB.napTenND($.map(dt, function (r) { return PQ.g(r, 'NGUOICAPNHAT_ID'); }), function () {
                var h = '';
                $.each(dt, function (i, r) {
                    var bat = PQ.isTrue(PQ.g(r, 'TRANGTHAI')), n = +PQ.g(r, 'SO_NGUOI_CO_QUYEN') || 0, cid = PQ.esc(PQ.g(r, 'CHUCNANG_ID'));
                    var cn = PQ.g(r, 'NGUOICAPNHAT_ID') ? 'Cập nhật bởi ' + PQB.tenND(PQ.g(r, 'NGUOICAPNHAT_ID')) + ' ' + PQ.dmyHms(PQ.g(r, 'NGAYCAPNHAT')) : '';
                    h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqb-left">' + PQ.esc(PQ.g(r, 'TENCHUCNANG')) + '</td>'
                        + '<td class="td-center">' + (bat ? '<span class="pqb-hl pqb-allow" title="Đã bật phân quyền dữ liệu: người dùng chỉ thấy phần dữ liệu được cấp"><i class="fa fa-filter"></i> Đang lọc</span>' : '<span class="pq-pill pq-pill-grey" title="Chức năng chưa bật phân quyền dữ liệu: ai được cấp chức năng đều thấy toàn bộ dữ liệu, phần Dữ liệu được cấp chưa có tác dụng. Bật ở màn Bật phân quyền dữ liệu theo phân hệ.">Chưa bật lọc – thấy toàn bộ dữ liệu</span>') + '</td>'
                        + '<td class="pq-num">' + PQB.soVN(n) + (bat && n === 0 ? '<div class="pqb-warn">Chưa ai có quyền → không ai thấy dữ liệu</div>' : '') + '</td>'
                        + '<td class="td-center">' + PQ.esc(PQ.dmy(PQ.g(r, 'NGAY_BATDAU'))) + '</td>'
                        + '<td class="pqb-left" title="' + PQ.esc(cn) + '">' + PQ.esc(PQ.g(r, 'GHICHU')) + '</td>'
                        + '<td class="td-center"><a class="btn pqb-btn' + (bat ? ' pqb-btn-red' : '') + '" href="javascript:void(0)" data-id="' + cid + '" data-bat="' + (bat ? 0 : 1) + '">'
                        + (bat ? '<i class="fa fa-pause"></i> Tạm dừng' : '<i class="fa fa-play"></i> Áp dụng') + '</a></td></tr>';
                });
                $('#tblADP_CN tbody').html(h || PQB.dongTrong(7, 'Phân hệ chưa có chức năng nào.'));
                $('#lblADP_CN_Count').text(dt.length ? PQB.soVN(dt.length) + ' chức năng' : '');
                me.dtCN = dt;
                PQB.bangXuat('tblADP_CN', dt, [
                    function (r) { return PQ.g(r, 'TENCHUCNANG'); },
                    function (r) { return PQ.isTrue(PQ.g(r, 'TRANGTHAI')) ? 'Đang lọc' : 'Chưa bật lọc'; },
                    function (r) { return PQ.g(r, 'SO_NGUOI_CO_QUYEN'); },
                    function (r) { return PQ.dmy(PQ.g(r, 'NGAY_BATDAU')); },
                    function (r) { return PQ.g(r, 'GHICHU'); },
                    function () { return ''; }
                ]);
            });
        }, function (s) { $('#tblADP_CN tbody').html(PQB.dongTrong(7, PQ.esc(s))); });
    },

    taiQT: function () {
        var me = this, id = me.strPH;
        $('#tblADP_QT tbody').html(PQB.dangTai(7));
        delete PQ.bang.tblADP_QT;   // xuất Excel không lấy nhầm danh sách của phân hệ trước khi đang tải / tải lỗi
        $('#lblADP_QT_Count').text('');
        $('#btnADP_GiaoDau').hide(); $('#lblADP_GiaoDau').text('');
        PQB.goi(PQB.API.NGUOI_QT, { 'strUngDung_Id': id }, function (dt) {
            if (id !== me.strPH) return;
            var nguoi = [], cap = [];
            $.each(dt, function (i, r) { nguoi.push(PQ.g(r, 'NGUOIDUNG_ID'), PQ.g(r, 'NGUOI_CAP_ID')); cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]); });
            me.veNutGiaoDau(dt.length);
            PQB.napTenDoiTuong(cap, function () {
                PQB.napTenND(nguoi, function () {
                    var h = '';
                    $.each(dt, function (i, r) {
                        h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqb-left">' + PQB.tenNDHtml(PQ.g(r, 'NGUOIDUNG_ID'))
                            + (PQ.isTrue(PQ.g(r, 'TOAN_TRUONG')) ? ' <span class="pqb-tag pqb-tag-warn">Toàn trường</span>' : '') + '</td>'
                            + '<td class="pqb-left">' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')) + '</td>'
                            + '<td class="td-center">' + PQB.hieuLucHtml(PQ.g(r, 'LOAI_HIEULUC')) + '</td>'
                            + '<td class="td-center pqx-han">' + PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY')) + '</td>'
                            + '<td class="pqb-left">' + PQB.tenNDHtml(PQ.g(r, 'NGUOI_CAP_ID')) + '<div class="pq-sub">' + PQ.esc(PQ.dmy(PQ.g(r, 'NGAY_CAP'))) + '</div></td>'
                            + '<td class="pqb-left">' + PQ.esc(PQ.g(r, 'LY_DO')) + '</td></tr>';
                    });
                    $('#tblADP_QT tbody').html(h || PQB.dongTrong(7, 'Phân hệ chưa có người phân quyền nào.'));
                    PQB.bangXuat('tblADP_QT', dt, [
                        function (r) { return PQB.tenND(PQ.g(r, 'NGUOIDUNG_ID')) + (PQ.isTrue(PQ.g(r, 'TOAN_TRUONG')) ? ' — Toàn trường' : ''); },
                        function (r) {
                            var L = PQ.g(r, 'LOAIDOITUONG_MA'), id = PQ.g(r, 'DOITUONG_ID');
                            if (!L || String(L).toUpperCase() === 'TOANTRUONG') return 'Toàn trường';
                            return (PQB.mapLoai[String(L).toUpperCase()] || PQB.mapLoai[L] || L) + ': ' + (PQ.tenDT(L, id) || id);
                        },
                        function (r) { return String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY' ? 'Chặn' : 'Cho phép'; },
                        function (r) { var tu = PQ.dmy(PQ.g(r, 'TUNGAY')), den = PQ.dmy(PQ.g(r, 'DENNGAY')); return (tu || den) ? (tu || '…') + ' – ' + (den || 'không hạn') : 'Không thời hạn'; },
                        function (r) { return PQB.tenND(PQ.g(r, 'NGUOI_CAP_ID')) + (PQ.g(r, 'NGAY_CAP') ? ' (' + PQ.dmy(PQ.g(r, 'NGAY_CAP')) + ')' : ''); },
                        function (r) { return PQ.g(r, 'LY_DO'); }
                    ]);
                    $('#lblADP_QT_Count').text(dt.length ? PQB.soVN(dt.length) + ' dòng' : '');
                });
            });
        }, function (s) {
            if (id !== me.strPH) return;
            if (me.daKhai()) { $('#btnADP_GiaoDau').hide(); $('#lblADP_GiaoDau').text(''); } else me.veNutGiaoDau(0);
            $('#tblADP_QT tbody').html(PQB.dongTrong(7, PQ.esc(s)));
        });
    },

    moBat: function (cid, bat) {
        var r = $.grep(this.dtCN || [], function (x) { return PQ.g(x, 'CHUCNANG_ID') === cid; })[0];
        if (!r) return;
        this.dong = { ID: cid, BAT: bat };
        var n = +PQ.g(r, 'SO_NGUOI_CO_QUYEN') || 0;
        $('#titleADP').html((bat ? '<i class="fa fa-play"></i> Áp dụng lọc: ' : '<i class="fa fa-pause"></i> Tạm dừng lọc: ') + PQ.esc(PQ.g(r, 'TENCHUCNANG')));
        $('#noteADP').html(bat
            ? '<div class="pq-note' + (n === 0 ? ' pq-note-warn' : '') + '"><i class="fa fa-info-circle"></i><span>Sau khi áp dụng, người dùng chức năng này <b>chỉ thấy dữ liệu trong phạm vi được cấp</b>.'
            + (n === 0 ? ' <b>Hiện chưa ai có quyền dữ liệu — mọi người sẽ không thấy gì.</b> Hãy cấp quyền trước.' : ' Hiện có ' + PQB.soVN(n) + ' người có quyền.') + '</span></div>'
            : '<div class="pq-note pq-note-warn"><i class="fa fa-exclamation-triangle"></i><span>Tạm dừng thì mọi người có chức năng này sẽ <b>thấy toàn bộ dữ liệu</b> như trước. Các quyền đã cấp vẫn giữ nguyên.</span></div>');
        $('#txtADP_GhiChu').val('');
        $('#myModalADP').modal('show');
    },

    bat: function () {
        var me = this, gc = $.trim($('#txtADP_GhiChu').val());
        var cb = function (s) { edu.system.alertOnModal({ type: 'w', content: s, prePos: '#notifyADP' }); };
        if (!me.dong) return;
        if (!gc) { cb('Vui lòng nhập ghi chú.'); return; }
        PQB.goi(PQB.API.BATLOC, { 'strChucNang_Id': me.dong.ID, 'dTrangThai': me.dong.BAT ? 1 : 0, 'strGhiChu': gc }, function () {
            PQ.alertSauKhiDongModal('myModalADP', me.dong.BAT ? 'Đã áp dụng lọc dữ liệu cho chức năng.' : 'Đã tạm dừng lọc dữ liệu.');
            me.taiCN(); me.taiTongQuan();
        }, cb);
    },

    veNutGiaoDau: function (soQT) {
        var khai = this.daKhai();
        $('#btnADP_GiaoDau').toggle(khai && soQT === 0);
        $('#lblADP_GiaoDau').text(!khai ? 'Cần khai “Phân quyền dữ liệu” cho phân hệ trước.'
            : (soQT === 0 ? 'Phân hệ chưa có người phân quyền — chọn người đầu tiên (thường là trưởng phòng / chuyên viên phụ trách).'
                : 'Phân hệ đã có người phân quyền; giao thêm ở màn Phân quyền quản trị cho người dùng.'));
    },

    giaoDau: function () {
        var me = this, nd = $('#dropADP_GD_NguoiDung').val();
        if (!nd) { edu.system.alertOnModal({ type: 'w', content: 'Vui lòng chọn người nhận.', prePos: '#notifyADP_GD' }); return; }
        PQB.goi(PQB.API.KHOITAO_QT, { 'strNguoiNhan_Id': nd, 'strUngDung_Id': me.strPH }, function () {
            PQ.alertSauKhiDongModal('myModalADP_GD', 'Đã giao người phân quyền đầu tiên cho phân hệ.');
            me.taiQT(); me.taiTongQuan();
        }, function (s) { edu.system.alertOnModal({ type: 'w', content: s, prePos: '#notifyADP_GD' }); });
    },

    khai: function () {
        var me = this;
        PQB.hoi('Khai “Phân quyền dữ liệu” cho phân hệ <b>' + PQ.esc(me.tenPH()) + '</b>?<br/>Hệ thống tạo chức năng quản trị phân quyền của phân hệ; sau đó cần giao người phân quyền đầu tiên.', function () {
            PQB.goi(PQB.API.KHAI_QT, { 'strUngDung_Id': me.strPH }, function () {
                PQB.baoOk('Đã khai phân quyền cho phân hệ.');
                PQ.loadChucNang(function (ds) { me.dsCN = ds; me.chon(me.strPH); });
            });
        });
    }
};
