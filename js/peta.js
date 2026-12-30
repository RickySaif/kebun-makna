// peta.js — the village pictures stay on this device (Cache Storage), so they are downloaded once, also after the tab is closed.
// (Safari may clear them after about a week without a visit, or when the device is full; then they are simply downloaded again.)
// img/world/daftar.json (tools/peta-daftar.mjs) holds a fingerprint per file: a changed picture gets a new address and the old one is dropped.
import { $, root } from './ui.js';
const BASE = new URL('../img/world/', import.meta.url).href, NAMA = 'km-peta';
const kotak = 'caches' in window ? caches.open(NAMA).catch(() => null) : Promise.resolve(null);
/** the list: from the server, else the copy of the last visit (offline), else null: then everything works without storage */
const daftar = (async () => {
  const url = BASE + 'daftar.json', c = await kotak, lama = async () => { const h = c && await c.match(url); return h ? h.json() : null; };
  try { const r = await Promise.race([fetch(url, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(() => no(new Error('lama')), 4000))]); if (!r.ok) throw new Error('daftar'); const d = await r.clone().json(); if (c) { c.put(url, r).catch(() => {}); bersihkan(c, d); } return d; } catch (e) { return lama().catch(() => null); }
})();
async function bersihkan(c, d) { try { const ada = new Set(Object.keys(d).map(f => alamat(f, d))); for (const q of await c.keys()) if (!ada.has(q.url) && !q.url.endsWith('daftar.json')) await c.delete(q); } catch (e) {} }
const alamat = (f, d) => BASE + f + '?v=' + d[f][0], jalan = new Map();
/** one file of img/world as a blob: from the device, else from the server and then kept. opt: {priority, signal, hitung(bytes)} */
export async function ambilPeta(src, opt = {}) {
  const f = src.slice(BASE.length), d = await daftar, url = d && d[f] ? alamat(f, d) : null, c = await kotak;
  if (url && c) { const h = await c.match(url).catch(() => null); if (h) return h.blob(); if (!opt.signal && jalan.has(url)) return jalan.get(url); }
  const p = (async () => { const r = await fetch(url || src, { priority: opt.priority || 'auto', signal: opt.signal }); if (!r.ok) throw new Error('gambar: ' + src);
    let b; if (opt.hitung && r.body) { const baca = r.body.getReader(), isi = []; for (;;) { const { done, value } = await baca.read(); if (done) break; isi.push(value); opt.hitung(value.byteLength); } b = new Blob(isi, { type: r.headers.get('content-type') || '' }); } else b = await r.blob();
    if (url && c) await c.put(url, new Response(b, { headers: { 'content-type': b.type } })).catch(() => {}); return b; })();
  if (!opt.signal && url) { jalan.set(url, p); p.catch(() => {}).finally(() => jalan.delete(url)); } return p;
}
/** is this picture on the device? */
export async function adaPeta(src) { try { const f = src.slice(BASE.length), d = await daftar, c = await kotak; return !!(d && d[f] && c && await c.match(alamat(f, d))); } catch (e) { return false; } }
/** which of these files are not on the device yet → [[file, bytes]] */
async function kurang(files) { const d = await daftar, c = await kotak; if (!d || !c) return []; const punya = new Set((await c.keys()).map(q => q.url)); return [...new Set(files)].filter(f => d[f] && !punya.has(alamat(f, d))).map(f => [f, d[f][1]]); }
/** download these files, a few at a time; kabar(done, total) in bytes. Rejects when one of them cannot be fetched. */
export async function unduhPeta(files, { sekaligus = 4, priority = 'auto', kabar = () => {}, tunggu = null } = {}) {
  const sisa = await kurang(files), total = sisa.reduce((a, x) => a + x[1], 0); let sudah = 0; kabar(0, total);
  const kerja = async () => { while (sisa.length) { if (tunggu) await tunggu(); const [f, n] = sisa.shift() || []; if (!f) return; let k = 0; await ambilPeta(BASE + f, { priority, hitung: b => { k += b; kabar(Math.min(total, sudah + k), total); } }); sudah += n; kabar(sudah, total); } };
  await Promise.all(Array.from({ length: sekaligus }, kerja)); return total;
}
export const belumPeta = async files => (await kurang(files)).reduce((a, x) => a + x[1], 0);
/** everything else, in a useful order: inside the houses and cut-outs, the nature places, then the midday and afternoon light */
export async function sisaPeta(tunggu) { const c = navigator.connection; if (c && c.saveData) return; const d = await daftar; if (!d) return;
  const urut = f => /_(siang|sore)\./.test(f) ? 3 : /^(hutan|sungai|mataair)/.test(f) ? 2 : /^(rumahkota|pesantren|kamar)/.test(f) ? 0 : 1; await unduhPeta(Object.keys(d).filter(f => !f.startsWith('kecil/')).sort((a, b) => urut(a) - urut(b)), { sekaligus: 2, priority: 'low', tunggu }); }

/** The opening screen: the maps of every day are downloaded before the game starts, with a bar. Nothing to download: no screen. */
export async function layarPeta(files) {
  if (await belumPeta(files) < 2e5) return;
  if (window.kmScreen) window.kmScreen('siapkan'); // anonymous step count (js/stats.js)
  const v = $(`<div class="prep"><div class="title"><h1>Kebun Makna</h1><p>Sebentar, ya…</p></div>
    <div class="frame" style="text-align:center"><div style="font-size:44px;line-height:1">🗺️</div>
      <h2 style="margin:6px 0 4px">Menyiapkan peta desa</h2>
      <p class="small" style="margin:0 0 10px">Unduhan ini cukup sekali. Petanya disimpan di perangkat ini, jadi nanti lebih cepat dibuka.</p>
      <div class="minibar" style="width:100%;box-sizing:border-box;height:14px;background:#E8DDBF;border:3px solid var(--ink);border-radius:6px;overflow:hidden"><div class="bar" style="height:100%;width:0;background:#7CD35E;transition:width .2s"></div></div>
      <p class="st" aria-live="polite" style="margin:8px 0 0">Mengunduh peta…</p><div class="act"></div></div></div>`);
  const bar = v.querySelector('.bar'), st = v.querySelector('.st'), act = v.querySelector('.act'); root.replaceChildren(v);
  await new Promise(ok => {
    let beres = false; const lanjut = () => { if (!beres) { beres = true; clearTimeout(lama); ok(); } };
    const tombol = ulang => { act.replaceChildren(); if (ulang) { const r = $('<button class="btn green block" style="margin-top:12px">🔄 Coba lagi</button>'); r.onclick = () => { act.replaceChildren(); mulai(); }; act.append(r); } const s = $('<button class="btn ghost block" style="margin-top:8px">Main sekarang</button>'); s.onclick = lanjut; act.append(s); };
    const lama = setTimeout(() => { if (!act.firstChild) tombol(false); }, 45000); // a very slow line: the places also load one by one
    const mb = b => (b / 1e6).toFixed(1).replace('.', ',');
    const mulai = () => unduhPeta(files, { kabar: (a, b) => { if (beres || !b) return; bar.style.width = Math.round(a / b * 100) + '%'; st.textContent = `Mengunduh peta… ${mb(a)} / ${mb(b)} MB`; } }).then(lanjut, () => { if (beres) return; st.textContent = 'Peta belum bisa diunduh. Cek internet, lalu coba lagi.'; tombol(true); });
    mulai();
  });
}
