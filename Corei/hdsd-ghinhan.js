/*
 * hdsd-ghinhan.js — Tự động ghi nhận thao tác + chụp ảnh giao diện /qtdh phục vụ tài liệu hướng dẫn sử dụng (HDSD).
 * Đề xuất: D:\Cloud\Dropbox\TaiLieuHDSD\DE-XUAT-GHI-NHAN-THAO-TAC.md  ·  API: cmsapi AICreateHDSD (Apis.AICreate.HDSD.dll: CauHinh / NhanAnh)
 *
 * - Nạp bởi đoạn cuối Corei/systemextend.js (theo tên miền). Máy chủ quyết định có bật cho tài khoản đang đăng nhập
 *   (danh sách nằm trong cauhinh.json trên máy chủ, không nằm ở đây). Không bật → dừng, không gắn sự kiện, không nạp html2canvas.
 * - CHỈ QUAN SÁT: không sửa systemroot.js, không gọi API nghiệp vụ, không phát lại thao tác, không chặn sự kiện.
 * - Chỉ chụp khi "yên": hết ajax (jQuery + edu.system.iSoLuong/arrtask), #overlay "Đang tải dữ liệu..." ẩn, DOM đứng yên.
 * - Mỗi (chức năng, thao tác, giao diện) chụp 1 lần — dấu giao diện băm từ CẤU TRÚC (nhãn, nút, cột), không băm dữ liệu.
 * - Che dữ liệu cá nhân + thay tên NSD = "APIS" trên BẢN NHÂN BẢN (onclone) trước khi gửi; trang thật không đổi.
 * - Tắt trên 1 máy: localStorage.hdsd_off = '1' hoặc thêm ?hdsd=0. Tắt toàn bộ: cauhinh.json "bat": false trên máy chủ.
 * - Gỡ lỗi: localStorage.hdsd_debug = '1' (in log ra console), edu.hdsd.trangThai().
 */
