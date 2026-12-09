// Al-Fatihah ayah 2 in the first story (Ricky, 2026-12-09): Kakek introduces al-ḥamdu and Rabb with the first seed; the
// first rice harvest opens a short lesson (recall Rabb, the "which praise is ḥamd?" riddle, the three words + hadith),
// walkable back and forth, shown once. No account needed: node tests/fatihah-hamd.mjs
import { newPage, noModel, assert, close, BASE, client } from './lib.mjs';

const { FATIHAH_KAKEK, HAMD_HARVEST } = await import('../js/data.js');
assert(FATIHAH_KAKEK.some(l => /al-ḥamdu dan Rabb/.test(l)) && FATIHAH_KAKEK.some(l => /tarbiyah/.test(l)), 'Kakek names both words of ayah 2 when he gives the seed');
// the hadith quote is verbatim from the sources library
const { data: src } = await client().from('sources').select('indonesian').eq('id', 'muslim:328').single();
assert(src && src.indonesian.includes(HAMD_HARVEST.hadith.id.replace(/…/g, '')), 'the hadith quote is a verbatim piece of muslim:328 in sources');

const start = async (label, en) => {
  const page = await newPage(label); await noModel(page);
  if (en) await page.addInitScript(() => localStorage.setItem('hikma-lang', 'en'));
  await page.goto(BASE + '/#/tamu');
  await page.waitForSelector('#nm, .prep .act button', { timeout: 30000 });
  if (await page.$('.prep .act button')) await page.click('.prep .act button >> nth=-1');
  await page.waitForSelector('#nm'); await page.fill('#nm', 'Uji'); await page.click('#go');
  await page.waitForSelector('#dlg .act button');
  await page.evaluate(async () => { const [{ S, save }, f] = await Promise.all([import('./js/state.js'), import('./js/farm.js')]);
    S.solved[1] = true; S.arrived = { 1: true }; S.plots[0] = { no: 1, days: 3, watered: false }; save(); f.farm(); f.plotAction(0); });
  await page.waitForSelector('#layer .panel');
  return page;
};
const st = page => page.evaluate(async () => { const { S } = await import('./js/state.js'); return { hamd: !!S.hamd, basket: S.basket[1] || 0, plot: S.plots[0] }; });
const opt = (page, right) => page.evaluate(r => { const want = r ? /merawat, sedikit|Terima kasih!|looks after them|Thank you!/ : /sekejap|supaya tidak|in a blink|won't be cross/; const b = [...document.querySelectorAll('#layer .opt')].find(x => want.test(x.innerText)); b.click(); }, right);
const nx = page => page.click('#layer #nx');

let page = await start('id');
const SHOT = process.env.SHOTS; // folder for screenshots (optional)
if (SHOT) await page.screenshot({ path: SHOT + '/hamd-1.png' });
assert(await page.locator('#layer .steps i').count() === 3, 'the harvest lesson has three steps');
assert((await st(page)).basket === 0, 'nothing is harvested before the lesson');
await opt(page, false);
assert(await page.locator('#layer .fb.bad').count() === 1 && await page.locator('#layer #nx').isDisabled(), 'Rabb: a wrong pick explains why and does not move on');
await opt(page, true);
assert(/Rabb seluruh alam/.test(await page.innerText('#layer .fb')) && !(await page.locator('#layer #nx').isDisabled()), 'Rabb: the right answer is confirmed');
await nx(page);
if (SHOT) await page.screenshot({ path: SHOT + '/hamd-2.png' });
assert(/pujian bisa bohong/.test(await page.innerText('#layer')), 'step 2 is the riddle on ḥamd');
await page.click('#layer .nvb'); // back
assert(await page.locator('#layer .opt.good').count() === 1 && !(await page.locator('#layer #nx').isDisabled()), 'back: the Rabb question keeps its answer');
await nx(page);
await opt(page, false);
assert(/basa-basi/.test(await page.innerText('#layer .fb')), 'ḥamd: the flattery answer is explained');
await opt(page, true);
await nx(page);
const words = await page.innerText('#layer');
if (SHOT) await page.screenshot({ path: SHOT + '/hamd-3.png', fullPage: true });
assert(/MADḤ/.test(words) && /SYUKUR/.test(words) && /ḤAMD/.test(words) && /memenuhi timbangan/.test(words) && /Muslim no\. 328/.test(words), 'step 3: madḥ, syukur, ḥamd and the hadith with its reference');
await page.click('#layer #nx');
await page.waitForTimeout(400);
let s = await st(page);
assert(s.hamd && s.basket >= 1 && !s.plot, 'Alḥamdulillāh! Panen harvests the rice and remembers the lesson');
await page.evaluate(async () => { const [{ S, save }, f, u] = await Promise.all([import('./js/state.js'), import('./js/farm.js'), import('./js/ui.js')]); u.closePanel(); S.plots[0] = { no: 1, days: 3, watered: false }; save(); f.farm(); f.plotAction(0); });
await page.waitForTimeout(400);
s = await st(page);
assert(!s.plot && !/Makna Rabb/.test(await page.innerText('body')), 'the next rice harvest goes straight to the harvest');
assert(!page.errors.length, 'no page errors ' + page.errors.join(' | '));

page = await start('en', true);
const t = await page.innerText('#layer');
assert(/First harvest/.test(t) && /what does Rabb mean/.test(t), 'English: the lesson is translated');
await opt(page, true); await nx(page); await opt(page, true); await nx(page);
const te = await page.innerText('#layer');
assert(/fills the scale/.test(te) && /Sahih Muslim 223/.test(te), 'English: the hadith from the English edition, both references');
assert(!page.errors.length, 'no page errors (English) ' + page.errors.join(' | '));
await close();
