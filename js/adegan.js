// adegan.js — directing the story scenes (Ricky, 2026-12-29: "more cinematic"). Every line gets a camera and a reaction by itself;
// a story step can add its own directions (content/cerita/<no>.json, js/prolog.js):
//   gerak: [{ s: who ('kamu' = the player), ke: [u,v] walk there, dari: [u,v] come from there, cepat: 1 run, a: reaction,
//             dgn: pose or thing in the hands ('lampu','buku','doa','tunduk'; stays until the place changes, '' = put away), lihat: who or [u,v], t: wait ms }]
//   sorot: who, [u,v] or 'padi' (what the camera looks at)   dekat: how close (1 = normal … 1.5)
// Where everybody stands is worked out from the start of the scene, so stepping back and forth always gives the same picture.
/** where everyone stands before and after step k; from = the step that opened this scene */
export function blok(base, L, from, k) { const pos = { ...base.pemain, kamu: base.aku }, tangan = {}; let before = { ...pos };
  for (let q = from; q <= k; q++) { if (q === k) before = { ...pos }; (L[q].gerak || []).forEach(m => { if (m.ke) pos[m.s] = m.ke; if (m.dgn !== undefined) tangan[m.s] = m.dgn; }); }
  return { before, after: pos, tangan }; }

/** the reaction that fits a line when the step names none: [reaction, pose] */
export function otomatis(rasa, teks = '') {
  if (/^(Ya Allah|Inn[āa] lill)/.test(teks)) return ['', 'doa']; const tanya = /\?\s*$/.test(teks), seru = /!/.test(teks);
  if (rasa === 'khas') return [seru ? 'seru' : tanya ? 'tanya' : 'keringat', '']; if (rasa === 'sedih') return [tanya ? 'tanya' : 'diam', ''];
  if (rasa === 'senang') return [/terima kasih|maaf|bersama|sayang|hadiah|teman/i.test(teks) ? 'hati' : 'kilau', '']; return [tanya ? 'tanya' : seru ? 'ide' : '', '']; }

/** which reactions make somebody jump (how often, how high) or tremble */
export const LOMPAT = { lompat: [2, 24], seru: [1, 24], kaget: [1, 34], kilau: [2, 13], hati: [1, 11], ide: [1, 15], marah: [2, 15], angguk: [2, 5] }, GETAR = { getar: 1, marah: 1 };
/** height above the ground (scene pixels) and shake to the side, `age` ms after the reaction began */
export function gerakan(k, age) { if (!k || age < 0) return [0, 0]; const j = LOMPAT[k], T = 300; let up = 0; if (j && age < T * j[0]) { const f = age % T / T; up = 4 * f * (1 - f) * j[1] * (age < T ? 1 : .6); } return [up, GETAR[k] && age < 900 ? Math.sin(age / 22) * 2.4 : k === 'geleng' && age < 800 ? Math.sin(age / 65) * 3 : 0]; }

const LAMA = 2100, BALON = { seru: '!!', kaget: '!!!', ide: '!', tanya: '?', diam: '…' };
/** the sign beside a head: a balloon with a mark, or a heart, sparkles, a drop of sweat, a cross vein */
export function tanda(g, X, Y, k, age) {
  if (!k || age < 0 || age > LAMA) return; const p = Math.min(1, age / 170), pop = p < 1 ? 1.25 * p : 1 + .25 * Math.max(0, 1 - (age - 170) / 130), a = Math.min(1, (LAMA - age) / 250); g.save(); g.globalAlpha = a; g.lineJoin = g.lineCap = 'round';
  if (BALON[k]) { const m = BALON[k], w = m === '!!!' ? 58 : m === '!!' ? 50 : m === '…' ? 54 : 42, red = m[0] === '!'; g.translate(X + 30, Y - 6); g.scale(pop, pop); g.beginPath(); g.roundRect(-w / 2, -44, w, 40, 17); g.moveTo(-10, -6); g.lineTo(-17, 8); g.lineTo(2, -5); g.strokeStyle = '#3b2218'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fffaf0'; g.fill();
    if (m === '…') { g.fillStyle = '#6b5a4c'; for (let i = 0; i < 3; i++) if (age > 170 + i * 200) { g.beginPath(); g.arc(-13 + i * 13, -23, 4.2, 0, 7); g.fill(); } } else { g.fillStyle = red ? '#d23f31' : '#2f79c2'; g.font = '700 33px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, 0, -22); } }
  else if (k === 'hati') for (let i = 0; i < 2; i++) { const q = age - i * 260; if (q < 0) continue; g.save(); g.translate(X + 26 + i * 22 + Math.sin(q / 260) * 4, Y - 6 - q / 38 - i * 6); const s = Math.min(1, q / 200) * (i ? .72 : 1); g.scale(s, s); g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-24, -6, -11, -24, 0, -11); g.bezierCurveTo(11, -24, 24, -6, 0, 10); g.strokeStyle = '#3b2218'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#ee5a6f'; g.fill(); g.restore(); }
  else if (k === 'kilau' || k === 'lompat') [[-36, 4, 0], [36, -4, 140], [22, -30, 280]].forEach(([x, y, d]) => { const q = age - d; if (q < 0) return; const s = 11 * Math.abs(Math.sin(Math.min(q, 1500) / 1500 * Math.PI * 1.5)) + .1; g.beginPath(); g.moveTo(X + x, Y + y - s); g.quadraticCurveTo(X + x, Y + y, X + x + s, Y + y); g.quadraticCurveTo(X + x, Y + y, X + x, Y + y + s); g.quadraticCurveTo(X + x, Y + y, X + x - s, Y + y); g.quadraticCurveTo(X + x, Y + y, X + x, Y + y - s); g.strokeStyle = '#8a5a12'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#ffe37a'; g.fill(); });
  else if (k === 'keringat' || k === 'getar') { const y = Y + 14 + (age % 1000) / 1000 * 16; g.beginPath(); g.moveTo(X + 31, y - 14); g.bezierCurveTo(X + 41, y, X + 37, y + 7, X + 31, y + 7); g.bezierCurveTo(X + 25, y + 7, X + 21, y, X + 31, y - 14); g.strokeStyle = '#2f5f8f'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#9ad6ff'; g.fill(); }
  else if (k === 'marah') { g.translate(X + 30, Y - 4); g.scale(pop, pop); for (const [c, w] of [['#3b2218', 9], ['#e2483b', 4.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 4; i++) { const r = i * Math.PI / 2, co = Math.cos(r), si = Math.sin(r), pt = (x, y) => [x * co - y * si, x * si + y * co]; g.moveTo(...pt(4, 14)); g.quadraticCurveTo(...pt(4, 4), ...pt(14, 4)); } g.stroke(); } }
  g.restore(); }
