// lacak.js — follow a reading word by word while it is spoken (Setor Hafalan, js/setor.js, and the test page tes-langsung.html).
// Two parts: lacak() lays what was heard over the words of the surah (pure, no DOM), and dengarkan() runs the phone's or browser's
// own speech recognizer (Web Speech API). That recognizer may send the voice to Apple or Google, so it only runs where the player's
// parent agreed. The readings that count (watering, lessons) show the green with it too, and are judged on the device (js/recite.js).
// It tells whether a word was read, in order. It cannot judge letters or tajwid (alike letters count as the same, js/match.js).
import { compare, letters, weight } from './match.js';

export const Pengenal = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;

/** How well a heard word is this word: 0 = no, 1 = letter for letter. A long vowel or و that differs costs a lot, because it can be
    another word of the surah: لم يلد / ولم يولد. */
const seen = new Map();
function like(w, h) {
  const k = w + '|' + h; if (seen.size > 20000) seen.clear();
  if (!seen.has(k)) { const c = compare(w, h), soft = Math.round((c.cost - c.hard) * 100); seen.set(k, c.hard ? (c.hard / weight(w) <= .34 ? .3 : 0) : Math.max(.3, 1 - .4 * soft)); }
  return seen.get(k);
}
/** Lay the heard text over `words` from word p0 on, in the way that fits best as a whole: { p: the next word, out: [i] = 'ok' | 'skip' }.
    A missed word is jumped over only with proof: one word needs a clear next word, more than one needs two clear words in a row. */
export function lacak(words, p0, text) {
  const T = text.split(/\s+/).filter(x => letters(x).length), memo = new Map(), N = words.length;
  const best = (i, p, proof) => { // proof: the last match came after a jump, so the next heard word must be the next word
    const key = i + '|' + p + '|' + proof; if (memo.has(key)) return memo.get(key);
    let b = proof ? null : { s: 0, m: null };
    const put = (s, r, m) => { if (r && (!b || s + r.s > b.s + 1e-9)) b = { s: s + r.s, m, r }; };
    if (i < T.length && p < N) {
      const s = like(words[p], T[i]); if (s) put(s, best(i + 1, p + 1, false), [p, 1]);
      if (T[i + 1]) { const s2 = like(words[p], T[i] + T[i + 1]); if (s2 > .3) put(s2 - .05, best(i + 2, p + 1, false), [p, 1]); }
      if (p + 1 < N && like(words[p] + words[p + 1], T[i]) === 1) put(1.9, best(i + 1, p + 2, false), [p, 2]);
      if (!proof) {
        for (let k = 1; k <= 6 && p + k < N; k++) { const q = p + k, s3 = like(words[q], T[i]); if (s3 < .6) continue;
          const alone = k === 1 && s3 === 1 && weight(words[q]) > 1 && !(p && like(words[p - 1], T[i])); put(s3 - .2 * k, best(i + 1, q + 1, !alone), [q, 1]); }
        put(-.1, best(i + 1, p, false), null);
      }
    }
    memo.set(key, b); return b;
  };
  const out = []; let p = p0;
  for (let r = best(0, p0, false); r; r = r.r) if (r.m) { const [q, n] = r.m; while (p < q) out[p++] = 'skip'; for (let j = 0; j < n; j++) out[p++] = 'ok'; }
  return { p, out };
}

export const SEBAB = { 'not-allowed': 'Mikrofon belum diizinkan. Izinkan mikrofon untuk halaman ini, lalu coba lagi.', 'service-not-allowed': 'Pengenal suara HP ini mati. Di iPhone: nyalakan Siri atau Dikte di Pengaturan, lalu buka halaman ini di Safari.',
  'network': 'Pengenal suara perlu internet.', 'language-not-supported': 'Pengenal suara HP ini belum bisa bahasa Arab.', 'audio-capture': 'Mikrofon tidak ditemukan.' };
/**
 * Listen and follow. words = the Arabic words. on: { siap() microphone on, berubah() a word changed, dengar(text), log(line),
 * selesai() last word reached, gagal(message) stopped by itself }. Returns { st: [''|'ok'|'skip'], cur, aktif, mulai(), henti(), lewati() }.
 * Call mulai() inside the tap.
 */
export function pelacak(words, on = {}) {
  const say = (k, ...a) => on[k] && on[k](...a);
  const me = { st: words.map(() => ''), cur: 0, aktif: false, siap: false };
  let rec = null, base = 0, empty = 0, lastText = '';
  function hear(e) {
    const parts = []; // Android repeats a growing text as new results: keep only the longest
    for (const r of e.results) { const t = r[0].transcript.trim(); if (!t) continue; if (parts.length && t.startsWith(parts[parts.length - 1])) parts.pop(); parts.push(t); }
    const text = parts.join(' '); if (text !== lastText) { lastText = text; say('dengar', text); } empty = 0;
    const { p, out } = lacak(words, base, text); let changed = p > me.cur;
    // the phone corrects itself while it listens: a yellow word may still turn green, a green one stays green
    for (let i = base; i < p; i++) if (out[i] && me.st[i] !== 'ok' && me.st[i] !== out[i]) { me.st[i] = out[i]; say('log', (out[i] === 'ok' ? 'HIJAU  ' : 'KUNING ') + (i + 1) + '. ' + words[i]); changed = true; }
    if (p > me.cur) me.cur = p;
    if (changed) say('berubah');
    if (me.cur >= words.length) { me.henti(); say('selesai'); }
  }
  const fail = m => { me.henti(); say('gagal', m); };
  function listen() {
    const r = rec = new (Pengenal())(); base = me.cur; lastText = '';
    r.lang = 'ar-SA'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onaudiostart = () => { if (r === rec) { me.siap = true; say('log', 'mikrofon aktif'); say('siap'); } };
    r.onspeechstart = () => { if (r === rec) say('log', 'suara mulai terdengar'); };
    r.onresult = e => { if (r === rec && me.aktif) hear(e); };
    r.onerror = e => { if (r !== rec) return; say('log', 'error: ' + e.error); if (SEBAB[e.error]) fail(SEBAB[e.error]); };
    r.onend = () => { if (r !== rec || !me.aktif) return; say('log', 'pengenal berhenti sendiri, dinyalakan lagi');
      if (++empty > 5) return fail('Belum ada suara yang terdengar. Ketuk Mulai lagi.'); setTimeout(() => { if (me.aktif && r === rec) listen(); }, 200); };
    try { r.start(); } catch (e) { say('log', 'gagal mulai: ' + e.name); fail('Pengenal suara tidak bisa dimulai. Coba lagi.'); }
  }
  me.mulai = () => { if (me.aktif || !Pengenal()) return; me.aktif = true; empty = 0; listen(); };
  me.henti = () => { me.aktif = me.siap = false; const r = rec; rec = null; if (r) try { r.stop(); } catch (e) {} };
  me.lewati = () => { if (me.cur >= words.length) return; say('log', 'dilewati: ' + (me.cur + 1) + '. ' + words[me.cur]); me.st[me.cur++] = 'skip';
    if (me.cur >= words.length) { me.henti(); say('berubah'); return say('selesai'); }
    if (me.aktif) { const r = rec; rec = null; try { r.abort(); } catch (e) {} setTimeout(() => { if (me.aktif && !rec) listen(); }, 250); } say('berubah'); };
  return me;
}
