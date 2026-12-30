// mengaji.js — Qur'an class for the children in the mushola, every 7th day (Ricky, 2026-12-30): a short scene, then the letter game.
// The player is the teacher, as Ayah and Ibu were here (Ricky, 2026-12-30), and the village children are the pupils, on day 7, 14, 21 … until just before Magrib. The player
// prepares from the notes of Ustaz Hamid (js/prolog.js) and then says each word for the children, who copy what they hear. It is an extra: it never blocks a
// surah or a story. One class = one letter that Indonesian children mix up with another: how to say it, three times "which letter do
// you hear?" (the qari's words), then reading words aloud. Reading is judged sharply by js/huruf.js, on this device. A letter is
// 'jelas' only when every word was read right; otherwise it comes back in a later class. After three tries the child may go on.
// Where the phone cannot judge (no memory, offline, no microphone) a parent does. The words are only ones the judge told apart
// reliably in the test of 2026-12-30 (docs/PROGRESS.md). The tips on how to say a letter are listed in docs/CONTENT_REVIEW.md.
import { $, esc, layer, panel } from './ui.js';
import { S, save, hasBook } from './state.js';
import { AW, BY, SURAHS } from './data.js';
import { play, sfx, stopAudio, voice } from './audio.js';
import { addXP, flushNotes } from './progress.js';
import { backBtn, celebrate, fwdBtn, stepNav } from './lesson.js';
import { portrait } from './render.js';
import { blok } from './adegan.js';
import { who } from './cerita.js';
import { record, primeMic } from './recite.js';
import { logActivity } from './api.js';
import { t as L10 } from './i18n.js';
import { stage, sayBox, farm, idleDialog, murid } from './farm.js';

export const TIAP = 7, TUTUP = 11.5 * 60;      // every 7 days; closes at 17:30 (S.min 0 = 06:00)
export const adaKelas = () => hasBook() && S.day % TIAP === 0 && S.min < TUTUP && !(S.ngaji && S.ngaji.d === S.day);

