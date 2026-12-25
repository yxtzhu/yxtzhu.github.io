const CACHE = 'habit-tracker-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icons/icon.svg', './icons/icon-maskable.svg', './fonts/fredoka-latin.woff2'];

self.addEventListener('install', e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()))
);

self.addEventListener('activate', e =>
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('habit-tracker-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()))
);

// Network-first for the same-origin app shell so home-screen installs pick up
// new deploys; fall back to cache when offline. Cross-origin requests go
// straight to the network.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(response => {
      if (response && response.status === 200) {
        const clone = response.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
      }
      return response;
    }).catch(() => caches.match(e.request))
  );
});
