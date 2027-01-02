// misi.js — Pak Umar's errands between the pieces of the first chapter (Ricky, 2027-01-02). After every piece a family of the village needs a
// hand: an animal to catch or things to collect on the real map, then back to the family, who ask one ayah of Al-Fatihah that is already learned,
// and a reward (coins, sometimes a rice seed). That is how the player gets to know them. state.js says which errand is waiting (misiKini()).
// S.misi = {id: 1 accepted · 2 caught or collected · 3 done}, S.misiAmbil = the things already picked up. No hadith or claim about religion here.
import { S, misiKini, save } from './state.js';
import { BY, KAKEK } from './data.js';
import { $, closePanel, esc, panel, toast } from './ui.js';
import { sfx } from './audio.js';
import { addXP } from './progress.js';
import { celebrate } from './lesson.js';
import { ICON } from './render.js';
import { who } from './cerita.js';
import * as W from './world.js';
import { dialog, dlgBusy, farm, idleDialog, me, stepEvents, umarXZ } from './farm.js';
import { t as L10 } from './i18n.js';

/** minta: Pak Umar · tempat/titik: where the animal runs or the things lie · orang: who waits where · sapa: before it is done · terima: thanks,
 *  then the question (benar = the ayah) · kali: how often the animal runs away before it is tired */
