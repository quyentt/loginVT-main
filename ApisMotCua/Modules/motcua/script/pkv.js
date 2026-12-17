/*----------------------------------------------
--Author: AICreate
--Date of created: 17/12/2026
--Note: Giao phuc khao cho Van phong khoa (VPK) — dung chung cho:
--  + Man Khao thi duyet phuc khao (ApisThiPhach kehoach/phuckhao): nut "Giao VPK", "Theo doi giao VPK", cot trang thai giao
--  + Man Phuc khao cua khoa (ApisCongCanBo thi/phuckhaokhoa): VPK xem phieu, tra ket qua
--  + Man Khai VPK theo don vi (ApisMotCua motcua/khaivpk)
--  + Chuong thong bao tren thanh tren cung (/qtdh) — nap toan cuc tu Corei/systemextend.js theo ten mien
--  API: xulyhocvuapi XLHV_AICreate_PhucKhaoVPK_MH, package AICREATE_PK_VPK (ghi vao bang AICREATE_PKV_*).
--  File nap duoc nhieu lan -> idempotent.
----------------------------------------------*/
(function () {
    if (window.PKV && window.PKV.v) return;
    var PKV = window.PKV = { v: '1.0.0.0' };

    PKV.A = {
        LayDSDonVi: 'DSA4BRIFLi8XKAPP',
        LayDSNguoiNhan: 'DSA4BRIPJjQuKA8pIC8P',
        TimNguoiDung: 'FSgsDyY0LigFNC8m',
        ThemNguoiNhan: 'FSkkLA8mNC4oDykgLwPP',
        XoaNguoiNhan: 'GS4gDyY0LigPKSAv',
        GiaoVPK: 'BiggLhcRCgPP',
        HuyGiao: 'CTQ4BiggLgPP',
        LayDSGiao: 'DSA4BRIGKCAu',
        LayDSGiaoCT: 'DSA4BRIGKCAuAhUP',
        LayDSTrangThaiDon: 'DSA4BRIVMyAvJhUpICgFLi8P',
        TraKetQua: 'FTMgCiQ1EDQg',
        XuLyKetQua: 'GTQNOAokNRA0IAPP',
        LayDSThongBao: 'DSA4BRIVKS4vJgMgLgPP',
        DanhDauDaDoc: 'BSAvKQUgNAUgBS4i'
    };
    PKV.TT = {
        GIAO: { ten: 'Đã giao VPK', mau: 'chinh', icon: 'fa-paper-plane' },
        TRALAI: { ten: 'KT trả lại VPK', mau: 'cam', icon: 'fa-undo' },
        DATRA: { ten: 'VPK đã trả kết quả', mau: 'tim', icon: 'fa-reply' },
        KTNHAN: { ten: 'Khảo thí đã nhận', mau: 'luc', icon: 'fa-check-circle' }
    };

    /*------------------------------------------
    --Discription: tien ich
    -------------------------------------------*/
    PKV.esc = function (s) {
        if (s === null || s === undefined) return '';
        return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
    };
    PKV.mang = function (d) {
        if (Array.isArray(d)) return d;
        if (d && typeof d === 'object') {
            if (Array.isArray(d.rs)) return d.rs;
            for (var k in d) if (Array.isArray(d[k])) return d[k];
        }
        return [];
    };
    PKV.kd = function (s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
    };
    PKV.diem = function (v) {
        if (v === null || v === undefined || v === '') return '';
        var n = parseFloat(String(v).replace(',', '.'));
        return isNaN(n) ? String(v) : n.toFixed(1).replace('.', ',');
    };
    PKV.loi = function (s) {
        s = s || '';
        if (/ORA-04068|ORA-04061|ORA-06508/.test(s)) return 'Hệ thống vừa cập nhật, vui lòng bấm lại.';
        if (/^ORA-/.test(s)) return 'Lỗi dữ liệu: ' + s.split('\n')[0];
        return s;
    };
    PKV.bao = function (s, loai) {
        if (window.edu && edu.system && edu.system.alert) edu.system.alert(s, loai || 's'); else alert(s);
    };
    PKV.goi = function (ham, objData, cb, cbErr) {
        var obj = $.extend({
            'action': 'XLHV_AICreate_PhucKhaoVPK_MH/' + PKV.A[ham],
            'func': 'AICREATE_PK_VPK.' + ham,
            'iM': edu.system.iM,
            'strNguoiThucHien_Id': edu.system.userId
        }, objData || {});
        edu.system.makeRequest({
            success: function (data) {
                if (data && data.Success) { if (typeof cb === 'function') cb(data.Data, data); }
                else {
                    var m = PKV.loi(data && data.Message);
                    if (typeof cbErr === 'function') cbErr(m); else PKV.bao(m, 'w');
                }
            },
            error: function (er) {
                var m = 'Lỗi kết nối: ' + JSON.stringify(er);
                if (typeof cbErr === 'function') cbErr(m); else PKV.bao(m, 'w');
            },
            type: 'POST',
            action: obj.action,
            contentType: true,
            data: obj,
            fakedb: []
        }, false, false, false, null);
    };
    // chia danh sach id thanh tung manh <= n ky tu (tham so DAL VarChar 4000)
    PKV.chiaManh = function (ids, n) {
        var a = [], cur = '';
        (ids || []).forEach(function (id) {
            if (cur && (cur.length + 1 + id.length) > (n || 3800)) { a.push(cur); cur = ''; }
            cur += (cur ? ',' : '') + id;
        });
        if (cur) a.push(cur);
        return a;
    };
    PKV.guid = function () {
        var s = '';
        for (var i = 0; i < 32; i++) s += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16));
        return s;
    };
    PKV.ngayVN = function (iso) { // yyyy-mm-dd -> dd/mm/yyyy
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
        return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
    };
    PKV.ngayISO = function (n) {
        var d = new Date(); d.setDate(d.getDate() + (n || 0));
        return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    };
    PKV.nhanTT = function (tt, ten) {
        var t = PKV.TT[tt] || { ten: ten || tt, mau: 'xam', icon: 'fa-circle' };
        return '<span class="pkv-nhan pkv-' + t.mau + '"><i class="fa ' + t.icon + '"></i> ' + PKV.esc(ten || t.ten) + '</span>';
    };
    // Xuat bang HTML ra file Excel (.xls)
    PKV.xuatExcel = function (tenFile, tieuDe, dongThongTin, $bang) {
        var $b = $bang.clone();
        $b.find('.pkv-khongxuat').remove();
        var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" />'
            + '<style>td,th{border:1px solid #999;font-family:Times New Roman;font-size:12pt;mso-number-format:"\\@";vertical-align:top}th{background:#e8eefc}</style></head><body>'
            + '<h3 style="font-family:Times New Roman">' + PKV.esc(tieuDe) + '</h3>'
            + (dongThongTin || []).map(function (x) { return '<div style="font-family:Times New Roman">' + PKV.esc(x) + '</div>'; }).join('')
            + '<br/><table>' + $b.html() + '</table></body></html>';
        var blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = tenFile + '.xls';
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };

    /*------------------------------------------
    --Discription: CSS
    -------------------------------------------*/
    PKV.css = function () {
        if (document.getElementById('pkvCss')) return;
        var c = ''
            + '.pkv-nhan{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;line-height:1.4}'
            + '.pkv-chinh{background:#e0ecff;color:#1d4ed8}.pkv-cam{background:#fff1dc;color:#b45309}.pkv-tim{background:#f1e8ff;color:#6d28d9}'
            + '.pkv-luc{background:#dcfce7;color:#15803d}.pkv-xam{background:#eef0f3;color:#4b5563}.pkv-do{background:#fee2e2;color:#b91c1c}'
            + '.pkv-trang{font-size:14px;color:#1f2937}'
            + '.pkv-dau{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px}'
            + '.pkv-dau h2{font-size:20px;font-weight:700;margin:0 0 4px;color:#0f172a}.pkv-dau p{margin:0;color:#475569;font-size:14px;max-width:820px}'
            + '.pkv-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px}'
            + '.pkv-kpi>div{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px 14px;display:flex;gap:12px;align-items:center;cursor:pointer;transition:box-shadow .15s,border-color .15s}'
            + '.pkv-kpi>div:hover,.pkv-kpi>div.dang{border-color:#2563eb;box-shadow:0 2px 10px rgba(37,99,235,.12)}'
            + '.pkv-kpi i{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px}'
            + '.pkv-kpi b{display:block;font-size:22px;line-height:1.1;color:#0f172a}.pkv-kpi span{font-size:13px;color:#475569}'
            + '.pkv-hop{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px;margin-bottom:14px}'
            + '.pkv-loc{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}'
            + '.pkv-loc input,.pkv-loc select{height:36px;border:1px solid #cbd5e1;border-radius:8px;padding:0 10px;font-size:14px;min-width:200px;background:#fff}'
            + '.pkv-nut{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#1f2937;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}'
            + '.pkv-nut:hover{background:#f1f5f9}.pkv-nut:disabled{opacity:.55;cursor:not-allowed}'
            + '.pkv-nut-chinh{background:#2563eb;border-color:#2563eb;color:#fff}.pkv-nut-chinh:hover{background:#1d4ed8}'
            + '.pkv-nut-luc{background:#16a34a;border-color:#16a34a;color:#fff}.pkv-nut-luc:hover{background:#15803d}'
            + '.pkv-nut-cam{background:#fff;border-color:#f59e0b;color:#b45309}.pkv-nut-do{background:#fff;border-color:#ef4444;color:#b91c1c}'
            + '.pkv-nut-nho{height:30px;padding:0 10px;font-size:13px}'
            + '.pkv-bang-boc{overflow:auto;max-height:65vh;border:1px solid #e5e7eb;border-radius:10px}'
            + 'table.pkv-bang{width:100%;border-collapse:separate;border-spacing:0;font-size:14px}'
            + 'table.pkv-bang th{position:sticky;top:0;background:#f1f5f9;color:#0f172a;font-weight:700;text-align:left;padding:9px 10px;border-bottom:1px solid #e2e8f0;white-space:nowrap;z-index:1}'
            + 'table.pkv-bang td{padding:8px 10px;border-bottom:1px solid #eef2f7;vertical-align:middle;color:#1f2937}'
            + 'table.pkv-bang tr:hover td{background:#f8fafc}table.pkv-bang .so{text-align:right;white-space:nowrap}table.pkv-bang .giua{text-align:center}'
            + '.pkv-phu{font-size:12.5px;color:#64748b}.pkv-tien{height:7px;background:#e5e7eb;border-radius:99px;overflow:hidden;min-width:90px;margin-top:4px}'
            + '.pkv-tien>div{height:100%;background:#16a34a}.pkv-qua{color:#b91c1c;font-weight:700}'
            + '.pkv-trong{text-align:center;padding:30px;color:#64748b}'
            + '.pkv-o{margin-bottom:12px}.pkv-o label{display:block;font-weight:600;font-size:14px;margin-bottom:5px;color:#1f2937}'
            + '.pkv-o input,.pkv-o textarea,.pkv-o select{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;font-size:14px}'
            + '.pkv-luoi{display:grid;grid-template-columns:1fr 1fr;gap:12px}'
            + '.pkv-tt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 16px;background:#f8fafc;border-radius:10px;padding:12px;margin-bottom:12px;font-size:14px}'
            + '.pkv-tt b{color:#0f172a}'
            + '#pkvModal .modal-dialog{width:min(1200px,96vw);max-width:min(1200px,96vw)}#pkvModal2 .modal-dialog{width:min(560px,96vw);max-width:min(560px,96vw)}'
            + '#pkvModal .modal-content,#pkvModal2 .modal-content{border-radius:14px;overflow:hidden}'
            + '.pkv-mh{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid #e5e7eb}'
            + '.pkv-mh h4{margin:0;font-size:17px;font-weight:700}.pkv-mh button{border:0;background:none;font-size:20px;color:#64748b;cursor:pointer}'
            + '.pkv-chan{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid #e5e7eb;flex-wrap:wrap}'
            + '.pkv-canh{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:8px;padding:8px 12px;font-size:13.5px;margin-bottom:10px}'
            + '.pkv-tb-ds{max-height:360px;overflow:auto}.pkv-tb{display:block;padding:10px 14px;border-bottom:1px solid #f1f5f9;color:#1f2937!important;white-space:normal;cursor:pointer}'
            + '.pkv-tb:hover{background:#f8fafc}.pkv-tb.moi{background:#eff6ff}.pkv-tb b{display:block;font-size:13.5px}.pkv-tb span{display:block;font-size:12.5px;color:#475569;margin-top:2px}'
            + '.pkv-tb small{color:#94a3b8;font-size:11.5px}'
            + '#pkvChuongNoi{position:fixed;right:18px;bottom:18px;z-index:1040;width:48px;height:48px;border-radius:50%;background:#2563eb;color:#fff;border:0;box-shadow:0 4px 14px rgba(0,0,0,.2);font-size:20px;cursor:pointer}'
            + '#pkvChuongNoi .pkv-so,.pkv-so-chuong{position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:99px;font-size:11px;min-width:18px;height:18px;line-height:18px;text-align:center;padding:0 4px}'
            + '#pkvChuongHop{position:fixed;right:18px;bottom:74px;z-index:1041;width:360px;max-width:92vw;background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);display:none}'
            + '.pkv-tb-dau{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #e5e7eb;font-weight:700}'
            + '.pkv-tb-dau a{font-weight:500;font-size:12.5px;cursor:pointer}'
            + '@media(max-width:640px){.pkv-luoi{grid-template-columns:1fr}}';
        $('<style id="pkvCss">' + c + '</style>').appendTo('head');
    };

    /*------------------------------------------
    --Discription: modal dung chung
    -------------------------------------------*/
    PKV.modal = function (id, tieuDe, noiDung, chan) {
        PKV.css();
        $('#' + id).remove();
        var h = '<div class="modal fade" id="' + id + '" tabindex="-1" role="dialog" aria-labelledby="' + id + 'Ten"><div class="modal-dialog" role="document"><div class="modal-content pkv-trang">'
            + '<div class="pkv-mh"><h4 id="' + id + 'Ten">' + tieuDe + '</h4><button type="button" data-dismiss="modal" data-bs-dismiss="modal" aria-label="Đóng"><i class="fa fa-times"></i></button></div>'
            + '<div class="modal-body" style="padding:16px 18px">' + noiDung + '</div>'
            + (chan ? '<div class="pkv-chan">' + chan + '</div>' : '')
            + '</div></div></div>';
        var $m = $(h).appendTo('body');
        $m.on('hidden.bs.modal', function () { $m.remove(); if ($('.modal.in,.modal.show').length) $('body').addClass('modal-open'); });
        $m.modal('show');
        return $m;
    };
    PKV.hoiGhiChu = function (tieuDe, moTa, batBuoc, nhanNut, fnXong) {
        var $m = PKV.modal('pkvModal2', PKV.esc(tieuDe),
            (moTa ? '<div class="pkv-canh">' + moTa + '</div>' : '')
            + '<div class="pkv-o"><label for="txtPKV_GhiChu">Ghi chú' + (batBuoc ? ' <span style="color:#dc2626">*</span>' : '') + '</label>'
            + '<textarea id="txtPKV_GhiChu" rows="4" placeholder="' + (batBuoc ? 'Nhập lý do…' : 'Không bắt buộc') + '"></textarea></div>',
            '<button type="button" class="pkv-nut" data-dismiss="modal" data-bs-dismiss="modal">Hủy</button>'
            + '<button type="button" class="pkv-nut pkv-nut-chinh" id="btnPKV_DongY"><i class="fa fa-check"></i> ' + PKV.esc(nhanNut) + '</button>');
        $m.find('#btnPKV_DongY').on('click', function () {
            var g = $.trim($m.find('#txtPKV_GhiChu').val());
            if (batBuoc && !g) { $m.find('#txtPKV_GhiChu').focus(); PKV.bao('Vui lòng nhập lý do.', 'w'); return; }
            $(this).prop('disabled', true);
            fnXong(g, function () { $m.modal('hide'); }, function () { $m.find('#btnPKV_DongY').prop('disabled', false); });
        });
        setTimeout(function () { $m.find('#txtPKV_GhiChu').focus(); }, 300);
    };

    /*------------------------------------------
    --Discription: danh sach phieu giao (cheDo 'KT' | 'VPK')
    -------------------------------------------*/
    PKV.DanhSach = function (el, cheDo) {
        this.$el = $(el); this.cheDo = cheDo || 'VPK'; this.ds = []; this.locTT = '';
    };
    PKV.DanhSach.prototype = {
        init: function () {
            var me = this; PKV.css();
            var laVPK = me.cheDo === 'VPK';
            me.$el.addClass('pkv-trang').html(
                '<div class="pkv-kpi">'
                + '<div data-tt="" class="dang"><i class="fa fa-folder-open" style="background:#eef2ff;color:#4338ca"></i><div><b data-so="">0</b><span>Tất cả phiếu</span></div></div>'
                + '<div data-tt="GIAO,TRALAI"><i class="fa fa-hourglass-half" style="background:#e0ecff;color:#1d4ed8"></i><div><b data-so="GIAO,TRALAI">0</b><span>' + (laVPK ? 'Cần chấm / trả kết quả' : 'Đang ở VPK') + '</span></div></div>'
                + '<div data-tt="DATRA"><i class="fa fa-reply" style="background:#f1e8ff;color:#6d28d9"></i><div><b data-so="DATRA">0</b><span>' + (laVPK ? 'Đã trả, chờ KT nhận' : 'VPK đã trả — chờ nhận') + '</span></div></div>'
                + '<div data-tt="KTNHAN"><i class="fa fa-check-circle" style="background:#dcfce7;color:#15803d"></i><div><b data-so="KTNHAN">0</b><span>Khảo thí đã nhận</span></div></div>'
                + '</div>'
                + '<div class="pkv-hop"><div class="pkv-loc">'
                + '<input type="search" class="pkvTim" placeholder="Tìm mã phiếu, khoa / bộ môn…" aria-label="Tìm phiếu" />'
                + '<button type="button" class="pkv-nut pkvTai"><i class="fa fa-refresh"></i> Tải lại</button>'
                + '<button type="button" class="pkv-nut pkvExcel"><i class="fa fa-file-excel-o" style="color:#15803d"></i> Xuất Excel</button>'
                + '</div><div class="pkv-bang-boc"><table class="pkv-bang pkvBang"><thead><tr>'
                + '<th style="width:44px">#</th><th>Mã phiếu</th><th>Khoa / bộ môn</th>' + (laVPK ? '' : '<th>VPK phụ trách</th>')
                + '<th class="so">Số đơn</th><th>Đã có điểm</th><th>Hạn chấm</th><th>Hạn nhập điểm</th><th>Trạng thái</th><th>Ngày giao</th><th class="pkv-khongxuat"></th>'
                + '</tr></thead><tbody></tbody></table></div></div>');
            me.$el.on('click', '.pkv-kpi>div', function () {
                me.$el.find('.pkv-kpi>div').removeClass('dang'); $(this).addClass('dang');
                me.locTT = this.getAttribute('data-tt') || ''; me.ve();
            });
            me.$el.on('input', '.pkvTim', function () { me.ve(); });
            me.$el.on('click', '.pkvTai', function () { me.tai(); });
            me.$el.on('click', '.pkvExcel', function () {
                PKV.xuatExcel('PhieuGiaoPhucKhao', 'DANH SÁCH PHIẾU GIAO PHÚC KHẢO', ['Ngày xuất: ' + PKV.ngayVN(PKV.ngayISO())], me.$el.find('.pkvBang'));
            });
            me.$el.on('click', '[data-ct]', function () {
                var g = me.ds.filter(function (x) { return x.ID === this.getAttribute('data-ct'); }, this)[0];
                if (g) PKV.chiTiet(g, me.cheDo, function () { me.tai(); });
            });
            me.tai();
            return me;
        },
        tai: function () {
            var me = this;
            me.$el.find('.pkvBang tbody').html('<tr><td colspan="11" class="pkv-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr>');
            PKV.goi('LayDSGiao', { 'strCheDo': me.cheDo, 'strTrangThai': '', 'strTuKhoa': '' }, function (d) {
                me.ds = PKV.mang(d); me.ve();
            }, function (e) { me.$el.find('.pkvBang tbody').html('<tr><td colspan="11" class="pkv-trong" style="color:#b91c1c">' + PKV.esc(e) + '</td></tr>'); });
        },
        ve: function () {
            var me = this, laVPK = me.cheDo === 'VPK', q = PKV.kd(me.$el.find('.pkvTim').val());
            me.$el.find('[data-so]').each(function () {
                var t = this.getAttribute('data-so');
                $(this).text(t ? me.ds.filter(function (x) { return (',' + t + ',').indexOf(',' + x.TRANGTHAI + ',') >= 0; }).length : me.ds.length);
            });
            var a = me.ds.filter(function (x) {
                if (me.locTT && (',' + me.locTT + ',').indexOf(',' + x.TRANGTHAI + ',') < 0) return false;
                return !q || PKV.kd(x.MAPHIEU + ' ' + x.DONVI_TEN + ' ' + (x.DSVPK || '')).indexOf(q) >= 0;
            });
            if (!a.length) {
                me.$el.find('.pkvBang tbody').html('<tr><td colspan="11" class="pkv-trong"><i class="fa fa-inbox" style="font-size:26px;display:block;margin-bottom:6px"></i>'
                    + (me.ds.length ? 'Không có phiếu phù hợp bộ lọc' : (laVPK ? 'Chưa có phiếu phúc khảo nào giao cho khoa của bạn' : 'Chưa giao phiếu phúc khảo nào cho VPK')) + '</td></tr>');
                return;
            }
            me.$el.find('.pkvBang tbody').html(a.map(function (x, i) {
                var so = +x.SODON || 0, co = +x.SOCODIEM || 0, pt = so ? Math.round(co * 100 / so) : 0;
                return '<tr><td>' + (i + 1) + '</td><td><b>' + PKV.esc(x.MAPHIEU) + '</b></td>'
                    + '<td>' + PKV.esc(x.DONVI_TEN) + '</td>'
                    + (laVPK ? '' : '<td>' + (x.DSVPK ? PKV.esc(x.DSVPK) : '<span class="pkv-nhan pkv-do">Chưa khai VPK</span>') + '</td>')
                    + '<td class="so">' + so + '</td>'
                    + '<td>' + co + '/' + so + ' <span class="pkv-phu">(' + pt + '%)</span><div class="pkv-tien"><div style="width:' + pt + '%"></div></div></td>'
                    + '<td>' + PKV.esc(x.HANCHAM) + '</td><td' + (+x.QUAHAN ? ' class="pkv-qua" title="Quá hạn nhập điểm"' : '') + '>' + PKV.esc(x.HANNHAPDIEM) + (+x.QUAHAN ? ' <i class="fa fa-exclamation-triangle"></i>' : '') + '</td>'
                    + '<td>' + PKV.nhanTT(x.TRANGTHAI) + (x.TRANGTHAI === 'TRALAI' && x.GHICHUNHAN ? '<div class="pkv-phu">' + PKV.esc(x.GHICHUNHAN) + '</div>' : '') + '</td>'
                    + '<td>' + PKV.esc(x.NGAYTAO) + '<div class="pkv-phu">' + PKV.esc(x.NGUOITAO_TEN || '') + '</div></td>'
                    + '<td class="pkv-khongxuat"><button type="button" class="pkv-nut pkv-nut-nho" data-ct="' + PKV.esc(x.ID) + '"><i class="fa fa-eye"></i> Chi tiết</button></td></tr>';
            }).join(''));
        }
    };

    /*------------------------------------------
    --Discription: chi tiet 1 phieu + thao tac
    -------------------------------------------*/
    PKV.chiTiet = function (g, cheDo, fnDoi) {
        var laVPK = cheDo === 'VPK';
        var tt = '<div class="pkv-tt">'
            + '<div>Mã phiếu: <b>' + PKV.esc(g.MAPHIEU) + '</b></div><div>Khoa / bộ môn: <b>' + PKV.esc(g.DONVI_TEN) + '</b></div>'
            + '<div>Hạn chấm: <b>' + PKV.esc(g.HANCHAM || '—') + '</b></div><div>Hạn nhập điểm: <b' + (+g.QUAHAN ? ' class="pkv-qua"' : '') + '>' + PKV.esc(g.HANNHAPDIEM || '—') + '</b></div>'
            + '<div>Trạng thái: ' + PKV.nhanTT(g.TRANGTHAI) + '</div><div>Giao lúc: <b>' + PKV.esc(g.NGAYTAO) + '</b> <span class="pkv-phu">' + PKV.esc(g.NGUOITAO_TEN || '') + '</span></div>'
            + (g.GHICHU ? '<div style="grid-column:1/-1">Ghi chú khi giao: <b>' + PKV.esc(g.GHICHU) + '</b></div>' : '')
            + (g.NGAYTRA ? '<div style="grid-column:1/-1">VPK trả lúc <b>' + PKV.esc(g.NGAYTRA) + '</b> (' + PKV.esc(g.NGUOITRA_TEN || '') + ')' + (g.GHICHUTRA ? ': ' + PKV.esc(g.GHICHUTRA) : '') + '</div>' : '')
            + (g.NGAYNHAN ? '<div style="grid-column:1/-1">Khảo thí ' + (g.TRANGTHAI === 'TRALAI' ? 'trả lại' : 'nhận') + ' lúc <b>' + PKV.esc(g.NGAYNHAN) + '</b> (' + PKV.esc(g.NGUOINHAN_TEN || '') + ')' + (g.GHICHUNHAN ? ': ' + PKV.esc(g.GHICHUNHAN) : '') + '</div>' : '')
            + '</div>';
        var bang = '<div class="pkv-loc"><input type="search" id="txtPKV_LocCT" placeholder="Lọc mã SV, họ tên, học phần…" aria-label="Lọc đơn" />'
            + '<select id="dropPKV_LocCT" aria-label="Lọc có điểm"><option value="">Tất cả đơn</option><option value="CHUA">Chưa có điểm phúc khảo</option><option value="CO">Đã có điểm</option></select>'
            + '<span class="pkv-phu" id="lblPKV_SoCT"></span></div>'
            + '<div class="pkv-bang-boc" style="max-height:52vh"><table class="pkv-bang" id="tblPKV_CT"><thead><tr><th>#</th><th>Mã SV</th><th>Họ tên</th><th>Học phần</th><th>Bộ môn</th>'
            + '<th>SBD</th><th>Số phách</th><th class="so">Điểm ban đầu</th><th class="so">Điểm phúc khảo</th><th>GV chấm</th><th>Lý do</th></tr></thead>'
            + '<tbody><tr><td colspan="11" class="pkv-trong"><i class="fa fa-spinner fa-spin"></i> Đang tải…</td></tr></tbody></table></div>';
        var nut = '<button type="button" class="pkv-nut" id="btnPKV_Excel"><i class="fa fa-file-excel-o" style="color:#15803d"></i> Xuất Excel</button>';
        if (laVPK && (g.TRANGTHAI === 'GIAO' || g.TRANGTHAI === 'TRALAI'))
            nut += '<button type="button" class="pkv-nut pkv-nut-chinh" id="btnPKV_Tra"><i class="fa fa-reply"></i> Trả kết quả về Phòng KT&amp;ĐBCLĐT</button>';
        if (!laVPK && g.TRANGTHAI === 'GIAO')
            nut += '<button type="button" class="pkv-nut pkv-nut-do" id="btnPKV_Huy"><i class="fa fa-trash"></i> Hủy phiếu giao</button>';
        if (!laVPK && g.TRANGTHAI === 'DATRA')
            nut += '<button type="button" class="pkv-nut pkv-nut-cam" id="btnPKV_TraLai"><i class="fa fa-undo"></i> Trả lại VPK</button>'
                + '<button type="button" class="pkv-nut pkv-nut-luc" id="btnPKV_Nhan"><i class="fa fa-check"></i> Nhận kết quả</button>';
        nut += '<button type="button" class="pkv-nut" data-dismiss="modal" data-bs-dismiss="modal">Đóng</button>';
        var $m = PKV.modal('pkvModal', '<i class="fa fa-file-text-o" style="color:#2563eb"></i> Phiếu phúc khảo ' + PKV.esc(g.MAPHIEU), tt + bang, nut);
        var ds = [];
        var ve = function () {
            var q = PKV.kd($m.find('#txtPKV_LocCT').val()), loc = $m.find('#dropPKV_LocCT').val();
            var a = ds.filter(function (x) {
                var co = x.KETQUAPHUCKHAO !== null && x.KETQUAPHUCKHAO !== undefined && x.KETQUAPHUCKHAO !== '';
                if (loc === 'CO' && !co) return false;
                if (loc === 'CHUA' && co) return false;
                return !q || PKV.kd([x.QLSV_NGUOIHOC_MASO, x.QLSV_NGUOIHOC_HOTEN, x.DAOTAO_HOCPHAN_MA, x.DAOTAO_HOCPHAN_TEN, x.SOPHACH, x.SOBAODANH].join(' ')).indexOf(q) >= 0;
            });
            $m.find('#lblPKV_SoCT').text(a.length + '/' + ds.length + ' đơn');
            $m.find('#tblPKV_CT tbody').html(a.length ? a.map(function (x, i) {
                var co = x.KETQUAPHUCKHAO !== null && x.KETQUAPHUCKHAO !== undefined && x.KETQUAPHUCKHAO !== '';
                return '<tr><td>' + (i + 1) + '</td><td>' + PKV.esc(x.QLSV_NGUOIHOC_MASO) + '</td><td>' + PKV.esc(x.QLSV_NGUOIHOC_HOTEN) + '</td>'
                    + '<td>' + PKV.esc(x.DAOTAO_HOCPHAN_TEN) + '<div class="pkv-phu">' + PKV.esc(x.DAOTAO_HOCPHAN_MA) + '</div></td><td>' + PKV.esc(x.BOMON_TEN) + '</td>'
                    + '<td>' + PKV.esc(x.SOBAODANH) + '</td><td>' + PKV.esc(x.SOPHACH) + '</td><td class="so">' + PKV.diem(x.DIEMBANDAU) + '</td>'
                    + '<td class="so">' + (co ? '<b>' + PKV.diem(x.KETQUAPHUCKHAO) + '</b>' : '<span class="pkv-nhan pkv-cam">Chưa có</span>') + '</td>'
                    + '<td>' + (x.GVCHAM ? PKV.esc(x.GVCHAM) : '<span class="pkv-phu">Chưa phân chấm</span>') + '</td><td>' + PKV.esc(x.LYDO) + '</td></tr>';
            }).join('') : '<tr><td colspan="11" class="pkv-trong">Không có đơn phù hợp</td></tr>');
        };
        $m.on('input change', '#txtPKV_LocCT, #dropPKV_LocCT', ve);
        PKV.goi('LayDSGiaoCT', { 'strGiao_Id': g.ID }, function (d) { ds = PKV.mang(d); ve(); },
            function (e) { $m.find('#tblPKV_CT tbody').html('<tr><td colspan="11" class="pkv-trong" style="color:#b91c1c">' + PKV.esc(e) + '</td></tr>'); });
        var xong = function (thongBao) {
            return function (dong) { dong(); $m.modal('hide'); PKV.bao(thongBao, 's'); PKV.chuongTai(); if (typeof fnDoi === 'function') fnDoi(); };
        };
        $m.on('click', '#btnPKV_Excel', function () {
            var $b = $m.find('#tblPKV_CT').clone();
            $b.find('tbody').html(ds.map(function (x, i) {
                return '<tr><td>' + (i + 1) + '</td><td>' + PKV.esc(x.QLSV_NGUOIHOC_MASO) + '</td><td>' + PKV.esc(x.QLSV_NGUOIHOC_HOTEN) + '</td><td>' + PKV.esc(x.DAOTAO_HOCPHAN_TEN + ' (' + (x.DAOTAO_HOCPHAN_MA || '') + ')') + '</td>'
                    + '<td>' + PKV.esc(x.BOMON_TEN) + '</td><td>' + PKV.esc(x.SOBAODANH) + '</td><td>' + PKV.esc(x.SOPHACH) + '</td><td>' + PKV.diem(x.DIEMBANDAU) + '</td><td>' + PKV.diem(x.KETQUAPHUCKHAO) + '</td><td>' + PKV.esc(x.GVCHAM) + '</td><td>' + PKV.esc(x.LYDO) + '</td></tr>';
            }).join(''));
            PKV.xuatExcel('PhucKhao_' + g.MAPHIEU, 'DANH SÁCH PHÚC KHẢO — PHIẾU ' + g.MAPHIEU,
                ['Khoa / bộ môn: ' + (g.DONVI_TEN || ''), 'Hạn chấm: ' + (g.HANCHAM || '') + '   Hạn nhập điểm: ' + (g.HANNHAPDIEM || '')], $b);
        });
        $m.on('click', '#btnPKV_Tra', function () {
            var chua = ds.filter(function (x) { return x.KETQUAPHUCKHAO === null || x.KETQUAPHUCKHAO === undefined || x.KETQUAPHUCKHAO === ''; }).length;
            PKV.hoiGhiChu('Trả kết quả phiếu ' + g.MAPHIEU,
                chua ? '<i class="fa fa-exclamation-triangle"></i> Còn <b>' + chua + '/' + ds.length + '</b> đơn chưa có điểm phúc khảo. Vẫn trả kết quả?' : 'Tất cả ' + ds.length + ' đơn đã có điểm phúc khảo.',
                false, 'Trả kết quả', function (ghiChu, dong, loi) {
                    PKV.goi('TraKetQua', { 'strGiao_Id': g.ID, 'strGhiChu': ghiChu }, function () { xong('Đã trả kết quả về Phòng KT&ĐBCLĐT.')(dong); }, function (e) { PKV.bao(e, 'w'); loi(); });
                });
        });
        $m.on('click', '#btnPKV_Nhan', function () {
            PKV.hoiGhiChu('Nhận kết quả phiếu ' + g.MAPHIEU, '', false, 'Nhận kết quả', function (ghiChu, dong, loi) {
                PKV.goi('XuLyKetQua', { 'strGiao_Id': g.ID, 'strHanhDong': 'NHAN', 'strGhiChu': ghiChu }, function () { xong('Đã nhận kết quả.')(dong); }, function (e) { PKV.bao(e, 'w'); loi(); });
            });
        });
        $m.on('click', '#btnPKV_TraLai', function () {
            PKV.hoiGhiChu('Trả lại phiếu ' + g.MAPHIEU + ' cho VPK', 'VPK sẽ nhận thông báo kèm lý do và cần trả kết quả lại.', true, 'Trả lại VPK', function (ghiChu, dong, loi) {
                PKV.goi('XuLyKetQua', { 'strGiao_Id': g.ID, 'strHanhDong': 'TRALAI', 'strGhiChu': ghiChu }, function () { xong('Đã trả lại phiếu cho VPK.')(dong); }, function (e) { PKV.bao(e, 'w'); loi(); });
            });
        });
        $m.on('click', '#btnPKV_Huy', function () {
            PKV.hoiGhiChu('Hủy phiếu giao ' + g.MAPHIEU, 'Các đơn trong phiếu sẽ trở về trạng thái chưa giao; thông báo đã gửi VPK bị xóa.', false, 'Hủy phiếu', function (ghiChu, dong, loi) {
                PKV.goi('HuyGiao', { 'strGiao_Id': g.ID }, function () { xong('Đã hủy phiếu giao.')(dong); }, function (e) { PKV.bao(e, 'w'); loi(); });
            });
        });
    };
    PKV.moPhieu = function (giaoId, cheDo) {
        PKV.goi('LayDSGiao', { 'strCheDo': cheDo, 'strTrangThai': '', 'strTuKhoa': '' }, function (d) {
            var g = PKV.mang(d).filter(function (x) { return x.ID === giaoId; })[0];
            if (!g && cheDo === 'VPK') { PKV.moPhieu(giaoId, 'KT'); return; }
            if (g) PKV.chiTiet(g, cheDo); else PKV.bao('Phiếu không còn tồn tại (có thể đã bị hủy).', 'w');
        });
    };

    /*------------------------------------------
    --Discription: man Khao thi duyet phuc khao — them nut Giao VPK + cot trang thai giao
    --  goi tu ApisThiPhach/modules/kehoach/html/phuckhao.html: PKV.ganManDuyet(main_doc.PhucKhao)
    -------------------------------------------*/
    PKV.ganManDuyet = function (pk) {
        if (!pk || pk.__pkv) return;
        pk.__pkv = true; PKV.css();
        var $nut = $('#btnXacNhan');
        $nut.after(' <a class="btn" id="btnPKV_DSGiao" href="#" style="margin-left:6px;background:#fff;border:1px solid #94a3b8;color:#1e3a8a"><i class="fa fa-list-alt"></i> Theo dõi giao VPK</a>'
            + ' <a class="btn btn-success" id="btnPKV_Giao" href="#" style="margin-left:6px"><i class="fa fa-paper-plane"></i> Giao VPK</a>');
        PKV.ttDon = {};
        var taiTT = function (fn) {
            PKV.goi('LayDSTrangThaiDon', {}, function (d) {
                PKV.ttDon = {};
                PKV.mang(d).forEach(function (x) { PKV.ttDon[x.DON_ID] = x; });
                if (fn) fn();
            }, function () { });
        };
        var veCot = function () {
            (pk.dtPhucKhao_Full || []).forEach(function (r) {
                var t = PKV.ttDon[r.ID], $cb = $('#checkX' + r.ID);
                if (!$cb.length) return;
                var $td = $cb.closest('tr').children('td').last();
                $td.find('.pkv-o-giao').remove();
                if (t) $td.append('<div class="pkv-o-giao" style="margin-top:4px"><a href="#" data-pkvgiao="' + PKV.esc(t.GIAO_ID) + '" title="Phiếu ' + PKV.esc(t.MAPHIEU) + '">' + PKV.nhanTT(t.TRANGTHAI, t.TRANGTHAI_TEN + ' · ' + t.MAPHIEU) + '</a></div>');
            });
        };
        var goc = pk.genTable_PhucKhao;
        pk.genTable_PhucKhao = function () {
            var r = goc.apply(this, arguments);
            setTimeout(veCot, 0);
            return r;
        };
        // DataTable phan trang -> ve lai khi doi trang
        $(document).off('draw.dt.pkv').on('draw.dt.pkv', '#tblDSThi', function () { setTimeout(veCot, 0); });
        $('#tblDSThi').on('click', 'a[data-pkvgiao]', function (e) { e.preventDefault(); PKV.moPhieu(this.getAttribute('data-pkvgiao'), 'KT'); });
        taiTT(veCot);

        $('#btnPKV_DSGiao').on('click', function (e) {
            e.preventDefault();
            var $m = PKV.modal('pkvModal', '<i class="fa fa-list-alt" style="color:#2563eb"></i> Theo dõi phiếu giao phúc khảo cho VPK', '<div id="zonePKV_DSKT"></div>',
                '<button type="button" class="pkv-nut" data-dismiss="modal" data-bs-dismiss="modal">Đóng</button>');
            new PKV.DanhSach($m.find('#zonePKV_DSKT'), 'KT').init();
            $m.on('hidden.bs.modal', function () { taiTT(veCot); });
        });

        $('#btnPKV_Giao').on('click', function (e) {
            e.preventDefault();
            var ids = edu.util.getArrCheckedIds('tblDSThi', 'checkX') || [];
            if (!ids.length) { PKV.bao('Tích chọn các đơn phúc khảo (đã duyệt, đã nộp phí) cần giao cho VPK.', 'w'); return; }
            var rows = (pk.dtPhucKhao_Full || []).filter(function (r) { return ids.indexOf(r.ID) >= 0; });
            var daGiao = ids.filter(function (id) { return PKV.ttDon[id]; }).length;
            var theoKhoa = {};
            rows.forEach(function (r) { var k = r.DAOTAO_KHOAQUANLYHP_TEN || '(Chưa rõ)'; theoKhoa[k] = (theoKhoa[k] || 0) + 1; });
            var dsKhoa = Object.keys(theoKhoa).sort(function (a, b) { return a.localeCompare(b, 'vi'); });
            var $m = PKV.modal('pkvModal2', '<i class="fa fa-paper-plane" style="color:#16a34a"></i> Giao phúc khảo cho Văn phòng khoa',
                '<div class="pkv-tt" style="display:block">Đã chọn <b>' + ids.length + '</b> đơn thuộc <b>' + dsKhoa.length + '</b> khoa / bộ môn quản lý học phần.'
                + '<div class="pkv-phu" style="margin-top:6px">' + dsKhoa.map(function (k) { return PKV.esc(k) + ': ' + theoKhoa[k]; }).join(' · ') + '</div></div>'
                + (daGiao ? '<div class="pkv-canh">' + daGiao + ' đơn đã nằm trong phiếu giao trước — sẽ được bỏ qua.</div>' : '')
                + '<div class="pkv-canh" style="background:#f0f9ff;border-color:#bae6fd;color:#075985">Hệ thống chỉ giao đơn <b>đã duyệt</b> và <b>đã nộp phí</b>; mỗi khoa / bộ môn một phiếu, tài khoản VPK phụ trách nhận thông báo.</div>'
                + '<div class="pkv-luoi"><div class="pkv-o"><label for="txtPKV_HanCham">Hạn chấm</label><input type="date" id="txtPKV_HanCham" value="' + PKV.ngayISO(3) + '" /></div>'
                + '<div class="pkv-o"><label for="txtPKV_HanNhap">Hạn nhập điểm lên hệ thống <span style="color:#dc2626">*</span></label><input type="date" id="txtPKV_HanNhap" value="' + PKV.ngayISO(5) + '" /></div></div>'
                + '<div class="pkv-o"><label for="txtPKV_GhiChuGiao">Ghi chú gửi VPK</label><textarea id="txtPKV_GhiChuGiao" rows="3" placeholder="Ví dụ: chấm phúc khảo đợt thi HK1, nộp bản chấm về phòng KT&ĐBCLĐT…"></textarea></div>'
                + '<div id="zonePKV_KQGiao"></div>',
                '<button type="button" class="pkv-nut" data-dismiss="modal" data-bs-dismiss="modal">Đóng</button>'
                + '<button type="button" class="pkv-nut pkv-nut-luc" id="btnPKV_GiaoOK"><i class="fa fa-paper-plane"></i> Giao ' + ids.length + ' đơn</button>');
            $m.find('#btnPKV_GiaoOK').on('click', function () {
                var hc = PKV.ngayVN($m.find('#txtPKV_HanCham').val()), hn = PKV.ngayVN($m.find('#txtPKV_HanNhap').val());
                if (!hn) { PKV.bao('Nhập hạn nhập điểm.', 'w'); return; }
                var $b = $(this).prop('disabled', true).html('<i class="fa fa-spinner fa-spin"></i> Đang giao…');
                var lo = PKV.guid(), manh = PKV.chiaManh(ids), tong = { giao: 0, bo: 0, lyDo: [], chuaVPK: [] }, i = 0;
                var buoc = function () {
                    if (i >= manh.length) {
                        var kq = '<div class="pkv-tt" style="display:block;background:#f0fdf4">Đã giao <b>' + tong.giao + '</b> đơn.' + (tong.bo ? ' Bỏ qua <b>' + tong.bo + '</b> đơn.' : '') + '</div>'
                            + (tong.chuaVPK.length ? '<div class="pkv-canh"><b>Chưa khai VPK</b> (phiếu vẫn tạo, chưa ai nhận thông báo): ' + PKV.esc(tong.chuaVPK.join(' ')) + ' — khai ở Một cửa → Phân quyền khảo thí → Văn phòng khoa nhận phúc khảo.</div>' : '')
                            + (tong.lyDo.length ? '<div class="pkv-canh" style="max-height:160px;overflow:auto"><b>Đơn bỏ qua:</b> ' + PKV.esc(tong.lyDo.join(' ')) + '</div>' : '');
                        $m.find('#zonePKV_KQGiao').html(kq);
                        $b.remove();
                        taiTT(veCot); PKV.chuongTai();
                        return;
                    }
                    PKV.goi('GiaoVPK', { 'strLoGiao': lo, 'strDSDon_Id': manh[i], 'strHanCham': hc, 'strHanNhapDiem': hn, 'strGhiChu': $.trim($m.find('#txtPKV_GhiChuGiao').val()) }, function (d) {
                        var r = PKV.mang(d)[0] || {};
                        tong.giao += +r.SODAGIAO || 0; tong.bo += +r.SOBOQUA || 0;
                        if (r.LYDO) tong.lyDo.push(r.LYDO);
                        if (r.CHUACOVPK) tong.chuaVPK.push(r.CHUACOVPK);
                        i++; $b.html('<i class="fa fa-spinner fa-spin"></i> Đang giao… ' + i + '/' + manh.length); buoc();
                    }, function (e) { PKV.bao(e, 'w'); $b.prop('disabled', false).html('<i class="fa fa-paper-plane"></i> Giao lại'); });
                };
                buoc();
            });
        });
    };

    /*------------------------------------------
    --Discription: chuong thong bao (thanh tren /qtdh, khong co thi nut noi goc phai)
    -------------------------------------------*/
    PKV.dsTB = [];
    PKV.chuongTai = function () {
        if (!PKV.$chuong) return;
        PKV.goi('LayDSThongBao', {}, function (d) {
            PKV.dsTB = PKV.mang(d);
            PKV.veChuong();
        }, function () { });
    };
    PKV.veChuong = function () {
        var a = PKV.dsTB, chua = a.filter(function (x) { return +x.DADOC === 0; }).length;
        var $so = PKV.$so;
        if ($so) { $so.text(chua || ''); $so.toggle(chua > 0); }
        if (PKV.$noi) PKV.$noi.toggle(a.length > 0);
        var html = a.length ? a.map(function (x) {
            return '<a class="pkv-tb' + (+x.DADOC === 0 ? ' moi' : '') + '" data-tb="' + PKV.esc(x.ID) + '" data-giao="' + PKV.esc(x.GIAO_ID) + '" data-loai="' + PKV.esc(x.LOAI) + '">'
                + '<b>' + PKV.esc(x.TIEUDE) + '</b><span>' + PKV.esc(x.NOIDUNG) + '</span><small>' + PKV.esc(x.NGAYTAO) + '</small></a>';
        }).join('') : '<div class="pkv-trong">Không có thông báo phúc khảo</div>';
        PKV.$ds && PKV.$ds.html(html);
    };
    PKV.bamTB = function (el) {
        var id = el.getAttribute('data-tb'), giao = el.getAttribute('data-giao'), loai = el.getAttribute('data-loai');
        if (id && id.indexOf('HAN') !== 0) PKV.goi('DanhDauDaDoc', { 'strId': id }, function () { PKV.chuongTai(); }, function () { });
        if (giao) PKV.moPhieu(giao, loai === 'TRA' ? 'KT' : 'VPK');
    };
    PKV.chuong = function () {
        if (PKV.$chuong || !window.edu || !edu.system || !edu.system.userId) return;
        PKV.css();
        var $li = $('li.notifications-menu').first();
        if ($li.length && $li.is(':visible')) {
            PKV.$chuong = $li;
            PKV.$so = $li.find('#zone_number_notify');
            var $menu = $li.children('.dropdown-menu');
            $menu.find('.header').html('<div class="pkv-tb-dau" style="padding:0;border:0"><span>Thông báo phúc khảo</span><a id="lnkPKV_DocHet">Đánh dấu đã đọc</a></div>');
            PKV.$ds = $menu.find('ul.menu').addClass('pkv-tb-ds').css('max-height', '360px');
            $menu.find('.footer').hide();
            $menu.on('click', '#lnkPKV_DocHet', function (e) { e.preventDefault(); e.stopPropagation(); PKV.goi('DanhDauDaDoc', { 'strId': 'ALL' }, function () { PKV.chuongTai(); }, function () { }); });
            $menu.on('click', 'a[data-tb]', function (e) { e.preventDefault(); PKV.bamTB(this); });
        } else {
            PKV.$noi = $('<button type="button" id="pkvChuongNoi" title="Thông báo phúc khảo" aria-label="Thông báo phúc khảo" style="display:none"><i class="fa fa-bell"></i><span class="pkv-so"></span></button>').appendTo('body');
            var $hop = $('<div id="pkvChuongHop" class="pkv-trang" role="dialog" aria-label="Thông báo phúc khảo"><div class="pkv-tb-dau"><span>Thông báo phúc khảo</span><a id="lnkPKV_DocHet">Đánh dấu đã đọc</a></div><div class="pkv-tb-ds"></div></div>').appendTo('body');
            PKV.$chuong = PKV.$noi; PKV.$so = PKV.$noi.find('.pkv-so'); PKV.$ds = $hop.find('.pkv-tb-ds');
            PKV.$noi.on('click', function () { $hop.toggle(); });
            $(document).on('click', function (e) { if (!$(e.target).closest('#pkvChuongHop,#pkvChuongNoi').length) $hop.hide(); });
            $hop.on('click', '#lnkPKV_DocHet', function () { PKV.goi('DanhDauDaDoc', { 'strId': 'ALL' }, function () { PKV.chuongTai(); }, function () { }); });
            $hop.on('click', 'a[data-tb]', function () { $hop.hide(); PKV.bamTB(this); });
        }
        PKV.chuongTai();
        setInterval(function () { if (!document.hidden) PKV.chuongTai(); }, 5 * 60 * 1000);
    };
})();
