// The Qur'an class in the mushola every 7th day (js/mengaji.js) and the letter judge (js/huruf.js, the real model).
// Run: serve the repo root on :8765, then  node tests/mengaji.mjs   (guest mode; the "microphone" plays a sound file; SHOTS=folder;
// LAB=folder with swapped.wav, a recording of 108:2 wanḥar read with ه, also checks that a wrong letter is caught)
import fs from 'fs';
import { newPage, noModel, close, assert, BASE } from './lib.mjs';
const SH = process.env.SHOTS, LAB = process.env.LAB, p = await newPage('ngaji'), G = (f, a) => p.evaluate(f, a), shot = n => SH && p.screenshot({ path: SH + '/' + n + '.png' });
await p.addInitScript(() => { window.mic = null; Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: async () => { if (!window.mic) throw Object.assign(new Error('no'), { name: 'NotAllowedError' });
  const c = new AudioContext(), b = await c.decodeAudioData(await (await fetch(window.mic)).arrayBuffer()), s = c.createBufferSource(), d = c.createMediaStreamDestination(); s.buffer = b; s.connect(d); s.start(c.currentTime + .7); return d.stream; } } }); });
if (LAB) await p.route('**/__lab/*', r => r.fulfill({ body: fs.readFileSync(LAB + '/' + r.request().url().split('/').pop()), contentType: 'audio/wav' }));
await noModel(p); await p.route('**/models/tajweed-v2/**', r => r.continue());
await p.goto(BASE + '/#/tamu/demo'); await p.waitForSelector('#farm'); await p.waitForTimeout(1500);
// 1. when there is class
const r = await G(async () => { const { S } = await import('./js/state.js'), N = await import('./js/mengaji.js'), D = await import('./js/data.js'), o = {}; document.querySelectorAll('.celebrate').forEach(x => x.remove()); S.buku = 1; S.solved = {}; S.cerita = {}; S.perbaikan = 9; S.pendingPlant = null; S.leaving = null; S.ngaji = null; [1, 114, 113, 112, 111].forEach(n => { S.solved[n] = 1; D.CERITA[n].forEach(id => { S.cerita[id] = 1; }); });
  o.days = []; for (let d = 1; d <= 21; d++) { S.day = d; S.min = 100; if (N.adaKelas()) o.days.push(d); } S.day = 7; S.min = 11.5 * 60; o.late = N.adaKelas(); S.min = 100;
  const all = D.SURAHS.flatMap(n => D.BY[n].ayat.flatMap(a => a.w)); o.bad = N.HURUF.flatMap(h => [...h.dengar.map(d => [d[0], d[1]]), ...h.baca.map(b => [b[0], b[1]])]).filter(([id, x]) => { const w = all.find(w => w.a === id); return !w || !(x === 'ء' ? /[أإئؤءا]/.test(w.ar) : w.ar.includes(x)); });
  o.both = N.HURUF.flatMap(h => h.dengar.filter(([id, x]) => { const w = all.find(w => w.a === id).ar, lain = x === h.x ? h.mirip[h.mirip.length - 1] : h.x; return w.includes(lain); }).map(d => d[0])); return o; });
