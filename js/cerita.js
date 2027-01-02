// cerita.js — the human stories that follow a surah (Nurul, 2026-12-28): after a surah is learned, two or three
// tensions between villagers play out in the village, one at a time, and a part of the surah is taught again in each.
// The next surah opens only when they are resolved (state.js pendingStory/activeEvent). Stories: content/cerita/<no>.json;
// every ayah and hadith on a card is copied word for word from the `sources` library (content/cerita/sumber.json).
// House rule (back and forth): every step can be walked back; an answered question keeps its answer; rewards are given once.
import { $, esc, panel, closePanel, layer } from './ui.js';
import { S, save, fill, pendingStory, selesaiBab, storyDone } from './state.js';
import { AW, BY, CAST, CERITA, KAKEK, QUEST, UMAR_DULU } from './data.js';
import { play, sfx, stopAudio } from './audio.js';
import { addXP, note, flushNotes } from './progress.js';
import { backBtn, celebrate, fwdBtn, lesson, stepNav } from './lesson.js';
import { sourceCard } from './social.js';
import { portrait } from './render.js';
import { t as L10 } from './i18n.js';
import { blok } from './adegan.js';
import { stage, sayBox, cari, farm, idleDialog, kenang } from './farm.js';

const BASE = new URL('../content/cerita/', import.meta.url).href, files = {}; let rows = null;
async function load(no) { if (!rows) rows = await (await fetch(BASE + 'sumber.json')).json(); if (!files[no]) files[no] = (await (await fetch(BASE + no + '.json')).json()).cerita; return files[no]; }
/** who speaks: 'kamu' is the player, a number or name is a villager */
export const who = k => k === 'kamu' ? { npc: S.name, av: S.avatar } : k === 'kakek' ? (kenang ? UMAR_DULU : KAKEK) : CAST[k];
/** The story waiting now, once its file is loaded: {no, id, c}. Loads in the background; `ready` is called when it arrives. */
export function current(ready) { const p = pendingStory(); if (!p) return null; const f = files[p.no]; if (!f) { load(p.no).then(() => ready && ready()).catch(() => {}); return { ...p, c: null }; } return { ...p, c: f.find(c => c.id === p.id) }; }
export let playing = false;

