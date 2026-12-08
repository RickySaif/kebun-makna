// The first villager must arrive even when the child taps around during Kakek Umar's welcome. Since 2026-12-08 that is
// Adik (Al-Fatihah); Bima (An-Nas) comes after it (tests/fatihah-first.mjs).
// Bug (2026-12-07): tapping the sign replaced the welcome; its "Oke" went to the idle dialog, the "Siap!" button was
// gone and no villager ever arrived. Runs as a guest (no account needed): node tests/bima-intro.mjs
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
const page = await newPage('bima'); await noModel(page);
await page.goto(BASE + '/#/tamu');
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button:has-text("Main tanpa latihan baca")');
await page.waitForSelector('#nm');
await page.fill('#nm', 'Uji'); await page.click('#go');
await page.waitForSelector('#dlg .act button'); await page.waitForTimeout(800);
// tap the sign (tile 5,2) while the welcome is open
const bb = await (await page.$('#farm')).boundingBox();
await page.mouse.click(bb.x + bb.width * 5.5 / 12, bb.y + bb.height * 2.5 / 11);
await page.waitForFunction(() => /Papan/.test(document.getElementById('dlg').innerText), null, { timeout: 8000 });
await page.click('#dlg .act button:has-text("Oke")');
const back = await page.waitForFunction(() => /Ini kebunmu/.test(document.getElementById('dlg').innerText), null, { timeout: 5000 }).then(() => true, () => false);
assert(back, 'the welcome comes back after the sign');
for (let i = 0; i < 6; i++) { const b = await page.$('#dlg .act button:not(.nvb)'); const t = await b.innerText(); await b.click(); if (/Siap/.test(t)) break; await page.waitForTimeout(300); }
const arrived = () => page.evaluate(async () => { const s = await import('./js/state.js'); return !!(s.S.arrived && s.S.arrived[1]); });
for (let t = 0; t < 40 && !await arrived(); t++) await page.waitForTimeout(500);
assert(await arrived(), 'the first villager (Adik) arrives');
assert(!page.errors.length, 'no page errors ' + page.errors.join(' | '));
await close();
