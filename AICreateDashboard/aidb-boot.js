/* =====================================================================
   AICreate Dashboard — móc vào cổng cán bộ /qtdh.
   index.aspx : chọn vai trò xong (menu đã nạp, chưa mở chức năng nào, vai trò
                không có chức năng '#dashboard' riêng) → hiện dashboard tổng quan
                của vai trò ở vùng chính; nút "Danh sách vai trò" để quay lại.
                Menu trái có mục "Tổng quan" ngay dưới "Trang chủ": đang mở chức năng nào
                cũng bấm vào để quay lại dashboard (2026-12-12).
   indexi.aspx: thêm mục "Tổng quan" đầu menu trái → về index.aspx (giữ vai trò).
   Nạp từ cuối Core/systemextend.js và Corei/systemextend.js (theo tên miền).
   Tắt trên 1 máy: localStorage.aidb_off = '1' hoặc thêm ?aidb=0 vào địa chỉ.
   2026-12-11
   ===================================================================== */
(function () {
  'use strict';
  if (window.__aidbBoot) return; window.__aidbBoot = true;
  try { if (/[?&]aidb=0/.test(location.search) || localStorage.getItem('aidb_off') === '1') return; } catch (e) { }
  var V = '20261212g'; // tăng mỗi lần đẩy bản mới (aidb.js, aidb.css, dashboards/*.js)
  var BASE = 'AICreateDashboard/';
  var isIndexI = /indexi\.aspx/i.test(location.pathname);

  // Mã vai trò (CHUNG_VAITRO.MAVAITRO) → dashboard. Vai trò không có ở đây thì giữ nguyên như cũ.
  var ROLE = {
    ApisDashboard: 'TONGQUAN',
    ApisCMS: 'HETHONG', ApisSMS: 'HETHONG', ApisTinTuc: 'HETHONG', Apisphanquyen: 'HETHONG', PQDL: 'HETHONG',
    ApisSinhVien: 'NGUOIHOC', QLSV: 'NGUOIHOC', DSNHTT: 'NGUOIHOC', THTTQSNH: 'NGUOIHOC', QDNH: 'NGUOIHOC',
    ApisKeHoachChuongTrinh: 'DAOTAO', ApisDangKyHoc: 'DAOTAO', TCKQDK: 'DAOTAO',
    ApisQuanLyDiem: 'KETQUA', TKTDND: 'KETQUA', ApisXuLyHocVu: 'KETQUA',
    ApisThiPhach: 'KHAOTHI', ApisHocLaiThiLai: 'KHAOTHI', ApisQuanLyThiTracNghiem: 'KHAOTHI',
    ApisTaiChinh: 'TAICHINH', TKTCCNTH: 'TAICHINH',
    ApisRenLuyen: 'CTSV', ApisHocBong: 'CTSV', ApisChuyenCan: 'CTSV', ApisKyTucXa: 'CTSV', KHAOSAT: 'CTSV',
    ApisQuanLyTuyenSinh: 'TUYENSINH', ApisNhapHoc: 'TUYENSINH', TKNH: 'TUYENSINH', KHTS: 'TUYENSINH',
    TKHTS: 'TUYENSINH', TKHNP: 'TUYENSINH', TMPNH: 'TUYENSINH', TKHTCTL: 'KHAOTHI', PKBT: 'KHAOTHI', // ma vai tro rieng CMC
    ApisNhanSu: 'NHANSU', NS2026: 'NHANSU', KCCTCNS: 'NHANSU', ApisTKGG: 'NHANSU',
    ApisTotNghiep: 'TOTNGHIEP', ApisNCKH: 'TOTNGHIEP', ApisLuanVanLuanAn: 'TOTNGHIEP',
    ApisCongCanBo: 'CANBO'
  };
  // [2026-12-12] Mã vai trò riêng từng trường (UTT, CMC, LN, GTVT, SPTN, VP, PHENIKAA) → trang theo phân hệ chiếm đa số chức năng của vai trò.
  var ROLE_TRUONG = {"Apis.KhaoSat": "CANBO", "Apis.TKGG": "NHANSU", "ApisCongCanBo(admin)": "CANBO", "ApisCongCanBoAdmin": "CANBO", "ApisDanhHieu": "CTSV", "ApisGiamSatThi": "KHAOTHI", "ApisUTTDTAOChinhSach": "NGUOIHOC", "ApisUTTDTAOQuyetDinh": "NGUOIHOC", "ApisUTTDTAOXulyHocvu": "KETQUA", "ApisUTTKhoaVienQLThiVPK": "KHAOTHI", "ApisUTTKhoaVienQuanLyDiem": "KETQUA", "ApisUTTSDHVP": "DAOTAO", "ApisUTTTCHUCMod": "KHAOTHI", "ApisUTTTCHUCSDHVP": "CANBO", "ApisUTTTNVYMod": "TOTNGHIEP", "ApisUTTTraCuuDiemDKH": "KETQUA", "ApisUttDtaoQLDiem": "KETQUA", "Apis_UTT_DTAO_TKB_DKH": "DAOTAO", "BCTC": "TAICHINH", "BMCCB": "CANBO", "CCB.SOLIENLACDIENTU": "CANBO", "CCBADMIN": "HETHONG", "CCBVPK": "CANBO", "CDLKTX": "CTSV", "CH.QLD": "KETQUA", "CL": "DAOTAO", "CSHT": "NGUOIHOC", "CTSV.DTCS": "NGUOIHOC", "CTSV.HSSV": "NGUOIHOC", "CTSV.TAICHINH": "TAICHINH", "CVHTCCB": "CANBO", "DIEM.QTHT": "HETHONG", "DTDDLICH": "CANBO", "DYCMC": "CANBO", "GVTCCB": "HETHONG", "HTSV": "DAOTAO", "INVBCC": "HETHONG", "KMPNH": "TUYENSINH", "KT.QLD": "KETQUA", "LDK_VPK": "CANBO", "LKDKTL": "DAOTAO", "MPINBANG": "HETHONG", "ND01": "DAOTAO", "NDTP_MIEN_INBD": "KETQUA", "NH_InPhieu": "TUYENSINH", "PCTSV.CCB": "CANBO", "PCTSV.DRL": "CTSV", "PCTSV.QLD": "KETQUA", "PCTSV.TINTUC": "HETHONG", "PHANCHAMTHI": "CANBO", "PHANCOITHI": "CANBO", "PQNDLHP": "KHAOTHI", "QLHS": "NGUOIHOC", "QLKH.CCB": "CANBO", "QLKH.DKH": "DAOTAO", "QLKH.DKHQTRI": "DAOTAO", "QLKH.KHCT": "DAOTAO", "QLKH.NHANSU": "NHANSU", "QLKH.QLDIEM": "KETQUA", "QLKH.QLKLGD": "CANBO", "QLKH.QLKLGDADMIN": "CANBO", "QLKH.SINHVIEN": "NGUOIHOC", "QLKH.TAICHINH": "TAICHINH", "QLKH.THIPHACH": "KHAOTHI", "QLKH.TINTUC": "HETHONG", "QLNCKH": "CANBO", "QLTCCB": "CANBO", "QLTKSV": "HETHONG", "QT.DTTX": "CANBO", "RESETPASS": "HETHONG", "RSPASS": "HETHONG", "STHEODOICTCT": "CANBO", "TAICHINH.TTGD": "CANBO", "TAODOTTHOIGIAN": "DAOTAO", "TC.CCB": "CANBO", "TC.SINHVIEN": "NGUOIHOC", "TCD_IBD": "KETQUA", "TCHP": "TAICHINH", "TCKS": "CANBO", "TCLSDKH": "DAOTAO", "TCTCNH": "TAICHINH", "TCTTDIEM": "KETQUA", "TDCN_IMPORT": "TAICHINH", "TDS_PQD": "KHAOTHI", "THSNH": "TUYENSINH", "THUVIEN": "TAICHINH", "TKHNH": "TUYENSINH", "TKKH": "DAOTAO", "TQD": "NGUOIHOC", "TTCNTT": "CANBO", "TTSV": "NGUOIHOC", "TTTCNH": "TAICHINH", "UTT_DTAO_CTDT": "DAOTAO", "UTT_tracuuSV": "NGUOIHOC", "VPKDRL": "CTSV", "VPKHOA": "CTSV", "VPKQLD": "KETQUA", "VPKSV": "NGUOIHOC", "VPKXDVBCC": "TOTNGHIEP", "VPKXDXLHV": "KETQUA", "VPKXHB": "CTSV", "VPQCT": "KHAOTHI", "VT.QLKQHT..DKH": "DAOTAO", "VT.QLKQHT.CCB": "CANBO", "VT.QLKQHT.DRL": "CTSV", "VT.QLKQHT.QLD": "KETQUA", "VT.QLKQHT.QLDQT": "KETQUA", "VT.QLKQHT.SINHVIEN": "NGUOIHOC", "VT.QLKQHT.TC": "TAICHINH", "VT.QLKQHT.THIPHAC": "KHAOTHI", "VT.QLKQHT.VBCC": "TOTNGHIEP", "VT.QLKQHT.XHB": "CTSV", "VT.QLKQHT.XLHV": "KETQUA", "XKQTN": "TOTNGHIEP"};
  for (var _k in ROLE_TRUONG) if (!ROLE[_k]) ROLE[_k] = ROLE_TRUONG[_k];
  window.AIDB_ROLE_MAP = ROLE; // để kiểm tra từ console
  // Vai trò có chức năng '#dashboard' riêng nhưng trang đó trống → thay bằng trang tổng quan này.
  var REPLACE_NATIVE = { ApisTKGG: 1 };

  function loadCss(href, id) {
    if (document.getElementById(id)) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.id = id; document.head.appendChild(l);
  }
  var loaded = {};
  function loadJs(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete loaded[src]; fail(new Error('Không nạp được ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  function ensure(key) {
    loadCss(BASE + 'aidb.css?v=' + V, 'aidb-css');
    return loadJs(BASE + 'aidb.js?v=' + V).then(function () { return loadJs(BASE + 'dashboards/' + key + '.js?v=' + V); });
  }
  function roleInfo() {
    var sys = window.edu && edu.system; if (!sys || !sys.appId) return null;
    var r = (sys.dtUngDung || []).find(function (e) { return e && e.ID === sys.appId; });
    var name = r ? r.TENVAITRO : '';
    if (!name) { var c = document.getElementById(sys.appId); if (c) { var n = c.querySelector('.role-card-name'); if (n) name = n.textContent.trim(); } }
    return { id: sys.appId, code: r ? (r.MAVAITRO || r.MAUNGDUNG || '') : '', name: name };
  }
  // Trang đã dựng xong và kiểm tra số liệu (chưa có trong danh sách → vai trò giữ nguyên như cũ).
  var READY = { TONGQUAN: 1, NGUOIHOC: 1, DAOTAO: 1, KETQUA: 1, KHAOTHI: 1, TAICHINH: 1, CTSV: 1, TUYENSINH: 1, NHANSU: 1, TOTNGHIEP: 1, HETHONG: 1, CANBO: 1 };
  function keyFor(ri) { var k = ri && ri.code ? ROLE[ri.code] : null; return k && READY[k] ? k : null; }
  window.AIDB_keyFor = function () { return keyFor(roleInfo()); };

  /* ---------------- index.aspx ---------------- */
  // Ẩn / hiện lại phần đang có trong vùng chính (danh sách vai trò hoặc chức năng đang mở) khi bật dashboard
  function anNoiDung(wrap, host) {
    Array.prototype.forEach.call(wrap.children, function (c) {
      if (c === host || c.getAttribute('data-aidb-an')) return;
      c.setAttribute('data-aidb-an', c.style.display || '-'); c.style.display = 'none';
    });
  }
  function hienNoiDung() {
    var wrap = document.getElementById('main-content-wrapper'); if (!wrap) return;
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-aidb-an]'), function (c) {
      var d = c.getAttribute('data-aidb-an'); c.removeAttribute('data-aidb-an'); c.style.display = d === '-' ? '' : d;
    });
  }
  function hideDash() {
    var host = document.getElementById('aidb-host'); if (host) host.style.display = 'none';
    var wrap = document.getElementById('main-content-wrapper'), list = wrap && wrap.querySelector('.dashboard-content');
    if (!list) { // đã mở chức năng (danh sách vai trò không còn) → về trang chủ như nút "Trang chủ"
      var logo = document.querySelector('.refeshlogo'); if (logo) { logo.click(); return; }
    }
    hienNoiDung(); if (list) list.style.display = '';
    danhDauMenu(false);
  }
  function showDash(ri, key) {
    var wrap = document.getElementById('main-content-wrapper'); if (!wrap) return;
    var host = document.getElementById('aidb-host');
    if (!host) { host = document.createElement('div'); host.id = 'aidb-host'; wrap.insertBefore(host, wrap.firstChild); }
    host.style.display = ''; anNoiDung(wrap, host);
    danhDauMenu(true);
    host.textContent = '';
    var ld = document.createElement('div'); ld.style.cssText = 'padding:40px;text-align:center;color:#8a93a3'; ld.textContent = 'Đang mở trang tổng quan…'; host.appendChild(ld);
    ensure(key).then(function () {
      if (!window.AIDB || !AIDB.mount) throw new Error('Thiếu AIDB');
      AIDB.mount(key, host, { roleId: ri.id, roleName: ri.name, onBack: hideDash });
    }).catch(function (e) {
      if (window.console) console.warn('[aidb]', e);
      host.style.display = 'none'; hienNoiDung(); danhDauMenu(false);
    });
  }
  /* mục "Tổng quan" trong menu trái index.aspx (#sidebar-menu, dựng lại mỗi lần đổi vai trò) */
  function coDashRieng(ri) {
    var sys = edu.system;
    return ri && ri.code && !REPLACE_NATIVE[ri.code] && (sys.dtChucNang || []).some(function (e) { return e && e.DUONGDANHIENTHI === '#dashboard'; });
  }
  function danhDauMenu(on) {
    var it = document.getElementById('aidb-menu-tongquan'); if (!it || isIndexI) return;
    if (on) { var m = document.getElementById('sidebar-menu'); if (m) Array.prototype.forEach.call(m.querySelectorAll('.active'), function (x) { if (x !== it) x.classList.remove('active'); }); }
    it.classList.toggle('active', !!on);
  }
  function moTongQuan(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var ri = roleInfo(), key = keyFor(ri); if (!key) return;
    try { sessionStorage.removeItem('strChucNang_Id'); } catch (x) { }
    try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (x) { }
    window.scrollTo(0, 0);
    showDash(ri, key);
  }
  function ganMenuIndex() {
    var menu = document.getElementById('sidebar-menu'); if (!menu) return;
    var cu = document.getElementById('aidb-menu-tongquan');
    var ri = roleInfo(), key = keyFor(ri);
    var nen = key && menu.querySelectorAll('.sidebar-menu-item').length > 1 && !coDashRieng(ri);
    if (!nen) { if (cu) cu.parentNode.removeChild(cu); return; }
    if (cu && cu.parentNode === menu) return;
    var it = document.createElement('div'); it.className = 'sidebar-menu-item'; it.id = 'aidb-menu-tongquan';
    var a = document.createElement('a'); a.className = 'sidebar-menu-header'; a.href = 'javascript:void(0)'; a.title = 'Trang tổng quan số liệu của vai trò đang dùng';
    a.innerHTML = '<i class="fa-light fa-chart-pie item-icon"></i><span>Tổng quan</span>';
    a.addEventListener('click', moTongQuan);
    it.appendChild(a);
    var home = menu.querySelector('.sidebar-menu-home');
    if (home && home.parentNode === menu) menu.insertBefore(it, home.nextSibling); else menu.insertBefore(it, menu.firstChild);
    var host = document.getElementById('aidb-host'); if (host && host.style.display !== 'none') danhDauMenu(true);
  }
  function theoDoiMenu(tries) {
    var menu = document.getElementById('sidebar-menu');
    if (!menu) { if ((tries || 0) < 40) setTimeout(function () { theoDoiMenu((tries || 0) + 1); }, 300); return; }
    var hen = null;
    var lan = 0;
    var chay = function () {
      hen = null; try { ganMenuIndex(); } catch (e) { }
      // vai trò có thể chưa nạp xong lúc menu vừa dựng → thử lại vài lần
      var ri = roleInfo();
      if (menu.querySelectorAll('.sidebar-menu-item').length > 1 && (!ri || !ri.code) && lan++ < 20) hen = setTimeout(chay, 300); else if (ri && ri.code) lan = 0;
    };
    new MutationObserver(function () { if (!hen) hen = setTimeout(chay, 60); }).observe(menu, { childList: true });
    chay();
  }
  function check(tries, cnId) {
    var sys = window.edu && edu.system; if (!sys) return;
    if (!sys.appId) return; // chưa chọn vai trò
    if (cnId && (sys.dtChucNang || []).some(function (e) { return e && e.ID === cnId; })) return; // đang mở 1 chức năng
    var ri = roleInfo();
    if (ri && ri.code && !REPLACE_NATIVE[ri.code] && (sys.dtChucNang || []).some(function (e) { return e && e.DUONGDANHIENTHI === '#dashboard'; })) return; // vai trò có dashboard riêng
    if (!ri || !ri.code) { if ((tries || 0) < 20) setTimeout(function () { check((tries || 0) + 1, cnId); }, 250); return; }
    var key = keyFor(ri); if (!key) return;
    showDash(ri, key);
  }
  var tInit = 0; // lần cuối mở 1 chức năng (initMain)
  function hookIndex() {
    var sys = edu.system;
    if (sys.__aidbHooked) return; sys.__aidbHooked = true;
    var orig = sys.triggerChucNang_Id;
    if (typeof orig === 'function') {
      sys.triggerChucNang_Id = function (cnId) {
        try {
          var opening = cnId && (sys.dtChucNang || []).some(function (e) { return e && e.ID === cnId; });
          var ri0 = roleInfo(), key0 = keyFor(ri0);
          if (!opening && key0 && REPLACE_NATIVE[ri0.code]) { showDash(ri0, key0); return; }
        } catch (e) { }
        var t0 = Date.now();
        var r = orig.apply(this, arguments);
        setTimeout(function () { if (tInit < t0) check(0, cnId); }, 30);
        return r;
      };
    }
    var origInit = sys.initMain;
    if (typeof origInit === 'function') {
      sys.initMain = function () {
        tInit = Date.now();
        var host = document.getElementById('aidb-host'); if (host) host.style.display = 'none';
        hienNoiDung(); danhDauMenu(false);
        if (window.AIDB && AIDB.current) { try { AIDB.current.destroy(); } catch (e) { } }
        return origInit.apply(this, arguments);
      };
    }
    theoDoiMenu(0);
    // menu đã nạp trước khi móc (hiếm) → kiểm tra luôn
    setTimeout(function () {
      var ss = ''; try { ss = sessionStorage.getItem('strChucNang_Id') || ''; } catch (e) { }
      if (!tInit && !ss && !(location.hash || '').replace('#', '')) check(0);
    }, 800);
  }

  /* ---------------- indexi.aspx ---------------- */
  function hookIndexI(tries) {
    var sys = window.edu && edu.system, menu = document.getElementById('menu_vertical');
    if (!menu || !sys || !sys.appId || !menu.children.length) { if ((tries || 0) < 40) setTimeout(function () { hookIndexI((tries || 0) + 1); }, 300); return; }
    if (document.getElementById('aidb-menu-tongquan')) return;
    var ri = roleInfo(); var key = keyFor(ri);
    if (!key && ri && !ri.code) { // indexi có thể chưa có dtUngDung → đoán theo mã ứng dụng của chức năng
      var cn = (sys.dtChucNang || [])[0]; key = cn && ROLE[cn.MAUNGDUNG]; if (key && !READY[key]) key = null;
    }
    if (!key) return;
    if (!(ri && REPLACE_NATIVE[ri.code]) && (sys.dtChucNang || []).some(function (e) { return e && e.DUONGDANHIENTHI === '#dashboard'; })) return;
    var li = document.createElement('li'); li.id = 'aidb-menu-tongquan';
    var a = document.createElement('a'); a.href = 'index.aspx';
    a.innerHTML = '<i class="fa fa-pie-chart"></i> <span>Tổng quan</span>';
    a.addEventListener('click', function () { try { sessionStorage.removeItem('strChucNang_Id'); } catch (e) { } });
    li.appendChild(a);
    var home = menu.querySelector(':scope > .sidebar-menu-home'); // ngay dưới "Trang chủ" (giống index.aspx)
    menu.insertBefore(li, home ? home.nextSibling : menu.firstChild);
  }

  function start(tries) {
    if (!(window.edu && edu.system && window.jQuery)) { if ((tries || 0) < 60) setTimeout(function () { start((tries || 0) + 1); }, 200); return; }
    if (isIndexI) hookIndexI(0); else hookIndex();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(0); }); else start(0);
})();
