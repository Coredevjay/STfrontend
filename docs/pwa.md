# PWA static asset caching

The app registers `public/sw.js` in production builds.

## Cache updates

Increment `CACHE_NAME` in `public/sw.js` whenever the app shell changes. On
activation, the worker deletes all caches except the current version.

The worker precaches the app shell, manifest, favicon, and offline fallback.
Navigation responses are network-first, while static assets use cache-first
fallback with network refresh.

The offline fallback is `public/offline.html`.
