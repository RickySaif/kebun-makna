// i18n.js — languages for Hikma games (Kebun Makna first).
// Indonesian is the source language and stays written inline in the code, exactly as before. Every other language is a
// dictionary keyed by that Indonesian text (js/i18n/<lang>.js): t('Lanjut ▸') → 'Next ▸'. Keys may hold placeholders
// ({0}, {n}, {tr:102:1-4} …) that match any text, so 'Hari ke-{0}' also translates 'Hari ke-3'.
// When the language is not Indonesian, a DOM observer translates the static text of templates too, so most screens
// need no code change. Indonesian players get none of this: t() returns its input and no observer runs.
// Qur'an text is never translated by us: English meanings come from js/i18n/quran-en.js (Quran.com word-by-word and
// Saheeh International), and hadith source texts stay as they are in the sources library.
export const LANGS = {
  id: { label: 'Bahasa Indonesia', short: 'ID', app: 'Kebun Makna' },
  en: { label: 'English', short: 'EN', app: 'Garden of Meaning', beta: true },
};
const LS = 'hikma-lang';
// First visit: Indonesian in Indonesia, English in any other country (Ricky, 2027-01-01). The ID | EN switch always wins (LS).
// The guess is made once per device and kept (AUTO). Devices that played before this stay Indonesian; so does an unknown country.
const AUTO = 'hikma-lang-auto', ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
// Cloudflare says from which country a request comes. Both servers are used by the game anyway; only the country code is read.
const NEGARA = ['https://vnzmvmlvicyggylgukaz.supabase.co/cdn-cgi/trace', 'https://cdn.jsdelivr.net/cdn-cgi/trace'];
async function negara() { for (const u of NEGARA) { const c = new AbortController(), id = setTimeout(() => c.abort(), 1500);
  try { const m = /^loc=([A-Z]{2})$/m.exec(await (await fetch(u, { signal: c.signal, cache: 'no-store', credentials: 'omit' })).text()); if (m && m[1] !== 'XX') return m[1]; } catch (e) {} finally { clearTimeout(id); } } return ''; }
