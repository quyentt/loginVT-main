/* =====================================================================
   AICreate Dashboard (aidb) — lõi vẽ dashboard tổng quan theo vai trò.
   - Gọi API XLHV_AICreate_Dashboard_MH (package AICREATE_DASHBOARD, chỉ đọc)
   - Biểu đồ SVG tự vẽ: kpis, bar, hbar, line/area, seg (tỷ trọng), donut,
     stacked, progress, funnel, table. Có tooltip, xem dạng bảng (tìm, sắp xếp, phân trang), xuất Excel .xlsx (1 khối / cả trang), in.
   - Mọi nhãn chèn bằng textContent (dữ liệu từ DB coi là không tin cậy).
   2026-12-11
   ===================================================================== */
(function () {
  'use strict';
  var AIDB = window.AIDB = window.AIDB || {};
  AIDB.version = '1.0.0';
  AIDB.dashboards = AIDB.dashboards || {};
  AIDB.register = function (spec) { AIDB.dashboards[spec.key] = spec; };

  var SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  var DARK_TEXT_ON = { '#f2a600': 1, '#fbb315': 1 };
  var STATUS = { good: '#0aac23', warn: '#fbb315', serious: '#f18a59', crit: '#dc3c3d' };
  var ORDINAL = ['#0e3d7e', '#1757ac', '#2370cd', '#338ced', '#6aabf1', '#84b9f3'];
  AIDB.SERIES = SERIES; AIDB.STATUS = STATUS;

  /* ---------------- tiện ích DOM ---------------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }
  function icon(name) {
    var P = {
      refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',
      print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
      table: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/>',
      excel: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8.5 12.5l5 6"/><path d="M13.5 12.5l-5 6"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
      bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
      users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
      user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
      wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
      alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
      class: '<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/>',
      chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
      award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
      open: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
      down: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
      flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
      filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
      home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
      login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
      exam: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
      flask: '<path d="M9 2h6M10 2v7L4 20a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2L14 9V2"/>',
      back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>'
    };
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = P[name] || P.chart;
    return s;
  }
  AIDB.icon = icon; AIDB.el = el;

  /* ---------------- định dạng số (vi-VN) ---------------- */
  var nf0 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
  var nfCache = {};
  function nfd(d) { return nfCache[d] || (nfCache[d] = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d })); }
  function toNum(v) { if (v === null || v === undefined || v === '') return null; var n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
  var fmt = {
    num: function (v) { v = toNum(v); return v === null ? '–' : nf0.format(Math.round(v)); },
    dec: function (v, d) { v = toNum(v); return v === null ? '–' : nfd(d === undefined ? 2 : d).format(v); },
    pct: function (v, d) { v = toNum(v); if (v === null) return '–'; d = d === undefined ? 1 : d; var s = nfd(d).format(v); if (d > 0) s = s.replace(/,0+$/, ''); return s + '%'; },
    money: function (v) {
      v = toNum(v); if (v === null) return '–';
      var a = Math.abs(v), s = v < 0 ? '−' : '';
      if (a >= 1e9) return s + nfd(a >= 1e11 ? 1 : 2).format(a / 1e9).replace(/,0+$/, '') + ' tỷ';
      if (a >= 1e6) return s + nfd(a >= 1e8 ? 0 : 1).format(a / 1e6).replace(/,0+$/, '') + ' tr';
      if (a >= 1e3) return s + nf0.format(a / 1e3) + ' N';
      return s + nf0.format(a) + ' đ';
    },
    moneyFull: function (v) { v = toNum(v); return v === null ? '–' : nf0.format(Math.round(v)) + ' đ'; },
    compact: function (v) {
      v = toNum(v); if (v === null) return '–'; var a = Math.abs(v);
      if (a >= 1e9) return nfd(1).format(v / 1e9).replace(/,0$/, '') + ' tỷ';
      if (a >= 1e6) return nfd(1).format(v / 1e6).replace(/,0$/, '') + ' tr';
      if (a >= 1e4) return nfd(1).format(v / 1e3).replace(/,0$/, '') + ' N';
      return nf0.format(v);
    },
    text: function (v) { return v === null || v === undefined || v === '' ? '–' : String(v); }
  };
  fmt.get = function (f) {
    if (typeof f === 'function') return f;
    if (!f) return fmt.num;
    if (f === 'pct0') return function (v) { return fmt.pct(v, 0); };
    if (f === 'dec1') return function (v) { return fmt.dec(v, 1); };
    if (f === 'dec2') return function (v) { return fmt.dec(v, 2); };
    return fmt[f] || fmt.num;
  };
  fmt.full = function (f) {
    if (f === 'money') return fmt.moneyFull;
    if (f === 'compact') return fmt.num;
    return fmt.get(f);
  };
  AIDB.fmt = fmt; AIDB.toNum = toNum;

  /* ---------------- tooltip + popover ---------------- */
  var tipEl = null;
  function tip() { if (!tipEl) { tipEl = el('div', 'aidb-tip'); tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); } return tipEl; }
  function showTip(evt, title, rows, loc) {
    var t = tip(); t.textContent = '';
    if (title) t.appendChild(el('div', 'tt', title));
    (rows || []).forEach(function (r) {
      var tr = el('div', 'tr'), sp = el('span');
      if (r.color) { var i = el('i'); i.style.background = r.color; sp.appendChild(i); }
      sp.appendChild(document.createTextNode(r.label || ''));
      tr.appendChild(sp); tr.appendChild(el('b', null, r.value)); t.appendChild(tr);
    });
    if (loc) { var lh = el('div', 'th'); lh.appendChild(icon('filter')); lh.appendChild(el('span', null, loc.sel.value === loc.v ? 'Bấm để bỏ lọc, xem lại toàn trường' : 'Bấm để xem cả trang riêng ' + loc.t)); t.appendChild(lh); }
    t.classList.add('on'); moveTip(evt);
  }
  function moveTip(evt) {
    if (!tipEl) return; var x = evt.clientX + 14, y = evt.clientY + 14;
    var w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    if (x + w > window.innerWidth - 8) x = evt.clientX - w - 14;
    if (y + h > window.innerHeight - 8) y = evt.clientY - h - 14;
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }
  function hideTip() { if (tipEl) tipEl.classList.remove('on'); }
  var popEl = null;
  function closePop() { if (popEl) { popEl.remove(); popEl = null; } }
  function showPop(anchor, title, lines, src) {
    closePop(); popEl = el('div', 'aidb-pop');
    popEl.appendChild(el('h4', null, title));
    (lines || []).forEach(function (l) { if (l) popEl.appendChild(el('p', null, l)); });
    if (src) popEl.appendChild(el('div', 'src', src));
    document.body.appendChild(popEl);
    var r = anchor.getBoundingClientRect(), w = popEl.offsetWidth;
    var x = Math.min(window.innerWidth - w - 10, Math.max(10, r.right - w)), y = r.bottom + 6;
    if (y + popEl.offsetHeight > window.innerHeight - 10) y = r.top - popEl.offsetHeight - 6;
    popEl.style.left = x + 'px'; popEl.style.top = y + 'px';
    setTimeout(function () { document.addEventListener('click', closePop, { once: true }); }, 0);
  }
  function bindTip(node, fnTitle, fnRows) {
    node.addEventListener('pointermove', function (e) { showTip(e, fnTitle(), fnRows(), node.__aidbLoc); });
    node.addEventListener('pointerleave', hideTip);
  }

  /* ---------------- gọi API ---------------- */
  var API = { ctrl: 'XLHV_AICreate_Dashboard_MH', LayKhoi: 'DSA4CikuKAPP', LayBoLoc: 'DSA4Ay4NLiIP', prefix: 'XLHV' };
  function apiCall(method, data) {
    return new Promise(function (resolve, reject) {
      var sys = window.edu && edu.system;
      if (AIDB.mockApi) { AIDB.mockApi(method, data).then(resolve, reject); return; }
      if (!sys) { reject(new Error('Chưa nạp edu.system')); return; }
      var code = API[method];
      var base = (sys.objApi && sys.objApi[API.prefix]) || '/xulyhocvuapi/api';
      var url = (base.indexOf('http') === 0 ? base : (sys.apiUrlTemp || '') + base) + '/' + API.ctrl + '/' + code;
      var iM = sys.iM || Math.random().toString(36).slice(2, 12);
      var d = {};
      for (var k in data) d[k] = data[k] === undefined || data[k] === null ? '' : String(data[k]);
      d.iM = iM; d.strNguoiThucHien_Id = sys.userId || ''; d.strChucNang_Id = d.strChucNang_Id || sys.strChucNang_Id || '';
      d.strVaiTroDangNhap_Id = sys.appId || ''; d.strNguoiThucVai_Id = sys.strNguoiThucVai_Id || '';
      var body = (typeof AE === 'function') ? { A: AE(JSON.stringify(d), code) } : d;
      var headers = sys.tokenJWT ? { Authorization: 'Bearer ' + sys.tokenJWT } : {};
      window.jQuery.ajax({
        type: 'POST', url: url, data: body, headers: headers, dataType: 'json', cache: false, timeout: 180000,
        success: function (res) {
          try {
            if (res && res.Data && res.Data.B && typeof AD === 'function') res.Data = JSON.parse(AD(res.Data.B, iM));
          } catch (e) { }
          if (res && res.Success) resolve(res.Data || []);
          else reject(new Error((res && res.Message) || 'Không lấy được dữ liệu'));
        },
        error: function (x) {
          if (x && x.status === 401 && sys.xuLy401) { try { sys.xuLy401(); } catch (e) { } }
          var m = 'Lỗi kết nối máy chủ (' + (x && x.status) + ')';
          try { if (x.responseJSON && x.responseJSON.Message) m = x.responseJSON.Message; } catch (e) { }
          reject(new Error(m));
        }
      });
    });
  }
  AIDB.api = apiCall;

  /* ---------------- thang trục ---------------- */
  function niceStep(range, count) {
    var raw = range / Math.max(1, count), mag = Math.pow(10, Math.floor(Math.log10(raw || 1))), r = raw / mag;
    var s = r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10;
    return s * mag;
  }
  function scaleY(min, max, count) {
    if (max === min) { max = max === 0 ? 1 : max * 1.2; }
    if (min > 0) min = 0;
    var step = niceStep(max - min, count || 4), top = Math.ceil(max / step) * step, bot = Math.floor(min / step) * step;
    var ticks = []; for (var v = bot; v <= top + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
    return { min: bot, max: top, ticks: ticks };
  }
  function textWidth(s, size) { return String(s).length * (size || 11.5) * 0.56; }
  function trunc(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function colorOf(i, s) { return (s && s.color) || SERIES[i % SERIES.length]; }
  function barPath(x, y, w, h, r, dir) {
    // cột: bo 4px ở đầu dữ liệu, vuông ở gốc
    r = Math.min(r, w / 2, Math.abs(h));
    if (h <= 0) return '';
    if (dir === 'h') { // thanh ngang, gốc bên trái
      return 'M' + x + ',' + y + 'h' + (w - r) + 'a' + r + ',' + r + ' 0 0 1 ' + r + ',' + r + 'v' + (h - 2 * r) + 'a' + r + ',' + r + ' 0 0 1 -' + r + ',' + r + 'h-' + (w - r) + 'z';
    }
    return 'M' + x + ',' + (y + h) + 'v-' + (h - r) + 'a' + r + ',' + r + ' 0 0 1 ' + r + ',-' + r + 'h' + (w - 2 * r) + 'a' + r + ',' + r + ' 0 0 1 ' + r + ',' + r + 'v' + (h - r) + 'z';
  }

  /* ---------------- các loại biểu đồ ---------------- */
  var VIZ = {};
  function seriesOf(b) {
    var y = b.y || (b.value ? [{ col: b.value, label: b.valueLabel || b.title }] : []);
    if (!Array.isArray(y)) y = [y];
    return y.map(function (s) { return typeof s === 'string' ? { col: s, label: s } : s; });
  }
  function legend(host, series, kind) {
    if (series.length < 2) return;
    var lg = el('div', 'aidb-legend');
    series.forEach(function (s, i) {
      var sp = el('span'), ic = el('i', kind === 'line' ? 'ln' : null); ic.style.background = colorOf(i, s);
      sp.appendChild(ic); sp.appendChild(document.createTextNode(s.label)); lg.appendChild(sp);
    });
    host.appendChild(lg);
  }

  // Nhãn trục X: ngày dd/mm/yyyy cùng một năm thì rút gọn còn dd/mm
  function xLabels(rows, col) {
    var v = rows.map(function (r) { return r[col] === null || r[col] === undefined ? '' : String(r[col]); });
    var m = v.map(function (t) { return /^(\d{2}\/\d{2})\/(\d{4})$/.exec(t); });
    if (v.length && m.every(Boolean) && m.every(function (x) { return x[2] === m[0][2]; })) return m.map(function (x) { return x[1]; });
    return v;
  }
  function labelEvery(labels, iw, minGap) {
    var w = Math.max.apply(null, labels.map(function (t) { return textWidth(t, 11); }).concat([20])) + (minGap || 14);
    return Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor(iw / w))));
  }
  // Cột dọc (1–4 chuỗi, nhóm)
  // dòng phụ trong tooltip: tipCols (cột khai báo) + tipExtra(row) (hàm trả [{label,value}])
  function extraTips(b, r) {
    if (!r) return [];
    var a = (b.tipCols || []).map(function (t) { return { label: t.label, value: fmt.full(t.fmt)(r[t.col]) }; });
    if (typeof b.tipExtra === 'function') { try { a = a.concat(b.tipExtra(r) || []); } catch (e) { } }
    // bỏ dòng trùng nhãn (trang khai cả tipCols lẫn tipExtra cùng nội dung)
    var seen = {};
    return a.filter(function (t) { var k = String(t && t.label); if (seen[k]) return false; seen[k] = 1; return true; });
  }
  VIZ.bar = function (host, rows, b) {
    var ser = seriesOf(b), xs = rows.map(function (r) { return r[b.x]; });
    // [2026-12-12] b.line = {col, label, color?, fmt?}: đường phủ lên cột (vd đường phân bố chuẩn), cùng trục Y
    var ln = b.line && rows.some(function (r) { return toNum(r[b.line.col]) !== null; }) ? b.line : null, lnColor = ln ? (ln.color || SERIES[1]) : null;
    if (ln) {
      var lg0 = el('div', 'aidb-legend');
      ser.forEach(function (s, i) { var sp = el('span'), ic = el('i'); ic.style.background = colorOf(i, s); sp.appendChild(ic); sp.appendChild(document.createTextNode(s.label)); lg0.appendChild(sp); });
      var sp1 = el('span'), ic1 = el('i', 'ln'); ic1.style.background = lnColor; sp1.appendChild(ic1); sp1.appendChild(document.createTextNode(ln.label)); lg0.appendChild(sp1);
      host.appendChild(lg0);
    } else legend(host, ser, 'bar');
    var W = Math.max(280, host.clientWidth || 600), H = b.height || 250, padL = 46, padR = 10, padT = 18, padB = 34;
    var all = []; rows.forEach(function (r) { ser.forEach(function (s) { var v = toNum(r[s.col]); if (v !== null) all.push(v); }); if (ln) { var v2 = toNum(r[ln.col]); if (v2 !== null) all.push(v2); } });
    var sc = scaleY(Math.min.apply(null, all.concat([0])), Math.max.apply(null, all.concat([0])), 4);
    var f = fmt.get(ser[0].fmt || b.fmt), ff = fmt.full(ser[0].fmt || b.fmt), fa = fmt.get(b.axisFmt || (b.fmt === 'money' || ser[0].fmt === 'money' ? 'money' : 'compact'));
    var svg = sv('svg', { class: 'aidb-chart', viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': b.title || '' });
    var iw = W - padL - padR, ih = H - padT - padB, y = function (v) { return padT + ih - (v - sc.min) / (sc.max - sc.min) * ih; };
    sc.ticks.forEach(function (t) {
      svg.appendChild(sv('line', { class: t === 0 ? 'g-axis' : 'g-line', x1: padL, x2: W - padR, y1: y(t), y2: y(t) }));
      svg.appendChild(sv('text', { x: padL - 8, y: y(t) + 4, 'text-anchor': 'end' }, fa(t)));
    });
    var band = iw / Math.max(1, rows.length), groupW = Math.min(band * 0.72, 24 * ser.length + 4 * (ser.length - 1));
    var bw = Math.min(24, (groupW - 2 * (ser.length - 1)) / ser.length);
    var showVals = ser.length === 1 && rows.length <= (b.maxLabels || 14) && bw >= 14, valTxt = [];
    var xl = xLabels(rows, b.x), everyX = labelEvery(xl, iw);
    rows.forEach(function (r, i) {
      var cx = padL + band * i + band / 2, gx = cx - (bw * ser.length + 2 * (ser.length - 1)) / 2;
      ser.forEach(function (s, j) {
        var v = toNum(r[s.col]) || 0, y0 = y(Math.max(0, sc.min)), y1 = y(v), x = gx + j * (bw + 2);
        var p = sv('path', { class: 'm', d: barPath(x, Math.min(y0, y1), bw, Math.abs(y0 - y1), 4), fill: colorOf(j, s) });
        svg.appendChild(p);
        if (showVals && v !== 0) {
          var tv = sv('text', { class: 't-val', x: x + bw / 2, y: y1 - 6, 'text-anchor': 'middle' }, f(v));
          if (ln) { tv.setAttribute('stroke', '#fff'); tv.setAttribute('stroke-width', 3); tv.setAttribute('paint-order', 'stroke'); valTxt.push(tv); } else svg.appendChild(tv);
        }
      });
      var hit = sv('rect', { class: 'hit', x: padL + band * i, y: padT, width: band, height: ih }); hit.__aidbRow = r;
      bindTip(hit, function () { return fmt.text(r[b.x]); }, function () {
        var tt = ser.map(function (s, j) { return { label: s.label, value: fmt.full(s.fmt || b.fmt)(r[s.col]), color: colorOf(j, s) }; });
        if (ln && toNum(r[ln.col]) !== null) tt.push({ label: ln.label, value: fmt.full(ln.fmt || 'dec1')(r[ln.col]), color: lnColor });
        return tt.concat(extraTips(b, r));
      });
      svg.appendChild(hit);
      if (i % everyX === 0) svg.appendChild(sv('text', { x: cx, y: H - padB + 18, 'text-anchor': 'middle' }, trunc(xl[i], Math.max(6, Math.floor(band * everyX / 6.5)))));
    });
    if (ln) {
      var pts = [];
      rows.forEach(function (r, i) { var v = toNum(r[ln.col]); if (v !== null) pts.push([padL + band * i + band / 2, y(Math.max(v, sc.min))]); });
      if (pts.length > 1) {
        // đường cong mượt (Catmull-Rom -> Bezier), không chặn rê chuột của cột
        var d = 'M' + pts[0][0] + ',' + pts[0][1];
        for (var k = 0; k < pts.length - 1; k++) {
          var p0 = pts[k - 1] || pts[k], p1 = pts[k], p2 = pts[k + 1], p3 = pts[k + 2] || p2;
          d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6) + ',' + (p1[1] + (p2[1] - p0[1]) / 6) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6) + ',' + (p2[1] - (p3[1] - p1[1]) / 6) + ' ' + p2[0] + ',' + p2[1];
        }
        svg.appendChild(sv('path', { d: d, fill: 'none', stroke: lnColor, 'stroke-width': 2, 'stroke-linejoin': 'round', 'pointer-events': 'none' }));
      }
      pts.forEach(function (p) { svg.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 4, fill: lnColor, stroke: '#fff', 'stroke-width': 2, 'pointer-events': 'none' })); });
      valTxt.forEach(function (t) { t.setAttribute('pointer-events', 'none'); svg.appendChild(t); }); // số trên cột nằm trên đường
    }
    host.appendChild(svg);
  };

  // Thanh ngang xếp hạng
  VIZ.hbar = function (host, rows, b) {
    var ser = seriesOf(b), s = ser[0], f = fmt.get(s.fmt || b.fmt), ff = fmt.full(s.fmt || b.fmt);
    var lim = b.limit || 12, data = rows.slice(0, lim);
    var W = Math.max(280, host.clientWidth || 600), rowH = 30, padT = 4;
    var labelW = Math.min(Math.max.apply(null, data.map(function (r) { return textWidth(r[b.label], 12.5); }).concat([60])) + 8, W * 0.42);
    var valW = 70, H = padT + data.length * rowH + 4;
    var max = b.max || Math.max.apply(null, data.map(function (r) { return toNum(r[s.col]) || 0; }).concat([0])) || 1;
    var svg = sv('svg', { class: 'aidb-chart', viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': b.title || '' });
    var bx = labelW, bwMax = W - labelW - valW;
    data.forEach(function (r, i) {
      var v = toNum(r[s.col]) || 0, y = padT + i * rowH, w = Math.max(0, bwMax * v / max);
      var lab = sv('text', { class: 't-lbl', x: 0, y: y + rowH / 2 + 4 }, trunc(r[b.label], Math.floor(labelW / 7)));
      svg.appendChild(lab);
      svg.appendChild(sv('rect', { x: bx, y: y + 9, width: bwMax, height: 12, rx: 6, fill: '#f1f4f8' }));
      var c = b.statusOf ? STATUS[b.statusOf(r)] || colorOf(0, s) : colorOf(0, s);
      if (w > 0) svg.appendChild(sv('path', { class: 'm', d: barPath(bx, y + 9, w, 12, 4, 'h'), fill: c }));
      svg.appendChild(sv('text', { class: 't-val', x: W, y: y + rowH / 2 + 4, 'text-anchor': 'end' }, f(v)));
      var hit = sv('rect', { class: 'hit', x: 0, y: y, width: W, height: rowH }); hit.__aidbRow = r;
      bindTip(hit, function () { return fmt.text(r[b.label]); }, function () {
        return [{ label: s.label, value: ff(r[s.col]), color: c }].concat(extraTips(b, r));
      });
      svg.appendChild(hit);
    });
    host.appendChild(svg);
    if (rows.length > lim) host.appendChild(el('div', 'aidb-card-sub', 'Hiển thị ' + lim + '/' + rows.length + ' dòng — bấm biểu tượng bảng để xem đủ.'));
  };

  // Đường / vùng theo thời gian (crosshair)
  VIZ.line = function (host, rows, b, area) {
    var ser = seriesOf(b);
    legend(host, ser, 'line');
    var W = Math.max(280, host.clientWidth || 600), H = b.height || 250, padL = 50, padR = 14, padT = 16, padB = 32;
    var all = []; rows.forEach(function (r) { ser.forEach(function (s) { var v = toNum(r[s.col]); if (v !== null) all.push(v); }); });
    if (!all.length) all = [0];
    var sc = scaleY(Math.min.apply(null, all.concat([0])), Math.max.apply(null, all), 4);
    var fa = fmt.get(b.axisFmt || (ser[0].fmt === 'money' || b.fmt === 'money' ? 'money' : 'compact'));
    var svg = sv('svg', { class: 'aidb-chart', viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': b.title || '' });
    var iw = W - padL - padR, ih = H - padT - padB, n = rows.length;
    var x = function (i) { return padL + (n <= 1 ? iw / 2 : iw * i / (n - 1)); }, y = function (v) { return padT + ih - (v - sc.min) / (sc.max - sc.min) * ih; };
    sc.ticks.forEach(function (t) {
      svg.appendChild(sv('line', { class: t === 0 ? 'g-axis' : 'g-line', x1: padL, x2: W - padR, y1: y(t), y2: y(t) }));
      svg.appendChild(sv('text', { x: padL - 8, y: y(t) + 4, 'text-anchor': 'end' }, fa(t)));
    });
    var xl = xLabels(rows, b.x), everyX = labelEvery(xl, iw, 18);
    rows.forEach(function (r, i) { if (i % everyX === 0 && (n - 1 - i >= everyX || i === 0) || i === n - 1 && n > 1) svg.appendChild(sv('text', { x: x(i), y: H - padB + 18, 'text-anchor': i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle' }, trunc(xl[i], 12))); });
    ser.forEach(function (s, j) {
      var pts = []; rows.forEach(function (r, i) { var v = toNum(r[s.col]); if (v !== null) pts.push([x(i), y(v)]); });
      if (!pts.length) return;
      var d = pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('');
      if (area || b.area) svg.appendChild(sv('path', { d: d + 'L' + pts[pts.length - 1][0].toFixed(1) + ',' + y(Math.max(0, sc.min)) + 'L' + pts[0][0].toFixed(1) + ',' + y(Math.max(0, sc.min)) + 'Z', fill: colorOf(j, s), 'fill-opacity': ser.length > 1 ? 0.06 : 0.1 }));
      svg.appendChild(sv('path', { d: d, fill: 'none', stroke: colorOf(j, s), 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      var last = pts[pts.length - 1];
      svg.appendChild(sv('circle', { cx: last[0], cy: last[1], r: 4, fill: colorOf(j, s), stroke: '#fff', 'stroke-width': 2 }));
      if (pts.length < 40 && b.markers !== false && n <= 24) pts.forEach(function (p) { svg.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 2.5, fill: colorOf(j, s) })); });
    });
    // crosshair
    var xh = sv('line', { class: 'xh', y1: padT, y2: padT + ih, x1: -10, x2: -10 });
    svg.appendChild(xh);
    var hit = sv('rect', { class: 'hit', x: padL, y: padT, width: iw, height: ih });
    hit.addEventListener('pointermove', function (e) {
      var rc = svg.getBoundingClientRect(), px = (e.clientX - rc.left) * W / rc.width, i = n <= 1 ? 0 : Math.round((px - padL) / iw * (n - 1));
      i = Math.max(0, Math.min(n - 1, i)); var r = rows[i];
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i));
      showTip(e, fmt.text(r[b.x]), ser.map(function (s, j) { return { label: s.label, value: fmt.full(s.fmt || b.fmt)(r[s.col]), color: colorOf(j, s) }; }).concat(extraTips(b, r)));
    });
    hit.addEventListener('pointerleave', function () { hideTip(); xh.setAttribute('x1', -10); xh.setAttribute('x2', -10); });
    svg.appendChild(hit);
    host.appendChild(svg);
  };
  VIZ.area = function (host, rows, b) { VIZ.line(host, rows, b, true); };

  // Tỷ trọng: thanh phân đoạn cao + bảng chú giải (thay cho tròn khi > 2 phần)
  VIZ.seg = function (host, rows, b) {
    var lab = b.label, col = b.value, f = fmt.get(b.fmt), ff = fmt.full(b.fmt), maxSeg = b.maxSeg || 6;
    var data = rows.map(function (r) { return { n: r[lab], v: toNum(r[col]) || 0, r: r }; }).filter(function (d) { return d.v > 0; });
    if (b.sort !== false) data.sort(function (a, c) { return c.v - a.v; });
    if (data.length > maxSeg) {
      var rest = data.slice(maxSeg - 1), sum = rest.reduce(function (a, d) { return a + d.v; }, 0);
      data = data.slice(0, maxSeg - 1).concat([{ n: 'Khác (' + rest.length + ')', v: sum, r: null }]);
    }
    var total = data.reduce(function (a, d) { return a + d.v; }, 0) || 1;
    var bar = el('div', 'aidb-seg');
    data.forEach(function (d, i) {
      var c = (b.colors && b.colors[d.n]) || SERIES[i % SERIES.length], seg = el('div', DARK_TEXT_ON[c] ? 'dk' : null);
      seg.style.flex = String(d.v / total); seg.style.background = c;
      var share = d.v / total * 100;
      if (share >= 9) seg.textContent = fmt.pct(share, share >= 10 ? 0 : 1);
      bindTip(seg, function () { return fmt.text(d.n); }, function () { return [{ label: b.valueLabel || 'Giá trị', value: ff(d.v), color: c }, { label: 'Tỷ trọng', value: fmt.pct(share) }].concat(extraTips(b, d.r)); });
      bar.appendChild(seg); d.c = c; d.share = share;
    });
    host.appendChild(bar);
    var lst = el('div', 'aidb-seglist');
    data.forEach(function (d) {
      var n = el('div', 'n'), i = el('i'); i.style.background = d.c; n.appendChild(i); var sp = el('span', null, fmt.text(d.n)); sp.title = fmt.text(d.n); n.appendChild(sp);
      lst.appendChild(n); lst.appendChild(el('div', 'v', f(d.v))); lst.appendChild(el('div', 'p', fmt.pct(d.share)));
    });
    host.appendChild(lst);
  };

  // Vòng tròn (chỉ khi ≤ 5 phần) — tổng ở giữa
  VIZ.donut = function (host, rows, b) {
    var data = rows.map(function (r) { return { n: r[b.label], v: toNum(r[b.value]) || 0, r: r }; }).filter(function (d) { return d.v > 0; });
    if (data.length > 5) { VIZ.seg(host, rows, b); return; }
    var total = data.reduce(function (a, d) { return a + d.v; }, 0) || 1, f = fmt.get(b.fmt), ff = fmt.full(b.fmt);
    var wrap = el('div'); wrap.style.cssText = 'display:flex;align-items:center;gap:18px;flex-wrap:wrap';
    var S = 168, R = 74, r0 = 52, svg = sv('svg', { class: 'aidb-chart', viewBox: '0 0 ' + S + ' ' + S, width: S, height: S, role: 'img', 'aria-label': b.title || '' });
    svg.style.width = S + 'px'; svg.style.flex = '0 0 ' + S + 'px';
    var a0 = -Math.PI / 2, gap = data.length > 1 ? 0.025 : 0;
    data.forEach(function (d, i) {
      var a1 = a0 + d.v / total * Math.PI * 2, c = (b.colors && b.colors[d.n]) || SERIES[i % SERIES.length];
      var s0 = a0 + gap / 2, s1 = Math.max(s0 + 0.001, a1 - gap / 2), large = s1 - s0 > Math.PI ? 1 : 0, cx = S / 2, cy = S / 2;
      var p = function (rr, a) { return (cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2); };
      var dd = data.length === 1 ? 'M' + p(R, 0) + 'A' + R + ',' + R + ' 0 1 1 ' + p(R, Math.PI) + 'A' + R + ',' + R + ' 0 1 1 ' + p(R, 2 * Math.PI) + 'L' + p(r0, 2 * Math.PI) + 'A' + r0 + ',' + r0 + ' 0 1 0 ' + p(r0, Math.PI) + 'A' + r0 + ',' + r0 + ' 0 1 0 ' + p(r0, 0) + 'Z'
        : 'M' + p(R, s0) + 'A' + R + ',' + R + ' 0 ' + large + ' 1 ' + p(R, s1) + 'L' + p(r0, s1) + 'A' + r0 + ',' + r0 + ' 0 ' + large + ' 0 ' + p(r0, s0) + 'Z';
      var path = sv('path', { class: 'm', d: dd, fill: c }); svg.appendChild(path); d.c = c;
      bindTip(path, function () { return fmt.text(d.n); }, function () { return [{ label: b.valueLabel || 'Giá trị', value: ff(d.v), color: c }, { label: 'Tỷ trọng', value: fmt.pct(d.v / total * 100) }].concat(extraTips(b, d.r)); });
      a0 = a1;
    });
    svg.appendChild(sv('text', { x: S / 2, y: S / 2 + 2, 'text-anchor': 'middle', class: 't-val', style: 'font-size:18px' }, b.centerFmt ? b.centerFmt(total) : f(total)));
    svg.appendChild(sv('text', { x: S / 2, y: S / 2 + 20, 'text-anchor': 'middle' }, b.centerLabel || 'Tổng'));
    wrap.appendChild(svg);
    var lst = el('div', 'aidb-seglist'); lst.style.flex = '1 1 180px';
    data.forEach(function (d) {
      var n = el('div', 'n'), i = el('i'); i.style.background = d.c; n.appendChild(i); n.appendChild(el('span', null, fmt.text(d.n)));
      lst.appendChild(n); lst.appendChild(el('div', 'v', f(d.v))); lst.appendChild(el('div', 'p', fmt.pct(d.v / total * 100)));
    });
    wrap.appendChild(lst); host.appendChild(wrap);
  };

  // Thanh chồng ngang theo nhóm (2–6 chuỗi), có thể chuẩn hóa 100%
  VIZ.stacked = function (host, rows, b) {
    var ser = seriesOf(b), lim = b.limit || 14, data = rows.slice(0, lim);
    legend(host, ser, 'bar');
    var W = Math.max(280, host.clientWidth || 600), rowH = 32;
    var labelW = Math.min(Math.max.apply(null, data.map(function (r) { return textWidth(r[b.label], 12.5); }).concat([60])) + 8, W * 0.36);
    var valW = b.pct ? 8 : 70, H = data.length * rowH + 4, bwMax = W - labelW - valW;
    var tot = data.map(function (r) { return ser.reduce(function (a, s) { return a + (toNum(r[s.col]) || 0); }, 0); });
    var max = b.pct ? 1 : Math.max.apply(null, tot.concat([1]));
    var svg = sv('svg', { class: 'aidb-chart', viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': b.title || '' });
    var tf = fmt.get(b.fmt);
    data.forEach(function (r, i) {
      var y = i * rowH, x = labelW, T = tot[i] || 0;
      svg.appendChild(sv('text', { class: 't-lbl', x: 0, y: y + rowH / 2 + 4 }, trunc(r[b.label], Math.floor(labelW / 7))));
      ser.forEach(function (s, j) {
        var v = toNum(r[s.col]) || 0; if (v <= 0) return;
        var w = b.pct ? (T ? bwMax * v / T : 0) : bwMax * v / max; if (w < 0.5) return;
        var seg = sv('rect', { class: 'm', x: x, y: y + 7, width: Math.max(0, w - 2), height: 18, rx: 3, fill: colorOf(j, s) });
        svg.appendChild(seg); x += w;
      });
      if (!b.pct) svg.appendChild(sv('text', { class: 't-val', x: W, y: y + rowH / 2 + 4, 'text-anchor': 'end' }, tf(T)));
      var hit = sv('rect', { class: 'hit', x: 0, y: y, width: W, height: rowH }); hit.__aidbRow = r;
      bindTip(hit, function () { return fmt.text(r[b.label]); }, function () {
        return ser.map(function (s, j) { var v = toNum(r[s.col]) || 0; return { label: s.label, value: fmt.full(s.fmt || b.fmt)(v) + (T ? ' · ' + fmt.pct(v / T * 100) : ''), color: colorOf(j, s) }; })
          .concat([{ label: 'Tổng', value: fmt.full(b.fmt)(T) }]).concat(extraTips(b, r));
      });
      svg.appendChild(hit);
    });
    host.appendChild(svg);
  };

  // Danh sách tiến độ (% có màu trạng thái)
  VIZ.progress = function (host, rows, b) {
    var lim = b.limit || 12, wrap = el('div', 'aidb-prog');
    var th = b.thresholds || [50, 80]; // < th0: crit, < th1: warn, còn lại: good
    rows.slice(0, lim).forEach(function (r) {
      var p = toNum(r[b.value]); if (p === null) p = 0;
      var st = b.reverse ? (p > th[1] ? 'crit' : p > th[0] ? 'warn' : 'good') : (p < th[0] ? 'crit' : p < th[1] ? 'warn' : 'good');
      var row = el('div', 'aidb-prog-r'), n = el('div', 'n', fmt.text(r[b.label])); n.title = fmt.text(r[b.label]); row.__aidbRow = r;
      var bar = el('div', 'bar'), i = el('i'); i.style.width = Math.max(0, Math.min(100, p)) + '%'; i.style.background = b.neutral ? SERIES[0] : STATUS[st]; bar.appendChild(i);
      var v = el('div', 'v', fmt.pct(p, b.dec === undefined ? 1 : b.dec));
      if (b.sub) v.appendChild(el('small', null, b.sub(r)));
      row.appendChild(n); row.appendChild(bar); row.appendChild(v);
      bindTip(row, function () { return fmt.text(r[b.label]); }, function () { return [{ label: b.valueLabel || 'Tỷ lệ', value: fmt.pct(p, 2) }].concat(extraTips(b, r)); });
      wrap.appendChild(row);
    });
    host.appendChild(wrap);
    if (rows.length > lim) host.appendChild(el('div', 'aidb-card-sub', 'Hiển thị ' + lim + '/' + rows.length + ' dòng — bấm biểu tượng bảng để xem đủ.'));
  };

  // Phễu (các bước có thứ tự)
  VIZ.funnel = function (host, rows, b) {
    var f = fmt.get(b.fmt), first = toNum(rows[0] && rows[0][b.value]) || 1;
    var W = Math.max(280, host.clientWidth || 600), rowH = 42, labelW = Math.min(W * 0.34, 190), H = rows.length * rowH;
    var svg = sv('svg', { class: 'aidb-chart', viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': b.title || '' });
    var bwMax = W - labelW - 120, prev = null;
    rows.forEach(function (r, i) {
      var v = toNum(r[b.value]) || 0, w = Math.max(2, bwMax * v / first), y = i * rowH, c = ORDINAL[Math.min(ORDINAL.length - 1, i + (rows.length <= 4 ? 1 : 0))];
      svg.appendChild(sv('text', { class: 't-lbl', x: 0, y: y + rowH / 2 + 4 }, trunc(r[b.label], 28)));
      svg.appendChild(sv('rect', { class: 'm', x: labelW, y: y + 7, width: w, height: rowH - 14, rx: 4, fill: c }));
      svg.appendChild(sv('text', { class: 't-val', x: labelW + w + 8, y: y + rowH / 2 + 4 }, f(v)));
      if (prev !== null && prev > 0) svg.appendChild(sv('text', { x: W, y: y + rowH / 2 + 4, 'text-anchor': 'end' }, fmt.pct(v / prev * 100) + ' bước trước'));
      var hit = sv('rect', { class: 'hit', x: 0, y: y, width: W, height: rowH });
      bindTip(hit, function () { return fmt.text(r[b.label]); }, function () { return [{ label: 'Số lượng', value: fmt.full(b.fmt)(v), color: c }, { label: 'So với bước đầu', value: fmt.pct(v / first * 100) }]; });
      svg.appendChild(hit); prev = v;
    });
    host.appendChild(svg);
  };

  // Bảng (sắp xếp, thanh mini, chip trạng thái)
  VIZ.table = function (host, rows, b, opts) {
    var cols = b.columns || Object.keys(rows[0] || {}).map(function (k) { return { col: k, label: k }; });
    // trạng thái bảng (tìm / sắp xếp / trang / số dòng) giữ qua các lần vẽ lại cùng bộ dữ liệu
    var st = b.__tbl && b.__tbl.rows === rows ? b.__tbl : (b.__tbl = { rows: rows, q: '', sortCol: null, sortDir: -1, page: 1, size: (opts && opts.all) ? 20 : (b.limit || 10) });
    var maxOf = {};
    cols.forEach(function (c) { if (c.bar) maxOf[c.col] = Math.max.apply(null, rows.map(function (r) { return toNum(r[c.col]) || 0; }).concat([1])); });
    function cellText(r, c) { if (c.status) { var x = c.status(r); if (x) return x[1]; } return fmt.get(c.fmt || 'text')(r[c.col]); }
    var keys = rows.map(function (r) { return ddBoDau(cols.map(function (c) { return cellText(r, c); }).join(' ')); });
    var needTools = rows.length > Math.min(st.size, 10);
    var needPager = rows.length > (st.size0 || (st.size0 = st.size)) || st.size === 0; // vừa 1 trang mặc định → không cần phân trang
    // thanh công cụ: tìm trong bảng + số dòng
    var bar = null, inp = null, info = el('span', 'aidb-tinfo');
    if (needTools) {
      bar = el('div', 'aidb-tbar');
      var sw = el('label', 'aidb-tsearch');
      sw.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.6" y2="16.6"/></svg>';
      inp = el('input'); inp.type = 'search'; inp.placeholder = 'Tìm trong bảng…'; inp.value = st.q; inp.setAttribute('aria-label', 'Tìm trong bảng ' + (b.title || ''));
      var clr = el('button', 'aidb-tclear'); clr.type = 'button'; clr.setAttribute('aria-label', 'Xóa tìm kiếm'); clr.textContent = '×'; clr.hidden = !st.q;
      sw.appendChild(inp); sw.appendChild(clr); bar.appendChild(sw); bar.appendChild(info);
      var tm; inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { st.q = inp.value; st.page = 1; clr.hidden = !st.q; draw(); }, 120); });
      clr.addEventListener('click', function () { inp.value = ''; st.q = ''; st.page = 1; clr.hidden = true; draw(); inp.focus(); });
      host.appendChild(bar);
    }
    var tw = el('div', 'aidb-tw'), t = el('table', 'aidb-t'), thead = el('thead'), tbody = el('tbody'), trh = el('tr');
    if (b.rank) trh.appendChild(el('th', 'rk', '#'));
    var ths = [];
    cols.forEach(function (c) {
      var th = el('th', c.fmt && c.fmt !== 'text' ? 'num' : null), bt = el('button', 'aidb-th'); bt.type = 'button';
      bt.appendChild(el('span', null, c.label)); var ar = el('span', 's'); bt.appendChild(ar); th.appendChild(bt);
      bt.addEventListener('click', function () { if (st.sortCol === c.col) st.sortDir = -st.sortDir; else { st.sortCol = c.col; st.sortDir = c.fmt && c.fmt !== 'text' ? -1 : 1; } st.page = 1; draw(); });
      trh.appendChild(th); ths.push({ th: th, ar: ar, c: c });
    });
    thead.appendChild(trh); t.appendChild(thead); t.appendChild(tbody); tw.appendChild(t); host.appendChild(tw);
    var pager = el('div', 'aidb-pager'); host.appendChild(pager);
    function view() {
      var idx = rows.map(function (r, i) { return i; });
      var q = ddBoDau(st.q).trim();
      if (q) { // ưu tiên khớp cả cụm; không có dòng nào thì khớp từng từ
        var cum = idx.filter(function (i) { return keys[i].indexOf(q) >= 0; }), parts = q.split(/\s+/);
        idx = cum.length || parts.length < 2 ? cum : idx.filter(function (i) { return parts.every(function (p) { return keys[i].indexOf(p) >= 0; }); });
      }
      if (st.sortCol) {
        var sc = st.sortCol, sd = st.sortDir;
        idx.sort(function (a, c) {
          var x = toNum(rows[a][sc]), y = toNum(rows[c][sc]);
          if (x !== null && y !== null) return (x - y) * sd || a - c;
          if (x === null && y !== null) return 1; if (y === null && x !== null) return -1;
          return String(rows[a][sc] || '').localeCompare(String(rows[c][sc] || ''), 'vi') * sd || a - c;
        });
      }
      return idx;
    }
    function pageList(p, n) {
      if (n <= 7) return Array.from({ length: n }, function (_, i) { return i + 1; });
      var out = [1], a = Math.max(2, p - 1), z = Math.min(n - 1, p + 1);
      if (p <= 3) { a = 2; z = 4; } if (p >= n - 2) { a = n - 3; z = n - 1; }
      if (a > 2) out.push('…'); for (var i = a; i <= z; i++) out.push(i); if (z < n - 1) out.push('…'); out.push(n);
      return out;
    }
    function pbtn(label, pg, opt) {
      var bt = el('button', 'aidb-pg' + (opt && opt.cur ? ' is-cur' : '') + (opt && opt.ico ? ' ico' : '')); bt.type = 'button';
      bt.innerHTML = label; if (opt && opt.title) { bt.title = opt.title; bt.setAttribute('aria-label', opt.title); }
      if (opt && opt.cur) bt.setAttribute('aria-current', 'page');
      if (opt && opt.dis) bt.disabled = true; else bt.addEventListener('click', function () { st.page = pg; draw(); tw.scrollIntoView({ block: 'nearest' }); });
      return bt;
    }
    function draw() {
      var idx = view(), total = idx.length, size = st.size > 0 ? st.size : total || 1, pages = Math.max(1, Math.ceil(total / size));
      if (st.page > pages) st.page = pages; if (st.page < 1) st.page = 1;
      var from = (st.page - 1) * size, part = idx.slice(from, from + size);
      ths.forEach(function (x) {
        var on = st.sortCol === x.c.col; x.ar.textContent = on ? (st.sortDir > 0 ? '▲' : '▼') : '↕';
        x.th.classList.toggle('is-sort', on); x.th.setAttribute('aria-sort', on ? (st.sortDir > 0 ? 'ascending' : 'descending') : 'none');
      });
      tbody.textContent = '';
      if (!part.length) {
        var tr0 = el('tr'), td0 = el('td', 'aidb-tnone', st.q ? 'Không có dòng nào khớp “' + st.q + '”.' : 'Không có dữ liệu.');
        td0.colSpan = cols.length + (b.rank ? 1 : 0); tr0.appendChild(td0); tbody.appendChild(tr0);
      }
      part.forEach(function (ri, k) {
        var r = rows[ri], tr = el('tr'); tr.__aidbRow = r;
        if (b.rank) tr.appendChild(el('td', 'rk', String(from + k + 1)));
        cols.forEach(function (c) {
          var td = el('td', c.fmt && c.fmt !== 'text' ? 'num' : null);
          if (c.status) {
            var sx = c.status(r); if (sx) td.appendChild(el('span', 'aidb-chip ' + sx[0], sx[1])); else td.textContent = fmt.text(r[c.col]);
          } else {
            if (c.bar) { var mb = el('span', 'mb'); mb.style.width = Math.round(46 * (toNum(r[c.col]) || 0) / maxOf[c.col]) + 'px'; td.appendChild(mb); }
            td.appendChild(document.createTextNode(fmt.get(c.fmt || 'text')(r[c.col])));
          }
          if (c.title) td.title = fmt.text(r[c.title]);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      var shownTxt = total ? (fmt.num(from + 1) + '–' + fmt.num(from + part.length) + ' / ' + fmt.num(total) + ' dòng') : '0 dòng';
      if (st.q) shownTxt += ' (lọc từ ' + fmt.num(rows.length) + ')';
      info.textContent = shownTxt;
      pager.textContent = '';
      if (!needTools || !needPager) return;
      // số dòng / trang
      var ps = el('div', 'aidb-psize'), pl = el('span', null, 'Hiển thị'), psel = el('select'); psel.id = 'aidb-ps-' + Math.random().toString(36).slice(2, 8);
      var sizes = [10, 20, 50, 100]; if (st.size0 && sizes.indexOf(st.size0) < 0) sizes.push(st.size0); if (st.size && sizes.indexOf(st.size) < 0) sizes.push(st.size);
      sizes.sort(function (x, y) { return x - y; }).concat([0]).forEach(function (n, i, arr) {
        // bỏ cỡ lớn hơn hẳn số dòng (giữ cỡ nhỏ nhất ≥ số dòng)
        if (n && n > rows.length && arr.some(function (m) { return m && m < n && m >= rows.length; })) return;
        var o = el('option', null, n ? n + ' / trang' : 'Tất cả'); o.value = String(n); psel.appendChild(o);
      });
      psel.value = String(st.size); ps.appendChild(pl); ps.appendChild(psel); pager.appendChild(ps);
      psel.addEventListener('change', function () { st.size = parseInt(psel.value, 10) || 0; st.page = 1; draw(); });
      enhanceSelect(psel);
      pager.appendChild(el('span', 'aidb-pinfo', shownTxt));
      var nav = el('nav', 'aidb-pnav'); nav.setAttribute('aria-label', 'Phân trang');
      var L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
      var R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
      var LL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 18 5 12 11 6"/><polyline points="18 18 12 12 18 6"/></svg>';
      var RR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 18 12 12 6 6"/><polyline points="13 18 19 12 13 6"/></svg>';
      nav.appendChild(pbtn(LL, 1, { ico: 1, dis: st.page === 1, title: 'Trang đầu' }));
      nav.appendChild(pbtn(L, st.page - 1, { ico: 1, dis: st.page === 1, title: 'Trang trước' }));
      pageList(st.page, pages).forEach(function (pg) {
        if (pg === '…') nav.appendChild(el('span', 'aidb-pgap', '…'));
        else nav.appendChild(pbtn(String(pg), pg, { cur: pg === st.page, title: 'Trang ' + pg }));
      });
      nav.appendChild(pbtn(R, st.page + 1, { ico: 1, dis: st.page === pages, title: 'Trang sau' }));
      nav.appendChild(pbtn(RR, pages, { ico: 1, dis: st.page === pages, title: 'Trang cuối' }));
      pager.appendChild(nav);
      if (pages > 7) {
        var go = el('label', 'aidb-pgo'); go.appendChild(document.createTextNode('Đến trang'));
        var gi = el('input'); gi.type = 'number'; gi.min = '1'; gi.max = String(pages); gi.value = String(st.page); gi.setAttribute('aria-label', 'Đến trang');
        gi.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = parseInt(gi.value, 10); if (v >= 1 && v <= pages) { st.page = v; draw(); } } });
        gi.addEventListener('change', function () { var v = parseInt(gi.value, 10); if (v >= 1 && v <= pages && v !== st.page) { st.page = v; draw(); } });
        go.appendChild(gi); go.appendChild(el('span', null, '/ ' + fmt.num(pages))); pager.appendChild(go);
      }
    }
    draw();
  };
  AIDB.VIZ = VIZ;

  /* ---------------- ô KPI ---------------- */
  function renderKpis(grid, row0, b, holders) {
    var wrap = holders.wrap;
    wrap.textContent = '';
    (b.items || []).forEach(function (it, idx) {
      var row = it.khoi && holders.rowsBy ? ((holders.rowsBy[it.khoi] || [])[0] || null) : row0;
      var card = el('div', 'aidb-kpi' + (it.hero || (idx === 0 && b.hero !== false) ? ' is-hero' : ''));
      var top = el('div', 'aidb-kpi-top'), ic = el('div', 'aidb-kpi-ic'); ic.appendChild(icon(it.icon || 'chart'));
      var tn = typeof it.tone === 'function' ? (function () { try { return it.tone(row || {}); } catch (e) { return null; } })() : it.tone;
      if (tn && tn.length === 2) { ic.style.background = tn[0]; ic.style.color = tn[1]; }
      var lb = el('div', 'aidb-kpi-l', it.label); lb.title = it.label;
      top.appendChild(ic); top.appendChild(lb); card.appendChild(top);
      if (it.link) { var mk = nutMo(it.link, true); if (mk) { mk.classList.add('aidb-kpi-mo'); top.appendChild(mk); } }
      var body = el('div', 'aidb-kpi-b'); card.appendChild(body); // số chính: giữa ô
      var v = row ? row[it.col] : null, f = fmt.get(it.fmt), val = el('div', 'aidb-kpi-v');
      val.appendChild(document.createTextNode(row ? f(v) : '–'));
      if (it.unit) val.appendChild(el('small', null, it.unit));
      val.title = row ? fmt.full(it.fmt)(v) : '';
      body.appendChild(val);
      if (it.meter && row) {
        var p = toNum(row[it.meter]); var m = el('div', 'aidb-kpi-meter'), mi = el('i'); mi.style.width = Math.max(0, Math.min(100, p || 0)) + '%'; m.appendChild(mi); body.appendChild(m);
      }
      var foot = el('div', 'aidb-kpi-f'), dr = el('div', 'aidb-kpi-d');
      if (row && it.prev && row[it.prev] !== undefined && row[it.prev] !== null) {
        var cur = toNum(v), pv = toNum(row[it.prev]);
        // cách so sánh: chỉ số % → chênh lệch điểm %; điểm TB (dec*) → chênh lệch tuyệt đối; còn lại → % tăng/giảm
        var mode = it.deltaMode || (/^pct/.test(it.fmt || '') ? 'pp' : /^dec/.test(it.fmt || '') ? 'abs' : 'rel');
        if (cur !== null && pv !== null && (mode !== 'rel' || pv !== 0)) {
          var ch = mode === 'rel' ? (cur - pv) / Math.abs(pv) * 100 : cur - pv;
          var eps = mode === 'abs' ? 0.005 : 0.05, up = ch > eps, down = ch < -eps, good = it.better === 'down' ? down : up;
          // chỉ tô xanh / đỏ khi đã khai báo better ('up' = càng cao càng tốt, 'down' = càng thấp càng tốt); không khai báo → màu trung tính
          var cls = !up && !down ? 'flat' : (up ? 'up' : 'down') + (it.better === 'up' || it.better === 'down' ? (good ? '-good' : '-bad') : '');
          var txt = mode === 'rel' ? fmt.pct(Math.abs(ch), 1) : mode === 'pp' ? fmt.dec(Math.abs(ch), 1) + ' điểm %' : fmt.dec(Math.abs(ch), /dec1/.test(it.fmt) ? 1 : 2);
          var dl = el('span', 'aidb-delta ' + cls, (up ? '▲ ' : down ? '▼ ' : '') + txt);
          dl.title = 'Kỳ trước: ' + fmt.get(it.fmt)(pv);
          dr.appendChild(dl); dr.appendChild(el('span', null, it.prevLabel || 'so với kỳ trước')); foot.appendChild(dr);
        }
      }
      if (row && it.sub) { var s = typeof it.sub === 'function' ? it.sub(row, fmt) : it.sub; if (s) { var se = el('div', 'aidb-kpi-s', s); se.title = s; foot.appendChild(se); } }
      card.appendChild(foot); // luôn có chân ô (kể cả trống) để số các ô cùng hàng thẳng nhau
      if (it.def || b.def) {
        card.style.cursor = 'help';
        card.addEventListener('click', function (e) { e.stopPropagation(); showPop(card, it.label, [it.def || b.def], b.nguon ? 'Nguồn: ' + b.nguon : ''); });
      }
      wrap.appendChild(card);
    });
  }

  /* ---------------- xuất Excel .xlsx (tự dựng, không cần thư viện) ----------------
     Mỗi khối = 1 trang tính: tiêu đề, phạm vi lọc, thời điểm xuất, nguồn; dòng tiêu đề nền xanh đậm,
     định dạng số theo cột, dòng xen màu, cố định dòng tiêu đề, bộ lọc cột, in ngang vừa 1 trang bề ngang. */
  var XL = (function () {
    var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    var enc = new TextEncoder();
    function zip(files) {
      var parts = [], central = [], off = 0, d = new Date();
      var dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
      files.forEach(function (f) {
        var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
        var h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
        h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
        h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
        parts.push(h.buffer, name, data);
        var c = new DataView(new ArrayBuffer(46));
        c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
        c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
        c.setUint16(28, name.length, true); c.setUint32(42, off, true);
        central.push(c.buffer, name);
        off += 30 + name.length + data.length;
      });
      var csize = central.reduce(function (a, x) { return a + (x.byteLength !== undefined ? x.byteLength : x.length); }, 0);
      var e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
      return new Blob(parts.concat(central, [e.buffer]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
    function x(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function col(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
    // kiểu ô: 1 tiêu đề, 2 dòng phụ, 3 đầu cột, 4..9 dữ liệu (chữ, số nguyên, 2 số lẻ, 1 số lẻ, %, tiền), 10..15 = dòng xen màu, 16 tên nhóm, 17 chú thích
    var ST = { title: 1, meta: 2, head: 3, text: 4, int: 5, dec2: 6, dec1: 7, pct: 8, money: 9, group: 16, note: 17 };
    var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.0"/><numFmt numFmtId="165" formatCode="#,##0.0&quot;%&quot;"/></numFmts>'
      + '<fonts count="6">'
      + '<font><sz val="11"/><color rgb="FF0F1B2D"/><name val="Calibri"/><family val="2"/></font>'
      + '<font><b/><sz val="15"/><color rgb="FF14375F"/><name val="Calibri"/><family val="2"/></font>'
      + '<font><sz val="10"/><color rgb="FF5B6576"/><name val="Calibri"/><family val="2"/></font>'
      + '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>'
      + '<font><b/><sz val="12"/><color rgb="FF14375F"/><name val="Calibri"/><family val="2"/></font>'
      + '<font><i/><sz val="10"/><color rgb="FF8A93A3"/><name val="Calibri"/><family val="2"/></font>'
      + '</fonts>'
      + '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
      + '<fill><patternFill patternType="solid"><fgColor rgb="FF14375F"/><bgColor indexed="64"/></patternFill></fill>'
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFF4F7FB"/><bgColor indexed="64"/></patternFill></fill>'
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFE8F1FD"/><bgColor indexed="64"/></patternFill></fill></fills>'
      + '<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border>'
      + '<border><left style="thin"><color rgb="FFDDE2EA"/></left><right style="thin"><color rgb="FFDDE2EA"/></right><top style="thin"><color rgb="FFDDE2EA"/></top><bottom style="thin"><color rgb="FFDDE2EA"/></bottom><diagonal/></border>'
      + '<border><left/><right/><top/><bottom style="medium"><color rgb="FF14375F"/></bottom><diagonal/></border></borders>'
      + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      + '<cellXfs count="18">'
      + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
      + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
      + '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
      + '<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
      + [0, 3].map(function (fill) {
          return ['0', '3', '4', '164', '165', '3'].map(function (nf, k) {
            return '<xf numFmtId="' + nf + '" fontId="0" fillId="' + fill + '" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyFill="' + (fill ? 1 : 0) + '" applyAlignment="1"><alignment vertical="center"' + (k === 0 ? ' wrapText="1"' : '') + '/></xf>';
          }).join('');
        }).join('')
      + '<xf numFmtId="0" fontId="4" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1"/>'
      + '<xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'
      + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    function sheetXml(sh) {
      var o = [], rows = sh.rows, maxC = 0;
      rows.forEach(function (r) { if (r && r.length > maxC) maxC = r.length; });
      o.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">');
      o.push('<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
      o.push('<sheetViews><sheetView workbookViewId="0" showGridLines="0"' + (sh.active ? ' tabSelected="1"' : '') + '>');
      if (sh.freeze) o.push('<pane ySplit="' + sh.freeze + '" topLeftCell="A' + (sh.freeze + 1) + '" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A' + (sh.freeze + 1) + '" sqref="A' + (sh.freeze + 1) + '"/>');
      o.push('</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/>');
      if (sh.widths && sh.widths.length) { o.push('<cols>'); sh.widths.forEach(function (w, i) { o.push('<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w.toFixed(1) + '" customWidth="1"/>'); }); o.push('</cols>'); }
      o.push('<sheetData>');
      rows.forEach(function (r, ri) {
        if (!r) return;
        var ht = sh.heights && sh.heights[ri];
        o.push('<row r="' + (ri + 1) + '"' + (ht ? ' ht="' + ht + '" customHeight="1"' : '') + '>');
        r.forEach(function (c, ci) {
          if (c === null || c === undefined) return;
          var ref = col(ci) + (ri + 1), st = c.s ? ' s="' + c.s + '"' : '';
          if (typeof c.v === 'number' && isFinite(c.v)) o.push('<c r="' + ref + '"' + st + '><v>' + c.v + '</v></c>');
          else if (c.v === null || c.v === undefined || c.v === '') o.push('<c r="' + ref + '"' + st + '/>');
          else o.push('<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + x(c.v) + '</t></is></c>');
        });
        o.push('</row>');
      });
      o.push('</sheetData>');
      if (sh.filter) o.push('<autoFilter ref="' + sh.filter + '"/>');
      if (sh.merges && sh.merges.length) { o.push('<mergeCells count="' + sh.merges.length + '">'); sh.merges.forEach(function (m) { o.push('<mergeCell ref="' + m + '"/>'); }); o.push('</mergeCells>'); }
      o.push('<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>');
      o.push('<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>');
      o.push('<headerFooter><oddFooter>&amp;L&amp;8' + x(sh.footer || '') + '&amp;R&amp;8Trang &amp;P / &amp;N</oddFooter></headerFooter>');
      if (sh.chart) o.push('<drawing r:id="rId1"/>');
      o.push('</worksheet>');
      return o.join('');
    }
    // ---- biểu đồ Excel thật (DrawingML), tham chiếu ô của chính trang tính ----
    var NS_C = 'http://schemas.openxmlformats.org/drawingml/2006/chart', NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    function hex(c) { return String(c || '#257de0').replace('#', '').toUpperCase(); }
    function fill(c) { return '<a:solidFill><a:srgbClr val="' + hex(c) + '"/></a:solidFill>'; }
    function txt(sz, c, b) { return '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="' + sz + '"' + (b ? ' b="1"' : '') + '>' + fill(c) + '<a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="vi-VN"/></a:p></c:txPr>'; }
    function chartXml(ch, sheetName) {
      var q = "'" + String(sheetName).replace(/'/g, "''") + "'!";
      function ref(c, r1, r2) { return x(q + '$' + col(c) + '$' + r1 + (r2 ? ':$' + col(c) + '$' + r2 : '')); }
      var t = ch.type, horiz = ch.barDir === 'bar', pie = t === 'doughnut';
      function dl(on, opt) {
        if (!on) return '<c:dLbls><c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>';
        var an = (opt && opt.hide || []).map(function (k) { return '<c:dLbl><c:idx val="' + k + '"/><c:delete val="1"/></c:dLbl>'; }).join('');
        return '<c:dLbls>' + an + (opt && opt.nf ? '<c:numFmt formatCode="' + x(opt.nf) + '" sourceLinked="0"/>' : '') + '<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>' + txt(900, opt && opt.white ? '#FFFFFF' : '#0F1B2D', true) + (opt && opt.pos ? '<c:dLblPos val="' + opt.pos + '"/>' : '')
          + '<c:showLegendKey val="0"/><c:showVal val="' + (opt && opt.pct ? 0 : 1) + '"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="' + (opt && opt.pct ? 1 : 0) + '"/><c:showBubbleSize val="0"/></c:dLbls>'; // vòng tròn: không dLblPos / showLeaderLines (Excel báo hỏng file)
      }
      var sers = ch.ser.map(function (sr, i) {
        var o = '<c:ser><c:idx val="' + i + '"/><c:order val="' + i + '"/><c:tx><c:strRef><c:f>' + ref(sr.name.c, sr.name.r) + '</c:f></c:strRef></c:tx>';
        if (t === 'line') o += '<c:spPr><a:ln w="28575" cap="rnd">' + fill(sr.color) + '<a:round/></a:ln></c:spPr><c:marker><c:symbol val="' + (ch.markers ? 'circle' : 'none') + '"/>' + (ch.markers ? '<c:size val="5"/><c:spPr>' + fill(sr.color) + '<a:ln w="9525"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr>' : '') + '</c:marker>';
        else if (t === 'area') o += '<c:spPr><a:solidFill><a:srgbClr val="' + hex(sr.color) + '"><a:alpha val="35000"/></a:srgbClr></a:solidFill><a:ln w="22225">' + fill(sr.color) + '</a:ln></c:spPr>';
        else if (pie) o += '<c:spPr><a:ln w="19050"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr>';
        else o += '<c:spPr>' + fill(sr.color) + '</c:spPr><c:invertIfNegative val="0"/>';
        (sr.pts || []).forEach(function (pc, k) {
          if (!pc) return;
          o += '<c:dPt><c:idx val="' + k + '"/>' + (pie ? '<c:bubble3D val="0"/>' : '<c:invertIfNegative val="0"/><c:bubble3D val="0"/>') + '<c:spPr>' + fill(pc) + (pie ? '<a:ln w="19050"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln>' : '') + '</c:spPr></c:dPt>';
        });
        o += dl(ch.labels, pie ? { pct: true, white: true, hide: sr.hide } : t === 'bar' ? { pos: ch.grouping === 'clustered' ? 'outEnd' : 'ctr', white: ch.grouping !== 'clustered', nf: ch.lblFmt } : null);
        o += '<c:cat><c:strRef><c:f>' + ref(ch.cat.c, ch.cat.r1, ch.cat.r2) + '</c:f></c:strRef></c:cat><c:val><c:numRef><c:f>' + ref(sr.c, ch.cat.r1, ch.cat.r2) + '</c:f></c:numRef></c:val>';
        if (t === 'line') o += '<c:smooth val="0"/>';
        return o + '</c:ser>';
      }).join('');
      var plot;
      if (t === 'bar') plot = '<c:barChart><c:barDir val="' + ch.barDir + '"/><c:grouping val="' + ch.grouping + '"/><c:varyColors val="0"/>' + sers + '<c:gapWidth val="' + (ch.gap || 60) + '"/>' + (ch.grouping !== 'clustered' ? '<c:overlap val="100"/>' : ch.ser.length > 1 ? '<c:overlap val="-8"/>' : '') + '<c:axId val="5001"/><c:axId val="5002"/></c:barChart>';
      else if (t === 'line') plot = '<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>' + sers + '<c:marker val="1"/><c:axId val="5001"/><c:axId val="5002"/></c:lineChart>';
      else if (t === 'area') plot = '<c:areaChart><c:grouping val="standard"/><c:varyColors val="0"/>' + sers + '<c:axId val="5001"/><c:axId val="5002"/></c:areaChart>';
      else plot = '<c:doughnutChart><c:varyColors val="1"/>' + sers + '<c:firstSliceAng val="0"/><c:holeSize val="58"/></c:doughnutChart>';
      var axes = '';
      if (!pie) {
        var ln = '<c:spPr><a:ln w="9525"><a:solidFill><a:srgbClr val="C9D0DB"/></a:solidFill></a:ln></c:spPr>';
        axes = '<c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="' + (horiz ? 'maxMin' : 'minMax') + '"/></c:scaling><c:delete val="0"/><c:axPos val="' + (horiz ? 'l' : 'b') + '"/>'
          + '<c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/>' + ln + txt(900, '#3B4556')
          + '<c:crossAx val="5002"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/>' + (ch.skip ? '<c:tickLblSkip val="' + ch.skip + '"/>' : '') + '<c:noMultiLvlLbl val="0"/></c:catAx>'
          + '<c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/>' + (ch.max ? '<c:max val="' + ch.max + '"/>' : '') + (ch.min !== undefined ? '<c:min val="' + ch.min + '"/>' : '') + '</c:scaling><c:delete val="' + (ch.noValAx ? 1 : 0) + '"/><c:axPos val="' + (horiz ? 'b' : 'l') + '"/>'
          + (ch.noValAx ? '' : '<c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E6E9EF"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>')
          + (ch.axFmt ? '<c:numFmt formatCode="' + x(ch.axFmt) + '" sourceLinked="0"/>' : '<c:numFmt formatCode="#,##0" sourceLinked="1"/>') + '<c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>' + txt(900, '#5B6576')
          + '<c:crossAx val="5001"/><c:crosses val="' + (horiz ? 'max' : 'autoZero') + '"/><c:crossBetween val="between"/></c:valAx>';
      }
      var legend = ch.ser.length > 1 || pie ? '<c:legend><c:legendPos val="' + (pie ? 'r' : 'b') + '"/><c:overlay val="0"/>' + txt(900, '#3B4556') + '</c:legend>' : '';
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="' + NS_C + '" xmlns:a="' + NS_A + '" xmlns:r="' + NS_R + '"><c:roundedCorners val="0"/><c:chart>'
        + '<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200" b="1"/></a:pPr><a:r><a:rPr lang="vi-VN" sz="1200" b="1">' + fill('#14375F') + '<a:latin typeface="Calibri"/></a:rPr><a:t>' + x(ch.title) + '</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>'
        + '<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>' + plot + axes + '<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>' + legend + '<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart>'
        + '<c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="DDE2EA"/></a:solidFill></a:ln></c:spPr>' + txt(900, '#3B4556')
        + '<c:printSettings><c:headerFooter/><c:pageMargins b="0.75" l="0.7" r="0.7" t="0.75" header="0.3" footer="0.3"/><c:pageSetup orientation="landscape"/></c:printSettings></c:chartSpace>';
    }
    function drawingXml(ch) {
      var a = ch.anchor;
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="' + NS_A + '">'
        + '<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>' + a.c0 + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + a.r0 + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>'
        + '<xdr:to><xdr:col>' + a.c1 + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + a.r1 + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>'
        + '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="' + x('Biểu đồ: ' + ch.title).slice(0, 120) + '"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>'
        + '<a:graphic><a:graphicData uri="' + NS_C + '"><c:chart xmlns:c="' + NS_C + '" xmlns:r="' + NS_R + '" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>';
    }
    function tenSheet(t, used) {
      var n = String(t || 'Trang').replace(/[\[\]:*?\/\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 31) || 'Trang', k = 2, base = n;
      while (used[n.toLowerCase()]) { var suf = ' (' + (k++) + ')'; n = base.slice(0, 31 - suf.length) + suf; }
      used[n.toLowerCase()] = 1; return n;
    }
    function book(sheets, title) {
      var used = {}, names = sheets.map(function (s) { return tenSheet(s.name, used); });
      var files = [];
      files.push({ name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' + (s.chart ? '<Override PartName="/xl/drawings/drawing' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/><Override PartName="/xl/charts/chart' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>' : ''); }).join('') + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>' });
      files.push({ name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>' });
      var iso = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
      files.push({ name: 'docProps/core.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + x(title || '') + '</dc:title><dc:creator>Hệ thống quản lý đào tạo</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + iso + '</dcterms:created></cp:coreProperties>' });
      files.push({ name: 'docProps/app.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Excel</Application></Properties>' });
      files.push({ name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>' + names.map(function (n, i) { return '<sheet name="' + x(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><definedNames>' + sheets.map(function (s, i) { return s.filter ? '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">\'' + x(names[i]).replace(/'/g, "''") + '\'!' + s.filter.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2') + '</definedName>' : ''; }).join('') + '</definedNames></workbook>' });
      files.push({ name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
      files.push({ name: 'xl/styles.xml', data: STYLES });
      sheets.forEach(function (s, i) {
        s.active = i === 0; files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s) });
        if (!s.chart) return;
        var R = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
        files.push({ name: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels', data: R + 'drawing" Target="../drawings/drawing' + (i + 1) + '.xml"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing' + (i + 1) + '.xml', data: drawingXml(s.chart) });
        files.push({ name: 'xl/drawings/_rels/drawing' + (i + 1) + '.xml.rels', data: R + 'chart" Target="../charts/chart' + (i + 1) + '.xml"/></Relationships>' });
        files.push({ name: 'xl/charts/chart' + (i + 1) + '.xml', data: chartXml(s.chart, names[i]) });
      });
      return zip(files);
    }
    return { book: book, col: col, ST: ST };
  })();
  function xlKieu(f) {
    if (f === 'text') return 'text';
    if (f === 'pct' || f === 'pct0') return 'pct';
    if (f === 'money' || f === 'moneyFull') return 'money';
    if (f === 'dec' || f === 'dec2') return 'dec2';
    if (f === 'dec1') return 'dec1';
    if (typeof f === 'function') return 'fn';
    return 'int';
  }
  function xlDoRong(s) { s = String(s == null ? '' : s); return s.split('\n').reduce(function (m, l) { return Math.max(m, l.length); }, 0); }
  // dựng 1 trang tính từ 1 bảng (cột + dòng)
  function xlSheet(name, title, metaLines, cols, rows, opt) {
    opt = opt || {};
    var ST = XL.ST, nc = cols.length + (opt.rank ? 1 : 0), out = [], merges = [], heights = {};
    var last = XL.col(Math.max(0, nc - 1));
    out.push([{ v: title, s: ST.title }]); heights[0] = 26; merges.push('A1:' + last + '1');
    metaLines.forEach(function (m) { if (m) { out.push([{ v: m, s: ST.meta }]); merges.push('A' + out.length + ':' + last + out.length); } });
    out.push(null);
    var hr = out.length, head = [], widths = [];
    if (opt.rank) { head.push({ v: 'STT', s: ST.head }); widths.push(6); }
    cols.forEach(function (c) {
      var k = xlKieu(c.fmt), lb = c.label + (k === 'money' && !/đồng|\(đ\)/i.test(c.label) ? ' (đồng)' : '');
      head.push({ v: lb, s: ST.head }); widths.push(Math.max(10, Math.min(28, xlDoRong(lb) * 0.9 + 3)));
    });
    out.push(head); heights[hr] = 32;
    rows.forEach(function (r, ri) {
      var z = ri % 2 ? 6 : 0, line = [];
      if (opt.rank) line.push({ v: ri + 1, s: ST.int + z });
      cols.forEach(function (c, ci) {
        var k = xlKieu(c.fmtOf ? c.fmtOf(r) : c.fmt), v = r[c.col], cell;
        if (c.status) { var sx = null; try { sx = c.status(r); } catch (e) { } if (sx) { k = 'text'; v = sx[1]; } }
        if (k === 'fn') { var n0 = toNum(v); if (n0 !== null && typeof v === 'number') { k = 'dec2'; } else { k = 'text'; try { v = c.fmt(v, r); } catch (e) { } } }
        if (k !== 'text') { var n = toNum(v); if (n === null) cell = { v: v === null || v === undefined ? '' : String(v), s: ST.text + z }; else { if (k === 'int' && Math.abs(n - Math.round(n)) > 1e-9) k = Math.abs(n * 10 - Math.round(n * 10)) < 1e-9 ? 'dec1' : 'dec2'; cell = { v: n, s: ST[k] + z }; } }
        else cell = { v: v === null || v === undefined ? '' : String(v), s: ST.text + z };
        line.push(cell);
        var w = k === 'text' ? xlDoRong(cell.v) * 1.05 + 2 : String(typeof cell.v === 'number' ? Math.round(cell.v) : cell.v).length * 1.35 + 4;
        var wi = ci + (opt.rank ? 1 : 0); widths[wi] = Math.max(widths[wi], Math.min(k === 'text' ? 60 : 22, w));
      });
      out.push(line);
    });
    if (opt.note) { out.push(null); out.push([{ v: opt.note, s: ST.note }]); merges.push('A' + out.length + ':' + last + out.length); heights[out.length - 1] = Math.min(90, 16 * Math.ceil(xlDoRong(opt.note) / Math.max(40, widths.reduce(function (a, b) { return a + b; }, 0)))); }
    var hs = []; Object.keys(heights).forEach(function (k) { hs[k] = heights[k]; });
    return { name: name, rows: out, widths: widths, heights: hs, merges: merges, freeze: hr + 1, filter: rows.length ? 'A' + (hr + 1) + ':' + XL.col(nc - 1) + (hr + 1 + rows.length) : '', footer: opt.footer || title };
  }
  function xlTai(blob, name) {
    var a = document.createElement('a'), d = new Date(), p2 = function (n) { return String(n).padStart(2, '0'); };
    var stamp = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '_' + p2(d.getHours()) + p2(d.getMinutes());
    var fn = String(name || 'Tong quan').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 70) || 'TongQuan';
    a.href = URL.createObjectURL(blob); a.download = fn + '_' + stamp + '.xlsx';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  AIDB.XL = XL;
  function colsForTable(b, rows) {
    if (b.columns) return b.columns;
    var cols = [], seen = {};
    function add(col, label, f) { if (col && !seen[col]) { seen[col] = 1; cols.push({ col: col, label: label || col, fmt: f }); } }
    add(b.x || b.label, b.xLabel || b.labelText || 'Nhóm', 'text');
    seriesOf(b).forEach(function (s) { add(s.col, s.label, s.fmt || b.fmt); });
    (b.tipCols || []).forEach(function (t) { add(t.col, t.label, t.fmt); });
    (b.items || []).forEach(function (it) { add(it.col, it.label, it.fmt); if (it.prev) add(it.prev, it.label + ' (kỳ trước)', it.fmt); });
    Object.keys(rows[0] || {}).forEach(function (k) { if (!seen[k] && !/_ID$|^ID$/.test(k)) { add(k, k, typeof rows[0][k] === 'number' ? 'dec2' : 'text'); cols[cols.length - 1].extra = true; } });
    return cols;
  }

  /* ---------------- mở chức năng gốc (trong menu của vai trò đang chọn) ----------------
     link = đường dẫn DUONGDANFILE (vd '/modules/kehoachdangky/html/donlop.html') hoặc mảng nhiều đường dẫn thay thế,
     hoặc { file: ..., nhan: 'chữ trên nút' }. Vai trò đang chọn không có chức năng đó → không hiện nút. */
  function timChucNang(link) {
    var sys = window.edu && window.edu.system, ds = (sys && sys.dtChucNang) || [];
    var files = [].concat((link && link.file) || link || []);
    for (var i = 0; i < files.length; i++) {
      var f = String(files[i]).toLowerCase();
      for (var j = 0; j < ds.length; j++) { var x = ds[j]; if (String(x.DUONGDANFILE || '').toLowerCase() === f || String(x.DUONGDANHIENTHI || '').toLowerCase() === f) return x; }
    }
    return null;
  }
  function moChucNang(cn) {
    hideTip();
    var a = document.getElementById('chucnang' + cn.ID);
    if (a && a.click) { a.click(); return; }
    var sys = window.edu.system; sys.initMain('#' + (cn.ID + (sys.appId || '')).toLowerCase(), cn.DUONGDANFILE, cn.ID);
  }
  function nutMo(link, nho) {
    var cn = link && timChucNang(link); if (!cn) return null;
    var bt = el('button', nho ? 'aidb-mo is-ic' : 'aidb-mo'); bt.type = 'button';
    var t = 'Mở màn "' + (cn.TENCHUCNANG || 'xử lý') + '"'; bt.title = t; bt.setAttribute('aria-label', t);
    bt.appendChild(icon('open')); if (!nho) bt.appendChild(el('span', null, (link && link.nhan) || 'Mở màn xử lý'));
    bt.addEventListener('click', function (e) { e.stopPropagation(); moChucNang(cn); });
    return bt;
  }
  AIDB.timChucNang = timChucNang;
  // thông báo nhỏ góc dưới (vd sau khi bấm khoa trên biểu đồ)
  var baoEl = null, baoT = null;
  function bao(text) {
    if (!baoEl || !baoEl.isConnected) { baoEl = el('div', 'aidb-bao'); baoEl.setAttribute('role', 'status'); document.body.appendChild(baoEl); }
    baoEl.textContent = ''; baoEl.appendChild(icon('filter')); baoEl.appendChild(el('span', null, text)); baoEl.classList.add('on');
    clearTimeout(baoT); baoT = setTimeout(function () { baoEl.classList.remove('on'); }, 4500);
  }
  function chuanTen(t) { return ddBoDau(t).replace(/^(khoa|phong|vien|trung tam|bo mon)\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

  /* ---------------- dựng dashboard ---------------- */
  function Dash(spec, host, ctx) {
    this.spec = spec; this.host = host; this.ctx = ctx || {}; this.filters = {}; this.blocks = []; this.seq = 0;
  }
  Dash.prototype.build = function () {
    var me = this, spec = me.spec, ctx = me.ctx;
    var root = el('div', 'aidb'); root.setAttribute('data-aidb', spec.key);
    me.root = root;
    // băng tiêu đề
    var head = el('div', 'aidb-head'), hl = el('div', 'aidb-head-l');
    hl.appendChild(el('div', 'aidb-eyebrow', 'Tổng quan · ' + (ctx.roleName || spec.eyebrow || '')));
    hl.appendChild(el('h1', null, spec.title));
    var sub = el('div', 'aidb-sub');
    if (spec.subtitle) sub.appendChild(el('span', null, spec.subtitle));
    me.stampEl = el('span', 'aidb-live', 'Dữ liệu trực tiếp từ hệ thống');
    sub.appendChild(me.stampEl); hl.appendChild(sub); head.appendChild(hl);
    var hr = el('div', 'aidb-head-r');
    function hbtn(ic, text, fn) { var bt = el('button', 'aidb-hbtn'); bt.type = 'button'; bt.appendChild(icon(ic)); bt.appendChild(document.createTextNode(text)); bt.addEventListener('click', fn); hr.appendChild(bt); return bt; }
    hbtn('refresh', 'Làm mới', function () { me.loadAll(true); });
    me.xlBtn = hbtn('excel', 'Xuất Excel', function () { me.exportPage(); });
    hbtn('print', 'In / PDF', function () { me.loadPending().then(function () { setTimeout(function () { window.print(); }, 350); }); });
    if (ctx.onBack) hbtn('grid', 'Danh sách vai trò', ctx.onBack);
    head.appendChild(hr); root.appendChild(head);
    // bộ lọc
    me.filterBar = el('div', 'aidb-filters'); root.appendChild(me.filterBar);
    // thanh tiến độ tải (dính trên cùng khi cuộn): hiện khi còn khối đang tải
    me.taiEl = el('div', 'aidb-tai'); me.taiEl.setAttribute('role', 'status'); me.taiEl.setAttribute('aria-live', 'polite');
    var tr0 = el('div', 'aidb-tai-bar'); me.taiBar = el('i'); tr0.appendChild(me.taiBar);
    me.taiEl.appendChild(tr0); root.appendChild(me.taiEl);
    // các mục
    me.secs = [];
    // khối "Việc cần xử lý" đầu trang: gom các con số cần làm (spec.viec), chỉ hiện mục > 0
    if (spec.viec && spec.viec.length) {
      var vs = el('section', 'aidb-sec aidb-sec-viec'), vrec = { el: vs, idx: -1, seen: true, blocks: [] }; me.secs.push(vrec);
      var vg = el('div', 'aidb-grid'); vs.appendChild(vg);
      var vh = me.makeBlock(vg, { viz: 'viec', title: 'Việc cần xử lý', subtitle: 'Đang kiểm tra…', span: 12, items: spec.viec,
        def: 'Các con số cần xử lý lấy từ chỉ số của trang, theo bộ lọc đang chọn; chỉ hiện mục lớn hơn 0. Đỏ = cần làm ngay, vàng = cần rà soát. "Xem danh sách" cuộn tới bảng chi tiết trên trang; "Mở màn xử lý" sang chức năng gốc (chỉ hiện khi vai trò đang chọn có chức năng đó).' });
      vh.sec = vrec; vrec.blocks.push(vh); me.blocks.push(vh); root.appendChild(vs);
    }
    (spec.sections || []).forEach(function (sec, si) {
      var s = el('section', 'aidb-sec'); var secRec = { el: s, idx: si, seen: si === 0, blocks: [] }; me.secs.push(secRec);
      if (sec.title) {
        var sh = el('div', 'aidb-sec-h'); sh.appendChild(el('h2', null, sec.title)); if (sec.note) sh.appendChild(el('p', null, sec.note)); s.appendChild(sh);
        if (sec.loc) me.locMuc(secRec, sec.loc, sh);
      }
      var grid = el('div', 'aidb-grid'); s.appendChild(grid);
      (sec.blocks || []).forEach(function (b) { var h = me.makeBlock(grid, b); h.sec = secRec; secRec.blocks.push(h); me.blocks.push(h); });
      root.appendChild(s);
    });
    // tải dần: mục đầu tải ngay, các mục khác chỉ truy vấn khi cuộn tới gần (giảm tải CSDL khi nhiều người mở trang)
    if (spec.lazy !== false) {
      // kiểm tra theo vị trí (getBoundingClientRect) khi cuộn bất kỳ khung nào / đổi cỡ — chạy được cả khi khung cuộn lồng nhau
      var lt; me._onScroll = function () { clearTimeout(lt); lt = setTimeout(function () { me.checkLazy(); }, 120); };
      document.addEventListener('scroll', me._onScroll, true);
      me._lazyTimer = setInterval(function () { me.checkLazy(); }, 1500); // dự phòng khi trình duyệt không phát sự kiện cuộn
    } else me.secs.forEach(function (x) { x.seen = true; });
    var foot = el('div', 'aidb-foot', spec.footer || 'Số liệu lấy trực tiếp từ cơ sở dữ liệu của hệ thống quản lý đào tạo tại thời điểm xem. Bấm vào ô chỉ số hoặc biểu tượng ⓘ để xem cách tính.');
    root.appendChild(foot);
    me.host.textContent = ''; me.host.appendChild(root);
    var rt; me._onResize = function () { clearTimeout(rt); rt = setTimeout(function () { me.redraw(); me.checkLazy(); }, 180); };
    window.addEventListener('resize', me._onResize);
  };
  // khung chờ có hình dáng giống nội dung thật
  function skelKpi() {
    var k = el('div', 'aidb-kpi aidb-loading aidb-kpi-sk');
    var t = el('div', 'aidb-kpi-top'); t.appendChild(el('div', 'aidb-sk aidb-sk-ic')); t.appendChild(el('div', 'aidb-sk aidb-sk-l'));
    var bd = el('div', 'aidb-kpi-b'); bd.appendChild(el('div', 'aidb-sk aidb-sk-v'));
    var f = el('div', 'aidb-kpi-f'); f.appendChild(el('div', 'aidb-sk aidb-sk-d')); f.appendChild(el('div', 'aidb-sk aidb-sk-s'));
    k.appendChild(t); k.appendChild(bd); k.appendChild(f); return k;
  }
  function skelChart(viz) {
    var w = el('div', 'aidb-skel aidb-skel-' + (viz === 'hbar' || viz === 'progress' || viz === 'stacked' || viz === 'funnel' ? 'h' : viz === 'table' ? 't' : 'v'));
    var n = viz === 'table' ? 6 : 7, hs = [55, 80, 40, 95, 65, 75, 50];
    for (var i = 0; i < n; i++) { var x = el('i', 'aidb-sk'); if (viz !== 'table') x.style[w.className.indexOf('-h') > 0 ? 'width' : 'height'] = hs[i % hs.length] + '%'; w.appendChild(x); }
    return w;
  }
  Dash.prototype.makeBlock = function (grid, b) {
    var me = this, h = { b: b };
    if (b.viz === 'kpis') {
      h.wrap = el('div', 'aidb-kpis'); grid.appendChild(h.wrap);
      (b.items || []).forEach(function () { h.wrap.appendChild(skelKpi()); });
      return h;
    }
    var card = el('div', 'aidb-card aidb-span-' + (b.span || 6));
    var ch = el('div', 'aidb-card-h'), tt = el('div');
    tt.appendChild(el('h3', null, b.title)); h.subEl = el('p', 'aidb-card-sub', b.subtitle || ''); tt.appendChild(h.subEl);
    ch.appendChild(tt);
    var act = el('div', 'aidb-card-act');
    function ib(ic, label, fn) { var bt = el('button', 'aidb-ib'); bt.type = 'button'; bt.title = label; bt.setAttribute('aria-label', label); bt.appendChild(icon(ic)); bt.addEventListener('click', function (e) { e.stopPropagation(); fn(bt); }); act.appendChild(bt); return bt; }
    if (b.def || b.nguon) ib('info', 'Cách tính', function (bt) { showPop(bt, b.title, [b.def], b.nguon ? 'Nguồn: ' + b.nguon : ''); });
    if (b.viz !== 'table' && b.viz !== 'viec') h.tblBtn = ib('table', 'Xem dạng bảng', function (bt) { h.asTable = !h.asTable; bt.classList.toggle('is-on', h.asTable); me.draw(h); });
    if (b.viz !== 'viec') ib('download', 'Tải Excel (.xlsx) của khối này', function () { me.exportBlock(h); });
    if (b.link) { var mb = nutMo(b.link, true); if (mb) { mb.classList.add('aidb-ib'); act.insertBefore(mb, act.firstChild); } }
    ch.appendChild(act); card.appendChild(ch);
    if (b.viz === 'viec') card.classList.add('aidb-card-viec');
    h.body = el('div', 'aidb-card-b'); h.body.appendChild(skelChart(b.viz === 'viec' ? 'table' : b.viz)); card.appendChild(h.body);
    if (b.note || b.nguon) { var cf = el('div', 'aidb-card-f'); if (b.note) cf.appendChild(el('span', null, b.note)); else cf.appendChild(el('span', null, 'Nguồn: ' + b.nguon)); card.appendChild(cf); }
    grid.appendChild(card); h.card = card;
    return h;
  };
  /* bộ lọc riêng của 1 mục (sec.loc = { code: 'DOT', loai: 'DAOTAO.DOT', label: 'Đợt học', all: 'Tất cả các đợt' }):
     danh sách lấy theo học kỳ đang chọn (LayBoLoc strThamSo HOCKY=…); đổi chỉ tải lại các khối của mục đó; gửi trong ParamThamSo CODE=giá trị */
  Dash.prototype.locMuc = function (rec, d, host) {
    var me = this, w = el('div', 'aidb-f aidb-sec-loc'), lb = el('label', null, d.label), sel = el('select');
    sel.id = 'aidb-sl-' + rec.idx + '-' + d.code; lb.setAttribute('for', sel.id); w.appendChild(lb); w.appendChild(sel); host.appendChild(w);
    var o0 = el('option', null, d.all || 'Tất cả'); o0.value = ''; sel.appendChild(o0);
    var dd = enhanceSelect(sel);
    rec.loc = { d: d, sel: sel, dd: dd, val: '', hk: null };
    sel.addEventListener('change', function () {
      rec.loc.val = sel.value;
      if (rec.seen) rec.blocks.forEach(function (h) { me.loadBlock(h, me.seq); });
    });
  };
  Dash.prototype.napLocMuc = function () {
    var me = this;
    (me.secs || []).forEach(function (rec) {
      var L = rec.loc; if (!L) return;
      var hk = me.filters.HOCKY || ''; if (L.hk === hk) return;
      L.hk = hk; L.val = ''; L.sel.textContent = '';
      var o0 = el('option', null, L.d.all || 'Tất cả'); o0.value = ''; L.sel.appendChild(o0); L.sel.value = ''; L.dd.refresh();
      apiCall('LayBoLoc', { strVaiTro_Id: me.ctx.roleId || '', strLoai: L.d.loai, strThamSo: 'HOCKY=' + hk }).then(function (rows) {
        if (L.hk !== hk) return;
        (rows || []).forEach(function (r) { var o = el('option', null, r.TEN); o.value = r.ID; L.sel.appendChild(o); });
        L.sel.value = L.val; L.dd.refresh();
      }, function () { });
    });
  };
  Dash.prototype.params = function (b, h) {
    var f = this.filters, P = { strVaiTro_Id: this.ctx.roleId || '', strKhoi: b.khoi };
    P.strHocKy_Id = f.HOCKY || ''; P.strNamHoc = f.NAMHOC || ''; P.strDonVi_Id = f.DONVI || ''; P.strHe_Id = f.HE || '';
    P.strTuNgay = f.TUNGAY || ''; P.strDenNgay = f.DENNGAY || '';
    // bộ lọc riêng của mảng ('MANG.LOAI') → gửi trong ParamThamSo dạng LOAI=giá trị;... (package đọc bằng REGEXP_SUBSTR)
    var ts = b.thamSo ? [b.thamSo] : [];
    Object.keys(f).forEach(function (k) { if (k.indexOf('.') > 0 && f[k]) ts.push(k.split('.').pop() + '=' + f[k]); });
    if (h && h.sec && h.sec.loc && h.sec.loc.val) ts.push(h.sec.loc.d.code + '=' + h.sec.loc.val);
    P.strThamSo = ts.join(';');
    return P;
  };
  Dash.prototype.taiCapNhat = function () {
    var me = this, t = me._tong || 0, x = me._xong || 0, con = t - x;
    if (!me.taiEl) return;
    clearTimeout(me._taiAn);
    if (con > 0) {
      me.taiEl.classList.add('is-on'); me.taiEl.classList.remove('is-xong');
      me.stampEl.classList.add('is-tai'); me.stampEl.textContent = 'Đang tải dữ liệu… ' + x + '/' + t + ' mục';
      me.taiBar.style.width = Math.max(6, Math.round(x / t * 100)) + '%';
      if (me.root) me.root.classList.add('aidb-dang-tai');
    } else if (me.taiEl.classList.contains('is-on')) {
      me.taiBar.style.width = '100%'; me.taiEl.classList.add('is-xong');
      me.stampEl.classList.remove('is-tai'); me.stampEl.textContent = me._stampTxt || 'Dữ liệu trực tiếp từ hệ thống';
      if (me.root) me.root.classList.remove('aidb-dang-tai');
      me._taiAn = setTimeout(function () { me.taiEl.classList.remove('is-on', 'is-xong'); me.taiBar.style.width = '0'; }, 900);
    }
  };
  Dash.prototype.loadBlock = function (h, seq) {
    var me = this, b = h.b;
    if (seq === me.seq) { me._tong = (me._tong || 0) + 1; me.taiCapNhat(); }
    var dem = function () { if (seq === me.seq) { me._xong = (me._xong || 0) + 1; me.taiCapNhat(); } };
    if (h.card) h.card.classList.add('aidb-loading');
    if (h.wrap) Array.prototype.forEach.call(h.wrap.children, function (k) { k.classList.add('aidb-loading'); });
    var t0 = Date.now();
    // ô chỉ số có thể lấy từ nhiều khối (item.khoi) — dùng cho trang tổng quan nhiều mảng
    var khois = b.khoi ? [b.khoi] : [];
    if (b.viz === 'kpis' || b.viz === 'viec') (b.items || []).forEach(function (it) { if (it.khoi && khois.indexOf(it.khoi) < 0) khois.push(it.khoi); });
    return Promise.all(khois.map(function (k) {
      var P = me.params(b, h); P.strKhoi = k;
      return me.fetch(P).then(function (r) { return { rows: Array.isArray(r) ? r : [] }; }, function (e) { return { err: e }; });
    })).then(function (res) {
      if (seq !== me.seq) return;
      h.doneSeq = seq; dem();
      var ok = res.filter(function (x) { return !x.err; });
      h.rowsBy = {}; khois.forEach(function (k, i) { if (!res[i].err) h.rowsBy[k] = res[i].rows; });
      if (!ok.length) { h.rows = null; h.err = (res[0] && res[0].err) || new Error('Không có khối dữ liệu'); }
      else { h.rows = res[0] && !res[0].err ? res[0].rows : []; h.err = null; }
      h.ms = Date.now() - t0; me.draw(h);
    });
  };
  // tối đa 6 truy vấn cùng lúc (theo thứ tự trên trang) để không dồn tải lên máy chủ CSDL
  var inflight = 0, waitQ = [], MAX_INFLIGHT = 6;
  function nextQ() { while (waitQ.length && inflight < MAX_INFLIGHT) waitQ.shift()(); }
  function limited(fn) {
    return new Promise(function (ok, fail) {
      function run() {
        inflight++;
        var p; try { p = fn(); } catch (e) { p = Promise.reject(e); }
        p.then(function (v) { inflight--; nextQ(); ok(v); }, function (e) { inflight--; nextQ(); fail(e); });
      }
      if (inflight < MAX_INFLIGHT) run(); else waitQ.push(run);
    });
  }
  /* lưu tạm kết quả trong phiên (sessionStorage, 5 phút): đổi qua lại bộ lọc đã xem / mở lại trang hiện ngay, không truy vấn lại.
     Nút "Làm mới" bỏ qua bản lưu tạm. Khối quá lớn (> 400 KB) không lưu. */
  var CT = 'aidb.c.', CTTL = 5 * 60 * 1000;
  function cGet(key) {
    try {
      var s = sessionStorage.getItem(CT + key); if (!s) return null;
      var o = JSON.parse(s); if (!o || Date.now() - o.t > CTTL) { sessionStorage.removeItem(CT + key); return null; }
      return o;
    } catch (e) { return null; }
  }
  function cXoa() { try { for (var i = sessionStorage.length - 1; i >= 0; i--) { var k = sessionStorage.key(i); if (k && k.indexOf(CT) === 0) sessionStorage.removeItem(k); } } catch (e) { } }
  function cSet(key, rows, tl) {
    var v; try { v = JSON.stringify({ t: Date.now(), r: rows, tl: tl || 0 }); } catch (e) { return; }
    if (v.length > 400000) return;
    try { sessionStorage.setItem(CT + key, v); } catch (e) { cXoa(); try { sessionStorage.setItem(CT + key, v); } catch (e2) { } }
  }
  AIDB.xoaLuuTam = cXoa;
  // gộp các lời gọi trùng tham số trong cùng một lần tải (vd 1 khối dùng cho bảng + biểu đồ)
  Dash.prototype.fetch = function (P) {
    var me = this, key = JSON.stringify(P); me._cache = me._cache || {};
    if (!me._cache[key]) {
      var c = me._force ? null : cGet(key);
      if (c) { me._tuLuu = Math.min(me._tuLuu || Infinity, c.t); me.ghiTinhLuc(c.tl); me._cache[key] = Promise.resolve(c.r); }
      else {
        // [2026-12-15] số liệu đọc từ vùng lưu sẵn (AICREATE_DBCACHE); nút Làm mới gửi AIDB_LAMTUOI=1 để DB tính lại
        var P2 = P;
        if (me._force) { P2 = {}; for (var k in P) P2[k] = P[k]; P2.strThamSo = (P.strThamSo ? P.strThamSo + ';' : '') + 'AIDB_LAMTUOI=1'; }
        me._cache[key] = limited(function () { return apiCall('LayKhoi', P2); }).then(function (r) {
          var tl = tachTinhLuc(r); me.ghiTinhLuc(tl); cSet(key, r, tl); return r;
        });
        me._cache[key].catch(function () { delete me._cache[key]; });
      }
    }
    return me._cache[key];
  };
  Dash.prototype.state = function (host, kind, text, retry) {
    host.textContent = '';
    var s = el('div', 'aidb-state'); s.appendChild(icon(kind === 'err' ? 'alert' : 'chart')); s.appendChild(el('div', null, text));
    if (retry) { var bt = el('button', null, 'Thử lại'); bt.type = 'button'; bt.addEventListener('click', retry); s.appendChild(bt); }
    host.appendChild(s);
  };
  Dash.prototype.draw = function (h) {
    var me = this, b = h.b;
    if (b.viz === 'kpis') {
      if (h.err) {
        h.wrap.textContent = ''; var k = el('div', 'aidb-kpi'); me.state(k, 'err', 'Không tải được chỉ số: ' + h.err.message, function () { me.loadBlock(h, me.seq); }); h.wrap.appendChild(k);
        return;
      }
      var kr = h.rows || [];
      if (b.transform) { try { kr = b.transform(kr) || kr; } catch (e) { } }
      h.wrap.style.display = b.hideWhenEmpty && !kr.length ? 'none' : ''; me.syncSec(h);
      if (!kr.length && b.empty) { h.wrap.textContent = ''; var ke = el('div', 'aidb-kpi aidb-kpi-empty'); me.state(ke, 'empty', me.emptyText(b)); h.wrap.appendChild(ke); return; }
      renderKpis(null, kr[0] || null, b, h);
      // câu giải thích cấp khối cho hàng ô chỉ số (subtitle / subtitleFn / insight) — hiện dưới hàng ô
      var nt = '';
      try { nt = (b.subtitleFn ? b.subtitleFn(kr, fmt) : '') || (b.insight ? b.insight(kr, fmt, me.filters) : '') || b.subtitle || ''; } catch (e) { }
      if (nt) { var kn = el('div', 'aidb-kpis-note'); kn.appendChild(icon('bulb')); kn.appendChild(el('span', null, nt)); h.wrap.appendChild(kn); }
      return;
    }
    h.card.classList.remove('aidb-loading');
    if (b.viz === 'viec') { me.drawViec(h); return; }
    var body = h.body; body.textContent = '';
    if (h.err) { me.state(body, 'err', 'Không tải được dữ liệu. ' + h.err.message, function () { me.loadBlock(h, me.seq); }); return; }
    var rows = h.rows || [];
    if (b.transform) { try { rows = b.transform(rows) || rows; } catch (e) { } }
    // [2026-12-19] b.locKhoang {col,label,nhanh}: ô lọc "từ … đến …" trên một cột số (lọc ngay trên trình duyệt, xuất Excel theo phần đã lọc)
    if (b.locKhoang && rows.length) {
      var tong = rows.length; rows = me.khoangRows(h, rows);
      me.oKhoang(h, body, tong, rows.length);
      if (!rows.length) { var kb = el('div'); body.appendChild(kb); me.state(kb, 'empty', 'Không có dòng nào trong khoảng đang lọc.'); if (b.subtitleFn) { try { h.subEl.textContent = b.subtitleFn(rows, fmt) || ''; } catch (e) { } } return; }
    }
    if (b.subtitleFn) { try { h.subEl.textContent = b.subtitleFn(rows, fmt) || b.subtitle || ''; } catch (e) { } }
    h.card.style.display = b.hideWhenEmpty && !rows.length ? 'none' : ''; me.syncSec(h);
    if (!rows.length) { me.state(body, 'empty', me.emptyText(b) || 'Chưa có dữ liệu cho phạm vi đang chọn.'); return; }
    if (b.insight) {
      try {
        var tx = b.insight(rows, fmt, me.filters);
        if (tx) { var ins = el('div', 'aidb-insight'); ins.appendChild(icon('bulb')); ins.appendChild(el('span', null, tx)); body.appendChild(ins); }
      } catch (e) { }
    }
    // [2026-12-12] b.statsFn(rows) -> [{label, value, title?}]: hàng chỉ số thống kê (TB, trung vị, độ lệch chuẩn…) dưới câu nhận xét
    if (b.statsFn) {
      try {
        var st = (b.statsFn(rows, fmt) || []).filter(function (x) { return x && x.value !== null && x.value !== undefined && x.value !== ''; });
        if (st.length) {
          var sw = el('div', 'aidb-stats');
          st.forEach(function (x) { var c = el('div', 'aidb-stat'); if (x.title) c.title = x.title; c.appendChild(el('span', 'k', x.label)); c.appendChild(el('b', null, String(x.value))); sw.appendChild(c); });
          body.appendChild(sw);
        }
      } catch (e) { }
    }
    var cv = el('div'); body.appendChild(cv);
    if (h.asTable && b.viz !== 'table') { VIZ.table(cv, rows, { columns: colsForTable(b, rows), limit: 200 }, { all: true }); me.ganLoc(cv, b, rows); return; }
    var fn = VIZ[b.viz] || VIZ.table;
    try { fn(cv, rows, b); me.ganLoc(cv, b, rows); } catch (e) { me.state(body, 'err', 'Lỗi hiển thị: ' + e.message); if (window.console) console.error('[aidb]', b.khoi, e); }
  };
  Dash.prototype.khoangRows = function (h, rows) {
    var k = h.b.locKhoang, s = h.khoang || {}, a = toNum(s.tu), z = toNum(s.den);
    if (a === null && z === null) return rows;
    return rows.filter(function (r) { var v = toNum(r[k.col]); return v !== null && (a === null || v >= a) && (z === null || v <= z); });
  };
  Dash.prototype.khoangText = function (h) {
    var k = h.b.locKhoang, s = h.khoang || {}, a = toNum(s.tu), z = toNum(s.den), lb = k.label || 'Khoảng';
    if (a === null && z === null) return '';
    if (a !== null && z !== null) return a === z ? lb + ' = ' + a : lb + ' từ ' + a + ' đến ' + z;
    return a !== null ? lb + ' từ ' + a + ' trở lên' : lb + ' đến ' + z;
  };
  Dash.prototype.oKhoang = function (h, host, tong, con) {
    var me = this, k = h.b.locKhoang, s = h.khoang || (h.khoang = { tu: '', den: '' });
    var w = el('div', 'aidb-khoang');
    w.appendChild(el('span', 'k', (k.label || 'Khoảng') + ' từ'));
    function o(key, ph) {
      var i = el('input'); i.type = 'number'; i.min = '0'; i.step = '1'; i.placeholder = ph; i.value = s[key];
      i.setAttribute('aria-label', (k.label || 'Khoảng') + ' ' + ph);
      i.addEventListener('change', function () { s[key] = i.value.trim(); me.draw(h); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { s[key] = i.value.trim(); me.draw(h); } });
      return i;
    }
    w.appendChild(o('tu', 'tối thiểu')); w.appendChild(el('span', 'k', 'đến')); w.appendChild(o('den', 'tối đa'));
    function q(lbl, tu, den, on) { var bt = el('button', 'aidb-khoang-q' + (on ? ' is-on' : ''), lbl); bt.type = 'button'; bt.addEventListener('click', function () { s.tu = tu; s.den = den; me.draw(h); }); w.appendChild(bt); }
    (k.nhanh || []).forEach(function (x) { q(x[0], String(x[1]), String(x[2]), String(s.tu) === String(x[1]) && String(s.den) === String(x[2])); });
    var co = s.tu !== '' || s.den !== '';
    if (co) q('Bỏ lọc', '', '', false);
    w.appendChild(el('span', 'aidb-khoang-n', co ? fmt.num(con) + ' / ' + fmt.num(tong) + ' dòng' : fmt.num(tong) + ' dòng'));
    host.appendChild(w);
  };
  /* ---------- bấm một khoa trên biểu đồ / bảng → lọc cả trang theo khoa đó (bấm lại để bỏ lọc) ----------
     Khớp tên ở cột nhãn (b.label / b.x; bảng: cột đầu; hoặc b.drillCol) với danh sách ô "Khoa / đơn vị". b.drill = false để tắt. */
  Dash.prototype.locMap = function () {
    var sel = this.root && this.root.querySelector('#aidb-f-DONVI'); if (!sel) return null;
    if (this._dvMap && this._dvMap.n === sel.options.length && this._dvMap.sel === sel) return this._dvMap;
    var m = { sel: sel, n: sel.options.length, ma: {} };
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value) { var k = chuanTen(o.text); if (k && !(k in m.ma)) m.ma[k] = { v: o.value, t: o.text, sel: sel }; } });
    return (this._dvMap = m);
  };
  Dash.prototype.ganLoc = function (cv, b, rows) {
    var me = this; if (b.drill === false || b.viz === 'kpis' || b.viz === 'viec' || b.viz === 'line' || b.viz === 'area') return;
    var m = me.locMap(); if (!m) return;
    var col = b.drillCol || (b.viz === 'table' ? (b.columns && b.columns[0] && b.columns[0].col) : (b.label || b.x)); if (!col) return;
    var tim = function (r) { var x = r && r[col]; return x ? m.ma[chuanTen(x)] || null : null; };
    if (!rows.some(tim)) return;
    cv.classList.add('aidb-cd');
    function nut(t) { var n = t; while (n && n !== cv && !n.__aidbRow) n = n.parentNode; return n && n.__aidbRow ? n : null; }
    cv.addEventListener('pointerover', function (e) {
      var n = nut(e.target); if (!n) return; n.__aidbLoc = tim(n.__aidbRow) || null;
      if (n.tagName === 'TR') { n.classList.toggle('is-loc', !!n.__aidbLoc); n.title = n.__aidbLoc ? (n.__aidbLoc.sel.value === n.__aidbLoc.v ? 'Bấm để bỏ lọc, xem lại toàn trường' : 'Bấm để xem cả trang riêng ' + n.__aidbLoc.t) : ''; }
      else if (n.classList) n.classList.toggle('is-loc', !!n.__aidbLoc);
    });
    cv.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,select,th')) return;
      var n = nut(e.target); if (!n) return; var x = tim(n.__aidbRow); if (x) me.locDonVi(x);
    });
  };
  Dash.prototype.locDonVi = function (x) {
    var sel = x.sel, v = sel.value === x.v ? '' : x.v; hideTip();
    sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true }));
    bao(v ? 'Đang xem riêng ' + x.t + '. Bấm lại vào khoa đó hoặc chọn "Toàn trường" để bỏ lọc.' : 'Đã bỏ lọc khoa, đang xem toàn trường.');
  };
  /* ---------- khối "Việc cần xử lý" ----------
     item: { khoi, col, label, muc: 'do' | 'vang' | fn(row, v), fmt, unit, sub: fn(row, fmt, rows), an: fn(row, rows) → true thì bỏ,
             gop: 'sum' (cộng cột trên mọi dòng), dem: true (đếm số dòng), tinh: fn(row, rows) → số, den: khối chi tiết trên trang để cuộn tới, link: chức năng gốc } */
  Dash.prototype.drawViec = function (h) {
    var me = this, b = h.b, body = h.body; body.textContent = '';
    if (h.err) { me.state(body, 'err', 'Không kiểm tra được: ' + h.err.message, function () { me.loadBlock(h, me.seq); }); return; }
    var ds = [];
    (b.items || []).forEach(function (it) {
      var rs = h.rowsBy && h.rowsBy[it.khoi]; if (!rs) return;
      var r = rs[0] || {}, v;
      if (it.tinh) { try { v = toNum(it.tinh(r, rs)); } catch (e) { v = null; } } else if (it.dem) v = rs.length; else if (it.gop === 'sum') v = rs.reduce(function (a, x) { return a + (toNum(x[it.col]) || 0); }, 0); else v = toNum(r[it.col]);
      if (!v || v <= 0) return;
      try { if (it.an && it.an(r, rs)) return; } catch (e) { }
      var muc = 'vang'; try { muc = typeof it.muc === 'function' ? it.muc(r, v) : (it.muc || 'vang'); } catch (e) { }
      ds.push({ it: it, r: r, rs: rs, v: v, muc: muc });
    });
    ds.sort(function (a, c) { return (a.muc === 'do' ? 0 : 1) - (c.muc === 'do' ? 0 : 1); });
    var nDo = ds.filter(function (x) { return x.muc === 'do'; }).length;
    h.subEl.textContent = ds.length ? ds.length + ' việc' + (nDo ? ' · ' + nDo + ' cần làm ngay' : '') + ' · theo bộ lọc đang chọn' : 'Đã kiểm tra ' + (b.items || []).length + ' mục theo bộ lọc đang chọn';
    h.card.classList.toggle('is-ok', !ds.length);
    if (!ds.length) { var ok = el('div', 'aidb-viec-ok'); ok.appendChild(icon('check')); ok.appendChild(el('span', null, 'Không có việc tồn đọng trong phạm vi đang chọn.')); body.appendChild(ok); return; }
    var ul = el('div', 'aidb-viec');
    ds.forEach(function (x) {
      var it = x.it, row = el('div', 'aidb-viec-r is-' + x.muc);
      var mk = el('span', 'aidb-viec-m'); mk.appendChild(icon(x.muc === 'do' ? 'alert' : 'flag')); mk.appendChild(el('span', null, x.muc === 'do' ? 'Cần làm ngay' : 'Cần rà soát'));
      var mid = el('div', 'aidb-viec-c'), top = el('div', 'aidb-viec-t');
      top.appendChild(el('b', null, fmt.get(it.fmt || 'num')(x.v) + (it.unit || ''))); top.appendChild(el('span', null, it.label)); mid.appendChild(mk); mid.appendChild(top);
      var sub = ''; try { sub = typeof it.sub === 'function' ? it.sub(x.r, fmt, x.rs) : (it.sub || ''); } catch (e) { }
      if (sub) mid.appendChild(el('div', 'aidb-viec-s', sub));
      row.appendChild(mid);
      var act = el('div', 'aidb-viec-a');
      if (it.den) {
        var dh = me.blocks.filter(function (q) { return q.b.khoi === it.den && q.card; }).sort(function (p, q) { return (p.b.viz === 'table' ? 0 : 1) - (q.b.viz === 'table' ? 0 : 1); })[0];
        if (dh) { var bx = el('button', 'aidb-mo is-phu'); bx.type = 'button'; bx.appendChild(icon('down')); bx.appendChild(el('span', null, 'Xem danh sách')); bx.addEventListener('click', function () { me.denKhoi(dh); }); act.appendChild(bx); }
      }
      var mo = nutMo(it.link); if (mo) act.appendChild(mo);
      if (act.childNodes.length) row.appendChild(act);
      ul.appendChild(row);
    });
    body.appendChild(ul);
  };
  Dash.prototype.denKhoi = function (dh) {
    var me = this;
    if (dh.sec && !dh.sec.seen) { dh.sec.seen = true; me.loadSec(dh.sec); }
    dh.card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    dh.card.classList.add('is-nhay'); setTimeout(function () { dh.card.classList.remove('is-nhay'); }, 2000);
  };
  // empty: chuỗi, hoặc hàm (filters, filterText) → chuỗi; filterText = tên đang chọn của từng bộ lọc (vd {HOCKY: '2026_2027_1'})
  Dash.prototype.emptyText = function (b) {
    if (typeof b.empty !== 'function') return b.empty || '';
    var me = this, ft = {};
    try { Array.prototype.forEach.call(me.filterBar.querySelectorAll('select'), function (sel) { var o = sel.options[sel.selectedIndex]; ft[sel.id.replace('aidb-f-', '')] = o ? o.text : ''; }); } catch (e) { }
    try { return b.empty(me.filters, ft) || ''; } catch (e) { return ''; }
  };
  // hideWhenEmpty: khối rỗng thì ẩn; mục không còn khối nào hiện thì ẩn luôn tiêu đề mục
  Dash.prototype.syncSec = function (h) {
    var node = h.card || h.wrap, sec = node && node.closest ? node.closest('.aidb-sec') : null; if (!sec) return;
    var any = Array.prototype.some.call(sec.querySelectorAll('.aidb-grid > .aidb-card, .aidb-grid > .aidb-kpis'), function (c) { return c.style.display !== 'none'; });
    sec.style.display = any ? '' : 'none';
  };
  Dash.prototype.redraw = function () { var me = this; me.blocks.forEach(function (h) { if (h.rows || h.err) me.draw(h); }); };
  // cột AIDB_TINHLUC ('dd/mm/yyyy hh:mi', lúc DB tính khối) → bỏ khỏi dòng, trả mốc thời gian (ms)
  function tachTinhLuc(rows) {
    var tl = 0;
    (rows || []).forEach(function (r) {
      if (r && Object.prototype.hasOwnProperty.call(r, 'AIDB_TINHLUC')) {
        if (!tl && r.AIDB_TINHLUC) { var m = String(r.AIDB_TINHLUC).match(/(\d+)\/(\d+)\/(\d+) (\d+):(\d+)/); if (m) tl = new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5]).getTime(); }
        delete r.AIDB_TINHLUC;
      }
    });
    return tl;
  }
  Dash.prototype.ghiTinhLuc = function (tl) { if (tl) this._tinhLuc = Math.min(this._tinhLuc || Infinity, tl); };
  Dash.prototype.stamp = function () {
    var p = function (n) { return String(n).padStart(2, '0'); }, f = function (d) { return p(d.getHours()) + ':' + p(d.getMinutes()) + ' ' + p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear(); };
    if (this._tinhLuc) {
      // số liệu tính sẵn: tự làm tươi 04:00, 12:00, 19:00; Làm mới = tính lại ngay (mỗi mục tối đa 5 phút/lần)
      this._stampTxt = 'Số liệu tính lúc ' + f(new Date(this._tinhLuc)) + ' · tự cập nhật 4h, 12h, 19h · bấm Làm mới để tính lại';
    } else {
      var d = new Date(this._tuLuu || Date.now());
      this._stampTxt = (this._tuLuu ? 'Dữ liệu lưu tạm lúc ' : 'Dữ liệu trực tiếp · cập nhật ') + f(d) + (this._tuLuu ? ' · bấm Làm mới để lấy số mới nhất' : '');
    }
    if ((this._tong || 0) <= (this._xong || 0)) { this.stampEl.classList.remove('is-tai'); this.stampEl.textContent = this._stampTxt; } // còn mục đang tải → giữ chữ "Đang tải…"
  };
  Dash.prototype.loadAll = function (force) {
    var me = this, seq = ++me.seq; me.napLocMuc(); me._cache = {}; me._tong = 0; me._xong = 0; me._force = !!force; me._tuLuu = null; me._tinhLuc = null;
    var ps = me.blocks.map(function (h) {
      if (h.sec && !h.sec.seen) { h.pendSeq = seq; return null; } // chờ cuộn tới
      h.pendSeq = 0; return me.loadBlock(h, seq);
    }).filter(Boolean);
    Promise.all(ps).then(function () { if (seq === me.seq) me.stamp(); });
    setTimeout(function () { me.checkLazy(); }, 0);
  };
  Dash.prototype.checkLazy = function () {
    var me = this, vh = window.innerHeight || document.documentElement.clientHeight || 900, M = 700;
    if (me._lazyTimer && !(me.secs || []).some(function (x) { return !x.seen; })) { clearInterval(me._lazyTimer); me._lazyTimer = null; }
    (me.secs || []).forEach(function (x) {
      if (x.seen || !x.el.isConnected) return;
      var r = x.el.getBoundingClientRect(); if (!r.height) return;
      if (r.top < vh + M && r.bottom > -M) { x.seen = true; me.loadSec(x); }
    });
  };
  Dash.prototype.loadSec = function (rec) {
    var me = this, seq = me.seq;
    return Promise.all(rec.blocks.filter(function (h) { return h.pendSeq === seq; }).map(function (h) { h.pendSeq = 0; return me.loadBlock(h, seq); }));
  };
  // nạp nốt các mục chưa cuộn tới (dùng trước khi in)
  Dash.prototype.loadPending = function () {
    var me = this;
    return Promise.all(me.secs.filter(function (x) { return !x.seen; }).map(function (x) { x.seen = true; return me.loadSec(x); }));
  };
  /* ---------------- ô chọn (thay select mặc định của trình duyệt) ----------------
     Giữ <select> gốc (ẩn) làm nguồn giá trị + sự kiện change; vẽ nút + danh sách riêng:
     nhãn trạng thái màu từ "(...)" cuối tên, học kỳ 2026_2027_1 gom theo năm học, tìm nhanh khi > 8 mục, bàn phím. */
  var DD_OPEN = null;
  function ddBoDau(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function ddTach(t) {
    t = String(t || '').trim();
    var r = { main: t, sub: '', tag: '', tone: '' }, m = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(t);
    if (m && m[1]) {
      r.main = m[1];
      if (m[2].length > 16) r.sub = m[2].charAt(0).toUpperCase() + m[2].slice(1);
      else { r.tag = m[2]; var k = ddBoDau(m[2]); r.tone = /dang hoc/.test(k) ? 'good' : /dang ky|^dang /.test(k) ? 'info' : /\bhe\b/.test(k) ? 'warn' : 'muted'; }
    }
    var hk = /^(\d{4})_(\d{4})_(\d)(?:,(\d+))?$/.exec(r.main);
    if (hk) { r.nam = hk[1] + '–' + hk[2]; if (!r.sub) r.sub = (hk[3] === '3' ? 'Học kỳ hè' : 'Học kỳ ' + hk[3]) + (hk[4] ? ' · đợt ' + hk[4] : '') + ' · năm học ' + r.nam; }
    return r;
  }
  function ddDong() { if (DD_OPEN) { var d = DD_OPEN; DD_OPEN = null; d.close(); } }
  function enhanceSelect(sel) {
    var wrap = el('div', 'aidb-dd'), btn = el('button', 'aidb-dd-btn'); btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    var bMain = el('span', 'aidb-dd-v'), bTag = el('span', 'aidb-dd-tag'), chev = el('span', 'aidb-dd-chev');
    chev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    btn.appendChild(bMain); btn.appendChild(bTag); btn.appendChild(chev);
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); wrap.appendChild(btn);
    sel.classList.add('aidb-dd-src'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var lb = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    if (lb) { btn.id = sel.id + '-btn'; lb.setAttribute('for', btn.id); }
    var pop = null, items = [], act = -1, search = null;
    function opts() { return Array.prototype.map.call(sel.options, function (o) { var t = ddTach(o.text); t.value = o.value; t.text = o.text; return t; }); }
    function refresh() {
      var o = sel.options[sel.selectedIndex], t = ddTach(o ? o.text : '');
      bMain.textContent = t.main || '—'; btn.title = o ? o.text : '';
      bTag.textContent = t.tag; bTag.className = 'aidb-dd-tag' + (t.tag ? ' t-' + t.tone : '');
      btn.disabled = sel.options.length <= 1 && !!(o && /không tải được/.test(o.text));
      wrap.classList.toggle('is-err', !!(o && /không tải được/.test(o.text)));
    }
    function chon(v) {
      if (sel.value !== v) { sel.value = v; refresh(); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      ddDong(); btn.focus();
    }
    function datAct(i) {
      var vis = items.filter(function (x) { return !x.el.hidden; }); if (!vis.length) { act = -1; return; }
      i = Math.max(0, Math.min(vis.length - 1, i)); act = i;
      items.forEach(function (x) { x.el.classList.remove('is-act'); }); vis[i].el.classList.add('is-act');
      vis[i].el.scrollIntoView({ block: 'nearest' });
    }
    function viTri() {
      if (!pop) return;
      var r = btn.getBoundingClientRect(), w = Math.max(r.width, 300);
      pop.style.minWidth = w + 'px';
      var x = Math.min(r.left, window.innerWidth - pop.offsetWidth - 10), y = r.bottom + 6;
      var h = pop.offsetHeight;
      if (y + h > window.innerHeight - 10 && r.top - h - 6 > 10) y = r.top - h - 6;
      pop.style.left = Math.max(10, x) + 'px'; pop.style.top = y + 'px';
    }
    function loc(q) {
      var k = ddBoDau(q).trim(), n = 0;
      items.forEach(function (x) { var ok = !k || x.key.indexOf(k) >= 0; x.el.hidden = !ok; if (ok) n++; });
      Array.prototype.forEach.call(pop.querySelectorAll('.aidb-dd-grp'), function (g) {
        var nx = g.nextElementSibling, any = false;
        while (nx && !nx.classList.contains('aidb-dd-grp')) { if (!nx.hidden && nx.classList.contains('aidb-dd-opt')) any = true; nx = nx.nextElementSibling; }
        g.hidden = !any;
      });
      pop.querySelector('.aidb-dd-none').hidden = n > 0;
      datAct(0);
    }
    function mo() {
      ddDong();
      var list = opts(); items = [];
      pop = el('div', 'aidb-dd-pop'); pop.setAttribute('role', 'listbox');
      if (lb) pop.setAttribute('aria-label', lb.textContent);
      if (list.length > 8) {
        var sb = el('div', 'aidb-dd-search'); search = el('input'); search.type = 'text'; search.placeholder = 'Tìm nhanh…'; search.setAttribute('autocomplete', 'off');
        sb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.6" y2="16.6"/></svg>';
        sb.appendChild(search); pop.appendChild(sb);
        search.addEventListener('input', function () { loc(search.value); viTri(); });
      } else search = null;
      var body = el('div', 'aidb-dd-list'); pop.appendChild(body);
      var namCu = null, coNhom = list.filter(function (t) { return t.nam; }).length >= 3;
      list.forEach(function (t) {
        if (coNhom && t.nam && t.nam !== namCu) { body.appendChild(el('div', 'aidb-dd-grp', 'Năm học ' + t.nam)); namCu = t.nam; }
        else if (coNhom && !t.nam && namCu !== '') { namCu = ''; }
        var o = el('div', 'aidb-dd-opt' + (t.value === sel.value ? ' is-sel' : '')); o.setAttribute('role', 'option');
        o.setAttribute('aria-selected', t.value === sel.value ? 'true' : 'false');
        var ck = el('span', 'aidb-dd-ck'); ck.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
        var tx = el('span', 'aidb-dd-tx'); tx.appendChild(el('span', 'aidb-dd-m', t.main)); if (t.sub) tx.appendChild(el('span', 'aidb-dd-s', t.sub));
        o.appendChild(ck); o.appendChild(tx);
        if (t.tag) o.appendChild(el('span', 'aidb-dd-tag t-' + t.tone, t.tag));
        o.addEventListener('click', function () { chon(t.value); });
        o.addEventListener('mousemove', function () { var vis = items.filter(function (x) { return !x.el.hidden; }); var i = vis.indexOf(rec); if (i !== act) datAct(i); });
        var rec = { el: o, value: t.value, key: ddBoDau(t.text + ' ' + t.sub) }; items.push(rec);
        body.appendChild(o);
      });
      var none = el('div', 'aidb-dd-none', 'Không có mục phù hợp'); none.hidden = true; body.appendChild(none);
      document.body.appendChild(pop);
      wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      viTri();
      var cur = items.findIndex(function (x) { return x.value === sel.value; }); datAct(cur < 0 ? 0 : cur);
      if (search) search.focus();
      pop.addEventListener('keydown', phim);
      DD_OPEN = { close: dong, pop: pop, btn: btn, viTri: viTri };
    }
    function dong() {
      if (pop) { pop.remove(); pop = null; }
      wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
    }
    function phim(e) {
      var vis = items.filter(function (x) { return !x.el.hidden; });
      if (e.key === 'ArrowDown') { e.preventDefault(); datAct(act + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); datAct(act - 1); }
      else if (e.key === 'Home' && !search) { e.preventDefault(); datAct(0); }
      else if (e.key === 'End' && !search) { e.preventDefault(); datAct(vis.length - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (vis[act]) chon(vis[act].value); }
      else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); ddDong(); btn.focus(); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (pop) ddDong(); else mo(); });
    btn.addEventListener('keydown', function (e) {
      if (pop) { phim(e); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo(); }
    });
    // danh sách nạp xong / đổi giá trị bằng mã → vẽ lại nút
    new MutationObserver(refresh).observe(sel, { childList: true });
    sel.addEventListener('change', refresh);
    refresh();
    return { refresh: refresh };
  }
  document.addEventListener('mousedown', function (e) { if (DD_OPEN && !DD_OPEN.pop.contains(e.target) && !DD_OPEN.btn.contains(e.target)) ddDong(); }, true);
  window.addEventListener('resize', function () { if (DD_OPEN) DD_OPEN.viTri(); });
  document.addEventListener('scroll', function (e) { if (DD_OPEN && !DD_OPEN.pop.contains(e.target)) DD_OPEN.viTri(); }, true);
  AIDB.enhanceSelect = enhanceSelect;

  Dash.prototype.buildFilters = function () {
    var me = this, fl = me.spec.filters || [], bar = me.filterBar;
    bar.textContent = '';
    var defs = {
      HOCKY: { label: 'Học kỳ', loai: 'HOCKY' }, NAMHOC: { label: 'Năm học', loai: 'NAMHOC' },
      DONVI: { label: 'Khoa / đơn vị', loai: 'DONVI', all: 'Toàn trường' }, HE: { label: 'Hệ đào tạo', loai: 'HE', all: 'Tất cả hệ' }
    };
    var jobs = fl.map(function (f) {
      var code = typeof f === 'string' ? f : f.code, d = Object.assign({}, defs[code] || {}, typeof f === 'object' ? f : {});
      if (code === 'KHOANGNGAY') return me.dateFilter(d);
      var w = el('div', 'aidb-f'), lb = el('label', null, d.label), sel = el('select'); sel.id = 'aidb-f-' + code;
      lb.setAttribute('for', sel.id); w.appendChild(lb); w.appendChild(sel); bar.appendChild(w);
      var ld = el('option', null, 'Đang tải…'); ld.value = ''; sel.appendChild(ld);
      var dd = enhanceSelect(sel);
      return apiCall('LayBoLoc', { strVaiTro_Id: me.ctx.roleId || '', strLoai: d.loai || code, strThamSo: d.thamSo || '' }).then(function (rows) {
        sel.textContent = '';
        if (d.all) { var o0 = el('option', null, d.all); o0.value = ''; sel.appendChild(o0); }
        var def = '';
        (rows || []).forEach(function (r) { var o = el('option', null, r.TEN); o.value = r.ID; sel.appendChild(o); if (toNum(r.MACDINH) === 1 && !def) def = r.ID; });
        if (!d.all && !def && rows && rows[0]) def = rows[0].ID;
        // mặc định riêng của trang: defaultIndex (vị trí trong danh sách, 0 = đầu) hoặc defaultValue ('' = tất cả)
        if (d.defaultIndex !== undefined && rows && rows[d.defaultIndex]) def = rows[d.defaultIndex].ID;
        if (d.defaultValue !== undefined) def = d.defaultValue;
        // nhớ lựa chọn của trang trong phiên làm việc (đi màn khác rồi quay lại không phải chọn lại)
        var nho = me.nhoLoc()[code];
        if (nho !== undefined && (nho === '' ? !!d.all : (rows || []).some(function (r) { return String(r.ID) === nho; }))) def = nho;
        sel.value = def; me.filters[code] = def; dd.refresh();
        sel.addEventListener('change', function () { me.filters[code] = sel.value; me.luuLoc(code, sel.value); me.loadAll(); });
      }, function () { sel.textContent = ''; var o = el('option', null, '(không tải được)'); o.value = ''; sel.appendChild(o); });
    });
    if (me.spec.filterNote) bar.appendChild(el('div', 'aidb-f-note', me.spec.filterNote));
    return Promise.all(jobs);
  };
  Dash.prototype.nhoLoc = function () {
    try { return JSON.parse(sessionStorage.getItem('aidb.f.' + this.spec.key + '.' + (this.ctx.roleId || '')) || '{}') || {}; } catch (e) { return {}; }
  };
  Dash.prototype.luuLoc = function (code, v) {
    try { var o = this.nhoLoc(); o[code] = String(v || ''); sessionStorage.setItem('aidb.f.' + this.spec.key + '.' + (this.ctx.roleId || ''), JSON.stringify(o)); } catch (e) { }
  };
  Dash.prototype.dateFilter = function (d) {
    var me = this, w = el('div', 'aidb-f'), sel = el('select'); sel.id = 'aidb-f-ngay';
    var lb = el('label', null, d.label || 'Khoảng thời gian'); lb.setAttribute('for', sel.id); w.appendChild(lb); w.appendChild(sel);
    var opts = d.options || [['7', '7 ngày qua'], ['30', '30 ngày qua'], ['90', '90 ngày qua'], ['365', '12 tháng qua']];
    opts.forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; sel.appendChild(op); });
    var p = function (n) { return String(n).padStart(2, '0'); }, f = function (dt) { return p(dt.getDate()) + '/' + p(dt.getMonth() + 1) + '/' + dt.getFullYear(); };
    function apply() { var n = parseInt(sel.value, 10) || 30, den = new Date(), tu = new Date(); tu.setDate(den.getDate() - n + 1); me.filters.TUNGAY = f(tu); me.filters.DENNGAY = f(den); }
    sel.value = d.default || '30'; apply();
    me.filterBar.appendChild(w); enhanceSelect(sel);
    sel.addEventListener('change', function () { apply(); me.loadAll(); });
    return Promise.resolve();
  };
  /* ---------------- xuất Excel: 1 khối / cả trang ---------------- */
  Dash.prototype.filterText = function () {
    var out = [];
    try {
      Array.prototype.forEach.call(this.filterBar.querySelectorAll('.aidb-f'), function (w) {
        var lb = w.querySelector('label'), sel = w.querySelector('select'); if (!sel) return;
        var o = sel.options[sel.selectedIndex]; out.push((lb ? lb.textContent : '') + ': ' + (o ? o.text : ''));
      });
    } catch (e) { }
    return out.join(' · ');
  };
  Dash.prototype.xlMeta = function (extra) {
    var d = new Date(), p2 = function (n) { return String(n).padStart(2, '0'); };
    var lines = [this.spec.title + (this.ctx.roleName ? ' · ' + this.ctx.roleName : '')].concat(extra || []);
    var ft = this.filterText(); if (ft) lines.push('Phạm vi: ' + ft);
    lines.push('Xuất lúc ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' ngày ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() + ' · số liệu lấy trực tiếp từ hệ thống quản lý đào tạo');
    return lines;
  };
  Dash.prototype.blockRows = function (h) {
    var rows = h.rows || [], b = h.b;
    if (b.transform) { try { rows = b.transform(rows) || rows; } catch (e) { } }
    if (b.locKhoang) rows = this.khoangRows(h, rows);
    return rows;
  };
  // cột cho Excel: bỏ cột kỹ thuật chưa đặt tên, đặt tên cột nhóm theo nội dung, % cho cột tỷ lệ, không trùng tên cột
  function colsForExcel(b, rows) {
    if (b.viz === 'table' && b.columns) return b.columns;
    var cs = colsForTable(b, rows), named = cs.filter(function (c) { return !c.extra; });
    if (named.length >= 2) cs = named;
    cs = cs.map(function (c) { return Object.assign({}, c); });
    // cột nhóm: lấy theo tiêu đề khối ("… theo học kỳ" → "Học kỳ"), không có thì theo tên cột
    if (cs[0] && cs[0].label === 'Nhóm' && !b.xLabel && !b.labelText) {
      var k = String(cs[0].col || '').toUpperCase();
      var theoKey = /VAI_?TRO/.test(k) ? 'Vai trò' : /KHUNG_GIO/.test(k) ? 'Khung giờ' : /LOAI_TAI_KHOAN/.test(k) ? 'Loại tài khoản'
        : /DONVI|DON_VI|KHOA_QUANLY|KHOA_PHU_TRACH|TEN_KHOA|KHOA_NGAN/.test(k) ? 'Khoa / đơn vị' : /KHOA_HOC/.test(k) ? 'Khóa' : /HOC_?KY|^KY/.test(k) ? 'Học kỳ'
        : /NAM_?HOC/.test(k) ? 'Năm học' : /THANG/.test(k) ? 'Tháng' : /TUAN/.test(k) ? 'Tuần' : /NGAY/.test(k) ? 'Ngày' : /XEP_?LOAI/.test(k) ? 'Xếp loại'
        : /DIEM_CHU/.test(k) ? 'Điểm chữ' : /KENH/.test(k) ? 'Kênh' : /BUOC/.test(k) ? 'Bước' : /TINH_THANH/.test(k) ? 'Tỉnh / thành' : /TRANG_?THAI|TINHTRANG/.test(k) ? 'Trạng thái' : '';
      // ưu tiên "… theo X" của tiêu đề khối (X ngắn, không trùng cột khác, không phải "X qua …"), không được thì đoán theo tên cột
      var m = /\btheo\s+(.+)$/i.exec(String(b.title || '').replace(/\s*\([^)]*\)\s*$/, '')), x = m ? m[1].trim() : '';
      var trung = cs.some(function (c, i) { return i > 0 && String(c.label).toLowerCase() === x.toLowerCase(); });
      var dung = x && !trung && x.split(/\s+/).length <= 5 && !/\s(qua|và|của)\s/i.test(' ' + x + ' ');
      cs[0].label = dung ? x.charAt(0).toUpperCase() + x.slice(1) : theoKey || 'Nhóm';
    }
    cs.forEach(function (c, i) {
      if (!c.fmt && (b.viz === 'progress' && c.col === b.value || /PCT|TYLE|TY_LE/.test(String(c.col).toUpperCase()))) c.fmt = 'pct';
      if (i > 0 && c.label === b.title) c.label = c.fmt === 'money' ? 'Số tiền' : /^pct/.test(c.fmt || '') ? 'Tỷ lệ' : 'Số lượng';
    });
    // trùng tên cột: cột % đổi thành "Tỷ lệ …", còn lại đánh số
    var cnt = {}; cs.forEach(function (c) { cnt[c.label] = (cnt[c.label] || 0) + 1; });
    cs.forEach(function (c) { if (cnt[c.label] > 1 && /^pct/.test(c.fmt || '') && !/tỷ lệ|%/i.test(c.label)) c.label = 'Tỷ lệ ' + c.label.charAt(0).toLowerCase() + c.label.slice(1); });
    var used = {};
    cs.forEach(function (c) { var lb = c.label, n = 2; while (used[lb]) lb = c.label + ' (' + (n++) + ')'; used[lb] = 1; c.label = lb; });
    return cs;
  }
  // biểu đồ Excel tương ứng kiểu biểu đồ trên web (bảng / ô số: không vẽ)
  function xlChart(b, cols, rows, sh, rank) {
    var viz = b.viz; if (!viz || viz === 'table' || viz === 'kpis' || !rows.length) return null;
    var off = rank ? 1 : 0, nc = cols.length + off, hr = sh.freeze, d1 = hr + 1;
    function ci(c) { for (var i = 0; i < cols.length; i++) if (cols[i].col === c) return i + off; return -1; }
    var catCol = ci(b.x || b.label); if (catCol < 0) return null;
    var ser = viz === 'progress' || viz === 'funnel' || viz === 'donut' || viz === 'seg' ? [{ col: b.value, label: b.valueLabel }] : seriesOf(b);
    ser = ser.map(function (s0, j) { return { s: s0, c: ci(s0.col), j: j }; }).filter(function (z) { return z.c >= 0; });
    if (!ser.length) return null;
    var lim = rows.length, horiz = false, ch = { title: b.title, grouping: 'clustered', labels: false };
    if (viz === 'bar') {
      ch.type = 'bar'; ch.barDir = 'col'; ch.labels = ser.length === 1 && rows.length <= 14; ch.gap = rows.length > 20 ? 40 : 70;
      var dai0 = rows.reduce(function (m, r) { return Math.max(m, String(r[b.x] == null ? '' : r[b.x]).length); }, 0);
      if (dai0 > 7 && rows.length > 10) ch.skip = Math.ceil(rows.length / 10);
    }
    else if (viz === 'line' || viz === 'area') {
      ch.type = viz === 'area' && ser.length === 1 ? 'area' : 'line'; ch.markers = rows.length <= 24;
      var dai = rows.reduce(function (m, r) { return Math.max(m, String(r[b.x] == null ? '' : r[b.x]).length); }, 0), moc = dai > 7 ? 8 : 12;
      if (rows.length > moc) ch.skip = Math.ceil(rows.length / moc);
    }
    else if (viz === 'stacked') { ch.type = 'bar'; ch.barDir = 'bar'; ch.grouping = b.pct ? 'percentStacked' : 'stacked'; lim = b.limit || 14; horiz = true; ch.gap = 45; ch.labels = false; }
    else if ((viz === 'donut' || viz === 'seg') && rows.length <= 8) { ch.type = 'doughnut'; ch.labels = true; }
    else { ch.type = 'bar'; ch.barDir = 'bar'; horiz = true; ch.labels = true; ch.noValAx = true; ch.gap = 45; lim = viz === 'funnel' ? rows.length : (b.limit || 12); if (viz === 'progress') { ch.max = 100; ch.min = 0; } }
    lim = Math.min(lim, rows.length);
    ch.cat = { c: catCol, r1: d1, r2: d1 + lim - 1 };
    // tiền: trục / nhãn rút gọn "tr", "tỷ"
    var laTien = ser.some(function (z) { var c = cols[z.c - off]; return (c && c.fmt || z.s.fmt || b.fmt) === 'money'; });
    if (laTien && ch.type !== 'doughnut') {
      var vmax = 0;
      rows.slice(0, lim).forEach(function (r) {
        var tong = 0; ser.forEach(function (z) { var v = Math.abs(toNum(r[z.s.col]) || 0); tong += v; if (v > vmax) vmax = v; });
        if (ch.grouping !== 'clustered' && tong > vmax) vmax = tong;
      });
      if (vmax >= 1e9) { ch.axFmt = '#,##0.0,,," tỷ"'; ch.lblFmt = '#,##0.0,," tr"'; }
      else if (vmax >= 1e6) { ch.axFmt = '#,##0,," tr"'; ch.lblFmt = '#,##0.0,," tr"'; }
    }
    ch.ser = ser.map(function (z) {
      var o = { c: z.c, name: { c: z.c, r: hr }, color: colorOf(z.j, z.s) }, pts = null, data = rows.slice(0, lim);
      if (ch.type === 'doughnut') pts = data.map(function (r, k) { return (b.colors && b.colors[r[b.label]]) || SERIES[k % SERIES.length]; });
      else if (viz === 'progress' && !b.neutral) {
        var th = b.thresholds || [50, 80];
        pts = data.map(function (r) { var p = toNum(r[b.value]) || 0; return STATUS[b.reverse ? (p > th[1] ? 'crit' : p > th[0] ? 'warn' : 'good') : (p < th[0] ? 'crit' : p < th[1] ? 'warn' : 'good')]; });
      } else if (viz === 'hbar' && b.statusOf) pts = data.map(function (r) { try { return STATUS[b.statusOf(r)] || null; } catch (e) { return null; } });
      else if (viz === 'funnel') pts = data.map(function (r, k) { return ORDINAL[Math.min(ORDINAL.length - 1, k + (data.length <= 4 ? 1 : 0))]; });
      if (pts) o.pts = pts;
      if (ch.type === 'doughnut') { // lát < 4%: ẩn nhãn % (đè nhau), vẫn có trong chú giải
        var tong = data.reduce(function (a, r) { return a + (toNum(r[z.s.col]) || 0); }, 0) || 1;
        o.hide = []; data.forEach(function (r, k) { if ((toNum(r[z.s.col]) || 0) / tong < 0.04) o.hide.push(k); });
      }
      return o;
    });
    var tall = horiz ? Math.max(14, Math.min(48, Math.round(lim * (ch.grouping === 'clustered' ? 1.35 : 1.6)) + 6)) : ch.type === 'doughnut' ? 16 : 19;
    ch.anchor = { c0: nc + 1, r0: hr - 1, c1: nc + 1 + (ch.type === 'doughnut' ? 8 : 11), r1: hr - 1 + tall };
    return ch;
  }
  Dash.prototype.blockSheet = function (h) {
    var b = h.b; if (b.viz === 'kpis' || b.viz === 'viec' || h.err || !h.rows) return null;
    if (h.card && h.card.style.display === 'none') return null;
    var rows = this.blockRows(h); if (!rows.length) return null;
    var cols = colsForExcel(b, rows);
    var sec = h.sec && this.spec.sections ? (this.spec.sections[h.sec.idx] || {}).title : '';
    var sub = h.subEl ? h.subEl.textContent : '';
    var extra = []; if (sec) extra.push('Mục: ' + sec); if (sub) extra.push(sub);
    if (b.locKhoang) { var kt = this.khoangText(h); if (kt) extra.push('Lọc: ' + kt); }
    if (h.sec && h.sec.loc && h.sec.loc.val) { var so = h.sec.loc.sel.options[h.sec.loc.sel.selectedIndex]; extra.push(h.sec.loc.d.label + ': ' + (so ? so.textContent : h.sec.loc.val)); }
    var note = [b.def ? 'Cách tính: ' + b.def : '', b.nguon ? 'Nguồn: ' + b.nguon : ''].filter(Boolean).join('\n');
    var sh = xlSheet(b.title, b.title, this.xlMeta(extra), cols, rows, { rank: !!b.rank, note: note, footer: this.spec.title + ' · ' + b.title });
    try { sh.chart = xlChart(b, cols, rows, sh, !!b.rank); } catch (e) { if (window.console) console.warn('[aidb] biểu đồ Excel', b.title, e); }
    return sh;
  };
  Dash.prototype.kpiSheet = function () {
    var me = this, list = [];
    me.blocks.forEach(function (h) {
      var b = h.b; if (b.viz !== 'kpis' || h.err || !h.rows) return;
      var kr = me.blockRows(h), sec = h.sec && me.spec.sections ? (me.spec.sections[h.sec.idx] || {}).title : '';
      (b.items || []).forEach(function (it) {
        var row = it.khoi && h.rowsBy ? ((h.rowsBy[it.khoi] || [])[0] || null) : (kr[0] || null);
        if (!row) return;
        var sub = ''; try { sub = it.sub ? (typeof it.sub === 'function' ? it.sub(row, fmt) : it.sub) : ''; } catch (e) { }
        list.push({ NHOM: sec || 'Chỉ số chính', CHISO: it.label + (it.unit ? ' (' + it.unit.trim() + ')' : ''), GT: row[it.col], KT: it.prev ? row[it.prev] : null,
          F: typeof it.fmt === 'function' ? 'dec2' : (it.fmt || 'num'), GHICHU: sub || '', CACHTINH: it.def || b.def || '' });
      });
    });
    if (!list.length) return null;
    var cols = [
      { col: 'NHOM', label: 'Mục', fmt: 'text' }, { col: 'CHISO', label: 'Chỉ số', fmt: 'text' },
      { col: 'GT', label: 'Giá trị', fmtOf: function (r) { return r.F; } }, { col: 'KT', label: 'Kỳ trước', fmtOf: function (r) { return r.F; } },
      { col: 'GHICHU', label: 'Ghi chú', fmt: 'text' }, { col: 'CACHTINH', label: 'Cách tính', fmt: 'text' }
    ];
    var sh = xlSheet('Tổng quan', 'Các chỉ số chính', me.xlMeta(), cols, list, { rank: true, footer: me.spec.title });
    sh.widths[6] = Math.min(sh.widths[6], 70); sh.widths[5] = Math.min(sh.widths[5], 45);
    return sh;
  };
  Dash.prototype.exportBlock = function (h) {
    var sh = this.blockSheet(h);
    if (!sh) { showPop(h.card || this.root, h.b.title, ['Khối này chưa có dữ liệu để xuất.']); return; }
    xlTai(XL.book([sh], h.b.title), h.b.title);
  };
  Dash.prototype.exportPage = function () {
    var me = this, bt = me.xlBtn, txt = bt ? bt.lastChild : null, old = txt ? txt.textContent : '';
    if (me._xuat) return; me._xuat = true;
    if (bt) { bt.disabled = true; txt.textContent = 'Đang chuẩn bị…'; }
    var t0 = Date.now(), seq = me.seq;
    function xong(err) { me._xuat = false; if (bt) { bt.disabled = false; txt.textContent = old; } if (err) showPop(bt || me.root, 'Xuất Excel', [err]); }
    me.loadPending().then(function () {
      (function cho() {
        var chua = me.blocks.filter(function (h) { return h.doneSeq !== me.seq; });
        if (chua.length && Date.now() - t0 < 120000 && seq === me.seq) { setTimeout(cho, 400); return; }
        try {
          var sheets = [], k = me.kpiSheet(); if (k) sheets.push(k);
          me.blocks.forEach(function (h) { var s = me.blockSheet(h); if (s) sheets.push(s); });
          if (!sheets.length) { xong('Chưa có dữ liệu để xuất.'); return; }
          xlTai(XL.book(sheets, me.spec.title), me.spec.title);
          xong();
        } catch (e) { if (window.console) console.error('[aidb] xuất Excel', e); xong('Không xuất được: ' + e.message); }
      })();
    }, function (e) { xong('Không tải đủ dữ liệu: ' + (e && e.message)); });
  };
  Dash.prototype.destroy = function () { window.removeEventListener('resize', this._onResize); if (this._onScroll) document.removeEventListener('scroll', this._onScroll, true); if (this._lazyTimer) clearInterval(this._lazyTimer); hideTip(); closePop(); ddDong(); };

  AIDB.mount = function (key, host, ctx) {
    var spec = AIDB.dashboards[key];
    if (!spec) { host.textContent = 'Chưa có dashboard cho vai trò này.'; return null; }
    if (AIDB.current) { try { AIDB.current.destroy(); } catch (e) { } }
    var d = new Dash(spec, host, ctx); AIDB.current = d;
    d.build();
    AIDB._dash = d;
    d.buildFilters().then(function () { d.loadAll(); }, function () { d.loadAll(); });
    return d;
  };
})();
