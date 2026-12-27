/* Test only. window.offline = true stops the traffic. Writes wait in localStorage, as Firestore's own offline copy does. */
const Q = 'fake-queue', C = 'fake-cache', rd = (k, z) => JSON.parse(localStorage.getItem(k)) ?? z;
let server = rd(C, { kv: {}, log: {} }), queue = rd(Q, []), fresh = false; const subs = []; window.offline = false;
export const persistentLocalCache = x => x, persistentMultipleTabManager = () => 0, initializeFirestore = () => ({}), getFirestore = () => ({});
export const collection = (d, g, code, c) => ({ c }), doc = (d, g, code, c, id) => ({ code, c, id });
export const getDocFromServer = async r => { if (window.offline) throw new Error('unavailable'); return { exists: () => r.code === 'testgardentestgarden' }; };
const view = c => { const m = structuredClone(server[c]); for (const o of queue) if (o.c === c) { if (o.v === null) delete m[o.id]; else m[o.id] = o.v; } return m; };
const tell = s => { const m = view(s.c), ch = []; for (const id in m) if (JSON.stringify(m[id]) !== JSON.stringify(s.seen[id])) ch.push({ type: id in s.seen ? 'modified' : 'added', doc: { id, data: () => m[id] } }); for (const id in s.seen) if (!(id in m)) ch.push({ type: 'removed', doc: { id } });
  const meta = { hasPendingWrites: queue.some(o => o.c === s.c), fromCache: !fresh }, k = JSON.stringify(meta); if (ch.length || k !== s.k) { s.seen = m; s.k = k; s.f({ docChanges: () => ch, metadata: meta }); } };
const all = () => subs.forEach(tell);
export const onSnapshot = (r, o, f) => { const s = { c: r.c, f, seen: {}, k: '' }; subs.push(s); setTimeout(() => tell(s)); return () => subs.splice(subs.indexOf(s), 1); };
const write = (r, v) => { queue.push({ c: r.c, id: r.id, v }); localStorage.setItem(Q, JSON.stringify(queue)); all(); return new Promise(() => {}); };
export const setDoc = (r, v) => window.refuse ? Promise.reject(Object.assign(new Error('x'), { code: 'permission-denied' })) : write(r, v), deleteDoc = r => write(r, null);
let busy = false;
async function sync() { if (busy) return; if (window.offline) { if (fresh) { fresh = false; all(); } return; } busy = true; try { const n = queue.length, x = await (await fetch('/db', n ? { method: 'POST', body: JSON.stringify(queue) } : {})).json(); queue = queue.slice(n); localStorage.setItem(Q, JSON.stringify(queue)); server = x.db; localStorage.setItem(C, JSON.stringify(server)); fresh = true; all(); } catch { fresh = false; } busy = false; }
setInterval(sync, 200);