assert(r.days.join() === '7,14,21', 'class on day 7, 14, 21: ' + r.days); assert(!r.late, 'not after 17:30'); assert(!r.bad.length, 'every word has its letter ' + JSON.stringify(r.bad)); assert(!r.both.length, 'a listening word never holds both letters ' + r.both);
// 2. the way there and the scene
await G(async () => { const f = await import('./js/farm.js'); await f.travel('desa', null); f.idleDialog(); }); await p.waitForSelector('#kelas'); await shot('ajakan');
await G(async () => { const f = await import('./js/farm.js'); await f.travel('mushola', null); f.idleDialog(); }); await p.waitForTimeout(1200); await shot('mushola');
const siapa = await G(async () => (await import('./js/farm.js')).people().filter(q => q.kelas).map(q => q.npc.npc)); assert(!siapa.includes('Ustaz Hamid') && ['Adik', 'Bima', 'Dodi', 'Raka', 'Laila', 'Rina', 'Sekar'].filter(k => siapa.includes(k)).length >= 6, 'the pupils are the village children: ' + siapa);
await p.click('#kelas'); await p.waitForFunction(() => /Mulai mengajar/.test(document.querySelector('#dlg').textContent), null, { timeout: 20000 }); await p.click('#dlg .btn.green'); await p.waitForFunction(() => /melihat ke arahmu/.test(document.querySelector('#dlg').textContent)); await p.waitForTimeout(1200); await shot('adegan1');
let n = 0; while (!await p.$('.ngaji') && n++ < 20) { await p.click('#dlg .act .btn.green'); await p.waitForTimeout(500); if (n === 3 || n === 8) await shot('adegan' + n); if (n === 4) { await p.click('#dlg .act [aria-label=Kembali]'); await p.waitForTimeout(400); } }
assert(await p.$('.ngaji') && n > 8, 'the scene leads to the letter game'); await shot('cara');
// 3. listening
const klik = async s => { await p.click(s); await p.waitForTimeout(150); }; await klik('.ngaji .nv .btn.green');
for (const c of ['ح', 'ه', 'ح']) { assert(!await p.$('.ngaji .nv .btn.green'), 'forward only after the right letter'); const lain = c === 'ح' ? 'ه' : 'ح'; await klik('.ngaji .opt:has-text("' + lain + '")'); assert(!await p.$('.ngaji .nv .btn.green'), 'the wrong letter does not pass'); await klik('.ngaji .opt:has-text("' + c + '")'); await shot('dengar'); await klik('.ngaji .nv .btn.green'); }
await klik('.ngaji .nv .btn.ghost'); assert(await p.$('.ngaji .opt.good'), 'back: the answer is kept'); await klik('.ngaji .nv .btn.green');
// 4. reading: judged by the model
await p.waitForFunction(() => /baca satu kata/.test(document.querySelector('.ngaji .fb').textContent), null, { timeout: 90000 });
const baca = async src => { await G(s => window.mic = s, src); await p.click('#mic'); await p.waitForTimeout(300); await p.waitForFunction(() => !document.querySelector('#mic').disabled && !/Selesai/.test(document.querySelector('#mic').textContent) && !/menirukan…|mendengarkan…/.test(document.querySelector('.ngaji .fb').textContent), null, { timeout: 30000 }); return p.textContent('.ngaji .fb'); };
await shot('baca'); let t = await baca('audio/w/107004002.mp3'); assert(!/jelas!/.test(t) && !/terdengar seperti/.test(t) && !await p.$('.ngaji .nv .btn.green'), 'another word: not passed, not called a wrong letter: ' + t);
t = await baca('audio/w/112001004.mp3'); assert(/huruf ح jelas/.test(t), 'the qari passes: ' + t); await shot('benar'); await klik('.ngaji .nv .btn.green');
if (LAB) { t = await baca('/__lab/swapped.wav'); assert(/ح terdengar seperti ه/.test(t) && !await p.$('.ngaji .nv .btn.green'), 'ḥa read as ha is caught: ' + t); await shot('salah'); }
t = await baca('audio/w/108002003.mp3'); assert(/jelas/.test(t), 'then read right: ' + t); await klik('.ngaji .nv .btn.green');
for (let k = 0; k < 3; k++) { assert(!await p.$('.ngaji .nv .btn.green'), 'try ' + (k + 1) + ': not free yet'); await baca('audio/w/107004002.mp3'); } assert(await p.$('.ngaji .nv .btn.green'), 'after three tries the child may go on'); await shot('boleh'); await klik('.ngaji .nv .btn.green');
await p.waitForSelector('.celebrate'); await p.waitForTimeout(500); await shot('selesai'); const s = await G(async () => { const { S } = await import('./js/state.js'), N = await import('./js/mengaji.js'); return { g: S.ngaji, ada: N.adaKelas(), next: N.hurufKini().x }; });
assert(s.g.n === 1 && s.g.d === 7 && !s.g.jelas['ح'] && !s.ada && s.next === 'ع', 'two of three: ḥa is not clear yet and comes back later; class is over today ' + JSON.stringify(s)); for (let k = 0; k < 4; k++) { const b = await p.$('.celebrate .btn'); if (b) await b.click(); await p.waitForTimeout(700); }
// 5. no judge and no microphone: a parent decides
await G(async () => { localStorage.setItem('km-huruf-building', '1'); window.mic = null; const { S } = await import('./js/state.js'), N = await import('./js/mengaji.js'); S.day = 14; N.main(N.HURUF[7]); }); for (let k = 0; k < 4; k++) { if (k) await klik('.ngaji .opt:has-text("' + ['ض', 'د', 'ض'][k - 1] + '")'); await klik('.ngaji .nv .btn.green'); }
await p.waitForFunction(() => /Ayah atau Bunda/.test(document.querySelector('.ngaji .fb').textContent)); for (let k = 0; k < 2; k++) { await p.click('#mic'); await p.waitForSelector('#lagi .btn.green'); if (!k) await shot('orangtua'); await klik('#lagi .btn.green'); await klik('.ngaji .nv .btn.green'); }
await p.waitForSelector('.celebrate'); assert(await G(async () => (await import('./js/state.js')).S.ngaji.jelas['ض'] === 14), 'a parent can pass every word');
const over = await G(() => document.documentElement.scrollWidth - innerWidth); assert(over <= 0, 'fits the width'); assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await close();
