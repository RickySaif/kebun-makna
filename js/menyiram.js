// menyiram.js — the watering you see on the farm (Ricky, 2026-12-29: "just like in Harvest Moon"). It plays after the reading or
// the questions, when the plot is already watered and saved, so closing the game or tapping "Lewati" never loses anything.
// Five ways, never the same twice in a row: a watering can walked along the plot, a ladle and a bucket, one big throw, together
// with Ara, and the golden Penyiram Besar when it waters more plots at once. farm.js owns the map; here are poses, drops, wet soil.
import * as W from './world.js';
import { dirOf } from './sprite.js';
import { sfx, splash } from './audio.js';

export const CARA = ['gembor', 'gayung', 'ember', 'berdua'];
const HX = 1.25, HZ = .95, SC = 74 / 80, GRAV = 7, rnd = (a, b) => a + Math.random() * (b - a);

/** me: the player {x,z,…}; plots: [[index, x, z], …], the first is where they stand; adik: Ara's look or null. → {over, ground, wet, cast, tick, done, skip} */
export function siraman({ me, plots, cara, adik, gold }) {
  const [, cx, cz] = plots[0], drops = [], rings = [], blobs = new Map(plots.map(p => [p[0], []])), full = new Set(), cast = [], props = [], waits = new Set(), movers = new Set();
  let over = false, bow = 0, now = 0;
  const wait = ms => over ? Promise.resolve() : new Promise(r => { const w = { left: ms, r }; waits.add(w); });
  const face = (a, dx, dz) => { a.dir = dirOf(...W.uv(dx, dz)); a.fx = dx; a.fz = dz; };
  const walk = (a, x, z, speed, pose) => { const c = W.near(x, z), path = c && W.route(a.x, a.z, [c]); if (!path || !path.length || over) return Promise.resolve(); return new Promise(r => { movers.add({ a, w: { x: a.x, z: a.z, path }, speed, pose, r }); }); };
  /** a point in front of the figure (its own units) → ground x,z and height */
  const at = (a, y, z) => [a.x + a.fx * z * SC, a.z + a.fz * z * SC, y * SC];
  const drop = (x, z, y, vx, vz, vy, r = 1) => { if (drops.length < 260) drops.push({ x, z, y, vx, vz, vy, r }); };
  /** throw a drop from [x,z,y] so that it lands on (tx,tz) after s seconds */
  const lob = ([x, z, y], tx, tz, s, r) => drop(x, z, y, (tx - x) / s, (tz - z) / s, (.15 - y + GRAV * s * s / 2) / s, r);
  /** the side of the plot to stand on: behind it if there is room (so the player's face and tool are seen), else where there is */
  const sides = [[0, -1], [-1, 0], [0, 1], [1, 0]].map(([nx, nz]) => { const len = nx ? HZ : HX, off = (nx ? HX : HZ) + .62, pts = [-.72, 0, .72].map(k => { const x = cx + nx * off + (nx ? 0 : k * len), z = cz + nz * off + (nx ? k * len : 0), c = W.near(x, z), p = c && [W.mid(c[0]), W.mid(c[1])]; return p && Math.hypot(p[0] - x, p[1] - z) < .75 ? p : null; }).filter(Boolean);
    const way = pts.length && W.route(me.x, me.z, [W.cellOf(...pts[0])]); let l = 0, x = me.x, z = me.z; (way || []).forEach(([a, b]) => { l += Math.hypot(a - x, b - z); x = a; z = b; }); return { nx, nz, pts, cost: way ? l + (nx + nz > 0 ? 4 : 0) + (3 - pts.length) * 3 : 99 }; }).filter(s => s.pts.length && s.cost < 99).sort((a, b) => a.cost - b.cost);
  const side = sides[0] || { nx: 0, nz: -1, pts: [[me.x, me.z]] }, other = sides.find(s => s.nx === -side.nx && s.nz === -side.nz) || sides[1] || side;
  const near = side.pts.slice().sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) - Math.hypot(b[0] - me.x, b[1] - me.z))[0], line = side.pts[0] === near ? side.pts : side.pts.slice().reverse(), middle = side.pts[side.pts.length >> 1];
  const look = (a, s) => face(a, -s.nx, -s.nz);
  /** pour from the can for ms, over the strip of plot in front of the figure */
  const pour = async (a, ms, big) => { const s = big ? 'B' : ''; a.pose = 'tuang' + s; splash(ms / 1000 + .15, big ? 1900 : 2600, big ? .07 : .05); for (let q = 0; q < ms && !over; q += 34) { const from = at(a, .5, big ? .72 : .64), n = big ? 4 : 2; for (let i = 0; i < n; i++) { const reach = rnd(.1, big ? 1.95 : 1.5), wide = rnd(-1, 1) * (big ? .95 : .42) * (.4 + reach * .5); lob(from, from[0] + a.fx * reach - a.fz * wide, from[1] + a.fz * reach + a.fx * wide, rnd(.3, .42)); } await wait(34); } a.pose = 'bawa' + s; };
  const wetAll = i => { if (!full.has(i)) full.add(i); };
  const anywhere = ([, x, z]) => [x + rnd(-HX, HX), z + rnd(-HZ, HZ)];

  const S = {
    /* a watering can, walked along the plot */
    async gembor() { const g = gold ? 'B' : ''; await walk(me, ...line[0], 5.4, 'bawa' + g); for (const [k, p] of line.entries()) { if (k) await walk(me, ...p, 3, 'bawa' + g); look(me, side); await wait(90); await pour(me, line.length > 1 ? 620 : 1500, !!gold); } },
    /* the bucket stands on the ground; three ladles full, each thrown further to the side */
    async gayung() { await walk(me, ...middle, 5.4, 'ember'); look(me, side); await wait(120); props.push({ x: me.x - me.fz * .5 + me.fx * .12, z: me.z + me.fx * .5 + me.fz * .12 }); sfx.step();
      for (const k of [-.62, .62, 0]) { me.pose = 'ciduk'; splash(.16, 900, .06); await wait(300); if (over) return; me.pose = 'lempar'; splash(.42, 2100, .08); const from = at(me, .82, .55); for (let i = 0; i < 26; i++) { const deep = rnd(.35, 2.1), wide = k * (side.nx ? HZ : HX) + rnd(-.42, .42); lob(from, cx + side.nx * (HX + .3 - deep) * 1 + (side.nx ? 0 : wide), cz + side.nz * (HZ + .3 - deep) + (side.nx ? wide : 0), rnd(.36, .56), rnd(.8, 1.5)); } await wait(430); } },
    /* one big swing: back, back again, and out it goes */
    async ember() { await walk(me, ...middle, 5, 'ember'); look(me, side); const swing = me.dir > 4 ? 'ayunL' : 'ayunR'; for (const [p, ms] of [['ember', 160], [swing, 260], ['ember', 150], [swing, 420]]) { me.pose = p; if (p === swing) sfx.step(); await wait(ms); } if (over) return; me.pose = 'buang'; splash(.75, 1400, .13);
      const from = at(me, .82, .6); for (let w = 0; w < 4 && !over; w++) { for (let i = 0; i < 30; i++) lob(from, ...anywhere(plots[0]), rnd(.42, .66), rnd(1, 2)); await wait(45); } bow = 1; await wait(620); },
    /* Ara comes running with a small can, and they water from two sides */
    async berdua() { const p0 = other.pts[other.pts.length >> 1], c = W.near(p0[0] + other.nx * 2.2, p0[1] + other.nz * 2.2) || W.cellOf(...p0), ara = { look: adik, x: W.mid(c[0]), z: W.mid(c[1]), alpha: 0, pose: 'bawa', dir: 0 }; cast.push(ara); look(ara, other);
      await Promise.all([walk(me, ...middle, 5.4, 'bawa'), walk(ara, ...p0, 3.6, 'bawa')]); look(me, side); look(ara, other); await wait(100); await Promise.all([pour(me, 1150), wait(180).then(() => pour(ara, 1150))]); },
    /* Penyiram Besar: the golden can, a wide shower, and rain on the other plots of the same crop */
    async besar() { await walk(me, ...middle, 5.4, 'bawaB'); look(me, side); me.pose = 'bawaB'; sfx.boost(); await wait(260); const rest = plots.slice(1); let on = true; const rain = (async () => { while (on && !over) { rest.forEach(p => { for (let i = 0; i < 2; i++) { const [x, z] = anywhere(p); drop(x, z, rnd(2.2, 2.8), 0, 0, -1); } }); await wait(34); } })(); await pour(me, 1700, true); on = false; await rain; bow = 1; },
  };
  const end = () => { over = true; waits.forEach(w => w.r()); waits.clear(); movers.forEach(m => m.r()); movers.clear(); me.pose = null; cast.length = 0; props.length = 0; };
  const done = (async () => { try { if (cara === 'berdua' && !adik) cara = 'gembor'; await (S[cara] || S.gembor)(); plots.forEach(p => wetAll(p[0])); if (!over) { await wait(180); face(me, .7, .7); me.pose = cara === 'gembor' || cara === 'gayung' ? 'lap' : 'sorak'; cast.forEach(a => { face(a, .7, .7); a.pose = 'sorak'; }); sfx.grow(); await wait(bow ? 1050 : 800); } } catch (e) { console.warn('menyiram', e); } end(); })();
  const quad = (g, x, z) => { g.beginPath(); [[-HX, -HZ], [HX, -HZ], [HX, HZ], [-HX, HZ]].forEach(([p, q], i) => g[i ? 'lineTo' : 'moveTo'](...W.px(x + p, z + q, .12))); g.closePath(); };
  return { cast, done, skip: end, has: i => blobs.has(i),
    tick(dt) { if (over) return; now += dt; const s = dt / 1000;
      [...waits].forEach(w => { w.left -= dt; if (w.left <= 0) { waits.delete(w); w.r(); } });
      [...movers].forEach(m => { const fin = W.advance(m.w, dt, m.speed); Object.assign(m.a, { x: m.w.x, z: m.w.z, dir: m.w.dir ?? m.a.dir }); m.a.pose = m.pose + ':' + (1 + Math.floor(now / 110) % 4); if (fin || !m.w.path.length) { m.a.pose = m.pose; movers.delete(m); m.r(); } });
      cast.forEach(a => { a.alpha = Math.min(1, a.alpha + s * 4); });
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.x += d.vx * s; d.z += d.vz * s; d.y += d.vy * s; d.vy -= GRAV * s; if (d.y > .15) continue; drops.splice(i, 1); if (rings.length < 90) rings.push({ x: d.x, z: d.z, a: 0, r: d.r }); const p = plots.find(([, x, z]) => Math.abs(d.x - x) < HX + .1 && Math.abs(d.z - z) < HZ + .1); if (p) { const b = blobs.get(p[0]); if (b.length < 140) b.push([d.x, d.z, .16 + .1 * d.r]); } }
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].a += s * 3.4) >= 1) rings.splice(i, 1); },
    /** rainbow behind everything; soil: dark where drops have landed, all of it at the end */
    ground(g) {
      if (bow) { bow = Math.min(2, bow + .03); const [X, Y] = W.px(cx, cz, .1), al = Math.min(.55, (bow - 1) * .8); ['#F26D6D', '#F7A54A', '#F9E065', '#7CD37A', '#63B4F2', '#A58BE8'].forEach((c, i) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.arc(X, Y, 150 - i * 8, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }); g.globalAlpha = 1; }
      plots.forEach(([i, x, z]) => { const b = blobs.get(i); if (!full.has(i) && !b.length) return; g.save(); quad(g, x, z); g.fillStyle = 'rgba(40,24,14,.38)'; if (full.has(i)) g.fill(); else { g.clip(); g.beginPath(); b.forEach(([u, v, r]) => { const [X, Y] = W.px(u, v, .12); g.moveTo(X + r * 80, Y); g.ellipse(X, Y, r * 80, r * 52, 0, 0, 7); }); g.fill(); } g.restore(); });
      props.forEach(p => { const [X, Y] = W.px(p.x, p.z); g.fillStyle = 'rgba(34,48,30,.3)'; g.beginPath(); g.ellipse(X + 5, Y, 19, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#3b2218'; g.lineWidth = 2.6; g.fillStyle = '#A9713D'; g.beginPath(); g.moveTo(X - 15, Y - 21); g.lineTo(X - 11, Y); g.quadraticCurveTo(X, Y + 7, X + 11, Y); g.lineTo(X + 15, Y - 21); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5FB4F0'; g.beginPath(); g.ellipse(X, Y - 21, 15, 7.5, 0, 0, 7); g.fill(); g.stroke(); }); },
    draw(g) { g.lineCap = 'round';
      for (const d of drops) { const [X, Y] = W.px(d.x, d.z, d.y), [A, B] = W.px(d.x - d.vx * .035, d.z - d.vz * .035, d.y - d.vy * .035); g.strokeStyle = '#4A9BE8'; g.lineWidth = 4.4 * d.r; g.beginPath(); g.moveTo(A, B); g.lineTo(X, Y); g.stroke(); g.strokeStyle = '#D9F1FF'; g.lineWidth = 1.7 * d.r; g.beginPath(); g.moveTo((A + X) / 2, (B + Y) / 2); g.lineTo(X, Y); g.stroke(); }
      for (const r of rings) { const [X, Y] = W.px(r.x, r.z, .15); g.strokeStyle = `rgba(217,241,255,${(.85 * (1 - r.a)).toFixed(2)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, 3 + r.a * 11 * r.r, (3 + r.a * 11 * r.r) * .64, 0, 0, 7); g.stroke(); }
      if (full.size && !over) plots.forEach(([i, x, z]) => { for (let k = 0; k < 6; k++) { const a = (now / 700 + k / 6) % 1, [X, Y] = W.px(x + Math.sin(k * 2.4) * HX * .8, z + Math.cos(k * 1.7) * HZ * .8, .3 + a * .8), q = 7 * Math.sin(a * Math.PI); g.fillStyle = '#FFF9D6'; g.beginPath(); g.moveTo(X, Y - q); g.quadraticCurveTo(X, Y, X + q, Y); g.quadraticCurveTo(X, Y, X, Y + q); g.quadraticCurveTo(X, Y, X - q, Y); g.quadraticCurveTo(X, Y, X, Y - q); g.fill(); } });
    } };
}
