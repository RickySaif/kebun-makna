// sprite.js — the walking people of the village: small round figures built from ellipsoids, turned to any direction and
// seen from the same angle and in the same light as the painted places (img/world). Drawn in code because players design
// their own look (skin, hair, hijab, clothes) and because every figure exists with and without eyes (js/art.js eyesOff()).
import { eyesOff, shade } from './art.js';
export const SW = 104, SH = 136, FOOT = 118;            // canvas size and the feet's line, in scene pixels (80 = one step)
const EL = 40 * Math.PI / 180, SI = Math.sin(EL), CO = Math.cos(EL), K = 74, INK = '#3b2218';
const cache = new Map();
/** Arms and the thing in the hands while watering (js/menyiram.js). bawa/tuang: watering can level/tilted (B = the big golden one);
 *  ciduk/lempar: a ladle dipped/flung; ember/ayunL,ayunR/buang: a bucket held, swung back on the left or right, emptied; sorak: arms up; lap: wiping the brow. In the stories (js/adegan.js): lampu, buku, doa (hands raised in prayer), tunduk (head down). */
function armsAndTool(pose, up, add, sleeve, skin) {
  const arm = (q, h) => { const a = [q * .22, .64 + up, .02]; add(a.map((v, i) => v + (h[i] - v) * .35), [.075, .1, .1], sleeve); add(a.map((v, i) => v + (h[i] - v) * .7), [.062, .07, .085], sleeve); add(h, [.06, .06, .06], skin); };
  const both = (x, y, z) => { arm(-1, [-x, y + up, z]); arm(1, [x, y + up, z]); };
  if (/^(bawa|tuang)/.test(pose)) { const big = pose.endsWith('B'), k = big ? 1.28 : 1, c = big ? '#F0B52E' : '#7FA6BC', tip = pose.startsWith('tuang'), y = (tip ? .6 : .5) + up, d = tip ? [-.22, .97] : [.5, .86];
    both(.13 * k, y + .05, .27); add([0, y, .36], [.115 * k, .115 * k, .115 * k], c); add([0, y + .1 * k, .33], [.075 * k, .03, .07 * k], shade(c, -.35));
    for (let i = 0; i < 4; i++) { const l = .1 + i * .05; add([0, y - .01 + d[0] * l * k, .36 + d[1] * l * k], [.032, .032, .034], shade(c, .06)); } add([0, y - .01 + d[0] * .28 * k, .36 + d[1] * .28 * k], [.06 * k, .05 * k, .035], shade(c, .16)); }
  else if (pose === 'ciduk' || pose === 'lempar') { const h = pose === 'ciduk' ? [.14, .36 + up, .32] : [.12, .8 + up, .4]; arm(-1, [-.27, .44 + up, .06]); arm(1, h); add([h[0], h[1] - .02, h[2] + .1], [.022, .022, .08], '#8a5a34'); add([h[0], h[1] - .04, h[2] + .2], [.08, .06, .08], '#B07A45'); if (pose === 'ciduk') add([h[0], h[1], h[2] + .2], [.055, .03, .055], '#5FB4F0'); }
  else if (/^(ember|ayun[LR]|buang)$/.test(pose)) { const sw = pose === 'ayunR' ? 1 : pose === 'ayunL' ? -1 : 0, [y, z, x] = pose === 'ember' ? [.44, .36, 0] : sw ? [.48, .02, .36 * sw] : [.72, .42, 0]; if (sw) { arm(-sw, [.12 * sw, y + .1 + up, .2]); arm(sw, [x - .04 * sw, y + .12 + up, z + .06]); } else both(.17, y + .04, z - .04);
    add([x, y + up, z], [.15, .14, .15], '#A9713D'); add([x, y + .03 + up, z], [.158, .03, .158], '#6E4426'); if (pose === 'buang') add([x, y + .03 + up, z + .1], [.11, .1, .07], '#4a2f1c'); else add([x, y + .12 + up, z], [.12, .035, .12], '#5FB4F0'); }
  else if (pose === 'doa') both(.1, .7, .25);
  else if (pose === 'tunduk') both(.1, .4, .2);
  else if (pose === 'buku') { both(.15, .56, .27); add([0, .58 + up, .32], [.17, .035, .12], '#8a3f2e'); add([0, .605 + up, .32], [.145, .03, .1], '#F6EBCF'); }
  else if (pose === 'lampu') { arm(-1, [-.27, .44 + up, .06]); arm(1, [.24, .86 + up, .24]); add([.24, .8 + up, .28], [.03, .05, .03], '#6E4426'); add([.24, .69 + up, .28], [.085, .1, .085], '#FFD36B'); add([.24, .6 + up, .28], [.085, .03, .085], '#6E4426'); }
  else if (pose === 'tidur') both(.13, .62, .2);
  else if (pose === 'sorak') both(.42, 1.2, .04);
  else { arm(-1, [-.27, .44 + up, .06]); arm(1, [.19, 1.13 + up, .24]); }
}
/** p: [x right, y up, z towards the figure's front], r: [rx, ry, rz], c colour */
function parts(L, f) {
  const skin = L.skin || '#EDBB88', girl = !!L.girl, hij = girl && (L.hijab || (L.style | 0) < 2 && !L.hair) ? L.hijab || '#E56B8A' : null, hair = L.hair || '#2B1D12', top = L.shirt || '#3A78C9';
  const [pose, st] = typeof f === 'string' ? f.split(':') : ['', f], s = +st === 1 ? 1 : +st === 3 ? -1 : 0, up = s ? .03 : 0, o = [], add = (p, r, c, k) => o.push({ p, r, c, ...k });
  if (girl) { const sk = L.skirt || top; add([0, .3 + up, 0], [.26, .3, .22], sk); add([0, .14, 0], [.29, .13, .25], shade(sk, -.08)); add([-.1, .04, .06 + s * .12], [.085, .055, .13], '#5a3a26'); add([.1, .04, .06 - s * .12], [.085, .055, .13], '#5a3a26'); }
  else { const pa = L.pants || '#2B4C7E'; for (const q of [-1, 1]) { const z = q * s * .13; add([q * .1, .2, z * .6], [.095, .2, .1], pa); add([q * .1, .045 + (z > 0 ? .03 : 0) * Math.abs(s), z + .05], [.09, .06, .14], '#4a3222'); } }
  add([0, .56 + up, 0], [.215, .25, .175], top); add([0, .5 + up, .02], [.2, .16, .175], top);
  if (pose) armsAndTool(pose, up, add, shade(top, -.05), skin); else for (const q of [-1, 1]) { const z = -q * s * .14; add([q * .24, .58 + up, z * .5 + .01], [.075, .15, .08], shade(top, -.05)); add([q * .28, .42 + up, z + .03], [.062, .062, .062], skin); }
  if (L.sash) add([0, .62 + up, .02], [.222, .05, .185], L.sash);
  const hy = (pose === 'tunduk' ? .93 : 1.03) + up; add([0, hy, 0], [.285, .275, .27], skin, { head: 1 });
  if (hij) { add([0, hy + .035, -.055], [.325, .325, .29], hij, { cap: 1 }); add([0, .77 + up, .02], [.285, .15, .235], hij, { cap: 1 }); if ((L.style | 0) === 1) add([0, .64 + up, 0], [.3, .2, .24], hij); }
  else if (L.hat) { add([0, hy + .03, -.05], [.3, .27, .275], hair, { cap: 1 }); }
  else { const cut = (L.style | 0) === 3 && !girl; add([0, hy + .055, -.05], cut ? [.295, .26, .275] : [.315, .285, .29], hair, { cap: 1 }); if (!girl && (L.style | 0) === 2) for (let i = 0; i < 7; i++) add([Math.cos(i * .9) * .2, hy + .2 + (i % 2) * .04, Math.sin(i * .9) * .2 - .03], [.11, .1, .11], hair);
    if (girl && (L.style | 0) === 2) for (const q of [-1, 1]) { add([q * .33, hy - .02, -.04], [.1, .19, .1], hair); add([q * .3, hy + .12, -.03], [.05, .05, .05], '#E56B8A'); } if (girl && (L.style | 0) === 3) add([0, .8 + up, -.12], [.29, .34, .16], hair); }
  if (L.beard || L.beardC) add([0, .86 + up, .12], [.17, .14, .15], L.beardC || hair, { front: 1 });
  if (L.peci) add([0, hy + .22, -.02], [.235, .13, .215], '#23232C', { flat: 1 });
  if (L.hat) { const cone = L.cone !== false && /^#(E8C15A|dfb95e|E8C069)/i.test(L.hat); if (cone) { add([0, hy + .25, 0], [.44, .06, .44], shade(L.hat, -.12)); add([0, hy + .32, 0], [.29, .1, .29], L.hat); add([0, hy + .41, 0], [.15, .1, .15], shade(L.hat, .12)); } else { add([0, hy + .2, -.02], [.27, .16, .25], L.hat, { flat: 1 }); add([0, hy + .13, .02], [.31, .05, .3], shade(L.hat, -.2)); } }
  if (L.pin) add([.2, hy + .2, .14], [.055, .055, .055], '#FFD23F');
  return { o, hy, hij, mask: L.mask, beard: L.beard || L.beardC, mous: L.moustache, hair };
}
/** dir: angle in the ground plane the figure faces, 0..7 (0 = towards the viewer, then clockwise seen from above: 2 = screen left, 4 = away, 6 = screen right) */
export function person(L, dir = 0, f = 0) {
  const ne = eyesOff(), key = JSON.stringify(L) + dir + '|' + f + (ne ? 'n' : ''); let cv = cache.get(key); if (cv) return cv; if (cache.size > 700) cache.clear();
  cv = document.createElement('canvas'); cv.width = SW * 2; cv.height = SH * 2; const g = cv.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round';
  const a = dir * Math.PI / 4, sa = Math.sin(a), ca = Math.cos(a), W = parts(L, f), rot = ([x, y, z]) => [x * ca - z * sa, y, x * sa + z * ca]; // → screen right, up, towards the viewer
  const pr = p => { const q = rot(p); return [SW / 2 + q[0] * K, FOOT - (q[1] * CO - q[2] * SI) * K, q[2] * CO + q[1] * SI]; };
  const E = W.o.map(e => { const [x, y, d] = pr(e.p), [rx, ry, rz] = e.r, hw = Math.sqrt((rx * ca) ** 2 + (rz * sa) ** 2), dz = Math.sqrt((rx * sa) ** 2 + (rz * ca) ** 2), hh = Math.sqrt((ry * CO) ** 2 + (dz * SI) ** 2); return { ...e, x, y, w: hw * K, h: hh * K, d: d + (e.front ? .1 : 0) + (e.flat ? .15 : 0) }; });
  // the head's own order: skin, face, then hair or cloth that leaves the face free
  const head = E.find(e => e.head), caps = E.filter(e => e.cap), rest = E.filter(e => !e.head && !e.cap), hd = head.d, below = rest.filter(e => e.p[1] < .75 && !e.front), above = rest.filter(e => !below.includes(e));
  const draw = e => { g.beginPath(); g.ellipse(e.x, e.y, e.w, e.h, 0, 0, 7); const gr = g.createRadialGradient(e.x - e.w * .4, e.y - e.h * .5, 0, e.x - e.w * .1, e.y - e.h * .1, Math.max(e.w, e.h) * 1.18); gr.addColorStop(0, shade(e.c, .26)); gr.addColorStop(.42, e.c); gr.addColorStop(1, shade(e.c, -.3)); g.fillStyle = gr; g.fill(); };
  const edge = list => { g.strokeStyle = INK; g.lineWidth = 2.6; list.forEach(e => { g.beginPath(); g.ellipse(e.x, e.y, e.w, e.h, 0, 0, 7); g.stroke(); }); };
  below.sort((p, q) => p.d - q.d).forEach(e => { edge([e]); draw(e); });
  const face = ca, seen = face > -.3; edge([head, ...caps]); if (!seen || W.hij) caps.forEach(draw); 
  // face opening: the part of the head that looks forward
  const F = rot([0, W.hy - (W.hij ? .035 : .02), .13]), fx = SW / 2 + F[0] * K, fy = FOOT - (F[1] * CO - F[2] * SI) * K, fw = (W.hij ? .205 : .262) * K * (.62 + .38 * Math.abs(face)), fh = (W.hij ? .225 : .24) * K * (.86 + .14 * face);
  if (!W.hij && !seen) { /* back of the head: hair only */ } else if (!W.hij) { draw(head); g.save(); g.beginPath(); g.rect(0, 0, SW, SH); g.ellipse(fx, fy + 3, fw, fh, 0, 0, 7); g.clip('evenodd'); caps.forEach(draw); g.restore(); }
  else if (seen) { g.save(); g.beginPath(); g.ellipse(fx, fy, fw, fh, 0, 0, 7); g.clip(); draw(head); g.fillStyle = 'rgba(90,40,20,.2)'; g.fillRect(fx - fw, fy - fh, fw * 2, fh * .34); g.restore(); g.strokeStyle = 'rgba(59,34,24,.55)'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(fx, fy, fw, fh, 0, 0, 7); g.stroke(); }
  if (seen) { const on = (x, y, z = .262) => { const q = rot([x, y, z]); return [SW / 2 + q[0] * K, FOOT - (q[1] * CO - q[2] * SI) * K, q[2]]; };
    if (W.mask) { const [x, y] = on(0, W.hy + .01); g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(x, y, 17 * (.6 + .4 * face), 6.5, 0, 0, 7); g.fill(); }
    if (!ne) for (const q of [-1, 1]) { const [x, y, z] = on(q * .105, W.hy + .005, .245); if (z < .02) continue; if (f === 'tidur') { g.strokeStyle = '#2b1a12'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y - 1, 4, .3, 2.84); g.stroke(); continue; } const w = 2.7 * Math.min(1, .45 + z * 2.4); g.fillStyle = W.mask ? '#fff' : '#2b1a12'; g.beginPath(); g.ellipse(x, y, w, 4.6, 0, 0, 7); g.fill(); if (!W.mask) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - .8, y - 1.8, 1.15, 0, 7); g.fill(); } }
    for (const q of [-1, 1]) { const [x, y, z] = on(q * .165, W.hy - .075, .2); if (z < .05) continue; g.fillStyle = 'rgba(232,110,90,.42)'; g.beginPath(); g.ellipse(x, y, 4, 2.4, 0, 0, 7); g.fill(); }
    if (W.mous) { const [x, y, z] = on(0, W.hy - .085, .275); if (z > .05) { g.fillStyle = W.hair; g.beginPath(); g.ellipse(x, y, 9 * (.5 + .5 * face), 2.7, 0, 0, 7); g.fill(); } } else if (!W.beard) { const [x, y, z] = on(0, W.hy - .105, .262); if (z > .08) { g.strokeStyle = '#9c4b3c'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 1.5, 2.8, .35, 2.8); g.stroke(); } } }
  above.sort((p, q) => p.p[1] - q.p[1] || p.d - q.d).forEach(e => { if (e.front && !seen) return; edge([e]); draw(e); });
  cache.set(key, cv); return cv;
}
/** the figure's shadow on the ground; lean −1 (morning, to the right) … 1 (afternoon, to the left), 0 = midday */
export function shadow(g, lean = -.6, a = .34) { g.fillStyle = `rgba(34,48,30,${a})`; g.beginPath(); g.ellipse(SW / 2 - lean * 13, FOOT + 1 + Math.abs(lean), 21 + Math.abs(lean) * 9, 12, 0, 0, 7); g.fill(); }
export const flushPeople = () => cache.clear(); window.addEventListener('km-eyes', flushPeople);
/** 8-way direction for a step on the ground: du = to the right on screen, dv = towards the viewer */
export const dirOf = (du, dv) => ((Math.round(Math.atan2(-du, dv) / (Math.PI / 4)) % 8) + 8) % 8;
