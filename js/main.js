// main.js — boot: route between login screen, signed-in game (cloud save), trial (nothing saved), old device save.
import { farm, onboarding, intro, introActive, petaInti } from './farm.js';
import { pilihSuara, suaraBox } from './suasana.js';
import { sentuh, tuasBox, tombolBox } from './tuas.js';
import { layarPeta, sisaPeta, unduhPeta } from './peta.js';
import { checkSurahLevels } from './progress.js';
import { S, save, setS, fresh, normalize, setPersist, readsNext } from './state.js';
import { $, esc, root, toast } from './ui.js';
import { hooks } from './hooks.js';
import { hafalBox, hafalScreen } from './hafal.js';
import { setorBox } from './setor.js';
import { loadLang, langSwitch, LANGS, lang, quranSource, t as L10 } from './i18n.js';
import { wantsHub, hubPage, onPlatform, hubUrl } from './platform.js';
import { sb, session, loadProfile, signOut, updateMyAvatar, updateMyName, friendly } from './api.js';
import { eyesOff, eyesChosen, setEyesOff, gfxLite, setGfxLite } from './art.js';
import { eyesToggle } from './avatar.js';
import { startScreen, hasLocalSave, newPasswordScreen, rememberGuest, isRememberedGuest, ALLOW_TRIAL } from './account.js';
import { startCloud, importLegacy, flushNow } from './cloud.js';
import { settingsBox, preloadModel, prepareScreen, modelAda, model } from './recite.js';
import { needsWhatsapp, whatsappScreen } from './whatsapp.js';

/* migration for players from earlier versions (verbatim from the classic game; now run after S is chosen) */
function migrate(){ if(!S.hv2){ S.house=S.house===1?2:S.house===2?3:S.house||0; S.hv2=true; }
  if(S.xp===undefined){ let x=0; Object.keys(S.ay).forEach(k=>{x+=20+5*(S.stars[k]||1);}); ['boss1','boss2','boss3','boss4'].forEach(b=>{if(S.trophies[b])x+=80;}); x+=Object.keys(S.basket||{}).length*10; S.xp=x; }
  S.vh=S.vh||{}; S.whole=S.whole||{}; S.wholeStars=S.wholeStars||{}; S.reviews=S.reviews||{}; checkSurahLevels(true); save(); }

const PROFILE_CACHE = 'kebun-makna-profile';
const cacheProfile = p => { try { localStorage.setItem(PROFILE_CACHE, JSON.stringify(p)); } catch (e) {} };
const cachedProfile = () => { try { return JSON.parse(localStorage.getItem(PROFILE_CACHE) || 'null'); } catch (e) { return null; } };

let mode = null; // 'start' | 'guest' (trial, nothing saved) | 'local' (old save on this device) | 'player' (signed in) | 'page' | 'social'
const handlers = {
  login: async p => { cacheProfile(p); if (await needsWhatsapp()) { mode = 'start'; return whatsappScreen(() => bootPlayer(p)); } bootPlayer(p); },
  guest: () => bootGuest(),
  local: () => { rememberGuest(true); bootLocal(); },
};

