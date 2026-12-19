# Production deployment

This guide covers building and running the SorobanLard frontend in production. For local development, see the Setup section of the [README](../README.md).

## Requirements

- Node.js 22.22.2, the version CI builds and tests with (`.github/workflows/ci.yml`). Node 20+ is the minimum.
- npm, with the committed `package-lock.json`. Always install with `npm ci`.
- A reachable backend API (`NEXT_PUBLIC_API_URL`). The build does not need it, but the sitemap and course pages fetch from it at runtime.
- A Stellar Testnet or Mainnet contract deployed from `sorobanlard-contract`. See [stellar-integration.md](stellar-integration.md).

## Environment variables

Set these in the build environment. `NEXT_PUBLIC_*` values are inlined into the JavaScript bundle at build time, so a change requires a rebuild, not just a restart. Do not put secret keys in `NEXT_PUBLIC_*` variables. They are visible to every visitor.

| Variable | Production value | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://api.<your-domain>/api/v1` | Backend base URL. Must be HTTPS. |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-domain>` | No trailing slash. Used for canonical URLs and the sitemap. Defaults to `https://sorobanlard.com`. |
| `NEXT_PUBLIC_STELLAR_NETWORK` | `mainnet` or `testnet` | Only the exact value `mainnet` selects the public network. Anything else silently uses testnet. |
| `NEXT_PUBLIC_CONTRACT_ID` | Contract address for that network | Must be on the same network as the selected value above. |
| `NEXT_PUBLIC_STELLAR_RPC_URL` | Soroban RPC endpoint for that network | Has no default in code. |
| `NEXT_PUBLIC_USDC_ADDRESS` | Token contract for that network | Must be a token contract on the same network. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_...` | Publishable key only. Card payments are disabled when unset. |
| `NEXT_PUBLIC_TWITTER_HANDLE` | Optional | Read by `src/lib/seo.ts`. |
| `CSP_ENFORCE` | `true` to enforce | Optional. Read by `next.config.js`. Unset, the Content Security Policy is report-only. See [Content Security Policy](#content-security-policy). |

Keep real values out of git. `.env.local` is git-ignored. Use your hosting provider's secret or environment settings for production values. `.env.example` lists the variables for local development.

## Build and run

```bash
npm ci
npm run lint
npm run test
npm run build
npm start          # serves on port 3001
```

`npm start` runs `next start --port 3001`. Put a reverse proxy or load balancer in front of it to serve HTTPS on port 443 and forward requests to port 3001. Set `NEXT_TELEMETRY_DISABLED=1` in the build environment if you do not want Next.js telemetry, as CI does.

Run the build on the same Node.js version you run in production. Do not run `npm install` on the server, because it can change the dependency tree.

## Verify a deployment

1. `GET /` returns the marketplace and the course list loads from the API.
2. `GET /robots.txt` advertises `https://<your-domain>/sitemap.xml`.
3. `GET /sitemap.xml` lists the static routes and, if the API is reachable, courses and categories.
4. A course page (`/courses/<id>`) includes a `application/ld+json` script.
5. The `/certificates/<id>` page loads without signing in.
6. In a browser with Freighter set to the same network as `NEXT_PUBLIC_STELLAR_NETWORK`, wallet login works.

The Playwright suite in `e2e/` uses a `baseURL` of `http://localhost:3001` in `playwright.config.ts`. To run it against a deployed host, change that value (or the config) first. Run it before you announce a release.

## Content Security Policy

`next.config.js` sends a CSP on every route. It is report-only by default. Setting `CSP_ENFORCE=true` at build time turns it into an enforced header.

Before you enforce it, check the `connect-src` directive. It allows only `'self'`, `http://localhost:*`, `https://api.stripe.com` and `https://*.sorobanlard.com`. If `NEXT_PUBLIC_API_URL` or `NEXT_PUBLIC_STELLAR_RPC_URL` points at any other origin, the browser blocks those requests. Add the origin to `connect-src` in `next.config.js` first, and test the change in report-only mode.

## Service worker and caching

`public/sw.js` is registered in production builds only. Each deploy that changes the app shell must bump `CACHE_NAME` in `public/sw.js`, or returning visitors can keep an old shell. The worker deletes caches from older versions on activation. See [pwa.md](pwa.md).

## Images

`next.config.js` allows images from `localhost`, `sorobanlard.com` and `*.sorobanlard.com`. If course or avatar images are served from another host, add that host to `images.remotePatterns` and rebuild. Otherwise `next/image` rejects them.

## Sitemap and SEO

`src/app/sitemap.ts` is revalidated hourly. If the API is unreachable, the sitemap still returns the static routes. `robots.txt` is generated from `src/app/robots.ts`. Both use `NEXT_PUBLIC_SITE_URL`, so set it for each environment.

## Rollback

Keep the previous build artifacts or the previous git tag. To roll back, redeploy that build. Bump `CACHE_NAME` in the rolled-back build as well, so clients do not keep the newer cached shell.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Wallet transactions fail with a signature or network error | Freighter, `NEXT_PUBLIC_STELLAR_NETWORK`, and the contract ID are on different networks. |
| Course pages or the sitemap show no courses | `NEXT_PUBLIC_API_URL` is wrong, or the API is unreachable from the server. |
| Canonical URLs or sitemap point at the wrong domain | `NEXT_PUBLIC_SITE_URL` was not set for this environment at build time. Rebuild. |
| Card payment button missing | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is unset at build time. |
| Visitors see an old version after a deploy | `CACHE_NAME` in `public/sw.js` was not bumped. |
| Console shows CSP violations | Enforced CSP blocks an origin used at runtime. See [Content Security Policy](#content-security-policy). |

For Stellar-specific problems, see [stellar-integration.md](stellar-integration.md).
