// prolog.js — the two scenes that start the story (Nurul, 2026-12-28).
// prolog(): the family's happy years (city, village, Mata Air, mushola), then five years before the game: at the pesantren where the player and their little brother Ara are studying, a letter
// from Pak Umar tells them that their parents have died in an accident; they open and read it themselves. janji(): home again, the two find the parents' Buku Makna in
// the neglected mushola, read the note on its first page, and the player makes a promise.
// The story is set before radio, TV and the internet: news comes by letter, and in a village without a teacher or books
// people can only ask each other. Ayah and hadith come word for word from content/cerita/sumber.json (the sources library).
// House rule: every step can be walked back. "Lewati" skips the first scene.
import { S } from './state.js';
import { layer } from './ui.js';
import { blok } from './adegan.js';
import { stage, sayBox, gambarDi } from './farm.js';
import { portrait } from './render.js';
import { who } from './cerita.js';
import { kutip } from './petik.js';
import { t as L10 } from './i18n.js';
let rows = null;
const loadRows = async () => { rows = rows || await (await fetch(new URL('../content/cerita/sumber.json', import.meta.url).href)).json(); };
/** walk through steps {w speaker, m mood, t text} | {kartu source id: a short quote in the conversation, js/petik.js}; done() once at the end */
function play(L, { place, last, done, skip }) { let i = 0, over = false; const buka = k => { let b = 0; for (let q = 0; q <= k; q++) if (L[q].pindah) b = q; return b; }, adegan = k => { const l = L[buka(k)]; return l.pindah ? { tempat: l.pindah, pemain: l.pemain, aku: l.aku, malam: l.malam, kenangan: l.kenangan } : place; }; const end = () => { if (over) return; over = true; layer.replaceChildren(); done(); };
  const go = async k => { if (over) return; if (k >= L.length) return end(); const mundur = k < i; i = k; const l = L[k]; const b = buka(k), at = adegan(k); await stage({ ...at, tears: l.tears }, { ...blok(at, L, b, k), baru: b === k && k > 0, mundur, gerak: l.gerak || [], sorot: l.sorot, dekat: l.dekat, siapa: l.w || l.kartu && 'kamu', rasa: l.m, teks: l.t }); if (i !== k || over) return; const prev = k ? () => go(k - 1) : null, next = () => go(k + 1);
    layer.replaceChildren(); sayBox(l.kartu ? who(l.w || 'kamu') : l.w ? who(l.w) : null, l.kartu ? kutip(rows[l.kartu]) : l.t, { mood: l.m, duo: l.duo && [{ av: S.avatar }, who('adik')], surat: l.surat, kenal: l.kenal, next, prev, skip: skip && end, label: k === L.length - 1 ? last : 'Lanjut ▸' }); if (l.lukisan) gambarDi(lukisan()); };
  go(0); }

