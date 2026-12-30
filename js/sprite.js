// sprite.js — the walking people of the village: little 3D figures, turned to any direction and seen from the same angle and
// in the same light as the painted places (img/world). js/figur.js computes the pixels, in a worker for the village (js/orang.js);
// here they are kept. There are many people with their own skin, hair, hijab, clothes and build (js/wajah.js), and every figure
// exists with and without eyes (js/art.js eyesOff()).
import { eyesOff } from './art.js';
import { gambar, SW, SH, FOOT, GW, GH } from './figur.js';
export { SW, SH, FOOT };
const cache = new Map(), last = new Map(); // last: somebody → the picture shown most recently, stands in while a new one is made
const big = document.createElement('canvas');
function simpan(key, who, f, px) { big.width = GW; big.height = GH; big.getContext('2d').putImageData(new ImageData(px, GW, GH), 0, 0); const cv = document.createElement('canvas'); cv.width = SW * 2; cv.height = SH * 2; const q = cv.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(big, 0, 0, SW * 2, SH * 2); if (cache.size > 420) for (const k of [...cache.keys()].slice(0, 60)) cache.delete(k); cache.set(key, cv); return cv; }
const pose = f => String(f).split(':')[0].replace(/\d/, '');

/* ---------- the worker: one figure at a time, the most needed first ---------- */
let kerja = null, mati = !window.Worker, sibuk = null, masa = 0; const antre = new Map();   // key → {who, dir, f, ne, p}: p 0 = nobody to show yet, 1 = wanted now, 2 = ahead of time
function gagal() { mati = true; sibuk = null; antre.clear(); if (kerja) kerja.terminate(); kerja = null; }
function kirim() {
  if (sibuk || !antre.size || mati) return; if (!kerja) { try { kerja = new Worker(new URL('./orang.js', import.meta.url), { type: 'module' }); } catch (e) { return gagal(); }
    kerja.onerror = gagal; kerja.onmessage = ({ data }) => { const j = sibuk; sibuk = null; if (!data.px) return gagal(); if (j.masa === masa) simpan(j.key, j.who, j.f, data.px); kirim(); }; }
  let best = null; for (const [key, j] of antre) if (!best || j.p < best.p) best = { key, ...j }; antre.delete(best.key); sibuk = { ...best, masa }; kerja.postMessage({ id: best.key, L: best.who, dir: best.dir, f: best.f, ne: best.ne });
}
function minta(who, dir, f, ne, p) { const key = who + dir + '|' + f + (ne ? 'n' : ''); if (cache.has(key) || sibuk && sibuk.key === key && sibuk.masa === masa) return; const j = antre.get(key); if (j) j.p = Math.min(j.p, p); else antre.set(key, { who, dir, f, ne, p }); kirim(); }
/** make somebody's walking pictures ahead of time (the player: every direction) */
export function hangatkan(L) { if (mati) return; const who = JSON.stringify(L), ne = eyesOff(); for (let d = 0; d < 8; d++) for (const f of [0, 1, 3]) minta(who, d, f, ne, 2); for (let d = 0; d < 8; d++) for (const f of [1, 2, 3, 4]) minta(who, d, 'lari:' + f, ne, 3); }

/** pictures for a scene, made ahead: [[look, dir, pose], …]. Resolves when they are there, or after max ms (0 = do not wait) */
export function siapkanPose(daftar, max = 0) { const ne = eyesOff(), kunci = daftar.map(([L, dir, f]) => [JSON.stringify(L), dir, f]); if (!mati) kunci.forEach(([who, dir, f]) => minta(who, dir, f, ne, max ? 1 : 2)); const t0 = performance.now(), ada = () => mati || performance.now() - t0 > max || kunci.every(([w, d, f]) => cache.has(w + d + '|' + f + (ne ? 'n' : ''))); return new Promise(ok => { const lihat = () => ada() ? ok() : setTimeout(lihat, 60); lihat(); }); }

/** a new frame of the village: there is time for a few new figures again */
export const giliran = () => { turn = performance.now(); spent = 0; };
/** dir: angle in the ground plane the figure faces, 0..7 (0 = towards the viewer, then clockwise seen from above: 2 = screen left, 4 = away, 6 = screen right)
 *  sabar: for pictures drawn again every frame: made in the worker, meanwhile the previous picture of this person, or null when there is none */
export function person(L, dir = 0, f = 0, sabar = false) {
  if (f === 2 || f === 4) f = 0; // the feet are together
  const ne = eyesOff(), who = JSON.stringify(L), key = who + dir + '|' + f + (ne ? 'n' : ''), wn = who + (ne ? 'n' : ''); let cv = cache.get(key); if (cv) { if (sabar) last.set(wn, { cv, f: pose(f) }); return cv; }
  const near = last.get(wn);
  if (sabar && !mati) { minta(who, dir, f, ne, near ? 1 : 0); if (typeof f === 'number' && f) for (const g of [1, 3, 0]) minta(who, dir, g, ne, 1); else if (pose(f) === 'lari') for (const g of [1, 2, 3, 4]) minta(who, dir, 'lari:' + g, ne, 1); if (!mati) return near ? near.cv : null; }
  const t0 = performance.now(); if (!sabar && t0 - turn > 12) { turn = t0; spent = 0; }
  if (near && near.f === pose(f) && spent > 7) { soon(); return near.cv; } if (sabar && !near && spent > 7) return null;
  cv = simpan(key, who, f, gambar(L, dir, f, ne)); last.set(wn, { cv, f: pose(f) }); spent += performance.now() - t0; return cv;
}
/** drawing is spread over frames: when a picture had to wait, everybody who shows people may draw again */
let turn = 0, spent = 0, asked = 0; const soon = () => { if (asked) return; asked = setTimeout(() => { asked = 0; window.dispatchEvent(new Event('km-orang')); }, 30); };
/** the figure's shadow on the ground; lean −1 (morning, to the right) … 1 (afternoon, to the left), 0 = midday */
export function shadow(g, lean = -.6, a = .34) { g.fillStyle = `rgba(34,48,30,${a})`; g.beginPath(); g.ellipse(SW / 2 - lean * 13, FOOT + 1 + Math.abs(lean), 21 + Math.abs(lean) * 9, 12, 0, 0, 7); g.fill(); }
export const flushPeople = () => { masa++; cache.clear(); last.clear(); antre.clear(); }; window.addEventListener('km-eyes', flushPeople);
/** 8-way direction for a step on the ground: du = to the right on screen, dv = towards the viewer */
export const dirOf = (du, dv) => ((Math.round(Math.atan2(-du, dv) / (Math.PI / 4)) % 8) + 8) % 8;
