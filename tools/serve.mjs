// Serves the game on this computer only: `node tools/serve.mjs [port]`, then http://localhost:8765/#/tamu
// (python3 -m http.server drops connections when the many pictures of the village load at once.)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; 
const port = +(process.argv[2] || 8765), root = path.join(import.meta.dirname, '..'),
  M = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
http.createServer((q, s) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root)) return s.writeHead(403).end(); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) return s.writeHead(404).end(); s.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(d); }); }).listen(port, '127.0.0.1', 511);
console.log(`http://localhost:${port}/#/tamu`);
