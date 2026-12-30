// huruf.js — tells one letter from another in one spoken word (the class in the mushola, js/mengaji.js). Sharp on purpose
// (Ricky, 2026-12-30), unlike the reading practice (js/recite.js + js/match.js), where alike letters count as the same.
// Model: HisnLabs Tajweed v2 (models/README.md), 23 MB, on this device; the recording is sent nowhere. It writes the SOUNDS it
// hears. We do not trust its first guess: periksa() asks how well the sound fits the word as it should be, and the same word with
// any other letter in that spot. Clearly the right letter = 'benar'; clearly another = 'salah'; anything else = 'ulang'
// (not clear, read again). A child is never told "wrong" on a doubtful reading.
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.2/dist/', BASE = new URL('../models/tajweed-v2/', import.meta.url).href;
const CACHE = 'km-huruf', TANDA = 'km-huruf-building';
export const UKURAN = 23173931;
export const BATAS = { benar: 4, lain: 1, salah: 4, beda: .45 };   // how clear it must be against the alike letters and against all others (log-likelihood), and how much of the word may differ
let ort = null, sesi = null, PH = null, jalan = null;
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
/** the last try to build it closed this page (not enough memory on the phone): do not try again by itself */
export const pernahGagal = () => !!get(TANDA);
async function ambil(nama, naik) {
  const url = BASE + nama; let c = null; try { c = await caches.open(CACHE); const h = await c.match(url); if (h) return h.arrayBuffer(); } catch (e) {}
  const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); const rd = r.body.getReader(), bag = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; bag.push(value); n += value.length; naik && naik(n); }
  const b = new Uint8Array(n); let o = 0; for (const x of bag) { b.set(x, o); o += x.length; } try { if (c) await c.put(url, new Response(b.slice().buffer)); } catch (e) {} return b.buffer; }
/** Download (once) and build. naik(bytes) while downloading. */
export function siapkan(naik) {
  if (sesi) return Promise.resolve(); if (jalan) return jalan;
  jalan = (async () => { PH = [''].concat(JSON.parse(new TextDecoder().decode(await ambil('config.json'))).phonemes); const b = await ambil('model-int8.onnx', naik);
    set(TANDA, '1'); await new Promise(r => setTimeout(r, 300));
    ort = await import(ORT + 'ort.wasm.min.mjs'); ort.env.logLevel = 'error'; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORT;
    sesi = await ort.InferenceSession.create(new Uint8Array(b), { executionProviders: ['wasm'], graphOptimizationLevel: 'basic', enableCpuMemArena: false, enableMemPattern: false }); set(TANDA, null);
  })().catch(e => { if (e) set(TANDA, null); throw e; }).finally(() => { jalan = null; }); return jalan; }
/** give the memory back when the class is over */
export function lepas() { const s = sesi; sesi = null; if (s) try { s.release(); } catch (e) {} }

/* ---- the sound picture the model reads: Whisper's 80-band log-mel, without padding ---- */
const N = 400, HOP = 160, B = 201, WIN = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), COS = Float64Array.from({ length: N }, (_, i) => Math.cos(2 * Math.PI * i / N)), SIN = Float64Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * i / N));
const melOf = f => f < 1000 ? f * 3 / 200 : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27), hzOf = m => m < 15 ? m * 200 / 3 : 1000 * Math.exp((m - 15) * Math.log(6.4) / 27);
const PITA = (() => { const e = Array.from({ length: 82 }, (_, i) => hzOf(melOf(8000) * i / 81)); return Array.from({ length: 80 }, (_, m) => { const [a, b, c] = [e[m], e[m + 1], e[m + 2]], w = []; for (let k = 0; k < B; k++) { const v = Math.max(0, Math.min((k * 40 - a) / (b - a), (c - k * 40) / (c - b))) * 2 / (c - a); if (v) w.push([k, v]); } return w; }); })();
function gambar(x) {
  let n = Math.floor((x.length + 160) / HOP); n -= n % 2; const o = new Float32Array(80 * n), f = new Float64Array(N), pw = new Float64Array(B); let mx = -1e9;
  for (let t = 0; t < n; t++) { for (let i = 0; i < N; i++) { const j = t * HOP + i - 200; f[i] = ((j < 0 ? x[-j] : x[j]) || 0) * WIN[i]; }
    for (let k = 0; k < B; k++) { let r = 0, q = 0; for (let i = 0, j = 0; i < N; i++) { r += f[i] * COS[j]; q += f[i] * SIN[j]; j += k; if (j >= N) j -= N; } pw[k] = r * r + q * q; }
    for (let m = 0; m < 80; m++) { let s = 0; for (const [k, v] of PITA[m]) s += v * pw[k]; const l = Math.log10(Math.max(s, 1e-10)); o[m * n + t] = l; if (l > mx) mx = l; } }
  for (let i = 0; i < o.length; i++) o[i] = (Math.max(o[i], mx - 8) + 4) / 4; return [o, n]; }
