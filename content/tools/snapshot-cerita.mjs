// Copies the `sources` rows that the village stories cite, word for word, into content/cerita/sumber.json.
// Run after changing a story: node content/tools/snapshot-cerita.mjs
import fs from 'node:fs';
const D = new URL('../cerita/', import.meta.url), ids = new Set(['muslim:3084', 'quran:52:21', 'quran:17:24', 'quran:5:2']); // these: js/prolog.js, the note in the mushola, the family portrait and Adik's question
for (const f of fs.readdirSync(D)) if (/^\d+\.json$/.test(f)) JSON.parse(fs.readFileSync(new URL(f, D))).cerita.forEach(c => c.langkah.forEach(l => l.kartu && ids.add(l.kartu)));
const url = 'https://vnzmvmlvicyggylgukaz.supabase.co/rest/v1/sources?select=id,ref_label,arabic,indonesian,attribution,english,english_ref,english_attribution,english_note&id=in.(' + [...ids].map(i => `"${i}"`).join(',') + ')';
const rows = await (await fetch(url, { headers: { apikey: 'sb_publishable_obFuN_gARWpT-HHQWBEDXg_37CaxUE5' } })).json();
if (!Array.isArray(rows) || rows.length !== ids.size) { console.error('missing', [...ids].filter(i => !(rows || []).some?.(r => r.id === i)), rows.message || ''); process.exit(1); }
for (const f of fs.readdirSync(D)) if (/^\d+\.json$/.test(f)) JSON.parse(fs.readFileSync(new URL(f, D))).cerita.forEach(c => c.langkah.forEach(l => { for (const q of [l.mulai, l.sampai]) if (q && !rows.find(r => r.id === l.kartu).indonesian.includes(q)) { console.error(c.id, l.kartu, 'does not contain:', q); process.exit(1); } })); // mulai: where a card starts
{ const lama = JSON.parse(fs.readFileSync(new URL('sumber.json', D))); rows.forEach(r => { const q = lama[r.id]; if (q && q.english && !r.english) ['english', 'english_ref', 'english_attribution', 'english_note'].forEach(k => { r[k] = q[k]; }); }); } // English whose migration is not applied yet stays
fs.writeFileSync(new URL('sumber.json', D), JSON.stringify(Object.fromEntries(rows.sort((a, b) => a.id < b.id ? -1 : 1).map(r => [r.id, r])), null, 1)); console.log('sumber.json:', rows.map(r => r.id).join(', '));
