// avatar.js — the player's character: a boy or a girl, both fixed (js/art.js lookOf). Here are the choice on the start
// screen, the small pictures of players in lists, and the "tanpa mata" display choice.
import * as A from './art.js';
import { portraitURL } from './faces.js';
import { person, SW, SH } from './sprite.js';

const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
function paint(cv, av, dir = 0, frame = 0) {
  const s = person(A.lookOf(av), dir * 2, frame), w = (SW - 24) * 2, h = (SH - 12) * 2; // the walking figure, cropped
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(s, -24, -16);
}
/** A still picture of an avatar. scale 1 ≈ 72 px wide (matches the old avatar canvas). */
export function avatarCanvas(av, scale = 1) {
  const cv = document.createElement('canvas'); cv.dataset.av = av | 0; paint(cv, av | 0);
  if (scale !== 1) { cv.style.width = Math.round(66 * scale) + 'px'; cv.style.height = Math.round(96 * scale) + 'px'; }
  return cv;
}
// every avatar picture on screen follows the eyes choice, and is drawn again when its figure had to wait (js/sprite.js)
for (const ev of ['km-eyes', 'km-orang']) window.addEventListener(ev, () => document.querySelectorAll('canvas[data-av]').forEach(cv => paint(cv, cv.dataset.av | 0)));

/** The eyes checkbox, shared by the start screen, the builder and the settings. */
export function eyesToggle(note = true) {
  const w = el(`<div class="eyesopt"><label class="toggle"><input type="checkbox"> <span>Gambar tokoh <b>tanpa mata</b></span></label>
    ${note ? '<p class="small">Untuk keluarga yang memilih gambar makhluk bernyawa tanpa mata. Berlaku untuk semua tokoh di perangkat ini dan bisa diubah kapan saja di ⚙.</p>' : ''}</div>`);
  const cb = w.querySelector('input'); cb.checked = A.eyesOff(); cb.onchange = () => A.setEyesOff(cb.checked);
  const sync = () => { if (!w.isConnected) return; cb.checked = A.eyesOff(); };
  window.addEventListener('km-eyes', sync);
  return w;
}

/** Boy or girl. onChange(av) fires with 0 or 1. */
export function avatarPick(av0, onChange) {
  const w = el(`<div class="tokoh" role="radiogroup" aria-label="Pilih tokohmu">${['Laki-laki', 'Perempuan'].map((n, i) => `<button type="button" role="radio" data-av="${i}"><img alt=""><span>${n}</span></button>`).join('')}</div>`);
  const bs = [...w.querySelectorAll('button')], draw = () => bs.forEach((b, i) => { b.querySelector('img').src = portraitURL(A.lookOf(i), 'senang', false); });
  const set = v => bs.forEach((b, i) => { b.classList.toggle('on', i === v); b.setAttribute('aria-checked', i === v); });
  bs.forEach((b, i) => { b.onclick = () => { set(i); onChange(i); }; }); set((av0 | 0) & 1); draw();
  window.addEventListener('km-eyes', () => { if (w.isConnected) draw(); });
  return w;
}
