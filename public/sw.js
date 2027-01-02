// Main & Muse service worker.
// - Pages: network first, last-visited copy when offline (spotty signal).
// - Listings data (Supabase GET businesses / business_photos):
//   stale-while-revalidate — show the last-loaded listings instantly and
//   refresh them in the background; offline, the last-loaded copy is used.
// - Static assets: cache first.
// Nothing is cached for writes or RPCs (non-GET), and no private data is
// fetched by the public pages, so the data cache holds public listings only.
const CACHE = 'msm-v2';
const DATA_CACHE = 'msm-data-v1';
const SHELL = ['/', '/plan', '/example', '/manifest.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE && k !== DATA_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isListingsData(url) {
  return url.hostname.endsWith('.supabase.co') &&
    (url.pathname === '/rest/v1/businesses' || url.pathname === '/rest/v1/business_photos');
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Listings data: stale-while-revalidate.
  if (isListingsData(url)) {
    e.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const hit = await cache.match(e.request, { ignoreVary: true });
        const refresh = fetch(e.request).then((res) => {
          if (res.ok) cache.put(e.request, res.clone());
          return res;
        });
        if (hit) {
          e.waitUntil(refresh.catch(() => { /* offline: keep stale copy */ }));
          return hit;
        }
        return refresh;
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (e.request.mode === 'navigate') {
    // Network first for pages; remember each visited page so it can be
    // reopened offline, falling back to the cached shell.
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true })
        .then((r) => r || caches.match('/')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && (url.pathname.startsWith('/_next/') ||
                     url.pathname.startsWith('/icons/') ||
                     url.pathname.startsWith('/images/'))) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }))
  );
});
