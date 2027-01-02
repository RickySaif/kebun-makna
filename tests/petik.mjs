// Every short quote in the stories (js/petik.js) is cut word for word from its source, in both languages, and every cited source has one.
// No browser: node tests/petik.mjs
import fs from 'node:fs'; import { PETIK } from '../js/petik.js'; import { EXTRA, AYAT } from '../js/i18n/quran-en.js';
const R = JSON.parse(fs.readFileSync(new URL('../content/cerita/sumber.json', import.meta.url))), D = new URL('../content/cerita/', import.meta.url), bad = [], dipakai = new Set([...fs.readFileSync(new URL('../js/prolog.js', import.meta.url), 'utf8').matchAll(/kartu: '([^']+)'/g)].map(m => m[1]));
for (const f of fs.readdirSync(D)) if (/^\d+\.json$/.test(f)) JSON.parse(fs.readFileSync(new URL(f, D))).cerita.forEach(c => c.langkah.forEach(l => l.kartu && dipakai.add(l.kartu)));
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) process.exitCode = 1; };
for (const k of dipakai) if (!PETIK[k] || !R[k]) bad.push(k + ' has no quote or source');
for (const [k, [id, en]] of Object.entries(PETIK)) { const r = R[k]; if (!r) { bad.push(k + ' not in sumber.json'); continue; } if (!r.indonesian.includes(id)) bad.push(k + ' ID: ' + id.slice(0, 50)); const [, s, a] = k.split(':'), e = k.startsWith('quran') ? EXTRA[s + ':' + a] || AYAT[s.padStart(3, '0') + a.padStart(3, '0')] : r.english; if (!e || !e.includes(en)) bad.push(k + ' EN: ' + en.slice(0, 50)); }
ok(!bad.length, 'every quote is word for word in its source: ' + (bad.join(' | ') || Object.keys(PETIK).length)); ok(Object.values(PETIK).every(([a, b]) => a.length <= 200 && b.length <= 190), 'and short: longest ' + Math.max(...Object.values(PETIK).map(x => x[0].length))); ok(Object.keys(PETIK).every(k => dipakai.has(k)), 'no quote without a story');