export const MISI = {
  kambing: { minta: ['Nak, Pak Joko sedang bingung. Kambingnya lepas ke dekat sawah di Kampung.', 'Pak Joko petani yang rajin, tetapi kakinya sedang sakit. Bisa tolong tangkap kambingnya?'], kejar: 'kambing', kali: 3, n: 1, ikut: 1, tempat: 'kampung', titik: [[-5, -5.4], [-9, -4.6], [-2.4, -4.8], [-11.4, -3], [-7, -1.4], [-11, 2], [-6, 2]],
    tuju: 'Kambing Pak Joko lepas di dekat sawah Kampung. Kejar sampai tertangkap!', dapat: 'Dapat! Sekarang kambingnya mau ikut denganmu.', bawa: 'Antar kambing ini ke Pak Joko di Kampung.', orang: ['joko'], di: 'kampung', uv: [[.6, -3]],
    sapa: 'Kambing Bapak lari ke dekat sawah, {n}. Lihat, di sebelah sana!', terima: ['Si Belang! Alhamdulillah, ketemu juga. Terima kasih, {n}.', 'Ayahmu dulu sering membantu Bapak di sawah. Kamu mirip sekali dengannya.'], tanya: 'Tadi Bapak langsung bilang alhamdulillah. Di Al-Fatihah, ayat mana yang memuji Allah seperti itu?', benar: 2, pilihan: [4, 2, 1], koin: 15, benih: 1 },
  kayu: { minta: ['Bu Rahma kehabisan kayu bakar. Warung kopinya belum bisa buka.', 'Tiga ikat kayunya jatuh di jalan Kampung. Tolong kumpulkan, ya.'], ambil: 'misikayu', n: 3, tempat: 'kampung', titik: [[-7.3, -2.6], [6.4, 1], [-1.6, 7.2]],
    tuju: 'Kumpulkan tiga ikat kayu bakar di Kampung.', bawa: 'Antar kayunya ke Bu Rahma di depan warung.', orang: ['rahma'], di: 'kampung', uv: [[2.2, 11.4]],
    sapa: 'Kayunya jatuh waktu Ibu bawa dari hutan. Ada tiga ikat, {n}.', terima: ['Wah, cepat sekali! Sekarang air kopinya bisa dimasak.', 'Ibumu dulu juga begitu. Belum diminta, sudah datang membantu.'], tanya: 'Tadi Ibu bingung sekali, lalu Ibu berdoa minta tolong kepada Allah. Di Al-Fatihah, ayat mana yang berisi itu?', benar: 5, pilihan: [5, 2, 4], koin: 15 },
  ayam: { minta: ['Tiga anak ayam Sekar lepas dari kandang. Nenek Sari tidak kuat mengejarnya.', 'Anak ayam itu kecil, tetapi larinya cepat! Bisa bantu mereka?'], kejar: 'ayam', kali: 2, n: 3, tempat: 'kampung', titik: [[-8.6, -1.6], [-3, 6], [-6.2, 2.4], [-1.6, 3.4], [-9.6, 3], [1.6, .4]],
    tuju: 'Tangkap tiga anak ayam Sekar di Kampung.', bawa: 'Antar anak ayamnya ke Sekar dan Nenek Sari.', orang: ['sekar', 'sari'], di: 'kampung', uv: [[-4.2, -3.2], [-5.3, -3.6]],
    sapa: 'Mereka lari ke sana, Kak! Satu, dua, tiga… semuanya lari!', terima: ['Satu, dua, tiga. Lengkap! Terima kasih, Kak!', { k: 'sari', t: 'Tadi mereka tidak tahu jalan pulang. Untung ada kamu, {n}.' }], tanya: 'Kalau kita, minta ditunjukkan jalan yang lurus di ayat mana, Kak?', benar: 6, pilihan: [3, 6, 1], koin: 15, benih: 1 },
  angsa: { minta: ['Pak Wiryo mau membersihkan saluran air di Sungai, tetapi ada angsa di sana.', 'Hansip kita itu gagah, cuma takut kepada angsa. Jangan bilang siapa-siapa, ya. Tolong usir angsanya.'], kejar: 'angsa', kali: 3, n: 1, usir: 1, tempat: 'sungai', titik: [[-6.2, 5.2], [-3.4, 8.6], [-8, 7.4], [-3, 3.4], [-6, 9.6]],
    tuju: 'Usir angsa dari saluran air di Sungai.', dapat: 'Angsanya pergi! Salurannya aman sekarang.', bawa: 'Beri tahu Pak Wiryo bahwa angsanya sudah pergi.', orang: ['wiryo'], di: 'sungai', uv: [[-10.4, 3.4]],
    sapa: 'Bapak bukan takut, {n}. Bapak cuma… menjaga jarak.', terima: ['Sudah pergi? Benar-benar sudah pergi?', 'Ehem. Kerja bagus! Sekarang air bisa mengalir ke semua sawah.'], tanya: 'Air, sawah, angsa, semuanya dirawat Allah. Di Al-Fatihah, ayat mana yang menyebut Allah Tuhan seluruh alam?', benar: 2, pilihan: [7, 5, 2], koin: 20 },
  kain: { minta: ['Angin menerbangkan jemuran ibunya Laila. Kainnya tersebar di Kampung.', 'Laila anaknya pemalu, jadi tidak berani minta tolong. Bantu dia, ya.'], ambil: 'misikain', n: 4, tempat: 'kampung', titik: [[-9, 8], [-2.2, 5.6], [4.8, .6], [-3, 14]],
    tuju: 'Kumpulkan empat kain jemuran di Kampung.', bawa: 'Antar kainnya ke Laila.', orang: ['laila'], di: 'kampung', uv: [[-5, 9.4]],
    sapa: 'Eh, {n}… kainnya terbang sampai jauh. Ada empat.', terima: ['Terima kasih, {n}. Ibu mencuci semua ini sejak pagi.', 'Aku malu minta tolong. Ternyata kamu baik sekali.'], tanya: 'Ayat yang paling kusuka di Al-Fatihah menyebut Allah Maha Pengasih, Maha Penyayang. Kamu tahu yang mana?', benar: 3, pilihan: [6, 3, 5], koin: 20, benih: 1 } };

const tahap = id => (S.misi || {})[id] | 0, setTahap = (id, n) => { S.misi = { ...S.misi, [id]: n }; save(); };
/** the errand that is going on here, or null */
export const kini = () => { const id = misiKini(); return id ? { id, M: MISI[id], n: tahap(id) } : null; };
/** the people who wait for it (they leave their own day for a while, js/farm.js adaWarga) */
export const sibuk = k => { const q = kini(); return !!q && q.n > 0 && q.M.orang.includes(k); };
const ada = () => S.misiAmbil || [];

