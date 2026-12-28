// The map fills the screen (upright frame on a desktop, square beside the text on a phone held sideways), shows one
// place at a time, and never changes size with the text box (bug 2026-12-28: a longer text made the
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
    const act = [...document.querySelectorAll('#dlg .act button')].map(b => b.getBoundingClientRect()), W = await import('./js/world.js'), [px, py] = W.toScreen(f.me.x, f.me.z);
    return { map: [r.left, r.top, r.width, r.height].join(), full: innerWidth <= innerHeight ? r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight
      : innerHeight > 500 ? r.top === 0 && r.height === innerHeight && r.width < r.height && Math.abs(r.left + r.right - innerWidth) < 2 : r.top === 0 && r.left === 0 && Math.abs(r.bottom - t.top) < 2 && Math.abs(r.width - r.height) < 2,
      beside: d.left >= r.right, seen: px > r.left && px < r.right && py > r.top && py < r.bottom, feet: py + 12, dlgTop: d.top, inBox: act.every(b => b.bottom <= d.bottom && b.top >= d.top), clear: d.bottom <= t.top + 1, scroll: document.scrollingElement.scrollHeight - innerHeight }; });
  const say = async text => { await page.evaluate(async x => { document.querySelectorAll('.celebrate').forEach(e => e.remove()); const f = await import('./js/farm.js'), d = await import('./js/data.js'); f.dialog(d.KAKEK, ['Satu.', x], [['Siap!', () => {}, 'green'], ['Nanti', () => {}]]); }, text); await page.click('#dlg .act button:not(.nvb)'); };
  const at = (u, v) => page.evaluate(async ([u, v]) => { const f = await import('./js/farm.js'), W = await import('./js/world.js'); f.idleDialog(); const c = W.near(...W.xz(u, v)); f.me.x = (c[0] - 39.5) * .5; f.me.z = (c[1] - 39.5) * .5; f.me.path = []; W.view.snap = true; }, [u, v]);
  await page.waitForFunction(async () => !!(await import('./js/world.js')).place); await at(-5, -1); await say('Halo!'); await page.waitForTimeout(700); const a = await look();
  await say(LONG);
  const h0 = await page.$eval('#dlg', e => e.offsetHeight); await page.waitForTimeout(500);
  assert(h0 === await page.$eval('#dlg', e => e.offsetHeight), `${name}: the text box does not grow while the text is typed`);
  await page.click('#dlg .txt'); await page.waitForTimeout(900); const b = await look();
  assert(a.full && b.full, `${name}: the map fills its frame`);
  assert(a.map === b.map, `${name}: same map size with a short and a long text (${b.map})`);
  assert(b.inBox && b.clear && b.scroll <= 0, `${name}: with a long text the buttons stay inside the box, above the tabs, nothing scrolls`);
  for (const [x, y] of [[-5, -1], [-2, 8.6], [11, 4]]) { await at(x, y); await say(LONG); await page.waitForTimeout(1100); const r = await look(); assert(r.seen && (r.beside || r.feet < r.dlgTop), `${name}: the player at ${x},${y} is not hidden behind a long text`); }
  // a tap still lands on the right spot, and nobody walks through a closed path or a garden bed
  await at(-1.5, .4); await page.waitForTimeout(700); await page.mouse.click(...await page.evaluate(async () => (await import('./js/farm.js')).tileScreen(.9, -1.6)));
  const walked = await page.waitForFunction(async () => { const m = (await import('./js/farm.js')).me, W = await import('./js/world.js'), [u, v] = W.uv(m.x, m.z); return !m.path.length && Math.hypot(u - .9, v + 1.6) < .8; }, null, { timeout: 6000 }).then(() => true, () => false);
  assert(walked, `${name}: a tap on the ground walks there`);
  assert(await page.evaluate(async () => { const f = await import('./js/farm.js'), W = await import('./js/world.js'), e = W.place.m.exits.find(e => e.to === 'lahan'), [x, z] = W.xz(...e.at), bed = W.xz(-4.6, 4.2); return !f.openTo(e) && !W.route(f.me.x, f.me.z, [W.cellOf(x, z)]) && !W.free(...W.cellOf(...bed)); }), `${name}: the path to Lahan Baru is closed until the car race, and garden beds are not walked on`);
  assert(!errors.length, `${name}: no page errors ${[...new Set(errors)].join(' | ')}`);
  await ctx.close();
}));
await browser.close();
