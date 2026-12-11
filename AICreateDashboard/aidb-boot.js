/* =====================================================================
   AICreate Dashboard — móc vào cổng cán bộ /qtdh.
   index.aspx : chọn vai trò xong (menu đã nạp, chưa mở chức năng nào, vai trò
                không có chức năng '#dashboard' riêng) → hiện dashboard tổng quan
                của vai trò ở vùng chính; nút "Danh sách vai trò" để quay lại.
   indexi.aspx: thêm mục "Tổng quan" đầu menu trái → về index.aspx (giữ vai trò).
   Nạp từ cuối Core/systemextend.js và Corei/systemextend.js (theo tên miền).
   Tắt trên 1 máy: localStorage.aidb_off = '1' hoặc thêm ?aidb=0 vào địa chỉ.
   2026-12-11
   ===================================================================== */
(function () {
  'use strict';
  if (window.__aidbBoot) return; window.__aidbBoot = true;
  try { if (/[?&]aidb=0/.test(location.search) || localStorage.getItem('aidb_off') === '1') return; } catch (e) { }
  var V = '20261211c'; // tăng mỗi lần đẩy bản mới (aidb.js, aidb.css, dashboards/*.js)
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
    ApisNhanSu: 'NHANSU', NS2026: 'NHANSU', KCCTCNS: 'NHANSU', ApisTKGG: 'NHANSU',
    ApisTotNghiep: 'TOTNGHIEP', ApisNCKH: 'TOTNGHIEP', ApisLuanVanLuanAn: 'TOTNGHIEP',
    ApisCongCanBo: 'CANBO'
  };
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
  function hideDash() {
    var host = document.getElementById('aidb-host'); if (host) host.style.display = 'none';
    var wrap = document.getElementById('main-content-wrapper'), list = wrap && wrap.querySelector('.dashboard-content');
    if (list) list.style.display = '';
  }
  function showDash(ri, key) {
    var wrap = document.getElementById('main-content-wrapper'); if (!wrap) return;
    var list = wrap.querySelector('.dashboard-content');
    var host = document.getElementById('aidb-host');
    if (!host) { host = document.createElement('div'); host.id = 'aidb-host'; wrap.insertBefore(host, wrap.firstChild); }
    host.style.display = ''; if (list) list.style.display = 'none';
    host.textContent = '';
    var ld = document.createElement('div'); ld.style.cssText = 'padding:40px;text-align:center;color:#8a93a3'; ld.textContent = 'Đang mở trang tổng quan…'; host.appendChild(ld);
    ensure(key).then(function () {
      if (!window.AIDB || !AIDB.mount) throw new Error('Thiếu AIDB');
      AIDB.mount(key, host, { roleId: ri.id, roleName: ri.name, onBack: hideDash });
    }).catch(function (e) {
      if (window.console) console.warn('[aidb]', e);
      host.style.display = 'none'; if (list) list.style.display = '';
    });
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
        if (window.AIDB && AIDB.current) { try { AIDB.current.destroy(); } catch (e) { } }
        return origInit.apply(this, arguments);
      };
    }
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
    li.appendChild(a); menu.insertBefore(li, menu.firstChild);
  }

  function start(tries) {
    if (!(window.edu && edu.system && window.jQuery)) { if ((tries || 0) < 60) setTimeout(function () { start((tries || 0) + 1); }, 200); return; }
    if (isIndexI) hookIndexI(0); else hookIndex();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(0); }); else start(0);
})();