// The happy years first (Ricky, 2026-12-29): the family lived in the city, moved to the village three years before the parents died,
// planted the mango tree at Mata Air, built the mushola with the villagers and taught there. "kenangan" gives a scene the warm colour of a memory.
// The line about the tree retells bukhari:2152 (also muslim:2901, 2903), listed in docs/CONTENT_REVIEW.md.
const LALU = [
  { pindah: 'rumahkota', kenangan: 1, malam: 1, pemain: { ayah: [1.7, -.7], ibu: [-.5, -1.1], adik: [.1, .9] }, aku: [1.3, 1.1], t: 'Delapan tahun yang lalu, di sebuah kota yang ramai…', dekat: 1.1 },
  { w: 'ayah', m: 'biasa', t: 'Ayah pernah singgah di sebuah kampung. Orangnya ramah dan tanahnya subur, tetapi belum ada yang mengajarkan Al-Qur\'an.' },
  { w: 'ibu', m: 'senang', t: 'Rumah kita di sini nyaman. Tetapi di kampung itu, kita bisa lebih banyak menolong orang.' },
  { w: 'adik', m: 'senang', t: 'Di sana ada sungai, Yah?' },
  { w: 'ayah', m: 'senang', t: 'Ada! Airnya jernih. Ada curugnya juga.', gerak: [{ s: 'adik', a: 'lompat', t: 500 }, { s: 'kamu', a: 'kilau', t: 700 }] },
  { pindah: 'kebun', kenangan: 1, pemain: { ayah: [-2.2, 1.0], ibu: [-3.4, 1.6], adik: [-2.6, 2.5], kakek: [2.6, .6] }, aku: [-1.4, 2.3], t: 'Kalian menempuh perjalanan jauh dengan pedati. Akhirnya kalian sampai di kampung yang baru.', gerak: [{ s: 'kakek', ke: [-.4, .9] }], sorot: 'ayah' },
  { w: 'kakek', m: 'senang', t: 'Selamat datang! Saya Umar, orang sini. Mari, saya bantu mengangkat barang-barangnya.' },
  { w: 'ibu', m: 'senang', t: 'Terima kasih, Pak Umar. Anak-anak, ayo salim dulu.', gerak: [{ s: 'adik', ke: [-1.0, 1.5] }] },
  { pindah: 'mataair', kenangan: 1, pemain: { ayah: [-5.7, .7], ibu: [-3.3, .5], adik: [-3.9, 1.5] }, aku: [-5.0, 1.7], t: 'Suatu pagi, kalian menanam pohon mangga di Mata Air.', sorot: [-4.6, .5], dekat: 1.25 },
  { w: 'ayah', m: 'senang', t: 'Kalau sudah besar, buahnya boleh dimakan siapa saja. Burung juga boleh.' },
  { w: 'adik', m: 'khas', t: 'Burung juga? Nanti buahnya habis, Yah!' },
  { w: 'ibu', m: 'senang', t: 'Tidak apa-apa, Nak. Kata Rasulullah ﷺ, tanaman kita yang dimakan orang, burung, atau hewan menjadi sedekah bagi kita.', sumber: 'bukhari:2152' },
  { t: 'Kalian tertawa dan bermain air sampai sore.', gerak: [{ s: 'adik', a: 'lompat' }, { s: 'kamu', a: 'lompat', t: 200 }, { s: 'ayah', a: 'hati', t: 400 }, { s: 'ibu', a: 'hati', t: 600 }], sorot: [-4.6, .5] },
  { pindah: 'mushola', kenangan: 1, malam: 1, pemain: { ayah: [-.2, -1.5], ibu: [1.2, -1.2], kakek: [-1.4, -.2], hasan: [-.6, .5], sari: [1.9, .1], rahma: [1.1, .7], adik: [.2, 1.3] }, aku: [-.5, 1.6], t: 'Ayah dan Ibu membangun mushola bersama warga. Setiap malam, mereka mengajar di sana.', sorot: 'ayah' },
  { w: 'kakek', m: 'biasa', t: 'Saya sudah tua. Apa masih bisa belajar membaca Al-Qur\'an?' },
  { w: 'ayah', m: 'senang', t: 'Tentu bisa, Pak Umar. Satu ayat sehari, pelan-pelan. Saya juga masih terus belajar.' },
  { w: 'ibu', m: 'senang', t: 'Artinya saya tulis di buku ini, supaya tidak ada yang lupa.', gerak: [{ s: 'ibu', dgn: 'buku' }], dekat: 1.35 },
  { pindah: 'kebun', kenangan: 1, malam: 'subuh', pemain: { ayah: [-2.6, .5], ibu: [-1.5, .4], adik: [-2.3, 1.7] }, aku: [-1.3, 1.7], t: 'Tiga tahun berlalu. Pagi itu, kamu dan Ara berangkat belajar ke pesantren.' },
  { w: 'ibu', m: 'senang', t: 'Belajar yang rajin, ya, Nak. Kalian saling menjaga.', gerak: [{ s: 'ibu', a: 'hati' }] },
  { w: 'ayah', m: 'senang', t: 'Kalau kalian sudah pulang nanti, kita mengajar di mushola bersama-sama.' },
  { t: 'Kalian melambaikan tangan sampai Ayah dan Ibu tidak terlihat lagi.', gerak: [{ s: 'adik', ke: [1.6, 2.4], lihat: 'ayah' }, { s: 'kamu', ke: [2.3, 1.8], lihat: 'ibu' }], sorot: 'ibu' },
  { pindah: 'pesantren', pemain: { adik: [-.9, .3], ustaz: [2.3, -1.2] }, malam: 1, aku: [-.1, 1.1], t: 'Lima tahun yang lalu, di sebuah pesantren yang jauh dari desa…' },
  { t: 'Malam itu kamu dan adikmu, Ara, sedang belajar membaca Al-Qur\'an. Sepucuk surat datang untuk kalian.', gerak: [{ s: 'ustaz', ke: [.9, -.5] }], sorot: 'ustaz' },
  { w: 'ustaz', m: 'sedih', t: '{n}, Ara, ini surat dari Pak Umar. Duduklah dulu, Nak, lalu bacalah bersama.' },
  { t: 'Kamu membuka surat itu. Kamu dan Ara membacanya pelan-pelan.', gerak: [{ s: 'kamu', dgn: 'buku' }], sorot: 'kamu', dekat: 1.35, surat: ['Untuk {n} dan Ara,', 'Assalamu\'alaikum. Bapak menulis surat ini dengan hati yang sedih.', 'Ayah dan ibu kalian mengalami kecelakaan di perjalanan. Keduanya sudah berpulang.', 'Kalian tidak sendirian, Nak. Bapak akan menjemput kalian untuk proses pemakaman.', 'Pak Umar'] },
  { w: 'ustaz', m: 'sedih', t: 'Innā lillāhi wa innā ilaihi rāji\'ūn. Sesungguhnya kami milik Allah dan kepada-Nyalah kami kembali.', gerak: [{ s: 'ustaz', a: 'tunduk' }] },
  { w: 'adik', m: 'sedih', t: 'Kak… jadi Ayah dan Ibu tidak akan menjemput kita?', tears: 1, gerak: [{ s: 'kamu', dgn: '' }, { s: 'adik', dgn: 'tunduk' }], dekat: 1.35 },
  { duo: 1, tears: 1, t: 'Kamu memeluk Ara erat-erat. Malam itu, kalian berdua menangis bersama.', gerak: [{ s: 'kamu', ke: [-.45, .6], lihat: 'adik' }], sorot: 'adik', dekat: 1.5 },
  { w: 'kamu', m: 'sedih', t: 'Kakak di sini, Dik. Kita belajar sama-sama. Lima tahun lagi, sesudah Kakak lulus, kita kembali ke kampung untuk melanjutkan dakwah yang Ayah dan Ibu mulai tiga tahun lalu.', tears: 1, dekat: 1.4 }];
