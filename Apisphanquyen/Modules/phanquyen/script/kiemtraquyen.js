/*----------------------------------------------
--Màn hình : Kiểm tra: ai được xem dữ liệu gì (bản nghiệp vụ B3.3 + B3.2)
--Hàm gọi  : PKG_CORE_QUANTRI_05.GiaiThichQuyen (OUT KetQua|DangKhoa|DaBatLoc + các dòng góp phần)
--            PKG_CORE_QUANTRI_05.LayDSAiCoQuyen + AICREATE_PQDL_HIENTHI.LayDSNguoiDungTheoId (tên)
--Phụ thuộc: pqcommon.js, pqb.js
--Ghi chú  : Tab "Ai được làm?" bấm "Vì sao?" (cột Giải thích) ở một dòng → chuyển sang tab 1 giải thích cho đúng người đó.
--           5 lượt kiểm tra gần nhất lưu localStorage (chỉ ID + nhãn, không lưu dữ liệu nhạy cảm).
----------------------------------------------*/
function KiemTraQuyen() { };
KiemTraQuyen.prototype = {
    tab: 'mot',
    pickerND: null,
    mapCN: {},
    KEY_GAN: 'pqb_ktq_gan',

    init: function () {
        var me = this;
        PQB.css();
        me.pickerND = PQ.pickerNguoiDung({ txt: 'txtKTQ_TimND', btn: 'btnKTQ_TimND', drop: 'dropKTQ_NguoiDung', hint: 'hintKTQ_ND' });
        me.pickerND.reset();
        me.pickerDT = PQ.pickerDoiTuong({ drop: 'dropKTQ_Loai', txt: 'txtKTQ_DoiTuong' });
        PQ.whenAll([PQ.loadChucNang, PQ.loadLoaiDoiTuong], function (kq) {
            $.each(kq[0], function (i, r) { me.mapCN[r.ID] = r; });
            PQ.loadCombo(['dropKTQ_ChucNang'], $.map(kq[0], function (r) { return { ID: r.ID, TEN: r.LABEL }; }), '-- Chọn chức năng --');
            PQB.mapLoai = PQ.mapOf(kq[1], 'MA', 'TEN');
            PQB.mapLoai.TOANTRUONG = 'Toàn trường';
            PQ.loadCombo(['dropKTQ_Loai'], $.map($.grep(kq[1], function (r) { return String(r.MA).toUpperCase() !== 'TOANTRUONG'; }), function (r) { return { ID: r.MA, TEN: r.TEN }; }), '-- Chọn loại dữ liệu --');
            me.veGan();
            me.moTuManKhac();
        });
        $('#tabKTQ').on('click', 'a', function () { me.datTab($(this).attr('data-tab')); });
        $('#btnKTQ_Kiem').click(function () { me.kiem(); });
        $('#tblKTQ_Ai').on('click', '[data-xem]', function () {
            var id = $(this).attr('data-xem');
            me.pickerND.datNguoi(id, PQB.tenND(id));
            me.datTab('mot');
            me.kiem();
        });
        $('#zoneKTQ_Gan').on('click', '[data-gan]', function () {
            var g = me.layGan()[+$(this).attr('data-gan')];
            if (g) me.dienVaKiem(g);
        });
        PQ.attachExport({ table: 'tblKTQ_Ai', title: 'DANH SÁCH NGƯỜI CÓ QUYỀN', fileName: 'AiCoQuyen', omit: ['Giải thích'], barTitle: 'Danh sách người dùng' });
    },

    datTab: function (t) {
        this.tab = t === 'ai' ? 'ai' : 'mot';
        $('#tabKTQ a').removeClass('on').filter('[data-tab="' + this.tab + '"]').addClass('on');
        $('[data-only="mot"]').toggle(this.tab === 'mot');
        $('#zoneKTQ_Mot').toggle(this.tab === 'mot');
        $('#zoneKTQ_Ai').toggle(this.tab === 'ai');
    },

    // Màn khác (Người dùng – quyền, nút (i) ở mục "Chỉ để lọc") gửi sẵn tham số qua localStorage → điền và kiểm tra ngay
    moTuManKhac: function () {
        var g = null;
        try { g = JSON.parse(localStorage.getItem(PQB.KEY_MO_KTQ) || 'null'); localStorage.removeItem(PQB.KEY_MO_KTQ); } catch (e) { g = null; }
        if (!g || !g.ND || !g.CN) return;
        this.dienVaKiem(g);
    },
    dienVaKiem: function (g) {
        this.pickerND.datNguoi(g.ND, g.NDN);
        edu.util.viewValById('dropKTQ_ChucNang', g.CN);
        edu.util.viewValById('dropKTQ_HanhDong', g.HD || 'XEM');
        PQ.setDrop('dropKTQ_Loai', g.LOAI);
        $('#dropKTQ_Loai').trigger('change');
        $('#txtKTQ_DoiTuong').val(g.DT).trigger('change');
        // Đã có đối tượng → đóng bảng chọn (đổi loại tự mở bảng); muốn đổi thì bấm "Chọn lại"
        if (g.DT && this.pickerDT && this.pickerDT.dongBo) this.pickerDT.dongBo();
        this.datTab('mot');
        this.kiem();
    },

    layGan: function () {
        var ds;
        try { ds = JSON.parse(localStorage.getItem(this.KEY_GAN) || '[]') || []; } catch (e) { ds = []; }
        // Toàn trường không có trong ô Loại của màn này (lượt cũ lưu từ nút (i) bản trước) → bỏ
        return $.grep(ds, function (g) { return g && String(g.LOAI || '').toUpperCase() !== 'TOANTRUONG'; });
    },
    veGan: function () {
        var ds = this.layGan(), me = this;
        if (!ds.length) { $('#zoneKTQ_Gan').empty(); return; }
        $('#zoneKTQ_Gan').html('<div class="pq-sub" style="margin:-4px 0 12px">Kiểm tra gần đây: ' + $.map(ds, function (g, i) {
            var cn = me.mapCN[g.CN];
            return '<a class="pqb-tag pqb-tag-warn" style="cursor:pointer" data-gan="' + i + '">' + PQ.esc((g.NDN || '').replace(/\s*\(.*$/, '') + ' · ' + (cn ? cn.TEN : '') + ' · ' + PQB.tenHanhDong(g.HD)) + '</a>';
        }).join(' ') + '</div>');
    },
    luuGan: function (g) {
        var ds = $.grep(this.layGan(), function (x) { return !(x.ND === g.ND && x.CN === g.CN && x.HD === g.HD && x.LOAI === g.LOAI && x.DT === g.DT); });
        ds.unshift(g);
        try { localStorage.setItem(this.KEY_GAN, JSON.stringify(ds.slice(0, 5))); } catch (e) { }
        this.veGan();
    },

    kiem: function () {
        var me = this;
        var p = {
            ND: $('#dropKTQ_NguoiDung').val() || '', NDN: $('#dropKTQ_NguoiDung option:selected').text(),
            CN: $('#dropKTQ_ChucNang').val() || '', HD: $('#dropKTQ_HanhDong').val() || 'XEM',
            LOAI: $('#dropKTQ_Loai').val() || '', DT: $.trim($('#txtKTQ_DoiTuong').val())
        };
        if (me.tab === 'mot' && !p.ND) { PQB.baoLoi('Vui lòng chọn người dùng.'); return; }
        if (!p.CN) { PQB.baoLoi('Vui lòng chọn chức năng.'); return; }
        if (!p.LOAI || !p.DT) { PQB.baoLoi('Vui lòng chọn loại dữ liệu và dữ liệu cụ thể.'); return; }
        PQB.napTenDoiTuong([[p.LOAI, p.DT]], function () {
            if (me.tab === 'mot') me.giaiThich(p); else me.aiCoQuyen(p);
        });
    },

    moTaCau: function (p) {
        var c = this.mapCN[p.CN];
        return '<b>' + PQ.esc(p.NDN || 'Người dùng') + '</b> — ' + PQ.esc(PQB.tenHanhDong(p.HD)).toLowerCase() + ' “' + PQ.esc(c ? c.TEN : '') + '” trên ' + PQB.phamViHtml(p.LOAI, p.DT);
    },

    giaiThich: function (p) {
        var me = this;
        $('#zoneKTQ_Mot').html('<div class="pq-note"><i class="fa fa-spinner fa-spin"></i><span>Đang tính...</span></div>');
        PQB.goi(PQB.API.GIAITHICH, {
            'strNguoiDung_Id': p.ND, 'strChucNang_Id': p.CN, 'strLoaiDoiTuong_Ma': p.LOAI, 'strDoiTuong_Id': p.DT, 'strHanhDong_Ma': p.HD
        }, function (dt, data) {
            PQB.napTenDoiTuong($.map(dt, function (r) { return [[PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID')]]; }), function () { me.veGiaiThich(p, dt, data); });
        }, function (s) { $('#zoneKTQ_Mot').html('<div class="pq-note pq-note-warn"><i class="fa fa-exclamation-triangle"></i><span>' + PQ.esc(s) + '</span></div>'); });
    },

    veGiaiThich: function (p, dt, data) {
            var me = this;
            me.luuGan(p);
            var kq = +PQB.out(data, 0) === 1, khoa = +PQB.out(data, 1) === 1, loc = +PQB.out(data, 2) === 1;
            var h = '<div class="pqb-result ' + (kq ? 'pqb-res-ok' : 'pqb-res-no') + '"><i class="fa ' + (kq ? 'fa-check-circle' : 'fa-times-circle') + '"></i><div>'
                + (kq ? 'ĐƯỢC PHÉP' : 'KHÔNG ĐƯỢC PHÉP') + '<div style="font-size:13px;font-weight:500;margin-top:3px">' + me.moTaCau(p) + '</div></div></div>';
            var b = [];
            if (!loc) b.push(['info', 'Chức năng này <b>chưa bật lọc dữ liệu</b> theo quyền — ai có chức năng đều thấy toàn bộ dữ liệu.']);
            if (khoa) b.push(['no', 'Người này đang bị <b>tạm khóa</b> mọi quyền dữ liệu.']);
            var coAllow = false, coDeny = false;
            // Dòng "DIEU_HUONG" (V8): chỉ giải thích vì sao mục hiện trong ô chọn — không phải quyền, không tính vào kết quả
            var dh = $.grep(dt, function (r) { return String(PQ.g(r, 'CACH_AP')).toUpperCase() === 'DIEU_HUONG'; });
            dt = $.grep(dt, function (r) { return String(PQ.g(r, 'CACH_AP')).toUpperCase() !== 'DIEU_HUONG'; });
            $.each(dt, function (i, r) {
                var deny = String(PQ.g(r, 'LOAI_HIEULUC')).toUpperCase() === 'DENY', ngoai = PQ.isTrue(PQ.g(r, 'NGOAI_THOIHAN'));
                if (!ngoai) { if (deny) coDeny = true; else coAllow = true; }
                var cach = String(PQ.g(r, 'CACH_AP')).toUpperCase() === 'QUA_CAP_CHA' ? 'áp xuống qua dữ liệu cấp trên' : 'áp trực tiếp';
                b.push([ngoai ? 'info' : (deny ? 'no' : 'ok'),
                    PQB.hieuLucHtml(PQ.g(r, 'LOAI_HIEULUC')) + ' ' + PQB.nguonHtml(PQ.g(r, 'NGUON_LOAI'), PQ.g(r, 'VAITRO_MA'))
                    + ' — ' + PQ.esc(PQB.tenHanhDong(PQ.g(r, 'HANHDONG_MA'))).toLowerCase() + ' trên ' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID'))
                    + ' (' + cach + ')' + PQB.dieuKienHtml(PQ.g(r, 'DIEUKIEN'))
                    + '<div class="pq-sub">Thời hạn: ' + PQ.khoangNgayHtml(PQ.g(r, 'TUNGAY'), PQ.g(r, 'DENNGAY')) + (ngoai ? ' — <b>ngoài thời hạn, không tính</b>' : '') + '</div>']);
            });
            if (!dt.length) b.push(['no', 'Không có dòng quyền nào (cấp riêng hay theo nhóm) phủ dữ liệu này.']);
            else if (coDeny && coAllow) b.push(['info', 'Có cả dòng Cho phép và dòng Chặn — <b>Chặn thắng</b>.']);
            var ico = { ok: ['pqb-st-ok', 'fa-check'], no: ['pqb-st-no', 'fa-times'], info: ['pqb-st-info', 'fa-info'] };
            h += '<div class="box box-solid" style="border:1px solid #e2e8f0;border-radius:12px"><div class="box-header with-border"><h3 class="box-title" style="font-size:15px">Vì sao?</h3></div><ul class="pqb-steps">'
                + $.map(b, function (x) { return '<li><span class="pqb-st-ico ' + ico[x[0]][0] + '"><i class="fa ' + ico[x[0]][1] + '"></i></span><div class="pqb-sentence">' + x[1] + '</div></li>'; }).join('')
                + '</ul></div>';
            // Chỉ vẽ khi có ít nhất 1 dòng còn hạn (dòng hết hạn không làm mục hiện); dòng còn hạn trước, hết hạn sau
            // Toàn trường không phải ô chọn nghiệp vụ nào → không vẽ khối này
            var dhCon = String(p.LOAI).toUpperCase() === 'TOANTRUONG' ? [] : $.grep(dh, function (r) { return !PQ.isTrue(PQ.g(r, 'NGOAI_THOIHAN')); });
            if (dhCon.length) {
                dh = dhCon.concat($.grep(dh, function (r) { return PQ.isTrue(PQ.g(r, 'NGOAI_THOIHAN')); }));
                var ten = PQ.tenDT(p.LOAI, p.DT) || 'mục này';
                h += '<div class="pqb-dh"><div class="pqb-dh-head"><i class="fa fa-filter"></i> Chỉ hiện trong ô chọn</div>'
                    + '<div class="pqb-dh-sub">' + (kq ? 'Ngoài quyền ở trên, “' : '“') + PQ.esc(ten) + '” vẫn <b>hiện trong ô chọn</b> của chức năng này vì người dùng có quyền trên một phần dữ liệu thuộc mục này — '
                    + 'gán thẳng bên trong, hoặc qua dữ liệu khác như hệ đào tạo có lớp thuộc mục này (các dòng dưới). '
                    + 'Đây không phải quyền trên chính mục này, không tính vào kết quả.</div><ul>'
                    + $.map(dh, function (r) {
                        return '<li><span class="pqb-tag pqb-tag-grey" style="margin-left:0">Chỉ để lọc</span><span class="pqb-dh-dt">' + PQB.nguonHtml(PQ.g(r, 'NGUON_LOAI'), PQ.g(r, 'VAITRO_MA'))
                            + ' — ' + PQ.esc(PQB.tenHanhDong(PQ.g(r, 'HANHDONG_MA'))).toLowerCase() + ' trên ' + PQB.phamViHtml(PQ.g(r, 'LOAIDOITUONG_MA'), PQ.g(r, 'DOITUONG_ID'))
                            + ' <span class="pq-sub">— có dữ liệu thuộc mục này</span>'
                            + (PQ.isTrue(PQ.g(r, 'NGOAI_THOIHAN')) ? ' — <b>ngoài thời hạn, không tính</b>' : '') + '</span></li>';
                    }).join('') + '</ul></div>';
            }
            $('#zoneKTQ_Mot').html(h);
    },

    aiCoQuyen: function (p) {
        var me = this;
        $('#tblKTQ_Ai tbody').html(PQB.dangTai(7));
        PQB.goi(PQB.API.AI_CO_QUYEN, { 'strChucNang_Id': p.CN, 'strLoaiDoiTuong_Ma': p.LOAI, 'strDoiTuong_Id': p.DT, 'strHanhDong_Ma': p.HD }, function (dt) {
            PQB.napTenND($.map(dt, function (r) { return PQ.g(r, 'NGUOIDUNG_ID'); }), function () {
                var nOk = 0, h = '';
                $.each(dt, function (i, r) {
                    var ok = +PQ.g(r, 'KET_QUA') === 1, khoa = PQ.isTrue(PQ.g(r, 'DANG_KHOA'));
                    if (ok) nOk++;
                    var cach = String(PQ.g(r, 'CACH_AP')).toUpperCase() === 'QUA_CAP_CHA' ? 'Qua dữ liệu cấp trên' : (PQ.g(r, 'CACH_AP') ? 'Trực tiếp' : '');
                    h += '<tr><td class="td-center">' + (i + 1) + '</td><td class="pqb-left">' + PQB.tenNDHtml(PQ.g(r, 'NGUOIDUNG_ID')) + '</td>'
                        + '<td class="td-center">' + (ok ? '<span class="pqb-hl pqb-allow">✓ Được</span>' : '<span class="pqb-hl pqb-deny">⊘ Không được</span>') + (khoa ? ' <span class="pqb-tag pqb-tag-del">Đang khóa</span>' : '') + '</td>'
                        + '<td class="td-center">' + PQ.esc(cach) + '</td><td class="pq-num">' + PQB.soVN(PQ.g(r, 'SO_DONG_CHO_PHEP')) + '</td><td class="pq-num">' + PQB.soVN(PQ.g(r, 'SO_DONG_CHAN')) + '</td>'
                        + '<td class="td-center"><a class="btn pqb-btn" href="javascript:void(0)" data-xem="' + PQ.esc(PQ.g(r, 'NGUOIDUNG_ID')) + '">Vì sao?</a></td></tr>';
                });
                $('#tblKTQ_Ai tbody').html(h || PQB.dongTrong(7, 'Không có ai có dòng quyền phủ dữ liệu này.'));
                $('#lblKTQ_AiCount').text(dt.length ? PQB.soVN(nOk) + ' người được phép / ' + PQB.soVN(dt.length) + ' người có dòng quyền liên quan' : '');
                PQB.bangXuat('tblKTQ_Ai', dt, [
                    function (r) { return PQB.tenND(PQ.g(r, 'NGUOIDUNG_ID')); },
                    function (r) { return +PQ.g(r, 'KET_QUA') === 1 ? 'Được' : 'Không được'; },
                    function (r) { return String(PQ.g(r, 'CACH_AP')).toUpperCase() === 'QUA_CAP_CHA' ? 'Qua dữ liệu cấp trên' : 'Trực tiếp'; },
                    function (r) { return PQ.g(r, 'SO_DONG_CHO_PHEP'); },
                    function (r) { return PQ.g(r, 'SO_DONG_CHAN'); },
                    function () { return ''; }
                ]);
            });
        }, function (s) { $('#tblKTQ_Ai tbody').html(PQB.dongTrong(7, PQ.esc(s))); });
    }
};
