// world.js — the village as painted places (img/world, made by tools/scenes). One place is loaded at a time. This module
// knows pictures, walkable ground, the camera, taps and who stands in front of what; farm.js decides what is there.
// Ground coordinates x,z (one unit = 80 scene pixels); on screen u = (x−z)/√2 to the right, v = (x+z)/√2 towards the viewer.
import { person, shadow, dirOf, SW, SH, FOOT, flushPeople, giliran } from './sprite.js';
import { t as L10 } from './i18n.js';
import { adaPeta, ambilPeta } from './peta.js';
const BASE = new URL('../img/world/', import.meta.url).href, Q = Math.SQRT1_2, EL = 40 * Math.PI / 180, SI = Math.sin(EL), CO = Math.cos(EL), K = 80, CELL = .5, GRID = 80, ACROSS = 10;
let W = 2160, H = 1600, VC = 0, LUAS = 0; // the picture of this place, its middle (v), and how many cells the ground goes on beyond the usual 80 on every side (Kampung is bigger)
const ukuran = m => { W = m.W || 2160; H = m.H || 1600; VC = m.vc || 0; LUAS = m.luas || 0; };
export const lebar = () => W;
export const uv = (x, z) => [(x - z) * Q, (x + z) * Q], xz = (u, v) => [(u + v) * Q, (v - u) * Q];
/** ground point (and height) → scene pixels */
export const px = (x, z, y = 0) => { const [u, v] = uv(x, z); return [W / 2 + u * K, H / 2 + ((v - VC) * SI - (y - .6) * CO) * K]; };
export const unpx = (X, Y) => xz((X - W / 2) / K, ((Y - H / 2) / K - .6 * CO) / SI + VC);
export const cellOf = (x, z) => [Math.floor(x / CELL) + GRID / 2, Math.floor(z / CELL) + GRID / 2], mid = i => (i - GRID / 2 + .5) * CELL;

/* ---------- loading ---------- */
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error('gambar: ' + src)); i.src = src; });
/** a picture that is unpacked beside the main thread, so its first drawing does not stop the game; it holds memory until lepas() */
const bmp = async src => { if (!window.createImageBitmap) return img(src); try { return await createImageBitmap(await ambil(src)); } catch (e) {} return img(src); };
/** the downloaded file itself, still packed (under 1 MB): coming back to a place never needs the internet again */
const berkas = new Map(), tiba = new Set(), jalan = new Map();   // tiba: arrived; jalan: on the way, with its stop button
function ambil(src, priority = 'auto') { let p = berkas.get(src); if (p) { berkas.delete(src); berkas.set(src, p); return p; } const stop = window.AbortController ? new AbortController() : null; p = ambilPeta(src, { priority, signal: priority === 'low' && stop ? stop.signal : undefined }); if (priority === 'low' && stop) jalan.set(src, stop); p.then(() => { tiba.add(src); jalan.delete(src); }, () => { if (berkas.get(src) === p) berkas.delete(src); jalan.delete(src); }); berkas.set(src, p); if (berkas.size > 60) berkas.delete(berkas.keys().next().value); return p; }
/** the player wants a place now: downloads that were only ahead of time make room (except those of this place) */
function minggir(file) { for (const [src, stop] of jalan) if (!src.startsWith(BASE + file + '.') && !src.startsWith(BASE + file + '_')) { jalan.delete(src); berkas.delete(src); stop.abort(); } }
const KECIL = new Set(['desa', 'desa1', 'desa2', 'hutan', 'kades', 'kampung', 'kebun', 'lahan', 'mataair', 'mataair0', 'sungai']); // these have a small picture (img/world/kecil, 720 px wide, about 75 KB): cwebp -q 55 -resize 720 0, make it again after a new render
const kecil = (m, file, i) => KECIL.has(file) ? BASE + 'kecil/' + file + SUF[i] + '.webp' : null;
/** fetch the places next door while the player is still here, one after the other */
let siap = 0;
export async function siapkan(names, benda = () => [], dulu = false) { if (dulu && names[0]) minggir(fileOf(names[0])); const my = ticket, c = navigator.connection, urut = ++siap, lama = () => my !== ticket || urut !== siap; if (!window.createImageBitmap || c && c.saveData) return;
  for (const n of names) { try { const file = fileOf(n), m = made[file] || (made[file] = await json(file)), q = kecil(m, file, m.tetap ? 0 : cahaya()[0]); if (lama()) return; metas[n] = metas[n] || m; if (q && !await adaPeta(BASE + file + SUF[m.tetap ? 0 : cahaya()[0]] + '.webp')) await ambil(q); } catch (e) {} if (lama()) return; } // first the small pictures of all of them
  for (const n of names) { try { const file = fileOf(n), m = made[file] || (made[file] = await json(file)); if (lama()) return; metas[n] = metas[n] || m; if (!idsOf.has(file)) await ambil(BASE + file + '.ids.png', 'low'); if (lama()) return; await ambil(BASE + file + SUF[m.inside || m.tetap ? 0 : cahaya()[0]] + '.webp', 'low'); if (lama()) return; await Promise.all(benda(n).map(b => ambil(BASE + b + SUF[m.inside || m.tetap ? 0 : cahaya()[0]] + '.webp', 'low').catch(() => {}))); } catch (e) {} if (lama()) return; } }