/* ---------- on the map ---------- */
let incar = null;                                          // the one the arrow points at: it stays until that one is caught
let H = [], untuk = '';                                    // the animals and things of this errand in this place
const titik = ([u, v]) => { const c = W.near(...W.xz(u, v)); return c ? [(c[0] - 39.5) * .5, (c[1] - 39.5) * .5] : W.xz(u, v); };
function siap(q, di) { const kunci = q.id + q.n + di; if (untuk === kunci) return; untuk = kunci; H = [];
  if (q.n === 1 && di === q.M.tempat) for (let i = 0; i < q.M.n; i++) if (!ada().includes(i)) { const [x, z] = titik(q.M.titik[i]); H.push({ i, x, z, dir: 2 + i * 2, path: [], lari: 0, rehat: 0 }); }
  if (q.n === 2 && q.M.ikut) H.push({ i: 0, x: me.x + .6, z: me.z + .6, dir: 0, path: [], ikut: 1, rehat: 0 }); }
const jarak = h => Math.hypot(h.x - me.x, h.z - me.z);
/** every frame while the player walks around: the animals run away, get tired and are caught; things are picked up by walking there */
export function gerak(dt, t) { const q = kini(); if (!q || !W.place) { H = []; untuk = ''; return; } siap(q, W.place.name); if (dlgBusy) return;
  for (const h of H.slice()) { const d = jarak(h);
    if (h.ikut) { W.advance(h, dt, 2.9); if (d > 1.5 && t > h.rehat) { h.rehat = t + 350; h.path = (W.route(h.x, h.z, [W.near(me.x, me.z)]) || []).slice(0, -2); } continue; }
    if (q.M.ambil) { if (d < 1.35) return dapat(q, h); continue; }
    W.advance(h, dt, 4.3); const capek = h.lari >= q.M.kali; if (capek && !h.path.length) { if (!h.em) h.em = { k: 'keringat', t }; if (t - h.em.t > 1900) h.em = { k: 'keringat', t }; if (d < 1.4) return dapat(q, h); continue; }
    if (!h.path.length && d < 2.1) { const pilih = q.M.titik.map(titik).filter(p => Math.hypot(p[0] - h.x, p[1] - h.z) > 2 && !H.some(o => o !== h && Math.hypot(p[0] - o.x, p[1] - o.z) < 1)).map(p => [Math.hypot(p[0] - me.x, p[1] - me.z) - .35 * Math.hypot(p[0] - h.x, p[1] - h.z) + Math.random(), p]).sort((a, b) => b[0] - a[0])[0];
      h.lari++; h.em = { k: 'seru', t }; sfx.step(); if (pilih) { const c = W.near(...pilih[1]); h.path = c && W.route(h.x, h.z, [c]) || []; } } } }
function dapat(q, h) { H = H.filter(o => o !== h); S.misiAmbil = [...ada(), h.i]; const n = S.misiAmbil.length; sfx.good(); me.path = []; me.onArrive = null;
  if (n < q.M.n) { save(); toast(L10('{0} dari {1}', [n, q.M.n])); idleDialog(); return; }
  S.misiAmbil = []; setTahap(q.id, 2); untuk = ''; dialog(null, [q.M.dapat || 'Lengkap! Semuanya sudah terkumpul.'], [['Lanjut ▸', idleDialog, 'green']]); }
/** what js/farm.js people() draws for the errand in this place */
export function tampak(di, t) { const q = kini(); if (!q || !q.n) return []; const out = H.map(h => ({ misi: 1, gambar: q.M.ambil || 'misi' + q.M.kejar + (h.dir | 0), x: h.x, z: h.z, path: h.path, hop: h.path.length ? Math.abs(Math.sin(t / 75)) * 7 : 0, em: h.em && t - h.em.t < 2000 ? h.em : null }));
  if (di === q.M.di) q.M.orang.forEach((k, i) => { const [x, z] = titik(q.M.uv[i]); out.push({ look: who(k).look, x, z, dir: 0, misiOrang: 1, mark: q.n === 2 && !i, npc: who(k) }); }); return out; }
/** what to do next, for the "!", the arrow and "Jalan ke sana" */
export function tujuan() { const q = kini(); if (!q) return null; if (!q.n) return { p: 'kebun', spot: W.uv(...umarXZ()), tur: 1 }; if (q.n === 2) return { p: q.M.di, spot: W.uv(...titikDi(q)), misi: 1 };
  const di = W.place && W.place.name === q.M.tempat, h = di && (H.includes(incar) ? incar : incar = H.slice().sort((a, b) => jarak(a) - jarak(b))[0]); return { p: q.M.tempat, spot: h ? W.uv(h.x, h.z) : q.M.titik[0], misi: 1, kejar: 1 }; }