export const prolog = done => play(LALU, { last: 'Lima tahun kemudian ▸', done, skip: 1 });

/** the painted portrait of the family that hangs in the house (made in the city, before the move) */
function lukisan() { const f = document.createElement('div'); f.className = 'lukisan'; ['ayah', 'ibu', 'kamu', 'adik'].forEach(k => { const o = who(k), i = document.createElement('img'); i.alt = ''; i.className = k; i.src = portrait(o.look, o.av, 'senang', true); f.append(i); }); return f; }
/** Standing in front of the portrait (Ricky, 2026-12-30). The first time: missing them, a prayer, a promise. Later: a short prayer, once a day another
 *  thought. The prayer retells quran:17:24 (card); the hope rests on muslim:3084 and quran:52:21 (cards in the opening). Always "semoga". */
const POTRET = [
  { lukisan: 1, t: 'Lukisan keluargamu. Ayah, Ibu, kamu, dan Ara. Dulu seorang pelukis di kota membuatnya, sebelum kalian pindah ke kampung.' },
  { w: 'kamu', m: 'sedih', t: 'Ayah… Ibu… Aku kangen sekali.', tears: 1, dekat: 1.4 },
  { lukisan: 1, tears: 1, t: 'Matamu basah. Kamu mengusapnya, lalu mengangkat kedua tanganmu.', gerak: [{ s: 'kamu', dgn: 'doa' }], dekat: 1.4 },
  { kartu: 'quran:17:24' },
  { w: 'kamu', m: 'sedih', t: 'Ya Allah, ampunilah Ayah dan Ibu. Sayangilah mereka, seperti mereka menyayangi dan mendidikku waktu aku kecil. Aamiin.', gerak: [{ s: 'kamu', dgn: 'doa' }], dekat: 1.4 },
  { w: 'kamu', m: 'biasa', t: 'Aku ingat kata Ayah. Saleh itu terus memperbaiki diri. Jadi hari ini aku mau lebih baik daripada kemarin. Besok juga.', gerak: [{ s: 'kamu', dgn: '' }] },
  { w: 'kamu', m: 'biasa', t: 'Aku ingin Allah rida. Semoga semua yang Ayah dan Ibu ajarkan kepadaku juga jadi amal jariyah untuk mereka.' },
  { w: 'kamu', m: 'senang', t: 'Semoga nanti kita berkumpul lagi di surga, ya, Yah, Bu.', gerak: [{ s: 'kamu', a: 'hati' }] }];