const lepas = x => { if (x && x.close) setTimeout(() => x.close(), 1500); };
const metas = {}; let propMeta = null; const props = new Map();
const json = async n => JSON.parse(await (await ambilPeta(BASE + n + '.json')).text());
const imgPeta = async src => { const u = URL.createObjectURL(await ambilPeta(src)); try { return await img(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } };
export const meta = n => metas[n];
export let place = null;                                   // the place on screen: {name, bg, ids, m}
/** which picture a place uses now (desa → desa1 once the mushola is being repaired); set by farm.js */
let fileOf = n => n; export const setFiles = f => { fileOf = f; }; const made = {};
const idsOf = new Map();                                    // file → its object map, for the last three places: unpacking one takes a phone a good part of a second
async function load(name) {
  const file = fileOf(name); minggir(file); const old = idsOf.get(file), m = made[file] || await json(file); made[file] = m; metas[name] = m; const first = m.inside || m.tetap ? 0 : cahaya()[0];
  const p = { name, file, m, ids: old || null, sun: {}, mati: false }, src = BASE + file + SUF[first] + '.webp', q = tiba.has(src) || await adaPeta(src) ? null : kecil(m, file, first), props = propMeta || json('props').then(x => { propMeta = x; });
  jalan.delete(src); jalan.delete(BASE + file + '.ids.png'); // wanted now: nobody may stop these
  const penuh = bmp(src).catch(() => bmp(BASE + file + '.webp')), peta = old ? null : bmp(BASE + file + '.ids.png').then(id => { if (!p.mati) pakaiPeta(p, id); lepas(id); });
  // a slow connection: the small picture first, the sharp one and the map of the objects slip in when they arrive
  const lebih = penuh.then(x => { if (p.mati) return lepas(x); lepas(p.sun[first]); p.sun[first] = x; });
  window.kmJeda = Promise.race([Promise.allSettled([lebih, peta]), new Promise(r => setTimeout(r, 15000))]); // the recognizer's big download waits (js/recite.js)
  if (q) { const cepat = bmp(q).then(x => { if (p.sun[first] || p.mati) return lepas(x); p.sun[first] = x; }); lebih.catch(() => {}); if (peta) peta.catch(() => {}); await Promise.any([lebih, cepat]); if (peta && (tiba.has(BASE + file + '.ids.png') || await adaPeta(BASE + file + '.ids.png'))) await peta.catch(() => {}); }
  else await Promise.all([lebih, peta]);
  await props; return p;
}
/** which object is on which pixel */
function pakaiPeta(p, id) { const W = p.m.W || 2160, H = p.m.H || 1600, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(id, 0, 0); const d = g.getImageData(0, 0, W, H).data, ids = new Uint8Array(W * H); for (let i = 0; i < ids.length; i++) ids[i] = d[i * 4]; c.width = c.height = 1; // give the memory back at once (iPhone)
  p.ids = ids; idsOf.delete(p.file); idsOf.set(p.file, ids); if (idsOf.size > 3) idsOf.delete(idsOf.keys().next().value); if (p === place) { masks.clear(); diam.clear(); } }
/* ---------- the sun moves ----------
   Every picture exists in three lights: morning (shadows to the right), midday (short) and afternoon (to the left, warmer).
   In between, the next one is blended over the last, so shadows wander with the village clock. */
const SUF = ['', '_siang', '_sore']; let hour = 6; export const setHour = h => { hour = h; };
/** [light now, next light, how far 0..1] */
export function light(h = hour) { return place && (place.m.inside || place.m.tetap) ? [0, 0, 0] : cahaya(h); }
/** files of these places (and cut-outs) in the light of hour h, for js/peta.js */
export const berkasDari = (names, benda, h) => { const [a, b, t] = cahaya(h), s = t > .01 && a !== b ? [SUF[a], SUF[b]] : [SUF[a]]; return ['props.json', ...names.map(fileOf).flatMap(f => [f + '.json', f + '.ids.png', ...s.map(x => f + x + '.webp')]), ...benda.flatMap(n => s.map(x => n + x + '.webp'))]; };
function cahaya(h = hour) { return h <= 8 ? [0, 0, 0] : h < 12 ? [0, 1, (h - 8) / 4] : h < 13 ? [1, 1, 0] : h < 16.5 ? [1, 2, (h - 13) / 3.5] : [2, 2, 0]; }
/** the place's picture in light i; asks for it when missing and gives the nearest one meanwhile */
function sunBg(p, i) { const s = p.sun; if (s[i] === undefined) { s[i] = null; bmp(BASE + p.file + SUF[i] + '.webp').then(x => { if (p !== place) { s[i] = false; return lepas(x); } s[i] = x; const keep = light(); for (const k of [0, 1, 2]) if (!keep.slice(0, 2).includes(k) && k !== i && s[k]) { lepas(s[k]); delete s[k]; } }).catch(() => { s[i] = false; }); } return s[i] || null; }
let ticket = 0;
/** Load a place and make it current (tunggu: not before this promise, the fade over the old place). Returns false when a newer request overtook this one. */
export async function enter(name, tunggu) { const my = ++ticket; if (place && place.name === name && place.file === fileOf(name)) return true; const p = await load(name); if (tunggu) await tunggu; if (my !== ticket) { p.mati = true; Object.values(p.sun).forEach(lepas); return false; } if (place) { place.mati = true; Object.values(place.sun).forEach(lepas); } for (const [k, x] of props) if (x && x.close) { lepas(x); props.delete(k); } place = p; ukuran(p.m); masks.clear(); kept.clear(); diam.clear(); view.snap = true; return true; }
/** a cut-out (house, crop, …); null while it is still loading */
export function prop(name) { const e = props.get(name); if (e !== undefined) return e; props.set(name, null); (name.startsWith('crops') ? imgPeta : bmp)(BASE + name + '.webp').then(i => { props.set(name, i); for (const k of masks.keys()) if (k.startsWith(name + '|')) masks.delete(k); }).catch(() => { if (!/_(siang|sore)$/.test(name)) setTimeout(() => props.delete(name), 4000); }); return null; }
/** load these cut-outs before the place is shown (at most `max` ms, so a slow connection never locks the player out) */
export const ready = (names, max = 2500) => { const first = SUF[light()[0]]; names.forEach(n => prop(n + first)); return new Promise(ok => { const t0 = performance.now(), look = () => names.every(n => props.get(n + first) !== null) || performance.now() - t0 > max ? ok() : setTimeout(look, 40); look(); }); };
export const propBox = name => propMeta && propMeta[name]; export const cropRow = k => propMeta && propMeta.crops ? propMeta.crops.indexOf(k) : -1;

/* ---------- walking ---------- */
let solid = new Set();                                     // cells taken by things farm.js placed
export function setSolid(boxes) { solid = new Set(); boxes.forEach(([x0, x1, z0, z1]) => { const [i0, j0] = cellOf(x0, z0), [i1, j1] = cellOf(x1 - .01, z1 - .01); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) solid.add(i + ',' + j); }); }
export const free = (i, j) => !!place && i >= -LUAS && j >= -LUAS && i < GRID + LUAS && j < GRID + LUAS && place.m.walk[j + LUAS][i + LUAS] === '1' && !solid.has(i + ',' + j);
/** nearest free cell to a ground point */
export function near(x, z, max = 14) { const [a, b] = cellOf(x, z); for (let r = 0; r <= max; r++) { let best = null, bd = 1e9; for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) { if (Math.max(Math.abs(i - a), Math.abs(j - b)) !== r || !free(i, j)) continue; const d = (mid(i) - x) ** 2 + (mid(j) - z) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) return best; } return null; }
const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** shortest way from a ground point to any of the goal cells: list of ground points, or null */
export function route(x, z, goals) {
  const s = near(x, z); if (!s || !goals.length) return null; const key = (i, j) => (i + 100) * 400 + j + 100, G = new Set(goals.map(([i, j]) => key(i, j))), dist = new Map([[key(...s), 0]]), prev = new Map(), buckets = [[s]];
  for (let d = 0; d < buckets.length; d++) for (const [i, j] of buckets[d] || []) { const k = key(i, j); if (dist.get(k) !== d) continue; if (G.has(k)) { const out = []; let c = k; while (c !== undefined) { out.unshift([mid(Math.floor(c / 400) - 100), mid(c % 400 - 100)]); c = prev.get(c); } return smooth(out.length > 1 ? out.slice(1) : out); }
    for (const [a, b] of DIR8) { const I = i + a, J = j + b; if (!free(I, J) || a && b && !(free(i + a, j) && free(i, j + b))) continue; const n = d + (a && b ? 14 : 10), q = key(I, J); if (n < (dist.get(q) ?? 1e9)) { dist.set(q, n); prev.set(q, k); (buckets[n] = buckets[n] || []).push([I, J]); } } }
  return null; }
