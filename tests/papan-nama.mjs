// The name signs over the ways out stay at one spot in the place while the player walks, and every one can be seen clear of the top bar.
// Run: serve the repo root on :8765, then  node tests/papan-nama.mjs   (SHOTS=folder keeps pictures)
import { chromium } from 'playwright'; import { BASE, INIT, noModel, assert } from './lib.mjs';
const b = await chromium.launch({ channel: 'chrome' }), p = await (await b.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(INIT); await noModel(p);
await p.addInitScript(() => { window.tulis = {}; const C = CanvasRenderingContext2D.prototype, f = C.fillText, d = C.drawImage; C.fillText = function (s) { if (this.canvas.id !== 'farm') this.canvas._s = s; return f.apply(this, arguments); }; C.drawImage = function (c, x, y, w) { if (this.canvas.id === 'farm' && c._s) (window.tulis[c._s] = window.tulis[c._s] || []).push([x + (w || c.width) / 2, y + 40]); return d.apply(this, arguments); }; });
await p.goto(BASE + '/#/tamu/demo'); await p.waitForSelector('#farm'); await p.waitForTimeout(1500);
await p.evaluate(async () => { document.querySelectorAll('.celebrate').forEach(x => x.remove()); });
for (const to of ['kebun', 'desa', 'kampung', 'hutan', 'sungai', 'mataair']) {
  const r = await p.evaluate(async to => { const f = await import('./js/farm.js'), W = await import('./js/world.js'); await f.travel(to, null); document.querySelectorAll('.celebrate').forEach(x => x.remove()); const seen = {}, bar = {}; let t;
    const go = async (x, z) => { const c = W.near(x, z); if (!c) return; f.me.path = []; f.me.x = (c[0] - 39.5) * .5; f.me.z = (c[1] - 39.5) * .5; W.view.snap = true; await new Promise(r => setTimeout(r, 120)); window.tulis = {}; await new Promise(r => setTimeout(r, 120)); for (const s in window.tulis) (seen[s] = seen[s] || []).push(...window.tulis[s]); };
    for (const [u, v] of [[0, 0], [-7, 0], [7, 0], [0, -7], [0, 7], [-5, 5], [5, -5]]) await go(...W.xz(u, v));
    const names = W.place.m.exits.filter(e => !e.door).map(e => e.to); return { here: W.place.m.exits.map(e => e.to), seen, top: W.view.top, min: -W.view.top * .35 }; }, to);
  const N = { kebun: 'Kebun', desa: 'Desa', kampung: 'Kampung', hutan: 'Hutan', sungai: 'Sungai', mataair: 'Mata Air', mushola: 'Mushola' }; let n = 0;
  for (const e of r.here) { const q = r.seen[N[e]]; if (!q) continue; n++; const d = Math.max(...q.map(a => Math.hypot(a[0] - q[0][0], a[1] - q[0][1]))); assert(d < .5, to + ': the sign "' + N[e] + '" does not move (' + d.toFixed(1) + ' px, ' + q.length + ' frames)'); assert(q[0][1] - 24 > r.min + r.top, to + ': "' + N[e] + '" can be seen under the top bar'); }
  assert(n > 0, to + ': ' + n + ' signs checked'); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/papan-' + to + '.png' }); }
assert(!errs.length, 'no page errors ' + errs.join('|')); await b.close(); process.exit(process.exitCode || 0);
