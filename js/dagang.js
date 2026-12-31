// dagang.js — "Perjalanan Dagang": the chapter after the original game (all 10 surahs + boss4), in the style of a
// Pokémon-like route. Amtar (the player) trades vegetables along a road, meets people who ask about earlier surahs
// (right answer = the wares sell), and meets people who block the road: to pass, he learns a new surah and tells them.
// Long surahs are learned in parts (3–5 ayat each). Content: ../content/dagang/story.json + surah-<no>.json
// (word data in the same shape as DATA, audio in audio/a and audio/w). Every ayah text shown comes from those files
// ({tr:SSS:a-b} in the story is expanded from the surah file's `tr`, never retyped); hadith cards come verbatim
// from `story.source_rows` (a snapshot of the `sources` table, see content/tools/snapshot-dagang.mjs).
// The original farm code is untouched: this adds a HUD button (🧭) and its own panels.
import { $, esc, root, layer, panel, closePanel, toast, shuffle } from './ui.js';
import { S, save, fill } from './state.js';
import { AA, BY, DATA, ORDER, QUEST, SURAHS } from './data.js';
import { lesson, suratUtuh, makeQ, renderQ, celebrate } from './lesson.js';
import { ICON, T, portrait, px } from './render.js';
import { bake, lookOf, plantIcon } from './art.js';
import { person, shadow, SW, SH, FOOT } from './sprite.js';
import { live } from './faces.js';
import { aim, makeView, tileAt, watchView } from './view.js';
import { buildArea, bfs, exitAt, key } from './dunia-grid.js';
import { hooks } from './hooks.js';
import { arah, lanjutkan, pasangTuas, tunjuk } from './tuas.js';
import { farm } from './farm.js';
import { play, sfx, stopAudio } from './audio.js';
import { addXP, note } from './progress.js';
import { sourceCard } from './social.js';
import { logActivity } from './api.js';
import { unlocked } from './akhlak.js';
import { t as L10, localizeSurah } from './i18n.js';

const BASE = new URL('../content/dagang/', import.meta.url).href; // js/ → content/dagang/
const PRICE = 8;                                                  // coins per vegetable sold
const HUTROOF = ['#C8463A', '#3A78C9', '#3A9D6A', '#8D5BB5', '#B8862B', '#E0702F', '#5B7FD9', '#E56B8A', '#8E6A3A', '#3AA6A0'];
let ST = null, V = null;                                           // story, current journey view
const rowsOf = id => (ST.source_rows || []).find(r => r.id === id);

/* ---------- content ---------- */
async function load() {
  if (ST) return ST;
  const story = await (await fetch(BASE + 'story.json')).json();
  const surahs = (await Promise.all(story.surahs.map(async n => { try { const r = await fetch(BASE + `surah-${n}.json`); return r.ok ? await r.json() : null; } catch (e) { return null; } }))).filter(Boolean);
  surahs.forEach(localizeSurah); // English: meanings from Quran.com / Saheeh International (js/i18n/quran-en.js)
  surahs.forEach(e => { if (!BY[e.no]) { DATA.push(e); BY[e.no] = e; } }); // lets lessons, questions and word cards use them
  story.flat = story.legs.flatMap(l => l.stops);
  return (ST = story);
}

