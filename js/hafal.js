// hafal.js — "Sudah hafal surat pendek?" (2026-12-29): a child or adult who already knows the surahs by heart and wants the
// meanings. S.hafal = the last surah they know, in the game's order (0 = none). Up to that surah nothing asks them to read
// aloud or to put words or ayat in order (js/lesson.js, js/recite.js, js/siram.js); meanings, stories and crops stay.
// Asked when a new player starts, and always changeable in Pengaturan.
import { $, esc, root } from './ui.js';
import { S, save } from './state.js';
import { BY, SURAHS } from './data.js';

/** The choice itself; every change is saved at once. */
export function hafalPicker() {
  const v = $(`<div class="hafal"><b>Sudah hafal surat pendek?</b>
    <label class="toggle"><input type="radio" name="hafal" value="0" ${S.hafal ? '' : 'checked'}> <span>Belum, saya mau latihan baca juga</span></label>
    <label class="toggle"><input type="radio" name="hafal" value="1" ${S.hafal ? 'checked' : ''}> <span>Sudah, saya mau belajar artinya</span></label>
    <div class="upto" ${S.hafal ? '' : 'hidden'}><div class="field" style="margin:6px 0"><label for="hfs"><b>Hafal sampai surat</b></label><select id="hfs">${SURAHS.map((n, i) => `<option value="${n}" ${n === (S.hafal || SURAHS[SURAHS.length - 1]) ? 'selected' : ''}>${i + 1}. ${esc(BY[n].name)}</option>`).join('')}</select></div>
    <p class="small" style="margin:0">Sampai surat itu tidak ada latihan membaca dan menyusun ayat. Arti kata, cerita warga, dan kebun tetap ada. Bisa diubah kapan saja di Pengaturan.</p></div></div>`);
  const sel = v.querySelector('select'), up = v.querySelector('.upto');
  const set = () => { const yes = v.querySelector('input[value="1"]').checked; up.hidden = !yes; S.hafal = yes ? +sel.value : 0; save(); };
  v.querySelectorAll('input').forEach(x => { x.onchange = set; }); sel.onchange = set;
  return v;
}
export function hafalBox() { const b = $('<div class="box"><h3>Latihan baca</h3></div>'); b.append(hafalPicker()); return b; }
/** A new signed-in player: asked before the recognizer screen, which is not needed when the first surahs are known. */
export const hafalScreen = () => new Promise(done => {
  const f = $('<div class="frame"><div class="hfslot"></div><button class="btn green block" id="hgo" style="margin-top:12px">Lanjut ▸</button></div>');
  f.querySelector('.hfslot').append(hafalPicker()); f.querySelector('#hgo').onclick = () => done();
  root.replaceChildren($('<div class="title"><h1>Kebun Makna</h1><p>Ayo bangun kebunmu!</p></div>'), f);
});
