// The support page (Ricky, 2026-12-31): free forever, funds raised project by project, contact by WhatsApp. node tests/dukung.mjs
import { newPage, noModel, assert, close, BASE } from './lib.mjs';
const p = await newPage('dukung'); await noModel(p); const SH = process.env.SHOTS;
for (const lang of ['id', 'en']) { await p.goto(BASE + '/#/tamu/demo/3'); await p.evaluate(l => localStorage.setItem('hikma-lang', l), lang); await p.goto('about:blank'); await p.goto(BASE + '/#/dukung'); await p.waitForSelector('.proyek .btn', { timeout: 30000 }); await p.waitForTimeout(600); const t = await p.locator('.dash').innerText();
  if (lang === 'id') { assert(/selalu gratis/.test(t) && /Promosi Pertama/.test(t) && /amal jariyah/.test(t), 'free forever, and the open project'); assert(/selesai/i.test(await p.locator('.stempel').innerText()) && /Nurul Bahirah & Ricky Saif/.test(t), 'project 1 is stamped done'); } else assert(!/Proyek|Donatur|Selesai|gratis/i.test(t), 'all of it in English');
  assert(await p.locator('a[href="https://wa.me/6289678601060"]').count() === 1 && await p.locator('a[href="https://avenewfoundation.org/id"]').count() === 1, 'WhatsApp and the auditor are linked'); assert(!/Trakteer|Cendol/.test(t), 'no Trakteer');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits the width'); if (SH) await p.screenshot({ path: SH + '/dukung-' + lang + '.png', fullPage: true }); }
assert(!p.errors.length, 'no page errors ' + p.errors.join(' | ')); await close();