/** drop the points in the middle of a straight stretch */
const smooth = p => p.filter((q, i) => i === 0 || i === p.length - 1 || Math.abs((q[0] - p[i - 1][0]) - (p[i + 1][0] - q[0])) > .01 || Math.abs((q[1] - p[i - 1][1]) - (p[i + 1][1] - q[1])) > .01);
/** free cells right around a footprint */
export function around([x0, x1, z0, z1], pad = 1) { const [i0, j0] = cellOf(x0, z0), [i1, j1] = cellOf(x1 - .01, z1 - .01), out = []; for (let r = 1; r <= pad + 2 && !out.length; r++) for (let i = i0 - r; i <= i1 + r; i++) for (let j = j0 - r; j <= j1 + r; j++) if ((i < i0 - r + 1 || i > i1 + r - 1 || j < j0 - r + 1 || j > j1 + r - 1) && free(i, j)) out.push([i, j]); return out; }
/** move a walker {x,z,path,dir,step} for dt ms at `speed` units/s; true when it just arrived */
export function advance(w, dt, speed) { if (!w.path || !w.path.length) return false; let left = speed * dt / 1000; while (left > 0 && w.path.length) { const [tx, tz] = w.path[0], dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz); if (d > .001) w.dir = dirOf(...uv(dx, dz)); if (d <= left) { w.x = tx; w.z = tz; w.path.shift(); left -= d; } else { w.x += dx / d * left; w.z += dz / d * left; left = 0; } } return !w.path.length; }

