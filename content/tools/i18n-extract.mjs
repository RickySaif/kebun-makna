// i18n-extract.mjs — list every Indonesian string the game shows, as keys for js/i18n/<lang>.js.
// Usage (acorn is needed; install acorn@8 and acorn-walk@8 in a scratch folder and copy this file there, like the tests):
//   node i18n-extract.mjs /path/to/repo keys.json
// Then compare keys.json with js/i18n/en.js: every key that is missing there still shows in Indonesian in English mode.
// Qur'an data (DATA in js/data.js, content/dagang/surah-*.json) is skipped on purpose: English meanings come from
// js/i18n/quran-en.js (Quran.com / Saheeh International), never from our own translation.
import * as acorn from 'acorn'; import * as walk from 'acorn-walk';
import fs from 'fs'; import path from 'path';
const ROOT = process.argv[2]; const OUT = process.argv[3];
const SKIP_FILES = new Set(['stats.js','wordcuts.js','dunia-grid.js','hooks.js','config.js']);
const SKIP_CALLEE = new Set(['querySelector','querySelectorAll','getElementById','closest','matches','addEventListener','removeEventListener','add','remove','toggle','contains','setAttribute','getAttribute','removeAttribute','getItem','setItem','removeItem','fetch','from','select','eq','rpc','channel','order','in','gt','lt','neq','is','match','startsWith','endsWith','split','join','padStart','dispatchEvent','Event','CustomEvent','postMessage','track','on','send','error','log','warn','createElement','replace','replaceAll','upsert','insert','update','delete','subscribe','ilike','like','textSearch','single','maybeSingle','limit','range','or','not','filter','setProperty','getPropertyValue','voice','play']);
const entities = s => s.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const keys = new Map();
const CSSWORDS = new Set('btn ghost icon green blue red block small big on off hidden row col wrap frame panel chip tag box lead fb good bad opt opts card cards tile pool used act body txt who hud grow danger linkbtn nvb post dash banner title sub ptab sys toggle avslot err ok kb mini minibar bar fill fillb track vbar clock stage stagebox dialog farmview celebrate prep trial trialnote ar ayah qh qprompt mgbar qnav center left right top bottom flex grid inline none auto bold normal italic underline pointer default absolute relative fixed sticky scroll'.split(' '));
const SEP = String.fromCharCode(0);
function add(k, file, kind) {
  k = entities(k).replace(/\s+/g,' ').trim();
  if (!k || !/[A-Za-z]{2,}/.test(k)) return;
  if (/^[\w.#:\-\/\[\]=*>+~ ,()'"%]+$/.test(k) && !/ /.test(k) && !/^[A-Z]/.test(k)) return;
  if (/^(https?:|\.\/|\/|data:|#[0-9a-f]{3,8}$|rgba?\(|[a-z-]+:[^ ])/.test(k)) return;
  if (/^[a-z0-9_-]+$/.test(k) && !/^(oke|ya|tidak|batal|lanjut|kembali|tutup|keluar|masuk|simpan|kirim|hapus|nanti|siap|hari|ayat|kata|koin|surat)$/.test(k)) return; // single lowercase token: id/class
  if (/^[a-z0-9_-]+( [a-z0-9_-]+)*$/.test(k) && k.split(' ').every(w => CSSWORDS.has(w) || /-/.test(w))) return; // class lists
  if (/[\u{600}-\u{6FF}]/u.test(k) && !/[a-z]{3,} [a-z]{3,}/i.test(k)) return;
  const lit = k.replace(/\{\d+\}/g,'').replace(/[^A-Za-z]/g,''); if (lit.length < 2) return;
  if (!keys.has(k)) keys.set(k, { files: new Set(), kind });
  keys.get(k).files.add(file);
}
const htmlish = src => /<|\$\(|\.map\(|join\(|ICON|icon|badge|img|portrait|btn|Btn|html|Html|svg|chip|tag\(/.test(src);
function fromTemplate(node, code, file) {
  let parts = [''], n = 0;
  node.quasis.forEach((q, i) => {
    parts[parts.length - 1] += q.value.cooked ?? q.value.raw;
    if (i < node.expressions.length) {
      const e = node.expressions[i], src = code.slice(e.start, e.end);
      if (htmlish(src)) parts.push(''); else parts[parts.length - 1] += '{' + (n++) + '}';
    }
  });
  for (const p of parts) splitHtml(p, file, 'tpl');
}
function splitHtml(s, file, kind) {
  if (/<[a-z\/!]/i.test(s)) {
    for (const m of s.matchAll(/\b(?:aria-label|placeholder|title|alt)="([^"]*)"/g)) add(m[1], file, 'attr');
    s.replace(/<[^>]*>/g, SEP).split(SEP).forEach(seg => add(seg, file, kind));
  } else add(s, file, kind);
}
function doJs(file) {
  const code = fs.readFileSync(file, 'utf8'); const rel = path.relative(ROOT, file);
  let ast; try { ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }); } catch (e) { console.error('parse fail', rel, e.message); return; }
  const skipRanges = [];
  walk.full(ast, n => {
    if (n.type === 'VariableDeclarator' && n.id && ['DATA','REV','CUTS'].includes(n.id.name)) skipRanges.push([n.start, n.end]);
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration' || n.type === 'ImportExpression') skipRanges.push([n.start, n.end]);
    if (n.type === 'CallExpression') { const c = n.callee; const name = c.type === 'MemberExpression' ? (c.property.name || c.property.value) : c.name;
      if (SKIP_CALLEE.has(name) && n.arguments[0]) skipRanges.push([n.arguments[0].start, n.arguments[0].end]); }
    if (n.type === 'Property' && n.key && n.key.type === 'Literal') skipRanges.push([n.key.start, n.key.end]);
    if (n.type === 'BinaryExpression' && /^[!=]==?$/.test(n.operator)) { skipRanges.push([n.left.start, n.left.end]); skipRanges.push([n.right.start, n.right.end]); }
    if (n.type === 'SwitchCase' && n.test) skipRanges.push([n.test.start, n.test.end]);
    if (n.type === 'MemberExpression' && n.computed && n.property.type === 'Literal') skipRanges.push([n.property.start, n.property.end]);
  });
  const skipped = n => skipRanges.some(([a, b]) => n.start >= a && n.end <= b);
  walk.full(ast, n => {
    if (skipped(n)) return;
    if (n.type === 'Literal' && typeof n.value === 'string' && !n.regex) splitHtml(n.value, rel, 'str');
    if (n.type === 'TemplateLiteral') fromTemplate(n, code, rel);
  });
}
const SKIP_KEYS = new Set(['ar','lat','tr','src','emo','a','t','look','arabic','indonesian','attribution','ref_label','sources','source_rows','surahs','hair','shirt','pants','hat','hijab','id','arName','no','unlock','asset','img','sprite','map','tiles','grid','kind','type','key','crop','icon','color','col','w','from','to','sound','audio']);
function doJson(file) {
  const rel = path.relative(ROOT, file); const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (/surah-\d+\.json$/.test(rel)) return;
  const rec = (v, k) => { if (SKIP_KEYS.has(k)) return; if (typeof v === 'string') splitHtml(v, rel, 'json'); else if (Array.isArray(v)) v.forEach(x => rec(x, k)); else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) rec(vv, kk); };
  rec(j, '');
}
const files = [];
const scan = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p); if (st.isDirectory()) { if (!['tools','i18n'].includes(f)) scan(p); } else files.push(p); } };
scan(path.join(ROOT, 'js')); scan(path.join(ROOT, 'content'));
for (const f of files) { const b = path.basename(f); if (f.endsWith('.js') && !SKIP_FILES.has(b)) doJs(f); else if (f.endsWith('.json')) doJson(f); }
const out = [...keys].map(([k, v]) => ({ k, files: [...v.files], kind: v.kind }));
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
const byFile = {}; out.forEach(o => o.files.forEach(f => byFile[f] = (byFile[f] || 0) + 1));
console.log(out.length, 'keys', out.reduce((a,o)=>a+o.k.length,0), 'chars', JSON.stringify(byFile));
