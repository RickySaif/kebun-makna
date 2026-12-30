// support.js — "Dukung Kebun Makna" page (#/dukung): free forever, paid for project by project (Ricky, 2026-12-31).
import { $, esc, root, toast } from './ui.js';
import { sb, session, loadProfile, normUsername, isUsername, friendly } from './api.js';
import { loadTiers, badgeFor } from './badges.js';
import { SUPPORT } from './config.js';

export async function supportPage() {
  root.replaceChildren($(`<div class="dash"><h2>💚 Dukung Kebun Makna</h2><div class="frame"><span class="spinner"></span></div></div>`));
  await Promise.all([loadTiers(), loadProfile().catch(() => null)]);
  const p = session.profile;
  let code = null;
  if (p) {
    try { const c = await sb(); const { data } = await c.rpc('my_username'); code = data || null; } catch (e) {}
  }
  const wa = SUPPORT.wa, link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener" style="color:#2C5AA0;font-weight:700">${esc(t)}</a>`;
  const f = $(`<div class="dash"><h2>💚 Dukung Kebun Makna</h2>
    <div class="frame" style="margin-bottom:12px"><p style="margin:0 0 8px"><b>Gratis, dan akan selalu gratis.</b></p><p style="margin:0 0 8px">Tidak seperti banyak aplikasi hafalan Al-Qur'an, semua isi permainan ini bisa dipakai tanpa bayar. Muslim yang tidak berbahasa Arab membutuhkan permainan ini.</p><p style="margin:0">Karena itu, kami menggalang dana per proyek.</p>
      ${p && p.supporter_tier ? `<div class="banner" style="margin-top:10px">Lencana Anda: ${badgeFor(p, true)}. Jazakumullahu khairan!</div>` : ''}</div>
    <div class="frame proyek" style="margin-bottom:12px"><span class="stempel">Selesai</span><span class="small">Proyek #1</span><h3>Permainan Pertama yang Bisa Dimainkan</h3>
      <p style="margin:0">Donatur: pembuatnya sendiri, <b translate="no">Nurul Bahirah & Ricky Saif</b></p></div>
    <div class="frame proyek" style="margin-bottom:12px"><span class="small">Proyek #2</span><h3>Promosi Pertama</h3>
      <p>Donatur: <b>Anda?</b></p>
      <p><b>Ini kesempatan amal jariyah.</b> Bantu kami menjalankan iklan Meta dan membuat serial video. Tujuannya menemukan pengguna pertama: orang yang merasakan kesulitan yang sama, dan mau mencoba walaupun belum ada yang membicarakannya.</p>
      <p>Proyek ini dipantau dan diaudit sepenuhnya oleh ${link(SUPPORT.audit, 'Avenew Foundation')}.</p>
      <a class="btn green block" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">Hubungi Ricky lewat WhatsApp ▸</a></div>
    <div id="code"></div>
    <p class="start-note"><a class="linkbtn" style="color:#fff" href="#">◂ Kembali</a></p></div>`);
  const box = f.querySelector('#code');
  if (code) { // the only place to change the username
    const u = $(`<div class="frame" style="margin-bottom:12px"><span class="small">Nama pengguna Anda:</span> <b translate="no">${esc(code)}</b><br></div>`), ed = $(`<button class="linkbtn" style="margin-top:6px">Ganti nama pengguna</button>`);
    ed.onclick = () => usernameEditor(u, code, ed); u.append(ed); box.append(u);
  }
  root.replaceChildren(f);
}

// ---------- change the username (live availability check) ----------
function usernameEditor(box, current, btn) {
  if (box.querySelector('.confirm')) { box.querySelector('.confirm').remove(); return; }
  const f = $(`<div class="confirm small" style="margin-top:8px"><div class="formrow"><div class="field"><label>Nama pengguna baru</label>
    <input class="nn" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" autocomplete="off"></div><button class="btn mini sv">Simpan</button></div>
    <p class="st" style="margin:4px 0"></p><p style="margin:0">3–20 huruf kecil atau angka, diawali huruf. Nama ini harus unik.</p></div>`);
  const inp = f.querySelector('.nn'), st = f.querySelector('.st'), sv = f.querySelector('.sv');
  inp.value = current; let t = null, okName = null;
  const check = () => {
    const v = normUsername(inp.value); if (v !== inp.value) inp.value = v; okName = null; sv.disabled = true;
    if (v === current) { st.className = 'st'; st.textContent = 'Ini nama pengguna Anda sekarang.'; return; }
    if (!isUsername(v)) { st.className = 'st err'; st.textContent = 'Belum sesuai aturan.'; return; }
    st.className = 'st'; st.textContent = 'Mengecek…';
    clearTimeout(t); t = setTimeout(async () => {
      const c = await sb(); const { data, error } = await c.rpc('username_available', { name: v });
      if (normUsername(inp.value) !== v) return;
      if (error) { st.className = 'st err'; st.textContent = friendly(error); return; }
      if (data) { st.className = 'st ok'; st.textContent = `✓ "${v}" tersedia`; okName = v; sv.disabled = false; }
      else { st.className = 'st err'; st.textContent = `"${v}" sudah dipakai.`; }
    }, 350);
  };
  inp.oninput = check;
  sv.onclick = async () => {
    if (!okName) return;
    const c = await sb(); const { error } = await c.rpc('set_username', { name: okName });
    if (error) { st.className = 'st err'; st.textContent = friendly(error); return; }
    toast('Nama pengguna disimpan: ' + okName); supportPage();
  };
  box.append(f); check(); inp.focus();
}