/* ---------- camera ---------- */
export const view = { z: .5, w: 0, h: 0, x: 0, y: 0, top: 0, bottom: 0, base: 0, cover: 0, lift: 0, snap: true, at: 0, zoom: 1, zoomTo: 1, ease: 170, raise: 0, raised: 0 };
let cv = null, ctx = null, host = null, reserve = 150, ro = null, cap = 1, onFit = null;
export function fit() { if (!cv || !cv.isConnected) return; const cw = cv.clientWidth || 360, ch = cv.clientHeight || 640; const wide = Math.max(cw / (ACROSS * K), cw / W, ch / H); view.z = wide * view.zoom; const d = Math.min(window.devicePixelRatio || 1, 1 / wide) * cap; const pw = Math.round(cw * d), ph = Math.round(ch * d), wiped = cv.width !== pw || cv.height !== ph; if (wiped) { cv.width = pw; cv.height = ph; } ctx = cv.getContext('2d'); view.w = cw / view.z; view.h = ch / view.z;
  const r = cv.getBoundingClientRect(), over = e => { const q = e && e.getBoundingClientRect(); return q && q.width && q.left < r.right - 1 && q.right > r.left + 1 ? q : null; }, a = over(host.querySelector('[data-ov=top]')), b = over(host.querySelector('[data-ov=bottom]'));
  view.top = a ? Math.max(0, a.bottom - r.top) / view.z : 0; view.cover = b ? Math.max(0, r.bottom - b.top) / view.z : 0; view.base = b ? Math.min(view.cover, (Math.max(0, r.bottom - b.bottom) + reserve) / view.z) : 0; onFit && onFit();
  if (wiped && last && last.place === place) draw(...last.args); } // a new size wipes the canvas, and this often runs after the frame was drawn: paint it again at once, or the bare green shows
