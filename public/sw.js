/* SorobanLard service worker — static asset + app-shell caching.
 *
 * Cache versioning: bump STATIC_CACHE whenever precached assets or caching
 * rules change. ACTIVATION deletes every cache whose name does not match the
 * current STATIC_CACHE / RUNTIME_CACHE names, which is the safe-invalidation
 * path: old assets are never served after a deploy.
 *
 * Update flow: bumping STATIC_CACHE changes the worker bytes, so the browser
 * installs a new worker on the next visit. install() calls skipWaiting() so the
 * new worker activates immediately, and activate() deletes every cache that is
 * not the current STATIC_CACHE / RUNTIME_CACHE — old assets can never be served
 * after a deploy. See docs/pwa.md.
 */

const STATIC_CACHE = 'sorobanlard-static-v1';
const RUNTIME_CACHE = 'sorobanlard-runtime-v1';
const OFFLINE_URL = '/offline.html';

const PRECACHE_URLS = [
  '/',
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/sorobanlard-og.svg',
];

// Paths that are safe to cache-first: hashed build output, fonts, images and
// the web app manifest. Everything else uses network-first so API and page
// data is never served stale.
const STATIC_PATH_PATTERN = /^\/(?:_next\/static|_next\/image|icons|fonts|.*\.(?:svg|png|jpe?g|webp|gif|avif|woff2?|ttf|otf|ico|webmanifest|css|js))($|\?)/;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      // Activate immediately so the new version (and its fresh caches) takes
      // over without waiting for every open tab to close.
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests; let the browser pass through everything else.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Never cache cross-origin API calls or non-http(s) schemes.
  if (url.origin !== self.location.origin) return;

  // HTML navigations: network-first so users always see fresh pages; fall back
  // to the offline page when the network is unreachable and nothing is cached.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await networkFirst(request);
        } catch {
          const offline = await caches.match(OFFLINE_URL);
          return offline ?? Response.error();
        }
      })(),
    );
    return;
  }

  if (STATIC_PATH_PATTERN.test(url.pathname)) {
    event.respondWith(
      cacheFirst(request).catch(() => caches.match(request)),
    );
    return;
  }

  event.respondWith(networkFirst(request));
});
