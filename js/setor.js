// setor.js — Setor Hafalan (Ricky, 2026-12-30): read a learned surah aloud and see every word turn green while it is heard (js/lacak.js).
// Off until a parent turns it on in Pengaturan or at the first reading (S.setor, js/recite.js), because the phone's own speech recognizer may send the voice to Apple or
// Google. Practice only: it gives no stars, coins or "Siap". It shows whether every word was read in order, not letters or tajwid.
import { $, esc, panel, confirmBox } from './ui.js';
import { S, save } from './state.js';
import { AA, AW, BY } from './data.js';
import { play, siapkanSuara, stopAudio, sfx } from './audio.js';
import { pelacak, Pengenal } from './lacak.js';
import { logActivity } from './api.js';
import { t as L10 } from './i18n.js';

export const setorAda = () => !!Pengenal();
export const setorAktif = () => !!S.setor && setorAda();

/** The switch in Pengaturan. Null on a phone or browser without a speech recognizer. */
export function setorBox() {
  if (!setorAda()) return null;
  const b = $(`<div class="box setorbox"><h3>Setor Hafalan</h3>
    <label class="toggle"><input type="checkbox" id="setor" ${S.setor ? 'checked' : ''}> <span>Kata jadi hijau saat dibaca</span></label>
    <p class="small" style="margin:6px 0 0">Saat anak membaca, setiap kata yang terdengar menjadi hijau: di latihan baca, saat menyiram, dan di Setor Hafalan (Sumur Murajaah). Yang dicek hanya kata dan urutannya, bukan huruf atau tajwid.</p>
    <p class="small" style="margin:6px 0 0"><b>Untuk orang tua:</b> fitur ini memakai pengenal suara bawaan HP dan perlu internet. Suara anak bisa dikirim ke Apple atau Google untuk dikenali. Kebun Makna tidak merekam dan tidak menyimpannya.</p></div>`);
  const c = b.querySelector('input');
  c.onchange = () => {
    if (!c.checked) { S.setor = 0; save(); return; }
    c.checked = false;
    confirmBox({ title: L10('Nyalakan Setor Hafalan?'), lines: [esc(L10('Suara anak bisa dikirim ke Apple atau Google untuk dikenali, juga saat latihan baca dan menyiram.')), esc(L10('Hanya orang tua atau wali yang boleh menyetujui ini.'))],
      ok: L10('Saya orang tua, nyalakan'), cancel: L10('Jangan dulu'), onOk: () => { S.setor = 2; S.tanyaHijau = 1; save(); c.checked = true; } });
  };
  return b;
}
/** The entry in Sumur Murajaah, for a surah whose ayat are all learned. */
export function setorItem(no, onBack) {
  const b = $(`<button class="item setoritem" style="width:100%;background:#E3F6DA"><div class="t"><b>🎤 ${esc(L10('Setor Hafalan {0}', [BY[no].name]))}</b><span>Baca suratnya, setiap kata jadi hijau</span></div></button>`);
  b.onclick = () => setor(no, onBack); return b;
}

export function setor(no, onBack) {
  const s = BY[no], W = s.ayat.flatMap(a => a.w), words = W.map(w => w.ar); let T = null, over = false;
  const pn = panel(L10('Setor Hafalan'), L10('Surat {0}', [s.name]), () => {}, () => { T && T.henti(); stopAudio(); onBack && onBack(); }, 'Kembali');
  const v = $(`<div class="frame setor"><p class="st" aria-live="polite"></p><div class="hal ar" lang="ar" translate="no"></div>
    <button class="btn green block" id="sgo"></button><div class="row"><button class="btn ghost" id="slihat"></button><button class="btn ghost" id="slewat">⏭️ Lewati kata</button><button class="btn ghost" id="sulang">🔄 Ulangi</button></div>
    <p class="small ket">Yang dicek hanya kata dan urutannya, bukan huruf atau tajwid.</p></div>`);
  pn.querySelector('.pbody').replaceChildren(v);
  const q = x => v.querySelector(x), hal = q('.hal'), els = []; const say = m => { q('.st').textContent = L10(m); };
  s.ayat.forEach(a => { const d = $('<div class="ay"></div>'); a.w.forEach(w => { const e = $(`<span class="w">${esc(w.ar)}</span>`), i = els.length; e.onclick = () => dengar(i); els.push(e); d.append(e, ' '); });
    const n = $(`<button class="no" aria-label="${esc(L10('Dengar ayat {0}', [a.n]))}">${a.n}</button>`); n.onclick = () => { if (!T.aktif) play(AA(a.a)); }; d.append(n); hal.append(d); });
  let tutup = false;
  /** after the reading a yellow word can be heard; with the text open any word can. Never while the microphone is on */
  function dengar(i) { if (T.aktif || (tutup && !T.st[i])) return; play(AW(W[i].a)); }
  const paint = () => {
    els.forEach((e, i) => { e.className = 'w ' + T.st[i] + (T.siap && i === T.cur ? ' now' : ''); });
    hal.classList.toggle('tutup', tutup); hal.classList.toggle('tunggu', T.aktif && !T.siap);
    const g = q('#sgo'); g.classList.toggle('green', !T.aktif); g.textContent = L10(T.aktif ? '⏸️ Berhenti' : over ? '🎤 Baca lagi' : T.cur ? '🎤 Lanjut membaca' : '🎤 Mulai membaca');
    q('#slihat').textContent = L10(tutup ? '👁️ Lihat ayat' : '🙈 Sembunyikan'); q('#slewat').disabled = over;
    if (T.siap && els[T.cur]) els[T.cur].scrollIntoView({ block: 'nearest' });
  };
  const baru = () => { over = false; T = pelacak(words, {
    berubah: () => { if (v.isConnected) paint(); else T.henti(); }, siap: () => { if (!v.isConnected) return T.henti(); say('🟢 Baca sekarang!'); paint(); }, gagal: m => { say(m); paint(); },
    selesai: () => { if (!v.isConnected) return; over = true; const k = T.st.filter(x => x === 'ok').length, n = words.length; paint(); logActivity('setor', { surah: no, ok: k, of: n, hidden: tutup });
      siapkanSuara(W.filter((w, i) => T.st[i] !== 'ok').map(w => AW(w.a))); // the yellow words sound at once when tapped
      if (k === n) { sfx.fanfare(); say('MasyaAllah! Semua kata terdengar.'); } else { sfx.good(); q('.st').textContent = L10('Selesai! {0} dari {1} kata terdengar. Ketuk kata kuning untuk mendengar bacaannya, lalu coba lagi.', [k, n]); } } });
    say('Ketuk Mulai, tunggu tanda hijau, lalu baca suratnya.'); paint(); };
  q('#sgo').onclick = () => { if (T.aktif) { T.henti(); say('Berhenti dulu. Ketuk Lanjut untuk meneruskan.'); return paint(); } if (over) { baru(); } stopAudio(); say('⏳ Tunggu sebentar, mikrofon sedang menyala…'); T.mulai(); paint(); };
  q('#slihat').onclick = () => { tutup = !tutup; paint(); };
  q('#slewat').onclick = () => T.lewati();
  q('#sulang').onclick = () => { T.henti(); stopAudio(); baru(); };
  baru();
}
