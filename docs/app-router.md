# Next.js App Router patterns

How routes, layouts, metadata, and client/server boundaries are organised in `src/app/`. The project uses Next.js 14.2 with the App Router. Each pattern below points to an existing file to copy from.

## Routes and file conventions

- Each folder under `src/app/` with a `page.tsx` is a route. Dynamic segments use brackets: `courses/[id]`, `categories/[slug]`, `gift/claim/[token]`.
- `layout.tsx` wraps every page below it and stays mounted while you navigate between them. `src/app/layout.tsx` is the root layout. It renders `<html>` and `<body>`, and it is the only place that does.
- `error.tsx` and `not-found.tsx` at `src/app/` handle runtime errors and unmatched URLs. `error.tsx` is a client component, so it has `'use client'` and receives `reset`.
- Route handlers are `route.ts` files that export HTTP methods. The only one is `src/app/api/analytics/web-vitals/route.ts`, which exports `POST`.
- `robots.ts`, `sitemap.ts`, `opengraph-image.tsx`, and `twitter-image.tsx` are special files. Next generates `/robots.txt`, `/sitemap.xml`, and the social images from them.
- There are no `loading.tsx`, `template.tsx`, or `global-error.tsx` files. Add one only when you need the behaviour it provides.

## Server components and client components

Pages and layouts are server components by default. Add `'use client'` at the top of a file only when it uses hooks, event handlers, or browser APIs.

Most client-heavy pages keep their UI in a client component and export metadata from a thin server `page.tsx`. This is because **a client component cannot export `metadata` or `generateMetadata`**.

- `src/app/login/page.tsx` declares metadata and renders `LoginClient` from `./LoginClient.tsx`.
- `src/app/search/page.tsx` does the same with `SearchPageClient`.

Keep the `'use client'` boundary as low in the tree as you can. The root layout stays a server component, and the client-only providers live in `src/app/providers.tsx`, which is marked `'use client'` and is rendered from the root layout.

## Metadata

Use the helpers in `src/lib/seo.ts` rather than writing the canonical, Open Graph, and Twitter fields by hand.

- Static metadata: `export const metadata = buildMetadata({ title, description, path })`. See `src/app/pricing/page.tsx` and `src/app/about/page.tsx`.
- Paginated pages: `buildPaginatedMetadata` inside `generateMetadata`. See `src/app/search/page.tsx`.
- Pages that must not be indexed: pass `noIndex: true`. See `src/app/search/layout.tsx`. For a whole section, set `robots: { index: false, follow: false }` on its layout. See `src/app/dashboard/layout.tsx`.
- Metadata is inherited from parent layouts. A nested route that should have its own canonical must declare its own metadata. `src/app/login/page.tsx` does this on purpose, so that routes nested under `/login` do not inherit the `/login` canonical.
- Dynamic metadata: `generateMetadata({ params })` runs on the server. Fetch with the helpers in `src/lib/api/server.ts`, not the axios client in `src/lib/api/client.ts`. The server helpers use plain `fetch`, and they return `null` or `[]` on failure, so a metadata request never breaks the page. See `src/app/certificates/[id]/page.tsx` and `src/app/courses/[id]/layout.tsx`.

In Next 14.2, `params` and `searchParams` are plain objects. Read them directly, as in `params.id`. The `Promise`-based signature from later Next versions does not apply here.

## Static generation

`generateStaticParams` lists the dynamic routes to build ahead of time. `src/app/categories/[slug]/page.tsx` fetches the categories from the API. If the API is unreachable, it falls back to a built-in list, so the build does not fail.

`src/app/sitemap.ts` exports `revalidate = 3600`. The sitemap is regenerated hourly, not fixed at build time.

## Layouts and shared structure

- A layout that only sets metadata returns its children unchanged. `src/app/login/layout.tsx` and `src/app/search/layout.tsx` are examples.
- The authenticated area shares a layout with a sidebar and top bar. See `src/app/dashboard/layout.tsx`.
- The root `layout.tsx` renders the skip link, the `#main-content` target, and the `Providers`. Put global UI there, not in individual pages.

## Middleware

Route protection lives in `src/middleware.ts`, not in `src/app/`. It runs before the route renders. It checks the `sorobanlard_token` cookie for `/dashboard` paths and redirects to `/login?callbackUrl=...` when the cookie is missing. The `matcher` skips `_next/static`, `_next/image`, `favicon`, and `public`. Public paths are listed in `PUBLIC_PATHS`. Middleware cannot read `localStorage`, so it only checks the cookie. See [troubleshooting.md](troubleshooting.md#authentication-and-routing) for the cases where the two disagree.

## Redirects and headers

Permanent redirects and security headers are configured in `next.config.js` (`redirects()` and `headers()`), not in route files. For example, `/auth/login` and `/auth/signup` redirect to `/login` and `/signup`.

## Checklist for a new route

1. Create `src/app/<segment>/page.tsx`. Start it as a server component.
2. If it needs state or browser APIs, move the UI into a `*Client.tsx` file or add `'use client'` at the top of the page.
3. Export `metadata` with `buildMetadata`, or `generateMetadata` if it depends on params. Set `noIndex` if the page should not appear in search.
4. Add the route to `PUBLIC_ROUTES` in `src/lib/seo.ts` if it should appear in the sitemap, and to `src/middleware.ts` `PUBLIC_PATHS` if it is public.
5. Add a test next to the page, as the existing `__tests__/` and `*.test.tsx` files do.
