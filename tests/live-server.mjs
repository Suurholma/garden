/* Shows the app on this computer exactly as it will be online, with the REAL Firebase project and real weather.
   Run: node tests/live-server.mjs   then open http://localhost:8140 */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p);
  const ok = f.startsWith(ROOT + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile();
  r.writeHead(ok ? 200 : 404, { 'Content-Type': ok ? TYPE[path.extname(f)] || 'text/plain' : 'text/plain', 'Cache-Control': 'no-store' });
  r.end(ok ? fs.readFileSync(f) : 'no');
}).listen(8140, '127.0.0.1', () => console.log('http://localhost:8140'));
