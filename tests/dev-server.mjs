/* Test server for this computer only. Shows the app at a chosen date with made-up weather, and with a stand-in for
   Firebase, so that two "phones" (localhost and 127.0.0.1) can share a garden without a real project.
   Run: node tests/dev-server.mjs   then open http://localhost:8137/?date=2027-07-10&wx=dry
   The stand-in copies the calls store.js uses. It does NOT test the real security rules. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), CODE = 'testgardentestgarden';
let db = { kv: {}, log: {} }, rev = 0, down = false;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'), send = (c, t, b) => { r.writeHead(c, { 'Content-Type': t + (t.startsWith('text') ? '; charset=utf-8' : ''), 'Cache-Control': 'no-store' }); r.end(b); };
  if (u.pathname === '/db') {
    if (q.method === 'POST') { let s = ''; for await (const x of q) s += x; for (const o of JSON.parse(s)) { if (o.v === null) delete db[o.c][o.id]; else db[o.c][o.id] = o.v; } rev++; }
    return send(200, 'application/json', JSON.stringify({ rev, db }));
  }
  if (u.pathname === '/down') { down = u.search === '?1'; return send(200, 'text/plain', String(down)); }
  if (u.pathname === '/reset') { db = { kv: {}, log: {} }; rev++; return send(200, 'text/plain', 'ok'); }
  const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return send(404, 'text/plain', 'no');
  let b = fs.readFileSync(f); const n = path.basename(f), real = u.searchParams.has('real');
  if (n === 'index.html' && !real) b = b.toString().replace('<script type="module"', '<script src="tests/fake/shim.js"></script>\n<script type="module"');
  if (n === 'firebase-app.js' && down) return send(503, 'text/plain', 'down');
  if (n === 'store.js') b = b.toString().replace(/const SDK = .*?;/, "const SDK = './tests/fake/';");
  if (n === 'config.js') b = 'export const firebaseConfig={apiKey:"test",projectId:"test"};';
  send(200, TYPE[path.extname(f)] || 'text/plain', b);
}).listen(8137, () => console.log('http://localhost:8137  garden code: ' + CODE));