async function tebak() {
  if (LANGS[ls(LS)] || LANGS[ls(AUTO)] || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const lama = ls('kebun-makna-v3') || ls('kebun-makna-auth'), n = lama ? 'ID' : await negara(); if (!n) return; // no answer: Indonesian now, asked again next time
  const v = n === 'ID' ? 'id' : 'en'; try { localStorage.setItem(AUTO, v); } catch (e) {} current = v; }
export const PLATFORM_HOSTS = ['hikma.web.app', 'hikma.firebaseapp.com', 'hikma-c04f7.web.app', 'hikma-c04f7.firebaseapp.com'];
/** The Hikma addresses, including Firebase preview channels (hikma--<channel>-<hash>.web.app). */
export const isPlatformHost = (h = location.hostname) => PLATFORM_HOSTS.includes(h) || /^hikma(-c04f7)?--[a-z0-9-]+\.web\.app$/.test(h);
let current = null;
export function lang() {
  if (current) return current;
  let v = ls(LS); if (!LANGS[v]) v = ls(AUTO);
  if (!LANGS[v]) v = 'id';
  return (current = v);
}
export const isId = () => lang() === 'id';
export function setLang(v) { if (!LANGS[v]) return; try { localStorage.setItem(LS, v); } catch (e) {} current = v; }
export const appName = () => LANGS[lang()].app;

let DICT = null, EXACT = null, PATS = [], cache = new Map();
const PH = /\{[^{}\s]+\}/g; // {0} {n} {tr:102:1-4}
const reEsc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
function compile(dict) {
  EXACT = new Map(); PATS = [];
  for (const [k, v] of Object.entries(dict)) {
    if (v == null || v === '') continue;
    EXACT.set(k, v);
    const names = k.match(PH); if (!names) continue;
    const lit = k.replace(PH, ''); if (lit.replace(/[^A-Za-z]/g, '').length < 3) continue; // too vague to match safely
    const re = new RegExp('^' + k.split(PH).map(reEsc).join('([\\s\\S]+?)') + '$');
    PATS.push({ re, names, v, w: lit.length });
  }
  PATS.sort((a, b) => b.w - a.w); // most specific first
}
// exact key, then the first pattern that matches (captured parts translated if they are keys themselves)
function basic(core) {
  let r = EXACT.get(core);
  if (r == null && /[A-Za-z]/.test(core)) for (const p of PATS) { const m = core.match(p.re); if (!m) continue;
    r = p.v; p.names.forEach((nm, i) => { const val = m[i + 1], tv = EXACT.get(val.trim()); r = r.split(nm).join(tv != null && !/\{[^{}\s]+\}/.test(tv) ? tv : val); }); break; }
  return r;
}
/** Translate one string (exact, then by pattern). vars: optional {name: value} filled into the result. */
export function t(s, vars) {
  if (s == null) return s;
  let out = s;
  if (EXACT) {
    const str = String(s);
    if (cache.has(str)) out = cache.get(str);
    else {
      const lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0], core = str.trim();
      let r = core ? basic(core) : null;
      // "📜 Title", "🎁 Perk: …", "Kulit 1": translate the words between leading symbols and a trailing number
      if (r == null && core) { const m = core.match(/^([^\p{L}\p{N}"'(]*)([\s\S]*?\p{L}[\s\S]*?)(\s*\d+[\d/.,:]*)?$/u);
        if (m && (m[1] || m[3])) { const a = m[1] ? basic(m[2] + (m[3] || '')) : null;
          if (a != null) r = m[1] + a; else { const b = basic(m[2]); if (b != null) r = m[1] + b + (m[3] || ''); } } }
      // "Paham · Berikutnya: …": parts joined with " · " are translated one by one
      if (r == null && core.includes(' · ')) { const parts = core.split(' · '), tp = parts.map(x => { const y = basic(x.trim()); return y == null ? x : y; }); if (tp.some((x, i) => x !== parts[i])) r = tp.join(' · '); }
      out = r == null ? str : lead + r + trail;
      if (cache.size > 4000) cache.clear(); cache.set(str, out);
    }
  }
  if (vars) for (const [k, v] of Object.entries(vars)) out = String(out).split('{' + k + '}').join(v);
  return out;
}

/* ---------- DOM: translate static template text as it appears ---------- */
const SKIP = '[translate=no],script,style,textarea,code,pre,.ar,[lang=ar],[dir=rtl],#dlg .txt';
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
function trText(n) {
  const v = n.nodeValue; if (!v || !/[A-Za-z]{2}/.test(v)) return;
  const p = n.parentElement; if (!p || p.closest(SKIP)) return;
  const r = t(v); if (r !== v) n.nodeValue = r;
}
function trAttrs(el) {
  if (el.closest(SKIP)) return;
  for (const a of ATTRS) { const v = el.getAttribute(a); if (v && /[A-Za-z]{2}/.test(v)) { const r = t(v); if (r !== v) el.setAttribute(a, r); } }
  if (el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type) && el.value) { const r = t(el.value); if (r !== el.value) el.value = r; }
}
function trTree(node) {
  if (node.nodeType === 3) return trText(node);
  if (node.nodeType !== 1) return;
  trAttrs(node);
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? trText(n) : trAttrs(n);
}
let observer = null;
function observe() {
  if (observer) return;
  observer = new MutationObserver(ms => { for (const m of ms) {
    if (m.type === 'characterData') trText(m.target);
    else if (m.type === 'attributes') { if (m.target.nodeType === 1) trAttrs(m.target); }
    else m.addedNodes.forEach(trTree);
  } });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  trTree(document.body);
}

/* ---------- Qur'an data in the player's language (real sources only) ---------- */
let QEN = null;
/** Put the language's meanings into one surah object ({no, mean, ayat:[{a, tr, w:[{a, id}]}]}); kept: the Indonesian. */
export function localizeSurah(s) {
  if (!QEN || !s || s._lang === lang()) return s;
  if (QEN.NAMES[s.no]) { s.mean_id = s.mean_id || s.mean; s.mean = QEN.NAMES[s.no]; }
  (s.ayat || []).forEach(a => { if (QEN.AYAT[a.a]) { a.tr_id = a.tr_id || a.tr; a.tr = QEN.AYAT[a.a]; }
    (a.w || []).forEach(w => { if (QEN.WORDS[w.a]) { w.id_id = w.id_id || w.id; w.id = QEN.WORDS[w.a]; } }); });
  s._lang = lang(); return s;
}
export const quranSource = () => QEN ? QEN.SOURCE : null;
/** The ayah of a source id ("quran:S:A") in the player's language from a real translation (Saheeh International for
 *  English), or null when the game doesn't have it (then the card keeps the library's Indonesian with a note). */
export function quranText(id) {
  const m = /^quran:(\d+):(\d+)$/.exec(id || ''); if (!QEN || !m) return null;
  return QEN.AYAT[m[1].padStart(3, '0') + m[2].padStart(3, '0')] || (QEN.EXTRA || {})[m[1] + ':' + m[2]] || null;
}

/** Load the player's language before the first screen. Indonesian: nothing to do. */
export async function loadLang() {
  await tebak();
  const L = lang();
  document.documentElement.lang = L;
  if (L === 'id') return;
  try {
    const [d, q, data] = await Promise.all([import('./i18n/' + L + '.js'), import('./i18n/quran-' + L + '.js').catch(() => null), import('./data.js')]);
    DICT = d.default; compile(DICT); QEN = q;
    data.DATA.forEach(localizeSurah);
    document.title = appName();
    observe();
  } catch (e) { console.error('language', e); current = 'id'; document.documentElement.lang = 'id'; }
}

/** A small language switch (chips). Changing the language reloads the page. */
export function langSwitch(cls = '') {
  const box = document.createElement('div');
  box.className = 'langsw ' + cls; box.setAttribute('translate', 'no'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Language / Bahasa');
  for (const [k, v] of Object.entries(LANGS)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'langchip' + (k === lang() ? ' on' : '');
    b.textContent = v.short; b.title = v.label + (v.beta ? ' (beta)' : '');
    b.onclick = () => { if (k === lang()) return; setLang(k); location.reload(); };
    box.append(b);
  }
  return box;
}
