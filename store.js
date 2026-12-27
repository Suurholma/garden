/* Keeps the shared data. Two kinds:
     kv   one value per key (ticks, crop choices, notes). The last change wins.
     log  entries that are only added or removed (watering, checks, harvest, visits). Nothing is overwritten.
   openLocal keeps it on this device. openShared keeps it in Firestore, with an offline copy on the device. */
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
export const LOCAL = 'garden-app-v1';
const newId = () => Date.now().toString(36) + '-' + crypto.getRandomValues(new Uint32Array(2)).reduce((s, x) => s + x.toString(36), '');
const blank = () => ({ kv: {}, log: {} });
export function readLocal() {
  try { const x = JSON.parse(localStorage.getItem(LOCAL)); return x && x.kv && x.log ? x : blank(); } catch { return blank(); }
}

export function openLocal(onChange, onState) {
  let data = readLocal();
  const save = f => {
    data = readLocal(); f(data);                                   // read again first: another tab may have written
    try { localStorage.setItem(LOCAL, JSON.stringify(data)); onState('local'); } catch { onState('full'); }
    onChange(data);
  };
  const other = e => { if (e.key === LOCAL) { data = readLocal(); onChange(data); } };
  addEventListener('storage', other);
  onState('local'); onChange(data);
  return {
    set: (k, v, by) => save(d => { d.kv[k] = { v, by, at: Date.now() }; }),
    add: (e, id = newId()) => { save(d => { d.log[id] = e; }); return id; },
    remove: id => save(d => { delete d.log[id]; }),
    close: () => removeEventListener('storage', other)
  };
}

/** Holds taps made before the shared garden has opened, also through a reload, and hands them over once it has. */
const QUEUE = 'garden-queue';
const readQueue = code => { try { const q = JSON.parse(localStorage.getItem(QUEUE)); return q?.code === code ? q.ops : []; } catch { return []; } };
export function openWaiting(code, onChange) {
  let ops = readQueue(code);
  const show = () => { const d = blank(); for (const o of ops) { if (o.e === null) delete d[o.c][o.id]; else d[o.c][o.id] = o.e; } onChange(d); };
  const push = (c, id, e) => { ops.push({ c, id, e }); try { localStorage.setItem(QUEUE, JSON.stringify({ code, ops })); } catch { /* kept in memory */ } show(); return id; };
  show();
  return {
    set: (k, v, by) => { push('kv', k, { v, by, at: Date.now() }); }, add: (e, id = newId()) => push('log', id, e), remove: id => { push('log', id, null); }, close() {},
    handOver: to => { for (const o of ops) if (o.c === 'kv') to.set(o.id, o.e.v, o.e.by, o.e.at); else if (o.e) to.add(o.e, o.id); else to.remove(o.id); ops = []; localStorage.removeItem(QUEUE); }
  };
}

/** Connects to a shared garden. Throws Error('code') if the garden code does not exist. */
export async function openShared(config, code, known, onChange, onState) {
  const [{ initializeApp, getApps }, A, F] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(SDK + f)));
  const fresh = !getApps().length, app = fresh ? initializeApp(config) : getApps()[0], auth = fresh ? A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] }) : A.getAuth(app);
  let db;
  if (!fresh) db = F.getFirestore(app);
  else try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch { db = F.getFirestore(app); }                              // private browsing: works, but without the offline copy
  await auth.authStateReady();
  if (!auth.currentUser) await A.signInAnonymously(auth);
  if (!known && !(await F.getDocFromServer(F.doc(db, 'gardens', code))).exists()) throw new Error('code');

  const data = blank(), waiting = { kv: false, log: false }, cached = { kv: true, log: true };
  let closed = false;
  const state = () => { if (!closed) onState(waiting.kv || waiting.log ? 'waiting' : cached.kv || cached.log ? 'offline' : 'synced'); };
  const fail = e => { if (!closed) onState(e.code === 'permission-denied' ? 'denied' : e.code === 'resource-exhausted' ? 'quota' : 'error'); };
  const refused = () => { if (!closed) onState('refused'); };          // one change was not accepted, the rest still works
  const stop = ['kv', 'log'].map(c => F.onSnapshot(F.collection(db, 'gardens', code, c), { includeMetadataChanges: true }, q => {
    for (const ch of q.docChanges()) { if (ch.type === 'removed') delete data[c][ch.doc.id]; else data[c][ch.doc.id] = ch.doc.data(); }
    waiting[c] = q.metadata.hasPendingWrites; cached[c] = q.metadata.fromCache;
    state(); if (!closed) onChange(data);
  }, fail));
  const ref = (c, id) => F.doc(db, 'gardens', code, c, id);
  /* Not awaited: without signal the promise waits until the phone is back online, while the screen has changed already. */
  return {
    set: (k, v, by, at = Date.now()) => { F.setDoc(ref('kv', k), { v, by, at }).catch(refused); },
    add: (e, id = newId()) => { F.setDoc(ref('log', id), e).catch(refused); return id; },
    remove: id => { F.deleteDoc(ref('log', id)).catch(refused); },
    close: () => { closed = true; stop.forEach(f => f()); }
  };
}