const A = 'adik', K = 'kamu', M = 'murid', N = 'murid2';   // M, N: two of the children who came today
/* x letter · mirip: what it is mixed up with · cara: how to say it · dengar: [word, letter heard] · baca: [word, letter, sounds it may have (js/huruf.js)] */
export const HURUF = [
  { x: 'ح', nama: 'ḥa', mirip: ['ه'], cara: 'Ḥa keluar dari tengah tenggorokan. Napasnya terasa hangat dan bersih, seperti waktu kita meniup kaca supaya berembun. Ha yang biasa (ه) keluar dari tempat yang lebih dalam.',
    dengar: [['108002003', 'ح'], ['111005002', 'ه'], ['112001004', 'ح']], baca: [['112001004', 'ح', ['ءَحَد', 'ءَحَدڇ', 'ءَحَدُن']], ['108002003', 'ح', ['وَنحَر']], ['001001004', 'ح', ['ءَررَحِۦۦم', 'ررَحِۦۦم', 'ررَحِۦۦمِ']]],
    adegan: [[A, 'biasa', 'Kak, waktu aku membaca Al-Ikhlas, rasanya ada huruf yang belum pas.'], [K, 'biasa', 'Coba baca kata terakhir di ayat pertama, Dik.'], ['', '', 'Ara membacanya pelan-pelan. Huruf ḥa-nya terdengar seperti ha yang biasa.'], [K, 'senang', 'Itu sering terjadi, karena di bahasa kita tidak ada bunyi ḥa. Ayo kita latih bersama.']] },
  { x: 'ع', nama: "'ain", mirip: ['ء'], cara: "'Ain keluar dari tengah tenggorokan, tempat yang sama dengan ḥa, tetapi bersuara. Hamzah (ء) keluar dari pangkal tenggorokan, seperti a di awal kata \"ayam\".",
    dengar: [['105002002', 'ع'], ['110002001', 'ء'], ['001005002', 'ع']], baca: [['001005002', 'ع', ['نَعبُدُ', 'نَعبُد', 'نَعبُدڇ']], ['105002002', 'ع', ['يَجڇعَل', 'يَجعَل']], ['107007002', 'ع', ['ءَلمَااعُۥۥن', 'ءَلمَااعُۥۥنَ']]],
    adegan: [[M, 'khas', "Kenapa 'ain susah sekali? Tenggorokanku sampai geli!"], [K, 'senang', 'Di pesantren aku juga lama belajarnya. Pelan-pelan saja.'], [K, 'biasa', "Jangan ditekan terlalu keras. Hari ini kita cari tempat keluarnya 'ain."]] },
  { x: 'ص', nama: 'ṣad', mirip: ['س'], cara: 'Ṣad dan sin (س) sama-sama mendesis. Bedanya, waktu membaca ṣad pangkal lidah terangkat, jadi bunyinya tebal. Sin dibaca tipis.',
    dengar: [['108002001', 'ص'], ['105003001', 'س'], ['107004002', 'ص']], baca: [['108002001', 'ص', ['فَصَللِ']], ['107004002', 'ص', ['لِلمُصَللِۦۦن', 'لِلمُصَللِۦۦنَ']], ['107005004', 'ص', ['صَلَااتِهِم']]],
    adegan: [[M, 'biasa', 'Ṣad dan sin kok mirip sekali? Dua-duanya mendesis.'], [K, 'senang', 'Telingamu tajam! Memang dua-duanya mendesis. Tetapi yang satu tebal, yang satu tipis.'], [K, 'biasa', 'Kita dengarkan dulu baik-baik, baru menirukan.']] },
  { x: 'ق', nama: 'qaf', mirip: ['ك'], cara: 'Qaf keluar dari pangkal lidah yang paling belakang, dan bunyinya tebal. Kaf (ك) sedikit lebih ke depan, dan bunyinya tipis.',
    dengar: [['113003005', 'ق'], ['105001003', 'ك'], ['113002004', 'ق']], baca: [['113002004', 'ق', ['خَلَق', 'خَلَقڇ', 'خَلَقَ']], ['001006003', 'ق', ['ءَلمُستَقِۦۦم', 'ءَلمُستَقِۦۦمَ', 'لمُستَقِۦۦم']], ['113003005', 'ق', ['وَقَب', 'وَقَبڇ', 'وَقَبَ']]],
    adegan: [[K, 'biasa', 'Dalam bahasa Arab, qalb artinya hati. Kalau qaf-nya dibaca kaf, jadi kalb. Artinya anjing.'], [A, 'khas', 'Wah, jauh sekali bedanya!'], [M, 'biasa', 'Cuma satu huruf, tetapi artinya berubah. Jadi harus jelas, ya.'], [K, 'senang', 'Betul. Ayo kita latih qaf.']] },
  { x: 'ط', nama: 'ṭa', mirip: ['ت'], cara: 'Ṭa dan ta (ت) keluar dari tempat yang sama: ujung lidah menyentuh pangkal gigi depan atas. Waktu membaca ṭa pangkal lidah terangkat, jadi bunyinya tebal.',
    dengar: [['107003004', 'ط'], ['105001002', 'ت'], ['105003003', 'ط']], baca: [['106004002', 'ط', ['ءَطعَمَهُم']], ['107003004', 'ط', ['طَعَاام', 'طَعَاامِ']], ['105003003', 'ط', ['طَيرَاا', 'طَيرَن']]],
    adegan: [[M, 'biasa', 'Kenapa ṭa terdengar lebih berat daripada ta?'], [K, 'biasa', 'Karena pangkal lidahmu naik. Coba ucapkan keduanya bergantian, lalu rasakan.'], ['', '', 'Anak-anak mencobanya bersama-sama. Mushola jadi ramai sebentar.'], [K, 'senang', 'Bagus. Sekarang satu per satu, ya.']] },
  { x: 'ذ', nama: 'dzal', mirip: ['ز', 'د'], cara: 'Waktu membaca dzal, ujung lidah menyentuh ujung gigi depan atas, dan udaranya tetap mengalir. Kalau lidahnya di belakang gigi, bunyinya jadi zai (ز). Kalau udaranya tertahan, jadi dal (د).',
    dengar: [['107002001', 'ذ'], ['113005005', 'د'], ['111003003', 'ذ']], baca: [['107002001', 'ذ', ['فَذَاالِك', 'فَذَاالِكَ']], ['111003003', 'ذ', ['ذَاات', 'ذَااتَ']], ['114005001', 'ذ', ['ءَللَذِۦۦ']]],
    adegan: [[K, 'biasa', 'Sentuhkan ujung lidah ke ujung gigi atas, lalu alirkan suaranya pelan-pelan.'], [A, 'senang', 'Dzzz… gigiku geli, Kak!'], [K, 'senang', 'Nah, kalau terasa geli, biasanya tempatnya sudah benar.']] },
  { x: 'خ', nama: 'kha', mirip: ['ح', 'ك'], cara: 'Kha keluar dari ujung tenggorokan, bagian yang paling dekat dengan mulut. Bunyinya sedikit berdesir. Ghain (غ) keluar dari tempat yang sama, tetapi bersuara.',
    dengar: [['110002003', 'خ'], ['112001004', 'ح'], ['113002004', 'خ']], baca: [['113002004', 'خ', ['خَلَق', 'خَلَقڇ', 'خَلَقَ']], ['110002003', 'خ', ['يَدخُلُۥۥن', 'يَدخُلُۥۥنَ', 'يَدڇخُلُۥۥن']], ['110003004', 'غ', ['وَستَغفِره', 'وَستَغفِرهُ'], ['ع']]],
    adegan: [[A, 'senang', 'Bunyi kha seperti orang mendengkur, ya, Kak? Seperti Pak Umar kalau tidur siang!'], [N, 'senang', 'Hahaha! Khhh… khhh…'], [K, 'khas', 'Sst, nanti Pak Umar dengar.'], [K, 'senang', 'Tempat keluarnya memang berdekatan. Tetapi kha dibaca lebih halus.']] },
  { x: 'ض', nama: 'ḍad', mirip: ['د'], cara: 'Waktu membaca ḍad, tepi lidah menempel pada gigi geraham atas, dan bunyinya tebal. Dal (د) memakai ujung lidah, dan bunyinya tipis.',
    dengar: [['105002005', 'ض'], ['113005005', 'د'], ['001007006', 'ض']], baca: [['001007006', 'ض', ['ءَلمَغضُۥۥب', 'ءَلمَغضُۥۥبِ', 'ءَلمَغضُۥۥبڇ']], ['105002005', 'ض', ['تَضلِۦۦل', 'تَضلِۦۦلِن']]],
    adegan: [[K, 'biasa', 'Hari ini ḍad. Ini termasuk huruf yang paling sulit. Aku dulu juga lama belajarnya.'], [A, 'biasa', 'Kakak juga pernah salah?'], [K, 'senang', 'Sering. Ustaz Hamid sabar sekali mengajariku. Yang penting kita mau mengulang.']] },
];
const PERTAMA = [['', '', 'Anak-anak sudah duduk di mushola. Semuanya melihat ke arahmu.'], [A, 'senang', 'Teman-teman, ini kakakku! Lima tahun Kakak belajar di pesantren. Mulai hari ini Kakak yang mengajar kita mengaji.'], [K, 'khas', 'Dulu Ayah dan Ibu yang mengajar di sini, Dik. Sekarang Kakak. Rasanya deg-degan juga…'],
  [A, 'senang', 'Kakak kan punya catatan dari Ustaz Hamid. Pelan-pelan saja, seperti kata Ayah dulu.'], [K, 'senang', "Assalamu'alaikum, teman-teman! Setiap tujuh hari kita belajar mengucapkan satu huruf Al-Qur'an dengan jelas."], [M, 'senang', "Wa'alaikumussalam! Kami sudah siap."], [N, 'biasa', 'Aku duduk paling depan, ya. Supaya jelas mendengarnya.']];

