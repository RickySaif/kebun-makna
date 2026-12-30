// suasana.js — the sound around the player: wind, birds, water and crickets that follow the place and the hour, and (only when
// chosen, js/audio.js) calm music: slow plucked notes over a soft chord. All of it is computed here, no recordings.
// Never while the Qur'an is heard, read or practised: any open panel, the qari's voice or the microphone makes it silent.
import { konteks, latarDipilih, player, setLatar, suaraLatar, vplayer } from './audio.js';
import { S, save } from './state.js';
import { place } from './world.js';
import { t as L10 } from './i18n.js';
const KEY = 'km-latar-mati'; let mati = false; try { mati = localStorage.getItem(KEY) === '1'; } catch (e) {}
export const setMati = v => { mati = !!v; try { localStorage.setItem(KEY, mati ? '1' : '0'); } catch (e) {} };
const acak = (a, b) => a + Math.random() * (b - a);

/* ---------- the instruments: every function writes into any audio context (tests/suara.mjs renders them to a file) ---------- */
let derau = null;
function desis(c, freq, q, tipe = 'bandpass') { if (!derau || derau.sampleRate !== c.sampleRate) { const n = c.sampleRate * 5, m = c.createBuffer(1, n, c.sampleRate), d = m.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = .97 * b + .03 * (Math.random() * 2 - 1); d[i] = b * 5; } const k = c.sampleRate * .4 | 0; for (let i = 0; i < k; i++) d[i] = d[i] * i / k + d[n - k + i] * (1 - i / k); derau = m; } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = derau; s.loop = true; s.loopEnd = 4.6; f.type = tipe; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f).connect(g); s.start(c.currentTime, Math.random() * 4); return g; }
/** one bird phrase: a few quick whistles that slide */
export function burung(c, out, t, vol = .03) { const f0 = acak(2300, 4300), n = 2 + (Math.random() * 4 | 0), gaya = Math.random(), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (pan.pan) pan.pan.value = acak(-.7, .7); pan.connect(out); for (let i = 0; i < n; i++) { const a = t + i * acak(.12, .2), l = acak(.05, .12), o = c.createOscillator(), g = c.createGain(), f = f0 * acak(.92, 1.08); o.frequency.setValueAtTime(f, a); if (gaya < .5) o.frequency.exponentialRampToValueAtTime(f * acak(1.15, 1.4), a + l * .5); o.frequency.exponentialRampToValueAtTime(f * acak(.8, .95), a + l); g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(vol * acak(.5, 1), a + l * .3); g.gain.exponentialRampToValueAtTime(.0001, a + l); o.connect(g).connect(pan); o.start(a); o.stop(a + l + .02); } }
/** crickets: soft pulses, three or four in a row */
export function jangkrik(c, out, t, vol = .012, f = 4300) { for (let i = 0; i < 4; i++) { const a = t + i * .055, o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(vol, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + .045); o.connect(g).connect(out); o.start(a); o.stop(a + .06); } }
/** a plucked note (like a small thumb piano) */
export function petik(c, out, t, f, vol = .06) { for (const [k, v, l] of [[1, 1, 2.6], [2, .22, 1.2], [5.4, .05, .18]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(out); o.start(t); o.stop(t + l + .05); } }
/** a soft held chord */
export function alas(c, out, t, fs, len, vol = .016) { for (const f of fs) for (const d of [-1.5, 1.5]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d * 2; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .35); g.gain.linearRampToValueAtTime(.0001, t + len * 1.15); o.connect(g).connect(out); o.start(t); o.stop(t + len * 1.15 + .05); } }
const TANGGA = [0, 2, 4, 7, 9], AKAR = 349.23, nada = d => AKAR * 2 ** ((TANGGA[(d % 5 + 5) % 5] + 12 * Math.floor(d / 5)) / 12), st = n => AKAR * 2 ** (n / 12);
// phrases of 8 beats: [beat, step of the five-note scale]; under them a chord (semitones from the root)
const LAGU = [[[[0, 2], [1.5, 3], [2, 5], [4, 3], [5.5, 2], [6, 1]], [-12, -5, 4]], [[[0, 1], [1, 2], [2, 3], [4, 2], [6, 0], [7, 1]], [-15, -8, 0]], [[[0, 5], [1.5, 3], [3, 2], [4, 3], [6, 1]], [-19, -7, 0]], [[[0, 0], [2, 1], [3, 2], [4, 1], [6, 0]], [-12, -5, 4]], [[[0, 3], [3, 2], [6, 0]], [-19, -12, -3]], [[], [-12, -5, 0]]], URUT = [0, 1, 2, 3, 0, 1, 4, 3, 5, 5];
/** phrase number i starts at t; returns its length in seconds */
export function frasa(c, out, t, i, malam = false) { const b = malam ? 1.08 : .92, [mel, ak] = LAGU[URUT[i % URUT.length]]; alas(c, out, t, ak.map(st), b * 8, malam ? .012 : .015); for (const [k, d] of mel) if (Math.random() > .12) petik(c, out, t + k * b + acak(0, .03), nada(d - (malam ? 5 : 0)), acak(.04, .062)); return b * 8; }