/* ---------- state ---------- */
// d.q = index of the current quest stop in the flat list of all stops (old saves had leg + i: migrated in D())
const DEF = () => ({ q: 0, cart: {}, seen: {}, exp: {}, wh: {}, done: {}, arrived: null, fin: false, started: false, pos: null });
const D = () => {
  if (!S.dagang) S.dagang = DEF(); else { const f = DEF(); for (const k in f) if (!(k in S.dagang)) S.dagang[k] = f[k]; }
  const d = S.dagang;
  if (ST && d.leg !== undefined) { d.q = ST.legs.slice(0, d.leg).reduce((n, l) => n + l.stops.length, 0) + (d.i || 0); delete d.leg; delete d.i; }
  return d;
};
const stopOf = d => ST.flat[d.q];
const cartCount = () => Object.values(D().cart).reduce((a, b) => a + b, 0);
const cartText = c => Object.entries(c).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${QUEST[k].cropName}`).join(', ');
const cast = k => k === 'me' ? { npc: S.name || 'Kamu', portrait: portrait(null, S.avatar) } : ST.cast[k] || ST.cast.kakek;
const NARR = () => ({ npc: 'Dagangan', portrait: ICON.coin });

// Fill the cart from the harvest basket. If the basket is short, Pak Umar tops it up from the village store.
function loadCart(n) {
  const d = D(); d.cart = {}; let need = n, topped = 0, guard = 0;
  const have = SURAHS.filter(k => (S.basket[k] || 0) > 0);
  while (need > 0 && have.some(k => S.basket[k] > 0) && guard++ < 200) for (const k of have) { if (need <= 0) break; if (S.basket[k] > 0) { S.basket[k]--; d.cart[k] = (d.cart[k] || 0) + 1; need--; } }
  if (need > 0) { const crops = SURAHS.filter(k => S.solved[k]); if (!crops.length) crops.push(114); for (let q = 0; q < need; q++) { const k = crops[q % crops.length]; d.cart[k] = (d.cart[k] || 0) + 1; topped++; } }
  save(); return topped;
}
function sell(n) {
  const d = D(); const sold = {}; let items = 0;
  const want = n === 'all' ? Infinity : n;
  while (items < want) { const ks = Object.keys(d.cart).filter(k => d.cart[k] > 0).sort((a, b) => d.cart[b] - d.cart[a]); if (!ks.length) break; d.cart[ks[0]]--; sold[ks[0]] = (sold[ks[0]] || 0) + 1; items++; }
  const coins = items * PRICE; S.coins += coins; save();
  return { sold, items, coins };
}

/* ---------- entry: a gate at the east end of the village road, and a button as a shortcut ---------- */
export function installDagang() {
  hooks.worldOpen = () => unlocked();                 // farm: opens the exit tile in the east edge (and its gate)
  hooks.worldEnter = () => { enterWorld({ fromFarm: true }); };
  const put = () => {
    if (!unlocked()) return;
    const hud = document.querySelector('.hud'); if (!hud || hud.querySelector('#dag')) return;
    const fresh = !(S.dagang && S.dagang.started);
    const b = $(`<button class="btn ghost icon" id="dag" aria-label="Perjalanan Dagang" style="position:relative">🧭${fresh ? '<span class="newtag" style="position:absolute;top:-8px;right:-10px;font-size:10px;background:#E2483B;color:#fff;padding:1px 4px;border-radius:3px">BARU</span>' : ''}</button>`);
    b.onclick = () => enterWorld({});
    const anchor = hud.querySelector('#akh') || hud.querySelector('#gear'); anchor ? anchor.before(b) : hud.append(b);
    if (!S.dagangIntro) { S.dagangIntro = true; save(); note('Jalan baru terbuka!', 'Gerbang di ujung timur jalan desa sekarang terbuka. Berjalanlah keluar desa, berdagang, dan belajar surat-surat baru. (Tombol 🧭 juga membawamu ke sana.)', null); }
  };
  new MutationObserver(put).observe(root, { childList: true }); put();
  load().catch(() => {});
}
async function enterWorld({ fromFarm }) {
  try { await load(); } catch (e) { toast('Perjalanan belum bisa dimuat. Cek internet, lalu coba lagi.'); return; }
  const d = D();
  if (d.fin && !fromFarm) return summary();
  if (fromFarm || !d.pos) d.pos = { a: ST.spawn.area, x: ST.spawn.x, y: ST.spawn.y };
  worldView();
}

/* ---------- areas ---------- */
const AREAS = {};
const area = id => AREAS[id] || (AREAS[id] = (() => { const spec = ST.areas.find(a => a.id === id); return { spec, g: buildArea(spec, ST.flat) }; })());
// may the player enter this area now? Only areas on the way to the current quest, or ones already visited
function allowed(id) {
  const d = D(), st = stopOf(d); if (id === 'desa' || !st || !st.area) return true;
  const chain = []; for (let a = st.area; a; a = (ST.areas.find(x => x.id === a) || {}).parent) chain.push(a);
  return chain.includes(id) || ST.flat.some(s => s.area === id && d.done[s.id]);
}
function routeHint(from, to) {
  if (from === to) return '';
  const q = [[from, null]], seen = new Set([from]);
  while (q.length) { const [a, first] = q.shift(); const sp = ST.areas.find(x => x.id === a); for (const e of sp.exits) { if (e.to === 'farm' || seen.has(e.to)) continue; seen.add(e.to); const f = first || e; if (e.to === to) return ` Jalan ke ${f.dir}.`; q.push([e.to, f]); } }
  return '';
}

/* ---------- the painted areas (img/niaga, made by tools/scenes/niaga.js) ----------
   The picture has a margin of 4 tiles around the map, 80 px per tile. In the row map every pixel of a tree or house holds
   the row it stands on (+5), so whoever stands on a smaller row is hidden behind it. */
const PIC = new URL('../img/niaga/', import.meta.url).href, MG = 4, PT = 80, pics = {}; let carts = null;
const pic = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = PIC + u; });
function painted(id) { if (pics[id]) return pics[id]; Object.keys(pics).forEach(k => { if (k !== id) delete pics[k]; }); const p = pics[id] = { bg: null, rows: null }; // the small picture (img/niaga/kecil) first, the sharp one replaces it
  const penuh = pic(id + '.webp').then(i => { p.bg = p.sharp = i; }); penuh.catch(() => { if (!p.bg) delete pics[id]; }); p.siap = Promise.any([penuh, pic('kecil/' + id + '.webp').then(i => { if (!p.sharp) p.bg = i; })]).catch(() => {}); pic(id + '.ids.png').then(i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height).data, a = new Uint8Array(i.width * i.height); for (let k = 0; k < a.length; k++) a[k] = d[k * 4]; c.width = c.height = 1; p.w = i.width; p.h = i.height; p.rows = a; }).catch(() => {});
  if (!carts) { carts = {}; fetch(PIC + 'gerobak.json').then(r => r.json()).then(m => { for (const d in m) pic(`gerobak${d}.webp`).then(i => { carts[d] = { i, m: m[d] }; }); }).catch(() => {}); } return p; }
const veil = document.createElement('canvas'), cut = document.createElement('canvas');
/** draw something that stands on row fy, hidden by the trees and houses in front of it. X,Y,W,H in map units (16 per tile); fn draws in picture pixels from the corner */
function behind(c, p, X, Y, W, H, fy, fn) { const k = PT / T, x0 = Math.floor((X + MG * T) * k), y0 = Math.floor((Y + MG * T) * k), w = Math.ceil(W * k), h = Math.ceil(H * k); veil.width = w; veil.height = h; const g = veil.getContext('2d'); fn(g, k); if (p.rows) { const im = new ImageData(w, h), d = im.data, lim = Math.round(fy) + MG + 1; let any = false; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x0 + x, b = y0 + y; if (a < 0 || b < 0 || a >= p.w || b >= p.h) continue; if (p.rows[b * p.w + a] > lim) { d[(y * w + x) * 4 + 3] = 255; any = true; } } if (any) { cut.width = w; cut.height = h; cut.getContext('2d').putImageData(im, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(cut, 0, 0); g.globalCompositeOperation = 'source-over'; } } c.drawImage(veil, x0 / k - MG * T, y0 / k - MG * T, w / k, h / k); }
function figure(c, p, fx, fy, look, dir, f) { const S = 1 / 5.2; behind(c, p, fx * T + 8 - SW * S / 2, fy * T + 13 - FOOT * S, SW * S, SH * S, fy, (g, k) => { g.scale(S * k, S * k); shadow(g, -.6); const im = person(look, dir, f, true); if (im) g.drawImage(im, 0, 0, SW, SH); }); }
/** a rope across the road's shoulder where someone stands in the way */
function rope(c, x, y) { const X = x * T, Y = y * T; c.fillStyle = 'rgba(34,48,30,.3)'; c.fillRect(X + 1, Y + 13, 15, 2); for (const q of [1, 12]) { c.fillStyle = '#3b2218'; c.fillRect(X + q - .4, Y + 1.6, 3.2, 12.4); c.fillStyle = '#a5713f'; c.fillRect(X + q, Y + 2, 2.4, 11.6); } c.strokeStyle = '#3b2218'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 2, Y + 5); c.quadraticCurveTo(X + 7.5, Y + 10, X + 13, Y + 5); c.stroke(); c.strokeStyle = '#e3bd68'; c.lineWidth = 1.1; c.stroke(); }
/* ---------- the overworld: free walking, camera follows ---------- */
const view = makeView(); // the map fills the screen, the status bar and the text box float over it (js/view.js)
function board(c, X, Y, w, text) { px(c, X, Y, w, 12, '#6E4426'); px(c, X + 1, Y + 1, w - 2, 10, '#C98A52'); px(c, X + 1, Y + 1, w - 2, 1.5, '#E3A96C'); c.fillStyle = '#2B1D12'; c.font = 'bold 5.5px "Fredoka",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L10(text), X + w / 2, Y + 6.5); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
function tag(c, X, Y, w, text, dark, light, t) { const b = Math.sin(t / 260) > 0 ? 0 : .5; c.fillStyle = dark; c.fillRect(X + .5, Y + b, w - 1, 9); c.fillRect(X, Y + b + .5, w, 8); c.fillRect(X + w / 2 - 2, Y + b + 9, 4, 1); c.fillRect(X + w / 2 - 1, Y + b + 10, 2, 1);
  c.fillStyle = light; c.fillRect(X + 1, Y + b + 1, w - 2, 7); c.fillStyle = '#fff'; c.font = 'bold 6.5px "Fredoka",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L10(text), X + w / 2, Y + b + 4.8); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }

async function worldView(quiet) {
  await load(); stopAudio();
  const d = D(); d.started = true; save();
  const A = area(d.pos.a), P = painted(A.spec.id);
  if (!P.bg) { const f = $(`<div class="placefade on" style="pointer-events:auto"><b>${esc(L10(A.spec.name))}</b></div>`); document.body.append(f); await Promise.race([P.siap, new Promise(r => setTimeout(r, 12000))]); setTimeout(() => { f.classList.remove('on'); setTimeout(() => f.remove(), 260); }, 60); } // never a bare green field
  const p = panel(A.spec.name, 'Perjalanan Dagang', body => {
    body.append($(`<div class="jv"><div class="jtop" data-ov="top"><span class="jcart">🛒 <b id="jc"></b></span><span><img alt="" src="${ICON.coin}" style="width:16px;height:16px;image-rendering:pixelated;vertical-align:-3px"> <b id="jco"></b></span></div>
      <div class="stage"><canvas id="jmap" class="fullmap" aria-label="Peta perjalanan. Ketuk tanah untuk berjalan."></canvas></div>
      <div class="frame dialog jdlg" data-ov="bottom"></div></div>`));
  });
  const cv = p.querySelector('#jmap');
  V = { p, cv, dlg: p.querySelector('.jdlg'), A, busy: !!quiet, me: null, fx: [], bump: 0, cartXY: null }; // a quiet view is rebuilt by a flow that is still running: no auto-triggers
  pasangTuas(V.dlg, () => { lanjutkan(V && V.dlg); }, e => cv.onclick && cv.onclick(e)); startWorld(); chips(); setTimeout(() => A.spec.exits.forEach(e => { if (e.to !== 'farm' && allowed(e.to)) pic('kecil/' + e.to + '.webp').catch(() => {}); }), 1500); // the areas next door
  if (!quiet) { banner(A.spec.name); idle(); }
}
const chips = () => { if (!V) return; const jc = V.p.querySelector('#jc'), jo = V.p.querySelector('#jco'); if (jc) jc.innerHTML = cartCount() ? Object.entries(D().cart).filter(([, v]) => v > 0).map(([k, v]) => `<span class="jveg"><img alt="${esc(QUEST[k].cropName)}" src="${ICON.crop(+k)}">×${v}</span>`).join('') : 'kosong'; if (jo) jo.textContent = S.coins; };
const ensureView = cb => { if (V && V.p.isConnected && layer.contains(V.p)) cb(); else worldView(true).then(() => cb()); };
function banner(text) {
  if (!V) return; V.p.querySelectorAll('.jbanner').forEach(e => e.remove());
  const b = $(`<div class="jbanner">${esc(text)}</div>`); V.p.querySelector('.stage').append(b); setTimeout(() => b.remove(), 2300);
}

// is this tile free to step on right now? (forest, huts, the current NPC and unpassed ropes are not)
function free(x, y) {
  const d = D(), g = V.A.g; if (!g.base(x, y)) return false;
  const f = g.fenceAt.get(key(x, y)); if (f && !d.done[f]) return false;
  const st = stopOf(d); if (st && st.area === V.A.spec.id && st.at && !st.auto && st.at[0] === x && st.at[1] === y) return false;
  return true;
}
// where a road leaves the area: it is drawn on past the edge of the map
const roadEnds = ({ spec, g }) => [...g.road].map(s => s.split(',').map(Number)).flatMap(([x, y]) => { const e = exitAt(spec, g, x, y); return e ? [{ x, y, edge: e.edge }] : []; });
function startWorld() {
  const d = D(), cv = V.cv, g = V.A.g, me = V.me = { x: d.pos.x, y: d.pos.y, fx: d.pos.x, fy: d.pos.y, path: [], dir: 3, onArrive: null };
  if (!g.base(me.x, me.y)) { me.x = me.fx = ST.spawn.x; me.y = me.fy = ST.spawn.y; }
  let raf = 0, last = performance.now(), ctx = null, tunjukT = 0;
  const roads = roadEnds(V.A);
  const unfit = watchView(view, cv, V.p.querySelector('.jv'), c => { const first = !ctx; ctx = c; if (!first) paint(performance.now()); }); // a resized canvas is empty: paint at once
  V.stop = () => { cancelAnimationFrame(raf); unfit(); window.removeEventListener('keydown', onKey); };
  const onKey = e => { if (!cv.isConnected || V.busy) return; const dd = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!dd || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (me.path.length) return; stepTo(me.x + dd[0], me.y + dd[1]); };
  window.addEventListener('keydown', onKey);
  cv.onclick = e => {
    if (V.busy) return; const [tx, ty] = tileAt(view, cv, e);
    const st = stopOf(D()), npc = st && st.area === V.A.spec.id && st.at && !st.auto && st.at[0] === tx && st.at[1] === ty;
    const goals = npc ? [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]].filter(([x, y]) => free(x, y)) : free(tx, ty) ? [[tx, ty]] : [];
    if (!goals.length) return;
    const path = bfs(g, free, [me.x, me.y], goals); if (path) { me.path = path; me.onArrive = null; }
  };
  function stepTo(nx, ny) { // one tile with the keyboard
    if (!free(nx, ny)) return; me.path = [[nx, ny]];
  }
  const tick = () => { // called each time the player stands on a new tile
    d.pos = { a: V.A.spec.id, x: me.x, y: me.y };
    const ex = exitAt(V.A.spec, g, me.x, me.y);
    if (ex) return useExit(ex);
    triggers();
  };
  V.tick = tick;
  const loop = t => {
    if (!cv.isConnected) return V.stop && V.stop(); raf = requestAnimationFrame(loop);
    const dt = Math.min(100, t - last); last = t;
    if (!V.busy && !me.path.length && arah.m > .22) { const a = arah.u, b = arah.v, x = Math.abs(a) > Math.abs(b), s1 = x ? [Math.sign(a), 0] : [0, Math.sign(b)], s2 = x ? [0, Math.sign(b)] : [Math.sign(a), 0]; if (free(me.x + s1[0], me.y + s1[1])) stepTo(me.x + s1[0], me.y + s1[1]); else if (Math.min(Math.abs(a), Math.abs(b)) > .35) stepTo(me.x + s2[0], me.y + s2[1]); }
    if (t - tunjukT > 300) { tunjukT = t; tunjuk(V.dlg.querySelectorAll('.act button:not(.nvb):not(.skip)').length === 1 ? ['▸', 'Lanjut'] : null); }
    if (me.path.length && !V.busy) {
      const [nx, ny] = me.path[0], sp = .1 * dt / 16.7, ddx = nx - me.fx, ddy = ny - me.fy;
      if (!free(nx, ny)) me.path = []; else {
        if (ddx || ddy) me.dir = Math.abs(ddx) > Math.abs(ddy) ? (ddx < 0 ? 1 : 3) : (ddy < 0 ? 2 : 0);
        me.fx += Math.sign(ddx) * Math.min(sp, Math.abs(ddx)); me.fy += Math.sign(ddy) * Math.min(sp, Math.abs(ddy));
        if (Math.abs(me.fx - nx) < .01 && Math.abs(me.fy - ny) < .01) { me.fx = nx; me.fy = ny; me.x = nx; me.y = ny; me.path.shift(); save(); tick(); }
      }
    }
    paint(t);
  };
  function paint(t) {
    const c = ctx, k = cv._k || 2, A = V.A, d2 = D(), st = stopOf(d2), cam = view;
    aim(view, A.spec.cols, A.spec.rows, me.fx, me.fy, k);
    const P = painted(A.spec.id), S8 = [0, 2, 4, 6]; c.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.fillStyle = '#7c9150'; c.fillRect(cam.x, cam.y, view.W, view.H);
    if (P.bg) { const W = (A.spec.cols + 2 * MG) * T, H = (A.spec.rows + 2 * MG) * T, x0 = -MG * T, y0 = -MG * T; for (let q = Math.floor((cam.x - x0) / W); q <= Math.floor((cam.x + view.W - x0) / W); q++) for (let v = Math.floor((cam.y - y0) / H); v <= Math.floor((cam.y + view.H - y0) / H); v++) { c.save(); c.translate(x0 + (q + (q & 1)) * W, y0 + (v + (v & 1)) * H); c.scale(q & 1 ? -1 : 1, v & 1 ? -1 : 1); c.drawImage(P.bg, 0, 0, W, H); c.restore(); } } // beyond the margin (a very wide or tall screen): the picture mirrored
    const items = [], put = (b, f) => items.push({ b, f }), moving = me.path.length > 0, wf = moving ? Math.floor(t / 120) % 4 : 0;
    A.g.fences.forEach(f => { if (!d2.done[f.stop]) put(f.y, () => rope(c, f.x, f.y)); });
    if (st && st.area === A.spec.id && st.at && !st.auto) { const [x, y] = st.at, look = ST.cast[st.npc] && ST.cast[st.npc].look; if (look) put(y, () => figure(c, P, x, y, look, y > me.fy + .5 ? 4 : 0, 0)); }
    put(me.fy + .01, () => figure(c, P, me.fx, me.fy, lookOf(S.avatar), S8[me.dir | 0], wf));
    const cp = V.cartXY = cartAt(me, V.busy); put((cp.y + 1) / T, () => drawCart(c, P, cp, t, moving));
    items.sort((a, b) => a.b - b.b).forEach(it => it.f());
    A.g.huts.forEach(h => { if (h.label) board(c, h.x * T + 16 - Math.max(24, h.label.length * 1.75), h.y * T + 33, Math.max(48, h.label.length * 3.5), h.label); });
    drawFx(c, t);
    if (st && st.area === A.spec.id && st.at && !st.auto && !V.busy && !d2.arrived) tag(c, st.at[0] * T + 3, st.at[1] * T - 13, 10, '!', '#A8362B', '#E2483B', t);
    c.setTransform(k, 0, 0, k, 0, 0);
  }
  raf = requestAnimationFrame(loop);
  setTimeout(triggers, 400); // a Pak Umar who waits at the entrance of an area calls out right away
}
/* ---------- the cart Amtar pushes, and wares/coins that fly when buying and selling ---------- */
// dir: 0 down, 1 left, 2 up, 3 right. Walking: the cart is in front (pushed). Talking: it stands behind or beside him.
const CART_OFF = [[-3, 15], [-21, 2], [-3, -13], [13, 2]];
const vegPic = k => { const kind = (QUEST[k] || {}).crop || 'carrot'; return bake('picon' + kind, 32, 32, g => plantIcon(g, kind)); };
function cartAt(me, still) {
  const d0 = me.dir | 0, dir = !still ? d0 : d0 === 1 ? 3 : d0 === 3 ? 1 : 3, [ox, oy] = CART_OFF[dir]; // talking: behind him, or at his side
  return { x: me.fx * T + ox, y: me.fy * T + oy, dir };
}
// the painted cart (img/niaga/gerobak0…3), one picture per direction
function drawCart(c, p, cp, t, moving) { const q = carts && carts[[3, 0, 1, 2][cp.dir]]; /* the picture for down, left, up, right */ if (!q) return; const [w, h, ox, oy] = q.m, now = performance.now(), hopY = V.bump > now ? Math.abs(Math.sin((V.bump - now) / 60)) * 2 : moving ? (Math.floor(t / 120) % 2) * .4 : 0, S = .78 / 4, fx = cp.x + 11, fy = cp.y + 13; behind(c, p, fx - ox * S, fy - oy * S - hopY, w * S, h * S, (cp.y + 1) / T, (g, k) => { g.scale(S * k, S * k); g.drawImage(q.i, 0, 0); }); }
// where things fly to/from: the current stop's person (or just ahead of Amtar), the cart, Amtar
function npcXY() { const st = stopOf(D()); return st && st.at && st.area === V.A.spec.id ? { x: st.at[0] * T + 8, y: st.at[1] * T + 4 } : { x: V.me.fx * T + 8, y: V.me.fy * T - 18 }; }
const cartMid = () => V.cartXY ? { x: V.cartXY.x + 11, y: V.cartXY.y + 4 } : { x: V.me.fx * T + 8, y: V.me.fy * T + 8 };
function fly(from, to, list, kind, delay = 0) {
  const now = performance.now();
  list.forEach((k, i) => V.fx.push({ from, to, t0: now + delay + i * 220, dur: 760, k, kind }));
  return delay + list.length * 220 + 760;
}
function floatText(at, text, delay) { V.fx.push({ from: at, to: { x: at.x, y: at.y - 16 }, t0: performance.now() + delay, dur: 1100, text, kind: 'text' }); }
function drawFx(c, t) {
  const now = performance.now();
  V.fx = V.fx.filter(f => now < f.t0 + f.dur);
  for (const f of V.fx) {
    const p = (now - f.t0) / f.dur; if (p < 0) continue;
    const x = f.from.x + (f.to.x - f.from.x) * p, y = f.from.y + (f.to.y - f.from.y) * p - (f.kind === 'text' ? 0 : Math.sin(p * Math.PI) * 14);
    if (f.kind === 'veg') c.drawImage(vegPic(f.k).cv, x - 6, y - 6, 12, 12);
    else if (f.kind === 'coin') { px(c, x - 3, y - 3, 6, 6, '#7A5A10'); px(c, x - 2.5, y - 2.5, 5, 5, '#F4C430'); px(c, x - 1.5, y - 2, 1.5, 1.5, '#FFF6A0'); }
    else { c.globalAlpha = Math.min(1, 2 - 2 * p); c.font = 'bold 10px "Fredoka",sans-serif'; c.textAlign = 'center'; c.lineWidth = 2.5; c.strokeStyle = '#2B1D12'; c.strokeText(L10(f.text), x, y); c.fillStyle = '#FFD84A'; c.fillText(L10(f.text), x, y); c.textAlign = 'left'; c.globalAlpha = 1; }
  }
}
const vegList = c => Object.entries(c).flatMap(([k, v]) => Array(Math.max(0, v)).fill(k)).slice(0, 10);
function animSell(r) {
  if (!V || !V.cartXY || !r.items) return;
  const end = fly(cartMid(), npcXY(), vegList(r.sold), 'veg');
  const coins = Math.min(8, r.items); fly(npcXY(), { x: V.me.fx * T + 8, y: V.me.fy * T + 4 }, Array(coins).fill(0), 'coin', end - 300);
  floatText({ x: V.me.fx * T + 8, y: V.me.fy * T - 4 }, `+${r.coins}`, end + coins * 220);
  V.bump = performance.now() + end;
}
function animLoad() { if (!V || !V.cartXY) return; const end = fly(npcXY(), cartMid(), vegList(D().cart), 'veg'); V.bump = performance.now() + end + 300; }

function useExit(ex) {
  const me = V.me;
  if (ex.to === 'farm') { V.stop(); closePanel(); save(); farm(); return; } // S.at still stands at the bridge in Desa
  if (!allowed(ex.to)) { me.path = []; const st = stopOf(D()); say(cast('me'), `Belum waktunya ke sana. Tujuanmu sekarang: ${st.name}.${routeHint(V.A.spec.id, st.area)}`, []); sfx.bad(); const g = V.A.g; // step back inside
    const back = [[me.x + 1, me.y], [me.x - 1, me.y], [me.x, me.y + 1], [me.x, me.y - 1]].find(([x, y]) => g.base(x, y) && !exitAt(V.A.spec, g, x, y)); if (back) { me.x = me.fx = back[0]; me.y = me.fy = back[1]; D().pos = { a: V.A.spec.id, x: me.x, y: me.y }; } return; }
  const A2 = area(ex.to), d = D(); d.pos = { a: ex.to, x: ex.spawn[0], y: ex.spawn[1] }; save(); sfx.coin();
  V.stop(); worldView(true).then(() => { banner(A2.spec.name); setTimeout(idle, 0); });
}
// the current quest stop is close (or waits for us at the entrance): start it, Pokémon-trainer style
function triggers() {
  if (!V || V.busy) return; const d = D(), st = stopOf(d); if (!st) return;
  if (st.auto) { V.busy = true; V.me.path = []; return arrive(st); }
  if (st.area !== V.A.spec.id) return;
  const me = V.me, dist = Math.abs(me.x - st.at[0]) + Math.abs(me.y - st.at[1]);
  if (st.onEnter || dist <= 2) { V.busy = true; me.path = []; arrive(st); }
}

function say(who, text, btns) {
  const el = $(`<div style="display:contents">${who.portrait ? `<img class="portrait" alt="" src="${who.portrait}">` : '<canvas class="portrait bust" aria-hidden="true"></canvas>'}<div class="body"><div class="who">${esc(who.npc)}</div><div class="txt"></div><div class="row act"></div></div></div>`);
  el.querySelector('.txt').textContent = text;
  (btns || []).forEach(([label, fn, cls]) => { const b = $(`<button class="btn ${cls || ''}">${esc(label)}</button>`); b.onclick = fn; el.querySelector('.act').append(b); });
  const bust = el.querySelector('.bust'); if (bust && V.dlg.querySelector('.bust') && V.speaker === who.npc) bust.style.animation = 'none'; V.speaker = who.npc; // the same person goes on talking: no new entrance
  V.dlg.replaceChildren(el); if (!who.portrait) { const t0 = performance.now(), ms = Math.min(5200, 900 + text.length * 32); live(el.querySelector('.bust'), who.look || lookOf(who.av), 'biasa', () => performance.now() - t0 < ms); } chips();
}
const trText = t => t.replace(/\{tr:(\d+):(\d+)-(\d+)\}/g, (m, no, a, b) => BY[no].ayat.filter(x => x.n >= +a && x.n <= +b).map(x => x.tr).join(' '));
const txt = t => fill(trText(t));

// the hint line between conversations: where to go next
function idle() {
  const d = D(), st = stopOf(d); if (!V) return; V.busy = false;
  if (!st) return;
  const here = V.A.spec.id, there = st.area || here, areaName = ST.areas.find(a => a.id === there)?.name || '';
  say(cast('me'), here === there ? `Tujuan: ${st.name}. Ketuk tanah untuk berjalan, ketuk orang yang bertanda ! untuk bicara.` : `Tujuan: ${st.name} di ${areaName}.${routeHint(here, there)} Berjalanlah ke tepi peta.`, []);
  triggers();
}
function arrive(st) {
  const d = D(); d.arrived = st.id; save(); sfx.coin();
  if (st.type === 'customer') return customer(st, () => finishStop(st));
  if (st.type === 'learn') return learn(st, () => finishStop(st));
  scene(st.lines, () => finishStop(st));
}
function finishStop(st) {
  const d = D(); d.done[st.id] = true; d.arrived = null; d.q++;
  save(); logActivity('dagang_stop', { stop: st.id });
  if (st.final) return finale();
  ensureView(idle);
}

/* ---------- scenes ---------- */
function scene(lines, then) {
  // House rule (back and forth): Back returns to the previous spoken line or source card. hi is how far the story has really run:
  // load, sell and coin steps are skipped when the story walks over them again, so nothing is ever sold or paid twice.
  let i = 0, hi = 0;
  const readable = k => Array.isArray(lines[k]) || !!(lines[k] && lines[k].card);
  const prevOf = k => { for (let j = k - 1; j >= 0; j--) if (readable(j)) return j; return -1; };
  const step = () => {
    if (i >= lines.length) return then();
    const k = i++, L = lines[k], fresh = k >= hi; hi = Math.max(hi, i);
    const back = prevOf(k) >= 0 ? ['◂', () => { i = prevOf(k); step(); }, 'ghost nvb'] : null;
    if (Array.isArray(L)) return say(cast(L[0]), txt(L[1]), [['Lanjut ▸', step, 'green'], back].filter(Boolean));
    if (L.card) return card(L.card, step, back);
    if (!fresh) return step();
    if (L.sell) return sellStep(L.sell, step);
    if (L.coins) return coinStep(L.coins, step);
    if (L.load) return loadStep(L.load, step);
    step();
  };
  step();
}
function card(id, next, back) {
  const r = rowsOf(id); if (!r) return next();
  const el = $(`<div style="flex:1;min-width:0"><div class="small" style="font-weight:700;color:var(--red);margin-bottom:4px">📖 Buka kitab</div><div class="cards"></div><button class="btn green block" style="margin-top:8px">Lanjut ▸</button></div>`);
  el.querySelector('.cards').append(sourceCard({ ...r, kind: r.id.split(':')[0] }));
  const nb = el.querySelector('.btn.green'); nb.onclick = next; // not the card's own "Lihat lengkap" button
  if (back) { const bk = $(`<button class="btn ghost nvb" style="margin-top:8px">◂ Langkah sebelumnya</button>`); bk.onclick = back[1]; nb.after(bk); }
  V.dlg.replaceChildren(el); sfx.good();
}
function loadStep(n, next) {
  const topped = loadCart(n); sfx.coin(); chips(); animLoad();
  say(NARR(), `Gerobak berisi: ${cartText(D().cart)}.${topped ? ` (Pak Umar menambah ${topped} dari lumbung desa karena keranjang panenmu belum cukup.)` : ''}`, [['Lanjut ▸', next, 'green']]);
}
function sellStep(n, next) {
  const r = sell(n); sfx.coin(); chips(); animSell(r); addXP(r.items ? 10 : 0); logActivity('dagang_sale', { items: r.items, coins: r.coins });
  say(NARR(), r.items ? `Terjual: ${cartText(r.sold)}. +${r.coins} Koin Makna!` : 'Gerobakmu sudah kosong.', [['Lanjut ▸', next, 'green']]);
}
function coinStep(n, next) { S.coins += n; save(); sfx.coin(); chips(); if (V && V.me) { fly(npcXY(), { x: V.me.fx * T + 8, y: V.me.fy * T + 4 }, Array(Math.min(8, Math.ceil(n / 5))).fill(0), 'coin'); floatText({ x: V.me.fx * T + 8, y: V.me.fy * T - 4 }, `+${n}`, 900); } say(NARR(), `Hadiah terima kasih: +${n} Koin Makna!`, [['Lanjut ▸', next, 'green']]); }

/* ---------- a customer asks about earlier surahs ---------- */
function customer(st, done) {
  scene(st.ask, () => {
    const pool = [...ORDER, ...ST.surahs]; let ok = 0, tried = 0, pos = -1, ended = false;
    // House rule (back and forth): every question of this customer is kept in H with its answer; Back shows an earlier one
    // as it was left (no sound, no scoring), forward goes on through H, and only at the end is a new question drawn.
    const H = [];
    const finish = () => { if (ended) return; ended = true; scene(st.yes, () => sellStep(st.sell, done)); };
    const next = () => {
      if (ok >= st.qn || tried >= 8) return finish();
      const q = makeQ(pool); if (!q) { ok = st.qn; return next(); }
      tried++; H.push({ q, n: ok + 1 }); show(H.length - 1);
    };
    const show = i => {
      pos = i; const e = H[i];
      const host = $(`<div style="flex:1;min-width:0"><div class="small" style="font-weight:700;color:var(--red);margin-bottom:4px">Pertanyaan ${e.n} dari ${st.qn}</div><div class="qh"></div><div class="row act" style="margin-top:6px"></div></div>`);
      V.dlg.replaceChildren(host);
      const nav = () => {
        const bs = [], mk = (label, fn, cls) => { const b = $(`<button class="btn ${cls || ''}">${label}</button>`); b.onclick = fn; return b; };
        if (i < H.length - 1) bs.push(mk('Lanjut ▸', () => show(i + 1), 'green'));
        else if (e.ans) bs.push(mk(ok >= st.qn || tried >= 8 ? 'Selesai ▸' : 'Soal berikutnya ▸', next, 'green'));
        if (i > 0) bs.push(mk('◂', () => show(i - 1), 'ghost nvb'));
        host.querySelector('.act').replaceChildren(...bs);
      };
      if (e.ans) { renderQ(host.querySelector('.qh'), e.q, null, e.ans); nav(); return; }
      renderQ(host.querySelector('.qh'), e.q, (good, ms, fb, n) => {
        if (good) { ok++; sfx.good(); fb.className = 'fb good'; fb.textContent = 'Benar!'; } else { sfx.bad(); fb.className = 'fb bad'; fb.textContent = 'Hampir! Yang benar yang hijau. Kita coba pertanyaan lain.'; }
        e.ans = { n, text: fb.textContent, cls: fb.className }; nav(); // the player goes on with the button, in their own time (Ricky)
      });
      nav();
    };
    next();
  });
}

/* ---------- learn one part of a surah, then (last part) the whole surah ---------- */
function learn(st, done) {
  const d = D(), no = st.surah, s = BY[no], [a, b] = st.part, T0 = cast(st.teacher || st.npc);
  const back = () => worldView();
  const stage = () => {
    if (!d.seen[st.id]) { d.seen[st.id] = 1; save(); return scene(st.ask, stage); }
    const j = s.ayat.findIndex(x => x.n >= a && x.n <= b && !S.ay[x.a]);
    if (j >= 0) return lesson(no, j, false, { sub: `${T0.npc} · bagian ${a}–${b}`, back, after: () => stage() });
    if (!d.exp[st.id]) return explain(st, () => { d.exp[st.id] = 1; save(); stage(); });
    if (st.whole && !d.wh[st.id]) return suratUtuh(no, false, { Q: T0, E: st.wholeE, back, after: () => { d.wh[st.id] = 1; save(); logActivity('dagang_surah', { surah: no }); stage(); } });
    ensureView(() => scene(st.done, done));
  };
  ensureView(stage);
}
function explain(st, next) {
  const s = BY[st.surah], E = st.explain, who = cast(st.teacher || st.npc), a = s.ayat[E.ayah - 1];
  const opts = shuffle([a, ...shuffle(s.ayat.filter(x => x !== a)).slice(0, 2)]);
  panel(`${s.name} · bagian ${st.part[0]}–${st.part[1]}`, 'Cek pemahaman', body => {
    const v = $(`<div class="frame"><h2>Jelaskan, ya!</h2><div style="display:flex;gap:10px;align-items:flex-start;margin:6px 0 4px"><img alt="" src="${who.portrait || portrait(who.look)}" style="width:56px;height:56px;border:3px solid var(--ink);border-radius:4px;image-rendering:pixelated;flex:none"><div><div style="font-weight:700;color:var(--red)">${esc(who.npc)}</div><p style="margin:2px 0 0">${esc(fill(E.q))}</p></div></div>
      <div class="opts">${opts.map((o, n) => `<button class="opt" data-n="${n}"><span class="ar" lang="ar" style="display:block;font-size:24px;text-align:right;line-height:1.9">${esc(o.ar)}</span><span style="font-weight:500">${esc(o.tr)}</span></button>`).join('')}</div><div class="fb"></div><button class="btn green block" id="nx" style="margin-top:12px" hidden>Lanjut ▸</button></div>`);
    let fin = false;
    v.querySelectorAll('.opt').forEach(btn => btn.onclick = () => { if (fin) return; const o = opts[+btn.dataset.n], fb = v.querySelector('.fb');
      play(AA(o.a));
      if (o === a) { fin = true; btn.classList.add('good'); sfx.good(); fb.className = 'fb good'; fb.textContent = fill(E.yes); v.querySelector('#nx').hidden = false; }
      else { btn.classList.add('bad'); sfx.bad(); fb.className = 'fb bad'; fb.textContent = 'Hmm, ayat itu membahas hal lain. Coba pilih ayat yang lain.'; setTimeout(() => btn.classList.remove('bad'), 900); } });
    v.querySelector('#nx').onclick = () => next(); body.append(v);
  }, () => worldView());
}

/* ---------- the end of the chapter, and a review page ---------- */
function finale() {
  const d = D(); d.fin = true; S.coins += 50; save(); addXP(100); sfx.fanfare();
  logActivity('dagang_done', { surahs: ST.surahs });
  celebrate('Pedagang Kebun Makna!', 'Perjalanan Dagang selesai: 6 surat baru dan banyak teman baru. +50 Koin Makna dan +100 XP!', ICON.coin, () => { closePanel(); summary(); });
}
function summary() {
  panel('Perjalanan Dagang', 'Surat-surat dari perjalananmu', body => {
    body.append($(`<div class="frame" style="margin-bottom:10px"><p style="margin:0">Alhamdulillah, perjalananmu selesai. Ulangi Surat Utuh kapan saja untuk menjaga hafalan.</p></div>`));
    ST.surahs.forEach(no => {
      const s = BY[no], stop = ST.legs.flatMap(l => l.stops).find(x => x.surah === no && x.whole), ws = (S.wholeStars || {})[no] || 0;
      const b = $(`<button class="opt" style="display:flex;gap:10px;align-items:center;text-align:left;width:100%"><span style="flex:1"><b>${esc(s.name)}</b><br><span class="small">${esc(s.mean)} · ${s.ayat.length} ayat</span></span><span style="color:#B8860B;font-size:18px;white-space:nowrap">${'★'.repeat(ws)}${'☆'.repeat(3 - ws)}</span></button>`);
      b.onclick = () => suratUtuh(no, true, { Q: cast(stop.teacher || stop.npc), E: stop.wholeE, back: summary, after: () => summary() });
      body.append(b);
    });
  });
}

export const _debug = () => V; // for tests (tests/*.mjs read the live view state)
