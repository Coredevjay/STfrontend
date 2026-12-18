# PWA static asset caching

The app registers `public/sw.js` in production builds.

## Cache updates

Increment `CACHE_NAME` in `public/sw.js` whenever the app shell changes. On
activation, the worker deletes all caches except the current version.

The worker precaches the app shell, manifest, favicon, and offline fallback.
Navigation responses are network-first, while static assets use cache-first
fallback with network refresh.

The offline fallback is `public/offline.html`.

## Offline lessons

The learn page (`src/app/dashboard/courses/[id]/learn/page.tsx`) offers a
"Download for offline" action. It saves a snapshot of the course (modules,
lessons, text content, quizzes, resource links) and the learner's enrollment to
`localStorage` under `sorobanlard_offline_courses` via
`src/lib/offline-lessons.ts`.

- While online, a downloaded course is refreshed from the API each time it is opened.
- If loading fails (for example when offline), the learn page falls back to the
  saved snapshot.
- "Mark complete" is disabled while offline, because progress cannot be saved.
- Lesson videos are not stored and still need a connection. Resource links are
  external and also need a connection.
