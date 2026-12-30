// sprite.js — the walking people of the village: little 3D figures, turned to any direction and seen from the same angle and
// in the same light as the painted places (img/world). A figure is a list of round solids (ellipsoids, cones); every pixel
// looks for the nearest one, so noses, ears, hair and arms cover each other correctly from every side. Drawn in code (about
// 5 ms, then cached) because there are many people with their own skin, hair, hijab, clothes and build (js/wajah.js), and
// every figure exists with and without eyes (js/art.js eyesOff()).
import { eyesOff } from './art.js';
import { gaya, kepala, kulit, lebar, raut } from './wajah.js';
export const SW = 104, SH = 136, FOOT = 118;            // canvas size and the feet's line, in scene pixels (80 = one step)
const EL = 40 * Math.PI / 180, SI = Math.sin(EL), CO = Math.cos(EL), K = 74, SS = 3;      // SS: pixels drawn per scene pixel (the canvas keeps 2)
const cache = new Map(), rgbs = new Map();
const rgb = h => { let c = rgbs.get(h); if (!c) { const n = parseInt(h.slice(1), 16); c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(v => v ** 2.2); rgbs.set(h, c); } return c; };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, G = (x, s) => Math.exp(-x * x / (2 * s * s));

/** Arms and the thing in the hands. bawa/tuang: watering can level/tilted (B = the big golden one); ciduk/lempar: a ladle
 *  dipped/flung; ember/ayunL,ayunR/buang: a bucket held, swung, emptied; sorak: arms up; lap: wiping the brow. In the stories
 *  (js/adegan.js): lampu, buku, doa (hands raised in prayer), tunduk (head down), tidur. */
function armsAndTool(pose, up, add, arm) {
  const both = (x, y, z) => { arm(-1, [-x, y + up, z]); arm(1, [x, y + up, z]); }, wood = '#8a5a34';
  if (/^(bawa|tuang)/.test(pose)) { const big = pose.endsWith('B'), k = big ? 1.28 : 1, c = big ? '#F0B52E' : '#7FA6BC', tip = pose.startsWith('tuang'), y = (tip ? .6 : .5) + up, d = tip ? [-.22, .97] : [.5, .86];
    both(.13 * k, y + .05, .27); add([0, y, .36], [.115 * k, .115 * k, .115 * k], c, { cone: .85, g: 'alat' }); add([0, y + .11 * k, .36], [.085 * k, .02, .085 * k], big ? '#8a6418' : '#48616e');
    for (let i = 0; i < 7; i++) { const l = .1 + i * .028; add([0, y - .01 + d[0] * l * k, .36 + d[1] * l * k], [.026, .026, .028], c, { g: 'alat', k: .02 }); } add([0, y - .01 + d[0] * .28 * k, .36 + d[1] * .28 * k], [.055 * k, .045 * k, .03], c); }
  else if (pose === 'ciduk' || pose === 'lempar') { const h = pose === 'ciduk' ? [.14, .36 + up, .32] : [.12, .8 + up, .4]; arm(-1, [-.27, .44 + up, .06]); arm(1, h); add([h[0], h[1] - .02, h[2] + .1], [.02, .02, .09], wood); add([h[0], h[1] - .04, h[2] + .2], [.08, .06, .08], '#B07A45'); if (pose === 'ciduk') add([h[0], h[1], h[2] + .2], [.055, .03, .055], '#5FB4F0'); }
  else if (/^(ember|ayun[LR]|buang)$/.test(pose)) { const sw = pose === 'ayunR' ? 1 : pose === 'ayunL' ? -1 : 0, [y, z, x] = pose === 'ember' ? [.44, .36, 0] : sw ? [.48, .02, .36 * sw] : [.72, .42, 0]; if (sw) { arm(-sw, [.12 * sw, y + .1 + up, .2]); arm(sw, [x - .04 * sw, y + .12 + up, z + .06]); } else both(.17, y + .04, z - .04);
    add([x, y + up, z], [.13, .13, .13], '#A9713D', { cone: 1.18, g: 'alat', paint: 'ember' }); if (pose === 'buang') add([x, y + .03 + up, z + .1], [.11, .1, .07], '#4a2f1c'); else add([x, y + .125 + up, z], [.125, .02, .125], '#5FB4F0'); }
  else if (pose === 'doa') both(.1, .7, .25);
  else if (pose === 'tunduk') both(.1, .4, .2);
  else if (pose === 'buku') { both(.15, .56, .27); add([0, .58 + up, .32], [.17, .03, .12], '#8a3f2e', { box: 1 }); add([0, .605 + up, .32], [.15, .025, .105], '#F6EBCF', { box: 1 }); }
  else if (pose === 'lampu') { arm(-1, [-.27, .44 + up, .06]); arm(1, [.24, .86 + up, .24]); add([.24, .8 + up, .28], [.03, .05, .03], '#6E4426'); add([.24, .69 + up, .28], [.075, .09, .075], '#FFD36B', { glow: 1 }); add([.24, .6 + up, .28], [.085, .03, .085], '#6E4426', { cone: .8 }); }
  else if (pose === 'tidur') both(.13, .62, .2);
  else if (pose === 'sorak') both(.42, 1.2, .04);
  else { arm(-1, [-.27, .44 + up, .06]); arm(1, [.19, 1.13 + up, .24]); }
}
/** p: [x right, y up, z to the front], r: radii, c: colour. g: solids of one group melt into each other over k; cone: top width of an
 *  upright cone instead of a ball; line: how far hair reaches down (js below); open: the opening of a scarf; paint: a pattern. */
