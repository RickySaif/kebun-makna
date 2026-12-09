// Everyone signs in (Ricky, 2026-12-09). On a real address there is no "Coba dulu tanpa akun", #/tamu opens the start
// screen, and an old save on the device is not playable without an account (it is offered for import after sign-in).
// The trial stays on localhost for development and the other tests. Uses Chrome's host mapping to open the local
// server under a non-local name: node tests/login-required.mjs
import { chromium } from 'playwright';
import { assert, BASE } from './lib.mjs';
const port = new URL(BASE).port || '8765';
const b = await chromium.launch({ channel: 'chrome', args: ['--host-resolver-rules=MAP kebun.test 127.0.0.1'] });
const REAL = `http://kebun.test:${port}`;
try {
  const page = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); return p; };
  const P = await page();
  await P.goto(REAL + '/'); await P.waitForSelector('#gbtn', { timeout: 20000 });
  assert(await P.locator('#guest').count() === 0, 'real address: no trial button on the start screen');
  await P.goto(REAL + '/#/tamu'); await P.reload(); await P.waitForSelector('#gbtn', { timeout: 20000 }); await P.waitForTimeout(800);
  assert(await P.locator('#guest, #nm, .prep, #farm').count() === 0, 'real address: #/tamu shows the start screen, not the game');
  // a player who used to "continue the old farm on this device"
  await P.evaluate(() => { localStorage.setItem('kebun-makna-v3', JSON.stringify({ name: 'Lama', ay: {}, solved: {} })); localStorage.setItem('kebun-makna-mode', 'guest'); });
  await P.goto(REAL + '/'); await P.reload(); await P.waitForSelector('#gbtn', { timeout: 20000 }); await P.waitForTimeout(800);
  assert(await P.locator('#farm, .prep, #nm').count() === 0, 'real address: an old device save does not start the game without an account');
  assert(await P.locator('#old').count() === 0, 'real address: no "continue the old farm" button');
  assert(/Masuk dulu/.test(await P.locator('.trialnote').innerText()), 'real address: the old farm is mentioned (move it after signing in)');
  assert(await P.evaluate(() => localStorage.getItem('kebun-makna-mode')) === null, 'real address: the old "play on this device" choice is cleared');
  assert(P.errors.length === 0, 'no page errors ' + P.errors.join(' | '));
  const L = await page();
  await L.goto(BASE + '/'); await L.waitForSelector('#guest', { timeout: 20000 });
  assert(true, 'localhost: the trial is still there for development and tests');
} catch (e) { console.log('  FAIL exception', e.message.slice(0, 300)); process.exitCode = 1; }
finally { await b.close(); }
