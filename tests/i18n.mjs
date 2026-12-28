// Languages (js/i18n.js) and the Hikma hub (js/platform.js). No account needed.
//   node tests/i18n.mjs            (BASE defaults to http://127.0.0.1:8765)
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
import EN from '../js/i18n/en.js';
import { WORDS, AYAT } from '../js/i18n/quran-en.js';
import { DATA } from '../js/data.js';

// 1. dictionary: every placeholder survives, no empty strings
const ph = s => (String(s).match(/\{[^{}\s]+\}/g) || []).sort().join();
const bad = Object.entries(EN).filter(([k, v]) => v != null && (v === '' || ph(k) !== ph(v)));
assert(!bad.length, 'en.js: placeholders kept in every translation ' + bad.slice(0, 3).map(x => x[0]).join(' | '));
// 2. Qur'an English covers every word and ayah of the 10 surahs (real sources only)
const words = DATA.flatMap(s => s.ayat.flatMap(a => a.w));
assert(words.every(w => WORDS[w.a]), 'quran-en.js: an English meaning for every word of the 10 surahs');
assert(DATA.every(s => s.ayat.every(a => AYAT[a.a])), 'quran-en.js: an English translation for every ayah');

// 3. browser: Indonesian stays the default off the Hikma addresses
let page = await newPage('id'); await noModel(page);
await page.goto(BASE + '/'); await page.waitForSelector('.title h1', { timeout: 30000 });
assert(await page.$eval('.title h1', e => e.textContent) === 'Kebun Makna', 'localhost root: the game in Indonesian');
assert(await page.$eval('html', e => e.lang) === 'id', 'html lang=id');

// 4. English: hub, then the game, then the first farm dialog
page = await newPage('en'); await noModel(page);
await page.addInitScript(() => localStorage.setItem('hikma-lang', 'en'));
await page.goto(BASE + '/?hub'); await page.waitForSelector('a.hubgame', { timeout: 30000 });
assert(/Choose a game/.test(await page.innerText('.hub')), 'hub in English');
await page.click('a.hubgame'); await page.waitForSelector('.title h1', { timeout: 30000 });
assert(/\?g=kebun-makna/.test(page.url()), 'the hub opens the game with ?g=kebun-makna');
assert(await page.$eval('.title h1', e => e.textContent) === 'Garden of Meaning', 'game title in English');
assert(!!(await page.$('.hublink')), 'a link back to the hub inside the game');
await page.click('#guest'); // "Try it first without an account"
await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
if (await page.$('.prep .act button')) await page.click('.prep .act button >> nth=-1');
await page.waitForSelector('#nm'); await page.fill('#nm', 'Test'); await page.click('#go'); await page.waitForSelector('#dlg .skip', { timeout: 30000 }); await page.click('#dlg .skip'); await page.waitForTimeout(600);
await page.waitForFunction(() => /you're both home/.test(document.getElementById('dlg').innerText), null, { timeout: 15000 }).catch(() => {});
assert(/you're both home/.test(await page.$eval('#dlg', e => e.innerText)), "Kakek Umar's welcome in English");
await page.evaluate(async () => { const l = await import('./js/lesson.js'); l.lessonStart(114); });
await page.waitForSelector('#layer .panel', { timeout: 10000 });
assert(/Say, "I seek refuge in the Lord of mankind/.test(await page.innerText('#layer')), 'An-Nas 1: Saheeh International translation');
// source cards in English: an ayah shows Saheeh International, a hadith keeps the library text with a note
const cards = await page.evaluate(async () => {
  const s = await import('./js/social.js');
  const q = s.sourceCard({ id: 'quran:7:31', ref_label: "QS. Al-A'raf 7:31", attribution: 'Kemenag', arabic: 'يٰبَنِيْٓ اٰدَمَ', indonesian: 'Wahai anak cucu Adam…' });
  const h = s.sourceCard({ id: 'bukhari:194', ref_label: 'HR. Bukhari no. 194', attribution: 'Lidwa', arabic: 'حَدَّثَنَا', indonesian: 'Telah menceritakan kepada kami … "Nabi berwudu dengan satu mud"' });
  const he = s.sourceCard({ id: 'muslim:4760', ref_label: 'HR. Muslim no. 4760', attribution: 'Lidwa', arabic: 'حَدَّثَنِي', indonesian: 'Telah menceritakan … "Janganlah kamu menganggap remeh…"', english: "Abu Dharr reported:Allah's Apostle (ﷺ) said to me: Don't consider anything insignificant out of good things", english_ref: 'Sahih Muslim, Book 45, Hadith 187', english_attribution: 'English: fawazahmed0/hadith-api (public domain)' });
  return { q: q.innerText, h: h.innerText, he: he.innerText };
});
assert(/eat and drink, but be not excessive/.test(cards.q) && /Saheeh International/.test(cards.q) && !/not in the game yet/.test(cards.q), 'ayah card: Saheeh International');
assert(/English translation of this hadith is not in the game yet/.test(cards.h), 'hadith card without English: library text with a note');
assert(/Don't consider anything insignificant/.test(cards.he) && /Book 45, Hadith 187/.test(cards.he) && /HR\. Muslim no\. 4760 \(Lidwa\)/.test(cards.he) && !/not in the game yet/.test(cards.he), 'hadith card with English: the English edition, both references');
assert(!page.errors.length, 'no page errors ' + page.errors.join(' | '));
await close();
