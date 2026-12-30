// Walking turns into running after 2 s in one direction and stays running through turns until the player stops; WASD walks,
// Shift and Space talk to whoever is in front. node tests/lari.mjs
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
const p = await newPage('lari'); await noModel(p); await p.goto(BASE + '/#/tamu/demo/11'); await p.waitForSelector('#farm', { timeout: 30000 }); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelectorAll('.celebrate').forEach(x => x.remove()));
const to = (u, v) => p.evaluate(async ([u, v]) => { const f = await import('./js/farm.js'), W = await import('./js/world.js'); await f.travel('desa', null); await f.travel('kampung', W.xz(u, v)); f.idleDialog(); await new Promise(r => setTimeout(r, 900)); }, [u, v]);
const st = () => p.evaluate(async () => { const f = await import('./js/farm.js'); return { x: f.me.x, z: f.me.z, lari: !!f.me.lari, t: performance.now() }; });
const laju = async () => { const a = await st(); await p.waitForTimeout(400); const b = await st(); return { v: Math.hypot(b.x - a.x, b.z - a.z) / (b.t - a.t) * 1000, lari: b.lari }; };
await to(-9.5, -2.9); await p.keyboard.down('d'); await p.waitForTimeout(500); let s = await laju(); assert(!s.lari && s.v > 1.6 && s.v < 2.8, 'D walks first: ' + s.v.toFixed(2));
await p.waitForTimeout(1500); s = await laju(); assert(s.lari && s.v > 3.1, 'runs after 2 s: ' + s.v.toFixed(2));await p.keyboard.down('ArrowDown'); await p.keyboard.up('d'); await p.waitForTimeout(250); assert((await st()).lari, 'a turn does not stop the run');
await p.keyboard.up('ArrowDown'); await p.waitForTimeout(500); assert(!(await st()).lari, 'letting go stops the run');
await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(400); s = await laju(); assert(!s.lari && s.v < 2.8, 'then it walks again: ' + s.v.toFixed(2)); await p.keyboard.up('ArrowLeft');
await to(-9.5, -2.9); for (const [k, ms] of [['d', 1200], ['a', 1200]]) { await p.keyboard.down(k); await p.waitForTimeout(ms); assert(!(await st()).lari, 'changing direction before 2 s keeps walking'); await p.keyboard.up(k); }
// a tapped place far away
await p.evaluate(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'); f.me.path = W.route(f.me.x, f.me.z, [W.near(...W.xz(3, -2.6))]); }); await p.waitForTimeout(2600); assert((await st()).lari, 'a long tapped way is run too'); await p.waitForTimeout(4000); assert(!(await st()).lari, 'and ends standing');
for (const key of ['Shift', 'Space']) {
  const ada = await p.evaluate(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'), { dirOf } = await import('./js/sprite.js'); f.idleDialog(); const o = f.people().find(q => q !== f.me && q.warga && !(q.path && q.path.length)); if (!o) return ''; const c = W.near(o.x + .7, o.z + .7); f.me.path = []; f.me.x = (c[0] - 39.5) * .5; f.me.z = (c[1] - 39.5) * .5; f.me.dir = dirOf(...W.uv(o.x - f.me.x, o.z - f.me.z)); return 'ok'; }); assert(ada, 'somebody stands in Kampung');
  await p.waitForTimeout(300); await p.keyboard.press(key); await p.waitForTimeout(1500); assert(await p.evaluate(async () => (await import('./js/farm.js')).dlgBusy), key + ' starts a talk'); }
assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await close(); console.log('lari ok');
