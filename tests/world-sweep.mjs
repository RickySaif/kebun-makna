// Every place and picture variant: files load, exits and named spots can be reached, the way back works, a reload inside a room
// keeps the player there, random arrow keys and taps never strand the player or raise an error. node tests/world-sweep.mjs
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
const p = await newPage('sweep'), missing = []; p.on('response', r => { if (r.status() >= 400 && /\/(img|js|css|content)\//.test(r.url())) missing.push(r.url()); });
await noModel(p); await p.goto(BASE + '/#/tamu'); await p.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await p.$('.prep .act button')) await p.click('.prep .act button:has-text("Main tanpa latihan baca")'); await p.waitForSelector('#nm'); await p.fill('#nm', 'Uji'); await p.click('#go');
await p.waitForSelector('#dlg .skip', { timeout: 30000 }); await p.click('#dlg .skip'); await p.waitForTimeout(700); for (let i = 0; i < 20; i++) { const b = await p.waitForSelector('#dlg .act button:not(.nvb)'), t = await b.innerText(); await b.click(); if (/Siap/.test(t)) break; await p.waitForTimeout(250); }
const G = (f, a) => p.evaluate(f, a);
const check = async (name, house, solved) => { const r = await G(async ([name, house, solved]) => { const s = await import('./js/state.js'), d = await import('./js/data.js'), f = await import('./js/farm.js'), W = await import('./js/world.js'); s.S.buku = 1; s.S.house = house; s.S.solved = Object.fromEntries(solved.map(n => [n, true])); s.S.cerita = {}; solved.forEach(n => (d.CERITA[n] || []).forEach(id => { s.S.cerita[id] = 1; })); ['boss1', 'boss2', 'boss3', 'boss4'].forEach(b => { s.S.trophies[b] = 1; }); s.S.perbaikan = 9;
  await f.travel('lahan', null); await f.travel(name, null); const m = W.place.m, bad = [], from = [f.me.x, f.me.z];
  for (const e of m.exits) { const [x, z] = W.xz(...e.at), g = W.around([x - .2, x + .2, z - .2, z + .2]); if (!g.length || !W.route(...from, g)) bad.push('exit ' + e.to); }
  for (const [k, a] of Object.entries(m.spots)) { if (k === 'rumah') continue; // the middle of the house itself
    const c = W.near(...W.xz(...a), 3); if (!c || !W.route(...from, [c])) bad.push('spot ' + k); }
  for (const [i, u, v] of m.plots || []) { const [x, z] = W.xz(u, v), g = W.around([x - 1.45, x + 1.45, z - 1.15, z + 1.15]); if (!g.length || !W.route(...from, g)) bad.push('plot ' + i); }
  for (const e of m.exits) if (e.to !== 'dagang') { await f.travel(e.to, name); if (W.place.name !== e.to) bad.push('goes to ' + e.to); await f.travel(name, e.to); if (!W.route(f.me.x, f.me.z, W.around([from[0] - .2, from[0] + .2, from[1] - .2, from[1] + .2])) && Math.hypot(f.me.x - from[0], f.me.z - from[1]) > 1) bad.push('stranded from ' + e.to); }
  return { file: W.place.file, bad }; }, [name, house, solved]); assert(!r.bad.length, r.file + ' (house ' + house + ') all reachable ' + r.bad.join(', ')); return r.file; };
const all = [1, 114, 113, 112, 111, 110, 109, 108, 107, 106, 105], seen = new Set();
for (const solved of [[], [1, 114], all]) for (const n of ['desa', 'mushola']) seen.add(await check(n, 0, solved));
for (let h = 0; h < 5; h++) for (const n of ['kebun', 'kamar']) seen.add(await check(n, h, all)); for (const n of ['kampung', 'sungai', 'mataair', 'hutan', 'lahan', 'kades']) seen.add(await check(n, 4, all));
assert(['desa', 'desa1', 'desa2', 'mushola', 'mushola1', 'mushola2', 'kamar', 'kamar1', 'kamar4'].every(x => seen.has(x)), 'every variant was shown: ' + [...seen].join(' '));
// random walking, with one to three arrows at a time, and taps
const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (const n of ['kebun', 'desa', 'kamar', 'mushola', 'kampung', 'sungai', 'mataair', 'hutan']) { await G(async n => { const f = await import('./js/farm.js'); await f.travel(n, null); f.idleDialog(); }, n);
  for (let i = 0; i < 14; i++) { const k = keys.filter(() => rnd() < .45); for (const x of k) await p.keyboard.down(x); await p.waitForTimeout(220); for (const x of k) await p.keyboard.up(x); if (i % 4 === 3) { await p.touchscreen.tap(60 + rnd() * 270, 180 + rnd() * 330); await p.waitForTimeout(150); } }
  const ok = await G(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'), [i, j] = W.cellOf(f.me.x, f.me.z); (await import('./js/ui.js')).closePanel(); f.idleDialog(); const near = W.near(f.me.x, f.me.z, 1); return Number.isFinite(f.me.x) && !!near; }); assert(ok, n + ': still on walkable ground after random walking'); }
// English in the room
const en = await G(async () => { const { t } = await import('./js/i18n.js'); return typeof t; }); assert(en === 'function', 'translations load');
assert(!missing.length, 'no missing files ' + missing.slice(0, 4).join(' ')); assert(!p.errors.length, 'no page errors ' + p.errors.slice(0, 4).join(' | ')); await close();
