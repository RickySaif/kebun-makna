// The first villager must arrive even when the child taps around during Pak Umar's welcome. Since 2026-12-08 that is
// Adik (Al-Fatihah); Bima (An-Nas) comes after it (tests/fatihah-first.mjs).
// Bug (2026-12-07): tapping the sign replaced the welcome; its "Oke" went to the idle dialog, the "Siap!" button was
// gone and no villager ever arrived. Runs as a guest (no account needed): node tests/bima-intro.mjs
import { newPage, noModel, assert, close, findBook, BASE, until } from './lib.mjs';
const page = await newPage('bima'); await noModel(page);
await page.goto(BASE + '/#/tamu');
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button:has-text("Main tanpa latihan baca")');
await page.waitForSelector('#nm');
await page.fill('#nm', 'Uji'); await page.click('#go');
await page.waitForSelector('#dlg .skip', { timeout: 30000 }); await page.click('#dlg .skip'); // the opening scene: tests/opening.mjs
await page.waitForFunction(() => /kalian sudah pulang/.test((document.querySelector('#dlg .txt') || {}).textContent || ''), null, { timeout: 15000 }); await page.waitForTimeout(800);
// tap Pak Umar himself while the welcome is open: the welcome stays
await until(page, async () => !!(await import('./js/world.js')).place, null, { timeout: 10000 }); await page.waitForTimeout(600);
await page.mouse.click(...await page.evaluate(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'), k = f.people().find(p => p.kakek); return W.toScreen(k.x, k.z, .8); })); await page.waitForTimeout(1500);
assert(/kalian sudah pulang/.test(await page.$eval('#dlg', e => e.innerText)), 'tapping Pak Umar during the welcome keeps the welcome');
// tap the garden sign while the welcome is open (the player stands near it)
await page.evaluate(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'), [x, z] = W.xz(-3.4, -.4); f.me.x = x; f.me.z = z; f.me.path = []; W.view.snap = true; }); await page.waitForTimeout(400);
await page.mouse.click(...await page.evaluate(async () => (await import('./js/farm.js')).tileScreen(-3.4, -2.6, .95)));
await page.waitForFunction(() => /Papan/.test(document.getElementById('dlg').innerText), null, { timeout: 8000 });
await page.click('#dlg .act button:has-text("Oke")');
const back = await page.waitForFunction(() => /kalian sudah pulang/.test(document.getElementById('dlg').innerText), null, { timeout: 5000 }).then(() => true, () => false);
assert(back, 'the welcome comes back after the sign');
for (let i = 0; i < 12; i++) { const b = await page.$('#dlg .act button:not(.nvb)'); const t = await b.innerText(); await b.click(); if (/Siap/.test(t)) break; await page.waitForTimeout(300); }
assert(await findBook(page), 'the guide leads to the mushola; the Buku Makna is found and brought home');
const arrived = () => page.evaluate(async () => { const s = await import('./js/state.js'); return !!(s.S.arrived && s.S.arrived[1]); });
for (let t = 0; t < 40 && !await arrived(); t++) await page.waitForTimeout(500);
assert(await arrived(), 'the first villager (Adik) arrives');
assert(!page.errors.length, 'no page errors ' + page.errors.join(' | '));
await close();
