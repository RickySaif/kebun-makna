// tuas.js — the see-through control stick for phones: drag = walk in any direction, tap = do something with what is in front
// (js/farm.js and js/dagang.js say what that is). Only on touch screens; right, left or off in ⚙ (kept per device).
// Held still for 2 seconds it wobbles and can be dragged to a better place (Ricky, 2026-12-30); Kiri/Kanan in ⚙ puts it back.
import { t as L10 } from './i18n.js';
const KEY = 'km-tuas', KN = 30;                             // radius of the knob
export const letak = () => { try { return localStorage.getItem(KEY) || 'kanan'; } catch (e) { return 'kanan'; } };
export const setLetak = v => { try { localStorage.setItem(KEY, v); } catch (e) {} document.querySelectorAll('.tuas').forEach(x => { x.dataset.sisi = v; }); try { localStorage.removeItem(TMP); } catch (e) {} lepasTuas(); if (tempatFn) tempatFn(); };
/* the chosen place, one for upright and one for a phone on its side: {t|m: [x part of the width, y]}; upright, y = px above the text box, so it never covers the buttons */
const TMP = 'km-tuas-tempat', TAHAN = 2000, bacaTmp = () => { try { return JSON.parse(localStorage.getItem(TMP)) || {}; } catch (e) { return {}; } };
let tempatFn = null;
export const sentuh = () => matchMedia('(any-pointer: coarse)').matches;
/** where the stick points: u to the right, v towards the viewer, m how far (0..1) */
export const arah = { u: 0, v: 0, m: 0 };
let el = null, lepasFn = null;
export function lepasTuas() { if (lepasFn) lepasFn(); }
/** put the stick on the screen, floating above the text box. aksi(): a tap; lewat(event): a quick tap on the see-through edge belongs to the map */
export function pasangTuas(sebelum, aksi, lewat = () => {}) {
  lepasTuas(); arah.u = arah.v = arah.m = 0; if (!sentuh() || !sebelum) return el = null;
  const t = document.createElement('div'); t.className = 'tuas'; t.dataset.sisi = letak(); t.setAttribute('role', 'button'); t.setAttribute('aria-label', L10('Tuas: geser untuk berjalan, ketuk untuk melakukan sesuatu'));
  t.innerHTML = '<div class="tn" aria-hidden="true"><b></b><i></i></div>'; const w = document.createElement('div'); w.className = 'tuasw'; w.append(t); sebelum.before(w); el = t; const kn = t.querySelector('.tn');
  const miring = () => innerWidth > innerHeight && innerHeight <= 500, jepit = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));
  /** the middle of the stick to (x, y) on the screen, kept on the map: under the top bars, above (or beside) the text box */
  const taruh = (x, y) => { const h = t.offsetWidth / 2, b = sebelum.getBoundingClientRect(), m = miring(); x = jepit(x, h + 4, (m && b.left > h * 2 ? b.left : innerWidth) - h - 4); y = jepit(y, h + (m ? 34 : 112), (m ? innerHeight : b.top) - h - 4);
    Object.assign(t.style, { position: 'fixed', right: 'auto', bottom: 'auto', left: x - h + 'px', top: y - h + 'px' }); const r = t.getBoundingClientRect(); if (t.classList.contains('pindah')) return [x, y]; const dx = x - h - r.left, dy = y - h - r.top; if (Math.abs(dx) + Math.abs(dy) > 1) { t.style.left = x - h + dx + 'px'; t.style.top = y - h + dy + 'px'; } return [x, y]; };
  const tempat = () => { if (!t.isConnected) { if (tempatFn === tempat) tempatFn = null; removeEventListener('resize', tempat); ro.disconnect(); return; } if (pindah || !t.offsetWidth) return; const q = bacaTmp()[miring() ? 'm' : 't']; if (!q) { ['position', 'right', 'bottom', 'left', 'top'].forEach(k => t.style.removeProperty(k)); return; } taruh(q[0] * innerWidth, miring() ? q[1] * innerHeight : sebelum.getBoundingClientRect().top - q[1]); };
  const ro = new ResizeObserver(() => tempat()); let pindah = null, tahan = 0;
  const angkat = () => { if (id === null || jalan) return; const r = t.getBoundingClientRect(); pindah = { dx: r.left + r.width / 2 - t._lx, dy: r.top + r.height / 2 - t._ly, at: null }; t.classList.add('pindah'); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} };
  const simpan = () => { const [x, y] = pindah.at, s = bacaTmp(); s[miring() ? 'm' : 't'] = [x / innerWidth, miring() ? y / innerHeight : sebelum.getBoundingClientRect().top - y]; try { localStorage.setItem(TMP, JSON.stringify(s)); } catch (e) {} };
  let id = null, t0 = 0, jauh = 0, jalan = false, tepi = false, nanti = 0;
  const nol = () => { clearTimeout(nanti); clearTimeout(tahan); if (pindah) { if (pindah.at) simpan(); pindah = null; t.classList.remove('pindah'); tempat(); } id = null; jalan = false; arah.u = arah.v = arah.m = 0; kn.style.transform = ''; t.classList.remove('pegang'); };
  const geser = e => { clearTimeout(nanti); const r = t.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y); if (!jalan && d < 14) return; jalan = true; clearTimeout(tahan); const k = Math.min(1, (r.width / 2 - KN + 8) / (d || 1)); kn.style.transform = `translate(${x * k}px,${y * k}px)`; if (d < 9) { arah.m = 0; return; } arah.u = x / d; arah.v = y / d; arah.m = Math.min(1, d / 40); };
  t.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; t0 = performance.now(); jauh = 0; try { t.setPointerCapture(id); } catch (x) {} t.classList.add('pegang'); t._x = t._lx = e.clientX; t._y = t._ly = e.clientY; tahan = setTimeout(angkat, TAHAN); const r = t.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > KN + 4) { tepi = true; nanti = setTimeout(() => { if (id === e.pointerId) geser(e); }, 130); } else tepi = false; });
  t.addEventListener('pointermove', e => { if (e.pointerId !== id) return; t._lx = e.clientX; t._ly = e.clientY; if (pindah) { if (pindah.at || Math.hypot(e.clientX - t._x, e.clientY - t._y) > 4) pindah.at = taruh(e.clientX + pindah.dx, e.clientY + pindah.dy); return; } jauh = Math.max(jauh, Math.hypot(e.clientX - t._x, e.clientY - t._y)); if (jauh > 9 || jalan) geser(e); });
  const naik = e => { if (e.pointerId !== id) return; const ketuk = e.type === 'pointerup' && !pindah && !jalan && jauh <= 9 && performance.now() - t0 < 600; nol(); if (ketuk) tepi ? lewat(e) : aksi(); };
  t.addEventListener('pointerup', naik); t.addEventListener('pointercancel', naik); t.addEventListener('contextmenu', e => e.preventDefault()); lepasFn = nol; tempatFn = tempat; ro.observe(sebelum); addEventListener('resize', tempat); tempat(); return t;
}
/** what a tap would do now: [icon, word], or null */
export function tunjuk(q) { if (!el || !el.isConnected) return; const k = q ? q[0] + q[1] : ''; if (el._k === k) return; el._k = k; el.classList.toggle('ada', !!q); el.querySelector('b').textContent = q ? q[0] : ''; el.querySelector('i').textContent = q ? L10(q[1]) : ''; }
export const adaTuas = () => !!(el && el.isConnected && el.dataset.sisi !== 'mati');
/** a conversation is open: a tap is its only button (never a choice between several) */
export function lanjutkan(kotak) { const b = kotak ? [...kotak.querySelectorAll('.act button:not(.nvb):not(.skip)')].filter(x => !x.disabled) : []; if (b.length !== 1) return false; b[0].click(); return true; }
window.addEventListener('blur', lepasTuas); document.addEventListener('visibilitychange', lepasTuas);
/** on a computer: the keys, in ⚙ */
export function tombolBox() { const d = document.createElement('div'); d.className = 'box'; d.innerHTML = '<h3>Papan ketik</h3><p class="small" style="margin:0">Tombol panah atau W A S D untuk berjalan. Terus berjalan 2 detik, kamu akan berlari. Shift atau Spasi untuk bicara atau memakai benda di depanmu.</p>'; return d; }
/** the choice in ⚙ */
export function tuasBox() { const d = document.createElement('div'); d.className = 'box'; d.innerHTML = `<h3>Tuas jalan</h3><p class="small" style="margin:0 0 8px">Geser untuk berjalan, ketuk untuk bicara atau memakai benda di depanmu. Mengetuk peta tetap bisa.</p><p class="small" style="margin:0 0 8px">Tahan tuas 2 detik sampai bergoyang, lalu geser ke tempat yang nyaman.</p><div class="pilih3" role="radiogroup">${[['kiri', 'Kiri'], ['kanan', 'Kanan'], ['mati', 'Tanpa tuas']].map(([v, n]) => `<button type="button" class="btn ghost" role="radio" data-v="${v}">${n}</button>`).join('')}</div>`; const bs = [...d.querySelectorAll('button')], cat = () => bs.forEach(b => { b.classList.toggle('on', b.dataset.v === letak()); b.setAttribute('aria-checked', b.dataset.v === letak()); }); bs.forEach(b => { b.onclick = () => { setLetak(b.dataset.v); cat(); }; }); cat(); return d; }