const titikDi = q => W.place && W.place.name === q.M.di ? titik(q.M.uv[0]) : W.xz(...q.M.uv[0]);
export const pesan = () => { const q = kini(); if (!q) return ''; if (!q.n) return 'Pak Umar mau minta tolong kepadaku.'; const sisa = q.M.n > 1 && q.n === 1 && ada().length; return q.n === 2 ? q.M.bawa : sisa ? L10(q.M.tuju) + ' ' + L10('({0} dari {1})', [sisa, q.M.n]) : q.M.tuju; };

/* ---------- talking ---------- */
/** Pak Umar: asks, or says again what it was */
export function umar() { const q = kini(); dialog(KAKEK, q.n ? [q.n === 2 ? q.M.bawa : q.M.tuju] : q.M.minta, q.n ? [['Baik, Pak ▸', idleDialog, 'green']] : [['Siap, Pak! ▸', () => { S.misiAmbil = []; setTahap(q.id, 1); idleDialog(); }, 'green'], ['Nanti dulu', idleDialog, 'ghost']]); }
/** the family */
export function orang(p) { const q = kini(); if (!q) return idleDialog(); const a = who(q.M.orang[0]); if (q.n < 2) return dialog(p ? p.npc : a, [q.M.sapa], [['Siap! ▸', idleDialog, 'green']]);
  dialog(a, [...q.M.terima.map(l => l.k ? { who: who(l.k), t: l.t } : { t: l, mood: 'senang' }), q.M.tanya], [['Jawab ▸', () => tanya(q, a), 'green'], ['Nanti dulu', idleDialog, 'ghost']]); }
/** one ayah they know already; a wrong pick may be tried again, nothing is lost */
function tanya(q, a) { const s = BY[1], pn = panel('Al-Fatihah', a.npc, () => {}), f = $(`<div class="frame"><h2 style="margin:0 0 6px">${esc(L10('Pilih ayatnya'))}</h2><p class="lead">${esc(L10(q.M.tanya))}</p><div class="opts"></div><div class="fb" aria-live="polite"></div><button class="btn green block" id="nx" style="margin-top:12px" disabled>Lanjut ▸</button></div>`), fb = f.querySelector('.fb'), nx = f.querySelector('#nx'); let ok = false;
  q.M.pilihan.forEach(n => { const y = s.ayat.find(x => x.n === n), b = $(`<button class="opt" type="button"><span class="ar" lang="ar" dir="rtl" style="font-size:23px;line-height:1.8;display:block">${esc(y.ar)}</span><span class="small" style="display:block">${esc(y.tr)}</span></button>`);
    b.onclick = () => { if (ok) return; if (n === q.M.benar) { ok = true; sfx.good(); b.classList.add('good'); fb.className = 'fb good'; fb.textContent = L10('Betul! Ayat {0}.', [n]); nx.disabled = false; } else { sfx.bad(); b.classList.add('bad'); fb.className = 'fb bad'; fb.textContent = L10('Belum tepat. Baca lagi artinya, lalu coba lagi.'); setTimeout(() => b.classList.remove('bad'), 900); } }; f.querySelector('.opts').append(b); });
  nx.onclick = () => { if (!ok || tahap(q.id) !== 2) return; selesai(q, a); }; pn.querySelector('.pbody').replaceChildren(f); }
function selesai(q, a) { const M = q.M; H = []; untuk = ''; S.coins += M.koin; if (M.benih) S.seeds[1] = (S.seeds[1] || 0) + 1; setTahap(q.id, 3); closePanel(); sfx.fanfare();
  celebrate(L10('{0} tertolong!', [L10(a.npc)]), L10('+{0} Koin Makna.', [M.koin]) + (M.benih ? ' ' + L10('Kamu juga mendapat satu benih padi.') : ''), ICON.coin, () => { addXP(15); farm(); idleDialog(); stepEvents(); }); }
