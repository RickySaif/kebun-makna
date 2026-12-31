// wajah.js — which face (sculpture of tools/scenes/bust.js), skin, hairstyle and build a look has. The portraits (js/faces.js)
// and the walking figures (js/sprite.js) both ask here, so a person looks the same in the village and in the text box.
// A look may name its face itself (raut:'ibu2'); a look without one gets a face from its own colours, always the same one.
const hash = L => { let h = 7; for (const c of (L.shirt || '') + (L.hijab || '') + (L.hair || '') + (L.pants || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const pick = (list, L) => list[hash(L) % list.length];
const SKINS = ['#EBC09A', '#E0AE7C', '#D9A066', '#C98F60', '#B07A4E'];
export function raut(L) {
  if (L.raut) return L.raut; if (L.bust) return L.bust; if (/^#E8C15A/i.test(L.hat || '') && /^#F2F2F2/i.test(L.hair || '')) return 'kakek'; if (L.mask) return 'maling';
  const st = L.style | 0;
  if (L.girl) return L.hijab ? pick(['ibu', 'ibu2', 'ibu3'], L) : st === 3 ? 'g3' : st === 2 ? 'g2' : pick(['g0', 'g1', 'g4'], L);
  if (L.face || L.hat && !L.kid) { const h = L.hat || ''; if (!h) return 'm0'; if (/^#(E8C15A|E8C069)/i.test(h)) return 'mc'; const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return Math.max(r, g, b) - Math.min(r, g, b) < 26 ? pick(['mp', 'mp2', 'mp3'], L) : 'mt'; }
  return 'b' + st + (L.peci || L.hat ? 'p' : '');
}
export const kulit = L => L.skin || SKINS[(hash(L) >>> 4) % SKINS.length];
/** girls' hairstyles by face */
export const gaya = L => L.girl && !L.hijab ? { nisa: 'kepang', g0: 'bob', g1: 'ekor', g4: 'cepol', g2: 'kuncir', g3: 'panjang' }[raut(L)] : null;
/** how broad the body is */
export const lebar = L => ({ b1: 1.12, b1p: 1.12, b3: 1.06, b3p: 1.06, b0: .94, b0p: .94, g0: 1.1, g1: .93, g4: 1.06, ibu: .96, ibu2: 1.2, sari: 1.12, tono: 1.24, mp: 1.16, mp2: .97, mp3: 1.14, mt: 1.14, mc: .97, kakek: .96, kakekmuda: .96 }[raut(L)] || 1);
/** head of the walking figure: [width, height, jaw width, chin length, nose, neck, eye size], the bones of tools/scenes/bust.js in short */
const KEPALA = { rafa: [1, 1, 1, 0, 1, 1, 1.05], nisa: [1, .99, .96, 0, .85, 1, 1.1], b0: [.93, 1.05, .93, .03, 1.1, 1, 1], b1: [1.04, .98, 1.2, 0, 1, 1.35, .95], b2: [1, .98, .9, 0, 1, 1, 1.08], b3: [1.01, 1, 1.16, .01, 1.2, 1.3, .92], g0: [1.03, .97, 1.2, 0, .85, 1.3, 1], g1: [.9, 1.06, .78, .05, .9, .85, 1], g2: [1.04, .97, 1.08, 0, .8, 1.1, 1.05], g3: [.96, 1.02, .86, .02, .85, .9, 1.08], g4: [.99, 1, 1.18, .01, 1.05, 1.25, .95], ibu: [.93, 1.04, .86, .03, 1, 1, .88], ibu2: [1.05, .97, 1.24, 0, 1.2, 1.6, .78], ibu3: [.93, 1.04, 1.08, .03, 1.3, 1.3, .8], sari: [1.02, .97, 1.12, 0, 1.25, 1.4, .76], kakek: [.9, 1.06, .9, .03, 1.6, 1, .78], tono: [1.03, .98, 1.26, 0, 1.5, 1.7, .74], mp: [1.02, .98, 1.16, 0, 1.3, 1.5, .76], mp2: [.9, 1.07, .9, .04, 1.45, 1.1, .82], mp3: [.98, 1, 1.18, .01, 1.5, 1.4, .78], mt: [.98, 1, 1.18, 0, 1.45, 1.5, .78], mc: [.91, 1.04, .86, .02, 1.3, 1.1, .82], m0: [.91, 1.06, .96, .03, 1.35, 1.2, .82], maling: [.9, 1.07, .84, .04, 1.4, 1.1, .85] };
export const kepala = L => { const n = raut(L).replace('muda', ''); return KEPALA[n] || KEPALA[n.replace(/p$/, '')] || KEPALA.b0; };