/* ---------- what is heard now ---------- */
let N = null, frasaT = 0, frasaN = 0, burungT = 0, jangkrikT = 0;
function siap() { if (N) return N; const c = konteks(), utama = c.createGain(), halus = c.createBiquadFilter(); utama.gain.value = 0; halus.type = 'lowpass'; halus.frequency.value = 9000; halus.connect(utama).connect(c.destination); const musik = c.createGain(); musik.gain.value = 0; musik.connect(utama); const angin = desis(c, 420, .5), air = desis(c, 1500, .5); angin.connect(halus); air.connect(halus); return N = { c, utama, halus, musik, angin, air, nyala: false }; }
/** may the background be heard? Only over the village or the trade road, with nothing in front of it */
export function boleh() { if (mati || document.hidden || !player.paused || !vplayer.paused && !vplayer.ended) return false; const top = document.getElementById('layer').firstElementChild; if (top) return !!top.querySelector('#jmap') && !document.querySelector('#layer > :nth-child(2)'); return !!document.getElementById('farm') && !document.querySelector('.celebrate,.sleepfade'); }
function detak() {
  const ok = boleh(); if (!ok && !(N && N.nyala)) return; if (!N && !(navigator.userActivation ? navigator.userActivation.hasBeenActive : true)) return;
  let n; try { n = siap(); } catch (e) { return; } const c = n.c, t = c.currentTime, ke = (p, v, s) => p.setTargetAtTime(v, t, s);
  if (ok !== n.nyala) { n.nyala = ok; ke(n.utama.gain, ok ? 1.7 : 0, ok ? 1.2 : .12); if (ok) { frasaT = t + 2.5; burungT = t + 1; } } if (!ok || c.state !== 'running') return;
  const jalan = !!document.getElementById('jmap'), nm = jalan ? 'jalan' : place && place.name || '', dalam = !jalan && !!(place && place.m.inside), h = 6 + (S.min || 0) / 60, malam = h >= 17.6 || h < 6.2, dekatAir = /^(sungai|mataair)/.test(nm), musik = suaraLatar() === 'musik';
  ke(n.halus.frequency, dalam ? 900 : 9000, .5); ke(n.angin.gain, (.05 + .03 * Math.sin(t / 7) + .015 * Math.sin(t / 2.3)) * (dalam ? .6 : nm === 'hutan' ? 1.5 : 1), 1); ke(n.air.gain, dekatAir ? .16 + .03 * Math.sin(t * 1.7) : nm === 'kebun' || nm === 'desa' ? .022 : 0, 1); ke(n.musik.gain, musik ? (dekatAir ? .7 : 1) : 0, .6);
  if (malam) { if (t >= jangkrikT) { jangkrik(c, n.halus, t + .02, acak(.006, .013), acak(4050, 4500)); jangkrikT = t + acak(.45, 1.3); } } else if (t >= burungT) { burung(c, n.halus, t + .02, acak(.02, .05) * (dalam ? .8 : 1)); burungT = t + (h < 9 ? acak(1.4, 5) : acak(3, 9)) * (nm === 'hutan' ? .6 : 1); }
  if (musik && t > frasaT - .6) { const a = Math.max(t + .05, frasaT); frasaT = a + frasa(c, n.musik, a, frasaN++, malam); } else if (!musik) frasaT = t + 1;
}
setInterval(detak, 250); document.addEventListener('visibilitychange', () => { if (N && document.hidden) N.c.suspend().catch(() => {}); else if (N) konteks(); });

/* ---------- the choice ---------- */
const PILIH = [['musik', '🎵', 'Musik dan suara alam', 'Musik tenang, burung, angin, dan air.'], ['alam', '🍃', 'Suara alam saja', 'Tanpa alat musik sama sekali, juga pada bunyi efek.']];
function kartu(v0, klik) { const d = document.createElement('div'); d.className = 'latarpilih'; d.setAttribute('role', 'radiogroup'); d.innerHTML = PILIH.map(([v, i, n, k]) => `<button type="button" role="radio" data-v="${v}"><span class="li">${i}</span><span><b>${n}</b><small>${k}</small></span></button>`).join(''); const bs = [...d.querySelectorAll('button')], cat = v => bs.forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-checked', b.dataset.v === v); }); bs.forEach(b => { b.onclick = () => { cat(b.dataset.v); klik(b.dataset.v); }; }); cat(v0); return d; }
const simpan = v => { setLatar(v); try { konteks(); } catch (e) {} if (S.name) { S.latar = v; save(); } };
/** in ⚙ */
export function suaraBox() { const b = document.createElement('div'); b.className = 'box'; b.innerHTML = `<h3>Suara latar</h3><div class="ls"></div><label class="toggle" style="margin-top:8px"><input type="checkbox" ${mati ? '' : 'checked'}> Suara latar menyala</label><p class="small" style="margin:6px 0 0">Suara latar selalu diam saat Al-Qur'an dibacakan, saat belajar, dan saat merekam.</p>`; b.querySelector('.ls').append(kartu(suaraLatar(), simpan)); b.querySelector('input').onchange = e => setMati(!e.target.checked); return b; }
/** asked once per device, before the first game */
export function pilihSuara(root) { if (!latarDipilih() && (S.latar === 'musik' || S.latar === 'alam')) setLatar(S.latar); if (latarDipilih()) return Promise.resolve(); return new Promise(ok => { const d = document.createElement('div'); d.className = 'prep latar'; d.innerHTML = '<div class="title"><h1>Kebun Makna</h1></div><div class="frame"><h2 style="margin:0 0 4px;text-align:center">Pilih suara latar</h2><p class="small" style="margin:0 0 10px;text-align:center">Bisa diganti kapan saja di ⚙.</p></div>'; d.querySelector('.frame').append(kartu('', v => { simpan(v); setTimeout(ok, 250); })); root.replaceChildren(d); }); }
