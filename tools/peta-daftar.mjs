// Lists every picture of the village with a fingerprint and its size: img/world/daftar.json. js/peta.js keeps the pictures on the
// player's device and fetches one again only when its fingerprint changes. RUN THIS AFTER EVERY CHANGE IN img/world:
//   node tools/peta-daftar.mjs          (--cek: only check that the list is right; tests/peta.mjs does that)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
const dir = path.join(import.meta.dirname, '../img/world'), out = path.join(dir, 'daftar.json'), d = {};
for (const f of [...fs.readdirSync(dir), ...fs.readdirSync(path.join(dir, 'kecil')).map(f => 'kecil/' + f)].sort()) { if (f === 'daftar.json' || !/\.(webp|png|json)$/.test(f)) continue; const b = fs.readFileSync(path.join(dir, f)); d[f] = [createHash('sha1').update(b).digest('hex').slice(0, 8), b.length]; }
const s = JSON.stringify(d).replaceAll('],', '],\n') + '\n';
if (process.argv.includes('--cek')) { const ok = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === s; console.log(ok ? 'daftar.json is right' : 'daftar.json is OLD: run node tools/peta-daftar.mjs'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(out, s); console.log(Object.keys(d).length, 'files', (Object.values(d).reduce((a, x) => a + x[1], 0) / 1e6).toFixed(1) + ' MB');