const WORD = Object.fromEntries(SURAHS.flatMap(no => BY[no].ayat.flatMap(a => a.w.map(w => [w.a, { ...w, no }]))));
const cat = () => S.ngaji = S.ngaji || { n: 0, d: 0, jelas: {}, coba: {} };
/** the letter of this class: one that is not clear yet and was tried least; when all are clear, in turn */
export function hurufKini() { const c = cat(), belum = HURUF.filter(h => !c.jelas[h.x]); if (!belum.length) return HURUF[c.n % HURUF.length]; return belum.reduce((a, b) => (c.coba[b.x] || 0) < (c.coba[a.x] || 0) ? b : a); }

const Q = Math.SQRT1_2, uv = (x, z) => [(x - z) * Q, (x + z) * Q];
export const TEMPAT = { guru: uv(.35, -2.2), adik: uv(-.35, -.55), bima: uv(-1.6, .45), dodi: uv(-.7, .55), raka: uv(2.3, -.45), laila: uv(1.3, .55), rina: uv(2.2, .55), sekar: uv(.3, .65) };

/** The class: the scene line by line, then the game. */
export function mulai() {
  const h = hurufKini(), first = !cat().n, L = [...(first ? PERTAMA : [['', '', 'Anak-anak sudah duduk rapi di mushola. Kamu berdiri di depan dan membuka pelajaran.']]), ...h.adegan], anak = murid().filter(k => k !== A), putar = anak.map((_, i) => anak[(i + cat().n) % anak.length]), siapa = s => s === M ? putar[0] || A : s === N ? putar[1] || putar[0] || A : s;
  const pemain = Object.fromEntries([A, ...anak].map(k => [k, TEMPAT[k]])), base = { tempat: 'mushola', pemain, aku: TEMPAT.guru }; let on = 0;
  const go = async (i, back) => { on = i; const [s0, rasa, teks] = L[i], s = siapa(s0); stopAudio();
    await stage(base, { ...blok(base, L.map(() => ({})), 0, i), mundur: back, gerak: Object.keys(pemain).map(k => ({ s: k, lihat: 'kamu' })), siapa: s, rasa, teks }); if (on !== i) return; layer.replaceChildren();
    sayBox(s ? who(s) : null, teks, { mood: rasa, prev: i ? () => go(i - 1, true) : null, next: () => i + 1 < L.length ? go(i + 1) : main(h, () => go(i, true)), label: i + 1 < L.length ? L10('Lanjut ▸') : L10('Mulai mengajar ▸') }); };
  return go(0); }