function accountBox(box) {
  const p = session.profile;
  if (mode === 'player' && p) {
    const b = $(`<div class="box"><h3>Akun</h3><p class="small" style="margin:0 0 8px">Masuk sebagai <b></b>. Progres tersimpan di akun (cloud) dan di perangkat ini, jadi aman walau ganti HP.</p>
      <div class="row"><a class="btn green" href="#/dukung">💚 Dukung Kebun Makna</a><button class="btn ghost" id="sw">Keluar</button></div></div>`);
    b.querySelector('b').textContent = p.display_name;
    b.querySelector('#sw').onclick = async () => { flushNow(); await new Promise(r => setTimeout(r, 400)); await signOut(); location.hash = ''; location.reload(); };
    box.prepend(b);
  } else if (mode === 'guest' || mode === 'local') {
    const b = $(`<div class="box" style="background:#FFF6CC"><h3>${mode === 'guest' ? 'Uji coba' : 'Belum masuk'}</h3><p class="small" style="margin:0 0 8px">${mode === 'guest' ? '<b>Uji coba. Hasil tidak disimpan.</b> Masuk atau buat akun supaya progres tersimpan, bisa main di perangkat lain, dan bisa ikut Beranda.' : 'Progres hanya tersimpan di browser ini. Masuk atau buat akun supaya progres aman, bisa main di perangkat lain, dan bisa ikut Beranda. Progres di perangkat ini bisa dipindahkan ke akunmu.'}</p>
      <div class="row"><button class="btn ghost" id="ac">Masuk dengan Google</button></div></div>`);
    b.querySelector('#ac').onclick = () => { rememberGuest(false); location.hash = ''; location.reload(); };
    box.prepend(b);
  }
}
// v3: display choices. "Tanpa mata" is a device choice that also rides along in the save, so a new device picks it up.
function displayBox() {
  const b = $(`<div class="box"><h3>Tampilan</h3><div class="eo"></div>
    <label class="toggle"><input type="checkbox" id="lite" ${gfxLite() ? 'checked' : ''}> Grafik hemat (untuk HP yang terasa berat)</label>
    <p class="small" style="margin:6px 0 0">Tokohmu bisa diubah lewat tombol "Ganti nama/tokoh" di bawah.</p></div>`);
  b.querySelector('.eo').append(eyesToggle(false));
  b.querySelector('#lite').onchange = e => setGfxLite(e.target.checked);
  return b;
}
const inGame = () => mode === 'guest' || mode === 'local' || mode === 'player';
window.addEventListener('km-eyes', () => { if (inGame() && S.name && S.noEyes !== eyesOff()) { S.noEyes = eyesOff(); save(); } });
window.addEventListener('km-avatar', () => { if (eyesChosen() && S.noEyes !== eyesOff()) { S.noEyes = eyesOff(); save(); } if (mode === 'player') updateMyAvatar(S.avatar | 0).catch(() => {}); });
// Renaming in the game also renames the public profile. If the server refuses (word filter), the old name stays.
window.addEventListener('km-name', async () => {
  if (mode !== 'player' || !session.profile || !S.name || S.name === session.profile.display_name) return;
  const old = session.profile.display_name, { error, name } = await updateMyName(S.name).catch(e => ({ error: e }));
  if (!error) { cacheProfile(session.profile); toast('Nama diganti jadi ' + name); return; }
  S.name = String(old || '').slice(0, 16); save();
  toast(friendly(error));
});
// Language (Bahasa / English): one switch for every Hikma game on this device
function langBox() {
  const b = $(`<div class="box" translate="no"><h3>Bahasa · Language</h3><p class="small" style="margin:0 0 8px">Pilih bahasa permainan. Choose the game's language.</p><div class="lsw"></div><p class="small qsrc" style="margin:8px 0 0"></p></div>`);
  b.querySelector('.lsw').append(langSwitch('big'));
  if (lang() !== 'id') b.querySelector('.qsrc').textContent = (LANGS[lang()].beta ? 'Beta. ' : '') + (quranSource() || '');
  if (onPlatform()) { const a = $(`<a class="btn ghost" style="margin-top:10px;display:inline-block"></a>`); a.href = hubUrl(); a.textContent = L10('Semua permainan Hikma'); b.append(a); }
  return b;
}
hooks.atur = box => { accountBox(box); box.prepend(settingsBox()); const sb = setorBox(); if (sb) box.prepend(sb); box.prepend(hafalBox()); if (sentuh()) box.prepend(tuasBox()); if (matchMedia('(any-hover: hover)').matches) box.prepend(tombolBox()); box.prepend(suaraBox()); box.prepend(displayBox()); box.prepend(langBox()); };

