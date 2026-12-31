// House rule: learners can always go back and forth (steps, questions, story lines), and going back never changes the score.
// Plays in guest mode with instant audio and no model. Needs Playwright + Chrome, and the repo root served (python3 -m http.server 8765).
//   BASE (default http://127.0.0.1:8765)      Run: node tests/back-and-forth.mjs
import { chromium } from 'playwright';
import { lewatiMula } from './lib.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:8765';
let failed = 0;
const ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) failed++; };

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage(); const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/huggingface|transformers|\/models\//.test(m.location().url || '')) errors.push(m.text()); });
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
await page.route(/huggingface\.co|@huggingface\/transformers|\/models\//, r => r.abort());
await page.addInitScript(() => { try { if (!localStorage.getItem('km-latar')) localStorage.setItem('km-latar', 'alam'); } catch (e) {} }); // the sound choice (js/suasana.js)
await page.addInitScript(() => {
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 30); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
});

// ---- start as a guest and get to the farm
await page.goto(BASE + '/index.html'); await page.waitForSelector('#guest'); await page.click('#guest');
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button:has-text("Main tanpa latihan baca")');
await page.waitForSelector('#nm'); await page.fill('#nm', 'Amtar'); await page.click('#go'); await lewatiMula(page);
await page.waitForSelector('#dlg');
await page.evaluate(async () => { const h = await import('./js/hooks.js'); h.hooks.afterAyah = null; h.hooks.afterWhole = null; });   // the reading steps are not part of this test

const G = fn => page.evaluate(fn);
const lvSum = () => G(async () => { const { S } = await import('./js/state.js'); return Object.values(S.lv || {}).reduce((a, b) => a + b, 0); });
const coins = () => G(async () => (await import('./js/state.js')).S.coins);
const h2 = () => page.locator('#layer .panel h2').first().innerText();
const backBtn = page.locator('#layer .stepnav .ghost, #layer .qnav .ghost');

// ======== 1. the four steps of a lesson ========
await G(async () => { const [d, l] = await Promise.all([import('./js/data.js'), import('./js/lesson.js')]); window.__no = d.ORDER[0]; l.lesson(window.__no, 0, false); });
await page.waitForSelector('#layer .panel h2');
ok(/Dengarkan/.test(await h2()), 'the lesson opens on the first step');
ok(await page.locator('#layer .stepnav button').count() === 0, 'the first step has no Back button');
await page.click('#nx:not([disabled])', { timeout: 15000 });
ok(/Kenali/.test(await h2()), 'step 2: Kenali');
ok(await backBtn.count() === 1, 'step 2 has a Back button');
for (const c of await page.locator('.card').all()) await c.click();
await page.click('#nx:not([disabled])');
ok(/Susun ayatnya/.test(await h2()), 'step 3: Susun');
await page.evaluate(() => { const t = document.querySelector('.pool .tile:not(.used)'); t.click(); });
await backBtn.click(); await page.click('#nx');
ok(await page.locator('.slot.filled').count() === 1, 'Susun keeps the tile that was placed');
const words = await G(async () => { const { BY } = await import('./js/data.js'); return BY[window.__no].ayat[0].w.map(w => w.ar); });
await page.evaluate(words => { document.querySelectorAll('.slot.filled').forEach(s => s.click()); for (const w of words) [...document.querySelectorAll('.pool .tile:not(.used)')].find(t => t.textContent === w).click(); }, words);
await page.click('#nx:not([disabled])'); await page.waitForTimeout(50); await page.click('#nx');
ok(/Cocokkan/.test(await h2()), 'step 4: Cocokkan');
await page.evaluate(() => {
  const L = [...document.querySelectorAll('[data-c=ar] .chip2')], R = [...document.querySelectorAll('[data-c=mn] .chip2')];
  L.forEach(l => { l.click(); R.find(r => r._w === l._w).click(); });
});
const lvSolved = await lvSum();
await backBtn.click();
ok(/Susun ayatnya/.test(await h2()) && await page.locator('.slot.filled').count() === words.length, 'Back from Cocokkan returns to the ordered ayah');
await backBtn.click();
ok(/Kenali/.test(await h2()) && await page.locator('.card.open').count() === await page.locator('.card').count(), 'Kenali still shows every card turned');
ok(await page.locator('#nx').isEnabled(), 'a step passed before never blocks the way forward');
ok(await lvSum() === lvSolved, 'going back changed no word level');
await page.click('#nx'); await page.click('#nx');
ok(/Cocokkan/.test(await h2()) && await page.locator('.chip2.good').count() > 0 && await page.locator('#nx').isEnabled(), 'Cocokkan keeps its solved state');
ok(await lvSum() === lvSolved, 'going forward again changed no word level (no double count)');
// the dots jump to any step already reached
await page.click('.steps.nav i:nth-child(1)');
ok(/Dengarkan/.test(await h2()), 'tapping the first dot jumps back to step 1');
ok(await page.locator('#nx').isEnabled(), 'step 1 is open for going forward at once');
await page.click('.steps.nav i:nth-child(4)');
ok(/Cocokkan/.test(await h2()), 'tapping a reached dot jumps forward again');
const coins0 = await coins();
await page.click('#nx:not([disabled])');
await page.waitForSelector('.celebrate');
const COIN = await G(async () => (await import('./js/data.js')).COIN_PER_AYAH);
ok(await coins() === coins0 + COIN, `finishing after going back and forth pays the ayah once (+${COIN})`);
await page.click('.celebrate button');
await G(async () => (await import('./js/ui.js')).closePanel());

