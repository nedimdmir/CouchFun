const BASE = new URL('./', self.location.href);
const CACHE = 'masa-shell-561671c';
const shell = ['index.html', 'style.css', 'config.js', 'app.js', 'storm.js', 'table3d.js', 'room3d.js', 'vendor/three/three.module.js', 'vendor/three/three.core.js', 'vendor/three/RoomEnvironment.js', 'okey.js', 'stage.js', 'i18n.js', 'sfx.js', 'qr.js', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png'].map(p => new URL(p, BASE).href);

self.addEventListener('install', e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(shell)).then(() => self.skipWaiting()))
);

self.addEventListener('activate', e =>
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('masa-shell-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const basePath = BASE.pathname;
  if (u.origin !== self.location.origin || u.pathname.startsWith(basePath + 'api/') || e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // always ask the server (a cheap 304 when unchanged), so an update shows up at once
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(async () =>
        (await caches.match(e.request)) ||
        (e.request.mode === 'navigate' ? await caches.match(new URL('index.html', BASE).href) : null) ||
        Response.error()
      )
  );
});