(function (global) {
    'use strict';
    if (global.__hdsdGhiNhan) return;
    global.__hdsdGhiNhan = true;

    var CFG = {
        yenMs: 800,            // DOM phải đứng yên bao lâu mới coi là tải xong
        choSauToiDa: 20000,    // quá thời gian này sau thao tác mà chưa yên → bỏ ảnh "sau"
        nghiNhapMs: 1500,      // chỉ vẽ ảnh trạng thái khi NSD không gõ/cuộn/bấm trong khoảng này
        rongToiDa: 1600,
        chatLuong: 0.8,
        dongToiDa: 10,         // số dòng tối đa giữ lại mỗi bảng trong ảnh
        cheDiemTien: true,     // thay số ở cột điểm / tiền
        h2c: 'assets/plugin/btn-yeucau-hotro/html2canvas.min.js'
    };
    var QUAN_TRONG = { LUU: 1, XOA: 1, XAC_NHAN: 1, PHE_DUYET: 1, CHOT: 1, HUY_XAC_NHAN: 1, NHAP_EXCEL: 1, CHUYEN: 1 };

    var S = {
        bat: false, dang: 'khoidong', tk: '', phien: Math.random().toString(36).slice(2, 8),
        khoa: {},                 // khóa ảnh đã có (server + phiên)
        khoaSanSang: {},          // cn.id → đã tải danh sách khóa từ server
        thaoTacDaGui: {},         // khóa thao tác (cn|loai|nut) đã gửi trong phiên
        ajax: 0, lanMut: Date.now(), lanNhap: 0, lanHash: -1, hashCu: '',
        cn: null, cnId: null, choSau: null, dangVe: false, hangDoi: [], dangGui: false,
        anhTrongPhut: [], anhMoiPhut: 6, boLoc: [], phanHoi: '', tenNSD: '', soAnh: 0, soLoi: 0
    };

    function log() { try { if (localStorage.getItem('hdsd_debug') === '1') console.log.apply(console, ['[HDSD]'].concat([].slice.call(arguments))); } catch (e) { } }
    function sys() { return global.edu && global.edu.system; }
    function bo(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim(); }
    function gon(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > (n || 80) ? s.slice(0, n || 80) : s; }
    function boSo(s) { return String(s || '').replace(/\d+/g, '#'); }
    function hienThi(el) {
        if (!el || !el.getClientRects || !el.getClientRects().length) return false;
        var cs = global.getComputedStyle(el);
        return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
    }
    // cyrb53 — băm nhanh, không cần crypto.subtle (trang http)
    function bam(str) {
        var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
    }
    function laCuaMinh(el) {
        for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
            var c = e.className && typeof e.className === 'string' ? e.className : '';
            if (/(^|\s)(hdsd-|yh-)/.test(c) || e.tagName === 'IFRAME' && /html2canvas/.test(c)) return true;
        }
        return false;
    }

    /* ---------------- API ---------------- */
    function urlApi(action) {
        var s = sys(), base = (s.objApi && s.objApi.CMS) || '/cmsapi/api';
        return (base.indexOf('http') === 0 ? base : (s.apiUrlTemp || '') + base) + '/' + action;
    }
    function goiJson(action, data) {
        return fetch(urlApi(action), {
            method: 'POST', headers: { 'Authorization': 'Bearer ' + sys().tokenJWT, 'Content-Type': 'application/json' },
            body: JSON.stringify(data || {}), cache: 'no-store'
        }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    }

    /* ---------------- Chức năng & ngữ cảnh ---------------- */
    function layCn() {
        var s = sys(), id = s.strChucNang_Id || '', ds = s.dtChucNang || [], o = null;
        for (var i = 0; i < ds.length; i++) if (ds[i].ID === id) { o = ds[i]; break; }
        var menu = [], cur = o, vong = 0;
        while (cur && vong++ < 8) {
            menu.unshift(gon(cur.TENCHUCNANG, 80));
            var cha = cur.CHUCNANGCHA_ID, t = null;
            if (cha) for (var j = 0; j < ds.length; j++) if (ds[j].ID === cha) { t = ds[j]; break; }
            cur = t;
        }
        var hash = (location.hash || '').split('?')[0];
        var maId = id || ('H' + bam(hash || 'trangchu').slice(0, 12));
        return {
            id: maId, ten: o ? gon(o.TENCHUCNANG, 120) : (hash || 'Trang chủ'), menu: menu.join(' > '),
            phanHe: (o && o.MAUNGDUNG) || s.appCode || 'KHAC', file: s.urlPage || (o && o.DUONGDANFILE) || '', hash: hash
        };
    }
    function modalTren() {
        var ds = document.querySelectorAll('.modal'), top = null, z = -1;
        for (var i = 0; i < ds.length; i++) {
            var m = ds[i];
            if (!hienThi(m) || laCuaMinh(m)) continue;
            var zi = parseInt(global.getComputedStyle(m).zIndex, 10) || 0;
            if (zi >= z) { z = zi; top = m; }
        }
        return top;
    }
    function phamVi() { return modalTren() || document.querySelector('#main-content-wrapper') || document.body; }
    function ngucanh() {
        var m = modalTren(), pv = m || document.querySelector('#main-content-wrapper') || document.body;
        var t = m && m.querySelector('.modal-title, .modal-header h4, .modal-header h5, .modal-header h3');
        var tab = pv.querySelector('.nav-tabs .active > a, .nav-tabs .nav-link.active, .nav-tabs li.active');
        return { modal: m ? cheChu(gon(t ? t.textContent : (m.id || 'modal'), 120)) : '', tab: tab ? cheChu(gon(tab.textContent, 80)) : '', modalId: m ? (m.id || '') : '' };
    }
    function nhanCua(el) {
        if (el.id) { var l = document.querySelector('label[for="' + el.id.replace(/"/g, '') + '"]'); if (l) return gon(l.textContent, 80); }
        var g = el.closest('.form-group, .mb-3, .row > [class*="col"], td');
        if (g) { var l2 = g.querySelector('label, .control-label, .form-label'); if (l2 && l2 !== el) return gon(l2.textContent, 80); }
        var p = el.previousElementSibling;
        if (p && /LABEL|SPAN|B|STRONG/.test(p.tagName)) return gon(p.textContent, 80);
        return gon(el.getAttribute('placeholder') || el.getAttribute('title') || '', 80);
    }
    // Danh sách nhãn trường + nút trên vùng đang thao tác (không lấy giá trị)
    function moTaMan(pv) {
        var truong = [], nut = [], daCo = {};
        var ds = pv.querySelectorAll('label, .control-label, .form-label, button, a.btn, input[type=button], input[type=submit]');
        for (var i = 0; i < ds.length && i < 800; i++) {
            var e = ds[i];
            if (!hienThi(e) || laCuaMinh(e)) continue;
            var tx = gon(e.tagName === 'INPUT' ? e.value : (e.textContent || e.getAttribute('title') || ''), 60);
            if (!tx || daCo[tx]) continue;
            daCo[tx] = 1;
            if (/BUTTON|A|INPUT/.test(e.tagName)) { if (nut.length < 40) nut.push(boSo(cheChu(tx))); }
            else if (truong.length < 40) truong.push(boSo(cheChu(tx)));
        }
        return { truongForm: truong, nutTrenMan: nut };
    }

    /* ---------------- Dấu giao diện (cấu trúc, không dữ liệu) ---------------- */
    function dauGiaoDien() {
        var pv = phamVi(), nc = ngucanh(), parts = [S.cnId || '', nc.modalId, nc.tab];
        var ds = pv.querySelectorAll('input, select, textarea, button, a.btn, label, th, h1, h2, h3, h4, h5, legend, .box-title, .nav-tabs li, .card-title');
        for (var i = 0; i < ds.length && i < 1500; i++) {
            var e = ds[i];
            if (laCuaMinh(e) || !e.getClientRects().length) continue;
            var tag = e.tagName, id = (e.id || '').replace(/[_-]?[0-9a-f]{8,}|\d+/gi, '');
            var tx = '';
            if (/LABEL|TH|H\d|LEGEND|BUTTON|A|LI/.test(tag) || /box-title|card-title/.test(e.className)) tx = boSo(gon(e.textContent, 40));
            else if (tag === 'INPUT') tx = (e.type || '') + (/button|submit/.test(e.type) ? ':' + boSo(e.value) : '');
            if (tag === 'TH' && e.closest('tbody')) continue;
            parts.push(tag + '#' + id + ':' + tx);
        }
        return bam(parts.join('|'));
    }

    /* ---------------- Điều kiện "yên" ---------------- */
    function dangTaiHienThi() {
        var ov = document.getElementById('overlay');
        if (ov && hienThi(ov)) return true;
        try {
            var r = document.evaluate("//*[contains(text(),'Đang tải dữ liệu') or contains(text(),'Đang xử lý') or contains(text(),'Loading')]", document.body, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
            for (var i = 0; i < r.snapshotLength; i++) { var n = r.snapshotItem(i); if (!laCuaMinh(n) && hienThi(n)) return true; }
        } catch (e) { }
        var pv = phamVi(), sp = pv.querySelectorAll('.fa-spin, .spinner-border');
        for (var j = 0; j < sp.length; j++) if (hienThi(sp[j]) && !laCuaMinh(sp[j])) return true;
        return false;
    }
    function yen(msYen) {
        var s = sys();
        if (document.visibilityState !== 'visible') return false;
        if (S.ajax > 0 || (s.iSoLuong || 0) > 0 || (s.arrtask && s.arrtask.length) || s.flag_luong) return false;
        if (Date.now() - S.lanMut < (msYen || CFG.yenMs)) return false;
        if (document.querySelector('.modal.fade:not(.in):not(.show)[style*="display: block"]')) return false; // modal đang mở dở
        if (document.body.classList.contains('modal-open') && !modalTren()) return false;
        return !dangTaiHienThi();
    }

    /* ---------------- Phân loại thao tác ---------------- */
    var LOAI = [
        ['HUY_XAC_NHAN', /huy (xac nhan|chot|duyet|phe duyet|khoa)|bo (xac nhan|chot|duyet)|mo khoa|unlock/],
        ['XOA', /\bxoa\b|delete|remove|trash/],
        ['XAC_NHAN', /xac nhan|confirm/],
        ['PHE_DUYET', /phe duyet|\bduyet\b|approve/],
        ['CHOT', /\bchot\b|khoa du lieu|\block\b/],
        ['NHAP_EXCEL', /import|nhap (tu )?(excel|file)|tai len|upload/],
        ['XUAT', /xuat|export|excel|\bin\b|print|tai ve|download|bao cao/],
        ['LUU', /\bluu\b|save|cap nhat|update|ghi nhan/],
        ['TIM_KIEM', /\btim\b|search|tra cuu|\bloc\b|filter|hien thi/],
        ['THEM', /\bthem\b|tao moi|\badd\b|plus|create/],
        ['SUA', /\bsua\b|chinh sua|edit|pencil/],
        ['CHUYEN', /chuyen|dong bo|\bsync\b|day sang/],
        ['DONG', /\bdong\b|close|thoat|quay lai|\bback\b|\bhuy\b|cancel/]
    ];
    function phanLoai(el) {
        var tx = bo(el.tagName === 'INPUT' ? el.value : el.textContent), tt = bo(el.getAttribute('title') || el.getAttribute('data-original-title') || '');
        var id = bo((el.id || '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' '));
        var ic = el.querySelector('i, span[class*="fa-"]'), icc = bo(ic ? ic.className.replace(/fa-?/g, ' ') : '');
        var nguon = [tx, tt, id, icc];
        if (el.closest('#sidebar-menu, .sidebar-menu, .main-sidebar')) return 'MO_CHUC_NANG';
        if (el.matches('[data-toggle=tab], [data-bs-toggle=tab], .nav-tabs a, .nav-tabs .nav-link')) return 'CHON_TAB';
        for (var k = 0; k < nguon.length; k++) {
            if (!nguon[k]) continue;
            for (var i = 0; i < LOAI.length; i++) if (LOAI[i][1].test(nguon[k])) return LOAI[i][0];
        }
        if (el.matches('[data-toggle=modal], [data-bs-toggle=modal]')) return 'MO_MODAL';
        return 'KHAC';
    }
    function maNut(el) {
        var id = (el.id || '').replace(/[_-]?[0-9a-f]{8,}|\d+/gi, '');
        if (!id && el.closest('tbody') && !el.matches('button, .btn, input')) id = 't_lienket';
        if (!id) id = 't_' + bo(cheChu(el.tagName === 'INPUT' ? el.value : el.textContent)).replace(/[^a-z0-9]+/g, '_').slice(0, 30);
        if (el.closest('tbody')) id = 'dong:' + id;   // nút trên từng dòng bảng
        return id.replace(/[|]/g, '');
    }

    /* ---------------- Che dữ liệu cá nhân (trên bản nhân bản) ---------------- */
    var COT_NHAY_CAM = [
        ['hoten', /ho (va )?ten|ho dem va ten|ten (sinh vien|can bo|giang vien|nguoi|hoc vien|nhan vien)|^ten$|fullname|nguoi (nop|nhan|tao|cap nhat|thuc hien|ky|duyet)/, 'Nguyễn Văn A'],
        ['hodem', /^ho dem$|^ho$/, 'Nguyễn Văn'],
        ['ma', /ma (sinh vien|sv|can bo|cb|giang vien|gv|nguoi hoc|hoc vien|nhan su|ns)|^msv$|^mssv$|^ma so$|tai khoan|ten dang nhap|username/, 'SV000001'],
        ['ngaysinh', /ngay sinh|nam sinh|dob/, '01/01/2000'],
        ['sdt', /dien thoai|\bsdt\b|so dt|di dong|mobile|phone/, '0900000000'],
        ['email', /email|thu dien tu/, 'email@vidu.vn'],
        ['cccd', /cccd|cmnd|can cuoc|chung minh|ho chieu|dinh danh/, '001000000000'],
        ['diachi', /dia chi|que quan|noi sinh|ho khau|thuong tru|tam tru|noi o|cho o/, 'Số 1, Phường A, Hà Nội'],
        ['stk', /so tai khoan|tai khoan ngan hang|ngan hang|\bstk\b/, '0000000000'],
        ['khac', /dan toc|ton giao|quoc tich|doi tuong uu tien|chinh sach|gioi tinh|suc khoe|bhyt|bao hiem/, '—'],
        ['tudo', /ly do|ghi chu|noi dung|phan hoi|y kien|mo ta/, 'Nội dung mẫu']
    ];
    var COT_SO = /diem|so tien|thanh tien|phai nop|da nop|con no|con thieu|hoc phi|muc phi|luong|tien|gpa|tbc|tich luy/;
    function loaiNhayCam(nhan) {
        var n = bo(nhan);
        if (!n) return null;
        for (var i = 0; i < COT_NHAY_CAM.length; i++) if (COT_NHAY_CAM[i][1].test(n)) return COT_NHAY_CAM[i];
        return null;
    }
    function thaySo(s) { var k = 0; return String(s).replace(/\d/g, function () { k++; return k === 1 ? '7' : (k === 2 ? '5' : '0'); }); }
    function thayChuTrong(el, mau) {
        var w = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, dau = true;
        while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; n.nodeValue = dau ? mau : ''; dau = false; }
        var ips = el.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea');
        for (var i = 0; i < ips.length; i++) if (ips[i].value) ips[i].value = mau;
    }
    var RX = [
        [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, 'email@vidu.vn'],
        [/(^|[^\d])(0\d{9,10})(?!\d)/g, '$10900000000'],
        [/(^|[^\d])(\d{12}|\d{9})(?!\d)/g, '$1000000000']
    ];
    function cheRegex(s) { for (var i = 0; i < RX.length; i++) s = s.replace(RX[i][0], RX[i][1]); return s; }
    // Tên người: 2–6 từ, từ nào cũng viết hoa chữ đầu (Trần Duy Khánh); mã: 1 từ có >= 4 chữ số (241303916, 72DCDD22)
    var RX_HOA = (function () { try { return new RegExp('^\\p{Lu}\\p{Ll}*$', 'u'); } catch (e) { return /^[A-ZĐÀ-Ỹ][a-zđà-ỹ]*$/; } })();
    function laTen(s) {
        var w = String(s || '').trim().split(/\s+/);
        if (w.length < 2 || w.length > 6) return false;
        for (var i = 0; i < w.length; i++) if (!RX_HOA.test(w[i])) return false;
        return true;
    }
    function laMa(s) {   // mã SV (>= 5 chữ số) hoặc mã lớp chữ + số (72DCDD22); không coi năm (2027) là mã
        s = String(s || '').trim();
        if (!/^\S+$/.test(s) || s.length > 20) return false;
        var so = s.replace(/\D/g, '').length;
        return /^\d+$/.test(s) ? so >= 5 : (so >= 2 && /[A-Za-z]/.test(s) && /^[A-Za-z0-9._]+$/.test(s));
    }
    // "Quá trình quyết định - Trần Duy Khánh - 241303916" → "Quá trình quyết định - Nguyễn Văn A - 000000000"
    function cheDoan(s) {
        var p = String(s || '').split(/(\s+[-–]\s+)/);
        if (p.length < 3) return s;
        for (var i = 0; i < p.length; i += 2) {
            if (laTen(p[i])) p[i] = p[i].replace(/\S.*\S|\S/, 'Nguyễn Văn A');
            else if (laMa(p[i])) p[i] = p[i].replace(/\S+/, /^\s*\d+\s*$/.test(p[i]) ? '000000000' : 'Lớp mẫu');
        }
        return p.join('');
    }
    function cheChu(s) { s = cheDoan(cheRegex(String(s || ''))); return laTen(s) ? 'Nguyễn Văn A' : s; }
    var ANH_XAM = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#d9dde3"/><text x="40" y="45" font-size="12" text-anchor="middle" fill="#6b7280" font-family="Arial">Ảnh</text></svg>');

    function che(doc) {
        var body = doc.body;
        // 1) Tên NSD → APIS; ảnh đại diện → ảnh xám
        var dsTen = doc.querySelectorAll('.user-menu .hidden-xs, #lblHoTenNguoiDung, .user-header p, .user-panel .info p, .user-menu .user-name, [data-hdsd-ten]');
        for (var i = 0; i < dsTen.length; i++) dsTen[i].textContent = 'APIS';
        var dsAv = doc.querySelectorAll('.user-image, .user-header img, .user-panel img, .main-header img.img-circle');
        for (var j = 0; j < dsAv.length; j++) dsAv[j].src = ANH_XAM;
        // 2) Bảng: cột nhạy cảm theo tiêu đề, cắt bớt dòng
        var bang = body.querySelectorAll('table');
        for (var b = 0; b < bang.length; b++) {
            var tb = bang[b], hang = tb.tHead ? tb.tHead.rows : null;
            var hd = hang && hang.length ? hang[hang.length - 1].cells : (tb.rows[0] ? tb.rows[0].querySelectorAll('th') : []);
            var kieu = [], coKieu = false, col = 0;
            for (var c = 0; c < hd.length; c++) {
                var span = hd[c].colSpan || 1, nh = loaiNhayCam(hd[c].textContent), so = CFG.cheDiemTien && COT_SO.test(bo(hd[c].textContent));
                for (var s = 0; s < span; s++) { kieu[col++] = nh ? nh[2] : (so ? '#SO' : null); if (nh || so) coKieu = true; }
            }
            var bd = tb.tBodies;
            for (var t = 0; t < bd.length; t++) {
                var rows = [].slice.call(bd[t].rows);
                for (var r = 0; r < rows.length; r++) {
                    if (r >= CFG.dongToiDa) { rows[r].parentNode.removeChild(rows[r]); continue; }
                    if (!coKieu) continue;
                    var cells = rows[r].cells, ci = 0;
                    for (var x = 0; x < cells.length; x++) {
                        var k = kieu[ci];
                        if (k === '#SO') { var w = doc.createTreeWalker(cells[x], NodeFilter.SHOW_TEXT, null), nd; while ((nd = w.nextNode())) nd.nodeValue = thaySo(nd.nodeValue); var ii = cells[x].querySelectorAll('input'); for (var q = 0; q < ii.length; q++) if (ii[q].value) ii[q].value = thaySo(ii[q].value); }
                        else if (k && cells[x].textContent.trim() || k && cells[x].querySelector('input,textarea')) thayChuTrong(cells[x], k);
                        ci += cells[x].colSpan || 1;
                    }
                }
            }
        }
        // 3) Ô nhập / chọn có nhãn nhạy cảm
        var ips = body.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=hidden]), textarea, select');
        for (var p = 0; p < ips.length; p++) {
            var el = ips[p], loai = loaiNhayCam(nhanCuaClone(doc, el));
            if (el.tagName === 'SELECT') {
                var op = el.options[el.selectedIndex];
                if (loai && op) op.text = loai[2];
                var s2 = el.parentNode && el.parentNode.querySelector('.select2-selection__rendered');
                if (loai && s2) s2.textContent = loai[2];
                else if (s2) s2.textContent = cheChu(s2.textContent);
                continue;
            }
            if (!el.value) continue;
            if (loai) el.value = loai[2];
            else if (el.tagName === 'TEXTAREA' || el.value.length > 60) el.value = 'Nội dung mẫu';   // nội dung tự do (lý do, nội dung QĐ...)
            else el.value = cheChu(el.value);
        }
        // 3b) Tiêu đề cửa sổ / thẻ: thường ghép "Tên chức năng - Họ tên - Mã SV"
        var tds = body.querySelectorAll('.modal-title, .modal-header h3, .modal-header h4, .modal-header h5, .box-title, .card-title, .panel-title');
        for (var td = 0; td < tds.length; td++) {
            var wt = doc.createTreeWalker(tds[td], NodeFilter.SHOW_TEXT, null), nt;
            while ((nt = wt.nextNode())) { if (nt.nodeValue.trim()) nt.nodeValue = cheChu(nt.nodeValue); }
        }
        // 4) Quét chữ còn lại: email, SĐT, CCCD; tên NSD ở chỗ khác
        var wk = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT, null), n2;
        while ((n2 = wk.nextNode())) {
            var v = n2.nodeValue;
            if (!v || !v.trim()) continue;
            var v2 = cheDoan(cheRegex(v));
            if (S.tenNSD && S.tenNSD.length > 3 && v2.indexOf(S.tenNSD) >= 0) v2 = v2.split(S.tenNSD).join('APIS');
            if (v2 !== v) n2.nodeValue = v2;
        }
        // 5) Ảnh thẻ / hồ sơ trong vùng nội dung
        var imgs = body.querySelectorAll('#main-content-wrapper img, .modal img');
        for (var m = 0; m < imgs.length; m++) {
            var im = imgs[m];
            if (im.closest('.logo, .btn, button') || (im.width && im.width < 40)) continue;
            im.src = ANH_XAM;
        }
        // 6) Ẩn phần không thuộc giao diện nghiệp vụ (nút hỗ trợ, chat)
        var an = doc.querySelectorAll('.yh-fab, .yh-veil, .yh-bang, .yh-man, #fcm-noti-empty');
        for (var a = 0; a < an.length; a++) an[a].style.visibility = 'hidden';
    }
    function nhanCuaClone(doc, el) {
        if (el.id) { var l = doc.querySelector('label[for="' + el.id.replace(/"/g, '') + '"]'); if (l) return l.textContent; }
        var g = el.closest('.form-group, .mb-3, .row > [class*="col"], td');
        if (g) { var l2 = g.querySelector('label, .control-label, .form-label'); if (l2) return l2.textContent; }
        var pr = el.previousElementSibling;
        if (pr && /LABEL|SPAN|B|STRONG/.test(pr.tagName)) return pr.textContent;
        return el.getAttribute('placeholder') || el.getAttribute('title') || el.id || '';
    }

    /* ---------------- Vẽ ảnh + gửi ---------------- */
    var h2cHua = null;
    function napH2c() {
        if (global.html2canvas) return Promise.resolve(global.html2canvas);
        if (h2cHua) return h2cHua;
        h2cHua = new Promise(function (ok, loi) {
            var s = document.createElement('script'); s.src = CFG.h2c;
            s.onload = function () { ok(global.html2canvas); };
            s.onerror = function () { h2cHua = null; loi(new Error('khong nap duoc html2canvas')); };
            document.head.appendChild(s);
        });
        return h2cHua;
    }
    var CSS_CHUP = 'input::before,input::after,textarea::before,textarea::after,select::before,select::after{content:none!important}';
    // Gọi html2canvas: phần nhân bản DOM chạy ĐỒNG BỘ trong lời gọi → ảnh "trước" đúng trạng thái lúc bấm
    function batDauVe() {
        if (!global.html2canvas) return null;
        S.tenNSD = gon((document.querySelector('.user-menu .hidden-xs') || {}).textContent || '', 80);
        var st = document.createElement('style'); st.className = 'hdsd-css'; st.textContent = CSS_CHUP;
        document.head.appendChild(st);
        var w = global.innerWidth, h = global.innerHeight, p;
        try {
            p = global.html2canvas(document.body, {
                x: global.scrollX, y: global.scrollY, width: w, height: h, windowWidth: w, windowHeight: h,
                scale: 1, useCORS: true, logging: false, backgroundColor: '#ffffff', imageTimeout: 3000,
                ignoreElements: function (e) { return !!(e.classList && (e.classList.contains('yh-fab') || e.classList.contains('yh-veil') || e.classList.contains('yh-bang') || e.classList.contains('yh-man'))); },
                onclone: function (doc) { che(doc); }
            });
        } finally { if (st.parentNode) st.parentNode.removeChild(st); }
        return p;
    }
    function thanhBlob(c) {
        if (c.width > CFG.rongToiDa) {
            var t = document.createElement('canvas'), k = CFG.rongToiDa / c.width;
            t.width = CFG.rongToiDa; t.height = Math.round(c.height * k);
            t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); c = t;
        }
        return new Promise(function (ok) {
            c.toBlob(function (b) {
                if (b && b.type === 'image/webp') return ok(b);
                c.toBlob(function (b2) { ok(b2); }, 'image/jpeg', CFG.chatLuong);
            }, 'image/webp', CFG.chatLuong);
        });
    }
    function conHanMuc() {
        var now = Date.now();
        S.anhTrongPhut = S.anhTrongPhut.filter(function (t) { return now - t < 60000; });
        return S.anhTrongPhut.length < S.anhMoiPhut;
    }
    function chup(khoa, khoaGoc, meta, hua) {
        if (S.khoa[khoa]) return;
        if (!hua) { if (S.dangVe || !conHanMuc()) return; hua = batDauVe(); }
        if (!hua) return;
        S.khoa[khoa] = 1; S.dangVe = true; S.anhTrongPhut.push(Date.now());
        var t0 = performance.now();
        hua.then(function (c) {
            log('ve xong', khoa, Math.round(performance.now() - t0) + 'ms', c.width + 'x' + c.height);
            return thanhBlob(c);
        }).then(function (blob) {
            S.dangVe = false;
            if (!blob) throw new Error('khong tao duoc anh');
            meta.loaiBanGhi = 'ANH'; meta.khoa = khoa; meta.khoaGoc = khoaGoc; meta.kichThuoc = String(blob.size);
            meta.msVe = Math.round(performance.now() - t0);
            guiHangDoi(meta, blob);
        }).catch(function (e) { S.dangVe = false; S.soLoi++; delete S.khoa[khoa]; log('loi ve', e && e.message); });
    }
    function guiHangDoi(meta, blob) { S.hangDoi.push({ meta: meta, blob: blob, lan: 0 }); xuLyGui(); }
    function xuLyGui() {
        if (S.dangGui || !S.hangDoi.length) return;
        var it = S.hangDoi.shift(); S.dangGui = true;
        var fd = new FormData();
        it.meta.phien = S.phien; it.meta.tClient = new Date().toISOString();
        fd.append('strDuLieu', JSON.stringify(it.meta));
        if (it.blob) fd.append('anh', it.blob, it.blob.type === 'image/webp' ? 'anh.webp' : 'anh.jpg');
        fetch(urlApi('AICreateHDSD/NhanAnh'), { method: 'POST', headers: { 'Authorization': 'Bearer ' + sys().tokenJWT }, body: fd })
            .then(function (r) { return r.json(); })
            .then(function (d) { S.dangGui = false; if (it.blob && d && d.Success) S.soAnh++; log('gui', it.meta.loaiBanGhi, it.meta.khoa || '', d && (d.Success ? (d.Data && d.Data.daCo ? 'da co' : 'ok') : d.Message)); xuLyGui(); })
            .catch(function (e) { S.dangGui = false; if (++it.lan <= 2) S.hangDoi.push(it); S.soLoi++; setTimeout(xuLyGui, 3000); });
    }

    /* ---------------- Vòng quan sát ---------------- */
    function doiChucNang() {
        var cn = layCn();
        if (cn.id === S.cnId) return;
        S.cn = cn; S.cnId = cn.id; S.boLoc = []; S.hashCu = ''; S.lanHash = -1;
        if (S.khoaSanSang[cn.id]) return;
        S.khoaSanSang[cn.id] = 'dang';
        goiJson('AICreateHDSD/CauHinh', { strChucNang_Id: cn.id, strPhanHe: cn.phanHe }).then(function (d) {
            var ds = (d && d.Data && d.Data.khoaDaCo) || [];
            for (var i = 0; i < ds.length; i++) S.khoa[ds[i]] = 1;
            S.khoaSanSang[cn.id] = 1; log('chuc nang', cn.menu || cn.ten, 'da co', ds.length, 'anh');
        }).catch(function () { S.khoaSanSang[cn.id] = 1; });
    }
    function metaCoBan() {
        var nc = ngucanh(), mt = moTaMan(phamVi());
        return { cn: S.cn, ngucanh: { modal: nc.modal, tab: nc.tab, url: location.pathname }, truongForm: mt.truongForm, nutTrenMan: mt.nutTrenMan, boLoc: S.boLoc.slice(0, 30) };
    }
    function nhip() {
        if (!S.bat) return;
        try {
            doiChucNang();
            if (S.khoaSanSang[S.cnId] !== 1) return;
            var cs = S.choSau;
            if (cs && Date.now() - cs.t > CFG.choSauToiDa) { guiThaoTac(cs); S.choSau = null; cs = null; }
            if (!yen()) return;
            if (S.lanMut === S.lanHash && !cs) return;      // không có gì đổi từ lần băm trước (đã xử lý xong)
            var u = dauGiaoDien(), nc = ngucanh(), meta, xong = true;
            if (cs && S.dangVe) return;                      // chờ ảnh "trước" vẽ xong rồi mới chụp "sau"
            if (cs && Date.now() - cs.t >= 300) {
                // Ảnh SAU thao tác quan trọng
                if (cs.quanTrong) {
                    var kg = S.cnId + '|' + cs.loai + '|' + cs.nut + '|SAU';
                    meta = metaCoBan(); meta.truocSau = 'SAU'; meta.uiHash = u; meta.maThaoTac = cs.ma; meta.thaoTac = cs.thaoTac; meta.phanHoi = S.phanHoi;
                    chup(kg + '|' + u, kg, meta);
                }
                guiThaoTac(cs); S.choSau = null;
            }
            // Ảnh TRẠNG THÁI màn hình (chưa có giao diện này)
            var kgm = S.cnId + '|MAN|' + (nc.modalId || nc.modal) + '|' + nc.tab;
            if (!S.khoa[kgm + '|' + u]) {
                if (Date.now() - S.lanNhap > CFG.nghiNhapMs && !S.dangVe && conHanMuc()) {
                    meta = metaCoBan(); meta.truocSau = 'MAN'; meta.uiHash = u;
                    chup(kgm + '|' + u, kgm, meta);
                } else xong = false;                         // NSD đang thao tác / đang vẽ ảnh khác → thử lại nhịp sau
            }
            if (xong) S.lanHash = S.lanMut;
            S.hashCu = u;
        } catch (e) { log('loi nhip', e && e.message); }
    }
    function guiThaoTac(cs) {
        var k = S.cnId + '|' + cs.loai + '|' + cs.nut;
        S.thaoTacDaGui[k] = (S.thaoTacDaGui[k] || 0) + 1;
        if (S.thaoTacDaGui[k] > 1) return;            // thao tác lặp: chỉ gửi lần đầu trong phiên
        var meta = metaCoBan();
        meta.loaiBanGhi = 'THAOTAC'; meta.maThaoTac = cs.ma; meta.thaoTac = cs.thaoTac; meta.api = cs.api.slice(0, 15);
        meta.phanHoi = S.phanHoi; meta.xacNhan = cs.xacNhan ? '1' : '';
        guiHangDoi(meta, null);
    }
    function khiBam(ev) {
        if (!S.bat) return;
        try {
            var el = ev.target && ev.target.closest && ev.target.closest('button, a, .btn, input[type=button], input[type=submit], [onclick], [role=button], [role=tab]');
            if (!el || laCuaMinh(el)) return;
            S.lanNhap = Date.now();
            var loai = phanLoai(el);
            if (loai === 'MO_CHUC_NANG') return;
            var nut = maNut(el), chu = cheChu(gon(el.tagName === 'INPUT' ? el.value : (el.textContent || el.getAttribute('title') || ''), 80));
            if (el.closest('tbody') && !el.matches('button, .btn, input')) chu = '';   // liên kết trên dòng bảng thường là dữ liệu (tên, mã)
            if (S.choSau) { guiThaoTac(S.choSau); S.choSau = null; }
            var ma = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
            var thaoTac = { loai: loai, nut: nut, chu: boSo(chu), vung: ngucanh().modal ? 'modal' : (el.closest('tbody') ? 'dong-bang' : 'man') };
            var quanTrong = !!QUAN_TRONG[loai];
            S.phanHoi = '';
            if (quanTrong && S.khoaSanSang[S.cnId] === 1 && !S.dangVe && conHanMuc() && global.html2canvas) {
                var u = dauGiaoDien(), kg = S.cnId + '|' + loai + '|' + nut + '|TRUOC';
                if (!S.khoa[kg + '|' + u]) {
                    var meta = metaCoBan(); meta.truocSau = 'TRUOC'; meta.uiHash = u; meta.maThaoTac = ma; meta.thaoTac = thaoTac;
                    chup(kg + '|' + u, kg, meta, batDauVe());   // nhân bản DOM ngay trong sự kiện bấm
                }
            }
            S.choSau = { t: Date.now(), loai: loai, nut: nut, ma: ma, thaoTac: thaoTac, quanTrong: quanTrong, api: [], xacNhan: false };
        } catch (e) { log('loi bam', e && e.message); }
    }

    function ganSuKien() {
        document.addEventListener('click', khiBam, true);
        ['keydown', 'wheel', 'mousedown', 'input', 'touchstart'].forEach(function (n) { document.addEventListener(n, function () { S.lanNhap = Date.now(); }, { capture: true, passive: true }); });
        document.addEventListener('change', function (ev) {
            var el = ev.target;
            if (!S.bat || !el || el.tagName !== 'SELECT' || laCuaMinh(el)) return;
            var nh = boSo(nhanCua(el));
            if (nh && S.boLoc.indexOf(nh) < 0) S.boLoc.push(nh);
        }, true);
        new MutationObserver(function (recs) {
            for (var i = 0; i < recs.length; i++) {
                var r = recs[i], t = r.target;
                if (laCuaMinh(t)) continue;
                var chiIframe = r.type === 'childList' && [].slice.call(r.addedNodes).concat([].slice.call(r.removedNodes)).every(function (n) { return n.nodeType === 1 && laCuaMinh(n); });
                if (chiIframe && (r.addedNodes.length || r.removedNodes.length)) continue;
                S.lanMut = Date.now(); return;
            }
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'], characterData: true });
        var $ = global.jQuery;
        if ($) {
            $(document).on('ajaxSend', function (e, xhr, st) {
                var url = (st && st.url) || '';
                if (/LuuCacThongTinHoatDong|AICreateHDSD/.test(url)) return;
                S.ajax++;
                if (S.choSau && S.choSau.api.length < 15) {
                    var m = url.split('?')[0].match(/\/api\/(.+)$/);
                    if (m && S.choSau.api.indexOf(m[1]) < 0) S.choSau.api.push(m[1]);
                }
            }).on('ajaxComplete', function (e, xhr, st) {
                var url = (st && st.url) || '';
                if (/LuuCacThongTinHoatDong|AICreateHDSD/.test(url)) return;
                S.ajax = Math.max(0, S.ajax - 1);
            });
        }
        // Thông báo kết quả / hộp xác nhận của hệ thống
        var s = sys();
        if (typeof s.alert === 'function' && !s.alert.__hdsd) {
            var goc = s.alert;
            s.alert = function (content) { try { S.phanHoi = boSo(cheChu(gon(String(content || '').replace(/<[^>]+>/g, ' '), 200))); } catch (e) { } return goc.apply(this, arguments); };
            s.alert.__hdsd = true;
        }
        if (typeof s.confirm === 'function' && !s.confirm.__hdsd) {
            var gocC = s.confirm;
            s.confirm = function () { try { if (S.choSau) S.choSau.xacNhan = true; } catch (e) { } return gocC.apply(this, arguments); };
            s.confirm.__hdsd = true;
        }
        setInterval(nhip, 400);
    }

    function khoiDong(lan) {
        var s = sys();
        if (!s || !s.tokenJWT || !s.objApi || !s.objApi.CMS || !global.jQuery) {
            if ((lan || 0) < 120) return setTimeout(function () { khoiDong((lan || 0) + 1); }, 1000);
            S.dang = 'khong-san-sang'; return;
        }
        try { if (sessionStorage.getItem('hdsd_bat') === '0') { S.dang = 'tat'; return; } } catch (e) { }
        goiJson('AICreateHDSD/CauHinh', {}).then(function (d) {
            var cf = d && d.Success && d.Data;
            if (!cf || !cf.bat) { S.dang = 'tat'; try { sessionStorage.setItem('hdsd_bat', '0'); } catch (e) { } return; }
            S.bat = true; S.dang = 'bat'; S.tk = cf.tk || ''; S.anhMoiPhut = cf.anhMoiPhut || 6;
            return napH2c().then(function () { ganSuKien(); log('da bat ghi nhan'); });
        }).catch(function (e) { S.dang = 'loi:' + (e && e.message); });
    }

    global.edu = global.edu || {};
    global.edu.hdsd = {
        trangThai: function () { return { dang: S.dang, bat: S.bat, chucNang: S.cn, soAnh: S.soAnh, soLoi: S.soLoi, hangDoi: S.hangDoi.length, ajax: S.ajax, yen: S.bat ? yen() : null, uiHash: S.hashCu }; },
        tat: function () { S.bat = false; S.dang = 'tat-tay'; },
        _noi: { che: che, dauGiaoDien: dauGiaoDien, phanLoai: phanLoai, yen: yen, S: S }
    };
    khoiDong(0);
})(window);
