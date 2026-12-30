// Phase 7: support page (projects, username editor rules; the page itself: tests/dukung.mjs) and
// the admin page gate (non-admin sees a refusal). Env: KM_EMAIL, KM_PASS. Reached through Profil → "Dukung Kebun Makna".
import { BASE, newPage, close, userClient, login, openSupport, assert } from './lib.mjs';
const c = await userClient(1);
const { data: uname } = await c.rpc('my_username');
try {
  assert(/^[a-z][a-z0-9]{2,19}$/.test(uname || ''), 'the account has a valid username: ' + uname);
  const P = await newPage('A');
  await login(P, 1);
  await openSupport(P);
  const t = await P.locator('.dash').innerText();
  assert(/Proyek #2/.test(t) && t.includes(uname), 'the open project and the username');
  await P.click('text=Ganti nama pengguna');
  await P.fill('.nn', 'ab');
  await P.locator('.st', { hasText: 'Belum sesuai aturan' }).waitFor({ timeout: 5000 });
  assert(true, 'username editor rejects a too-short name');
  assert(await c.rpc('username_available', { name: uname }).then(r => r.data === true), 'own username counts as available to its owner');
  await P.screenshot({ path: 'shot-support.png', fullPage: true });
  await P.goto(BASE + '/#/admin');
  await P.locator('text=hanya untuk admin').waitFor({ timeout: 15000 });
  assert(true, 'admin page refuses non-admins');
  assert(P.errors.length === 0, 'no console errors ' + P.errors.join(' | '));
} catch (e) { console.log('  FAIL exception', e.message.slice(0, 300)); process.exitCode = 1; }
finally { await close(); }
