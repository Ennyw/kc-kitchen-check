// Lets KC open with no signal once it has been opened online. Always tries the network first,
// so a new version is picked up as soon as the tablet is online; records never pass through here.
const CACHE = 'kc-app-v2';
const FILES = ['./', './index.html', './kc-logo.png', './manifest.webmanifest',
  './icons/icon-192.png', './icons/maskable-192.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && FILES.some(f => u.pathname.endsWith(f.slice(1)) || (f === './' && u.pathname.endsWith('/')))) {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