// The chapters and the read-aloud watering plug into the farm. Every way into the game must install them (a brand-new
// account used to skip this and water with the old quiz for its whole first session).
function installChapters() {
  import('./dagang.js').then(m => m.installDagang()).catch(() => {}); // Perjalanan Dagang: after boss4 + 10 surahs, new surahs
  return import('./siram.js').then(m => m.installSiram()).catch(() => {}); // watering = reading the surah aloud (ladder 1–5) + daily village events
}
// Ricky, 2026-12-30: the maps of every day are downloaded before the game, the 90 MB recognizer while it is played. Once the
// recognizer is on the device it is still built before the game, as before (an iPhone has the most memory free then).
async function siapkanMain() { await pilihSuara(root); await layarPeta(petaInti()); if (readsNext() && await modelAda()) await prepareScreen(); }
let lanjutan = false;
/** while the game is played: the other pictures, then the recognizer */
function unduhSambilMain() { if (lanjutan) return; lanjutan = true; setTimeout(() => sisaPeta(async () => { while (model.status === 'downloading' || model.status === 'loading') await new Promise(r => setTimeout(r, 2000)); if (window.kmJeda) await window.kmJeda; }).catch(() => {}).finally(preloadModel), 4000); }
async function bootGame(skipModel) {
  if (!eyesChosen() && typeof S.noEyes === 'boolean') setEyesOff(S.noEyes, false); // adopt the account's choice on a new device
  if (!skipModel) { await siapkanMain(); unduhSambilMain(); }
  migrate();
  installChapters();
  if (window.kmScreen) window.kmScreen('kebun'); // anonymous step count (js/stats.js)
  if (!S.name) onboarding(); else farm();
}

// Trial: a fresh game that is never written to the device or the cloud.
// On localhost only, `#/tamu/demo` starts the trial with sample progress (js/demo.js) and skips the model download.
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
async function bootGuest() {
  mode = 'guest';
  const demo = isLocal && /^#\/tamu\/demo/.test(location.hash) ? (await import('./demo.js')).demoState(+(location.hash.match(/demo\/(\d+)/) || [])[1] || 0) : null;
  setS(demo ? Object.assign(fresh(), demo) : fresh()); normalize(); setPersist(false);
  trialRibbon();
  bootGame(!!demo);
  setTimeout(() => toast('Uji coba. Hasil tidak disimpan.'), 1200);
}
// The old save on this device (players from before accounts): kept and saved as before, until they sign in and import it.
function bootLocal() {
  mode = 'local';
  bootGame();
  setTimeout(() => toast('Belum masuk: progres hanya di perangkat ini.'), 1200);
}
function trialRibbon() {
  document.body.classList.add('has-ribbon'); // panels and the farm start below it
  const r = $(`<a class="trial-ribbon" href="#">Uji coba. Hasil tidak disimpan. <u>Masuk</u></a>`);
  r.onclick = e => { e.preventDefault(); location.hash = ''; location.reload(); };
  document.body.append(r);
}

// supporter badge next to the player's name in the game HUD (the HUD is re-rendered by the classic code)
function hudBadge(p) {
  if (!p || !p.supporter_tier) return;
  import('./badges.js').then(async b => {
    await b.loadTiers();
    const put = () => { const g = document.querySelector('.hud .grow'); if (g && !g.querySelector('.badge')) g.insertAdjacentHTML('beforeend', b.badgeFor(p)); };
    new MutationObserver(put).observe(root, { childList: true }); put();
  });
}

