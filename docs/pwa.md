# PWA: Service Worker & Offline Support

SorobanLard ships a service worker (`public/sw.js`) that caches static assets
and the app shell for faster repeat visits and a basic offline experience.

## Files

| File | Purpose |
| --- | --- |
| `public/sw.js` | Service worker: versioned caches, install/activate/fetch handlers |
| `public/offline.html` | Offline fallback page shown when a navigation fails offline |
| `public/manifest.webmanifest` | Web app manifest (installable PWA metadata) |
| `src/lib/pwa/register-service-worker.ts` | Registration logic (production only) |
| `src/components/pwa/ServiceWorkerRegister.tsx` | Client component mounted in `Providers` |

## Caching strategy

- **Precache (install):** `/`, `/offline.html`, `/manifest.webmanifest`,
  `/sorobanlard-og.svg`.
- **Cache-first:** `/_next/static`, `/_next/image`, `/icons`, `/fonts`, and any
  `.svg|.png|.jpg|.webp|.gif|.avif|.woff2|.ttf|.otf|.ico|.webmanifest|.css|.js`
  asset → `sorobanlard-static-v1`.
- **Network-first:** HTML navigations and everything else →
  `sorobanlard-runtime-v1`. Fresh HTML is always preferred; the cached copy is
  only a fallback.
- **Navigations offline:** if the network fails and nothing is cached, the
  service worker serves `/offline.html`.
- **Cross-origin and non-GET requests are never intercepted.**

## Safe invalidation & update flow

1. To ship new caching rules or precached assets, bump `STATIC_CACHE`
   (e.g. `sorobanlard-static-v1` → `sorobanlard-static-v2`) in `public/sw.js`.
   Any change to `sw.js` also triggers an update because the browser compares
   worker bytes.
2. On the next visit the browser installs the new worker. `install()` calls
   `skipWaiting()`, so the new worker activates immediately.
3. `activate()` deletes every cache whose name is not the current
   `STATIC_CACHE`/`RUNTIME_CACHE`, then calls `clients.claim()` so open tabs
   are controlled by the new worker right away.
4. Because cache names are versioned, stale assets from previous deploys are
   unreachable — there is no stale-while-revalidate risk for hashed build
   output.

Registration only happens in production builds (`NODE_ENV === 'production'`)
so `next dev` is never affected by caching.
