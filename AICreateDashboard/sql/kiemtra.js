// Kiem tra 1 trang dashboard: nap spec dashboards/<KEY>.js, goi THAT tung khoi qua proxy 127.0.0.1:8767,
// bao: loi, so dong, ms, cot spec dung ma du lieu khong co, khoi rong, transform/insight/subtitle/status nem loi.
// Dung: node kiemtra.js <KEY> [k=v ...]   (vd strHocKy_Id=... strDonVi_Id=...)
const fs = require('fs'), path = require('path'), vm = require('vm');
const KEY = process.argv[2]; const extra = Object.fromEntries(process.argv.slice(3).map(x => x.split(/=(.*)/s).slice(0, 2)));
const ROOT = 'D:/Cloud/Dropbox/LoginVTGit/AICreateDashboard';
let spec = null;
const ctx = { AIDB: { register: s => { spec = s; } }, console, window: {} };
ctx.window.AIDB = ctx.AIDB; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'dashboards', KEY + '.js'), 'utf8'), ctx);
if (!spec) { console.log('KHONG REGISTER'); process.exit(1); }
const fmt = new Proxy({}, { get: () => (v => String(v)) });
const blocks = []; (spec.sections || []).forEach(s => (s.blocks || []).forEach(b => blocks.push(b)));
const cache = {};
async function call(khoi) {
  const once = () => fetch('http://127.0.0.1:8767/api', { method: 'POST', body: JSON.stringify({ method: 'LayKhoi', data: Object.assign({ strKhoi: khoi }, extra) }) }).then(r => r.json());
  const retry = (n) => once().catch(e => n > 0 ? new Promise(ok => setTimeout(ok, 1500)).then(() => retry(n - 1)) : { err: 'proxy: ' + e.message, rows: [] });
  if (!cache[khoi]) cache[khoi] = retry(4);
  return cache[khoi];
}
function colsUsed(b) {
  const c = [];
  ['x', 'label', 'value', 'meter'].forEach(k => { if (typeof b[k] === 'string') c.push(b[k]); });
  (Array.isArray(b.y) ? b.y : b.y ? [b.y] : []).forEach(s => c.push(typeof s === 'string' ? s : s.col));
  (b.tipCols || []).forEach(t => c.push(t.col));
  (b.columns || []).forEach(t => { c.push(t.col); if (t.title) c.push(t.title); });
  (b.items || []).filter(t => !t.khoi || t.khoi === b.khoi).forEach(t => { c.push(t.col); if (t.prev) c.push(t.prev); if (t.meter) c.push(t.meter); });
  return [...new Set(c.filter(Boolean))];
}
(async () => {
  let bad = 0; console.log(`== ${KEY}: ${spec.title} — ${blocks.length} khoi, bo loc ${JSON.stringify(spec.filters || [])}`);
  for (const f0 of (spec.filters || [])) {
    const f = typeof f0 === 'string' ? { code: f0 } : f0; if (f.code === 'KHOANGNGAY') continue;
    const loai = f.loai || f.code;
    const r = await fetch('http://127.0.0.1:8767/api', { method: 'POST', body: JSON.stringify({ method: 'LayBoLoc', data: { strLoai: loai, strThamSo: f.thamSo || '' } }) }).then(r => r.json()).catch(e => ({ err: 'proxy: ' + e.message }));
    const rows = r.rows || [];
    console.log(`  bo loc ${loai}${f.thamSo ? '(' + f.thamSo + ')' : ''}: ${r.err ? 'LOI ' + r.err : rows.length + ' dong' + (rows.length ? ' — ' + rows.slice(0, 6).map(x => x.TEN + (Number(x.MACDINH) === 1 ? '*' : '')).join(', ') : '')}`);
    if (r.err || !rows.length) bad++;
  }
  const res = await Promise.all(blocks.map(b => b.khoi ? call(b.khoi) : Promise.resolve({ rows: [{}], ms: 0 })));
  // ô chỉ số lấy từ khối khác (item.khoi)
  for (const b of blocks.filter(b => b.viz === 'kpis')) for (const it of (b.items || []).filter(t => t.khoi && t.khoi !== b.khoi)) {
    const r = await call(it.khoi); const row = (r.rows || [])[0]; const need = [it.col, it.prev, it.meter].filter(Boolean);
    const miss = row ? need.filter(c => !(c in row)) : need;
    const bad1 = r.err || !row || miss.length; if (bad1) bad++;
    console.log(`${bad1 ? '✗' : '✓'} o chi so "${it.label}" <- ${it.khoi}.${it.col} = ${row ? row[it.col] : '-'} ${r.ms || ''} ms ${r.err ? 'LOI: ' + r.err : ''}${miss.length ? ' THIEU COT: ' + miss.join(',') + (row ? ' | co: ' + Object.keys(row).join(', ') : '') : ''}`);
  }
  blocks.forEach((b, i) => {
    const r = res[i]; let rows = r.rows || []; const msgs = [];
    if (r.err) msgs.push('LOI: ' + r.err);
    if (b.transform) { try { rows = b.transform(rows) || rows; } catch (e) { msgs.push('transform nem loi: ' + e.message); } }
    const have = new Set(Object.keys(rows[0] || {}));
    if (rows.length) { const miss = colsUsed(b).filter(c => !have.has(c)); if (miss.length) msgs.push('THIEU COT: ' + miss.join(', ') + ' | co: ' + [...have].join(', ')); }
    else if (!r.err) msgs.push('RONG (0 dong)');
    for (const fn of ['insight', 'subtitleFn']) if (b[fn] && rows.length) { try { b[fn](rows, fmt, {}); } catch (e) { msgs.push(fn + ' nem loi: ' + e.message); } }
    (b.items || []).forEach(it => { if (typeof it.sub === 'function' && rows.length) { try { it.sub(rows[0], fmt); } catch (e) { msgs.push('sub ' + it.col + ' nem loi: ' + e.message); } } });
    (b.columns || []).forEach(c => { if (c.status && rows.length) { try { c.status(rows[0]); } catch (e) { msgs.push('status ' + c.col + ' nem loi: ' + e.message); } } });
    const serious = msgs.some(m => /LOI|THIEU|nem loi/.test(m)); if (serious) bad++;
    console.log(`${serious ? '✗' : msgs.length ? '!' : '✓'} ${b.khoi} [${b.viz}] "${b.title || ''}" ${rows.length} dong ${r.ms} ms ${msgs.join(' ; ')}`);
  });
  console.log(bad ? `=> ${bad} khoi CO LOI` : '=> TAT CA KHOI OK'); process.exit(bad ? 2 : 0);
})();
