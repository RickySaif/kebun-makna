// mula.js — the first morning (Ricky, 2026-12-31, after the review with the ustaz): play first, story in small pieces, and the player gets
// control back after every piece. S.mula = the step: 1 free to look around · 2 Pak Umar has called · 3 has the first seed · 4 planted: teach
// Pak Umar Al-Fatihah 1–4, then water · 5 on the way to the mushola, without a guide · 9 the Buku Makna is found. Players from before have none.
import { S, hasBook, jeda, save, surahDone } from './state.js';
import { BY, KAKEK, QUEST } from './data.js';
import { addXP } from './progress.js';
import { layer, closePanel } from './ui.js';
import * as W from './world.js';
import { dialog, dlgBusy, farm, idleDialog, stepEvents, umarXZ, walkTo, water } from './farm.js';
const SEPARUH = 4, SABAR = 70, BANTU = 120000;             // half of the surah; seconds of strolling before he calls; ms before a guide is offered
export const langkah = () => S.mula && S.mula < 9 && !hasBook() ? S.mula : 0;
export const tidur = () => !!langkah() && S.min < 5 * 60;  // Ara sleeps in, until 11:00 at the latest
const ke = n => { S.mula = n; save(); };
let jam = 0, detik = 0, sejak5 = 0, tahu = false;
/** the first screen of a new game: the field, a short greeting, a gift chest in sight */
export function mulai() { S.prolog = 1; S.chest = true; S.at = { s: 'kebun' }; ke(1); farm();
  dialog(KAKEK, [{ t: 'Assalamu\'alaikum, {n}! Selamat pagi.', mood: 'senang' }, 'Ara masih tidur di dalam. Biarkan dulu, perjalanan kalian kemarin jauh sekali.', { t: 'Kebun ini milikmu sekarang. Jalan-jalanlah dulu. Ada peti hadiah juga di depan rumah!', mood: 'senang' }], [['Asyik! ▸', idleDialog, 'green']]); }
/** once a second while the first screen is up: he calls by himself after a while */
let istirahat = false;
export function detak(t) { if (t - jam < 1000) return; jam = t; if (jeda()) istirahat = true; else if (istirahat && !dlgBusy && !layer.children.length) { istirahat = false; idleDialog(); stepEvents(); } // the breather is over: the story comes by itself
  if (langkah() === 5 && !tahu && !dlgBusy && !layer.children.length && sejak5 && performance.now() - sejak5 > BANTU) { tahu = true; idleDialog(); } if (langkah() !== 1 || dlgBusy || layer.children.length || !W.place || W.place.name !== 'kebun') return; if (++detik >= SABAR) panggil(); }
function panggil() { if (S.mula === 1) ke(2); dialog(KAKEK, [S.mula === 3 ? 'Eh, mau ke mana, Nak? Tanam dulu benihnya, ya.' : S.mula === 4 ? 'Sini dulu, Nak. Padinya belum disiram.' : 'Nak {n}! Sini sebentar, jangan jauh-jauh dulu.'],
  [S.mula === 3 ? ['Oh iya! ▸', idleDialog, 'green'] : ['Ke Pak Umar ▸', () => { idleDialog(); const [x, z] = umarXZ(); walkTo(W.around([x - .2, x + .2, z - .2, z + .2]), bicara); }, 'green']]); }
/** the way out of the farm is closed until step 5: he calls the player back. The own house is always open */
export function tahan(ex) { const n = langkah(); if (!n || n > 4 || ex.to === 'kamar' || !W.place || W.place.name !== 'kebun') return false; panggil(); return true; }
/** Pak Umar is spoken to */
export function bicara() { const n = langkah();
  if (n < 3) { ke(2); return dialog(KAKEK, [{ t: 'Lima tahun kamu dan Ara belajar di pesantren. Kamu sudah besar sekarang.', mood: 'senang' }, 'Bapak masih ingat hari pertama kalian datang ke kampung ini.'], [['Ceritakan, Pak ▸', kilas, 'green'], ['Nanti dulu', idleDialog, 'ghost']]); }
  if (n === 3) return dialog(KAKEK, ['Tanam benih padinya di petak yang kosong. Ketuk saja petaknya.']);
  if (n === 4) return separuh() ? siram() : minta();
  dialog(KAKEK, ['Mushola ada di Desa. Jalannya di kanan atas kebun ini. Bapak menunggu di sini, ya.']); }
function kilas() { import('./prolog.js').then(m => m.prolog(() => { if (!(S.bought && S.bought[1])) { S.seeds[1] = (S.seeds[1] || 0) + 1; S.bought = S.bought || {}; S.bought[1] = true; } S.pendingPlant = 1; S.at = { s: 'kebun' }; ke(3); farm();
  dialog(KAKEK, [{ t: 'Sejak mereka tiada, tidak ada lagi yang mengajar. Mushola juga tidak terawat. Bapak sudah tua, tidak sanggup sendirian.', mood: 'sedih' }, { t: 'Tetapi sekarang kalian sudah pulang. Ayo kita mulai dari yang kecil dulu.', mood: 'senang' }, 'Ini benih padi pertamamu. Tanam di petak yang kosong!'], [['Tanam ▸', idleDialog, 'green']]); })).catch(() => idleDialog()); }