function parts(L, f) {
  const n = raut(L), skin = kulit(L), girl = !!L.girl, hij = girl && L.hijab || null, gy = gaya(L), lb = lebar(L), [hw, hh, jw, ch, no, nk] = kepala(L), adult = !!L.face || L.hat && !L.kid || /^(m|ibu|tono|sari|kakek)/.test(n), hair = L.beard || L.beardC ? L.beardC || L.hair : L.hair || '#2B1D12', top = L.shirt || '#3A78C9';
  const [pose, st] = typeof f === 'string' ? f.split(':') : ['', f], s = +st === 1 ? 1 : +st === 3 ? -1 : 0, up = s ? .03 : 0, o = [], add = (p, r, c, k) => o.push({ p, r, c: rgb(c), ...k });
  const shoe = girl ? '#6b4430' : '#4a3222', ln = (a, b, r0, r1, c, k, m = 8) => { for (let i = 0; i < m; i++) { const t = i / (m - 1), r = r0 + (r1 - r0) * t; add(a.map((v, j) => v + (b[j] - v) * t), [r, r, r], c, k); } };
  for (const q of [-1, 1]) { const z = q * s * .13, y = z > 0 ? .02 : 0; add([q * .095, .045 + y, z + .045], [.078, .05, .125], shoe, { g: 'kaki' + q, k: .03 }); if (!girl) ln([q * .085 * lb, .36 + up, 0], [q * .095, .1 + y, z], .1 * (.6 + .4 * lb), .078, L.pants || '#2B4C7E', { g: 'celana', k: .035 }, 8); else add([q * .095, .1 + y, z], [.055, .08, .055], skin); }
  if (girl) add([0, .26 + up, 0], [.27 * lb, .19, .235 * lb], L.skirt || (hij ? L.pants : null) || top, { cone: .66, g: L.skirt || !hij ? 'baju' : 'rok', k: .04, paint: 'lipit' });
  add([0, .55 + up, 0], [.195 * lb, .2, .155 * lb], top, { g: 'baju', k: .06, paint: 'baju' }); add([0, .43 + up, .01], [.19 * lb, .13, .16 * lb], top, { g: 'baju', k: .06, paint: 'baju' }); add([0, .68 + up, 0], [.165 * (.4 + .6 * lb), .075, .12], top, { g: 'baju', k: .06, paint: 'baju' });
  const arm = (q, h) => { const a = [q * .175 * lb, .665 + up, 0], e = [(a[0] + h[0]) / 2 + q * .035, (a[1] + h[1]) / 2 - .025, (a[2] + h[2]) / 2 - .02], k = { g: 'lengan' + q, k: .03 }; ln(a, e, .073, .066, top, k); ln(e, h.map((v, i) => e[i] + (v - e[i]) * .82), .064, .056, top, k); add(h, [.05, .055, .05], skin, { g: 'tangan' + q, k: .02 }); add([h[0] - q * .035, h[1] + .015, h[2] + .02], [.02, .032, .022], skin, { g: 'tangan' + q, k: .02 }); };
  if (pose) armsAndTool(pose, up, add, arm); else for (const q of [-1, 1]) { const z = -q * s * .14; arm(q, [q * .255 * (.5 + .5 * lb), .4 + up, z + .03]); }
  if (L.sash) add([0, .5 + up, .01], [.205 * lb, .045, .172 * lb], L.sash);
  if (L.tas) add([.235 * lb, .33 + up, .02], [.042, .075, .085], '#9A6238', { box: 1, paint: 'tas' });
  // head
  const dn = pose === 'tunduk' ? 1 : 0, hy = 1.035 - dn * .06 + up, hz = dn * .06, H = (p, r, c, k) => add([p[0], p[1] + hy, p[2] + hz], r, c, k), S = { g: 'kulit', k: .05, paint: 'wajah' }, W = .27 * hw, T = .262 * hh, jy = -.105 - ch;
  add([0, .77 + up, -.01], [.085 * nk, .1, .08 * nk], skin, { g: 'kulit', k: .03 });
  H([0, .015, 0], [W, T, .262], skin, S); H([0, jy, .02], [.212 * jw, .165 + ch * .6, .212], skin, S); for (const q of [-1, 1]) H([q * .115 * jw, -.095, .125], [.1, .09, .1], skin, S);
  H([0, -.035, .25], [.034 * (.6 + .4 * no), .03 * (.5 + .5 * no), .022 + .016 * no], skin, { g: 'kulit', k: .022, paint: 'hidung' });
  if (!hij && gy !== 'bob' && gy !== 'panjang') for (const q of [-1, 1]) { const e = n === 'kakek' || n === 'b3' ? 1.2 : 1; H([q * (W + .012), -.03, -.01], [.036, .066 * e, .046 * e], skin, { g: 'kuping', k: .01, paint: 'kuping' }); }
  if (hij) { H([0, .02, -.03], [W + .05, T + .05, .29], hij, { g: 'kain', k: .05, open: [W * .74, T * .86, .0], paint: 'kain' }); H([0, jy - .02, -.01], [.225 * jw + .035, .19 + ch, .245], hij, { g: 'kain', k: .06, open: [W * .74 * (.4 + .6 * jw), T * .95, -(jy - .02) + .0], paint: 'kain' });
    add([0, .6 + up, .005], [.29 * Math.max(.95, lb), .225, .24 * Math.max(.95, lb)], hij, { cone: .42, g: 'kain', k: .05, paint: 'lipit' }); add([0, .76 + up, .01], [.16 * (.5 + .5 * nk), .07, .15], hij, { g: 'kain', k: .05, paint: 'kain' }); }
  else { const st2 = L.style | 0, buzz = !girl && (st2 === 3 || /^b3/.test(n) || n === 'kakek'), h = { g: 'rambut', k: .03, paint: buzz ? 'cepak' : 'rambut' }, curly = !girl && st2 === 2, hat = L.hat || L.peci; const thick = buzz ? .012 : hat ? .02 : .042;
    H([0, .025, -.012], [W + thick, T + thick, .262 + thick], hair, { ...h, line: buzz ? 'cepak' : girl ? (gy === 'ekor' || gy === 'cepol' ? 'ikat' : 'poni') : st2 === 1 ? 'poni' : 'pendek' });
    if (curly && !hat) for (let i = 0; i < 26; i++) { const a = i * 2.4, t = .12 + i / 26 * 1.25, w = Math.sin(t); const x = Math.sin(a) * w, z = Math.cos(a) * w; if (z > .55 && Math.cos(t) < .55) continue; H([x * (W + .03), Math.cos(t) * (T + .035) + .02, z * .28 - .015], [.062, .06, .062], hair, { g: 'ikal', k: .012, paint: 'rambut' }); }
    if (!girl && !hat && !curly && !buzz) { if (n === 'rafa') for (let i = 0; i < 9; i++) H([-.16 + i * .042, .21 + .05 * Math.sin(i * .42 + .5) - (i > 6 ? .03 : 0), .13 - (i % 3) * .06], [.07, .055, .085], hair, h); else for (let i = 0; i < 4; i++) H([-.1 + i * .07, .245 - Math.abs(i - 1.5) * .012, .05 - (i % 2) * .08], [.09, .05, .11], hair, h); }
    const pt = L.pita || '#E56B8A', bow = (x, y, z, k = 1) => { for (const q of [-1, 1]) H([x + q * .045 * k, y + .008, z], [.046 * k, .034 * k, .024 * k], pt, { g: 'pita' + x, k: .008 }); H([x, y, z + .012], [.018 * k, .02 * k, .02 * k], pt); }, tail = (pts, r, m = 7) => { for (let i = 0; i < m; i++) { const t = i / (m - 1) * (pts.length - 1), j = Math.min(pts.length - 2, t | 0), u = t - j, R = r * (i === m - 1 ? .5 : 1 - .25 * i / m); H(pts[j].map((v, k) => v + (pts[j + 1][k] - v) * u), [R, R * 1.15, R], hair, { g: 'ekor' + pts[0][0], k: .03, paint: 'helai' }); } };
    if (gy === 'kuncir') for (const q of [-1, 1]) { tail([[q * (W + .05), .05, -.03], [q * (W + .1), -.06, -.02], [q * (W + .07), -.2, 0]], .068); bow(q * (W + .045), .075, .02, .9); }
    if (gy === 'panjang') { for (const q of [-1, 1]) tail([[q * (W + .0), 0, -.03], [q * (W + .025), -.17, -.03], [q * (W + .0), -.38, -.02]], .068, 8); H([0, -.12, -.16], [W + .02, .3, .13], hair, { g: 'rambut', k: .05, paint: 'helai' }); }
    if (gy === 'bob') { for (const q of [-1, 1]) tail([[q * (W + .0), .02, .02], [q * (W + .035), -.09, .03], [q * (W - .0), -.18, .05]], .074, 6); H([0, -.07, -.12], [W + .035, .17, .16], hair, { g: 'rambut', k: .05, paint: 'helai' }); bow(.13, .235, .17); }
    if (gy === 'ekor') { tail([[.03, .24, -.17], [.05, .27, -.31], [.07, .08, -.4], [.08, -.16, -.36]], .072, 11); bow(.03, .3, -.17, 1.15); }
    if (gy === 'cepol') for (const q of [-1, 1]) { H([q * .165, .27, -.03], [.092, .085, .092], hair, { g: 'cepol' + q, paint: 'cepol' }); bow(q * .165, .2, .1, .85); }
    if (gy === 'kepang') for (const q of [-1, 1]) { for (let i = 0; i < 7; i++) H([q * (W + .03 + .01 * Math.sin(i)) + (i % 2 ? .012 : -.012), -.08 - i * .05, .0 + i * .022], [.045 - i * .0025, .036, .042], hair, { g: 'kepang' + q + i % 2, k: .005, paint: 'helai' }); bow(q * (W + .035), -.435, .16, .8); H([q * (W + .035), -.49, .145], [.026, .045, .026], hair); }
    if (L.bando) { for (let i = 0; i <= 40; i++) { const a = -1.45 + i * .0725; H([Math.sin(a) * (W + .047), .025 + Math.cos(a) * (T + .048), .045], [.018, .018, .03], L.bando, { g: 'bando', k: .02 }); } H([.13, .255, .1], [.034, .034, .03], '#FFF6EA'); H([.135, .265, .125], [.014, .014, .014], '#F3B63D'); } }
  if (n === 'kakek' || L.beard || L.beardC) { const c = L.beardC || '#F2F2F2'; for (let i = 0; i < 9; i++) { const a = -1.15 + i * .2875, w = Math.cos(a); H([Math.sin(a) * .2 * jw, -.15 - w * .05, .02 + w * .19], [.055, .07 + w * .05, .05], c, { g: 'jenggot', k: .04, paint: 'helai' }); } H([0, -.29, .17], [.075, .12, .055], c, { g: 'jenggot', k: .05, paint: 'helai' }); for (const q of [-1, 1]) H([q * .055, -.083, .262], [.06, .02, .022], c, { g: 'kumis', k: .01 }); }
  if (L.moustache || n === 'mp3') for (const q of [-1, 1]) for (let i = 0; i < 4; i++) H([q * (.018 + i * .028), -.082 - (i === 3 ? -.012 : i * .003), .272 - i * i * .004], [.022, .016 - i * .002, .016], L.hair || '#2B1D12', { g: 'kumis', k: .008 });
  if (L.peci || L.hat && !/^#(E8C15A|dfb95e|E8C069)/i.test(L.hat)) { const c = L.hat || '#23232C'; if (n === 'tono' || n === 'mt') { H([0, .19, -.015], [W + .045, .17, .3], c, { g: 'topi', k: .02, half: 1, paint: n === 'tono' ? 'batik' : '' }); H([0, .16, -.01], [W + .06, .032, .318], c, { dark: .7 }); if (n === 'mt') H([0, .15, .22], [.2, .018, .16], c, { dark: .8 }); } else H([0, .235, -.02], [W + .022, .095, .272], c, { cone: .93, paint: 'peci' }); }
  else if (L.hat && L.cone !== false) { H([0, .3, -.05], [.41, .14, .41], L.hat, { cone: .02, paint: 'caping', shade: 1 }); }
  return { o, hy, hz, W, T, n, adult, girl, mask: L.mask, hair: rgb(L.hair || '#2B1D12'), skin: rgb(skin), top: rgb(top), L, pose, eye: kepala(L)[6], jw };
}
const LINE = { pendek: a => a < .75 ? .6 : a < 1.2 ? .6 - (a - .75) * 1.37 : a < 1.75 ? -.02 : -.02 - Math.min(1, (a - 1.75) / .7) * .5, poni: a => a < .8 ? .47 + .05 * Math.sin(a * 17) : a < 1.25 ? .47 - (a - .8) * 1.2 : a < 1.75 ? -.07 : -.07 - Math.min(1, (a - 1.75) / .7) * .48, ikat: a => a < .9 ? .6 - .05 * Math.cos(a * 4) : a < 1.4 ? .6 - (a - .9) * 1.1 : .05 - Math.min(1, (a - 1.4) / .8) * .5, cepak: a => a < .7 ? .64 : a < 1.2 ? .64 - (a - .7) * 1.28 : a < 1.75 ? 0 : -Math.min(1, (a - 1.75) / .7) * .42 };
/** patterns: x,y,z on the figure (metres), u the unit point on the solid */
function paint(kind, c, x, y, z, u, M) {
  const L = M.L; if (kind === 'rambut' || kind === 'helai' || kind === 'cepol') { const a = kind === 'rambut' ? Math.atan2(u[0], u[2] + .25) * 13 + u[1] * 3 : kind === 'cepol' ? Math.atan2(u[1], u[0]) * 2 + Math.hypot(u[0], u[1]) * 11 : (x - z * .4) * 95 + y * 8; const s = .5 + .32 * Math.sin(a * 1.7) + .18 * Math.sin(a * 4.3 + 1), hi = kind === 'rambut' ? G(u[1] - .62 - .05 * Math.sin(a), .1) * .5 * Math.max(0, .4 + u[2] - u[0] * .5) : 0; return c.map((v, i) => v * (.72 + .56 * s) + (.05 + [.10, .085, .07][i]) * hi); }
  if (kind === 'cepak') { const s = Math.sin(x * 310) * Math.sin(y * 290 + z * 270); return dim(c, .95 + .22 * s); }
  if (kind === 'kain') return dim(c, 1 + .1 * Math.sin(Math.atan2(u[0], u[1] + .2) * 5 + u[2] * 9)); if (kind === 'lipit') return dim(c, 1 + .13 * Math.sin(Math.atan2(u[0], u[2]) * 9 + y * 6) * sm(.9, -.6, u[1]) - (u[1] < -.86 && u[1] > -.93 ? .22 : 0));
  if (kind === 'peci') return dim(c, u[1] < -.72 ? 1.5 : 1); if (kind === 'caping') { const r = Math.hypot(u[0], u[2]), a = Math.atan2(u[0], u[2]); return dim(c, .92 + .16 * Math.sin(a * 24) * Math.sin(r * 34) - (r > .95 ? .4 : 0)); } if (kind === 'ember') return dim(c, (Math.abs(Math.abs(u[1]) - .6) < .1 ? .45 : 1) * (.9 + .12 * Math.sin(Math.atan2(u[0], u[2]) * 12))); if (kind === 'tas') return dim(c, u[1] > .1 && u[1] < .2 ? .5 : u[1] >= .2 ? .85 : 1);
  if (kind === 'batik') { const a = Math.atan2(x, z) * 5, b = y * 22, q = Math.hypot(a - Math.round(a), b - Math.round(b)); return q < .28 ? mixc(c, rgb('#E8BE62'), .85) : c; }
  if (kind === 'baju') { if (L.tas) { const t = x * .69 + (y - .56) * .72; if (Math.abs(t) < .02) return dim(rgb('#9A6238'), Math.abs(t) > .015 ? .6 : 1); } const front = z > .02;
    if (front && L.sulam) { const ax = Math.abs(x); if (ax < .052) { const b = ((y * 21) % 1 + 1) % 1 - .5, m = Math.abs(ax - .026) * 34 + Math.abs(b) * 1.5; return ax > .044 || m < .42 ? rgb(L.sulam) : dim(c, .72); } } else if (front && !M.girl) { if (Math.abs(x) < .005) return dim(c, .6); if (Math.abs(x - .018) < .009 && Math.abs(((y * 11) % 1 + 1) % 1 - .5) < .1) return rgb('#EFE6D0'); }
    if (M.n === 'tono' || M.n === 'sari') { const a = Math.atan2(x, z) * 3.6, b = y * 13, i = Math.round(a), j = Math.round(b), q = Math.hypot(a - i, b - j); if ((i + j) % 2 === 0 && q < .3) return q < .11 ? rgb('#FFF0C0') : dim(c, .42); } return c; }
  return c; }
/** the face, painted on the head: X right, Y up from the head's middle, both as parts of its size */
function face(c, X, Y, z, M, ne, shut) {
  if (z < .02) return c; const ax = Math.abs(X), s = X < 0 ? -1 : 1, e = M.eye, sad = M.pose === 'tunduk' || M.pose === 'doa'; const kid = !M.adult;
  c = mixc(c, rgb('#D8503E'), (kid ? .34 : .18) * G(ax - .56, .16) * G(Y + .24, .11));
  if (M.mask) { if (Math.abs(Y - .1) < .24) c = rgb('#1b1b22'); }
  const ey = .08, ex = .38, w = .2 * e, h = .262 * e, dx = (X - s * ex) / w, dy = (Y - ey) / h, r = Math.hypot(dx, dy);
  if (!ne) { if (shut || sad) { const t = Math.abs(dy + .1 + .35 * (1 - dx * dx) * (shut ? 1 : 1)); if (Math.abs(dx) < 1 && t < .17) c = rgb('#2b1a12'); }
    else if (r < 1.18) { if (r < 1.06 && dy > .62 || r > 1 && dy > .2) c = dy < .8 || r > 1.06 ? rgb('#3a251a') : dim(c, .86); else if (r > 1) c = dim(c, .8); else if (r <= 1) { c = rgb('#FFFBF4'); const ix = dx + s * .06, q = Math.hypot(ix * .95, dy * .74 + .06); if (q < .62) c = q < .27 ? rgb('#1c0f09') : q > .55 ? rgb('#5a3018') : mixc(rgb('#8a4f28'), rgb('#cf8a4c'), sm(.1, -.5, dy)); if (Math.hypot(ix + .2, (dy - .26) * 1.1) < .19) c = [1.2, 1.2, 1.2]; if (dy > .5) c = dim(c, .85); } }
    if (M.girl && !M.adult && s * dx > .75 && s * dx < 1.55 && Math.abs(dy - .35 - (s * dx - .75) * .65) < .13) c = rgb('#2b1a12'); }
  const by = ey + h * 1.36 + (M.adult ? .0 : .015) + .05 * Math.cos((ax - ex) * 7) + (.36 - ax) * .16 - (sad ? (ax - .3) * .3 : 0), bw = (M.girl ? .022 : .036) * (1 - .5 * sm(.3, .56, ax)); if (ax > .2 && ax < .57 && Math.abs(Y - by) < bw && !M.mask) c = mixc(M.hair, c, .1);
  if (!M.L.moustache && M.n !== 'mp3' && M.n !== 'kakek') { const my = -.44 + (sad ? -.8 : 1.9) * X * X, d = Math.abs(Y - my); if (ax < .2 && d < .024) c = mixc(c, rgb('#6E241C'), .9); else if (ax < .1 && Y < my && Y > my - .075) c = mixc(c, rgb('#C8574A'), .4); }
  if (M.n === 'kakek' || M.n === 'sari') { if (Math.abs(Y - .52 - X * X * .1) < .012 && ax < .4) c = dim(c, .78); if (Math.abs(ax - .3 - (-.2 - Y) * .3) < .014 && Y < -.22 && Y > -.46) c = dim(c, .75); }
  return c; }
const UV = [0, 0, 0], WS = [.28, .13, .09], WC = [.06, .06, .06], KEY = [1.34, 1.2, .98], SKY = [.62, .68, .78], BNC = [.08, .064, .04];
const LIGHT = (() => { const v = [-.62, .62, .55], l = Math.hypot(...v); return v.map(x => x / l); })();   // screen right, up, to the viewer
/** a new frame of the village: there is time for a few new figures again */
export const giliran = () => { turn = performance.now(); spent = 0; };
/** sabar: when this frame has made enough new figures already, null instead of making one more */
/** dir: angle in the ground plane the figure faces, 0..7 (0 = towards the viewer, then clockwise seen from above: 2 = screen left, 4 = away, 6 = screen right) */
export function person(L, dir = 0, f = 0, sabar = false) {
  const ne = eyesOff(), key = JSON.stringify(L) + dir + '|' + f + (ne ? 'n' : ''); let cv = cache.get(key); if (cv) return cv; const t0 = performance.now(), who = JSON.stringify(L) + (ne ? 'n' : ''); if (!sabar && t0 - turn > 12) { turn = t0; spent = 0; }
  const near = last.get(who); if (near && near.f === String(f).split(':')[0].replace(/\d/, '') && spent > 7) { soon(); return near.cv; } if (sabar && !near && spent > 7) return null; if (cache.size > 420) { cache.clear(); last.clear(); }
  const a = dir * Math.PI / 4, sa = Math.sin(a), ca = Math.cos(a), M = parts(L, f), W = SW * SS, H = SH * SS, k = K * SS, N = W * H, D = new Float32Array(N).fill(-9), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N), C = new Float32Array(N * 3), GR = new Int16Array(N), FL = new Uint8Array(N);
  // the picture's axes on the figure: right, up, towards the viewer
  const R = [ca, 0, -sa], V = [CO * sa, SI, CO * ca], U = [-SI * sa, CO, -SI * ca], groups = new Map(), shut = String(f).startsWith('tidur');
  const LF = [0, 1, 2].map(i => R[i] * LIGHT[0] + U[i] * LIGHT[1] + V[i] * LIGHT[2]), casters = M.o.filter(e => e.paint === 'wajah' && e.r[0] > .15 || e.shade || e.g === 'kain' && e.open).slice(0, 4);
  M.o.forEach((e, i) => { e.id = i; e.z = e.p[0] * V[0] + e.p[1] * V[1] + e.p[2] * V[2]; }); M.o.sort((a, b) => b.z - a.z);
  for (const e of M.o) { const { p, r } = e, cone = e.cone !== undefined, gi = e.g ? groups.get(e.g) || (groups.set(e.g, groups.size + 1), groups.size) : groups.size + 200 + e.id, kk = e.k || .001;
    const cx = p[0] * R[0] + p[2] * R[2], cy = p[1] * U[1] + p[0] * U[0] + p[2] * U[2], cz = p[0] * V[0] + p[1] * V[1] + p[2] * V[2], wide = cone ? Math.max(1, e.cone) : 1, ew = Math.hypot(r[0] * R[0], r[2] * R[2]) * wide * (e.box ? 1.3 : 1), eh = cone || e.box ? r[1] * CO + Math.hypot(r[0] * U[0], r[2] * U[2]) * wide * (e.box ? 1.3 : 1) : Math.hypot(r[0] * U[0], r[1] * U[1], r[2] * U[2]);
    const x0 = Math.max(0, Math.floor(W / 2 + (cx - ew) * k)), x1 = Math.min(W - 1, Math.ceil(W / 2 + (cx + ew) * k)), y0 = Math.max(0, Math.floor(FOOT * SS - (cy + eh) * k)), y1 = Math.min(H - 1, Math.ceil(FOOT * SS - (cy - eh) * k));
    const v = [V[0] / r[0], V[1] / r[1], V[2] / r[2]], line = e.line && LINE[e.line], m = cone ? (e.cone - 1) / 2 : 0, base = e.dark ? dim(e.c, e.dark) : e.paint === 'hidung' ? mixc(e.c, rgb('#E0604A'), .22) : e.c, ear = e.paint === 'kuping', pat = e.paint && !ear && e.paint !== 'wajah' && e.paint !== 'hidung', fl = e.glow ? 2 : e.g === 'kulit' ? 1 : /^(tangan|kuping)/.test(e.g || '') ? 3 : /^(rambut|ekor|kepang|cepol|ikal|jenggot)/.test(e.g || '') ? 4 : 0;
    const A = cone ? v[0] * v[0] + v[2] * v[2] - m * m * v[1] * v[1] : v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
    for (let j = y0; j <= y1; j++) { const sy = (FOOT * SS - j - .5) / k - cy; for (let i = x0; i <= x1; i++) { const sx = (i + .5 - W / 2) / k - cx, ox = (sx * R[0] + sy * U[0]) / r[0], oy = sy * U[1] / r[1], oz = (sx * R[2] + sy * U[2]) / r[2]; let t = -9, nx, ny, nz;
      if (e.box) { let lo = -9, hi = 9, ax = 0; const O = [ox, oy, oz]; for (let q = 0; q < 3; q++) { if (Math.abs(v[q]) < 1e-6) { if (Math.abs(O[q]) > 1) lo = 99; continue; } const p1 = (-1 - O[q]) / v[q], p2 = (1 - O[q]) / v[q], b1 = Math.max(p1, p2); if (b1 < hi) { hi = b1; ax = q; } lo = Math.max(lo, Math.min(p1, p2)); } if (lo > hi) continue; t = hi; nx = ax === 0 ? Math.sign(v[0]) : 0; ny = ax === 1 ? 1 : 0; nz = ax === 2 ? Math.sign(v[2]) : 0; }
      else if (cone) { const w0 = 1 + m * (oy + 1), B = ox * v[0] + oz * v[2] - m * w0 * v[1], Q = ox * ox + oz * oz - w0 * w0, d = B * B - A * Q; if (d >= 0) { const s = (-B + Math.sqrt(d)) / A, yy = oy + s * v[1]; if (yy >= -1 && yy <= 1) { t = s; nx = (ox + s * v[0]) / r[0]; nz = (oz + s * v[2]) / r[2]; ny = -m * (1 + m * (yy + 1)) / r[1]; } } const s = (1 - oy) / v[1], X = ox + s * v[0], Z = oz + s * v[2]; if (X * X + Z * Z <= e.cone * e.cone && s > t) { t = s; nx = nz = 0; ny = 1; } if (t < -8) continue; }
      else { const B = ox * v[0] + oy * v[1] + oz * v[2], Q = ox * ox + oy * oy + oz * oz - 1, d = B * B - A * Q; if (d < 0) continue; t = (-B + Math.sqrt(d)) / A; nx = (ox + t * v[0]) / r[0]; ny = (oy + t * v[1]) / r[1]; nz = (oz + t * v[2]) / r[2]; }
      const n = j * W + i, z = cz + t; if (z < D[n] - kk) continue; const u0 = ox + t * v[0], u1 = oy + t * v[1], u2 = oz + t * v[2];
      if (line) { if (u1 < .75 && u1 < line(Math.abs(Math.atan2(u0, u2)))) continue; } if (e.half && u1 < -.25) continue; if (e.open && u2 > .1 && (u0 * r[0] / e.open[0]) ** 2 + ((u1 * r[1] - e.open[2]) / e.open[1]) ** 2 < 1) continue;
      const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= l; ny *= l; nz *= l; let c = base; if (pat) { UV[0] = u0; UV[1] = u1; UV[2] = u2; c = paint(e.paint, base, p[0] + u0 * r[0], p[1] + u1 * r[1], p[2] + u2 * r[2], UV, M); } else if (ear) c = mixc(c, rgb('#B4482F'), .45 * sm(.8, .3, Math.sqrt(u1 * u1 + u2 * u2)) + .08);
      if (GR[n] === gi && e.k && Math.abs(z - D[n]) < kk) { const h = .5 + .5 * (z - D[n]) / kk, g = 1 - h; NX[n] = NX[n] * g + nx * h; NY[n] = NY[n] * g + ny * h; NZ[n] = NZ[n] * g + nz * h; for (let q = 0; q < 3; q++) C[n * 3 + q] = C[n * 3 + q] * g + c[q] * h; D[n] = D[n] * g + z * h + kk * h * g; }
      else if (z > D[n]) { D[n] = z; NX[n] = nx; NY[n] = ny; NZ[n] = nz; C[n * 3] = c[0]; C[n * 3 + 1] = c[1]; C[n * 3 + 2] = c[2]; GR[n] = gi; FL[n] = fl; } } } }
  // light
  const big = document.createElement('canvas'); big.width = W; big.height = H; const g = big.getContext('2d'), im = g.createImageData(W, H), px = im.data, hx = (V[0] + LF[0]), hyy = (V[1] + LF[1]), hz = (V[2] + LF[2]), hl = 1 / Math.hypot(hx, hyy, hz);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = j * W + i, z = D[n]; if (z < -8) continue; let nx = NX[n], ny = NY[n], nz = NZ[n]; const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= l; ny *= l; nz *= l; const sx = (i + .5 - W / 2) / k, sy = (FOOT * SS - j - .5) / k, X = sx * R[0] + sy * U[0] + z * V[0], Y = sy * U[1] + z * V[1], Z = sx * R[2] + sy * U[2] + z * V[2], fl = FL[n];
    let c = [C[n * 3], C[n * 3 + 1], C[n * 3 + 2]]; if (fl === 1 && Y > M.hy - .3) c = face(c, X / M.W, (Y - M.hy) / M.T, Z - M.hz, M, ne, shut);
    const nl = nx * LF[0] + ny * LF[1] + nz * LF[2]; let lit = 1; if (nl > 0) for (const e of casters) { const o = [X + nx * .02 - e.p[0], Y + ny * .02 - e.p[1], Z + nz * .02 - e.p[2]], r = e.r; if (e.shade ? Y > e.p[1] - e.r[1] - .01 : Y > M.hy - .17) continue; const vx = LF[0] / r[0], vy = LF[1] / r[1], vz = LF[2] / r[2], qx = o[0] / r[0], qy = o[1] / r[1], qz = o[2] / r[2], A = vx * vx + vy * vy + vz * vz, B = vx * qx + vy * qy + vz * qz, Q = qx * qx + qy * qy + qz * qz - 1, d = B * B - A * Q; if (d > 0 && -B > 0) lit = Math.min(lit, 1 - .75 * sm(0, .35, d / A)); }
    const skin = fl === 1 || fl === 3, wr = skin ? WS : WC, ao = .72 + .28 * sm(-.02, .5, Y), sky = (.5 + .5 * ny) * .62 + .2, rim = Math.max(0, 1 - (nx * V[0] + ny * V[1] + nz * V[2])) ** 3 * .16, sp = Math.max(0, (nx * hx + ny * hyy + nz * hz) * hl) ** (fl === 4 ? 26 : skin ? 22 : 14) * (fl === 4 ? .1 : skin ? .05 : .02) * lit;
    for (let q = 0; q < 3; q++) { const key = Math.max(0, (nl + wr[q]) / (1 + wr[q])) * lit * KEY[q], amb = sky * SKY[q] + (1 - ny) * BNC[q]; let o = c[q] * (key + amb) * ao + sp + rim * (.25 + c[q]); if (fl === 2) o = c[q] * 1.25; o = o / (1 + .18 * o) * 1.05; px[n * 4 + q] = 255 * Math.min(1, Math.max(0, o)) ** (1 / 2.2); }
    // a thin, coloured line where one thing stands in front of another
    let e = 0; for (let w = 0; w < 8; w++) { const q = n + (w & 1 ? 1 : -1) * (w & 2 ? W : 1) * (w & 4 ? 2 : 1), d = z - (D[q] === undefined ? -9 : D[q]); if (d < -.045 && GR[q] !== GR[n]) e = Math.max(e, .5); if (D[q] < -8) e = .78; } if (e) { px[n * 4] *= 1 - e * .8; px[n * 4 + 1] *= 1 - e * .86; px[n * 4 + 2] *= 1 - e * .88; } px[n * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); cv = document.createElement('canvas'); cv.width = SW * 2; cv.height = SH * 2; const q = cv.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(big, 0, 0, SW * 2, SH * 2); cache.set(key, cv); last.set(who, { cv, f: String(f).split(':')[0].replace(/\d/, '') }); spent += performance.now() - t0; return cv;
}
/** drawing is spread over frames: when a picture had to wait, everybody who shows people may draw again */
let turn = 0, spent = 0, asked = 0; const last = new Map(), soon = () => { if (asked) return; asked = setTimeout(() => { asked = 0; window.dispatchEvent(new Event('km-orang')); }, 30); };
/** the figure's shadow on the ground; lean −1 (morning, to the right) … 1 (afternoon, to the left), 0 = midday */
export function shadow(g, lean = -.6, a = .34) { g.fillStyle = `rgba(34,48,30,${a})`; g.beginPath(); g.ellipse(SW / 2 - lean * 13, FOOT + 1 + Math.abs(lean), 21 + Math.abs(lean) * 9, 12, 0, 0, 7); g.fill(); }
export const flushPeople = () => cache.clear(); window.addEventListener('km-eyes', flushPeople);
/** 8-way direction for a step on the ground: du = to the right on screen, dv = towards the viewer */
export const dirOf = (du, dv) => ((Math.round(Math.atan2(-du, dv) / (Math.PI / 4)) % 8) + 8) % 8;