async function bootPlayer(p) {
  hudBadge(p);
  mode = 'player';
  addTabs('kebun');
  import('./online.js').then(o => o.joinOnline()).catch(() => {});
  root.replaceChildren($(`<div class="title"><h1>Kebun Makna</h1><p>Memuat kebunmu…</p></div>`));
  // A newer save from another device redraws the farm. If Pak Umar's welcome is still open, redraw it too:
  // a plain farm() would drop its "Siap!" button and leave introActive stuck, so no villager ever arrives.
  const r = await startCloud(p.id, { onReplace: () => { if (!document.getElementById('farm')) return; if (introActive) intro(); else farm(); } });
  if (r.legacy) {
    const ay = Object.keys(r.legacy.ay || {}).length, solved = Object.keys(r.legacy.solved || {}).length;
    const f = $(`<div class="frame"><h2 style="margin:0 0 6px">Pakai progres lama di perangkat ini?</h2>
      <p>Di perangkat ini ada kebun milik <b></b>: ${solved} surat selesai, ${ay} ayat. Mau dipindahkan ke akun <b class="nm"></b>?</p>
      <div class="row"><button class="btn green" id="y">Ya, pakai</button><button class="btn ghost" id="n">Mulai baru</button></div></div>`);
    f.querySelector('b').textContent = r.legacy.name || 'pemain';
    f.querySelector('.nm').textContent = p.display_name;
    root.append(f);
    await new Promise(res => {
      f.querySelector('#y').onclick = () => { importLegacy(r.legacy); res(); };
      f.querySelector('#n').onclick = () => res();
    });
  }
  // v4: the look chosen on the profile is the game's look
  if (S.name && typeof p.avatar === 'number' && (S.avatar | 0) !== p.avatar) { S.avatar = p.avatar; save(); }
  // friends' waterings and salam since the last visit (Phase 4)
  // (with a time limit: offline with an expired token this request would hang the start for a minute)
  try { const v = await import('./visit.js'); const { note } = await import('./progress.js'); await Promise.race([v.applyVisits(note), new Promise(r => setTimeout(r, navigator.onLine ? 6000 : 1000))]); } catch (e) {}
  if (!S.name) {
    await hafalScreen(); // before the name is set: a reload here asks again and still starts with the opening
    S.name = String(p.display_name || '').slice(0, 16); S.avatar = p.avatar | 0;
    if (!eyesChosen() && typeof S.noEyes === 'boolean') setEyesOff(S.noEyes, false);
    await siapkanMain(); unduhSambilMain();
    migrate(); await installChapters(); save();
    if (window.kmScreen) window.kmScreen('kebun'); // anonymous step count (js/stats.js)
    intro();
  } else bootGame();
}

async function route() {
  const h = location.hash;
  // Hikma platform: the hub lists the games (js/platform.js); Kebun Makna's own address goes straight to the game
  if (wantsHub()) { mode = 'page'; let hp = null; try { hp = await Promise.race([loadProfile(), new Promise(r => setTimeout(() => r(null), 5000))]); } catch (e) {} return hubPage(hp); }
  if (h.startsWith('#/dukung')) { mode = 'page'; const m = await import('./support.js'); return m.supportPage(); }
  if (h.startsWith('#/admin')) { mode = 'page'; await loadProfile().catch(() => null); const m = await import('./admin.js'); return m.adminPage(); }
  let p = null;
  // Offline with an expired token, supabase-js retries the refresh for about a minute and then reports "no session":
  // the player saw a blank page and then the login screen. Give up early and use the cache instead.
  // Only when this device has the player's profile cached (a new device keeps waiting, however slow the network).
  const slow = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));
  let rawUser = null; try { const raw = JSON.parse(localStorage.getItem('kebun-makna-auth') || 'null'); rawUser = raw && (raw.user || (raw.currentSession && raw.currentSession.user)) || null; } catch (e) {}
  const cached = cachedProfile(), canCache = !!(rawUser && rawUser.id && cached && cached.id === rawUser.id);
  try { p = await (canCache ? Promise.race([loadProfile(), slow(navigator.onLine ? 8000 : 1500)]) : loadProfile()); if (p) cacheProfile(p); }
  catch (e) {
    // offline: keep a signed-in child playing from the local cache (the stored session names the user)
    if (rawUser && rawUser.id) { session.user = rawUser; p = cached && cached.id === rawUser.id ? cached : null; session.profile = p; }
  }
  if (p) unduhPeta(petaInti(), { sekaligus: 3 }).catch(() => {}); // the maps start right after the login, behind the next screens
  if (p && await needsWhatsapp()) { mode = 'start'; return whatsappScreen(route); } // beta: everyone leaves a WhatsApp number once
  if (h.startsWith('#/tamu') && ALLOW_TRIAL) return bootGuest(); // everyone signs in; the trial is localhost only
  const soc = h.match(/^#\/(beranda|profil|grup|kunjungi|lomba)(?:\/([^/]+))?/);
  if (soc && p) return socialRoute(soc[1], soc[2]);
  if (soc && !p) { mode = 'start'; return guestNudge(); }
  if (p) return bootPlayer(p);
  if (ALLOW_TRIAL && isRememberedGuest() && hasLocalSave()) return bootLocal();
  if (!ALLOW_TRIAL) rememberGuest(false); // an old "play on this device" choice: they sign in now, and the save is offered for import
  mode = 'start';
  startScreen(handlers);
}

