// The two fixed players (a boy and a girl, no look builder), old designed looks become one of them, every person's portrait
// exists, the "tanpa mata" choice sticks and removes only the eyes, and the farm draw stays cheap under a 4× CPU throttle. No backend needed.
import { chromium } from 'playwright';
import { noModel, startGuest } from './lib.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage(); const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/huggingface|transformers|\/models\//.test(m.location().url || '')) errors.push(m.text()); }); page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
await page.addInitScript(() => { try { if (!localStorage.getItem('km-latar')) localStorage.setItem('km-latar', 'alam'); } catch (e) {} }); // the sound choice (js/suasana.js)
await page.addInitScript(() => { HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 30); return Promise.resolve(); }; });
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
await noModel(page); await page.goto(BASE + '/'); await page.waitForSelector('#guest');
await page.locator('.eyesframe input').check();
ok(await page.evaluate(() => localStorage.getItem('kebun-makna-noeyes')) === '1', 'start screen: tanpa mata is remembered on the device');
// eyes are the only pixels that change: mouth row stays, eye pixels become skin
const px = await page.evaluate(async () => { const A = await import('./js/art.js'); const L = A.lookOf(0);
  const read = () => { const s = A.charSprite(L, 0, 0), d = s.cv.getContext('2d').getImageData(0, 0, s.w, s.h).data, at = (x, y) => Array.from(d.slice((y * s.w + x) * 4, (y * s.w + x) * 4 + 3)).join(','); return { eye: at(9, 14), mouth: at(12, 17) }; };
  const off = read(); A.setEyesOff(false, false); const on = read(); A.setEyesOff(true, false); return { off, on }; });
ok(px.on.eye !== px.off.eye && px.on.mouth === px.off.mouth, `tanpa mata removes the eyes and keeps the mouth (${JSON.stringify(px)})`);
await startGuest(page); await page.fill('#nm', 'Uji');
ok(await page.locator('.tokoh button').count() === 2 && await page.locator('.avb,.sws').count() === 0, 'start screen: a boy and a girl, no builder');
await page.waitForFunction(() => [...document.querySelectorAll('.tokoh img')].every(i => /^data:image\/(webp|png)/.test(i.src) && i.naturalWidth > 600), null, { timeout: 20000 });
ok(true, 'start screen: both pictures are shown'); await page.screenshot({ path: process.env.SHOT || '/dev/null', type: 'png' }).catch(() => {});
await page.click('.tokoh button[data-av="1"]'); await page.click('#go');
await page.waitForSelector('#farm'); await page.waitForTimeout(800);
const S = await page.evaluate(async () => { const { S } = await import('./js/state.js'); return { avatar: S.avatar, noEyes: S.noEyes }; });
ok(S.avatar === 1, `the girl is saved (${S.avatar})`);
const old = await page.evaluate(async () => { const { lookOf } = await import('./js/art.js'); return [0, 1, 16384 | 2 | 5 << 5, 16384 | 1 | 7 << 8].map(a => lookOf(a).raut).join(); });
ok(old === 'rafa,nisa,rafa,nisa', `looks from the old builder become the boy or the girl (${old})`);
const people = await page.evaluate(async () => { const D = await import('./js/data.js'), { sculpture } = await import('./js/faces.js'), st = await (await fetch('content/dagang/story.json')).json(), { lookOf } = await import('./js/art.js');
  const looks = [lookOf(0), lookOf(1), ...[...Object.values(D.QUEST), ...Object.values(D.CAST), ...Object.values(st.cast), D.KAKEK, D.UMAR_DULU].filter(q => q && q.look).map(q => q.look)], names = [...new Set(looks.map(L => sculpture(L)[0]))], miss = [];
  for (const n of names) for (const m of ['biasa', 'senang', 'sedih', 'khas']) for (const e of ['', '_n']) if (!(await fetch(`img/wajah/${n}_${m}${e}.webp`, { method: 'HEAD' })).ok) miss.push(n + m + e);
  const kids = looks.filter(L => L.girl && !L.face && L.hijab && L.raut !== 'nisa').length; return { n: names.length, miss, kids, pemain: looks.some(L => L.raut === 'nisa' && L.hijab) }; });
ok(!people.miss.length && people.kids === 0 && people.pemain, `every person has all portraits (${people.n} faces), the player girl wears a hijab, the village's little girls do not (${JSON.stringify(people)})`);
ok(S.noEyes === true, 'the eyes choice rides along in the save');
const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const ms = await page.evaluate(async () => { const f = await import('./js/farm.js'); const t0 = performance.now(); for (let i = 0; i < 200; i++) f.draw(performance.now()); return (performance.now() - t0) / 200; });
ok(ms < 4, `farm draw at 4× CPU throttle: ${ms.toFixed(2)} ms per frame`);
ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
