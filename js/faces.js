// faces.js — the sculpted portraits (img/people, made by tools/scenes/bust.js): the same light and painter's filter as the
// village itself. A few people have their own sculpture (Kakek Umar, Nenek Sari, Juragan Tono, …). Everybody else, and
// every look a player can design, is a neutral sculpture that is recoloured here to the wanted skin, hair, clothes and scarf.
// One file holds a mood: the still picture (480×504) and, beside it, patches of the face for talking and blinking.
// <name>_salam is the greeting of the first conversation: the person turns to you and nods (9 frames).
import { eyesOff } from './art.js';
const DIR = new URL('../img/people/', import.meta.url).href, W = 480, H = 504, BOX = [120, 160, 240, 170], FRAMES = 9;
const BASE = { skin: '#D99A68', shirt: '#C9C9C9', hair: '#8A7466', hat: '#C9C9C9' }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const MOODS = ['biasa', 'senang', 'sedih', 'khas'];
const GREETS = ['kakek', 'sari', 'tono', 'mc', 'm0', 'mp', 'b0', 'b1', 'b2', 'b0p', 'g0', 'ibu'];
/** which sculpture shows this look, and its colours (null = it has its own) */
export function sculpture(L) {
  if (L.bust) return [L.bust, null]; if (/^#E8C15A/i.test(L.hat || '') && /^#F2F2F2/i.test(L.hair || '')) return ['kakek', null]; if (L.mask) return ['maling', null];
  const st = L.style | 0, c = { skin: L.skin || '#D9A066', shirt: L.shirt, hair: L.hair || '#2B1D12', hat: L.hijab || L.hat || (L.peci ? '#2A2A34' : '#C9C9C9') };
  if (L.girl) return [L.hijab ? (L.face ? 'ibu' : st === 1 ? 'g1' : 'g0') : st === 3 ? 'g3' : 'g2', c];
  if (L.face || L.hat && !L.kid) { const h = L.hat || ''; if (!h) return ['m0', c]; if (/^#(E8C15A|E8C069)/i.test(h)) return ['mc', c]; const [r, g, b] = rgb(h), grey = Math.max(r, g, b) - Math.min(r, g, b) < 26; return [grey ? 'mp' : 'mt', c]; }
  return ['b' + st + (L.peci || L.hat ? 'p' : ''), c];
}
const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const sheets = new Map();                                  // key → Promise<canvas>, the recoloured file
function sheet(L, part) { const [name, col] = sculpture(L), f = `${name}_${part}${eyesOff() ? '_n' : ''}`, key = f + (col ? JSON.stringify(col) : ''); let p = sheets.get(key); if (p) { sheets.delete(key); sheets.set(key, p); return p; }
  p = (async () => { const [a, m] = await Promise.all([img(DIR + f + '.webp'), col ? img(DIR + f + '.ids.png') : null]), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d', { willReadFrequently: !!col }); g.drawImage(a, 0, 0); if (!col) return c;
    const mc = document.createElement('canvas'); mc.width = a.width; mc.height = a.height; const q = mc.getContext('2d', { willReadFrequently: true }); q.drawImage(m, 0, 0); if (part !== 'salam') for (let i = 0; i < 3; i++) q.drawImage(m, ...BOX, W, 170 * i, BOX[2], BOX[3]); const id = q.getImageData(0, 0, a.width, a.height).data, im = g.getImageData(0, 0, a.width, a.height), d = im.data;
    // multiply by wanted / neutral colour: shade, folds and highlights stay
    const lut = ['skin', 'shirt', 'hair', 'hat'].map(k => { const from = rgb(BASE[k]), to = rgb(col[k] || BASE[k]); return from.map((v, j) => Uint8ClampedArray.from({ length: 256 }, (_, x) => x * Math.max(to[j], 9) / v)); });
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const k = Math.round(id[i] / 50); if (!k || k > 4) continue; if (k === 1 && keep(d, i)) continue; const t = lut[k - 1]; d[i] = t[0][d[i]]; d[i + 1] = t[1][d[i + 1]]; d[i + 2] = t[2][d[i + 2]]; } g.putImageData(im, 0, 0); return c; })();
  p.catch(() => setTimeout(() => sheets.delete(key), 3000)); sheets.set(key, p); if (sheets.size > 26) sheets.delete(sheets.keys().next().value); return p; }
/** teeth, eye white and pupils are not skin */
const keep = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2]; return r > 205 && g > 190 && b > 165 || r < 62 && g < 50; };
window.addEventListener('km-eyes', () => { urls.clear(); });

