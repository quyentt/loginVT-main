/* =====================================================================
   AICreate Dashboard (aidb) — lõi vẽ dashboard tổng quan theo vai trò.
   - Gọi API XLHV_AICreate_Dashboard_MH (package AICREATE_DASHBOARD, chỉ đọc)
   - Biểu đồ SVG tự vẽ: kpis, bar, hbar, line/area, seg (tỷ trọng), donut,
     stacked, progress, funnel, table. Có tooltip, xem dạng bảng, tải Excel (CSV), in.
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
  function showTip(evt, title, rows) {
    var t = tip(); t.textContent = '';
    if (title) t.appendChild(el('div', 'tt', title));
    (rows || []).forEach(function (r) {
      var tr = el('div', 'tr'), sp = el('span');
      if (r.color) { var i = el('i'); i.style.background = r.color; sp.appendChild(i); }
      sp.appendChild(document.createTextNode(r.label || ''));
      tr.appendChild(sp); tr.appendChild(el('b', null, r.value)); t.appendChild(tr);
    });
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
    node.addEventListener('pointermove', function (e) { showTip(e, fnTitle(), fnRows()); });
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
    legend(host, ser, 'bar');
    var W = Math.max(280, host.clientWidth || 600), H = b.height || 250, padL = 46, padR = 10, padT = 18, padB = 34;
    var all = []; rows.forEach(function (r) { ser.forEach(function (s) { var v = toNum(r[s.col]); if (v !== null) all.push(v); }); });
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
    var showVals = ser.length === 1 && rows.length <= (b.maxLabels || 14) && bw >= 14;
    var xl = xLabels(rows, b.x), everyX = labelEvery(xl, iw);
    rows.forEach(function (r, i) {
      var cx = padL + band * i + band / 2, gx = cx - (bw * ser.length + 2 * (ser.length - 1)) / 2;
      ser.forEach(function (s, j) {
        var v = toNum(r[s.col]) || 0, y0 = y(Math.max(0, sc.min)), y1 = y(v), x = gx + j * (bw + 2);
        var p = sv('path', { class: 'm', d: barPath(x, Math.min(y0, y1), bw, Math.abs(y0 - y1), 4), fill: colorOf(j, s) });
        svg.appendChild(p);
        if (showVals && v !== 0) svg.appendChild(sv('text', { class: 't-val', x: x + bw / 2, y: y1 - 6, 'text-anchor': 'middle' }, f(v)));
      });
      var hit = sv('rect', { class: 'hit', x: padL + band * i, y: padT, width: band, height: ih });
      bindTip(hit, function () { return fmt.text(r[b.x]); }, function () {
        return ser.map(function (s, j) { return { label: s.label, value: fmt.full(s.fmt || b.fmt)(r[s.col]), color: colorOf(j, s) }; }).concat(extraTips(b, r));
      });
      svg.appendChild(hit);
      if (i % everyX === 0) svg.appendChild(sv('text', { x: cx, y: H - padB + 18, 'text-anchor': 'middle' }, trunc(xl[i], Math.max(6, Math.floor(band * everyX / 6.5)))));
    });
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
      var hit = sv('rect', { class: 'hit', x: 0, y: y, width: W, height: rowH });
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
      var hit = sv('rect', { class: 'hit', x: 0, y: y, width: W, height: rowH });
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
      var row = el('div', 'aidb-prog-r'), n = el('div', 'n', fmt.text(r[b.label])); n.title = fmt.text(r[b.label]);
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
    var lim = (opts && opts.all) ? 100000 : (b.limit || 10), sortCol = null, sortDir = -1, shown = lim;
    var tw = el('div', 'aidb-tw'), t = el('table', 'aidb-t'), thead = el('thead'), tbody = el('tbody'), trh = el('tr');
    if (b.rank) trh.appendChild(el('th', null, '#'));
    var maxOf = {};
    cols.forEach(function (c) {
      var th = el('th', c.fmt && c.fmt !== 'text' ? 'num' : null, c.label); th.appendChild(el('span', 's', '↕'));
      th.addEventListener('click', function () { if (sortCol === c.col) sortDir = -sortDir; else { sortCol = c.col; sortDir = -1; } draw(); });
      trh.appendChild(th);
      if (c.bar) maxOf[c.col] = Math.max.apply(null, rows.map(function (r) { return toNum(r[c.col]) || 0; }).concat([1]));
    });
    thead.appendChild(trh); t.appendChild(thead); t.appendChild(tbody); tw.appendChild(t); host.appendChild(tw);
    var more = el('div', 'aidb-more'); host.appendChild(more);
    function draw() {
      var data = rows.slice();
      if (sortCol) data.sort(function (a, c) {
        var x = toNum(a[sortCol]), y = toNum(c[sortCol]);
        if (x !== null && y !== null) return (x - y) * sortDir;
        return String(a[sortCol] || '').localeCompare(String(c[sortCol] || ''), 'vi') * sortDir;
      });
      tbody.textContent = '';
      data.slice(0, shown).forEach(function (r, i) {
        var tr = el('tr');
        if (b.rank) tr.appendChild(el('td', 'rk', String(i + 1)));
        cols.forEach(function (c) {
          var td = el('td', c.fmt && c.fmt !== 'text' ? 'num' : null);
          if (c.status) {
            var st = c.status(r); if (st) td.appendChild(el('span', 'aidb-chip ' + st[0], st[1])); else td.textContent = fmt.text(r[c.col]);
          } else {
            if (c.bar) { var mb = el('span', 'mb'); mb.style.width = Math.round(46 * (toNum(r[c.col]) || 0) / maxOf[c.col]) + 'px'; td.appendChild(mb); }
            td.appendChild(document.createTextNode(fmt.get(c.fmt || 'text')(r[c.col])));
          }
          if (c.title) td.title = fmt.text(r[c.title]);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      more.textContent = '';
      if (rows.length > shown) {
        var bt = el('button', null, 'Xem thêm (' + (rows.length - shown) + ' dòng)');
        bt.addEventListener('click', function () { shown = rows.length; draw(); });
        more.appendChild(bt);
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
      top.appendChild(ic); top.appendChild(el('div', 'aidb-kpi-l', it.label)); card.appendChild(top);
      var v = row ? row[it.col] : null, f = fmt.get(it.fmt), val = el('div', 'aidb-kpi-v');
      val.appendChild(document.createTextNode(row ? f(v) : '–'));
      if (it.unit) val.appendChild(el('small', null, it.unit));
      val.title = row ? fmt.full(it.fmt)(v) : '';
      card.appendChild(val);
      if (it.meter && row) {
        var p = toNum(row[it.meter]); var m = el('div', 'aidb-kpi-meter'), mi = el('i'); mi.style.width = Math.max(0, Math.min(100, p || 0)) + '%'; m.appendChild(mi); card.appendChild(m);
      }
      var foot = el('div', 'aidb-kpi-f');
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
          foot.appendChild(dl); foot.appendChild(document.createTextNode(it.prevLabel || 'so với kỳ trước'));
        }
      }
      if (row && it.sub) { var s = typeof it.sub === 'function' ? it.sub(row, fmt) : it.sub; if (s) foot.appendChild(el('span', null, s)); }
      if (foot.childNodes.length) card.appendChild(foot);
      if (it.def || b.def) {
        card.style.cursor = 'help';
        card.addEventListener('click', function (e) { e.stopPropagation(); showPop(card, it.label, [it.def || b.def], b.nguon ? 'Nguồn: ' + b.nguon : ''); });
      }
      wrap.appendChild(card);
    });
  }

  /* ---------------- xuất CSV (mở bằng Excel) ---------------- */
  function exportCsv(name, rows, cols) {
    cols = cols || Object.keys(rows[0] || {}).map(function (k) { return { col: k, label: k }; });
    var esc = function (v) { v = v === null || v === undefined ? '' : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [cols.map(function (c) { return esc(c.label); }).join(',')];
    rows.forEach(function (r) { lines.push(cols.map(function (c) { var v = r[c.col]; return esc(typeof v === 'number' ? String(v) : v); }).join(',')); });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'), d = new Date();
    var stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '_' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
    a.href = URL.createObjectURL(blob); a.download = (name || 'dashboard').replace(/[\\/:*?"<>|]/g, '').slice(0, 80) + '_' + stamp + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function colsForTable(b, rows) {
    if (b.columns) return b.columns;
    var cols = [], seen = {};
    function add(col, label, f) { if (col && !seen[col]) { seen[col] = 1; cols.push({ col: col, label: label || col, fmt: f }); } }
    add(b.x || b.label, b.xLabel || b.labelText || 'Nhóm', 'text');
    seriesOf(b).forEach(function (s) { add(s.col, s.label, s.fmt || b.fmt); });
    (b.tipCols || []).forEach(function (t) { add(t.col, t.label, t.fmt); });
    (b.items || []).forEach(function (it) { add(it.col, it.label, it.fmt); if (it.prev) add(it.prev, it.label + ' (kỳ trước)', it.fmt); });
    Object.keys(rows[0] || {}).forEach(function (k) { if (!seen[k] && !/_ID$|^ID$/.test(k)) add(k, k, typeof rows[0][k] === 'number' ? 'dec2' : 'text'); });
    return cols;
  }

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
    hbtn('print', 'In / PDF', function () { me.loadPending().then(function () { setTimeout(function () { window.print(); }, 350); }); });
    if (ctx.onBack) hbtn('grid', 'Danh sách vai trò', ctx.onBack);
    head.appendChild(hr); root.appendChild(head);
    // bộ lọc
    me.filterBar = el('div', 'aidb-filters'); root.appendChild(me.filterBar);
    // các mục
    me.secs = [];
    (spec.sections || []).forEach(function (sec, si) {
      var s = el('section', 'aidb-sec'); var secRec = { el: s, idx: si, seen: si === 0, blocks: [] }; me.secs.push(secRec);
      if (sec.title) {
        var sh = el('div', 'aidb-sec-h'); sh.appendChild(el('h2', null, sec.title)); if (sec.note) sh.appendChild(el('p', null, sec.note)); s.appendChild(sh);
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
  Dash.prototype.makeBlock = function (grid, b) {
    var me = this, h = { b: b };
    if (b.viz === 'kpis') {
      h.wrap = el('div', 'aidb-kpis'); grid.appendChild(h.wrap);
      (b.items || []).forEach(function () { var k = el('div', 'aidb-kpi aidb-loading'); k.appendChild(el('div', 'aidb-skel')); h.wrap.appendChild(k); });
      return h;
    }
    var card = el('div', 'aidb-card aidb-span-' + (b.span || 6));
    var ch = el('div', 'aidb-card-h'), tt = el('div');
    tt.appendChild(el('h3', null, b.title)); h.subEl = el('p', 'aidb-card-sub', b.subtitle || ''); tt.appendChild(h.subEl);
    ch.appendChild(tt);
    var act = el('div', 'aidb-card-act');
    function ib(ic, label, fn) { var bt = el('button', 'aidb-ib'); bt.type = 'button'; bt.title = label; bt.setAttribute('aria-label', label); bt.appendChild(icon(ic)); bt.addEventListener('click', function (e) { e.stopPropagation(); fn(bt); }); act.appendChild(bt); return bt; }
    if (b.def || b.nguon) ib('info', 'Cách tính', function (bt) { showPop(bt, b.title, [b.def], b.nguon ? 'Nguồn: ' + b.nguon : ''); });
    if (b.viz !== 'table') h.tblBtn = ib('table', 'Xem dạng bảng', function (bt) { h.asTable = !h.asTable; bt.classList.toggle('is-on', h.asTable); me.draw(h); });
    ib('download', 'Tải về Excel (CSV)', function () { if (h.rows && h.rows.length) exportCsv(b.title, h.rows, colsForTable(b, h.rows)); });
    ch.appendChild(act); card.appendChild(ch);
    h.body = el('div', 'aidb-card-b'); h.body.appendChild(el('div', 'aidb-skel')); card.appendChild(h.body);
    if (b.note || b.nguon) { var cf = el('div', 'aidb-card-f'); if (b.note) cf.appendChild(el('span', null, b.note)); else cf.appendChild(el('span', null, 'Nguồn: ' + b.nguon)); card.appendChild(cf); }
    grid.appendChild(card); h.card = card;
    return h;
  };
  Dash.prototype.params = function (b) {
    var f = this.filters, P = { strVaiTro_Id: this.ctx.roleId || '', strKhoi: b.khoi };
    P.strHocKy_Id = f.HOCKY || ''; P.strNamHoc = f.NAMHOC || ''; P.strDonVi_Id = f.DONVI || ''; P.strHe_Id = f.HE || '';
    P.strTuNgay = f.TUNGAY || ''; P.strDenNgay = f.DENNGAY || '';
    // bộ lọc riêng của mảng ('MANG.LOAI') → gửi trong ParamThamSo dạng LOAI=giá trị;... (package đọc bằng REGEXP_SUBSTR)
    var ts = b.thamSo ? [b.thamSo] : [];
    Object.keys(f).forEach(function (k) { if (k.indexOf('.') > 0 && f[k]) ts.push(k.split('.').pop() + '=' + f[k]); });
    P.strThamSo = ts.join(';');
    return P;
  };
  Dash.prototype.loadBlock = function (h, seq) {
    var me = this, b = h.b;
    if (h.card) h.card.classList.add('aidb-loading');
    if (h.wrap) Array.prototype.forEach.call(h.wrap.children, function (k) { k.classList.add('aidb-loading'); });
    var t0 = Date.now();
    // ô chỉ số có thể lấy từ nhiều khối (item.khoi) — dùng cho trang tổng quan nhiều mảng
    var khois = b.khoi ? [b.khoi] : [];
    if (b.viz === 'kpis') (b.items || []).forEach(function (it) { if (it.khoi && khois.indexOf(it.khoi) < 0) khois.push(it.khoi); });
    return Promise.all(khois.map(function (k) {
      var P = me.params(b); P.strKhoi = k;
      return me.fetch(P).then(function (r) { return { rows: Array.isArray(r) ? r : [] }; }, function (e) { return { err: e }; });
    })).then(function (res) {
      if (seq !== me.seq) return;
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
  // gộp các lời gọi trùng tham số trong cùng một lần tải (vd 1 khối dùng cho bảng + biểu đồ)
  Dash.prototype.fetch = function (P) {
    var me = this, key = JSON.stringify(P); me._cache = me._cache || {};
    if (!me._cache[key]) {
      me._cache[key] = limited(function () { return apiCall('LayKhoi', P); });
      me._cache[key].catch(function () { delete me._cache[key]; });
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
    var body = h.body; body.textContent = '';
    if (h.err) { me.state(body, 'err', 'Không tải được dữ liệu. ' + h.err.message, function () { me.loadBlock(h, me.seq); }); return; }
    var rows = h.rows || [];
    if (b.transform) { try { rows = b.transform(rows) || rows; } catch (e) { } }
    if (b.subtitleFn) { try { h.subEl.textContent = b.subtitleFn(rows, fmt) || b.subtitle || ''; } catch (e) { } }
    h.card.style.display = b.hideWhenEmpty && !rows.length ? 'none' : ''; me.syncSec(h);
    if (!rows.length) { me.state(body, 'empty', me.emptyText(b) || 'Chưa có dữ liệu cho phạm vi đang chọn.'); return; }
    if (b.insight) {
      try {
        var tx = b.insight(rows, fmt, me.filters);
        if (tx) { var ins = el('div', 'aidb-insight'); ins.appendChild(icon('bulb')); ins.appendChild(el('span', null, tx)); body.appendChild(ins); }
      } catch (e) { }
    }
    var cv = el('div'); body.appendChild(cv);
    if (h.asTable && b.viz !== 'table') { VIZ.table(cv, rows, { columns: colsForTable(b, rows), limit: 200 }, { all: true }); return; }
    var fn = VIZ[b.viz] || VIZ.table;
    try { fn(cv, rows, b); } catch (e) { me.state(body, 'err', 'Lỗi hiển thị: ' + e.message); if (window.console) console.error('[aidb]', b.khoi, e); }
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
  Dash.prototype.stamp = function () {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    this.stampEl.textContent = 'Dữ liệu trực tiếp · cập nhật ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ' ' + p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  };
  Dash.prototype.loadAll = function () {
    var me = this, seq = ++me.seq; me._cache = {};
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
  function ddBoDau(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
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
        sel.value = def; me.filters[code] = def; dd.refresh();
        sel.addEventListener('change', function () { me.filters[code] = sel.value; me.loadAll(); });
      }, function () { sel.textContent = ''; var o = el('option', null, '(không tải được)'); o.value = ''; sel.appendChild(o); });
    });
    if (me.spec.filterNote) bar.appendChild(el('div', 'aidb-f-note', me.spec.filterNote));
    return Promise.all(jobs);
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
  Dash.prototype.destroy = function () { window.removeEventListener('resize', this._onResize); if (this._onScroll) document.removeEventListener('scroll', this._onScroll, true); if (this._lazyTimer) clearInterval(this._lazyTimer); hideTip(); closePop(); ddDong(); };

  AIDB.mount = function (key, host, ctx) {
    var spec = AIDB.dashboards[key];
    if (!spec) { host.textContent = 'Chưa có dashboard cho vai trò này.'; return null; }
    if (AIDB.current) { try { AIDB.current.destroy(); } catch (e) { } }
    var d = new Dash(spec, host, ctx); AIDB.current = d;
    d.build();
    d.buildFilters().then(function () { d.loadAll(); }, function () { d.loadAll(); });
    return d;
  };
})();