async function socialRoute(kind, arg) {
  mode = 'social';
  import('./online.js').then(o => o.joinOnline()).catch(() => {});
  const m = await import('./social.js');
  if (kind === 'beranda') return m.feedPage(arg || 'ikuti');
  if (kind === 'profil') return m.profilePage(arg);
  if (kind === 'grup') { const g = await import('./groups.js'); return g.groupsPage(arg); }
  if (kind === 'kunjungi') { const v = await import('./visit.js'); return v.visitPage(arg); }
  if (kind === 'lomba') { const r = await import('./pvp.js'); return r.racePage(arg); }
}
function guestNudge() {
  root.replaceChildren($(`<div class="dash"><h2>Beranda</h2><div class="frame"><p>Beranda, kunjungan kebun dan grup hanya untuk pemain yang sudah masuk. Buat akun atau masuk dulu, ya.</p><a class="btn green" href="#">Ke halaman awal</a></div></div>`));
}
function addTabs(active) {
  import('./social.js').then(m => { document.body.append(m.tabBar(active)); document.body.classList.add('has-tabs'); });
}

// Switching between social pages happens in place; any switch into or out of the game or dashboard reloads
// the page, the simplest reliable way to reset the game loop and module state.
const SOCIAL = /^#\/(beranda|profil|grup|kunjungi|lomba)/;
window.addEventListener('hashchange', () => {
  if (!mode || mode === 'start') return;
  if (mode === 'social' && SOCIAL.test(location.hash)) { route(); return; }
  if (mode === 'player' && /^#?\/?$/.test(location.hash)) return; // the Kebun tab while already on the farm: nothing to do
  if (mode === 'player') { flushNow(); setTimeout(() => location.reload(), 300); return; }
  location.reload();
});

(async () => {
  await loadLang(); // English (and later languages) before the first screen; Indonesian: nothing to load
  try {
    const c = await sb();
    c.auth.onAuthStateChange(ev => {
      if (ev === 'PASSWORD_RECOVERY') newPasswordScreen(() => { toast('Kata sandi disimpan'); location.hash = ''; location.reload(); });
    });
  } catch (e) { /* offline: Supabase library could not load */ }
  try { await route(); }
  catch (e) {
    console.error(e);
    if (ALLOW_TRIAL && isRememberedGuest() && hasLocalSave()) bootLocal(); else if (ALLOW_TRIAL && !navigator.onLine) bootGuest();
    else { root.replaceChildren($(`<div class="frame"><p class="err">${esc(e.message || e)}</p></div>`)); const b = $(`<button class="btn">Muat ulang</button>`); b.onclick = () => location.reload(); root.lastChild.append(b); }
  }
})();