const INGAT = ['Ayah selalu bilang, saleh itu terus memperbaiki diri. Hari ini aku mau memperbaiki satu hal kecil.', 'Ibu dulu menulis arti ayat-ayat di Buku Makna. Sekarang aku yang meneruskannya.', 'Kemarin aku sempat salah. Tidak apa-apa. Hari ini aku perbaiki.', 'Ara makin pandai mengaji. Ayah dan Ibu pasti senang melihatnya.', 'Kalau aku menolong orang, aku teringat Ayah dan Ibu.'];
export async function potret(uv, pertama, hari, done) { await loadRows(); const L = pertama ? POTRET : [{ lukisan: 1, t: 'Lukisan keluargamu. Ayah, Ibu, kamu, dan Ara.' }, { w: 'kamu', m: 'biasa', t: INGAT[hari % INGAT.length] }, { w: 'kamu', m: 'senang', t: 'Ya Allah, ampunilah Ayah dan Ibu, dan sayangilah mereka. Aamiin.', gerak: [{ s: 'kamu', dgn: 'doa' }], dekat: 1.35 }];
  play(L, { place: { tempat: 'kamar', pemain: {}, aku: uv }, last: 'Selesai ▸', done }); }

// The promise is a hope, never a guarantee: "semoga" (listed for the ustaz in docs/CONTENT_REVIEW.md).
const JANJI = [
  // The player is alone here (Ricky, 2026-12-31): the note, the tears, Ara asks why, and only then the memory of Father
  { t: 'Mushola itu gelap dan berdebu. Di rak kayu ada sebuah buku tua.', sorot: 'kamu' },
  { w: 'kamu', m: 'biasa', t: 'Ini Buku Makna. Tulisan Ayah dan Ibu…', gerak: [{ s: 'kamu', ke: [-1.2, -2.2], dgn: 'buku', a: 'seru' }], sorot: 'kamu' },
  { t: 'Di halaman pertamanya tertulis: "InsyaAllah Mushola ini, dan anak-anak kami {n} & Ara, jadi amal jariyah kami. Amin..."', sorot: 'kamu', dekat: 1.4 },
  { w: 'kamu', m: 'sedih', t: 'Ayah… Ibu…', tears: 1, sorot: 'kamu', dekat: 1.5 },
  { pindah: 'mushola', pemain: { adik: [-1.6, -.9] }, aku: [-1.2, -2.2], w: 'adik', m: 'biasa', t: 'Kak? Dari tadi aku mencari Kakak. Kata Pak Umar, Kakak ke sini.', gerak: [{ s: 'kamu', dgn: 'buku' }, { s: 'adik', dari: [-2.4, 1] }], sorot: 'adik' },
  { w: 'adik', m: 'sedih', t: 'Kakak menangis? Kenapa, Kak?', gerak: [{ s: 'adik', a: 'tanya' }], dekat: 1.35 },
  { w: 'kamu', m: 'sedih', t: 'Kakak teringat Ayah, Dik. Sore itu, sebelum kita berangkat ke pesantren…', tears: 1, dekat: 1.4 },
  // the memory: the talk of father and child (Ricky's words, 2026-12-30); the portrait at home (potret above) comes back to it
  { pindah: 'kebun', kenangan: 1, malam: 'sore', pemain: { ayah: [-2.6, .8] }, aku: [-1.5, 1.1], t: 'Lima tahun yang lalu, sehari sebelum kalian berangkat ke pesantren. Sore itu, Ayah mengajakmu bicara berdua.', dekat: 1.25 },
  { w: 'ayah', m: 'biasa', t: 'Nak, kamu tahu ga arti saleh itu apa?', dekat: 1.35 },
  { w: 'kamu', m: 'biasa', t: '"Baik", Yah?', dekat: 1.35 },
  { w: 'ayah', m: 'senang', t: 'Betul, tapi kurang lengkap.', dekat: 1.35 },
  { w: 'ayah', m: 'biasa', t: 'Saleh itu juga berarti terus memperbaiki. Akar kata saleh itu S-L-H, sama dengan "islah".', dekat: 1.35 },
  { w: 'kamu', m: 'khas', t: 'Jadi anak saleh bisa salah juga, Yah?', dekat: 1.35 },
  { w: 'ayah', m: 'senang', t: 'Namanya juga manusia. Yang penting, terus memperbaiki diri.', dekat: 1.35 },
  { w: 'ayah', m: 'senang', t: 'Semoga Ayah dan kamu jadi orang saleh, ya. InsyaAllah kita bisa ketemu lagi di surga.', gerak: [{ s: 'ayah', ke: [-2.15, .9], a: 'hati' }, { s: 'kamu', a: 'hati', t: 400 }], dekat: 1.45 },
  { w: 'ayah', m: 'senang', t: 'Pulang dari pesantren, Ayah akan cerita kenapa Allah suka dengan orang tua yang mendidik anak mereka jadi orang saleh.', dekat: 1.45 },
  { pindah: 'mushola', pemain: { adik: [-1.6, -.9] }, aku: [-1.2, -2.2], w: 'kamu', m: 'biasa', t: 'Ayah belum sempat menceritakannya, Dik. Tapi harapannya tertulis di buku ini.', gerak: [{ s: 'kamu', dgn: 'buku' }], sorot: 'kamu', dekat: 1.3 },
  { w: 'adik', m: 'sedih', t: 'Kak, amal jariyah itu apa?' },
  { w: 'kamu', m: 'biasa', t: 'Amal yang pahalanya terus mengalir, walaupun orangnya sudah meninggal. Rasulullah ﷺ pernah menjelaskannya.' },
  { kartu: 'muslim:3084' },
  { w: 'kamu', m: 'biasa', t: 'Jadi kita masih bisa berbuat sesuatu untuk Ayah dan Ibu. Kita jadi anak yang saleh, dan selalu mendoakan mereka.' },
  { w: 'adik', m: 'biasa', t: 'Apa kita bisa berkumpul lagi dengan Ayah dan Ibu, Kak?' },
  { kartu: 'quran:52:21' },
  { w: 'kamu', m: 'senang', t: 'Semoga Allah mengumpulkan kita semua di surga, Dik. Kita berusaha dan terus berdoa, ya.', gerak: [{ s: 'kamu', a: 'doa' }, { s: 'adik', a: 'doa' }] },
  { w: 'kamu', m: 'biasa', t: 'Bismillah. Aku berjanji akan berusaha jadi orang baik yang suka menolong.' },
  { w: 'kamu', m: 'senang', t: 'Aku juga akan selalu dekat dengan Ara, supaya Ara bisa mencontoh yang baik dariku.', gerak: [{ s: 'kamu', a: 'hati' }] },
  { w: 'adik', m: 'senang', t: 'Aku ikut, Kak! Kita mulai dari mushola ini, ya.', gerak: [{ s: 'adik', a: 'lompat' }] },
  { t: 'Kalian menyapu lantai dan menyalakan satu lampu. Musholanya tidak gelap lagi.', gerak: [{ s: 'kamu', dgn: 'lampu', a: 'kilau' }, { s: 'adik', a: 'kilau', t: 300 }], dekat: 1.15 }];
