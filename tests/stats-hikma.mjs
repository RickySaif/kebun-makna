// The anonymous stats on hikma.web.app (2026-12-09): serves the local files under https://hikma.web.app (requests to
// it are answered from the local server; .app is HTTPS-only, so a host mapping can't work) and catches what would go to the Umami collector, without sending it. Checks that only fixed screen names
// leave the page: the hub, then the game's sign-in screen. node tests/stats-hikma.mjs
import { chromium } from 'playwright';
import { assert, BASE } from './lib.mjs';
const b = await chromium.launch({ channel: 'chrome' });
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const sent = [];
  await page.route('https://hikma.web.app/**', async r => { const u = new URL(r.request().url()); const res = await r.fetch({ url: BASE + u.pathname + u.search }); await r.fulfill({ response: res }); });
  await page.route('https://monitor-km.generasimerdeka.com/api/**', async r => { try { sent.push(JSON.parse(r.request().postData() || '{}')); } catch (e) {} await r.fulfill({ status: 200, body: '{}', headers: { 'access-control-allow-origin': '*' } }); });
  const H = 'https://hikma.web.app';
  await page.goto(H + '/'); await page.waitForTimeout(2500);
  const urls = () => sent.map(s => s.payload && s.payload.url).filter(Boolean);
  assert(urls().includes('/hub'), 'the hub is counted as /hub (' + urls().join(', ') + ')');
  await page.goto(H + '/?g=kebun-makna'); await page.waitForSelector('#gbtn', { timeout: 20000 }); await page.waitForTimeout(2500);
  assert(urls().includes('/masuk'), 'the sign-in screen is counted as /masuk (' + urls().join(', ') + ')');
  const all = JSON.stringify(sent);
  assert(!/kebun-makna|\?g=|hikma-lang|@/.test(all.replace(/"hostname":"[^"]*"/g, '')), 'no query text or personal data in what is sent');
  assert(sent.every(s => !s.payload || s.payload.title === 'Kebun Makna'), 'the page title is fixed');
  assert(sent.every(s => !s.payload || s.payload.hostname === 'hikma.web.app'), 'the hostname says which address it was');
} catch (e) { console.log('  FAIL exception', e.message.slice(0, 300)); process.exitCode = 1; }
finally { await b.close(); }
