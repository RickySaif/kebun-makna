// api.js — Supabase client and backend helpers (auth, username, activity log).
import { SUPABASE_URL, SUPABASE_KEY, SUPABASE_ESM } from './config.js';
import { lang } from './i18n.js';

let _sb = null, _loading = null;
export const session = { user: null, profile: null, guest: false };

export async function sb() {
  if (_sb) return _sb;
  if (!_loading) _loading = import(SUPABASE_ESM).then(m => {
    _sb = m.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'kebun-makna-auth', detectSessionInUrl: true },
    });
    return _sb;
  });
  return _loading;
}

// Username: lowercase such as "saif" or "saif2" (3–20 chars, a-z0-9, starts with a letter). It is the supporter-payment key (#saif).
export const normUsername = c => String(c || '').trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '');
export const isUsername = n => /^[a-z][a-z0-9]{2,19}$/.test(n);

// Friendly Indonesian text for backend errors.
export function friendly(err) {
  const m = String((err && (err.message || err.error || err.msg)) || err || '');
  if (/Invalid login credentials/i.test(m)) return 'Email atau kata sandi salah.';
  if (/Email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Buka email dari Kebun Makna dan ketuk tautannya dulu.';
  if (/rate limit|too many/i.test(m)) return 'Terlalu sering mencoba. Tunggu sebentar, ya.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Tidak ada koneksi internet. Coba lagi nanti.';
  if (/JWT|not authenticated|401/i.test(m)) return 'Sesi berakhir. Silakan masuk lagi.';
  return m || 'Terjadi kesalahan. Coba lagi.';
}

export async function loadProfile() {
  const c = await sb();
  const { data: { session: s } } = await c.auth.getSession();
  if (!s) { session.user = null; session.profile = null; return null; }
  session.user = s.user;
  const { data, error } = await c.from('profiles').select('id, role, display_name, avatar, supporter_tier, supporter_until, supporter_mult').eq('id', s.user.id).maybeSingle();
  if (error) throw error;
  session.profile = data;
  return data;
}

export async function signOut() {
  const c = await sb();
  try { await c.auth.signOut(); } catch (e) { /* offline: local session cleared anyway */ }
  session.user = null; session.profile = null;
}

// ---- Google sign-in for parents via Google Identity Services (the chooser shows Kebun Makna, not supabase.co) ----
export const GOOGLE_CLIENT_ID = '1066063708944-g4o9rf0sirmi09oicpktq618phnl5vjv.apps.googleusercontent.com';
// v4: the button used to appear only after three steps in a row (Supabase settings → Google's script → render).
// The answer "is Google enabled" is remembered on the device for a day, and warmGoogle() starts both downloads as soon
// as the start screen opens, so the parent page usually has everything ready.
let _google = null, _googleP = null;
const LS_GOOGLE = 'kebun-makna-google-enabled';
export function googleEnabled() {
  if (_google !== null) return Promise.resolve(_google);
  if (_googleP) return _googleP;
  const fresh = fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
    .then(r => r.json()).then(j => { _google = !!(j.external && j.external.google); try { localStorage.setItem(LS_GOOGLE, JSON.stringify({ v: _google, t: Date.now() })); } catch (e) {} return _google; })
    // the check itself failed (slow or dropped network): don't switch Google off for the whole visit, just try it
    .catch(() => { _googleP = null; return true; });
  try { const c = JSON.parse(localStorage.getItem(LS_GOOGLE) || 'null'); if (c && Date.now() - c.t < 86400000) { _google = c.v; return Promise.resolve(_google); } } catch (e) {}
  return _googleP = fresh;
}
/** Start fetching what the Google button needs (call early; safe to call many times). */
// Both start at once: waiting for the settings before fetching Google's script cost 3–7 s on a slow phone network.
export function warmGoogle() { googleEnabled(); loadGIS().catch(() => {}); }
/** Why the Google button could not be shown, as a short code for the help text: 'off', 'blocked', 'timeout', 'error'. */
export let googleProblem = '';
let _gis = null;
export function loadGIS() {
  if (window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve(window.google);
  if (_gis) return _gis;
  _gis = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client?hl=' + lang(); s.async = true;
    const fail = (why) => { _gis = null; googleProblem = why; rej(new Error('GIS ' + why)); };
    s.onload = () => (window.google && window.google.accounts) ? res(window.google) : fail('blocked');
    s.onerror = () => fail('blocked'); // network error, or a content blocker
    document.head.append(s);
    // was 10 s: on a slow phone network the script often came in later and the button never showed. A late script
    // still sets window.google, so a later loadGIS() call (the retry on the start screen) resolves at once.
    setTimeout(() => { if (!(window.google && window.google.accounts)) fail('timeout'); }, 25000);
  });
  return _gis;
}
async function sha256hex(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
/** Render the official Google button into `el`. onDone(profile) after sign-in; onError(err). Resolves false if unavailable. */
export async function renderGoogleButton(el, onDone, onError) {
  // placeholder in the button's spot until Google has drawn its button
  el.innerHTML = '<div class="gload" role="status"><span class="gspin"></span>Menyiapkan tombol Google…</div>';
  if (!(await googleEnabled())) { googleProblem = 'off'; return false; }
  let g; try { g = await loadGIS(); } catch (e) { return false; }
  const ph = el.querySelector('.gload');
  new MutationObserver((ms, o) => { if (el.querySelector('iframe')) { ph && ph.remove(); o.disconnect(); } }).observe(el, { childList: true, subtree: true });
  setTimeout(() => ph && ph.remove(), 6000);
  const raw = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  g.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID, nonce: await sha256hex(raw), ux_mode: 'popup', use_fedcm_for_prompt: true,
    callback: async resp => {
      try {
        const c = await sb();
        const { error } = await c.auth.signInWithIdToken({ provider: 'google', token: resp.credential, nonce: raw });
        if (error) throw error;
        onDone(await loadProfile());
      } catch (e) { onError(e); }
    },
  });
  g.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', locale: lang(), width: Math.min(320, Math.max(200, el.clientWidth || 300)) });
  return true;
}

// ---- activity log (silently skipped for guests / offline) ----
const pending = [];
export async function logActivity(kind, detail = {}) {
  if (!session.user) return;
  pending.push({ profile_id: session.user.id, kind, detail });
  try {
    const c = await sb();
    const rows = pending.splice(0);
    const { error } = await c.from('activity_log').insert(rows);
    if (error) { pending.unshift(...rows); }
  } catch (e) { /* keep queued */ }
}

// The public name (feed, visits, race, groups). The in-game name S.name is synced here when the player renames.
// A server trigger (migration 20261129090000) trims it, limits it to 1-16 chars and runs the word filter.
export async function updateMyName(name) {
  if (!session.user || !session.profile) return { skipped: true };
  const n = String(name || '').trim().slice(0, 16);
  if (!n) return { error: { message: 'Tulis namamu dulu, ya.' } };
  const c = await sb(); const { error } = await c.from('profiles').update({ display_name: n }).eq('id', session.user.id);
  if (!error) session.profile.display_name = n;
  return { error, name: n };
}

// v3: the player's own look (packed integer). The column grant already lets a user update their own avatar.
export async function updateMyAvatar(avatar) {
  if (!session.user || !session.profile) return;
  const c = await sb(); const { error } = await c.from('profiles').update({ avatar }).eq('id', session.user.id);
  if (!error) session.profile.avatar = avatar;
}