/** Play a story from the start (only offered by the person it starts with). */
export function tell(cur) {
  const { no, c } = cur, L = c.langkah, s = BY[no], ans = {}, lihat = {}; let i = 0; playing = true;
  const scene = k => { let at = { tempat: c.tempat, pemain: c.pemain, malam: 0, benda: c.benda, aku: c.aku }; for (let q = 0; q <= k; q++) if (L[q].pindah) at = { tempat: L[q].pindah, pemain: L[q].pemain, malam: L[q].malam, benda: L[q].benda, aku: L[q].aku }; return at; };
  /** the directions of step k: where everyone stands, walks and looks (js/adegan.js) */
  const adegan = (k, mundur) => { let b = 0; for (let q = 0; q <= k; q++) if (L[q].pindah) b = q; const l = L[k]; return { ...blok(scene(k), L, b, k), baru: b === k && k > 0, mundur, gerak: l.gerak || [], sorot: l.sorot, dekat: l.dekat, siapa: l.kata && l.siapa, rasa: l.rasa, teks: l.kata }; };
  const go = async k => { if (k >= L.length) return finish(); const back = k < i; i = k; const l = L[k]; stopAudio(); document.querySelectorAll('#dlg .act button').forEach(b => { b.disabled = true; }); /* while the place changes, a quick tap on the old button must not walk the story back */ await stage(scene(k), adegan(k, back)); if (i !== k || !playing) return;
    // clues (`jejak`): a step with `cabang` belongs to a search; the notebook (`catatan`) opens them in any order, and each one leads back to it
    const cb = l.cabang, buku = L.findIndex(q => q.catatan), habis = q => { while (q < L.length && L[q].cabang) q++; return q; }; if (cb && L[k + 1] && L[k + 1].cabang !== cb || cb && !L[k + 1]) lihat[cb] = 1;
    const prev = !k ? null : cb && L[k - 1].cabang !== cb || !cb && L[k - 1].cabang ? () => go(buku) : () => go(k - 1), next = cb && (!L[k + 1] || L[k + 1].cabang !== cb) ? () => go(buku) : () => go(k + 1);
    if (l.cari) { layer.replaceChildren(); const dapat = () => { ans[k] = 1; cari(l.cari); sayBox(null, l.cari.ketemu, { next, prev, label: 'Lanjut ▸' }); }; if (ans[k]) return dapat(); cari(l.cari, dapat); return sayBox(null, l.cari.kata, { next: null, prev, label: '' }); }
    if (l.tebak) { layer.replaceChildren(); const kotak = teks => sayBox(who('kamu'), teks, ans[k] ? { next, prev, label: 'Lanjut ▸' } : { next: null, prev, label: '', tombol: l.pilihan.map(([s, jwb, benar]) => [s, () => { if (benar) { ans[k] = 1; sfx.good(); } else sfx.bad(); kotak(jwb); }]) }); return kotak(ans[k] ? l.pilihan.find(q => q[2])[1] : l.tebak); }
    if (l.kata || l.narasi) { layer.replaceChildren(); return sayBox(l.kata ? who(l.siapa) : null, l.kata || l.narasi, { mood: l.rasa, next, prev, label: k === L.length - 1 ? 'Selesai ▸' : 'Lanjut ▸' }); }
    if (l.ajar) { const n = S.solved[no] ? 0 : l.ajar.find(n => !S.ay[s.ayat[n - 1].a]); if (n) return lesson(no, n - 1, false, { sub: L10('Membantu Adik'), back: leave, after: () => { layer.replaceChildren(); l.ajar.some(q => !S.ay[s.ayat[q - 1].a]) ? go(k) : go(k + 1); } }); } // learned here for the first time; later the step only shows the ayat
    const pn = panel(c.judul, `${L10('Surat')} ${s.name}`, () => {}, () => leave()), body = pn.querySelector('.pbody'); (l.catatan ? notes : l.tanya ? ask : l.baca || l.ajar ? read : card)(body, l, k, l.catatan ? () => go(habis(k + 1)) : next, prev, n => go(L.findIndex(q => q.cabang === n))); };
  const leave = () => { playing = false; farm(); };     // closed half way: the story starts again next time, nothing is lost
  const nav = (next, prev) => stepNav(next && fwdBtn(next), prev && backBtn(prev));
  const ayat = (a, extra = '') => `<div class="ar" lang="ar" dir="rtl" style="font-size:27px;line-height:1.9;text-align:center">${esc(a.ar)}</div>${extra}<p style="margin:4px 0 0;text-align:center">${esc(a.tr)}</p>`;
  function ask(body, l, k, next, prev) { const f = $(`<div class="frame"><h2 style="margin:0 0 6px">${esc(L10('Pilih ayatnya'))}</h2><p class="lead">${esc(fill(L10(l.tanya)))}</p><div class="opts"></div><div class="fb" aria-live="polite"></div><div class="nv"></div></div>`), fb = f.querySelector('.fb'), nv = f.querySelector('.nv'), show = () => { fb.className = 'fb good'; fb.textContent = L10(l.ya); nv.replaceChildren(nav(next, prev)); }; nv.append(nav(null, prev));
    l.pilihan.forEach(n => { const a = s.ayat.find(x => x.n === n), b = $(`<button class="opt" type="button"><span class="ar" lang="ar" dir="rtl" style="font-size:23px;line-height:1.8;display:block">${esc(a.ar)}</span><span class="small" style="display:block">${esc(a.tr)}</span></button>`); if (ans[k] && n === l.benar) b.classList.add('good'); b.onclick = () => { if (ans[k]) return; if (n === l.benar) { ans[k] = 1; sfx.good(); b.classList.add('good'); show(); } else { sfx.bad(); b.classList.add('bad'); fb.className = 'fb bad'; fb.textContent = L10('Belum tepat. Baca lagi artinya, lalu coba lagi.'); setTimeout(() => b.classList.remove('bad'), 900); } }; f.querySelector('.opts').append(b); }); if (ans[k]) show(); body.replaceChildren(f); }
  /** the detective's notebook: where to look (any order, as often as you like) and what was found there; forward when every place was searched */
  function notes(body, l, k, next, prev, buka) { const f = $(`<div class="frame"><h2 style="margin:0 0 6px">${esc(L10('Catatan detektif'))}</h2><p class="lead">${esc(fill(L10(l.catatan)))}</p><div class="opts"></div><div class="nv"></div></div>`);
    l.jejak.forEach(([n, nama, isi]) => { const b = $(`<button class="opt jejak${lihat[n] ? ' good' : ''}" type="button"><b>${lihat[n] ? '✓ ' : ''}${esc(L10(nama))}</b>${lihat[n] ? `<span class="small" style="display:block">${esc(L10(isi))}</span>` : ''}</button>`); b.onclick = () => { layer.replaceChildren(); buka(n); }; f.querySelector('.opts').append(b); });
    f.querySelector('.nv').append(nav(l.jejak.every(([n]) => lihat[n]) ? next : null, prev)); body.replaceChildren(f); }
  function read(body, l, k, next, prev) { const f = $(`<div class="frame"><h2 style="margin:0 0 6px">${esc(L10('Dengar, lalu baca bersama'))}</h2><div class="list"></div><div class="nv"></div></div>`); (l.baca || l.ajar).forEach(n => { const a = s.ayat.find(x => x.n === n), b = $(`<div class="box" style="margin-bottom:8px">${ayat(a, `<div class="cwords">${a.w.map(w => `<button type="button" class="cw"><span class="ar" lang="ar">${esc(w.ar)}</span><span class="small">${esc(w.id)}</span></button>`).join('')}</div>`)}<div class="row" style="justify-content:center;margin-top:6px"><button class="btn blue" type="button">🔊 ${esc(L10('Dengar ayat'))}</button></div></div>`); b.querySelector('.btn').onclick = () => play(`audio/a/${a.a}.mp3`); b.querySelectorAll('.cw').forEach((x, j) => { x.onclick = () => play(AW(a.w[j].a)); }); f.querySelector('.list').append(b); }); f.querySelector('.nv').append(nav(next, prev)); body.replaceChildren(f); }
  function card(body, l, k, next, prev) { const r = rows[l.kartu], f = $(`<div class="frame"><h2 style="margin:0 0 6px">${esc(L10(l.kartu.startsWith('quran') ? 'Allah berfirman' : 'Dari Rasulullah ﷺ'))}</h2><div class="cc"></div><div class="nv"></div></div>`); f.querySelector('.cc').append(sourceCard({ ...r, kind: l.kartu.split(':')[0], mulai: l.mulai, sampai: l.sampai })); f.querySelector('.nv').append(nav(next, prev)); body.replaceChildren(f); }
  function finish() { const first = !storyDone(c.id); playing = false; layer.replaceChildren(); if (first) { S.cerita = S.cerita || {}; S.cerita[c.id] = S.day; if (no === 1) selesaiBab(); S.coins += 15; if (c.hadiah && c.hadiah.benih) S.seeds[c.hadiah.benih] = (S.seeds[c.hadiah.benih] || 0) + 1; save(); } sfx.fanfare();
    const lead = who(c.temui); celebrate(c.judul, `${L10(c.selesai)}${first ? ' ' + L10('+15 Koin Makna.') : ''}`, portrait(lead.look, lead.av), () => { if (first) { addXP(30); if (!CERITA[no].some(id => !storyDone(id))) note(L10('Lampu baru menyala di mushola'), L10('Semua cerita Surat {0} selesai. Warga berikutnya bisa datang.', [s.name]), null); } farm(); idleDialog(); setTimeout(flushNotes, 500); }, 0, 1); }
  go(0);
}
