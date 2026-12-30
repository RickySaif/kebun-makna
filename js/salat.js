// salat.js — the prayers of the day in the mushola (Ricky, 2026-12-30). When the azan sounds the player is in the mushola at once and
// prays with everybody who joins (js/jadwal.js JAMAAH: one more with every lamp).
//   Subuh: the start of the day; afterwards everybody walks out of the mushola together (js/farm.js sleep()).
//   Zuhur, Asar: a short prayer, then back to exactly where the player stood.
//   Magrib: nobody leaves. The grown-ups sit in a circle and talk, funny and sometimes wise, until Isya; then all walk out together.
// Men stand in front, women behind a screen (props sekat, sajadah) that is only there in the prayer scenes. The prayer is shown
// short (one rakaat, no text of what is read). No ayah or hadith is quoted here; the talks are listed in docs/CONTENT_REVIEW.md.
import { S, save, hasBook, fill } from './state.js';
import { t as L10 } from './i18n.js';
import { blok } from './adegan.js';
import { who } from './cerita.js';
import { lookOf } from './art.js';
import { siapkanPose, dirOf } from './sprite.js';
import * as W from './world.js';
import { JAMAAH, LEG } from './jadwal.js';
import { stage, sayBox, farm, idleDialog, me, pemeran, ikutSalat, fixed } from './farm.js';