/** false while somebody on screen still has to be made (a few new figures per frame) */
let utuh = true; export const lengkap = () => utuh;
let last = null; // the newest picture drawn on this canvas
export function attach(canvas, el, res, cb) { detach(); last = null; cv = canvas; host = el; reserve = res; onFit = cb; view.snap = true; ro = new ResizeObserver(fit); ro.observe(cv); ro.observe(host); host.querySelectorAll('[data-ov]').forEach(e => ro.observe(e)); fit(); return detach; }
export function detach() { if (ro) ro.disconnect(); ro = null; }
/** slow phone: draw with fewer pixels */
export const lower = () => { if (cap < .6) return false; cap *= .8; fit(); return true; };
function aim(X, Y) { const now = performance.now(), e = view.snap ? 1 : Math.min(1, (now - view.at) / view.ease); // ease: how lazily the camera follows (js/farm.js makes it slow for a scene)
  if (Math.abs(view.zoomTo - view.zoom) > .001) { const to = view.snap ? view.zoomTo : view.zoom + (view.zoomTo - view.zoom) * e, r = to / view.zoom, w = view.w, h = view.h; view.zoom = to; view.z *= r; for (const q of ['w', 'h', 'top', 'cover', 'base', 'bottom', 'lift']) view[q] /= r; view.x += (w - view.w) / 2; view.y += (h - view.h) / 2; }
  view.raised += (view.raise / view.z - view.raised) * e; view.at = now; view.bottom += (view.base - view.bottom) * e; const open = view.h - view.top - view.bottom - view.raised, x = Math.max(0, Math.min(W - view.w, X - view.w / 2)); let y = Math.max(-view.top * .35, Math.min(H - view.h + view.bottom, Y - 60 - view.top - open / 2)); const under = Math.max(0, Y + 26 - y - (view.h - view.cover)); view.lift += (under - view.lift) * e; if (view.snap) { view.x = x; view.y = y + view.lift; } else { const k = Math.min(1, e * 1.6); view.x += (x - view.x) * k; view.y += (y + view.lift - view.y) * k; } view.snap = false; }
export const toScreen = (x, z, y = 0) => { const r = cv.getBoundingClientRect(), [X, Y] = px(x, z, y); return [r.left + (X - view.x) * view.z, r.top + (Y - view.y) * view.z]; };
/** what is under a tap: scene pixel, ground point and the name of the painted object there */
/** a close-up of a thing in the place's picture (o: its entry in m.objs), for the pop-up when it is looked at; null when its picture is not there yet */
export function foto(o) { const k = place && place.ids ? place.m.objs.indexOf(o) + 1 : 0, im = k && sunBg(place, light()[0]); if (!im) return null; let x0 = W, x1 = 0, y0 = H, y1 = 0; const d = place.ids; for (let y = 0; y < H; y += 2) for (let x = 0, r = y * W; x < W; x += 2) if (d[r + x] === k) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 <= x0) return null;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let w = Math.max(130, (x1 - x0) * 1.3), h = Math.max(100, (y1 - y0) * 1.25); w = Math.min(760, Math.max(w, h * 1.1)); h = Math.min(560, Math.max(h, w * .7)); const X = Math.max(0, Math.min(W - w, cx - w / 2)), Y = Math.max(0, Math.min(H - h, cy - h / 2)), c = document.createElement('canvas'); c.width = 520; c.height = Math.round(520 * h / w); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, X, Y, w, h, 0, 0, c.width, c.height); return c; }
export function under(e) { const r = cv.getBoundingClientRect(), X = (e.clientX - r.left) / view.z + view.x, Y = (e.clientY - r.top) / view.z + view.y, id = place.ids && X >= 0 && Y >= 0 && X < W && Y < H ? place.ids[(Y | 0) * W + (X | 0)] : 0; return { X, Y, at: unpx(X, Y), obj: id ? place.m.objs[id - 1] : null }; }

