// view.js — the map always fills its whole box (the full screen); the status bar and the text box float over it.
// Shared by the farm, a friend's farm (visit.js) and Perjalanan Dagang (dagang.js).
// 12 tiles across, never more: the open part of the farm is 12 wide, so land that is still locked stays out of sight.
// On a wide screen css/fit.css gives the map an upright frame (desktop) or a square one (phone on its side).
// The text box never changes the size of the map. If it grows over the player, the camera slides up instead.
import { blit, buildGround, grassTile, hdCanvas, hedgeSprite, treeSprite } from './art.js';
const T = 16; // logical pixels per tile (same as render.js)

export const makeView = () => ({ W: 12 * T, H: 22 * T, px: 32, x: 0, y: 0, top: 0, bottom: 0, baseTo: 0, cover: 0, lift: 0, snap: true, at: 0 });

/** Size of one tile in CSS px for a map shown w×h. */
export function tilePx(w, h) { return Math.max(28, Math.min(w, h) / 12); }

/** Fit the canvas to its CSS box and return the drawing context. */
export function fitView(v, cv) {
  const w = cv.clientWidth || 360, h = cv.clientHeight || 640;
  v.px = tilePx(w, h); v.W = Math.round(w / v.px * T); v.H = Math.round(h / v.px * T);
  return hdCanvas(cv, v.W, v.H);
}

/** Read how much of the map the floating parts cover: [data-ov=top] and [data-ov=bottom] inside `host`.
 *  `reserve` = the text box height (CSS px) the camera always keeps free; a taller box only lifts the camera when needed. */
function measure(v, cv, host, reserve) {
  const r = cv.getBoundingClientRect(), k = T / v.px;
  const over = e => { const q = e && e.getBoundingClientRect(); return q && q.left < r.right - 1 && q.right > r.left + 1 ? e : null; }; // beside the map (phone on its side) covers nothing
  const a = over(host.querySelector('[data-ov=top]')), b = over(host.querySelector('[data-ov=bottom]'));
  v.top = a ? Math.max(0, a.getBoundingClientRect().bottom - r.top) * k : 0;
  const d = b && b.getBoundingClientRect();
  v.cover = d ? Math.max(0, r.bottom - d.top) * k : 0;
  v.baseTo = d ? Math.min(v.cover, (Math.max(0, r.bottom - d.bottom) + reserve) * k) : 0;
}

/** Keep the view fitted while the screen or the floating parts change size. onFit(ctx) gets the new context. Returns stop(). */
export function watchView(v, cv, host, onFit, reserve = 150) {
  v.snap = true;
  const fit = () => { if (!cv.isConnected) return; const c = fitView(v, cv); measure(v, cv, host, reserve); onFit(c); };
  const ro = new ResizeObserver(fit);
  ro.observe(cv); ro.observe(host); host.querySelectorAll('[data-ov]').forEach(e => ro.observe(e));
  fit();
  return () => ro.disconnect();
}

/** Point the camera at the player (fx,fy in tiles) on a cols×rows map; k = canvas pixels per logical pixel. */
export function aim(v, cols, rows, fx, fy, k) {
  const now = performance.now(), e = v.snap ? 1 : Math.min(1, (now - v.at) / 180), mw = cols * T, mh = rows * T, pad = 8;
  v.at = now; v.snap = false;
  v.bottom += (v.baseTo - v.bottom) * e;
  const free = v.H - v.top - v.bottom; // the part of the map nothing floats over
  const x = v.W >= mw ? (mw - v.W) / 2 : Math.max(0, Math.min(mw - v.W, fx * T + 8 - v.W / 2));
  const y = free >= mh + pad ? -v.top - (free - mh) / 2 : Math.max(-v.top - pad, Math.min(mh - v.H + v.bottom, fy * T + 8 - v.top - free / 2));
  const under = Math.max(0, fy * T + 34 - y - (v.H - v.cover)); // the player and the tile in front of them stay above the text box
  v.lift += (under - v.lift) * e;
  v.x = Math.round(x * k) / k; v.y = Math.round((y + v.lift) * k) / k;
}

