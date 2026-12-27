/* The offline copy (sw.js), run with a stand-in for the browser. Run: node --test tests/sw.test.mjs */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const SRC = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const res = (body, ok = true) => ({ body, ok, clone: () => res(body, ok) });
async function open(saved, net) {
  const H = {}, put = [];
  const caches = { match: async () => saved, open: async () => ({ put: async (q, r) => { put.push(r.body); } }), keys: async () => [] };
  vm.runInNewContext(SRC, { self: { addEventListener: (n, f) => { H[n] = f; } }, caches, fetch: net, location: { origin: 'https://x.test' }, URL, Promise, setTimeout });
  let answer; H.fetch({ request: { url: 'https://x.test/garden/app.js', method: 'GET' }, respondWith: p => { answer = p; } });
  return { body: (await answer).body, put };
}
test('good signal: the newest file is shown and saved', async () => { const r = await open(res('old'), async () => res('new')); assert.equal(r.body, 'new'); assert.deepEqual(r.put, ['new']); });
test('no signal: the saved copy is shown', async () => assert.equal((await open(res('old'), async () => { throw new Error('offline'); })).body, 'old'));
test('GitHub answers with an error page: the saved copy is shown and kept', async () => { const r = await open(res('old'), async () => res('error', false)); assert.equal(r.body, 'old'); assert.deepEqual(r.put, []); });
test('weak signal: the saved copy is shown after about 3 seconds', async () => { const t = Date.now(), r = await open(res('old'), () => new Promise(f => setTimeout(f, 5000, res('new')))); assert.equal(r.body, 'old'); assert.ok(Date.now() - t < 4000); });
