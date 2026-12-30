// orang.js — the worker that draws the village people (js/figur.js), so a new figure never stops the game
import { gambar } from './figur.js';
onmessage = ({ data: { id, L, dir, f, ne } }) => { let px = null; try { px = gambar(JSON.parse(L), dir, f, ne); } catch (e) {} postMessage({ id, px }, px ? [px.buffer] : []); };
