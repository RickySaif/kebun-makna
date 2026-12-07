// demo.js — localhost only: `#/tamu/demo` starts the trial with sample progress (four surahs learned, one half done,
// watering ladders at different levels) and skips the model download. Used for testing screens by hand and in scripts.
import { BY } from './data.js';

/** Sample progress: four surahs learned, one half done. */
export function demoState() {
  const ay = {}, learn = (no, k) => BY[no].ayat.slice(0, k == null ? undefined : k).forEach(a => { ay[a.a] = 1; });
  [114, 113, 112, 111].forEach(no => learn(no)); learn(110, 2);
  const solved = { 114: 1, 113: 1, 112: 1 };
  return { name: 'Amtar', avatar: 0, coins: 120, xp: 260, day: 6, ay, solved, trophies: { boss1: 1 },
    whole: { 114: 1, 113: 1, 112: 1, 111: 1 }, bought: { 114: 1, 113: 1, 112: 1, 111: 1 },
    siap: { 114: 'lama', 113: 'lama', 112: 'lama' }, siapInit: 1,
    ladder: { 114: { lv: 5, down: 0, n: 6, mean: 2, part: 0, okp: {} }, 113: { lv: 4, down: 0, n: 4, mean: 2, part: 0, okp: {} },
      112: { lv: 3, down: 0, n: 3, mean: 1, part: 0, okp: {} }, 111: { lv: 2, down: 0, n: 2, mean: 1, part: 0, okp: {} } } };
}