/** S.min 0 = 06:00 */
export const WAKTU = { zuhur: 6 * 60, asar: 9.25 * 60, magrib: 12 * 60 }, PULANG = 13 * 60 + LEG;
const NAMA = { subuh: 'Subuh', zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' };
const PRIA = ['wiryo', 'joko', 'hasan', 'tono', 'kades', 'darto'], ANAK = ['dodi', 'bima', 'raka'], WANITA = ['sari', 'rahma', 'laila', 'rina', 'sekar'];
const Q = Math.SQRT1_2, uv = (x, z) => [(x - z) * Q, (x + z) * Q], KIBLAT = dirOf(1, -1);
const cepat = () => typeof window !== 'undefined' && window.__salatCepat ? .02 : 1, tunggu = ms => new Promise(r => setTimeout(r, ms * cepat()));   // tests do not wait
const putri = () => !!lookOf(S.avatar).girl;
/** dressed for the prayer: women and girls in a white mukena, a peci instead of a farmer's hat */
export const baju = L => L.girl ? { ...L, hijab: '#FBFAF5', shirt: '#FBFAF5', skirt: '#FBFAF5', bando: undefined, pita: undefined } : L.hat && /^#(E8C15A|dfb95e|E8C069)/i.test(L.hat) ? { ...L, hat: undefined, peci: 1 } : L;
const lookDari = k => baju(k === 'kamu' ? lookOf(S.avatar) : who(k).look);
const hadir = () => ['adik', ...JAMAAH.filter(ikutSalat)];

/** rows facing the mihrab, from the middle outwards */
function saf() {
  const H = hadir(), pos = {}, baris = (L, z, x0 = .35) => L.forEach((k, i) => { pos[k] = [x0 + Math.ceil(i / 2) * (i % 2 ? -.7 : .7), z]; });
  pos.kakek = [.35, -2.05]; const pria = H.filter(k => PRIA.includes(k)), anak = ['adik', ...(putri() ? [] : ['kamu']), ...H.filter(k => ANAK.includes(k))], wanita = [...(putri() ? ['kamu'] : []), ...H.filter(k => WANITA.includes(k))];
  if (pria.length) { baris(pria, -.65); baris(anak, .75, 0); } else baris(anak, -.65, 0); baris(wanita, 2.55, 0);
  const benda = (wanita.length ? [-1.65, -.55, .55, 1.65] : []).map(x => ['sekat', uv(x, 1.45)]); for (const k in pos) if (fixed() < 2 || WANITA.includes(k) || k === 'kamu' && putri()) benda.push(['sajadah', uv(pos[k][0], pos[k][1] - .36)]);
  return { pos, benda }; }

/** the words of the azan over the darkened village; resolves when it covers everything. The returned function takes it away */
async function azan(nama, atas = '') { const f = document.createElement('div'); f.className = 'sleepfade azan'; f.setAttribute('role', 'status'); f.innerHTML = '<div><small></small><b></b><b></b></div>'; const [s, a, b] = f.querySelectorAll('small,b'); s.textContent = (atas ? atas + ' · ' : '') + L10('Azan ' + NAMA[nama]); a.textContent = 'Allahu Akbar…'; b.textContent = 'Allahu Akbar…';
  document.body.append(f); f.offsetWidth; f.classList.add('on'); await tunggu(700); const mulai = performance.now();
  return async () => { await tunggu(Math.max(0, 2300 - (performance.now() - mulai))); f.classList.remove('on'); setTimeout(() => f.remove(), 600 * cepat()); await tunggu(450); }; }

const POSE = ['sedekap', 'ruku', 'tegak', 'sujud', 'duduk'];
/** make the pictures before they are needed: called shortly before a prayer */
export function siapkan() { if (!hasBook()) return; W.siapkan(['mushola'], () => ['sekat', 'sajadah'], true); siapkanPose(['kamu', ...hadir()].flatMap(k => POSE.map(f => [lookDari(k), KIBLAT, f]))); }

/** everybody in the rows, one short prayer */
async function salat(nama, atas) {
  const buka = await azan(nama, atas), { pos, benda } = saf(), pemain = Object.fromEntries(Object.entries(pos).filter(([k]) => k !== 'kamu').map(([k, p]) => [k, uv(...p)])), aku = uv(...pos.kamu);
  await stage({ tempat: 'mushola', pemain, aku, benda, malam: nama === 'subuh' ? 'subuh' : nama === 'magrib' || nama === 'isya' ? 1 : 0 });
  const semua = [...pemeran(), me]; semua.forEach(a => { const k = a === me ? 'kamu' : a.k; [a.x, a.z] = pos[k]; a.path = []; a.look2 = lookDari(k); a.em = null; a.dir = KIBLAT; a.pose = 'sedekap'; });
  sayBox(null, L10('Salat {0} berjamaah.', [L10(NAMA[nama])]), { label: '' });
  await siapkanPose(semua.flatMap(a => POSE.map(f => [a.look2, KIBLAT, f])), 5000 * cepat()); await buka();
  for (const [f, ms] of [['sedekap', 1500], ['ruku', 1200], ['tegak', 700], ['sujud', 1200], ['duduk', 800], ['sujud', 1200], ['duduk', 1500]]) {   // the imam first, the others follow
    const imam = semua.find(a => a.k === 'kakek'); if (imam) imam.pose = f; await tunggu(260); semua.forEach(a => { a.pose = f; }); await tunggu(ms); }
}
const lepas = () => { [...pemeran(), me].forEach(a => { a.pose = null; }); };

/* ---------- between Magrib and Isya: [who must be there, lines [who, mood, words]] ---------- */
const K = 'kakek', A = 'adik';
export const OBROLAN = [
  { id: 'bertiga', perlu: [K], maks: 3, L: [[K, 'biasa', 'Dulu, habis Magrib begini, mushola ini penuh. Ada yang mengaji, ada yang cuma numpang mengobrol.'], [A, 'biasa', 'Memangnya boleh, Pak, numpang mengobrol?'], [K, 'senang', 'Boleh. Asal suaranya jangan lebih keras daripada azan.'], [A, 'khas', 'Sekarang yang datang masih sedikit…'], [K, 'senang', 'Sedikit itu cukup untuk mulai. Besok kita ajak satu orang lagi.']] },
  { id: 'perut', perlu: [K], L: [[A, 'khas', 'Kak, tadi waktu salat perutku bunyi. Keras sekali.'], [K, 'khas', 'Oh, itu perutmu? Bapak kira petir.'], [A, 'khas', 'Aduh, malu aku…'], [K, 'senang', 'Tidak usah malu. Besok makan dulu sedikit sebelum berangkat, supaya perutmu tenang.'], ['kamu', 'senang', 'Dan supaya Pak Umar tidak mencari payung.']] },
  { id: 'nyamuk', perlu: [K], maks: 5, L: [[A, 'biasa', 'Pak, tadi ada nyamuk di hidungku waktu salat.'], [K, 'biasa', 'Lalu?'], [A, 'khas', 'Kutahan. Lama sekali.'], [K, 'senang', 'Hebat. Bapak tadi juga digigit.'], [A, 'biasa', 'Nyamuk yang sama?'], [K, 'khas', 'Mungkin. Kenyang betul dia malam ini.']] },
  { id: 'suara', perlu: [K], maks: 5, L: [[A, 'biasa', 'Pak Umar, kalau Bapak sakit, siapa yang azan?'], [K, 'biasa', 'Nah, itu yang Bapak pikirkan setiap hari.'], [A, 'senang', 'Aku mau belajar! Tapi suaraku kecil.'], [K, 'senang', 'Dulu suara Bapak juga kecil. Ayam saja tidak bangun.'], ['kamu', 'senang', 'Besok kita latihan di sawah, Dik. Burung-burung jadi pendengar pertamamu.']] },
  { id: 'sandal', perlu: [K, 'sari'], L: [['sari', 'biasa', 'Pak Umar, kemarin Bapak pulang memakai sandal siapa?'], [K, 'biasa', 'Sandal Bapak sendiri. Kanan dan kiri.'], ['sari', 'khas', 'Yang kanan itu sandal saya.'], [K, 'khas', 'Pantas jalan Bapak miring terus!'], ['sari', 'senang', 'Mata kita sudah sama-sama tua. Besok sandal saya diberi pita merah saja.'], [A, 'senang', 'Hahaha! Nanti Pak Umar pulang memakai sandal berpita!']] },
  { id: 'kambing', perlu: [K, 'wiryo', 'sari'], L: [['wiryo', 'biasa', 'Semalam saya mengejar bayangan hitam di dekat pos ronda. Larinya cepat sekali.'], ['sari', 'khas', 'Astaghfirullah. Pencuri, Pak Wiryo?'], ['wiryo', 'khas', 'Kambing.'], [K, 'biasa', 'Kambingnya tertangkap?'], ['wiryo', 'khas', 'Saya yang tertangkap. Ditanduk sampai masuk parit.'], ['sari', 'senang', 'Yang penting kampung kita aman.'], ['wiryo', 'senang', 'Aman, Nek. Sekarang kambingnya ikut ronda.']] },
  { id: 'kopi', perlu: [K, 'wiryo', 'rahma'], L: [['rahma', 'biasa', 'Pak Wiryo, kopi yang tiga hari lalu belum dibayar, lho.'], ['wiryo', 'khas', 'Kan sudah saya bayar dengan doa, Bu.'], ['rahma', 'senang', 'Doanya saya terima. Tapi gulanya tetap harus dibeli, Pak.'], ['wiryo', 'khas', 'Hehe. Baik, besok pagi saya lunasi. Punya utang memang bikin tidur tidak enak.'], [K, 'senang', 'Nah. Menjaga janji sendiri itu juga ronda.']] },
  { id: 'padi', perlu: [K, 'joko', 'rahma'], L: [['joko', 'biasa', 'Padi saya lambat sekali tumbuhnya. Sampai saya ajak bicara setiap pagi.'], ['rahma', 'khas', 'Padinya menjawab, Pak Joko?'], ['joko', 'khas', 'Tidak. Tapi rumputnya tumbuh subur. Mungkin yang mendengarkan malah rumputnya.'], [A, 'senang', 'Hahaha!'], [K, 'biasa', 'Sabar, Joko. Padi tidak bisa ditarik supaya cepat tinggi. Mendidik anak juga begitu.'], ['joko', 'senang', 'Betul, Pak. Besok saya cabut rumputnya, tanpa pamit.']] },
  { id: 'ngorok', perlu: [K, 'wiryo', 'dodi'], L: [['dodi', 'khas', 'Pak Umar, tadi sore aku ketiduran di mushola.'], [K, 'biasa', 'Bapak tahu. Ngoroknya terdengar sampai sumur.'], ['dodi', 'khas', 'Itu bukan aku. Aku bangun justru karena suara itu!'], ['wiryo', 'khas', 'Ehem. Orang ronda juga perlu istirahat…'], [K, 'senang', 'Jadi yang menjaga kampung tadi siapa?'], ['dodi', 'senang', 'Kambingnya, Pak!']] },
  { id: 'kain', perlu: [K, 'hasan', 'joko'], L: [['hasan', 'biasa', 'Tadi di pasar ada yang menawar kain saya setengah harga.'], ['joko', 'biasa', 'Pak Hasan kasih?'], ['hasan', 'khas', 'Saya kasih. Setengah kainnya.'], ['joko', 'senang', 'Hahaha! Pembelinya marah?'], ['hasan', 'senang', 'Malah tertawa. Akhirnya ia membeli satu helai penuh.'], [K, 'senang', 'Berdagang itu enak kalau dua-duanya pulang dengan senang.']] },
  { id: 'uang', perlu: [K, 'tono', 'rahma'], L: [['tono', 'biasa', 'Dulu saya menghitung uang sampai lupa makan.'], ['rahma', 'biasa', 'Kalau sekarang, Juragan?'], ['tono', 'senang', 'Sekarang saya makan dulu, baru menghitung.'], [K, 'senang', 'Wah, itu kemajuan.'], ['tono', 'khas', 'Masalahnya, habis makan saya mengantuk. Uangnya tidak pernah selesai dihitung.'], ['rahma', 'senang', 'Berarti cukup, Juragan. Yang bisa tidur nyenyak itu yang merasa cukup.']] },
  { id: 'meja', perlu: ['kades', 'darto', 'rahma'], L: [['kades', 'khas', 'Pak Darto, meja di rumah Bapak panjang sekali. Ujungnya masih di kampung kita, kan?'], ['darto', 'khas', 'Dulu saya buat panjang supaya tamu kagum, Pak Kades.'], ['rahma', 'biasa', 'Kalau sekarang?'], ['darto', 'senang', 'Sekarang supaya semua kebagian tempat duduk. Ternyata makannya jadi lebih enak.'], ['kades', 'senang', 'Kalau begitu, besok saya periksa mejanya. Sekitar jam makan siang.']] },
];
/** tonight's talks: one while few people come, two and then three when the mushola fills. Each is one that everybody needed for is here, not heard yet; when all were heard, the one heard longest ago */
export function obrolanKini() { const H = hadir(), d = S.obrolan || [], n = H.length <= 5 ? 1 : H.length <= 10 ? 2 : 3; return OBROLAN.filter(o => o.perlu.every(k => H.includes(k)) && H.length <= (o.maks || 99)).map((o, i) => [d.indexOf(o.id), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]); }

/** the circle: men on one side, women on the other, the children between them */
function lingkaran() { const H = hadir(), kiri = [K, ...H.filter(k => PRIA.includes(k))], kanan = H.filter(k => WANITA.includes(k)), anak = [...H.filter(k => ANAK.includes(k)), A]; const L = [...kiri, ...anak, ...(putri() ? [] : ['kamu']), ...(putri() ? ['kamu'] : []), ...kanan], n = Math.max(L.length, 5), r = Math.max(1.25, n * .74 / 6.283); return Object.fromEntries(L.map((k, i) => { const a = -2.5 + i / L.length * 6.283; return [k, [Math.sin(a) * r, .2 + Math.cos(a) * -r]]; })); }
function duduk(o, selesai) {
  const pos = lingkaran(), pemain = Object.fromEntries(Object.entries(pos).filter(([k]) => k !== 'kamu').map(([k, p]) => [k, uv(...p)])), base = { tempat: 'mushola', pemain, aku: uv(...pos.kamu), malam: 1 }, L = [['', '', 'Belum ada yang pulang. Semua duduk melingkar, menunggu Isya.'], ...o.flatMap((q, i) => i ? [['', '', i > 1 ? 'Mushola makin ramai. Masih ada satu cerita lagi.' : 'Obrolannya belum habis. Yang lain ikut bercerita.'], ...q.L] : q.L)]; let on = 0;
  const go = async (i, mundur) => { on = i; const [s, rasa, teks] = L[i]; await stage(base, { ...blok(base, L.map(() => ({})), 0, i), mundur, gerak: [], siapa: s, rasa, teks }); if (on !== i) return;
    [...pemeran(), me].forEach(a => { const k = a === me ? 'kamu' : a.k, lawan = s && s !== k ? pos[s] : [0, .2]; [a.x, a.z] = pos[k]; a.path = []; a.act = ''; a.look2 = lookDari(k); a.pose = 'duduk'; a.dir = dirOf(...W.uv(lawan[0] - a.x, lawan[1] - a.z)); });
    sayBox(s ? who(s) : null, teks, { mood: rasa, prev: i ? () => go(i - 1, true) : null, next: () => i + 1 < L.length ? go(i + 1) : (on = -1, selesai()), label: i + 1 < L.length ? L10('Lanjut ▸') : L10('Salat Isya ▸') }); };
  return go(0); }

let jalan = false; export const sedangSalat = () => jalan;
/** the player stands in front of the mushola, everybody comes out */
function keluar() { const e = W.meta('desa'), x = e && e.exits.find(q => q.to === 'mushola'), [u, v] = x && x.out || [4.1, -.2], [a, b] = W.xz(u - .3, v + .7); S.at = { s: 'desa', x: a, z: b }; }
/** Subuh: the first thing of a new day. lalu() goes on with the morning */
export async function subuh(lalu) { jalan = true; try { await salat('subuh', L10('Hari ke-{0}', [S.day])); } catch (e) { console.warn('salat', e); document.querySelectorAll('.azan').forEach(x => x.remove()); } finally { jalan = false; } lepas(); S.subuh = S.day; S.min = 0; keluar(); lalu(); }
/** Zuhur, Asar or Magrib, now */
export async function mulai(nama) {
  jalan = true; delete S.azan; S.salat = { d: S.day, n: nama }; save();
  const beres = () => { jalan = false; document.querySelectorAll('.azan').forEach(x => x.remove()); lepas(); farm(); idleDialog(); };
  try { await salat(nama); if (nama !== 'magrib') return beres(); lepas(); const o = obrolanKini();
    duduk(o, async () => { S.obrolan = [...(S.obrolan || []).filter(x => !o.some(q => q.id === x)), ...o.map(q => q.id)]; try { lepas(); await salat('isya'); } catch (e) { console.warn('salat', e); } S.min = Math.max(S.min, PULANG); keluar(); save(); beres(); });
  } catch (e) { console.warn('salat', e); beres(); } }