/** only the part with the voice, with a little quiet around it */
export function potong(x) { const W = 320, L = []; for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = i; j < i + W; j++) s += x[j] * x[j]; L.push(Math.sqrt(s / W)); } if (!L.length) return x; const u = [...L].sort((a, b) => a - b), th = Math.max(u[Math.floor(u.length * .15)] * 3, u[u.length - 1] * .06); let a = L.findIndex(v => v > th), b = L.length - 1; while (b > a && L[b] <= th) b--; if (a < 0) return x; return x.slice(Math.max(0, (a - 12) * W), Math.min(x.length, (b + 13) * W)); }

const tambah = (a, b) => a === -Infinity ? b : b === -Infinity ? a : Math.max(a, b) + Math.log1p(Math.exp(-Math.abs(a - b)));
/** log-likelihood that these frames say exactly `s` (CTC, all ways to time it) */
function cocok(r, s) { const q = [0]; for (const c of s) q.push(PH.indexOf(c), 0); let a = new Array(q.length).fill(-Infinity); a[0] = r.d[0]; a[1] = r.d[q[1]];
  for (let t = 1; t < r.T; t++) { const b = new Array(q.length); for (let i = 0; i < q.length; i++) { let v = a[i]; if (i) v = tambah(v, a[i - 1]); if (i > 1 && q[i] && q[i] !== q[i - 2]) v = tambah(v, a[i - 2]); b[i] = v + r.d[t * r.K + q[i]]; } a = b; } return tambah(a[q.length - 1], a[q.length - 2]); }
const jarak = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j - 1] + (a[i - 1] !== b[j - 1]), p[j] + 1, q[j - 1] + 1); p = q; } return p[b.length]; };
const pokok = s => [...s].filter(c => !/[ڇـ]/.test(c)).filter((c, i, l) => c !== l[i - 1]).join('');   // counts and doubling do not matter here
const HURUF = 'ءبتثجحخدذرزسشصضطظعغفقكلمنهوي';
/** pcm (16 kHz) · bunyi: the ways the word may be read (model symbols) · x: the letter in question · mirip: the letters it is often mixed up with → { hasil: 'benar'|'salah'|'ulang', lain, dengar, yakin, beda } */
export async function periksa(pcm, bunyi, x, mirip) {
  const [m, n] = gambar(potong(pcm)); if (n < 10) return { hasil: 'ulang', dengar: '' };
  const out = await sesi.run({ mel: new ort.Tensor('float32', m, [1, 80, n]), riwaya: new ort.Tensor('int64', BigInt64Array.from([0n]), [1]) }), L = out.logprobs, r = { d: L.data, T: L.dims[1], K: L.dims[2] };
  let dengar = '', p = 0; for (let t = 0; t < r.T; t++) { let b = 0; for (let k = 1; k < r.K; k++) if (r.d[t * r.K + k] > r.d[t * r.K + b]) b = k; if (b && b !== p) dengar += PH[b]; p = b; }
  const nilai = c => Math.max(...bunyi.map(s => cocok(r, s.replaceAll(x, c)))), benar = nilai(x); let lain = '', b2 = -Infinity, m2 = -Infinity; for (const c of HURUF) if (c !== x) { const v = nilai(c); if (v > b2) { b2 = v; lain = c; } if (mirip.includes(c) && v > m2) m2 = v; }
  const g = pokok(dengar), beda = Math.min(...[...bunyi, ...bunyi.map(s => s.replaceAll(x, lain))].map(s => { const q = pokok(s); return jarak(q, g) / q.length; })), yakin = +(benar - b2).toFixed(1);
  return { hasil: beda > BATAS.beda ? 'ulang' : benar - m2 >= BATAS.benar && yakin >= BATAS.lain ? 'benar' : yakin <= -BATAS.salah && mirip.includes(lain) ? 'salah' : 'ulang', lain, dengar, yakin, beda: +beda.toFixed(2) }; }
