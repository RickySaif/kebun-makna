// Setor Hafalan (js/setor.js, js/lacak.js): off until a parent agrees; words turn green while they are heard; every surah can be followed.
// Run: serve the repo root on :8765, then  node tests/setor.mjs   (guest mode, fake speech recognizer, SHOTS=folder)
import { newPage, noModel, startGuest, close, assert, BASE } from './lib.mjs';
const SH = process.env.SHOTS, p = await newPage('setor'), G = (f, a) => p.evaluate(f, a), shot = n => SH && p.screenshot({ path: SH + '/' + n + '.png' });
await p.addInitScript(() => { window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { window.R = this; setTimeout(() => this.onaudiostart && this.onaudiostart(), 5); } stop() { window.STOP = (window.STOP || 0) + 1; } abort() {} };
  window.send = t => window.R.onresult({ results: [[{ transcript: t }]] }); });
await noModel(p); await p.goto(BASE + '/'); await startGuest(p); await p.fill('#nm', 'Amtar'); await p.click('#go'); await p.waitForSelector('#dlg .skip', { timeout: 30000 }); await p.click('#dlg .skip'); await p.waitForTimeout(900);
// 1. the follower, on every surah: read right = all green at every step; one ayah left out = that ayah is not green
const r = await G(async () => { const { lacak } = await import('./js/lacak.js'), { BY, SURAHS } = await import('./js/data.js'), bare = w => w.normalize('NFC').replace(/ٱ/g, 'ا').replace(/[\p{M}ـ]/gu, ''), bad = []; let slow = 0;
  for (const no of SURAHS) { const s = BY[no], W = s.ayat.flatMap(a => a.w.map(w => w.ar)), H = W.map(bare);
    for (let n = 1; n <= W.length; n++) { const t1 = performance.now(), x = lacak(W, 0, H.slice(0, n).join(' ')); slow = Math.max(slow, performance.now() - t1); if (x.p !== n || x.out.some(o => o !== 'ok')) { bad.push(no + ' read up to ' + n + ' gives ' + x.p); break; } }
    let at = 0; s.ayat.forEach((a, k) => { const n = a.w.length, txt = [...H.slice(0, at), ...H.slice(at + n)].join(' '), x = lacak(W, 0, txt), last = k === s.ayat.length - 1; const g = x.out.slice(at, at + n).filter(o => o === 'ok').length;
      if (n <= 6 && !last && g > n / 2) bad.push(no + ':' + a.n + ' left out, but ' + g + ' of ' + n + ' green'); at += n; }); }
  return { bad, slow: Math.round(slow) }; });
console.log('     follower:', JSON.stringify(r)); assert(!r.bad.some(b => /read up to/.test(b)), 'every surah read right turns fully green, word by word'); assert(r.bad.length <= 1, 'an ayah left out does not turn green (an ayah that is repeated in the surah may)'); assert(r.slow < 60, 'one step takes ' + r.slow + ' ms');
// 2. off by default, the parent's choice
await G(async () => { const st = await import('./js/state.js'), D = await import('./js/data.js'); st.S.name = 'Amtar'; for (const n of [1, 114, 112]) D.BY[n].ayat.forEach(a => { st.S.ay[a.a] = 1; }); (await import('./js/farm.js')).well(); });
assert((await p.$$('.panel .box')).length === 3 && !await p.$('.setoritem'), 'off by default: nothing in Sumur Murajaah');
const atur = () => G(async () => { (await import('./js/ui.js')).closePanel(); (await import('./js/farm.js')).parentView(); document.querySelector('[data-t="atur"]').click(); });
await atur(); await p.waitForSelector('.setorbox'); await p.locator('.setorbox').scrollIntoViewIfNeeded(); await shot('atur');
await p.click('#setor'); await p.waitForSelector('.cbox'); await shot('izin'); assert(!await G(async () => !!(await import('./js/state.js')).S.setor), 'ticking alone does not turn it on'); await p.click('.cbox [data-a=n]'); assert(!await p.isChecked('#setor'), 'Jangan dulu: stays off');
await p.click('#setor'); await p.click('.cbox [data-a=y]'); assert(await p.isChecked('#setor') && await G(async () => (await import('./js/state.js')).S.setor === 1), 'the parent agrees: on');
await G(async () => { (await import('./js/ui.js')).closePanel(); (await import('./js/farm.js')).well(); }); assert((await p.$$('.setoritem')).length === 3, 'one entry for every learned surah'); await shot('sumur');
// 3. a reading
await p.locator('.setoritem').nth(2).click(); await p.waitForSelector('.setor .w'); const marks = () => G(() => [...document.querySelectorAll('.setor .w')].map(e => e.classList.contains('ok') ? 'g' : e.classList.contains('skip') ? 'y' : '-').join('')), send = t => G(x => window.send(x), t);
await shot('awal'); const before = await G(async () => { const { S } = await import('./js/state.js'); return JSON.stringify([S.coins, S.xp || 0, S.stars, S.siap || {}]); });
await p.click('#sgo'); await p.waitForTimeout(60); assert(/Baca sekarang/.test(await p.textContent('.setor .st')), 'says when to start');
await send('قل هو الله أحد الله الصمد'); assert(await marks() === 'gggggg---------' && await p.$eval('.setor .w.now', e => e.textContent.length > 0), 'green while heard, the next word is marked'); await shot('baca');
await p.click('#slihat'); assert(await G(() => { const w = document.querySelectorAll('.setor .w'); return getComputedStyle(w[8]).color === 'rgba(0, 0, 0, 0)' && getComputedStyle(w[0]).color !== 'rgba(0, 0, 0, 0)'; }), 'hidden: only words already read can be seen'); await shot('tutup'); await p.click('#slihat');
await send('قل هو الله أحد الله الصمد لم شجرة ولم يولد ولم يكن له كفوا أحد'); assert(await marks() === 'gggggggyggggggg', 'a wrong word is yellow'); assert(/14 dari 15/.test(await p.textContent('.setor .st')), 'the result is told'); await shot('akhir');
await G(() => { window.played = []; HTMLMediaElement.prototype.play = function () { window.played.push(this.dataset.suara || this.src); return Promise.resolve(); }; }); await p.click('.setor .w.skip'); assert((await G(() => window.played.join())).includes('112003002'), 'tapping the yellow word plays it');
assert(before === await G(async () => { const { S } = await import('./js/state.js'); return JSON.stringify([S.coins, S.xp || 0, S.stars, S.siap || {}]); }), 'practice only: no coins, stars or Siap');
await p.click('#sgo'); await p.waitForTimeout(60); assert(await marks() === '-'.repeat(15), 'reading again starts fresh'); const stop0 = await G(() => window.STOP); await p.click('.panel .ptop button'); assert(await G(() => window.STOP) > stop0 && (await p.$$('.setoritem')).length === 3, 'leaving switches the microphone off and goes back to the well');
// 4. fits the phone, longest surahs too; a browser without a recognizer
for (const no of [1, 109, 107]) { await G(async no => { (await import('./js/setor.js')).setor(no, () => {}); }, no); await p.waitForTimeout(250); const o = await G(() => { const q = document.querySelector('.panel'); return [q.scrollHeight - q.clientHeight, document.documentElement.scrollWidth - innerWidth]; }); assert(o[0] <= 1 && o[1] <= 0, 'fits the screen: ' + no + ' ' + o); await shot('surat' + no); }
assert(await G(async () => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; const m = await import('./js/setor.js'); return m.setorBox() === null && !m.setorAktif(); }), 'no recognizer: no switch and no entry');
assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await close();
