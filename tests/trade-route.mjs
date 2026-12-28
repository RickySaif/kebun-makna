// Perjalanan Dagang from the first gate to the last call, on a phone: walks every tile of the way in all six areas, meets
// everyone, answers the customers and goes home again. Guest mode, no account, no model. The surah lessons themselves are
// marked as learned (other tests play them); every scene, card, sale, question, explanation, rope and exit is real.
// START=n STOP=m walks only a part, so parts can run at the same time (0–11, 11–21, 21–33).
import fs from 'node:fs';
import { INIT, noModel, BASE, launch, close } from './lib.mjs';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) { bad++; process.exitCode = 1; } }, SHOT = process.env.SHOTS;
const b = await launch(), p = await (await b.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() === 404 && r.url().startsWith(BASE)) errs.push('404 ' + r.url()); });
await p.addInitScript(INIT); await noModel(p); await p.goto(BASE + '/#/tamu/demo'); await p.waitForSelector('#farm');
await p.evaluate(async () => {
  const st = await import('./js/state.js'), { DATA, SURAHS, CERITA } = await import('./js/data.js'), story = await (await fetch('content/dagang/story.json')).json();
  DATA.forEach(s => s.ayat.forEach(a => { st.S.ay[a.a] = 1; a.w.forEach(w => st.bump(w.a, 3)); })); SURAHS.forEach(n => { st.S.solved[n] = 1; ((CERITA || {})[n] || []).forEach(i => { st.S.cerita = { ...st.S.cerita, [i]: 1 }; }); }); ['boss1', 'boss2', 'boss3', 'boss4'].forEach(x => { st.S.trophies[x] = 1; });
  for (const n of story.surahs) { const s = await (await fetch(`content/dagang/surah-${n}.json`)).json(); s.ayat.forEach(a => { st.S.ay[a.a] = 1; }); }
  st.S.basket = { 114: 6, 112: 5 }; st.S.dagang = undefined; window.storyAll = story; st.S.dagangIntro = true; document.querySelectorAll('.celebrate').forEach(x => x.remove()); (await import('./js/farm.js')).farm();
});
await p.waitForSelector('#dag'); await p.evaluate(() => { document.querySelectorAll('.celebrate').forEach(x => x.remove()); document.querySelector('#dag').click(); }); await p.waitForSelector('#jmap');
const START = +(process.env.START || 0), STOP = +(process.env.STOP || 99);
if (START) { await p.evaluate(async START => { const { S } = await import('./js/state.js'), flat = window.storyAll.legs.flatMap(l => l.stops), d = S.dagang, from = flat.slice(0, START).reverse().find(s => s.at); flat.slice(0, START).forEach(s => { d.done[s.id] = true; }); d.q = START; d.arrived = null; d.cart = { 114: 9, 112: 9 }; const { buildArea } = await import('./js/dunia-grid.js'), A = window.storyAll.areas.find(a => a.id === from.area), g = buildArea(A, flat), at = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [from.at[0] + a, from.at[1] + b]).find(([x, y]) => g.base(x, y)); d.pos = { a: from.area, x: at[0], y: at[1] }; const V = (await import('./js/dagang.js'))._debug(); V.stop(); document.querySelector('#layer').replaceChildren(); (await import('./js/farm.js')).farm(); }, START); await p.waitForSelector('#dag'); await p.waitForTimeout(400); await p.evaluate(() => { document.querySelectorAll('.celebrate').forEach(x => x.remove()); document.querySelector('#dag').click(); }); await p.waitForSelector('#jmap'); }
// one turn: press what a player would press, or walk on towards the next stop
const turn = () => p.evaluate(async () => {
  const { S } = await import('./js/state.js'), dg = await import('./js/dagang.js'), { bfs, exitAt, key } = await import('./js/dunia-grid.js'), W = window, d = S.dagang || {};
  W.story ||= await (await fetch('content/dagang/story.json')).json(); const flat = W.story.legs.flatMap(l => l.stops), st = flat[d.q || 0], out = { q: d.q || 0, id: st && st.id, area: d.pos && d.pos.a, fin: !!d.fin, coins: S.coins, did: '' };
  if (st && st.whole) { d.wh = d.wh || {}; d.wh[st.id] = 1; }   // Surat Utuh is covered by its own tests
  if (d.fin) return out;
  const pop = document.querySelector('.celebrate button'); if (pop) { pop.click(); out.did = 'pop'; return out; }
  const nx = document.querySelector('#nx'); if (nx) { if (!nx.hidden) { nx.click(); out.did = 'explained'; return out; } const o = [...document.querySelectorAll('.opts .opt:not(.bad)')], tried = W.tried ||= new Set(), n = o.find(x => !tried.has(x.textContent)) || o[0]; if (n) { tried.add(n.textContent); n.click(); } out.did = 'explain'; return out; }
  const V = dg._debug(); if (!V || !V.p.isConnected) { out.did = 'wait'; return out; }
  const more = V.dlg.querySelector('.cards .more'); if (more && !more.dataset.t) { more.dataset.t = 1; more.click(); const f = V.dlg.querySelector('.cards .full'); out.card = !!f && !f.hidden && f.textContent.trim().length > 40; out.did = 'card'; return out; }
  const btn = [...V.dlg.querySelectorAll('.act button, .btn.green')].find(x => !x.closest('.cards') && !x.classList.contains('nvb') && !x.disabled && x.offsetParent); if (btn) { out.bust = !!V.dlg.querySelector('.bust'); out.text = (V.dlg.querySelector('.txt') || {}).textContent; out.label = btn.textContent; btn.click(); out.did = 'press'; return out; }
  const opt = V.dlg.querySelector('.qh .opt'); if (opt) { opt.click(); out.did = 'answer'; return out; }
  if (V.busy || V.me.path.length || !st || !st.area) { out.did = 'wait'; return out; }
  const A = V.A, g = A.g, free = (x, y) => g.base(x, y) && !(g.fenceAt.get(key(x, y)) && !d.done[g.fenceAt.get(key(x, y))]) && !(st.area === A.spec.id && st.at[0] === x && st.at[1] === y), all = []; for (let y = 0; y < g.rows; y++) for (let x = 0; x < g.cols; x++) all.push([x, y]);
  let goals; if (st.area === A.spec.id) goals = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => [st.at[0] + a, st.at[1] + c]).filter(([x, y]) => free(x, y));
  else { const par = id => (W.story.areas.find(a => a.id === id) || {}).parent, chain = []; for (let a = st.area; a; a = par(a)) chain.push(a); const k = chain.indexOf(A.spec.id), to = k > 0 ? chain[k - 1] : par(A.spec.id); goals = all.filter(([x, y]) => (exitAt(A.spec, g, x, y) || {}).to === to); }
  const path = bfs(g, free, [V.me.x, V.me.y], goals); if (!path || !path.length) { out.did = 'STUCK'; out.at = [A.spec.id, V.me.x, V.me.y]; return out; } V.me.path = path; out.did = 'walk'; out.n = path.length; return out;
});
const cards = [], seen = new Map(), areas = new Set(), texts = []; let last = null, stuck = 0, steps = 0, busts = 0, says = 0; const t0 = Date.now(), LIMIT = +(process.env.LIMIT || 270) * 1000;
while (Date.now() - t0 < LIMIT) {
  const r = await turn(); if (r.fin || r.q >= STOP) { last = { ...r, fin: true }; break; } if (r.area && !areas.has(r.area)) { areas.add(r.area); if (SHOT) { await p.waitForTimeout(1500); await p.screenshot({ path: `${SHOT}/tr-${r.area}.png` }); } }
  if (r.did === 'card') cards.push(r.card);
  if (r.did === 'press') { says++; if (r.bust) busts++; if (/\{|undefined|NaN/.test(r.text || '')) texts.push(r.text); if (SHOT && r.bust && !seen.has(r.id)) await p.screenshot({ path: `${SHOT}/tr-stop-${r.q}.png` }); }
  if (r.id && r.did === 'press') seen.set(r.id, 1); if (r.did === 'walk') steps += r.n; stuck = r.did === 'STUCK' ? stuck + 10 : r.did === 'walk' || !last || r.id !== last.id ? 0 : stuck + (r.did === 'wait' ? .1 : 1); last = r; if (stuck > 80) { console.log('stuck at', JSON.stringify(r)); break; } await p.waitForTimeout(r.did === 'wait' ? 120 : 45);
}
const story = JSON.parse(fs.readFileSync('content/dagang/story.json', 'utf8')), flat = story.legs.flatMap(l => l.stops).slice(START, STOP), want = new Set(flat.map(s => s.area).filter(Boolean));
ok(last && last.fin, `${START || STOP < 99 ? `stops ${START + 1}–${START + flat.length} are` : 'the whole route is'} walked to the end (${last && last.fin ? 'finished' : JSON.stringify(last)}; ${steps} steps, ${Math.round((Date.now() - t0) / 1000)} s)`);
ok(flat.every(s => seen.has(s.id)), `all ${flat.length} stops talked${flat.filter(s => !seen.has(s.id)).map(s => ' −' + s.id).join('')}`); ok([...want].every(a => areas.has(a)), `all ${want.size} areas on the way entered (${[...areas].join(', ')})`);
ok(busts > flat.length, `large portraits in ${busts} of ${says} lines`); if (cards.length) ok(cards.every(Boolean), `"Lihat lengkap" opens the full hadith on ${cards.length} cards, and Lanjut goes on`); ok(!texts.length, 'no unfilled text ' + texts.slice(0, 2).join(' | '));
// nobody to be met is hidden: the row map against the place where each person stands
const hid = await p.evaluate(async () => { const s = await (await fetch('content/dagang/story.json')).json(), out = []; for (const A of s.areas) { const i = new Image(); i.src = `img/niaga/${A.id}.ids.png`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); if (i.width !== (A.cols + 8) * 80 || i.height !== (A.rows + 8) * 80) out.push([A.id, 'SIZE', 1]); for (const st of s.legs.flatMap(l => l.stops)) if (st.area === A.id && st.at) { const [x, y] = st.at, d = g.getImageData((x + 4) * 80 + 26, (y + 4) * 80 - 20, 28, 80).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] > y + 5) n++; out.push([A.id, st.id, +(n / (d.length / 4)).toFixed(2)]); } } return out; });
ok(hid.every(h => h[2] < .35), `nobody is hidden behind trees or houses (most covered: ${hid.sort((a, c) => c[2] - a[2]).slice(0, 3).map(h => h.join(' ')).join(', ')})`);
ok(!errs.length, 'no page errors ' + [...new Set(errs)].slice(0, 3).join(' | ')); console.log(bad ? `${bad} FAILED` : 'all trade route checks passed'); await close();