/* ---- still pictures for lists and cards: a URL at once, the picture as soon as it is ready ---- */
const urls = new Map(); let serial = 0;
/** small = the head on a sky background; otherwise the whole bust */
export function portraitURL(L, mood = 'biasa', small = true) { const key = JSON.stringify(L) + mood + small + eyesOff(); let u = urls.get(key); if (u) return u; const wait = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="${small ? 200 : W}" height="${small ? 200 : H}" id="p${++serial}">${small ? '<rect width="10" height="10" fill="#cfe6e4"/>' : ''}</svg>`)}`; urls.set(key, wait);
  sheet(L, mood).then(s => { const c = document.createElement('canvas'), g = c.getContext('2d'); if (small) { c.width = c.height = 200; g.fillStyle = '#CFE6E4'; g.fillRect(0, 0, 200, 200); g.drawImage(s, 38, 14, 404, 404, 0, 0, 200, 200); } else { c.width = W; c.height = H; g.drawImage(s, 0, 0, W, H, 0, 0, W, H); } u = c.toDataURL('image/webp', .9); if (urls.get(key) === wait) urls.set(key, u); document.querySelectorAll('img').forEach(i => { if (i.src === wait) i.src = u; }); }).catch(() => { if (urls.get(key) === wait) setTimeout(() => urls.delete(key), 3000); }); return wait; }

/* ---- the living portrait above the text box ---- */
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Show a person in the canvas: they blink, and their mouth moves while talking() is true. greet = the first conversation:
 *  they turn to you and nod, and speak for about five seconds in all. */
export function live(cv, L, mood, talking, greet) {
  cv.width = W; cv.height = H; const g = cv.getContext('2d'), t0 = performance.now(), name = sculpture(L)[0]; let still = null, strip = null, shown = '', next = 0, blink = t0 + 1400 + Math.random() * 1600, timer = 0; const hello = greet && !calm() && GREETS.includes(name);
  sheet(L, mood).then(s => { still = s; if (!hello) tick(); }).catch(() => {}); if (hello) sheet(L, 'salam').then(s => { strip = s; next = performance.now(); tick(); }).catch(() => { strip = false; tick(); });
  const show = (key, f) => { if (key === shown) return; shown = key; g.clearRect(0, 0, W, H); f(); };
  function tick() { clearTimeout(timer); if (!cv.isConnected && performance.now() - t0 > 400) return; timer = setTimeout(tick, 85); const now = performance.now();
    if (hello && strip) { const f = Math.floor((now - next) / 125); if (f < FRAMES) { show('h' + f, () => g.drawImage(strip, W * f, 0, W, H, 0, 0, W, H)); return; } } else if (hello && strip === null) return;
    if (!still) return; const say = !calm() && (talking() || hello && now - next < 5000); let k = -1; if (now > blink) { k = 2; if (now > blink + 130) blink = now + 2200 + Math.random() * 2600; } else if (say) k = [0, 1, -1, 0, 1, 0, -1, 1][Math.floor(now / 105) % 8];
    show('s' + k, () => { g.drawImage(still, 0, 0, W, H, 0, 0, W, H); if (k >= 0) { g.clearRect(...BOX); g.drawImage(still, W, 170 * k, BOX[2], BOX[3], ...BOX); } }); }
}
/** load the faces of a scene ahead, so nobody appears late */
export const warm = (L, moods = ['biasa']) => moods.forEach(m => { if (m !== 'salam' || GREETS.includes(sculpture(L)[0])) sheet(L, m).catch(() => {}); });
