// Arrow keys: one key walks straight, two keys walk diagonally on screen, letting go stops. node tests/arrow-keys.mjs
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
const p = await newPage('keys'); await noModel(p); await p.goto(BASE + '/#/tamu'); await p.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await p.$('.prep .act button')) await p.click('.prep .act button:has-text("Main tanpa latihan baca")'); await p.waitForSelector('#nm'); await p.fill('#nm', 'Uji'); await p.click('#go');
await p.waitForSelector('#dlg .skip', { timeout: 30000 }); await p.click('#dlg .skip'); await p.waitForTimeout(700); for (let i = 0; i < 20; i++) { const b = await p.waitForSelector('#dlg .act button:not(.nvb)'), t = await b.innerText(); await b.click(); if (/Siap/.test(t)) break; await p.waitForTimeout(250); }
const at = () => p.evaluate(async () => { const W = await import('./js/world.js'), f = await import('./js/farm.js'); return W.uv(f.me.x, f.me.z); });
await p.evaluate(async () => { const f = await import('./js/farm.js'); await f.travel('lahan', null); f.idleDialog(); }); await p.waitForTimeout(800);
const go = async keys => { await p.evaluate(async () => { const W = await import('./js/world.js'), f = await import('./js/farm.js'), c = W.near(...W.xz(0, .2)); f.me.x = (c[0] - 39.5) * .5; f.me.z = (c[1] - 39.5) * .5; f.me.path = []; }); const a = await at(); for (const k of keys) await p.keyboard.down(k); await p.waitForTimeout(700); for (const k of keys) await p.keyboard.up(k); await p.waitForTimeout(500); const b = await at(); await p.waitForTimeout(300); const c = await at(); assert(Math.hypot(c[0] - b[0], c[1] - b[1]) < .01, 'stops after letting go'); return [b[0] - a[0], b[1] - a[1]]; };
let d = await go(['ArrowRight']); assert(d[0] > 1 && Math.abs(d[1]) < .5, 'right: ' + d.map(x => x.toFixed(2)));
d = await go(['ArrowRight', 'ArrowDown']); assert(d[0] > .7 && d[1] > .3, 'right + down is diagonal: ' + d.map(x => x.toFixed(2)));
d = await go(['ArrowLeft', 'ArrowUp']); assert(d[0] < -.7 && d[1] < -.3, 'left + up is diagonal: ' + d.map(x => x.toFixed(2)));
assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await close();
