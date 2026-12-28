// demo.js — localhost only: `#/tamu/demo` starts the trial with sample progress (four surahs learned, one half done,
// watering ladders at different levels) and skips the model download. Used for testing screens by hand and in scripts.
import { BY, CERITA } from './data.js';

/** Sample progress: four surahs learned, one half done. */
/** `#/tamu/demo/1`, `/114` or `/111` starts where that surah has just been learned, so its village stories come next. */
export function demoState(no) {
  const ay = {}, learn = (no, k) => BY[no].ayat.slice(0, k == null ? undefined : k).forEach(a => { ay[a.a] = 1; });
  [114, 113, 112, 111].forEach(no => learn(no)); learn(110, 2);
  const solved = { 114: 1, 113: 1, 112: 1 };
  if (no) { const S = { name: 'Amtar', avatar: 0, coins: 60, xp: 80, day: 3, buku: 1, ay: {}, solved: {}, trophies: {}, whole: {}, bought: {}, cerita: {}, siap: {}, siapInit: 1, plots: [{ no: 1, days: 2, watered: false }, { no: 1, days: 3, watered: false }] }; for (const n of [1, 114, 113, 112, 111]) { BY[n].ayat.forEach(a => { S.ay[a.a] = 1; }); S.solved[n] = S.whole[n] = S.bought[n] = 1; S.siap[n] = 'lama'; if (n === 111) S.trophies.boss1 = 1; if (n === no) break; (CERITA[n] || []).forEach(id => { S.cerita[id] = 1; }); } if (no === 111) S.plots.push({ no: 114, days: 3, watered: true }, { no: 113, days: 2, watered: false }); return S; }
  return { name: 'Amtar', avatar: 0, coins: 120, xp: 260, day: 6, ay, solved, trophies: { boss1: 1 },
    whole: { 114: 1, 113: 1, 112: 1, 111: 1 }, bought: { 114: 1, 113: 1, 112: 1, 111: 1 },
    siap: { 114: 'lama', 113: 'lama', 112: 'lama' }, siapInit: 1,
    ladder: { 114: { lv: 5, down: 0, n: 6, mean: 2, part: 0, okp: {} }, 113: { lv: 4, down: 0, n: 4, mean: 2, part: 0, okp: {} },
      112: { lv: 3, down: 0, n: 3, mean: 1, part: 0, okp: {} }, 111: { lv: 2, down: 0, n: 2, mean: 1, part: 0, okp: {} } } };
}
