/* Keeps a copy of the app so it opens without signal. Raise the number when a file is added or when files that belong together change. */
const CACHE = 'garden-15';
const FILES = ['./', './index.html', './app.js', './data.js', './scene.js', './advice.js', './store.js', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const SDK = ['app', 'auth', 'firestore'].map(x => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${x}.js`);   // same version as in store.js
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))).then(() => Promise.allSettled(SDK.map(u => c.add(u))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('garden-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const save = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) e.respondWith((async () => {
    const saved = await caches.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => r.ok || !saved ? save(e.request, r) : saved);   // an error page never replaces a working copy
    if (!saved) return net.catch(() => caches.match('./'));
    net.catch(() => {});                                                // weak signal at the garden: wait 3 seconds, then show the saved copy
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(r, 3000, saved))]);
  })());
  else if (u.host === 'www.gstatic.com') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => save(e.request, x))));   // the versioned Firebase files never change
});
