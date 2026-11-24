const CACHE_NAME = 'taksilangit-v79';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css?v=79',
  '/app.js?v=79',
  '/content-data.js?v=79',
  '/extras-v27.js?v=79',
  '/poster-gen.js?v=79',
  '/share-page.js?v=79',
  '/manifest.json',
  '/icon.svg',
  '/og-banner.svg',
  '/validasi.js?v=79',
  '/hit.js?v=79'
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