// ======== 2. the watering quiz (a stream of random questions) ========
await G(async () => { const f = await import('./js/farm.js'); window.__fin = 0; f.waterQuiz(window.__no, () => { window.__fin++; }); });
const seen = [];
let finishedNow = false;
// the first option is tapped every time, so it is right only 1 time in 4: allow enough rounds to reach 3 right answers
// (with 14 rounds about one run in four never got there and reported "finished 0 times")
for (let round = 0; round < 40 && !finishedNow; round++) {
  await page.waitForSelector('#layer .qh .opt');
  const stem = await page.locator('#layer .qh').innerText();
  await page.locator('#layer .qh .opt').first().click();
  const good = await page.locator('#layer .qh .opt.bad').count() === 0;
  const shownAfter = await page.locator('#layer .qh').innerText();
  const lv1 = await lvSum();
  seen.push({ stem, shownAfter });
  if (round >= 1) {
    await backBtn.click();                                           // back to the previous question, quickly
    const prev = seen[round - 1];
    ok(await page.locator('#layer .qh').innerText() === prev.shownAfter, `round ${round + 1}: Back shows the previous question as it was left`);
    ok(await page.locator('#layer .qh .opt.good').count() === 1, `round ${round + 1}: its right answer is still marked`);
    ok(await lvSum() === lv1, `round ${round + 1}: going back changed no word level`);
    await page.locator('#layer .qnav .green').click();               // forward again
    ok(await page.locator('#layer .qh').innerText() === shownAfter, `round ${round + 1}: forward returns to the same question, no new one drawn`);
  }
  const wc = +(await page.locator('#wc').innerText());
  const label = await page.locator('#layer .qnav .green').first().innerText();
  if (wc >= 3) { ok(/Selesai/.test(label), 'with three right answers the button says Selesai'); await page.locator('#layer .qnav .green').click(); finishedNow = true; }
  else { if (round === 0) { await page.waitForTimeout(2200); ok(await page.locator('#layer .qh').innerText() === shownAfter, 'an answered question stays until the player presses the button'); }
    await page.locator('#layer .qnav .green').click(); }
}
await page.waitForTimeout(2200);
ok(await G(() => window.__fin) === 1, 'the watering finishes exactly once, even with going back and forth');
await G(async () => (await import('./js/ui.js')).closePanel());

// ======== 3. dialog lines ========
await G(async () => { const [f, d] = await Promise.all([import('./js/farm.js'), import('./js/data.js')]); f.dialog(d.QUEST[window.__no], ['Satu.', 'Dua.', 'Tiga.']); });
const dlgButtons = () => G(() => [...document.querySelectorAll('#dlg button')].map(b => b.textContent));
const dlgText = async () => { await page.click('#dlg .txt'); return page.locator('#dlg .txt').innerText(); };
ok(!(await dlgButtons()).includes('◂'), 'the first dialog line has no Back button');
await page.locator('#dlg button', { hasText: 'Lanjut' }).click();
ok((await dlgText()) === 'Dua.' && (await dlgButtons()).includes('◂'), 'the second line has a Back button');
await page.locator('#dlg button', { hasText: '◂' }).click();
ok((await dlgText()) === 'Satu.', 'Back shows the first line again');
await G(async () => { (await import('./js/farm.js')).idleDialog(); });

ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall back-and-forth checks passed');
process.exit(failed ? 1 : 0);