/** The letter game. Pages are made once and kept, so going back shows them as they were. */
export function main(h, kembali) {
  import('./huruf.js').then(m => { hakim = m; if (!m.pernahGagal()) pasang(); else tolak = true; }).catch(() => { tolak = true; }); // the judge gets ready while the child listens
  let hakim = null, siap = false, tolak = false, muat = 0, i = 0, selesai = false, ganti = false; const lulus = {}, tunggu = new Set(), kabar = () => tunggu.forEach(f => f());
  const pasang = () => hakim.siapkan(n => { muat = n; kabar(); }).then(() => { siap = true; if (!pn.isConnected) hakim.lepas(); kabar(); }).catch(() => { tolak = true; kabar(); });
  const pn = panel(L10('Mengajar di Mushola'), L10('Huruf {0}', [h.nama]), () => {}, () => { stopAudio(); if (siap) hakim.lepas(); if (!ganti && !selesai) { farm(); idleDialog(); } });
  const body = pn.querySelector('.pbody'), besar = c => `<span class="hrf ar" lang="ar" translate="no">${c}</span>`, dengarkan = id => { stopAudio(); return play(AW(id)); };
  const bab = [cara, ...h.dengar.map(d => () => telinga(d)), ...h.baca.map(d => () => baca(d))], pages = [];
  const buka = k => { stopAudio(); i = k; pages[k] = pages[k] || bab[k](); body.replaceChildren(pages[k]); };
  const nav = (v, next) => v.querySelector('.nv').replaceChildren(stepNav(next && fwdBtn(() => i + 1 < bab.length ? buka(i + 1) : tamat(), i + 1 < bab.length ? 'Lanjut ▸' : 'Selesai ▸'), i ? backBtn(() => buka(i - 1)) : kembali && backBtn(() => { ganti = true; if (siap) hakim.lepas(); layer.replaceChildren(); kembali(); })));
  function cara() { const v = $(`<div class="frame ngaji"><h2>${esc(L10('Cara membaca {0}', [h.nama]))}</h2><div class="hrfs">${besar(h.x)}</div><p class="small">Dari catatan Ustaz Hamid. Pelajari dulu, lalu ajarkan.</p><p class="lead">${esc(L10(h.cara))}</p><button class="btn blue block" type="button">▶ Dengar contohnya</button><div class="nv"></div></div>`);
    v.querySelector('.btn.blue').onclick = () => dengarkan(h.baca[0][0]); nav(v, true); return v; }
  function telinga([id, benar]) { const w = WORD[id], salahnya = benar === h.x ? h.mirip[h.mirip.length - 1] : benar, v = $(`<div class="frame ngaji"><h2>Huruf mana yang kamu dengar?</h2><button class="btn blue block" type="button" id="dgr">▶ Dengar</button><div class="hrfs pil"></div><div class="fb" aria-live="polite"></div><div class="nv"></div></div>`), fb = v.querySelector('.fb'); let ok = false;
    [h.x, salahnya].sort().forEach(c => { const b = $(`<button class="opt" type="button">${besar(c)}</button>`); b.onclick = () => { if (ok) return; if (c === benar) { ok = true; b.classList.add('good'); sfx.good(); fb.className = 'fb good'; fb.innerHTML = `${esc(L10('Betul! Katanya:'))} <span class="ar" lang="ar" translate="no" style="font-size:26px">${esc(w.ar)}</span>`; nav(v, true); } else { sfx.bad(); fb.className = 'fb bad'; fb.textContent = L10('Belum tepat. Dengarkan sekali lagi.'); dengarkan(id); } }; v.querySelector('.pil').append(b); });
    v.querySelector('#dgr').onclick = () => dengarkan(id); nav(v, false); return v; }
  function baca([id, x, bunyi, mirip = h.mirip]) { const w = WORD[id], v = $(`<div class="frame ngaji"><h2>Contohkan kata ini untuk anak-anak</h2><div class="hrfs">${besar(x)}</div><div class="kata ar" lang="ar" translate="no">${esc(w.ar)}</div><p class="small">${esc(L10('Dari Surat {0}', [BY[w.no].name]))}</p>
      <div class="fb" aria-live="polite"></div><div class="row"><button class="btn blue" type="button" id="dgr">▶ Dengar</button><button class="btn green" type="button" id="mic">🎙️ Baca</button></div><div class="ngbar"><i></i></div><div class="row" id="lagi"></div><div class="nv"></div></div>`);
    const fb = v.querySelector('.fb'), mic = v.querySelector('#mic'), dgr = v.querySelector('#dgr'), lagi = v.querySelector('#lagi'), bar = v.querySelector('.ngbar i'); let kali = 0, sibuk = false, stop = null, suara = null;
    const bilang = (k, t) => { fb.className = 'fb ' + k; fb.textContent = t; };
    const status = () => { if (sibuk || lulus[id]) return; if (siap || tolak) { mic.disabled = false; if (!kali) bilang('', L10(siap ? 'Ketuk 🎙️, lalu baca satu kata ini saja.' : 'HP ini belum bisa menilai huruf. Ketuk 🎙️ untuk merekam, lalu minta Ayah atau Bunda menilainya.')); } else { mic.disabled = true; bilang('', muat ? L10('Menyiapkan pendengar huruf… {0}%', [Math.min(99, Math.round(100 * muat / 23173931))]) : L10('Menyiapkan pendengar huruf…')); } };
    const benar = oleh => { lulus[id] = oleh; sfx.good(); bilang('good', L10('MasyaAllah, huruf {0} jelas! Anak-anak bisa menirukannya.', [x])); mic.textContent = L10('🎙️ Baca lagi'); nav(v, true); };
    const orangtua = () => { const y = $('<button class="btn green" type="button">✓ Sudah benar</button>'), n = $('<button class="btn ghost" type="button">Ulangi lagi</button>'); y.onclick = () => { lagi.replaceChildren(dariSuara()); benar('orangtua'); }; n.onclick = () => { lagi.replaceChildren(); bilang('', L10('Dengarkan contohnya, lalu coba lagi.')); if (kali >= 3) nav(v, true); }; return [y, n]; };
    const dariSuara = () => { if (!suara) return ''; const b = $('<button class="btn ghost" type="button">🔁 Dengar suaraku</button>'); b.onclick = () => { stopAudio(); play(suara); }; return b; };
    dgr.onclick = () => { if (!sibuk) dengarkan(id); };
    mic.onclick = async () => { if (sibuk) { stop && stop(); return; } primeMic(); stopAudio(); sibuk = true; dgr.disabled = true; lagi.replaceChildren(); mic.textContent = L10('⏹️ Selesai'); bilang('', L10('Silakan baca, anak-anak mendengarkan…')); v.querySelector('.nv').inert = true; let pesan = null, r = null;
      try { r = await record({ maxMs: 6000, silenceMs: 900, stopper: f => stop = f, onLevel: q => { bar.style.width = Math.round(q * 100) + '%'; } }); } catch (e) { pesan = e.name === 'NotAllowedError' ? L10('Mikrofon belum diizinkan. Izinkan di pengaturan browser, atau minta Ayah atau Bunda menilai langsung.') : L10('Mikrofon belum aktif. Ketuk 🎙️ sekali lagi.'); }
      stop = null; bar.style.width = '0'; mic.disabled = true; mic.textContent = L10('🎙️ Baca lagi');
      const buka2 = () => { sibuk = false; mic.disabled = dgr.disabled = false; v.querySelector('.nv').inert = false; };
      if (!r) { buka2(); kali++; bilang('bad', pesan); lagi.replaceChildren(...orangtua()); return; }
      if (suara) URL.revokeObjectURL(suara); suara = wav(r.pcm);
      if (!r.heard) { buka2(); bilang('', L10('Suaramu belum terdengar. Dekatkan HP, lalu baca lagi.')); return; }
      kali++; if (!siap) { buka2(); bilang('', L10('Bandingkan suaramu dengan contohnya. Apakah hurufnya sudah sama?')); lagi.replaceChildren(dariSuara(), ...orangtua()); return; }
      bilang('', L10('Sebentar, anak-anak sedang menirukan…')); await new Promise(z => setTimeout(z, 60)); let k = null; try { k = await hakim.periksa(r.pcm, bunyi, x, mirip); } catch (e) {} buka2(); lagi.replaceChildren(dariSuara());
      if (k) logActivity('ngaji', { word: id, letter: x, result: k.hasil, other: k.lain, sure: k.yakin, heard: k.dengar, try: kali });
      if (k && k.hasil === 'benar') return benar('model'); if (lulus[id]) return bilang('', L10('Yang ini belum sejelas tadi. Boleh dicoba lagi.'));
      if (k && k.hasil === 'salah') { sfx.bad(); bilang('bad', L10('Hampir! Huruf {0} terdengar seperti {1}, jadi anak-anak ikut membaca {1}. Dengarkan contohnya, lalu coba lagi.', [x, k.lain])); } else bilang('', L10('Anak-anak belum jelas mendengarnya. Baca sekali lagi, pelan dan jelas.'));
      if (kali >= 3) { nav(v, true); if (!v.querySelector('.boleh')) v.querySelector('.nv').before($('<p class="small boleh">Kamu boleh lanjut dulu. Huruf ini kita ulang di pertemuan lain.</p>')); } };
    tunggu.add(status); status(); nav(v, false); return v; }
  function tamat() { if (selesai) return; selesai = true; stopAudio(); if (siap) hakim.lepas(); const c = cat(), n = h.baca.length, k = h.baca.filter(b => lulus[b[0]]).length, semua = k === n, koin = 5 + 5 * k; c.n++; c.d = S.day; c.coba[h.x] = (c.coba[h.x] || 0) + 1; if (semua) c.jelas[h.x] = S.day; S.coins += koin; save(); layer.replaceChildren(); sfx.fanfare(); voice('winner', 150);
    logActivity('ngaji_selesai', { letter: h.x, ok: k, of: n });
    celebrate(semua ? L10('Huruf {0} sudah jelas!', [h.nama]) : L10('Alhamdulillah, selesai mengajar'), `${semua ? L10('Semua kata kamu baca dengan benar.') : L10('{0} dari {1} kata sudah jelas. Huruf ini kita ulang di pertemuan lain.', [k, n])} ${L10('Kelas berikutnya tujuh hari lagi.')} ${L10('+{0} Koin Makna.', [koin])}`, portrait(null, S.avatar), () => { addXP(10 + 5 * k); farm(); idleDialog(); setTimeout(flushNotes, 500); }, semua ? 3 : k ? 2 : 1, 1); }
  buka(0); }

/** a recording as a sound the player can hear (kept only while the page is open) */
function wav(x) { const d = new DataView(new ArrayBuffer(44 + x.length * 2)), s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return URL.createObjectURL(new Blob([d], { type: 'audio/wav' })); }
