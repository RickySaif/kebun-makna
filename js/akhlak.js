// akhlak.js — the separate chapter "Akhlak Seorang Muslim" (eight stories after boss4) was retired on 2026-12-28 (Ricky): its
// themes are now part of the village stories that follow each surah (content/cerita/, docs/CONTENT_REVIEW.md). The old code and
// content/akhlak/ are in git history before that date. What is left is the condition that opens Perjalanan Dagang.
import { S } from './state.js';
import { ORDER } from './data.js';
export const unlocked = () => ORDER.every(n => S.solved && S.solved[n]) && !!(S.trophies && S.trophies.boss4);
