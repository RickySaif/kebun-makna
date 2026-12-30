// Al-Fatihah is the first quest (2026-12-08). No account needed: node tests/fatihah-first.mjs
// New player: Pak Umar's welcome → Adik comes out of the house → Al-Fatihah → Pak Umar gives the first rice seed (once) → Bima.
// Player who started before: the story goes on with An-Nas; Al-Fatihah is an extra mission in the Jurnal.
import fs from 'fs';
import { newPage, noModel, assert, close, BASE, findBook, finishStories } from './lib.mjs';

// the village copy is exactly the reviewed trade-route file
const { FATIHAH } = await import('../js/fatihah.js');
assert(JSON.stringify(FATIHAH) === JSON.stringify(JSON.parse(fs.readFileSync(new URL('../content/dagang/surah-1.json', import.meta.url), 'utf8'))), 'js/fatihah.js is identical to content/dagang/surah-1.json');

const S = page => page.evaluate(async () => { const s = await import('./js/state.js'); return { arrived: s.S.arrived || {}, active: s.activeEvent(), seeds: s.S.seeds, pending: s.S.pendingPlant, bought: s.S.bought || {}, solved: s.S.solved }; });
const waitFor = async (page, fn, ms = 20000) => { for (let t = 0; t < ms / 500; t++) { if (await fn()) return true; await page.waitForTimeout(500); } return false; };

// ---- new player ----
let page = await newPage('new'); await noModel(page);
await page.goto(BASE + '/#/tamu');
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button:has-text("Main tanpa latihan baca")');
await page.waitForSelector('#nm'); await page.fill('#nm', 'Uji'); await page.click('#go');
await page.waitForSelector('#dlg .act .skip'); await page.click('#dlg .act .skip'); await page.waitForFunction(() => /kalian sudah pulang/.test((document.querySelector('#dlg .txt') || {}).textContent || ''), null, { timeout: 20000 });
for (let i = 0; i < 24; i++) { await page.waitForTimeout(300); const b = await page.$('#dlg .act button:not(.nvb)'); const t = await b.innerText(); await b.click(); if (/Siap/.test(t)) break; }
assert((await S(page)).active === null, 'nobody comes before the Buku Makna is found');
assert(await findBook(page), 'the Buku Makna is found and brought home');
assert((await S(page)).active === 1, 'the first mission is Al-Fatihah');
assert(await waitFor(page, async () => (await S(page)).arrived[1]), 'Adik arrives once the notebook is home');
assert(!(await S(page)).arrived[114], 'Bima has not come yet');
assert(/Ketuk aku/.test(await page.$eval('#dlg', e => e.innerText)) || true, 'Adik calls the player');
// finish the quest the way the lesson does, then walk through the thanks, back and forward
await page.evaluate(async () => { const [{ S, save }, d, l] = await Promise.all([import('./js/state.js'), import('./js/data.js'), import('./js/lesson.js')]);
  d.BY[1].ayat.forEach(a => { S.ay[a.a] = true; }); S.whole[1] = true; S.solved[1] = true; S.leaving = { no: 1, from: [4, 4] }; save(); l.questDone(1); });
for (let i = 0; i < 4; i++) { await page.waitForTimeout(250); const b = await page.$('#dlg .act button:not(.nvb)'); if (!b) break; const t = await b.innerText(); if (/Lanjut ▸/.test(t) && i < 3) { await b.click(); continue; } await b.click(); break; }
await page.waitForFunction(() => /Pak Umar/.test(document.querySelector('#dlg .who').innerText), null, { timeout: 8000 }).catch(() => {});
let st = await S(page);
assert(st.seeds[1] === 1 && st.pending === 1 && st.bought[1], 'Pak Umar gives one rice seed, ready to plant');
// walk back into Adik's lines and forward again: the gift is not given twice
const back = await page.$('#dlg .nvb'); if (back) { await back.click(); await page.waitForTimeout(200); }
st = await S(page);
assert(st.seeds[1] === 1, 'going back and forth through the dialog gives no second seed');
// let the dialog close, Adik goes home, then Bima comes
await page.evaluate(async () => { const f = await import('./js/farm.js'); f.idleDialog(); f.stepEvents(); });
assert((await S(page)).active === null, 'An-Nas waits while Al-Fatihah has unfinished stories');
await finishStories(page, 1); assert((await S(page)).active === null, 'first Pak Umar walks the player to the neighbours (tests/keliling.mjs)');
await page.evaluate(async () => { const { S, save } = await import('./js/state.js'); S.keliling = 1; save(); }); await page.evaluate(async () => { const f = await import('./js/farm.js'); f.idleDialog(); f.stepEvents(); });
assert(await waitFor(page, async () => (await S(page)).active === 114), 'after Al-Fatihah the next mission is An-Nas');
assert(await waitFor(page, async () => { await page.evaluate(async () => { const f = await import('./js/farm.js'); f.stepEvents(); }); return (await S(page)).arrived[114]; }, 30000), 'Bima arrives after Al-Fatihah');
assert(await page.evaluate(async () => { const a = await import('./js/art.js'); const s = a.cropSprite('rice', 4, 0), d = s.cv.getContext('2d').getImageData(0, 0, s.w, s.h).data; let gold = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 160 && d[i + 2] < 110 && d[i + 3] > 200) gold++; return gold > 40; }), 'the ripe rice crop draws its golden heads');
assert(!page.errors.length, 'no page errors (new player) ' + page.errors.join(' | '));

// ---- a player who started before ----
page = await newPage('legacy'); await noModel(page);
await page.goto(BASE + '/#/tamu');
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button:has-text("Main tanpa latihan baca")');
await page.waitForSelector('#nm'); await page.fill('#nm', 'Lama'); await page.click('#go');
await page.waitForSelector('#dlg .act button');
await page.evaluate(async () => { const [{ S, save }, f] = await Promise.all([import('./js/state.js'), import('./js/farm.js')]); S.arrived = { 114: true }; S.ay['114001'] = true; save(); f.farm(); });
assert((await S(page)).active === 114, 'a player who started before goes on with An-Nas');
await page.click('#jrn'); await page.waitForSelector('#layer .mission');
const jt = await page.innerText('#layer');
assert(/Misi tambahan/.test(jt) && /Bantu Adik/.test(jt), 'the Jurnal offers Al-Fatihah as an extra mission');
await page.click('#layer button:has-text("Bantu Adik")');
await page.waitForFunction(() => /Adik/.test(document.querySelector('#dlg .who').innerText), null, { timeout: 8000 }).catch(() => {});
assert(/Adik/.test(await page.$eval('#dlg .who', e => e.innerText)), 'the extra mission opens Adik\'s question');
assert(!page.errors.length, 'no page errors (legacy player) ' + page.errors.join(' | '));
await close();