/** The tile under a click or tap. */
export function tileAt(v, cv, e) {
  const r = cv.getBoundingClientRect();
  return [Math.floor(((e.clientX - r.left) / r.width * v.W + v.x) / T), Math.floor(((e.clientY - r.top) / r.height * v.H + v.y) / T)];
}
/** Screen position of the middle of a tile (used by the tests to tap it). */
export function tileToScreen(v, cv, x, y) {
  const r = cv.getBoundingClientRect();
  return [r.left + (x * T + 8 - v.x) / v.W * r.width, r.top + (y * T + 8 - v.y) / v.H * r.height];
}

/* ---------- the countryside around the map (scenery only: nobody can walk there) ---------- */
const TREEV = [0, 2, 3, 0, 2, 1];
const hash = (x, y) => { let h = Math.imul(x + 911, 374761393) ^ Math.imul(y + 577, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
let strips = {};
const strip = vert => strips[vert] || (strips[vert] = vert ? buildGround(3, 8, x => x === 1, {}) : buildGround(8, 3, (x, y) => y === 1, {}));
export function flushView() { strips = {}; }

/** Grass everywhere, the map's own ground on top, and `roads` ({x,y,edge}) that run on past the edge of the map. */
export function drawGround(c, v, ground, cols, rows, roads = []) {
  c.save(); c.scale(.5, .5); c.fillStyle = c.createPattern(grassTile().cv, 'repeat'); c.fillRect(v.x * 2, v.y * 2, v.W * 2, v.H * 2); c.restore();
  const x0 = Math.max(0, v.x), y0 = Math.max(0, v.y), w = Math.min(cols * T, v.x + v.W) - x0, h = Math.min(rows * T, v.y + v.H) - y0;
  if (w > 0 && h > 0) c.drawImage(ground, x0 * 2, y0 * 2, w * 2, h * 2, x0, y0, w, h);
  const L = 8 * T;
  for (const r of roads) {
    if (r.edge === 'E') for (let x = cols * T; x < v.x + v.W; x += L) c.drawImage(strip(0), x, (r.y - 1) * T, L, 3 * T);
    else if (r.edge === 'W') for (let x = -L; x + L > v.x; x -= L) c.drawImage(strip(0), x, (r.y - 1) * T, L, 3 * T);
    else if (r.edge === 'S') for (let y = rows * T; y < v.y + v.H; y += L) c.drawImage(strip(1), (r.x - 1) * T, y, 3 * T, L);
    else for (let y = -L; y + L > v.y; y -= L) c.drawImage(strip(1), (r.x - 1) * T, y, 3 * T, L);
  }
}
/** Forest around the map, handed to the caller's depth sorting through put(feetY, draw). */
export function putForest(c, v, cols, rows, roads, put) {
  const x0 = Math.floor(v.x / T) - 1, x1 = Math.floor((v.x + v.W) / T) + 1, y0 = Math.floor(v.y / T) - 1, y1 = Math.floor((v.y + v.H) / T) + 1;
  const onRoad = (x, y) => roads.some(r => r.edge === 'E' ? x >= cols && Math.abs(y - r.y) < 2 : r.edge === 'W' ? x < 0 && Math.abs(y - r.y) < 2 : r.edge === 'S' ? y >= rows && Math.abs(x - r.x) < 2 : y < 0 && Math.abs(x - r.x) < 2);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (x >= 0 && y >= 0 && x < cols && y < rows) { x = cols - 1; continue; } // inside the map: jump to its right edge
    const h = hash(x, y), n = h % 100; if (n >= 84 || onRoad(x, y)) continue; // a few open spots, so it reads as woods and not a wall
    const X = x * T + (h >>> 8) % 5 - 2, Y = y * T + (h >>> 12) % 4 - 1, bush = n >= 76, s = bush ? hedgeSprite((h >>> 16) % 6) : treeSprite(TREEV[(h >>> 16) % 6]);
    put(Y + 15, () => blit(c, s, X, Y - (bush ? 3 : 5)));
  }
}
