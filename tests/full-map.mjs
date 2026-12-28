// The map fills the screen (upright frame on a desktop, square beside the text on a phone held sideways), shows no more
// than 12 tiles across so locked land stays out of sight, and never changes size with the text box (bug 2026-12-28: a longer text made the
// game frame smaller). Phones upright and on their side, and a desktop. Guest mode on localhost, no account, no model.
// Run: serve the repo root on :8765, then  node full-map.mjs
import { chromium } from 'playwright';
import { BASE, INIT, noModel, assert } from './lib.mjs';
const SIZES = { 'iPhone 13': [390, 664], 'iPhone SE': [375, 548], 'large phone': [430, 932], 'phone on its side': [844, 390], desktop: [1440, 900] };
const LONG = 'Tanam benih, siram setiap hari dengan murajaah, lalu tidur. Besok pagi tanamanmu tumbuh! '.repeat(5);
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all(Object.entries(SIZES).map(async ([name, [width, height]]) => {
  const phone = name !== 'desktop', ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(INIT); await noModel(page);
  await page.goto(BASE + '/#/tamu/demo'); await page.waitForSelector('#dlg .txt', { timeout: 40000 });
  await page.evaluate(async () => { document.body.append((await import('./js/social.js')).tabBar('kebun')); document.body.classList.add('has-tabs'); }); // the tabs a signed-in player has
  const look = () => page.evaluate(async () => { const f = await import('./js/farm.js'), c = document.getElementById('farm'), r = c.getBoundingClientRect(), d = document.getElementById('dlg').getBoundingClientRect(), t = document.querySelector('.tabbar').getBoundingClientRect();
    const act = [...document.querySelectorAll('#dlg .act button')].map(b => b.getBoundingClientRect()), [px, py] = f.tileScreen(f.me.x, f.me.y);
    return { map: [r.left, r.top, r.width, r.height].join(), full: innerWidth <= innerHeight ? r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight
      : innerHeight > 500 ? r.top === 0 && r.height === innerHeight && r.width < r.height && Math.abs(r.left + r.right - innerWidth) < 2 : r.top === 0 && r.left === 0 && Math.abs(r.bottom - t.top) < 2 && Math.abs(r.width - r.height) < 2,
      locked: f.tileScreen(12, 4)[0] >= r.right, beside: d.left >= r.right, seen: px > r.left && px < r.right && py > r.top && py < r.bottom, feet: py + 12, dlgTop: d.top, inBox: act.every(b => b.bottom <= d.bottom && b.top >= d.top), clear: d.bottom <= t.top + 1, scroll: document.scrollingElement.scrollHeight - innerHeight }; });
  const say = async text => { await page.evaluate(async x => { document.querySelectorAll('.celebrate').forEach(e => e.remove()); const f = await import('./js/farm.js'), d = await import('./js/data.js'); f.dialog(d.KAKEK, ['Satu.', x], [['Siap!', () => {}, 'green'], ['Nanti', () => {}]]); }, text); await page.click('#dlg .act button:not(.nvb)'); };
  const at = (x, y) => page.evaluate(async ([x, y]) => { const f = await import('./js/farm.js'), s = await import('./js/state.js'); s.S.pos = { x, y }; f.farm(); f.idleDialog(); }, [x, y]);
  await at(2, 4); await say('Halo!'); await page.waitForTimeout(700); const a = await look();
  await say(LONG);
  const h0 = await page.$eval('#dlg', e => e.offsetHeight); await page.waitForTimeout(500);
  assert(h0 === await page.$eval('#dlg', e => e.offsetHeight), `${name}: the text box does not grow while the text is typed`);
  await page.click('#dlg .txt'); await page.waitForTimeout(900); const b = await look();
  assert(a.full && b.full, `${name}: the map fills its frame`);
  assert(a.locked, `${name}: from the house the locked land is out of sight`);
  assert(a.map === b.map, `${name}: same map size with a short and a long text (${b.map})`);
  assert(b.inBox && b.clear && b.scroll <= 0, `${name}: with a long text the buttons stay inside the box, above the tabs, nothing scrolls`);
  for (const [x, y] of [[2, 4], [10, 14], [6, 10]]) { await at(x, y); await say(LONG); await page.waitForTimeout(1100); const r = await look(); assert(r.seen && (r.beside || r.feet < r.dlgTop), `${name}: the player at ${x},${y} is not hidden behind a long text`); }
  // a tap still lands on the right tile
  await at(3, 4); await page.waitForTimeout(700);
  await page.mouse.click(...await page.evaluate(async () => (await import('./js/farm.js')).tileScreen(5, 4))); 
  const walked = await page.waitForFunction(async () => { const m = (await import('./js/farm.js')).me; return m.x === 5 && m.y === 4; }, null, { timeout: 5000 }).then(() => true, () => false);
  assert(walked, `${name}: a tap on tile 5,4 walks there`);
  assert(!errors.length, `${name}: no page errors ${[...new Set(errors)].join(' | ')}`);
  await ctx.close();
}));
await browser.close();
