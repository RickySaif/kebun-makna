// A home's name and "Masuk" are there only at its door, and go when the player walks off (Ricky, 2026-12-31). node tests/pintu-warung.mjs
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
const p = await newPage('pintu'); await noModel(p); await p.goto(BASE + '/#/tamu/demo/5'); await p.waitForSelector('#farm', { timeout: 40000 }); await p.waitForTimeout(2500);
const G = (f, a) => p.evaluate(f, a), di = () => G(async () => (await import('./js/world.js')).place.name);
const taruh = (du, dv, dir) => G(async ([du, dv, dir]) => { const f = await import('./js/farm.js'), W = await import('./js/world.js'); if (W.place.name !== 'kampung') await f.travel('kampung', null); f.idleDialog(); const ex = W.place.m.exits.find(e => e.to === 'warung'), c = W.near(...W.xz(ex.at[0] + du, ex.at[1] + dv)); f.me.x = (c[0] - 39.5) * .5; f.me.z = (c[1] - 39.5) * .5; f.me.path = []; f.me.dir = dir; W.view.snap = true; }, [du, dv, dir]).then(() => p.waitForTimeout(900));
const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/pintu-' + n + '.png' }); };
for (const [n, du, dv] of [['beside it on the left', -1.9, .3], ['below it', 0, 1.9]]) for (const dir of [0, 2, 4, 6]) { await taruh(du, dv, dir); if (dir === 0) await shot(du ? 'kiri' : 'bawah'); await p.keyboard.press('Shift'); await p.waitForTimeout(1300); assert(await di() === 'kampung', n + ', facing ' + dir + ': the action does not go in'); }
await taruh(0, .7, 4); await shot('depan'); await p.keyboard.press('Shift'); await p.waitForTimeout(2500); assert(await di() === 'warung', 'in front of the door and facing it: the action goes in');
assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await close();
