// The first language follows the country: Indonesia = Indonesian, elsewhere = English; the switch always wins. Runs on a made-up address
// (like tests/login-required.mjs), because localhost always starts in Indonesian:  node tests/negara.mjs   (SHOT=file.png)
import { chromium } from 'playwright'; import { assert, BASE } from './lib.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--host-resolver-rules=MAP kebun.test 127.0.0.1'] }), U = `http://kebun.test:${new URL(BASE).port || 8765}/`;
const buka = async (loc, { awal, hub } = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); p.tanya = []; p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  await ctx.route('**/cdn-cgi/trace', r => { p.tanya.push(new URL(r.request().url()).host); const x = typeof loc === 'function' ? loc(p.tanya.length) : loc; return x ? r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: `fl=1\nip=1.2.3.4\nloc=${x}\ntls=x\n` }) : r.abort(); });
  if (awal) await p.addInitScript(a => { if (!sessionStorage.__x) { sessionStorage.__x = 1; for (const k in a) localStorage.setItem(k, a[k]); } }, awal);
  await p.goto(U); await p.waitForSelector('.langsw', { timeout: 20000 }); await p.waitForTimeout(600); return p; };
const bhs = p => p.evaluate(() => [document.documentElement.lang, document.querySelector('.langchip.on').textContent, localStorage.getItem('hikma-lang')].join());
let p = await buka('ID'); assert(await bhs(p) === 'id,ID,', 'Indonesia: Indonesian'); assert(p.tanya.length === 1, 'asked once');
p = await buka('MY'); assert(await bhs(p) === 'en,EN,', 'Malaysia: English'); assert(!/Ayo bangun kebunmu/.test(await p.innerText('body')), 'the start screen is translated'); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
await p.reload(); await p.waitForSelector('.langsw'); assert(await bhs(p) === 'en,EN,' && p.tanya.length === 1, 'remembered, not asked again');
await p.click('.langchip:has-text("ID")'); await p.waitForFunction(() => document.documentElement.lang === 'id' && document.querySelector('.langchip.on')?.textContent === 'ID', null, { timeout: 15000 }); await p.reload(); await p.waitForSelector('.langsw'); assert(await bhs(p) === 'id,ID,id', 'abroad the player picks ID: it stays');
p = await buka('ID'); await p.click('.langchip:has-text("EN")'); await p.waitForFunction(() => document.documentElement.lang === 'en' && document.querySelector('.langchip.on')?.textContent === 'EN', null, { timeout: 15000 }); assert(await bhs(p) === 'en,EN,en', 'in Indonesia the player picks EN');
p = await buka(n => n === 1 ? null : 'US'); assert(await bhs(p) === 'en,EN,' && p.tanya.length === 2, 'the first server is silent: the spare answers');
p = await buka(null); assert(await bhs(p) === 'id,ID,', 'nobody answers: Indonesian'); assert(await p.evaluate(() => localStorage.getItem('hikma-lang-auto')) === null, 'and asked again next time');
p = await buka('US', { awal: { 'kebun-makna-v3': '{"name":"Lama"}' } }); assert(await bhs(p) === 'id,ID,' && !p.tanya.length, 'a device that played before stays Indonesian');
assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await b.close();