/** the first seed is in the ground */
export function tertanam() { ke(4); minta(); }
const separuh = () => BY[1].ayat.slice(0, SEPARUH).every(a => S.ay[a.a]) || surahDone(1);
function minta() { dialog(KAKEK, [{ t: 'Nah, sudah tertanam! Sekarang padinya butuh air.', mood: 'senang' }, 'Di kebun ini, kita menyiram sambil membaca Al-Qur\'an. Bapak mau ikut. Bapak hafal bunyi Al-Fatihah, tetapi belum tahu artinya.', 'Ajari Bapak separuhnya dulu, ya. Ayat 1 sampai 4.'], [['Ayo, Pak! ▸', ajar, 'green'], ['Nanti dulu', idleDialog, 'ghost']]); }
/** the player teaches: the first ayah that is not done yet, three short steps each */
function ajar() { const j = BY[1].ayat.findIndex(a => !S.ay[a.a]); if (j < 0 || j >= SEPARUH) return paham(); const pulang = () => { closePanel(); farm(); };
  import('./lesson.js').then(l => l.lesson(1, j, false, { sub: 'Mengajar Pak Umar', ringkas: 1, back: pulang, after: ajar })).catch(() => idleDialog()); }
function paham() { closePanel(); farm(); dialog(KAKEK, [{ t: 'Alhamdulillah! Bapak membacanya setiap hari, baru sekarang tahu artinya.', mood: 'senang' }, 'Separuhnya lagi nanti saja. Sekarang, ayo siram padinya!'], [['Siram ▸', () => siram(), 'blue'], ['Nanti dulu', idleDialog, 'ghost']]); }
const siram = () => { const i = S.plots.findIndex(p => p && p.no === 1 && !p.watered); if (i >= 0) water(i); else tersiram(); };
/** a tap on a bed in the field; true = handled here */
export function petak(i) { const n = langkah(); if (!n) return false; if (S.plots[i]) { if (n !== 4) return false; bicara(); return true; } if (n === 3) return false; dialog(null, [n < 3 ? 'Petak ini masih kosong. Tanahnya gembur, siap ditanami.' : 'Petak ini masih kosong.']); return true; }
/** the first watering is done */
export function tersiram() { if (langkah() !== 4) return; ke(5); sejak5 = performance.now(); dialog(KAKEK, [{ t: 'Lihat, tanahnya basah. Besok pagi padinya tumbuh!', mood: 'senang' }, 'Satu lagi, Nak. Ayah dan ibumu meninggalkan sebuah buku di mushola.', 'Mushola itu ada di Desa. Dulu kamu sering ke sana. Masih ingat jalannya? Coba cari sendiri, ya.'], [['Siap, Pak! ▸', idleDialog, 'green']]); }
/** what the player does next, for the "!" and the arrow; undefined = not in the first morning */
export function tujuanMula() { const n = langkah(); if (!n) return undefined; if (n === 1 || n === 3) return null; if (n < 5) return { p: 'kebun', spot: W.uv(...umarXZ()), tur: 1 };
  if (!sejak5) sejak5 = performance.now(); return { p: 'mushola', spot: 'rak', buku: 1, sendiri: performance.now() - sejak5 < BANTU }; }
/** the player's own line while nothing else is said */
export function pesan() { const n = langkah(); if (!n || n === 3) return ''; const di = W.place && W.place.name;
  if (n === 1) return S.chest ? 'Ada peti hadiah di depan rumah! Geser atau ketuk untuk berjalan.' : di === 'kamar' && tidur() ? 'Ssst… Ara masih tidur.' : 'Kebunku sendiri! Jalan-jalan dulu, ah.';
  if (n === 2) return 'Pak Umar memanggilku.'; if (n === 4) return 'Padinya butuh air. Pak Umar menungguku.';
  return di === 'mushola' ? 'Gelap sekali di sini. Ada sesuatu di rak itu…' : di === 'desa' ? 'Ini Desa. Di mana musholanya, ya?' : 'Mushola itu ada di Desa. Lewat mana, ya?'; }

/* ---- the first chapter after the Buku Makna (Ricky, 2027-01-01): Ara's question and ayah 5 → what it means (S.bantu) → the walk to the
   neighbours → Ara is sad: ayat 6 and 7 (content/cerita/1.json 1-2) → the whole surah → Ara by the pond (1-1) → Bima ---- */
const kata = L => L.map(l => l.k ? { t: l.t, who: { npc: S.name, av: S.avatar } } : l);
export function adik() { const Q = QUEST[1];
  if (!S.ay[BY[1].ayat[4].a]) return dialog(Q, kata(Q.lima), [['Kita baca ayatnya, yuk ▸', ayatLima, 'green'], ['Nanti dulu', idleDialog, 'ghost']]);
  if (!S.bantu) return jelas();
  dialog(Q, Q.lengkap, [['Ayo! ▸', () => import('./lesson.js').then(l => l.lessonStart(1)), 'green'], ['Nanti dulu', idleDialog, 'ghost']]); }
const ayatLima = () => { const pulang = () => { closePanel(); farm(); }; import('./lesson.js').then(l => l.lesson(1, 4, false, { sub: 'Membantu Adik', back: pulang, after: () => { pulang(); jelas(); } })).catch(() => idleDialog()); };
const jelas = () => import('./prolog.js').then(m => m.tolong(() => { S.bantu = S.bantu || S.day; S.at = { s: 'kebun' }; save(); farm(); addXP(10); }, farm)).catch(() => idleDialog());
