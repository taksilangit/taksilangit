// Kota Langit · service worker (cakupan /kota-langit/). Membuat game bisa dipasang & cepat dibuka ulang.
// HTML: jaringan dulu (selalu versi terbaru), cadangan dari cache saat offline. Aset berversi (?v=): cache dulu.
// API (/api/) tidak pernah di-cache.
const CACHE = 'kota-langit-v102';
const PRECACHE = ['/kota-langit/', '/icon.svg', '/kota-langit/pwa/icon-192.png', '/kota-langit/sfx/taksi.mp3?v=86'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kota-langit-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('/kota-langit/', c)); return r; }).catch(() => caches.match('/kota-langit/')));
    return;
  }
  if (url.search.includes('v=') || /\.(png|svg|mp3|woff2?)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); } return r; })));
  }
});