export async function janji(done) { await loadRows(); play(JANJI, { place: { tempat: 'mushola', pemain: {}, aku: [-1.2, -1.2] }, last: 'Pulang ke Pak Umar ▸', done }); }

// Ayah 5 and asking people for help (Ricky's words, 2027-01-01): not to worship or pray to gods made by people or to graves; helping each
// other is what Allah tells us to do (quran:5:2, the part that is quoted; the whole ayah stays under "Lihat lengkap").
const TOLONG = [
  { w: 'kamu', m: 'biasa', t: 'Begini, Dik. Ayat ini melarang kita memohon kepada tuhan buatan manusia, misalnya patung. Memohon kepada kuburan leluhur juga tidak boleh.' },
  { w: 'adik', m: 'biasa', t: 'Kalau minta tolong Pak Umar mengangkat air?', gerak: [{ s: 'adik', a: 'tanya' }] },
  { w: 'kamu', m: 'senang', t: 'Itu boleh. Buktinya, Allah malah menyuruh kita saling menolong.' },
  { kartu: 'quran:5:2' },
  { w: 'adik', m: 'senang', t: 'Oh, begitu! Jadi kita berdoa hanya kepada Allah, dan dengan sesama manusia kita saling menolong.', gerak: [{ s: 'adik', a: 'lompat' }] },
  { w: 'kamu', m: 'senang', t: 'Betul! Kalau warga butuh bantuan, kita juga harus mau menolong.', gerak: [{ s: 'kamu', a: 'hati' }] }];
