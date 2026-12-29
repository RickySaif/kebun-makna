// The old address sends players to hikma.web.app (index.html), except a device with progress its account does not have yet.
// Both addresses are answered from the local server (BASE); nothing reaches the live sites. Run: node tests/pindah.mjs
import { chromium } from 'playwright'; import { BASE, assert } from './lib.mjs';
const b = await chromium.launch({ channel: 'chrome' }), KM = 'https://km.generasimerdeka.com', HK = 'https://hikma.web.app';
async function buka(path, ls = {}) { const x = await b.newContext({ viewport: { width: 390, height: 700 } }), p = await x.newPage();
  await x.route(/./, async r => { const u = new URL(r.request().url()); if (u.origin !== KM && u.origin !== HK) return r.abort(); const q = await fetch(BASE + u.pathname); await r.fulfill({ status: q.status, contentType: q.headers.get('content-type') || 'text/plain', body: Buffer.from(await q.arrayBuffer()) }); });
  await p.addInitScript(([ls, km]) => { if (location.origin === km) for (const k in ls) localStorage.setItem(k, ls[k]); }, [ls, KM]);
  await p.goto(KM + path).catch(() => {}); await p.waitForTimeout(2500); const u = p.url(); await x.close(); return u; }
const J = JSON.stringify, U = 'kebun-makna-v3:11111111-1111-1111-1111-111111111111', auth = { 'kebun-makna-auth': '{}' };
const cek = async (n, path, ls, want) => { const u = await buka(path, ls); assert(u === want, n + ' → ' + u); };
await cek('a new visitor goes to the game on Hikma', '/', {}, HK + '/?g=kebun-makna');
await cek('a shared link keeps its place', '/#/beranda', {}, HK + '/?g=kebun-makna#/beranda');
await cek('a query is kept', '/?x=1#/grup', {}, HK + '/?g=kebun-makna&x=1#/grup');
await cek('an old beta link arrives too', '/beta/', {}, HK + '/?g=kebun-makna');
await cek('progress that is in the cloud: goes', '/', { ...auth, [U]: J({ name: 'A' }), [U + ':meta']: J({ version: 4, dirty: false }) }, HK + '/?g=kebun-makna');
await cek('progress not sent yet: stays', '/', { ...auth, [U]: J({ name: 'A' }), [U + ':meta']: J({ version: 4, dirty: true }) }, KM + '/');
await cek('an old save without an account: stays', '/', { 'kebun-makna-v3': J({ name: 'A' }) }, KM + '/');
await cek('the privacy page stays', '/privasi.html', {}, KM + '/privasi.html');
await b.close(); process.exit(process.exitCode || 0);
