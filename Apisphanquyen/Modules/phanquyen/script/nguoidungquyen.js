/*----------------------------------------------
--Màn hình : Tra cứu quyền theo người dùng (bản nghiệp vụ B1.1 + B1.2)
--Hàm gọi  : PKG_CORE_QUANTRI_05.LayDSQuyenNguoiDung / LayDSDieuHuong / LayTongQuan / DemDoiTuongPhu / LuuNhieuDong / KhoaNguoiDung / MoKhoaNguoiDung
--            + AICREATE_PQDL_HIENTHI.LayDSNguoiDungTheoId (tên người cấp) + danh mục chức năng / loại đối tượng / phân hệ (pqcommon)
--            + AICREATE_PQ_QT.LayDSDoiTuongAdminCon(LoaiDoiTuong_Ma='QUYENCU', ChucNang_Id = người dùng): quyền ở hệ phân quyền CŨ (chỉ xem, 2026-12-15)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : - Mọi thay đổi (thêm / sửa / gia hạn / thu hồi / chặn bớt) gom lại, bấm "Lưu thay đổi" gửi 1 lần LuuNhieuDong (1 giao dịch,
--             1 mã thao tác, lý do bắt buộc). Sửa / gia hạn dòng đã có = THUHOI dòng cũ + GAN dòng mới.
--           - Dòng LuuNhieuDong: GAN|NGUOIDUNG|người|chức năng|loại|đối tượng|ALLOW/DENY|từ yyyy-mm-dd|đến|hành động|điều kiện|mã dòng phạm vi
--                                THUHOI|NGUOIDUNG|id dòng
--           - Dòng "Theo nhóm" không sửa ở đây (sửa ở màn nhóm / vai trò); muốn bớt cho riêng người này dùng "Chặn bớt".
--           - Toàn trường: loại TOANTRUONG, đối tượng 'TOANTRUONG' (như KhoiTaoQuanTri).
----------------------------------------------*/
function NguoiDungQuyen() { };
NguoiDungQuyen.prototype = {
    pickerND: null,
    pickDT: null,
    strND: '',           // người đang xem
    strNDNhan: '',
    dtGoc: [],           // kết quả LayDSQuyenNguoiDung
    dtDH: [],            // kết quả LayDSDieuHuong — dữ liệu chỉ hiện trong ô chọn ("lần ngược"), không phải quyền
    xoa: {},             // nguon_id → true (sẽ thu hồi)
    them: [],            // dòng mới chờ lưu {k, CN, HD, HL, LOAI, DT, TU, DEN, THAYCHO}
    iK: 0,
    suaK: null,          // đang sửa: {loai:'NEW', k} | {loai:'GOC', id} | null = thêm mới
    dangKhoa: false,
    mapCN: {},           // ID chức năng → {TEN, MA, UD, LABEL}
    dsPhanHe: [],
    hl: 'ALLOW',

    init: function () {
        var me = this;
        PQB.css();
        me.pickerND = PQ.pickerNguoiDung({ txt: 'txtNDQ_TimND', btn: 'btnNDQ_TimND', drop: 'dropNDQ_NguoiDung', hint: 'hintNDQ_ND' });
        me.pickerND.reset();
        me.pickDT = PQ.pickerDoiTuong({ drop: 'dropNDQ_Loai', txt: 'txtNDQ_DoiTuong', multi: true });

        PQ.whenAll([PQ.loadChucNang, PQ.loadLoaiDoiTuong, PQB.napPhanHe], function (kq) {
            $.each(kq[0], function (i, r) { me.mapCN[r.ID] = r; });
            me.dtCN = kq[0];
            PQB.mapLoai = PQ.mapOf(kq[1], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
            var dsLoai = $.grep(kq[1], function (r) { return String(r.MA).toUpperCase() !== 'TOANTRUONG'; });
            dsLoai.unshift({ MA: 'TOANTRUONG', TEN: 'Toàn trường (không giới hạn dữ liệu)' });
            edu.system.loadToCombo_data({
                data: dsLoai, renderInfor: { id: 'MA', parentId: '', name: 'TEN', code: 'MA', mRender: function (j, r) { return PQ.esc(r.TEN); } },
                renderPlace: ['dropNDQ_Loai'], title: '-- Chọn loại dữ liệu --'
            });
            me.dsPhanHe = kq[2];
            PQ.loadCombo(['dropNDQ_PhanHe'], kq[2], 'Tất cả phân hệ');
            me.napComboChucNang();
        });

        var strNDTruoc = '';
        $('#dropNDQ_NguoiDung').on('change', function () {
            var id = $(this).val();
            if (id === me.strND) return;
            if (me.soThayDoi() > 0) {
                var huy = function () { me.pickerND.datNguoi(me.strND, me.strNDNhan); };
                edu.system.confirm('Bạn có <b>' + me.soThayDoi() + '</b> thay đổi chưa lưu. Đổi người sẽ mất các thay đổi này. Tiếp tục?', 'q');
                $('#btnYes').off('click.pqb').on('click.pqb', function () { me.chonNguoi(id); });
                $('#btnNo').off('click.pqb').one('click.pqb', huy);
                return;
            }
            me.chonNguoi(id);
        });
        $('#dropNDQ_PhanHe').on('change', function () { me.napComboChucNang(); me.ve(); });
        $('#dropNDQ_Loc').on('change', function () { me.ve(); });
        $('#btnNDQ_Them').click(function () { me.moForm(null); });
        $('#btnNDQ_DongY').click(function () { me.dongYForm(); });
        $('#btnNDQ_Huy').click(function () {
            PQB.hoi('Hủy <b>' + me.soThayDoi() + '</b> thay đổi chưa lưu, trả bảng về như lúc mở?', function () { me.xoa = {}; me.them = []; me.ve(); });
        });
        $('#btnNDQ_Luu').click(function () { me.luu(); });
        $('#btnNDQ_Khoa').click(function () { me.khoaHoacMo(); });
        $('#btnNDQ_KhoaOk').click(function () { me.khoa(); });
        $('#segNDQ_HieuLuc').on('click', 'label', function () { me.datHL($(this).attr('data-v')); });
        $('#dropNDQ_HanhDong').on('change', function () { me.veGhiChuThem(); });
        $('#dropNDQ_Loai').on('change', function () {
            var la = String($(this).val()).toUpperCase() === 'TOANTRUONG';
            $('#rowNDQ_DoiTuong').toggle(!la);
            $('#lblNDQ_Dem').text('');
        });
        $('#txtNDQ_DoiTuong').on('change', function () { me.demPhu(); });

        $('#tblNDQ').on('click', '[data-act]', function () {
            var $b = $(this), act = $b.attr('data-act'), id = $b.attr('data-id'), k = $b.attr('data-k');
            me.xuLyDong(act, id, k);
        });
        // Rời trang khi còn thay đổi chưa lưu (hộp thoại 6)
        $(window).off('beforeunload.pqbndq').on('beforeunload.pqbndq', function () {
            if ($('#tblNDQ').length && me.soThayDoi() > 0) return 'Bạn có thay đổi chưa lưu.';
        });

        PQ.attachExport({
            table: 'tblNDQ', title: 'BẢNG QUYỀN DỮ LIỆU CỦA NGƯỜI DÙNG', fileName: 'QuyenDuLieu_NguoiDung', omit: ['Xử lý'],
            subTitles: function () { return me.strNDNhan ? ['Người dùng: ' + me.strNDNhan] : []; },
            filters: [[{ label: 'Phân hệ', id: 'dropNDQ_PhanHe' }, { label: 'Hiển thị', id: 'dropNDQ_Loc' }]]
        });
    },

    // Ô chọn chức năng trong form: theo phân hệ đang lọc (không lọc = mọi chức năng)
    napComboChucNang: function () {
        var me = this, strPH = $('#dropNDQ_PhanHe option:selected').val() ? $('#dropNDQ_PhanHe option:selected').text() : '';
        var ds = $.grep(me.dtCN || [], function (r) { return !strPH || r.UD === strPH; });
        PQ.loadCombo(['dropNDQ_ChucNang'], $.map(ds, function (r) { return { ID: r.ID, TEN: r.LABEL }; }), '-- Chọn chức năng --');
    },

    soThayDoi: function () {
        var n = 0, k;
        for (k in this.xoa) if (this.xoa[k]) n++;
        return n + this.them.length;
    },

    chonNguoi: function (id) {
        var me = this;
        me.strND = id || '';
        me.strNDNhan = id ? $('#dropNDQ_NguoiDung option:selected').text() : '';
        me.xoa = {}; me.them = []; me.dtGoc = []; me.dtDH = [];
        if (!id) { $('#zoneNDQ_QuyenCu,#zoneNDQ_VaiTro').empty(); $('#zoneNDQ_Chinh').hide(); $('#zoneNDQ_Trong').show(); $('#btnNDQ_Them,#btnNDQ_Khoa').hide(); return; }
        $('#zoneNDQ_Trong').hide(); $('#zoneNDQ_Chinh').show(); $('#btnNDQ_Them,#btnNDQ_Khoa').show();
        var ten = me.strNDNhan.replace(/\s*\(.*\)\s*$/, '');
        $('#lblNDQ_Avatar').text((ten.split(' ').pop() || '?').charAt(0).toUpperCase());
        $('#lblNDQ_Ten').text(me.strNDNhan);
        $('#lblNDQ_Sub').text('Đang tải quyền...');
        me.tai();
        me.taiQuyenCu(id);
    },

    // [2026-12-15] Quyền dữ liệu ở hệ phân quyền CŨ (PHANQUYEN_DULIEU_* + phạm vi tự tổng hợp) — chỉ xem, để người xem
    // không hiểu nhầm "0 quyền" khi người dùng được cấp ở màn phân quyền cũ.
    API_QUYENCU: { action: 'CMS_AICreate_PQQT_MH/DSA4BRIFLigVNC4vJgAlLCgvAi4v', func: 'AICREATE_PQ_QT.LayDSDoiTuongAdminCon' },
    taiQuyenCu: function (id) {
        var me = this, $z = $('#zoneNDQ_QuyenCu');
        var hop = function (x) { return '<div class="ndq-cu"><div class="ndq-cu-head"><i class="fa fa-history"></i> Quyền đang có ở hệ phân quyền cũ</div>' + x + '</div>'; };
        $z.html(hop('<div class="ndq-cu-note">Đang tải...</div>')); $('#zoneNDQ_VaiTro').empty();
        PQ.call(me.API_QUYENCU, { 'strNguoiThucHien_Id': edu.system.userId, 'strChucNang_Id': id, 'strLoaiDoiTuong_Ma': 'QUYENCU' }, function (data) {
            if (id !== me.strND) return;
            if (!data || !data.Success) { $z.html(hop('<div class="ndq-cu-note">Không tải được: ' + PQ.esc(data ? data.Message : '') + '</div>')); return; }
            me.veQuyenCu(data.Data || []);
        }, function (er) { if (id === me.strND) $z.html(hop('<div class="ndq-cu-note">Không tải được: ' + PQ.esc(PQ.msgLoi(er)) + '</div>')); });
    },
    veQuyenCu: function (dsAll) {
        var nhom = [], map = {}, gioiHan = 300, vt = [], ds = [];
        $.each(dsAll, function (i, r) { (PQ.g(r, 'NHOM') === 'VAITRO' ? vt : ds).push(r); });
        var ngayVT = function (v) { v = String(v || ''); return /^\d{8}/.test(v) ? v.substr(6, 2) + '/' + v.substr(4, 2) + '/' + v.substr(0, 4) : v; };
        $('#zoneNDQ_VaiTro').html('<div class="ndq-cu ndq-vt"><div class="ndq-cu-head"><i class="fa fa-id-badge"></i> Vai trò đang được gán <span class="ndq-cu-so">' + vt.length + ' vai trò</span></div>'
            + (vt.length ? '<div class="ndq-vt-list">' + $.map(vt, function (r) {
                return '<span class="ndq-vt-chip" title="Gán ngày ' + PQ.esc(ngayVT(PQ.g(r, 'NGAYTAO'))) + (PQ.g(r, 'NGUOITAO') ? ' · ' + PQ.esc(PQ.g(r, 'NGUOITAO')) : '') + '">' + PQ.esc(PQ.g(r, 'DOITUONG')) + '</span>';
            }).join('') + '</div><div class="ndq-cu-note" style="background:#f8fafc;border-color:#e2e8f0">Vai trò quyết định người này thấy <b>menu / chức năng</b> nào; quyền dữ liệu bên dưới quyết định thấy <b>dữ liệu</b> nào.</div>'
               : '<div class="ndq-cu-note">Người này chưa được gán vai trò nào.</div>') + '</div>');
        $.each(ds, function (i, r) {
            var k = PQ.g(r, 'NHOM') || 'Khác';
            if (!map[k]) { map[k] = []; nhom.push(k); }
            map[k].push(r);
        });
        var ngay = function (v) { v = String(v || ''); return /^\d{8}/.test(v) ? v.substr(6, 2) + '/' + v.substr(4, 2) + '/' + v.substr(0, 4) : v; };
        var h = '<div class="ndq-cu"><div class="ndq-cu-head"><i class="fa fa-history"></i> Quyền đang có ở hệ phân quyền cũ <span class="ndq-cu-so">' + ds.length + ' dòng</span></div>';
        if (!ds.length) {
            $('#zoneNDQ_QuyenCu').html(h + '<div class="ndq-cu-note">Người này không có quyền dữ liệu nào ở hệ phân quyền cũ.</div></div>');
            return;
        }
        h += '<div class="ndq-cu-note"><i class="fa fa-info-circle"></i> Các quyền dưới đây được cấp ở <b>màn phân quyền dữ liệu cũ</b> nên <b>không nằm trong bảng ở trên</b> (bảng trên chỉ gồm quyền cấp ở hệ mới). Các màn nghiệp vụ hiện vẫn dùng các quyền này. Ở đây chỉ để xem — bấm vào từng nhóm để mở danh sách.</div>';
        h += '<div class="ndq-cu-tags">' + $.map(nhom, function (k) { return '<span class="ndq-cu-tag">' + PQ.esc(k) + ' <b>' + map[k].length + '</b></span>'; }).join('') + '</div>';
        $.each(nhom, function (i, k) {
            var rs = map[k], tr = '';
            $.each(rs.slice(0, gioiHan), function (j, r) {
                tr += '<tr><td class="td-center">' + (j + 1) + '</td><td class="pqb-left">' + PQ.esc(PQ.g(r, 'DOITUONG') || '(không xác định)') + '</td>'
                    + '<td class="pqb-left">' + (PQ.g(r, 'CHUCNANG') ? PQ.esc(PQ.g(r, 'CHUCNANG')) : '<span class="pq-sub">—</span>') + '</td>'
                    + '<td class="td-center">' + PQ.esc(ngay(PQ.g(r, 'NGAYTAO'))) + '</td>'
                    + '<td class="pqb-left">' + PQ.esc(PQ.g(r, 'NGUOITAO') || '') + '</td></tr>';
            });
            if (rs.length > gioiHan) tr += '<tr><td colspan="5" class="td-center pq-sub">... và ' + (rs.length - gioiHan) + ' dòng nữa</td></tr>';
            h += '<details class="ndq-cu-nhom"><summary><i class="fa fa-angle-right ndq-cu-mui"></i><b>' + PQ.esc(k) + '</b><span class="ndq-cu-dem">' + rs.length + '</span></summary>'
                + '<div class="ndq-cu-bang"><table class="table table-bordered pq-table"><thead><tr><th class="td-center" style="width:52px">Stt</th><th class="td-center">Dữ liệu được quyền</th>'
                + '<th class="td-center" style="width:220px">Chức năng</th><th class="td-center" style="width:110px">Ngày cấp</th><th class="td-center" style="width:150px">Tài khoản ghi</th></tr></thead><tbody>' + tr + '</tbody></table></div></details>';
        });
        $('#zoneNDQ_QuyenCu').html(h + '</div>');
    },

    tai: function () {
        var me = this, id = me.strND, con = 2, dt = null, dh = [];
        $('#tblNDQ tbody').html(PQB.dangTai(8));
        var xong = function () {
            if (--con > 0 || id !== me.strND) return;
            me.dtGoc = dt || [];
            me.dtDH = dh || [];
            var cap = [], nguoi = [];
            $.each(me.dtDH, function (i, r) { cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]); });
            $.each(me.dtGoc, function (i, r) {
                cap.push([PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]);
                nguoi.push(PQ.g(r, 'NGUOI_CAP_ID'));
            });
            PQB.napTenDoiTuong(cap, function () { PQB.napTenND(nguoi, function () { if (id === me.strND) me.ve(); }); });
        };
        PQB.goi(PQB.API.QUYEN_ND, { 'strNguoiDung_Id': id, 'strUngDung_Id': '' }, function (d) {
            dt = d;
            // Dữ liệu chỉ để lọc: gọi THEO TỪNG chức năng người này có quyền. Không gửi strChucNang_Id rỗng được:
            // makeRequest (Corei/systemroot.js) thấy rỗng sẽ tự điền chức năng của CHÍNH màn này → luôn ra 0 dòng.
            // Lỗi thì bỏ qua (không chặn bảng quyền chính).
            var dsCN = [];
            $.each(d || [], function (i, r) { var c = PQ.g(r, 'CHUCNANG_ID'); if (c && dsCN.indexOf(c) < 0) dsCN.push(c); });
            var cho = dsCN.length;
            if (!cho) { xong(); return; }
            var mot = function (x) { if (x && x.length) dh = dh.concat(x); if (--cho === 0) xong(); };
            $.each(dsCN, function (i, cn) {
                PQB.goi(PQB.API.DIEUHUONG, { 'strNguoiDung_Id': id, 'strUngDung_Id': '', 'strChucNang_Id': cn }, mot, function () { mot(null); });
            });
        }, function (s) { dt = []; PQB.baoLoi(s); xong(); });
        PQB.goi(PQB.API.TONGQUAN, { 'strNguoiDung_Id': id, 'strUngDung_Id': '' }, function (d) {
            var khoa = 0;
            $.each(d, function (i, r) { if (PQ.g(r, 'MA_CHISO') === 'DANG_TAM_KHOA') khoa = +PQ.g(r, 'SO_LUONG') || 0; });
            me.dangKhoa = khoa > 0;
            xong();
        }, function () { me.dangKhoa = false; xong(); });
    },

    // Dòng hiển thị = dòng gốc (đánh dấu thu hồi) + dòng mới
    dongHienThi: function () {
        var me = this, ds = [];
        $.each(me.dtGoc, function (i, r) {
            ds.push({
                GOC: true, ID: PQ.g(r, 'NGUON_ID'), NGUON: PQ.g(r, 'NGUON'), VAITRO: PQ.g(r, 'VAITRO_MA'),
                CN: PQ.g(r, 'CHUCNANG_ID'), TENCN: PQ.g(r, 'TENCHUCNANG'), HD: PQ.g(r, 'HANHDONG_MA'),
                LOAI: PQ.g(r, 'LOAIDOITUONG_MA'), DT: PQ.g(r, 'DOITUONG_ID'), HL: PQ.g(r, 'LOAI_HIEULUC'),
                TU: PQ.g(r, 'TUNGAY'), DEN: PQ.g(r, 'DENNGAY'), DK: PQ.g(r, 'DIEUKIEN'),
                HETHAN: PQ.isTrue(PQ.g(r, 'DA_HET_HAN')), QTD: PQ.isTrue(PQ.g(r, 'QUAN_TRI_DUOC')),
                NGUOICAP: PQ.g(r, 'NGUOI_CAP_ID'), NGAYCAP: PQ.g(r, 'NGAY_CAP'), LYDO: PQ.g(r, 'LY_DO'),
                XOA: !!me.xoa[PQ.g(r, 'NGUON_ID')]
            });
        });
        $.each(me.them, function (i, t) {
            ds.push({ MOI: true, K: t.k, NGUON: 'CANHAN', CN: t.CN, TENCN: '', HD: t.HD, LOAI: t.LOAI, DT: t.DT, HL: t.HL, TU: t.TU, DEN: t.DEN, QTD: true, THAYCHO: t.THAYCHO });
        });
        $.each(ds, function (i, d) {
            var c = me.mapCN[d.CN];
            d.TENCN = d.TENCN || (c ? c.TEN : '');
            d.UD = c ? c.UD : '';
            d.SAPHET = false;
            var den = PQ.parseNgay(d.DEN);
            if (den && !d.HETHAN) d.SAPHET = (den.getTime() - PQ.homNay().getTime()) <= 30 * 86400000;
            d.CHUY = String(d.HL).toUpperCase() === 'DENY' || d.HETHAN || d.SAPHET || (d.GOC && PQB.loaiNguon(d.NGUON) === 'CAPRIENG' && !d.QTD);
        });
        return ds;
    },

    ve: function () {
        var me = this;
        if (!me.strND) return;
        var all = me.dongHienThi();
        var strPH = $('#dropNDQ_PhanHe').val() ? $('#dropNDQ_PhanHe option:selected').text() : '';
        var loc = $('#dropNDQ_Loc').val();
        var ds = $.grep(all, function (d) {
            if (strPH && d.UD !== strPH) return false;
            if (loc === 'CAPRIENG' && PQB.loaiNguon(d.NGUON) !== 'CAPRIENG') return false;
            if (loc === 'NHOM' && PQB.loaiNguon(d.NGUON) !== 'NHOM') return false;
            if (loc === 'DENY' && String(d.HL).toUpperCase() !== 'DENY') return false;
            if (loc === 'CHUY' && !d.CHUY && !d.MOI && !d.XOA) return false;
            return true;
        });
        ds.sort(function (a, b) {
            return (a.UD + '\u0000' + a.TENCN + '\u0000' + (a.HL === 'DENY' ? 1 : 0)).localeCompare(b.UD + '\u0000' + b.TENCN + '\u0000' + (b.HL === 'DENY' ? 1 : 0), 'vi');
        });

        // Thẻ số liệu (trên toàn bộ quyền của người này, không theo bộ lọc)
        var hieuLuc = $.grep(all, function (d) { return !d.XOA && !d.HETHAN; });
        var cnOk = {}, ph = {}, nAllow = 0, nDeny = 0, nSap = 0, nHet = 0;
        $.each(hieuLuc, function (i, d) {
            if (String(d.HL).toUpperCase() === 'DENY') nDeny++; else { nAllow++; cnOk[d.CN] = 1; if (d.UD) ph[d.UD] = 1; }
            if (d.SAPHET) nSap++;
        });
        $.each(all, function (i, d) { if (d.HETHAN && !d.XOA) nHet++; });
        var dem = function (o) { var n = 0, k; for (k in o) n++; return n; };
        $('#zoneNDQ_Kpi').html(
            PQB.kpiHtml('', 'fa-th-large', dem(ph), 'Phân hệ có quyền') +
            PQB.kpiHtml('pq-ok', 'fa-check-circle', dem(cnOk), 'Chức năng được phép', PQB.soVN(nAllow) + ' dòng cho phép') +
            PQB.kpiHtml(nDeny ? 'pq-err' : '', 'fa-ban', nDeny, 'Dòng chặn') +
            PQB.kpiHtml(nSap ? 'pq-warn' : '', 'fa-clock-o', nSap, 'Sắp hết hạn', 'trong 30 ngày tới') +
            PQB.kpiHtml(nHet ? 'pq-warn' : '', 'fa-calendar-times-o', nHet, 'Đã hết hạn', 'không còn tác dụng'));
        $('#zoneNDQ_Khoa').html(me.dangKhoa
            ? '<div class="pqb-banner"><i class="fa fa-lock"></i> Người này đang bị TẠM KHÓA mọi quyền dữ liệu — mọi dòng bên dưới tạm không có tác dụng.</div>' : '');
        $('#btnNDQ_Khoa').html(me.dangKhoa ? '<i class="fa fa-unlock"></i> Mở khóa quyền' : '<i class="fa fa-lock"></i> Tạm khóa mọi quyền');
        $('#lblNDQ_Sub').text(PQB.soVN(me.dtGoc.length) + ' dòng quyền · ' + PQB.soVN(dem(cnOk)) + ' chức năng được phép');

        // Bảng, nhóm theo phân hệ
        var h = '', stt = 0, phTruoc = null;
        $.each(ds, function (i, d) {
            var ud = d.UD || 'Chưa xác định phân hệ';
            if (ud !== phTruoc) { h += '<tr class="pqb-grp"><td colspan="8"><i class="fa fa-folder-open-o"></i> ' + PQ.esc(ud) + '</td></tr>'; phTruoc = ud; }
            stt++;
            var tag = '';
            if (d.MOI) tag = '<span class="pqb-tag pqb-tag-new">' + (d.THAYCHO ? 'Sẽ cập nhật' : 'Sẽ thêm') + '</span>';
            else if (d.XOA) tag = '<span class="pqb-tag pqb-tag-del">Sẽ thu hồi</span>';
            else if (d.HETHAN) tag = '<span class="pqb-tag pqb-tag-warn">Hết hạn</span>';
            else if (d.SAPHET) tag = '<span class="pqb-tag pqb-tag-warn">Sắp hết hạn</span>';
            var cap = d.GOC && d.NGUOICAP ? 'Cấp bởi ' + PQB.tenND(d.NGUOICAP) + (d.NGAYCAP ? ' ngày ' + PQ.dmy(d.NGAYCAP) : '') + (d.LYDO ? ' — ' + d.LYDO : '') : '';
            h += '<tr class="' + (d.MOI ? 'pqb-r-new' : (d.XOA ? 'pqb-r-del' : '')) + '">'
                + '<td class="td-center">' + stt + '</td>'
                + '<td class="pqb-left">' + PQ.esc(d.TENCN || 'Chức năng không còn trong danh mục') + tag + '</td>'
                + '<td class="td-center">' + PQ.esc(PQB.tenHanhDong(d.HD)) + '</td>'
                + '<td class="pqb-left">' + PQB.phamViHtml(d.LOAI, d.DT) + PQB.dieuKienHtml(d.DK) + '</td>'
                + '<td class="td-center">' + PQB.hieuLucHtml(d.HL) + '</td>'
                + '<td class="td-center" title="' + PQ.esc(cap) + '">' + PQB.nguonHtml(d.NGUON, d.VAITRO) + '</td>'
                + '<td class="td-center">' + PQ.khoangNgayHtml(d.TU, d.DEN) + '</td>'
                + '<td class="td-center">' + me.nutDong(d) + '</td></tr>';
        });
        if (!h) h = PQB.dongTrong(8, all.length ? 'Không có dòng quyền nào khớp bộ lọc.' : 'Người này chưa có quyền dữ liệu nào. Bấm “Thêm phạm vi” để cấp.');
        $('#tblNDQ tbody').html(h);
        PQB.bangXuat('tblNDQ', ds, [
            function (d) { return (d.UD ? d.UD + ' › ' : '') + d.TENCN + (d.MOI ? ' (chưa lưu)' : (d.XOA ? ' (sẽ thu hồi)' : '')); },
            function (d) { return PQB.tenHanhDong(d.HD); },
            function (d) { return PQB.phamViHtml(d.LOAI, d.DT) + PQB.dieuKienHtml(d.DK); },
            function (d) { return PQB.hieuLucHtml(d.HL); },
            function (d) { return PQB.nguonHtml(d.NGUON, d.VAITRO); },
            function (d) { return PQ.khoangNgayHtml(d.TU, d.DEN); },
            function () { return ''; }
        ]);
        $('#lblNDQ_Count').text(ds.length ? PQB.soVN(ds.length) + ' dòng' : '');
        me.veDieuHuong(strPH);
        var n = me.soThayDoi();
        $('#barNDQ').toggle(n > 0);
        $('#lblNDQ_SoThayDoi').text(n + ' thay đổi chưa lưu');
    },

    // Mục "Chỉ để lọc" (sheet B1.1): dữ liệu cấp trên hiện trong ô chọn vì người này có quyền trên dữ liệu bên trong.
    // Không phải quyền → chữ xám, không có nút sửa; nút (i) mở Kiểm tra quyền điền sẵn.
    veDieuHuong: function (strPH) {
        var me = this;
        var ds = $.grep(me.dtDH || [], function (r) {
            var c = me.mapCN[PQ.g(r, 'CHUCNANG_ID')];
            // Toàn trường không phải ô chọn nghiệp vụ nào (Kiểm tra quyền cũng không có loại này) → không liệt kê
            if (String(PQ.g(r, 'LOAIDOITUONG_MA')).toUpperCase() === 'TOANTRUONG') return false;
            return !strPH || (c && c.UD === strPH);
        });
        if (!ds.length) { $('#zoneNDQ_DieuHuong').empty(); return; }
        var h = '<div class="pqb-dh"><div class="pqb-dh-head"><i class="fa fa-filter"></i> Chỉ để lọc — hiện trong ô chọn (' + PQB.soVN(ds.length) + ')</div>'
            + '<div class="pqb-dh-sub">Các dữ liệu cấp trên này chỉ hiện trong ô chọn (hệ, khóa, khoa, chương trình…) để người dùng chọn tới được dữ liệu bên trong mà họ có quyền. Đây <b>không</b> phải quyền: không xem / sửa được dữ liệu của chính mục đó.</div><ul>';
        $.each(ds, function (i, r) {
            var loai = PQ.g(r, 'LOAIDOITUONG_MA'), dt = PQ.g(r, 'DOITUONG_ID'), cn = PQ.g(r, 'CHUCNANG_ID');
            var c = me.mapCN[cn], tenCN = PQ.g(r, 'TENCHUCNANG') || (c ? c.TEN : '');
            var ten = PQ.tenDT(loai, dt) || PQ.maNgan(dt);
            var tip = 'Hiện trong ô chọn vì có quyền trên một phần dữ liệu thuộc "' + ten + '" (gán thẳng bên trong, hoặc qua dữ liệu khác như hệ đào tạo có lớp thuộc mục này). KHÔNG có quyền trên chính mục này.';
            h += '<li title="' + PQ.esc(tip) + '"><span class="pqb-dh-cn">' + PQ.esc(tenCN) + '</span>'
                + '<span class="pqb-dh-dt">' + PQB.phamViHtml(loai, dt) + '</span>'
                + (+PQ.g(r, 'DA_BAT_LOC') === 0 ? '<span class="pqb-tag pqb-tag-grey" title="Chức năng chưa bật lọc dữ liệu theo quyền — hiện tại ai có chức năng đều thấy hết">Chưa áp dụng</span>' : '')
                + '<a class="pqb-btn-i" href="javascript:void(0)" data-dh="' + i + '" title="Kiểm tra quyền của người này trên mục này"><i class="fa fa-info"></i></a></li>';
        });
        h += '</ul></div>';
        $('#zoneNDQ_DieuHuong').html(h).find('[data-dh]').on('click', function () {
            var r = ds[+$(this).attr('data-dh')];
            if (!r) return;
            PQB.moKiemTra({ ND: me.strND, NDN: me.strNDNhan, CN: PQ.g(r, 'CHUCNANG_ID'), HD: 'XEM', LOAI: PQ.g(r, 'LOAIDOITUONG_MA'), DT: PQ.g(r, 'DOITUONG_ID') });
        });
    },

    nutDong: function (d) {
        var b = function (act, txt, cls, extra) { return '<a class="btn pqb-btn ' + (cls || '') + '" href="javascript:void(0)" data-act="' + act + '" ' + extra + '>' + txt + '</a>'; };
        if (d.MOI) return '<span class="pqb-act">' + b('suamoi', '<i class="fa fa-pencil"></i> Sửa', '', 'data-k="' + d.K + '"') + b('bomoi', '<i class="fa fa-times"></i> Bỏ', 'pqb-btn-red', 'data-k="' + d.K + '"') + '</span>';
        var id = 'data-id="' + PQ.esc(d.ID) + '"';
        if (d.XOA) return b('giulai', '<i class="fa fa-undo"></i> Giữ lại', '', id);
        var nguon = PQB.loaiNguon(d.NGUON);
        if (nguon === 'CAPRIENG') {
            if (!d.QTD) return '<span class="pq-sub" title="Dữ liệu này nằm ngoài phạm vi bạn được giao quản trị">Ngoài phạm vi quản trị</span>';
            if (String(d.HL).toUpperCase() === 'DENY') return '<span class="pqb-act">' + b('sua', '<i class="fa fa-pencil"></i> Sửa', '', id) + b('thuhoi', '<i class="fa fa-unlock"></i> Bỏ chặn', 'pqb-btn-red', id) + '</span>';
            return '<span class="pqb-act">' + b('sua', '<i class="fa fa-pencil"></i> Sửa', '', id) + b('giahan', '<i class="fa fa-calendar-plus-o"></i> Gia hạn', '', id) + b('thuhoi', '<i class="fa fa-trash-o"></i> Thu hồi', 'pqb-btn-red', id) + '</span>';
        }
        if (String(d.HL).toUpperCase() !== 'DENY') return b('chanbot', '<i class="fa fa-ban"></i> Chặn bớt', 'pqb-btn-red', id);
        return '<span class="pq-sub">Sửa ở màn nhóm / vai trò</span>';
    },

    timGoc: function (id) {
        var r = $.grep(this.dongHienThi(), function (d) { return d.GOC && d.ID === id; });
        return r.length ? r[0] : null;
    },
    timMoi: function (k) {
        var r = $.grep(this.them, function (t) { return String(t.k) === String(k); });
        return r.length ? r[0] : null;
    },

    xuLyDong: function (act, id, k) {
        var me = this, d;
        switch (act) {
            case 'sua': d = me.timGoc(id); if (d) me.moForm({ loai: 'GOC', id: id }, d); break;
            case 'giahan': d = me.timGoc(id); if (d) { me.moForm({ loai: 'GOC', id: id }, d); setTimeout(function () { $('#txtNDQ_DenNgay').focus(); }, 400); } break;
            case 'thuhoi':
                d = me.timGoc(id);
                if (!d) return;
                PQB.hoi('Thu hồi quyền “<b>' + PQ.esc(d.TENCN) + '</b>” (' + PQ.esc(PQB.tenHanhDong(d.HD)) + ') của <b>' + PQ.esc(me.strNDNhan) + '</b>?<br/>Quyền từ nhóm (nếu có) không bị ảnh hưởng. Thay đổi chỉ áp dụng khi bấm “Lưu thay đổi”.', function () {
                    me.xoa[id] = true; me.ve();
                });
                break;
            case 'giulai':
                delete me.xoa[id];
                me.them = $.grep(me.them, function (t) { return t.THAYCHO !== id; });
                me.ve();
                break;
            case 'chanbot':
                d = me.timGoc(id);
                if (!d) return;
                me.moForm(null, { CN: d.CN, HD: d.HD, LOAI: d.LOAI, DT: d.DT, HL: 'DENY', TU: '', DEN: '' });
                break;
            case 'suamoi': d = me.timMoi(k); if (d) me.moForm({ loai: 'NEW', k: d.k }, d); break;
            case 'bomoi':
                d = me.timMoi(k);
                if (d && d.THAYCHO) delete me.xoa[d.THAYCHO];
                me.them = $.grep(me.them, function (t) { return String(t.k) !== String(k); });
                me.ve();
                break;
        }
    },

    datHL: function (v) {
        this.hl = v === 'DENY' ? 'DENY' : 'ALLOW';
        $('#segNDQ_HieuLuc label').removeClass('on').filter('[data-v="' + this.hl + '"]').addClass('on');
        this.veGhiChuThem();
    },
    veGhiChuThem: function () {
        $('#noteNDQ_Them').html(PQB.ghiChuThem([$('#dropNDQ_HanhDong').val()], this.hl));
    },

    // suaK: null = thêm mới; d: dữ liệu điền sẵn
    moForm: function (suaK, d) {
        var me = this;
        me.suaK = suaK;
        d = d || {};
        $('#titleNDQ').text(suaK ? (suaK.loai === 'GOC' ? 'Sửa / gia hạn phạm vi' : 'Sửa dòng chờ lưu') : (d.HL === 'DENY' ? 'Chặn bớt phạm vi' : 'Thêm phạm vi'));
        if (d.CN && !$('#dropNDQ_ChucNang option').filter(function () { return this.value === d.CN; }).length) {
            var c = me.mapCN[d.CN];
            $('#dropNDQ_ChucNang').append($('<option>').val(d.CN).text(c ? c.LABEL : d.TENCN || d.CN));
        }
        edu.util.viewValById('dropNDQ_ChucNang', d.CN || '');
        edu.util.viewValById('dropNDQ_HanhDong', d.HD || 'XEM');
        me.datHL(d.HL || 'ALLOW');
        var loai = String(d.LOAI || '').toUpperCase() === 'TOANTRUONG' ? 'TOANTRUONG' : (d.LOAI || '');
        if (me.pickDT && me.pickDT.dong) me.pickDT.dong();
        if (me.pickDT && me.pickDT.datNhieu) me.pickDT.datNhieu(!suaK);   // thêm mới: tick nhiều; sửa: một dòng
        PQ.setDrop('dropNDQ_Loai', loai);
        $('#dropNDQ_Loai').trigger('change');
        $('#txtNDQ_DoiTuong').val(loai === 'TOANTRUONG' ? '' : (d.DT || ''));
        if (me.pickDT && me.pickDT.dongBo && d.DT) me.pickDT.dongBo();
        $('#txtNDQ_TuNgay').val(PQ.dmy(d.TU));
        $('#txtNDQ_DenNgay').val(PQ.dmy(d.DEN));
        $('#lblNDQ_Dem').text('');
        if (d.DT && loai !== 'TOANTRUONG') me.demPhu();
        $('#myModalNDQ').modal('show');
    },

    demPhu: function () {
        var loai = $('#dropNDQ_Loai').val(), id = $.trim($('#txtNDQ_DoiTuong').val());
        var ds = this.pickDT && this.pickDT.layDs ? this.pickDT.layDs() : [id];
        if (ds.length > 1) { id = ''; }   // chọn nhiều: không ước lượng từng mục ở đây (dòng "Đã chọn n mục" đã đủ)
        if (!loai || !id || String(loai).toUpperCase() === 'NGUOIHOC') { $('#lblNDQ_Dem').text(''); return; }
        $('#lblNDQ_Dem').html('<i class="fa fa-spinner fa-spin"></i> Đang ước lượng số người học...');
        PQB.goi(PQB.API.DEM_PHU, { 'strLoaiDoiTuong_Ma': loai, 'strDoiTuong_Id': id, 'strLoaiCon_Ma': 'NGUOIHOC' }, function (dt, data) {
            var n = +PQB.out(data, 0) || 0;
            $('#lblNDQ_Dem').html(n > 0 ? '≈ <b>' + PQB.soVN(n) + '</b> người học thuộc phạm vi này.'
                : '<span class="pqb-warn">Phạm vi đã chọn hiện chưa có người học nào (hoặc chưa có trong bảng phân cấp). Hãy kiểm tra lại lựa chọn.</span>');
        }, function () { $('#lblNDQ_Dem').text(''); });
    },

    canhBao: function (s) { edu.system.alertOnModal({ type: 'w', content: s, prePos: '#notifyNDQ' }); },

    dongYForm: function () {
        var me = this;
        var t = {
            CN: $('#dropNDQ_ChucNang').val() || '', HD: $('#dropNDQ_HanhDong').val() || 'XEM', HL: me.hl,
            LOAI: $('#dropNDQ_Loai').val() || '', DT: $.trim($('#txtNDQ_DoiTuong').val()),
            TU: $.trim($('#txtNDQ_TuNgay').val()), DEN: $.trim($('#txtNDQ_DenNgay').val())
        };
        var dsDT = me.pickDT && me.pickDT.layDs ? me.pickDT.layDs() : [t.DT];
        if (String(t.LOAI).toUpperCase() === 'TOANTRUONG') { t.LOAI = 'TOANTRUONG'; t.DT = 'TOANTRUONG'; dsDT = ['TOANTRUONG']; }
        if (!t.CN) { me.canhBao('Vui lòng chọn chức năng.'); return; }
        if (!t.LOAI) { me.canhBao('Vui lòng chọn loại dữ liệu.'); return; }
        if (!dsDT.length) { me.canhBao('Vui lòng chọn dữ liệu cụ thể trong danh sách.'); return; }
        if ($.grep(dsDT, function (x) { return /[|\r\n]/.test(x); }).length) { me.canhBao('Mã dữ liệu không được chứa ký tự | hoặc xuống dòng.'); return; }
        if (dsDT.length > 1) { me.dongYNhieu(t, dsDT); return; }
        t.DT = dsDT[0];
        if ((t.TU && !edu.util.dateValid(t.TU)) || (t.DEN && !edu.util.dateValid(t.DEN))) { me.canhBao('Ngày phải có dạng dd/mm/yyyy.'); return; }
        var dTu = PQ.parseNgay(t.TU), dDen = PQ.parseNgay(t.DEN);
        if ((dTu && dDen && dTu > dDen) || (dDen && dDen < PQ.homNay())) { me.canhBao('Khoảng thời gian không hợp lệ.'); return; }

        // Trùng hệt một dòng đang có (cùng chức năng, thao tác, phạm vi, kết quả) → gộp
        var trung = $.grep(me.dongHienThi(), function (d) {
            if (d.XOA) return false;
            if (me.suaK && ((me.suaK.loai === 'GOC' && d.ID === me.suaK.id) || (me.suaK.loai === 'NEW' && String(d.K) === String(me.suaK.k)))) return false;
            return d.CN === t.CN && String(d.HD || 'XEM') === t.HD && String(d.LOAI).toUpperCase() === String(t.LOAI).toUpperCase()
                && String(d.DT) === t.DT && String(d.HL).toUpperCase() === t.HL && PQ.dmy(d.TU) === t.TU && PQ.dmy(d.DEN) === t.DEN;
        });
        if (trung.length) { me.canhBao('Dòng phạm vi này trùng với một dòng đã có nên không thêm nữa.'); return; }

        var ghiChu = '';
        if (t.HL === 'DENY') {
            var coAllow = $.grep(me.dongHienThi(), function (d) { return !d.XOA && d.CN === t.CN && String(d.HL).toUpperCase() !== 'DENY'; }).length;
            if (!coAllow) ghiChu = 'Người này chưa có quyền nào với chức năng này; quy tắc Chặn sẽ chưa có tác dụng.';
        }
        if (me.suaK && me.suaK.loai === 'NEW') {
            var cu = me.timMoi(me.suaK.k);
            $.extend(cu, t);
        } else if (me.suaK && me.suaK.loai === 'GOC') {
            me.xoa[me.suaK.id] = true;
            me.them = $.grep(me.them, function (x) { return x.THAYCHO !== me.suaK.id; });
            me.them.push($.extend({ k: ++me.iK, THAYCHO: me.suaK.id }, t));
        } else {
            me.them.push($.extend({ k: ++me.iK }, t));
        }
        $('#myModalNDQ').modal('hide');
        me.ve();
        if (ghiChu) setTimeout(function () { edu.system.alert(ghiChu); }, 400);
    },

    // Thêm mới cho NHIỀU dữ liệu đã tick: mỗi dữ liệu một dòng chờ lưu; dòng trùng hệt dòng đang có thì bỏ qua
    dongYNhieu: function (t, dsDT) {
        var me = this, dang = me.dongHienThi(), them = 0, trung = 0;
        $.each(dsDT, function (i, id) {
            var co = $.grep(dang, function (d) {
                return !d.XOA && d.CN === t.CN && String(d.HD || 'XEM') === t.HD && String(d.LOAI).toUpperCase() === String(t.LOAI).toUpperCase()
                    && String(d.DT) === id && String(d.HL).toUpperCase() === t.HL && PQ.dmy(d.TU) === t.TU && PQ.dmy(d.DEN) === t.DEN;
            }).length;
            if (co) { trung++; return; }
            me.them.push($.extend({ k: ++me.iK }, t, { DT: id }));
            them++;
        });
        if (!them) { me.canhBao('Các dòng phạm vi đã chọn đều trùng với dòng đã có nên không thêm nữa.'); return; }
        var ghiChu = trung ? 'Đã thêm ' + them + ' dòng; bỏ qua ' + trung + ' dòng trùng với dòng đã có.' : '';
        if (t.HL === 'DENY' && !$.grep(dang, function (d) { return !d.XOA && d.CN === t.CN && String(d.HL).toUpperCase() !== 'DENY'; }).length) {
            ghiChu += (ghiChu ? '<br/>' : '') + 'Người này chưa có quyền nào với chức năng này; quy tắc Chặn sẽ chưa có tác dụng.';
        }
        $('#myModalNDQ').modal('hide');
        me.ve();
        if (ghiChu) setTimeout(function () { edu.system.alert(ghiChu); }, 400);
    },

    luu: function () {
        var me = this, lyDo = $.trim($('#txtNDQ_LyDo').val());
        if (!me.soThayDoi()) return;
        if (!lyDo) { PQB.baoLoi('Vui lòng nhập lý do. Lý do được lưu vào nhật ký để đối chiếu sau này.'); $('#txtNDQ_LyDo').focus(); return; }
        if (/[\r\n]/.test(lyDo)) lyDo = lyDo.replace(/[\r\n]+/g, ' ');
        var dong = [], k;
        for (k in me.xoa) if (me.xoa[k]) dong.push('THUHOI|NGUOIDUNG|' + k);
        var toan = 0;
        $.each(me.them, function (i, t) {
            if (t.LOAI === 'TOANTRUONG' && t.HL === 'ALLOW') toan++;
            dong.push(['GAN', 'NGUOIDUNG', me.strND, t.CN, t.LOAI, t.DT, t.HL, PQB.iso(t.TU), PQB.iso(t.DEN), t.HD, '', ''].join('|'));
        });
        var nThu = dong.length - me.them.length;
        var hoi = 'Lưu <b>' + me.soThayDoi() + '</b> thay đổi cho <b>' + PQ.esc(me.strNDNhan) + '</b>'
            + ' (' + me.them.length + ' dòng cấp / cập nhật, ' + nThu + ' dòng thu hồi)?'
            + (toan ? '<br/><span style="color:#b45309"><i class="fa fa-exclamation-triangle"></i> Có ' + toan + ' dòng áp dụng cho <b>toàn trường</b>. Bạn chắc chắn muốn cấp?</span>' : '');
        PQB.hoi(hoi, function () {
            PQB.goi(PQB.API.LUU, { 'strDsDong': dong.join('\n'), 'strLyDo': lyDo }, function (dt, data) {
                var so = PQB.out(data, 1);
                me.xoa = {}; me.them = [];
                $('#txtNDQ_LyDo').val('');
                PQB.toastHoanTac(PQB.out(data, 0), 'Đã lưu ' + (so || dong.length) + ' dòng thay đổi cho ' + me.strNDNhan + '.', function () { me.tai(); });
                me.tai();
            });
        });
    },

    khoaHoacMo: function () {
        var me = this;
        if (!me.strND) return;
        if (me.dangKhoa) {
            PQB.hoi('Mở khóa quyền dữ liệu cho <b>' + PQ.esc(me.strNDNhan) + '</b>? Các quyền hiện có sẽ có tác dụng trở lại.', function () {
                PQB.goi(PQB.API.MOKHOA, { 'strNguoiDung_Id': me.strND }, function () { PQB.baoOk('Đã mở khóa.'); me.tai(); });
            });
            return;
        }
        $('#txtNDQ_KhoaDen,#txtNDQ_KhoaLyDo').val('');
        $('#myModalNDQ_Khoa').modal('show');
    },

    khoa: function () {
        var me = this, den = $.trim($('#txtNDQ_KhoaDen').val()), lyDo = $.trim($('#txtNDQ_KhoaLyDo').val());
        var cb = function (s) { edu.system.alertOnModal({ type: 'w', content: s, prePos: '#notifyNDQ_Khoa' }); };
        if (den && (!edu.util.dateValid(den) || PQ.parseNgay(den) < PQ.homNay())) { cb('Ngày khóa đến không hợp lệ.'); return; }
        if (!lyDo) { cb('Vui lòng nhập lý do tạm khóa.'); return; }
        PQB.goi(PQB.API.KHOA, { 'strNguoiDung_Id': me.strND, 'strDenNgay': den, 'strLyDo': lyDo }, function () {
            PQ.alertSauKhiDongModal('myModalNDQ_Khoa', 'Đã tạm khóa mọi quyền dữ liệu của người này.');
            me.tai();
        }, cb);
    }
};
