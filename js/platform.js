// platform.js — Hikma: the home of several games (Kebun Makna is the first). One account (Supabase) and one language
// choice (js/i18n.js) are shared by every game. On the Hikma addresses (hikma.web.app) the root shows this hub; a game
// opens with ?g=<id> so its own links and reloads stay inside it. Kebun Makna's own address (km.generasimerdeka.com)
// opens the game straight away, as before. On localhost the hub is at /?hub.
import { $, esc, root } from './ui.js';
import { t, langSwitch, PLATFORM_HOSTS, lang } from './i18n.js';

/** The games. name/tagline: Indonesian source text (translated by t()). status: 'live' | 'soon'. */
export const GAMES = [
  { id: 'kebun-makna', icon: '🌱', name: 'Kebun Makna', status: 'live',
    tagline: 'Bertani sambil memahami arti dan bacaan surat-surat pendek Juz 30.', meta: 'Usia 6–12 · Bahasa Indonesia & English (beta)' },
  { id: 'soon', icon: '✨', name: 'Permainan berikutnya', status: 'soon', tagline: 'Permainan baru sedang disiapkan. InsyaAllah segera.' },
];
const q = new URLSearchParams(location.search);
export const onPlatform = () => PLATFORM_HOSTS.includes(location.hostname) || q.has('hub') || q.has('g');
/** Show the hub instead of a game: on the platform, with no game chosen and no in-game route. */
export const wantsHub = () => (PLATFORM_HOSTS.includes(location.hostname) || q.has('hub')) && !q.has('g') && (!location.hash || location.hash === '#');
export const gameUrl = id => location.pathname + '?g=' + encodeURIComponent(id);
export const hubUrl = () => location.pathname + (PLATFORM_HOSTS.includes(location.hostname) ? '' : '?hub');

/** The hub page. profile: the signed-in profile or null. */
export function hubPage(profile) {
  document.title = 'Hikma';
  document.body.classList.add('hikma');
  const v = $(`<div class="hub">
    <div class="hubtop"></div>
    <div class="title"><h1>Hikma</h1><p>${esc(t('Belajar jadi Muslim yang baik lewat permainan'))}</p></div>
    <p class="hubwho small"></p>
    <h2 class="hubh">${esc(t('Pilih permainan'))}</h2>
    <div class="hubgames"></div>
    <p class="small hubfoot"><a href="privasi.html">${esc(t('Privasi'))}</a> · <a href="syarat.html">${esc(t('Syarat'))}</a></p>
  </div>`);
  v.querySelector('.hubtop').append(langSwitch('corner'));
  const who = v.querySelector('.hubwho');
  who.textContent = profile ? t('Masuk sebagai {0}').replace('{0}', profile.display_name || '') : t('Satu akun untuk semua permainan Hikma.');
  if (profile) who.setAttribute('translate', 'no');
  const list = v.querySelector('.hubgames');
  for (const g of GAMES) {
    const live = g.status === 'live';
    const card = $(`<${live ? 'a' : 'div'} class="frame hubgame${live ? '' : ' soon'}" ${live ? `href="${gameUrl(g.id)}"` : 'aria-disabled="true"'}>
      <div class="hubicon" aria-hidden="true">${g.icon}</div>
      <div class="hubtxt"><b>${esc(t(g.name))}</b><span class="small">${esc(t(g.tagline))}</span>${g.meta ? `<span class="small hubmeta">${esc(t(g.meta))}</span>` : ''}</div>
      ${live ? `<span class="btn green hubplay">${esc(t('Main'))} ▸</span>` : `<span class="tag">${esc(t('Segera hadir'))}</span>`}
    </${live ? 'a' : 'div'}>`);
    list.append(card);
  }
  root.replaceChildren(v);
}

/** A small "◂ Hikma" link back to the hub, shown only on the platform. */
export function hubLink(cls = '') {
  if (!onPlatform()) return null;
  const a = document.createElement('a'); a.className = 'hublink ' + cls; a.href = hubUrl(); a.textContent = t('◂ Hikma');
  return a;
}