/* ---------- who is in front ---------- */
const inFront = (x, z, f) => { const a = f[1] - f[0], b = f[3] - f[2]; return a < 1.3 && b < 1.3 ? x + z >= (f[0] + f[1] + f[2] + f[3]) / 2 : x >= f[1] - .12 || z >= f[3] - .12; };
const tmp = document.createElement('canvas'), masks = new Map();
/** erase from g (a w×h picture whose corner is scene pixel X0,Y0) whatever painted object stands in front of the ground point */
const diam = new Map();                                     // the cut of somebody who stands still: null = nothing in front
function potong(g, X0, Y0, w, h, front, key) { let c = diam.get(key); if (c === undefined) { const t = eraseIds(null, X0, Y0, w, h, front); c = null; if (t) { c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(t, 0, 0); } if (diam.size > 40) diam.delete(diam.keys().next().value); diam.set(key, c); } if (c) { g.globalCompositeOperation = 'destination-out'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over'; } }
function eraseIds(g, X0, Y0, w, h, front) { if (!place.ids) return null; const { ids, m } = place, n = m.objs.length, hide = new Uint8Array(n + 1), im = new ImageData(w, h), d = im.data; let any = false;
  for (let k = 0; k < n; k++) { const o = m.objs[k], b = o[2]; if (!o[1] || o[0].startsWith('plot') || !b || b[0] > X0 + w || b[2] < X0 || b[1] > Y0 + h || b[3] < Y0) continue; if (!front(o[1])) { hide[k + 1] = 1; any = true; } } if (!any) return;
  let hit = false; for (let y = Math.max(0, -Y0); y < h && Y0 + y < H; y++) { let q = (Y0 + y) * W + X0 + Math.max(0, -X0); for (let x = Math.max(0, -X0); x < w && X0 + x < W; x++, q++) if (hide[ids[q]]) { d[(y * w + x) * 4 + 3] = 255; hit = true; } } if (!hit) return;
  const t = eraseIds.c || (eraseIds.c = document.createElement('canvas')); t.width = w; t.height = h; t.getContext('2d').putImageData(im, 0, 0); if (!g) return t; g.globalCompositeOperation = 'destination-out'; g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-over'; }
/** cut-out placed at x,z, already cut by the trees in front of it (kept until the place changes) */
const kept = new Map(); // slot → the last picture drawn there: it stays until the new one (a repaired house) has loaded
function placed(s, l = 0) { const f = s.name + SUF[l], bx = l && propMeta[f] || s.box, key = f + '|' + (s.sx | 0) + '|' + s.x + '|' + s.z; let c = masks.get(key); if (c) return c; const im = prop(f); if (!im) return null; const [w, h, ox, oy] = bx, [X, Y] = px(s.x, s.z), X0 = Math.round(X - ox), Y0 = Math.round(Y - oy); c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, s.sx | 0, s.sy | 0, w, h, 0, 0, w, h); if (!s.flat) eraseIds(g, X0, Y0, w, h, f => s.x + s.z >= (f[0] + f[1] + f[2] + f[3]) / 2); c.X = X0; c.Y = Y0; masks.set(key, c); return c; }
/** the thing itself without its soft shadow: only this hides people. Laid over itself three times its half-clear parts fade away; reading the pixels back would stop the game for each house. */
function body(c) { if (c.body) return c.body; const b = document.createElement('canvas'), w = b.width = c.width, h = b.height = c.height, g = b.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'destination-in'; for (let i = 0; i < 3; i++) g.drawImage(b, 0, 0); return c.body = b; }

/* ---------- drawing ---------- */
/** sprites: {name, x, z, box, fr, sx, sy, flat}; people: {x, z, look, dir, step, mark, atas: lies in a bed, the blanket up to the chest}; over(g): drawn on top in scene pixels; ground(g): on the ground, under everything; focus = the player */
export function draw(t, focus, sprites, people, over, tint, ground) {
  if (!place || !ctx) return; last = { place, args: [t, focus, sprites, people, over, tint, ground] }; const g = ctx, [fx, fy] = px(focus.x, focus.z); aim(fx, fy); const k = cv.width / view.w; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.setTransform(k, 0, 0, k, -view.x * k, -view.y * k); const [la, lb, lt] = light(), any = Object.values(place.sun).find(x => x), bga = sunBg(place, la) || any, bgb = lt > .01 ? sunBg(place, lb) : null;
  const paint = b => { g.drawImage(b, 0, 0, W, H); if (view.y < 0) { g.save(); g.scale(1, -1); g.drawImage(b, 0, 0, W, 300, 0, 0, W, 300); g.restore(); } if (view.y + view.h > H) { g.save(); g.translate(0, H * 2); g.scale(1, -1); g.drawImage(b, 0, 0, W, H); g.restore(); } }; // beyond the edge, always under the bars: the picture mirrored
  if (bga) paint(bga); if (bgb) { g.globalAlpha = lt; paint(bgb); g.globalAlpha = 1; }
  if (ground) ground(g); // wet soil, the + on empty plots, the ring of a tap: on the ground, under crops and people
  const pic = s => { const c = placed(s, la) || placed(s, 0); if (!s.slot) return c; if (c) kept.set(s.slot, c); return c || kept.get(s.slot) || null; }, put = sprites.map(s => ({ s, c: pic(s), d: lt > .01 ? placed(s, lb) : null })).filter(e => e.c).sort((a, b) => (a.s.flat ? -99 : 0) + a.s.x + a.s.z - ((b.s.flat ? -99 : 0) + b.s.x + b.s.z)); put.forEach(({ c, d }) => { g.drawImage(c, c.X, c.Y); if (d) { g.globalAlpha = lt; g.drawImage(d, d.X, d.Y); g.globalAlpha = 1; } });
  const seen = people.filter(p => { const [X, Y] = px(p.x, p.z); p._X = X; p._Y = Y; return X > view.x - 80 && X < view.x + view.w + 80 && Y > view.y - 40 && Y < view.y + view.h + 150; }).sort((a, b) => a.x + a.z - b.x - b.z);
  const lean = Math.max(-1, Math.min(1, (hour - 12) / 4.5)); let kurang = 0; giliran();
  for (const p of seen) { if (p.gambar) { const im = prop(p.gambar), bx = propMeta && propMeta[p.gambar]; if (!im || !bx) { kurang++; continue; } const [w, h, ox, oy] = bx, X0 = Math.round(p._X - ox), Y0 = Math.round(p._Y - oy) - 12; tmp.width = w; tmp.height = h + 12; const c = tmp.getContext('2d'); c.drawImage(im, 0, 12 - (p.hop || 0)); eraseIds(c, X0, Y0, w, h + 12, q => inFront(p.x, p.z, q)); for (const { s, c: pic } of put) if (!s.flat && s.fr && pic.X < X0 + w && pic.X + pic.width > X0 && pic.Y < Y0 + h + 12 && pic.Y + pic.height > Y0 && !inFront(p.x, p.z, s.fr)) { c.globalCompositeOperation = 'destination-out'; c.drawImage(body(pic), pic.X - X0, pic.Y - Y0); c.globalCompositeOperation = 'source-over'; } g.drawImage(tmp, X0, Y0); continue; } // an animal or a thing of an errand (js/misi.js)
    const f = p.pose ? p.pose : p.path && p.path.length ? p.lari || p.laju > 4 ? 'lari:' + (1 + Math.floor(t / 85) % 4) : 1 + Math.floor(t / 130) % 4 : 0, im = person(p.look, p.dir | 0, f === 4 ? 0 : f, true); if (!im) { kurang++; continue; } const X0 = Math.round(p._X - SW / 2), HP = p.hop ? 40 : 0, Y0 = Math.round(p._Y - FOOT) - HP; tmp.width = SW; tmp.height = SH + HP; const c = tmp.getContext('2d'); c.translate(p.sway || 0, HP); if (!p.atas) shadow(c, lean, hour > 18.5 ? .22 : .34); if (p.atas) { const k = im.height / SH; c.translate(SW / 2, FOOT - 22); c.rotate(.98); c.scale(.74, .74); c.drawImage(im, 0, 0, im.width, (FOOT - 26) * k, -SW / 2, -SH / 2 - 6, SW, FOOT - 26); } else if (p.pose === 'tidur') { c.translate(SW / 2, FOOT - 22); c.rotate(-1.35); c.scale(.74, .74); c.drawImage(im, -SW / 2, -SH / 2 - 6, SW, SH); } else c.drawImage(im, 0, -(p.hop || 0), SW, SH); c.setTransform(1, 0, 0, 1, 0, 0);
    if (p.atas) ; else if (p.path && p.path.length) eraseIds(c, X0, Y0, SW, SH + HP, q => inFront(p.x, p.z, q)); else potong(c, X0, Y0, SW, SH + HP, q => inFront(p.x, p.z, q), X0 + '|' + Y0 + '|' + HP + '|' + p.x + '|' + p.z); for (const { s, c: pic } of put) if (!s.flat && s.fr && pic.X < X0 + SW && pic.X + pic.width > X0 && pic.Y < Y0 + SH + HP && pic.Y + pic.height > Y0 && !inFront(p.x, p.z, s.fr)) { c.globalCompositeOperation = 'destination-out'; c.drawImage(body(pic), pic.X - X0, pic.Y - Y0); c.globalCompositeOperation = 'source-over'; } if (p.alpha !== undefined) g.globalAlpha = p.alpha; g.drawImage(tmp, X0, Y0); g.globalAlpha = 1; }
  utuh = !kurang; if (tint) { g.fillStyle = tint; g.fillRect(view.x, view.y, view.w, view.h); } over && over(g); }
/** a soft light (lamps at night, the mushola's lanterns) */
export function glow(g, X, Y, r, a = 1) { const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(255,214,120,${.75 * a})`); q.addColorStop(.35, `rgba(255,190,90,${.3 * a})`); q.addColorStop(1, 'rgba(255,170,60,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(X - r, Y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
/** little speech-bubble sign: '!' above a head, or a word above a house */
export function sign(g, X, Y, text, t, bg = '#fff6de', fg = '#a9432f', size = 26) { const y = Y + Math.sin(t / 220) * 4, s = L10(text), k = Math.min(3, Math.ceil(g.getTransform().a * 4) / 4), key = s + bg + fg + size + '|' + k; let c = signs.get(key);
  if (!c) { c = document.createElement('canvas'); const m = c.getContext('2d'); m.font = `700 ${size}px Fredoka, sans-serif`; const w = Math.ceil(Math.max(size * 1.15, m.measureText(s).width + size * .8)) + 12, h = Math.ceil(size * 1.35) + 24; c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); c.w = w; c.h = h; m.scale(k, k); bubble(m, w / 2, h - 17, s, bg, fg, size); if (signs.size > 40) signs.delete(signs.keys().next().value); signs.set(key, c); }
  g.drawImage(c, X - c.w / 2, y - c.h + 17, c.w, c.h); }
const signs = new Map(); if (document.fonts) document.fonts.addEventListener('loadingdone', () => signs.clear()); // drawn once, then only moved
function bubble(g, X, y, text, bg, fg, size) { g.font = `700 ${size}px Fredoka, sans-serif`; const w = Math.max(size * 1.15, g.measureText(text).width + size * .8), h = size * 1.35; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X - 8, y - 2); g.lineTo(X, y + 11); g.lineTo(X + 8, y - 2); g.roundRect(X - w / 2, y - h, w, h, size * .38); g.lineWidth = 6; g.strokeStyle = '#3b2218'; g.stroke(); g.fillStyle = bg; g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, X, y - h / 2 + 1.5); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
/** after the phone threw our pictures away (long time in the background) */
export async function heal() { const n = place && place.name; flushPeople(); masks.clear(); props.clear(); diam.clear(); signs.clear(); if (n) { place = null; try { await enter(n); } catch (e) {} } fit(); }
