/*----------------------------------------------
--Thanh hiển thị bảng dùng chung: edu.tableView  (2026-12-07, Đông Á)
--Gắn vào 1 bảng bất kỳ: chọn CỠ CHỮ, MẬT ĐỘ (Siêu gọn / Gọn / Thoáng), ẨN/HIỆN CỘT, KÉO MÉP TIÊU ĐỀ để thu hẹp / nới cột.
--Lưu cài đặt riêng theo từng màn + từng bảng trên máy người dùng (localStorage).
--Bảng vẽ lại (tìm kiếm, phân trang, cột sinh động) vẫn giữ cài đặt: tự áp lại khi nội dung bảng thay đổi.
--Tự đọc tiêu đề bảng (kể cả tiêu đề nhiều dòng có rowspan/colspan) — không phải khai báo số thứ tự cột.
--
--Cách dùng (1 dòng):
--  edu.tableView.attach("tblXXX");
--  edu.tableView.attach("tblXXX", {
--      host: "#zoneNutHienThi",     // chỗ đặt thanh công cụ (mặc định: ngay trên bảng)
--      key: "TKGG.LopHocPhan",      // tên lưu cài đặt (mặc định: id bảng + tên file html của màn)
--      fonts: [12, 14, 15, 16, 18], defaultFont: 14,
--      defaultDensity: "auto",      // "auto" = Siêu gọn khi màn rộng <= 1440px, ngược lại Gọn
--      lock: ["Stt"],               // cột không cho ẩn (theo tên tiêu đề); cột chứa ô tích chọn luôn bị khóa
--      resizable: true,             // kéo mép phải tiêu đề cột để đổi độ rộng
--      onChange: function (cfg) {}  // gọi sau mỗi lần áp (VD đồng bộ thanh cuộn ngang)
--  });
--
--Tự gắn cho MỌI bảng đủ nhiều cột (v1.2, 2026-12-07 — bật ở App_Themes/Cms/Custom_V1/customs.js theo tên miền):
--  edu.tableView.auto({ minCols: 6 });   // bảng có id + thead, >= minCols cột lá, nằm trong root (mặc định #main-content-wrapper); bảng đã gắn tay thì giữ nguyên
--  Không muốn gắn 1 bảng: thêm class "no-tv" hoặc data-tv="off" (vào bảng hoặc khối cha).
--
--Màn chưa nạp sẵn file này thì tự nạp khi cần:
--  edu.tableView ? edu.tableView.attach(...) : $.getScript("Corei/tableview.js?v=1", function () { edu.tableView.attach(...); });
-----------------------------------------------*/
(function () {
    "use strict";
    if (!window.edu) window.edu = {};
    if (window.edu.tableView && window.edu.tableView.__ver) return;

    var VER = "1.2.2";
    var DENS = [
        { v: "compact", t: "Siêu gọn", py: 3, px: 4, lh: 1.25 },
        { v: "normal", t: "Gọn", py: 6, px: 6, lh: 1.35 },
        { v: "cozy", t: "Thoáng", py: 9, px: 9, lh: 1.45 }
    ];
    var instances = {};

    function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function getEl(x) {
        if (!x) return null;
        if (x.jquery) return x[0] || null;
        if (typeof x === "string") return document.getElementById(x.replace(/^#/, "")) || document.querySelector(x);
        return x;
    }

    // CSS chung (1 lần cho cả trang)
    function injectBaseCss() {
        if (document.getElementById("tv-base-css")) return;
        var css = ""
            + ".tv-auto-host:empty{display:none}"
            + ".tv-bar{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;background:#f8fafc;border:1px solid #dbe3ee;border-radius:6px;padding:4px 10px;font-size:12.5px;color:#334155;margin:0 0 8px 0}"
            + ".tv-grp{display:inline-flex;align-items:center;gap:4px}"
            + ".tv-lbl{font-weight:600;color:#475569;margin-right:2px;white-space:nowrap}"
            + ".tv-btn{border:1px solid #cbd5e1;background:#fff;color:#334155;padding:2px 8px;border-radius:4px;font-size:12px;line-height:1.4;cursor:pointer;transition:all .12s ease;user-select:none}"
            + ".tv-btn:hover{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8}"
            + ".tv-btn.active{background:#2563eb;border-color:#2563eb;color:#fff;font-weight:600}"
            + ".tv-btn:focus-visible{outline:2px solid #2563eb;outline-offset:1px}"
            + ".tv-sep{width:1px;height:18px;background:#cbd5e1;margin:0 2px}"
            + ".tv-pick{position:relative;display:inline-block}"
            + ".tv-menu{display:none;position:absolute;right:0;top:calc(100% + 4px);z-index:100050;min-width:260px;max-height:380px;overflow-y:auto;background:#fff;border:1px solid #cbd5e1;border-radius:6px;box-shadow:0 8px 24px rgba(15,23,42,.16);padding:8px 10px;text-align:left}"
            + ".tv-menu.open{display:block}"
            + ".tv-menu label{display:flex;align-items:center;gap:6px;font-weight:400;font-size:13px;margin:0;padding:3px 4px;border-radius:4px;cursor:pointer;color:#1e293b}"
            + ".tv-menu label:hover{background:#f1f5f9}"
            + ".tv-menu label.tv-sub{padding-left:22px}"
            + ".tv-menu label.tv-grp-h{font-weight:600}"
            + ".tv-menu .tv-foot{border-top:1px solid #e2e8f0;margin-top:6px;padding-top:6px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}"
            + ".tv-menu .tv-hint{font-size:11.5px;color:#64748b;margin:2px 4px 6px}"
            + "th.tv-th{position:relative}"
            + ".tv-grip{position:absolute;top:0;right:-3px;width:7px;height:100%;cursor:col-resize;z-index:3}"
            + ".tv-grip:hover,.tv-grip.drag{background:rgba(37,99,235,.35)}"
            + "body.tv-resizing,body.tv-resizing *{cursor:col-resize !important;user-select:none !important}";
        var st = document.createElement("style");
        st.id = "tv-base-css";
        st.appendChild(document.createTextNode(css));
        document.head.appendChild(st);
    }

    // Lưới ô của 1 nhóm dòng (thead/tbody/tfoot) có xét rowspan/colspan -> [{cell, row, col, span}]
    function gridOf(rows) {
        var occ = [], out = [];
        for (var r = 0; r < rows.length; r++) {
            occ[r] = occ[r] || [];
            var c = 0, cells = rows[r].cells;
            for (var i = 0; i < cells.length; i++) {
                var cell = cells[i];
                while (occ[r][c]) c++;
                // colspan gốc: nếu mình đã đổi (ẩn bớt cột) thì đọc lại bản gốc; nếu màn tự đổi colspan sau đó thì lấy giá trị mới
                var orig = cell.getAttribute("data-tv-colspan"), setv = cell.getAttribute("data-tv-cs-set");
                if (orig && Number(setv) !== cell.colSpan) { cell.removeAttribute("data-tv-colspan"); cell.removeAttribute("data-tv-cs-set"); orig = null; }
                var cs = Number(orig || cell.colSpan || 1) || 1;
                var rs = Math.max(1, cell.rowSpan || 1);
                out.push({ cell: cell, row: r, col: c, span: cs, rspan: rs });
                for (var y = 0; y < rs; y++) {
                    occ[r + y] = occ[r + y] || [];
                    for (var x = 0; x < cs; x++) occ[r + y][c + x] = true;
                }
                c += cs;
            }
        }
        return out;
    }

    function TableView(table, opts) {
        this.table = table;
        this.opts = opts;
        this.id = table.id || ("tv" + Math.random().toString(36).slice(2, 8));
        if (!table.id) table.id = this.id;
        var page = (location.hash || location.pathname || "").replace(/[?&].*$/, "");
        this.key = "tv_cfg::" + (opts.key || (page + "::" + this.id));
        this.cols = [];      // cột lá: {key, label, group, col, locked}
        this.groups = [];    // nhóm: {key, label, children:[col keys]}
        this.load();
        this.buildCss();
        this.buildBar();
        this.apply();
        this.observe();
    }

    TableView.prototype.load = function () {
        var o = this.opts, w = window.innerWidth || 1920;
        var defD = o.defaultDensity && o.defaultDensity !== "auto" ? o.defaultDensity : (w <= 1440 ? "compact" : "normal");
        var cfg = { font: o.defaultFont || 14, density: defD, hidden: [], widths: {} };
        try {
            var p = JSON.parse(localStorage.getItem(this.key) || "null");
            if (p && typeof p === "object") {
                if (o.fonts.indexOf(Number(p.font)) !== -1) cfg.font = Number(p.font);
                if (DENS.some(function (d) { return d.v === p.density; })) cfg.density = p.density;
                if (Array.isArray(p.hidden)) cfg.hidden = p.hidden.map(String);
                if (p.widths && typeof p.widths === "object") cfg.widths = p.widths;
            }
        } catch (e) { }
        if (o.fonts.indexOf(cfg.font) === -1) cfg.font = o.fonts[0];
        this.cfg = cfg;
    };

    TableView.prototype.save = function () {
        try { localStorage.setItem(this.key, JSON.stringify(this.cfg)); } catch (e) { }
    };

    // CSS riêng cho bảng: lặp #id 3 lần để thắng CSS sẵn có của màn (kể cả !important theo #id)
    TableView.prototype.buildCss = function () {
        var s = "#" + this.id, q = s + s + s;
        var css = ""
            + q + "{font-size:var(--tv-font) !important;line-height:var(--tv-lh) !important}"
            + q + " th," + q + " td{font-size:var(--tv-font) !important;padding:var(--tv-py) var(--tv-px) !important;line-height:var(--tv-lh) !important}"
            + q + " thead th{font-size:var(--tv-th-font) !important}"
            + q + " td a," + q + " td span," + q + " td .btn," + q + " td button," + q + " td label," + q + " td input:not([type=checkbox]):not([type=radio])," + q + " td select{font-size:var(--tv-font) !important}"
            + q + " .tv-col-hidden{display:none !important}"
            + q + ".tv-density-compact thead th:not(.tv-w)," + q + ".tv-density-compact tbody td:not(.tv-w){max-width:180px}";
        var st = document.getElementById("tv-css-" + this.id);
        if (!st) {
            st = document.createElement("style");
            st.id = "tv-css-" + this.id;
            document.head.appendChild(st);
        }
        st.textContent = css;
    };

    TableView.prototype.buildBar = function () {
        var me = this, o = this.opts;
        var bar = document.createElement("div");
        bar.className = "tv-bar";
        bar.setAttribute("data-tv-for", this.id);
        var h = '<div class="tv-grp" title="Chọn cỡ chữ hiển thị trong bảng"><span class="tv-lbl"><i class="fa fa-text-height"></i> Cỡ chữ:</span>';
        o.fonts.forEach(function (f) { h += '<button type="button" class="tv-btn" data-tv-font="' + f + '">' + f + '</button>'; });
        h += '</div><span class="tv-sep"></span>'
            + '<div class="tv-grp" title="Chọn độ gọn của bảng theo kích thước màn hình"><span class="tv-lbl"><i class="fa fa-compress"></i> Hiển thị:</span>';
        DENS.forEach(function (d) { h += '<button type="button" class="tv-btn" data-tv-density="' + d.v + '">' + d.t + '</button>'; });
        h += '</div><span class="tv-sep"></span>'
            + '<div class="tv-pick"><button type="button" class="tv-btn tv-pick-btn" aria-haspopup="true" aria-expanded="false" title="Ẩn hoặc hiện bớt các cột ít dùng"></button>'
            + '<div class="tv-menu" role="menu"></div></div>';
        bar.innerHTML = h;

        var host = getEl(o.host);
        if (host) {
            host.innerHTML = "";
            host.appendChild(bar);
        } else {
            var anchor = this.table.closest(".scroll-table-x") || this.table.parentNode;
            var top = anchor.previousElementSibling && anchor.previousElementSibling.classList.contains("scroll-table-top-x") ? anchor.previousElementSibling : anchor;
            top.parentNode.insertBefore(bar, top);
        }
        this.bar = bar;
        this.menu = bar.querySelector(".tv-menu");
        this.pickBtn = bar.querySelector(".tv-pick-btn");

        bar.addEventListener("click", function (e) {
            var b = e.target.closest("button");
            if (!b || !bar.contains(b)) return;
            if (b.hasAttribute("data-tv-font")) { me.cfg.font = Number(b.getAttribute("data-tv-font")); me.save(); me.apply(); }
            else if (b.hasAttribute("data-tv-density")) { me.cfg.density = b.getAttribute("data-tv-density"); me.save(); me.apply(); }
            else if (b === me.pickBtn) { e.stopPropagation(); me.toggleMenu(); }
        });
        this.menu.addEventListener("click", function (e) {
            e.stopPropagation();
            var b = e.target.closest("button");
            if (!b) return;
            var act = b.getAttribute("data-tv-act");
            if (act === "showall") { me.cfg.hidden = []; me.save(); me.apply(); }
            else if (act === "resetw") { me.cfg.widths = {}; me.save(); me.apply(); }
            else if (act === "close") { me.toggleMenu(false); }
        });
        this.menu.addEventListener("change", function (e) {
            var cb = e.target;
            if (!cb || cb.type !== "checkbox") return;
            var keys = (cb.getAttribute("data-tv-keys") || "").split("\u0001").filter(Boolean);
            var hid = me.cfg.hidden.filter(function (k) { return keys.indexOf(k) === -1; });
            if (!cb.checked) hid = hid.concat(keys);
            me.cfg.hidden = hid;
            me.save();
            me.apply();
        });
        document.addEventListener("click", function () { me.toggleMenu(false); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") me.toggleMenu(false); });
    };

    TableView.prototype.toggleMenu = function (force) {
        var open = typeof force === "boolean" ? force : !this.menu.classList.contains("open");
        if (open) this.renderMenu();
        this.menu.classList.toggle("open", open);
        this.pickBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };

    // Đọc tiêu đề -> danh sách cột lá + nhóm
    TableView.prototype.readHeader = function () {
        var thead = this.table.tHead;
        this.cols = []; this.groups = [];
        if (!thead || !thead.rows.length) return;
        var rows = Array.prototype.slice.call(thead.rows);
        var g = gridOf(rows), nRow = rows.length, lockNames = (this.opts.lock || []).map(function (s) { return String(s).toLowerCase(); });
        var seen = {}, me = this;
        // ô tiêu đề cha = ô không chạm dòng cuối (kể cả nhóm chỉ có 1 cột con)
        var parents = g.filter(function (x) { return x.row + x.rspan < nRow; });
        g.forEach(function (x) {
            if (x.row + x.rspan !== nRow) return;      // chỉ lấy ô chạm dòng cuối = cột lá
            for (var k = 0; k < x.span; k++) {
                var par = null;
                parents.forEach(function (p) { if (x.col + k >= p.col && x.col + k < p.col + p.span && p.row < x.row) par = p; });
                var label = txt(x.cell) || ("Cột " + (x.col + k + 1));
                var gl = par ? txt(par.cell) : "";
                var key = (gl ? gl + " › " : "") + label;
                if (seen[key]) { seen[key]++; key += " #" + seen[key]; } else seen[key] = 1;
                var locked = !!x.cell.querySelector("input[type=checkbox]") || lockNames.indexOf(label.toLowerCase()) !== -1 || x.span > 1
                    || (!gl && /^(stt|tt|#)$/i.test(label));
                me.cols.push({ key: key, label: label, group: gl, col: x.col + k, th: x.span === 1 ? x.cell : null, locked: locked });
            }
        });
        parents.forEach(function (p) {
            var ch = me.cols.filter(function (c) { return c.col >= p.col && c.col < p.col + p.span; });
            me.groups.push({ label: txt(p.cell), col: p.col, keys: ch.filter(function (c) { return !c.locked; }).map(function (c) { return c.key; }) });
        });
    };

    TableView.prototype.renderMenu = function () {
        var me = this, hid = this.cfg.hidden, h = "";
        h += '<div class="tv-hint">Bỏ tích để ẩn cột. Kéo mép phải tiêu đề cột để thu hẹp / nới rộng.</div>';
        var shownGroup = {};
        this.cols.forEach(function (c) {
            if (c.locked) return;
            if (c.group) {
                var gr = me.groups.filter(function (x) { return x.label === c.group && c.col >= x.col; }).pop();
                if (gr && !shownGroup[gr.label + gr.col]) {
                    shownGroup[gr.label + gr.col] = true;
                    var allHid = gr.keys.length && gr.keys.every(function (k) { return hid.indexOf(k) !== -1; });
                    h += '<label class="tv-grp-h"><input type="checkbox" data-tv-keys="' + esc(gr.keys.join("\u0001")) + '"' + (allHid ? "" : " checked") + '> ' + esc(gr.label) + ' (cả nhóm)</label>';
                }
                h += '<label class="tv-sub"><input type="checkbox" data-tv-keys="' + esc(c.key) + '"' + (hid.indexOf(c.key) === -1 ? " checked" : "") + '> ' + esc(c.label) + '</label>';
            } else {
                h += '<label><input type="checkbox" data-tv-keys="' + esc(c.key) + '"' + (hid.indexOf(c.key) === -1 ? " checked" : "") + '> ' + esc(c.label) + '</label>';
            }
        });
        if (!this.cols.some(function (c) { return !c.locked; })) h += '<div class="tv-hint">Bảng chưa có cột để chọn.</div>';
        h += '<div class="tv-foot"><button type="button" class="tv-btn" data-tv-act="showall">Hiện tất cả</button>'
            + '<button type="button" class="tv-btn" data-tv-act="resetw" title="Trả độ rộng các cột đã kéo về mặc định">Độ rộng mặc định</button>'
            + '<button type="button" class="tv-btn" data-tv-act="close">Đóng</button></div>';
        this.menu.innerHTML = h;
    };

    // Áp cấu hình lên bảng (gọi lại sau mỗi lần bảng vẽ lại)
    TableView.prototype.apply = function () {
        var me = this, t = this.table, cfg = this.cfg;
        this._busy = true;
        var d = DENS.filter(function (x) { return x.v === cfg.density; })[0] || DENS[1];
        t.style.setProperty("--tv-font", cfg.font + "px");
        t.style.setProperty("--tv-th-font", Math.max(12, cfg.font - 0.5) + "px");
        t.style.setProperty("--tv-py", d.py + "px");
        t.style.setProperty("--tv-px", d.px + "px");
        t.style.setProperty("--tv-lh", d.lh);
        t.classList.remove("tv-density-compact", "tv-density-normal", "tv-density-cozy");
        t.classList.add("tv-on", "tv-density-" + d.v);

        this.readHeader();
        // còn giữ khóa của cột không còn trên bảng (cột sinh động chưa vẽ) -> vẫn lưu, chỉ không áp
        var hidCols = {};
        this.cols.forEach(function (c) { if (!c.locked && cfg.hidden.indexOf(c.key) !== -1) hidCols[c.col] = true; });
        var widthOf = {};
        this.cols.forEach(function (c) { if (cfg.widths[c.key]) widthOf[c.col] = cfg.widths[c.key]; });

        [t.tHead, t.tFoot].concat(Array.prototype.slice.call(t.tBodies)).forEach(function (sec) {
            if (!sec || !sec.rows.length) return;
            gridOf(Array.prototype.slice.call(sec.rows)).forEach(function (x) {
                var cell = x.cell, vis = 0;
                for (var k = 0; k < x.span; k++) if (!hidCols[x.col + k]) vis++;
                if (x.span > 1 || cell.hasAttribute("data-tv-colspan")) {
                    if (!cell.hasAttribute("data-tv-colspan")) cell.setAttribute("data-tv-colspan", x.span);
                    cell.colSpan = Math.max(1, vis);
                    cell.setAttribute("data-tv-cs-set", cell.colSpan);
                }
                cell.classList.toggle("tv-col-hidden", vis === 0);
                var w = x.span === 1 ? widthOf[x.col] : null;
                if (w) {
                    cell.style.width = cell.style.minWidth = cell.style.maxWidth = w + "px";
                    cell.classList.add("tv-w");
                } else if (cell.classList.contains("tv-w")) {
                    cell.style.width = cell.style.minWidth = cell.style.maxWidth = "";
                    cell.classList.remove("tv-w");
                }
            });
        });

        if (this.opts.resizable) this.addGrips();

        // thanh công cụ
        Array.prototype.forEach.call(this.bar.querySelectorAll("[data-tv-font]"), function (b) { b.classList.toggle("active", Number(b.getAttribute("data-tv-font")) === cfg.font); });
        Array.prototype.forEach.call(this.bar.querySelectorAll("[data-tv-density]"), function (b) { b.classList.toggle("active", b.getAttribute("data-tv-density") === cfg.density); });
        var nHid = Object.keys(hidCols).length;
        this.pickBtn.innerHTML = nHid ? '<i class="fa fa-columns"></i> Đã ẩn ' + nHid + ' cột <i class="fa fa-caret-down"></i>'
                                      : '<i class="fa fa-columns"></i> Cột hiển thị <i class="fa fa-caret-down"></i>';
        this.pickBtn.classList.toggle("active", nHid > 0);
        if (this.menu.classList.contains("open")) this.renderMenu();

        this._busy = false;
        if (typeof this.opts.onChange === "function") { try { this.opts.onChange(cfg); } catch (e) { } }
    };

    TableView.prototype.addGrips = function () {
        var me = this;
        this.cols.forEach(function (c) {
            if (!c.th || c.locked && c.th.querySelector("input[type=checkbox]")) return;
            c.th.classList.add("tv-th");
            var g = c.th.querySelector(":scope > .tv-grip");
            if (!g) {
                g = document.createElement("span");
                g.className = "tv-grip";
                g.title = "Kéo để thu hẹp / nới rộng cột. Bấm đúp để về mặc định.";
                c.th.appendChild(g);
            }
            g.setAttribute("data-tv-key", c.key);
            if (g._tvBound) return;
            g._tvBound = true;
            g.addEventListener("mousedown", function (e) { me.startResize(e, g); });
            g.addEventListener("click", function (e) { e.stopPropagation(); });
            g.addEventListener("dblclick", function (e) {
                e.stopPropagation();
                delete me.cfg.widths[g.getAttribute("data-tv-key")];
                me.save(); me.apply();
            });
        });
    };

    TableView.prototype.startResize = function (e, grip) {
        if (e.button !== 0) return;
        e.preventDefault(); e.stopPropagation();
        var me = this, th = grip.parentNode, key = grip.getAttribute("data-tv-key");
        var x0 = e.clientX, w0 = th.getBoundingClientRect().width, w = w0;
        grip.classList.add("drag");
        document.body.classList.add("tv-resizing");
        var col = (this.cols.filter(function (c) { return c.key === key; })[0] || {}).col;
        var cells = [];
        [this.table.tFoot].concat(Array.prototype.slice.call(this.table.tBodies)).forEach(function (sec) {
            if (!sec || !sec.rows.length) return;
            gridOf(Array.prototype.slice.call(sec.rows)).forEach(function (x) { if (x.col === col && x.span === 1) cells.push(x.cell); });
        });
        cells.push(th);
        function mv(ev) {
            w = Math.max(36, Math.round(w0 + ev.clientX - x0));
            cells.forEach(function (c) { c.style.width = c.style.minWidth = c.style.maxWidth = w + "px"; c.classList.add("tv-w"); });
        }
        function up() {
            document.removeEventListener("mousemove", mv);
            document.removeEventListener("mouseup", up);
            grip.classList.remove("drag");
            document.body.classList.remove("tv-resizing");
            if (Math.abs(w - w0) >= 2) { me.cfg.widths[key] = w; me.save(); }
            me.apply();
        }
        document.addEventListener("mousemove", mv);
        document.addEventListener("mouseup", up);
    };

    // Bảng vẽ lại -> áp lại (gom nhiều thay đổi liên tiếp thành 1 lần)
    TableView.prototype.observe = function () {
        var me = this;
        if (!window.MutationObserver) return;
        this.mo = new MutationObserver(function (list) {
            if (me._busy) return;
            var real = list.some(function (m) {
                return Array.prototype.some.call(m.addedNodes, function (n) { return !(n.classList && n.classList.contains("tv-grip")); })
                    || Array.prototype.some.call(m.removedNodes, function (n) { return !(n.classList && n.classList.contains("tv-grip")); });
            });
            if (!real) return;
            clearTimeout(me._t);
            me._t = setTimeout(function () { me.apply(); }, 60);
        });
        this.mo.observe(this.table, { childList: true, subtree: true });
    };

    TableView.prototype.destroy = function () {
        if (this.mo) this.mo.disconnect();
        if (this.bar && this.bar.parentNode) this.bar.parentNode.removeChild(this.bar);
        var st = document.getElementById("tv-css-" + this.id);
        if (st) st.parentNode.removeChild(st);
        delete instances[this.id];
    };

    // ---- Tự gắn (v1.2): quét các bảng trên trang, gắn cho bảng đủ nhiều cột ----
    var autoOpts = null, autoTimer = null;
    function leafCount(t) {
        var th = t.tHead;
        if (!th || !th.rows.length) return 0;
        var rows = Array.prototype.slice.call(th.rows), n = rows.length;
        return gridOf(rows).reduce(function (s, x) { return x.row + x.rspan === n ? s + x.span : s; }, 0);
    }
    function autoHost(t) {
        var anchor = t, p = t.parentNode;
        if (p && p.classList && (p.classList.contains("table-responsive") || p.classList.contains("scroll-table-x"))) anchor = p;
        var prev = anchor.previousElementSibling;
        if (prev && prev.classList.contains("scroll-table-top-x")) { anchor = prev; prev = anchor.previousElementSibling; }
        if (prev && prev.classList.contains("tv-auto-host")) return prev;   // bảng vẽ lại: dùng lại chỗ cũ
        var host = document.createElement("div");
        host.className = "tv-auto-host";
        anchor.parentNode.insertBefore(host, anchor);
        return host;
    }
    // v1.2.2: bảng nằm trong khối đang ẩn (vd 2 bảng chi tiết display:none của Lớp học phần ĐKH) thì giấu luôn thanh của nó,
    // vì thanh đặt NGOÀI khối ẩn nên trước đây vẫn hiện -> 3 thanh chồng nhau. Bảng hiện lại thì thanh hiện lại.
    function autoSyncVis() {
        for (var id in instances) {
            var it = instances[id];
            if (!it || !it.opts || !it.opts.__auto || !it.bar) continue;
            var host = it.bar.parentNode;
            if (!host || !host.classList || !host.classList.contains("tv-auto-host")) continue;
            var show = !!(it.table && it.table.isConnected && it.table.getClientRects().length);
            var want = show ? "" : "none";
            if (host.style.display !== want) host.style.display = want;
        }
    }
    function autoScan() {
        autoTimer = null;
        if (!autoOpts) return;
        var root = (autoOpts.root && document.querySelector(autoOpts.root)) || document;   // mặc định: vùng nội dung màn hình (bỏ hộp chat, thanh bên)
        var list = root.querySelectorAll("table[id]");
        for (var i = 0; i < list.length; i++) {
            var t = list[i];
            try {
                var cur = instances[t.id];
                if (cur && cur.table === t) continue;                       // đã gắn (tay hoặc tự động)
                if (!t.tHead || !t.tBodies.length) continue;
                if (t.closest(".tv-bar, .no-tv, [data-tv='off'], .dataTables_wrapper")) continue;
                var sig = t.tHead.rows.length + ":" + t.tHead.innerHTML.length;
                if (t._tvSig === sig) continue;                              // đã xét, chưa đủ cột
                if (leafCount(t) < autoOpts.minCols) { t._tvSig = sig; continue; }
                var o = { host: autoHost(t), lock: ["stt"], __auto: true };
                for (var k in autoOpts) if (k !== "minCols" && k !== "root") o[k] = autoOpts[k];
                window.edu.tableView.attach(t, o);
            } catch (e) { if (window.console) console.log("tableView.auto " + t.id + ": " + e); }
        }
    autoSyncVis();
    }

    window.edu.tableView = {
        __ver: VER,
        attach: function (table, opts) {
            var t = getEl(table);
            if (!t || t.tagName !== "TABLE") return null;
            injectBaseCss();
            if (instances[t.id]) instances[t.id].destroy();   // màn mở lại -> gắn lại sạch
            var o = {};
            opts = opts || {};
            for (var k in opts) o[k] = opts[k];
            o.fonts = Array.isArray(o.fonts) && o.fonts.length ? o.fonts.map(Number) : [12, 14, 15, 16, 18];
            if (o.resizable !== false) o.resizable = true;
            var inst = new TableView(t, o);
            instances[t.id] = inst;
            return inst;
        },
        get: function (table) { var t = getEl(table); return t ? instances[t.id] || null : null; },
        refresh: function (table) { var i = this.get(table); if (i) i.apply(); },
        auto: function (opts) {
            if (autoOpts || !window.MutationObserver) return;
            autoOpts = { minCols: 6, root: "#main-content-wrapper" };
            opts = opts || {};
            for (var k in opts) autoOpts[k] = opts[k];
            autoOpts.minCols = Number(autoOpts.minCols) || 6;
            injectBaseCss();
            new MutationObserver(function () {
                if (!autoTimer) autoTimer = setTimeout(autoScan, 300);
            }).observe(document.body, { childList: true, subtree: true });
            autoScan();
            setInterval(autoSyncVis, 500);
        }
    };
})();
