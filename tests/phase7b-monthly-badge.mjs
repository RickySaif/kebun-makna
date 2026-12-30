// Phase 7b: monthly badges. An active badge shows normally, a lapsed one greyed out ("tidak aktif").
// Needs the test account's supporter_tier/supporter_until set by the caller (SQL), via env BADGE_STATE=active|lapsed.
// Env: KM_EMAIL, KM_PASS, BADGE_STATE.
import { BASE, newPage, close, login, openSupport, assert } from './lib.mjs';
const state = process.env.BADGE_STATE || 'active';
try {
  const P = await newPage('parent');
  await login(P, 1, '#dlg');
  const badge = P.locator('.hud .grow .badge').first(); // the badge sits next to the name in the game HUD
  await badge.waitFor({ timeout: 10000 });
  const off = await badge.evaluate(el => el.classList.contains('off'));
  if (state === 'active') assert(!off, 'active badge is not greyed');
  else assert(off, 'lapsed badge is greyed (class off)');
  await openSupport(P);
  const sup = await P.locator('.dash').innerText();
  assert(/Lencana Anda/.test(sup), 'the support page shows the badge');
  await P.screenshot({ path: `shot-badge-${state}.png`, fullPage: true });
  assert(P.errors.length === 0, 'no console errors ' + P.errors.join(' | '));
} catch (e) { console.log('  FAIL exception', e.message.slice(0, 300)); process.exitCode = 1; }
finally { await close(); }
