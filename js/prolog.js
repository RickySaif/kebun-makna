// prolog.js — the two scenes that start the story (Nurul, 2026-12-28).
// prolog(): five years before the game, at the pesantren where the player and their little brother Ara are studying, a letter
// from Kakek Umar tells them that their parents have died in an accident; they open and read it themselves. janji(): home again, the two find the parents' Buku Makna in
// the neglected mushola, read the note on its first page, and the player makes a promise.
// The story is set before radio, TV and the internet: news comes by letter, and in a village without a teacher or books
// people can only ask each other. Ayah and hadith come word for word from content/cerita/sumber.json (the sources library).
// House rule: every step can be walked back. "Lewati" skips the first scene.
import { S } from './state.js';
import { layer, panel, $, esc } from './ui.js';
import { blok } from './adegan.js';
import { stage, sayBox } from './farm.js';
import { who } from './cerita.js';
import { backBtn, fwdBtn, stepNav } from './lesson.js';
import { sourceCard } from './social.js';
import { t as L10 } from './i18n.js';
let rows = null;
const loadRows = async () => { rows = rows || await (await fetch(new URL('../content/cerita/sumber.json', import.meta.url).href)).json(); };
/** walk through steps {w speaker, m mood, t text} | {kartu source id}; done() once at the end; leave() when a card is closed */
function play(L, { place, last, done, skip, leave, title }) { let i = 0, over = false; const end = () => { if (over) return; over = true; layer.replaceChildren(); done(); };
  const go = async k => { if (over) return; if (k >= L.length) return end(); const mundur = k < i; i = k; const l = L[k]; await stage({ ...place, tears: l.tears }, { ...blok(place, L, 0, k), mundur, gerak: l.gerak || [], sorot: l.sorot, dekat: l.dekat, siapa: l.w, rasa: l.m, teks: l.t }); if (i !== k || over) return; const prev = k ? () => go(k - 1) : null, next = () => go(k + 1);
    if (l.kartu) { const pn = panel(title, '', () => {}, () => { over = true; leave(); }), f = $(`<div class="frame"><h2 style="margin:0 0 6px">${esc(L10(l.kartu.startsWith('quran') ? 'Allah berfirman' : 'Dari Rasulullah ﷺ'))}</h2><div class="cc"></div></div>`); f.querySelector('.cc').append(sourceCard({ ...rows[l.kartu], kind: l.kartu.split(':')[0] })); f.append(stepNav(fwdBtn(next), prev && backBtn(prev))); pn.querySelector('.pbody').replaceChildren(f); return; }
    layer.replaceChildren(); sayBox(l.w ? who(l.w) : null, l.t, { mood: l.m, duo: l.duo && [{ av: S.avatar }, who('adik')], surat: l.surat, next, prev, skip: skip && end, label: k === L.length - 1 ? last : 'Lanjut ▸' }); };
  go(0); }

const LALU = [
  { t: 'Lima tahun yang lalu, di sebuah pesantren yang jauh dari desa…' },
  { t: 'Malam itu kamu dan adikmu, Ara, sedang belajar membaca Al-Qur\'an. Sepucuk surat datang untuk kalian.', gerak: [{ s: 'ustaz', ke: [.9, -.5] }], sorot: 'ustaz' },
  { w: 'ustaz', m: 'biasa', t: '{n}, Ara, ini surat dari Kakek Umar. Duduklah dulu, Nak, lalu bacalah bersama.' },
  { t: 'Kamu membuka surat itu. Kamu dan Ara membacanya pelan-pelan.', gerak: [{ s: 'kamu', dgn: 'buku' }], sorot: 'kamu', dekat: 1.35, surat: ['Untuk {n} dan Ara,', 'Assalamu\'alaikum. Kakek menulis surat ini dengan hati yang sedih.', 'Ayah dan ibu kalian mengalami kecelakaan di perjalanan. Keduanya sudah berpulang.', 'Kalian tidak sendirian, Nak. Kakek akan menjemput kalian untuk proses pemakaman.', 'Kakek Umar'] },
  { w: 'ustaz', m: 'sedih', t: 'Innā lillāhi wa innā ilaihi rāji\'ūn. Sesungguhnya kami milik Allah dan kepada-Nyalah kami kembali.', gerak: [{ s: 'ustaz', a: 'tunduk' }] },
  { w: 'adik', m: 'sedih', t: 'Kak… jadi Ayah dan Ibu tidak akan menjemput kita?', tears: 1, gerak: [{ s: 'kamu', dgn: '' }, { s: 'adik', dgn: 'tunduk' }], dekat: 1.35 },
  { duo: 1, tears: 1, t: 'Kamu memeluk Ara erat-erat. Malam itu, kalian berdua menangis bersama.', gerak: [{ s: 'kamu', ke: [-.45, .6], lihat: 'adik' }], sorot: 'adik', dekat: 1.5 },
  { w: 'kamu', m: 'sedih', t: 'Kakak di sini, Dik. Kita belajar sama-sama. Lima tahun lagi, sesudah Kakak lulus, kita kembali ke kampung untuk melanjutkan dakwah yang Ayah dan Ibu mulai dua tahun lalu.', tears: 1, dekat: 1.4 }];
export const prolog = done => play(LALU, { place: { tempat: 'pesantren', pemain: { adik: [-.9, .3], ustaz: [2.3, -1.2] }, malam: 1, aku: [-.1, 1.1] }, last: 'Lima tahun kemudian ▸', done, skip: 1 });

// The promise is a hope, never a guarantee: "semoga" (listed for the ustaz in docs/CONTENT_REVIEW.md).
const JANJI = [
  { t: 'Mushola itu gelap dan berdebu. Di rak kayu ada sebuah buku tua. Ara menyusulmu masuk.', gerak: [{ s: 'adik', dari: [-2.4, 1] }], sorot: 'adik' },
  { w: 'kamu', m: 'biasa', t: 'Ini Buku Makna. Tulisan Ayah dan Ibu…', gerak: [{ s: 'kamu', ke: [-1.2, -2.2], dgn: 'buku', a: 'seru' }], sorot: 'kamu' },
  { t: 'Di halaman pertamanya tertulis: "InsyaAllah Mushola ini, dan anak-anak kami {n} & Ara, jadi amal jariyah kami. Amin..."', sorot: 'kamu', dekat: 1.4 },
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
export async function janji(done, leave) { await loadRows(); play(JANJI, { place: { tempat: 'mushola', pemain: { adik: [-1.6, -.9] } }, last: 'Pulang ke Kakek ▸', done, leave, title: 'Buku Makna' }); }
