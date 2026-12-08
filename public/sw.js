const CACHE_NAME = 'untuk-sayangku-v4';

const RUNTIME_CACHE_PREFIXES = ['/collages/', '/locations/', '/spreads/', '/fonts/', '/audio/', '/icons/'];

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigations and API routes (never serve stale release gate or CMS data)
  if (request.mode === 'navigate' || url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((res) => res || Response.error()))
    );
    return;
  }

  // Cache-first (runtime caching) for spreads, fonts, audio, and icons
  const isRuntimeMedia = RUNTIME_CACHE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
  if (isRuntimeMedia) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && response.ok && response.status === 200) {
              cache.put(request, response.clone()).catch(() => {});
            }
            return response;
          });
        })
      )
    );
  }
});
