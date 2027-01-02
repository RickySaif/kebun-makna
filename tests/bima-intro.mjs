// A child who taps around during the first morning (js/mula.js) is never stuck: Pak Umar, the sign and a redrawn farm at every step
// always leave a way on, and the first villager (Adik) arrives. Bug (2026-12-07): tapping the sign once lost the welcome and nobody
// ever came. Runs as a guest (no account needed): node tests/bima-intro.mjs
import { newPage, noModel, assert, close, findBook, BASE, until } from './lib.mjs';
const page = await newPage('bima'); await noModel(page);
await page.goto(BASE + '/#/tamu');
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button:has-text("Main tanpa latihan baca")');
await page.waitForSelector('#nm');
await page.fill('#nm', 'Uji'); await page.click('#go');
const says = re => page.waitForFunction(s => new RegExp(s).test((document.querySelector('#dlg .txt') || {}).textContent || ''), re.source, { timeout: 15000 }).then(() => true, () => false);
await until(page, async () => !!(await import('./js/world.js')).place, null, { timeout: 10000 }); assert(await says(/Selamat pagi/), 'the greeting on the field'); await page.waitForTimeout(900);
await page.evaluate(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'), [x, z] = W.xz(-3.4, -.4); f.me.x = x; f.me.z = z; f.me.path = []; W.view.snap = true; }); await page.waitForTimeout(400);
await page.mouse.click(...await page.evaluate(async () => (await import('./js/farm.js')).tileScreen(-3.4, -2.6, .95)));
await page.waitForFunction(() => /Papan/.test(document.getElementById('dlg').innerText), null, { timeout: 8000 }); await page.click('#dlg .act button:has-text("Oke")'); assert(await says(/peti hadiah/), 'the sign during the greeting: the player is simply free after it');
await page.evaluate(async () => { const f = await import('./js/farm.js'); f.interact({ type: 'person', p: f.people().find(p => p.kakek) }); }); assert(await says(/Lima tahun kamu/), 'talking to Pak Umar early starts his story'); await page.evaluate(async () => (await import('./js/farm.js')).idleDialog());
const buka = mula => page.evaluate(async mula => { const [{ S, save }, f] = await Promise.all([import('./js/state.js'), import('./js/farm.js')]); S.mula = mula; S.chest = false; S.plots = S.plots.map(() => null); S.seeds[1] = 0; S.pendingPlant = null; if (mula === 3) { S.seeds[1] = 1; S.pendingPlant = 1; } if (mula === 4) S.plots[0] = { no: 1, days: 0, watered: false }; if (mula === 5) S.plots[0] = { no: 1, days: 0, watered: true }; save(); f.farm(); await new Promise(r => setTimeout(r, 1500)); f.idleDialog(); }, mula);
for (const [n, re, antar] of [[2, /memanggilku/, 1], [3, /siap ditanam/, 1], [4, /butuh air/, 1], [5, /Lewat mana/, 0]]) { await buka(n); assert(await says(re) && !!await page.$('#antar') === !!antar, 'step ' + n + ' after a reload says what to do'); }
for (const [n, min] of [['Zuhur', 359], ['Asar', 554]]) { const di = await page.evaluate(async min => { const { S } = await import('./js/state.js'), f = await import('./js/farm.js'); f.idleDialog(); S.min = min; return [S.at.s, f.me.x, f.me.z, S.mula]; }, min);
  await page.waitForSelector('.azan', { timeout: 8000 }); const t = await page.innerText('.azan'); await until(page, async () => !(await import('./js/salat.js')).sedangSalat() && !document.querySelector('.azan'), null, { timeout: 30000 }); await page.waitForTimeout(1500);
  const b = await page.evaluate(async () => { const { S } = await import('./js/state.js'), f = await import('./js/farm.js'); return [S.at.s, f.me.x, f.me.z, S.mula]; }); assert(new RegExp(n, 'i').test(t) && b[0] === di[0] && b[3] === di[3] && Math.hypot(b[1] - di[1], b[2] - di[2]) < .6, n + ' on the first day, before the book: prayed, then back on the same spot'); }
await page.evaluate(async () => { const { S } = await import('./js/state.js'); S.min = 12 * 60 - 1; }); await page.waitForTimeout(2500); assert(!await page.$('.azan'), 'Magrib and its talks wait until the book is found');
await page.evaluate(async () => { const { S } = await import('./js/state.js'); S.min = 15 * 60 - 1; }); assert(await says(/Waktunya tidur/), 'bedtime also works before the book is found'); await page.click('#dlg .act button:has-text("Tidur")'); await page.waitForTimeout(3500);
assert(await page.evaluate(async () => { const { S } = await import('./js/state.js'); return S.day === 2 && S.mula === 5 && S.plots[0].days === 1; }), 'the next morning the rice has grown and the search goes on');
await page.evaluate(async () => { const f = await import('./js/farm.js'); f.idleDialog(); await f.travel('mushola', 'desa'); f.interact({ type: 'shelf' }); });
assert(await findBook(page, 1), 'the Buku Makna is found and brought home');
const h0 = await page.evaluate(async () => { const s = await import('./js/state.js'), f = await import('./js/farm.js'); window.__j = s.misiKini(); s.S.misi = { kambing: 3 }; s.save(); f.idleDialog(); f.stepEvents(); return s.S.day; }); assert(await page.evaluate(() => window.__j) === 'kambing', 'an errand comes after the book (tests/misi.mjs)');
const arrived = () => page.evaluate(async () => { const s = await import('./js/state.js'); return !!(s.S.arrived && s.S.arrived[1]); });
for (let t = 0; t < 40 && !await arrived(); t++) await page.waitForTimeout(500);
assert(await arrived() && await page.evaluate(async () => (await import('./js/state.js')).S.day) === h0, 'after the errand Adik comes, no sleep needed');
assert(!page.errors.length, 'no page errors ' + page.errors.join(' | '));
await close();
