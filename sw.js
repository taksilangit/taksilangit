const CACHE_NAME = 'taksilangit-v110';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css?v=104',
  '/app.js?v=110',
  '/content-data.js?v=81',
  '/extras-v27.js?v=81',
  '/poster-gen.js?v=80',
  '/share-page.js?v=80',
  '/manifest.json',
  '/icon.svg',
  '/og-banner.svg',
  '/validasi.js?v=88',
  '/mitra-data.js?v=3',
  '/hit.js?v=80'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Data API (termasuk data calon mitra di /kelola/) tidak pernah disimpan di cache perangkat.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/kelola')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((hit) => hit || caches.match('/'))
      )
  );
});