export async function tolong(done) { await loadRows(); play(TOLONG, { place: { tempat: 'kebun', pemain: { adik: [-.4, .5] }, aku: [.7, .9] }, last: 'Selesai ▸', done }); }

// Welcome home (Ricky, 2027-01-02): one gathering in the open place beside the mushola instead of a long walk from house to house. Nobody introduces
// themselves: the two lived here for three years and came home now and then from the pesantren. It follows Adik's question about asking for
// help. What troubles people later is only hinted at. No ayah, hadith or claim about religion is told here.
const KELILING = [
  { pindah: 'desa', pemain: { kakek: [3.3, 1.0], kades: [4.5, .5], sari: [4.1, 4.5], sekar: [4.8, 4.7], rahma: [5.6, 4.8], laila: [3.3, 4.9], rina: [6.3, 4.5], tono: [2.6, 1.7], hasan: [2.3, 2.5], darto: [2.6, 3.4], joko: [2.3, 4.2], wiryo: [5.9, 3.3], raka: [3.5, 2.1], bima: [4.4, 1.6], dodi: [5.4, 1.7], adik: [5.2, 2.9] }, aku: [4.4, 3.0], t: 'Di samping mushola, warga sudah berkumpul menunggu kalian.', sorot: 'kades' },
  { w: 'kades', m: 'senang', t: 'Nah, itu mereka! Selamat pulang, {n}, Ara!' },
  { w: 'sari', m: 'senang', t: 'Sudah tinggi sekali kalian. Waktu terakhir pulang, belum setinggi ini.' },
  { w: 'rahma', m: 'senang', t: 'Ini pisang goreng, baru diangkat. Yang pinggirnya garing, kesukaan ibumu dulu.', gerak: [{ s: 'adik', a: 'lompat' }] },
  { w: 'bima', m: 'biasa', t: 'Kali ini kalian tidak pergi lagi, kan?' },
  { w: 'kamu', m: 'senang', t: 'Tidak, Bima. Sekarang kami tinggal di sini.', gerak: [{ s: 'bima', a: 'lompat', t: 500 }] },
  { w: 'raka', m: 'senang', t: 'Asyik! Tim bola rotan kita lengkap lagi!', gerak: [{ s: 'raka', a: 'lompat' }, { s: 'dodi', a: 'lompat', t: 200 }] },
  { w: 'kades', m: 'biasa', t: 'Sejak ayah dan ibumu tiada, anak-anak ini belum punya guru mengaji lagi, {n}.' },
  { w: 'kamu', m: 'biasa', t: 'Yang sudah kupelajari, akan kubagikan kepada mereka, Pak. Tolong bantu kami juga, ya.' },
  { w: 'kakek', m: 'senang', t: 'Tentu. Kalau ada yang datang membawa masalah, dengarkan dulu baik-baik. Di sini kita saling menolong.', gerak: [{ s: 'adik', a: 'hati' }] }];
export const keliling = done => play(KELILING, { last: 'Pulang ke kebun ▸', done, skip: 1 });
