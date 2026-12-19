# Troubleshooting

Common problems when running, testing, or building the SorobanLard frontend, with the cause and fix for each. For Stellar and Freighter errors, see also [stellar-integration.md](stellar-integration.md#troubleshooting).

## Setup and environment

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm run dev` starts but the app says the API is unreachable, or pages load slowly and then show an error | The backend is not running on `NEXT_PUBLIC_API_URL` (default `http://localhost:3000/api/v1`). Requests with no response are retried 3 times with 1 s, 2 s, and 4 s back-off before they fail, and each request times out after 20 s. | Start the backend, or point `NEXT_PUBLIC_API_URL` at a running one. |
| Changes to `.env.local` have no effect | Next.js inlines `NEXT_PUBLIC_*` values at build time. | Stop and restart `npm run dev`. |
| Wallet or contract calls fail with a missing or invalid address | `NEXT_PUBLIC_CONTRACT_ID` is unset or is not a 56-character `C...` strkey. | Copy the value from `.env.example` into `.env.local` and fill in the deployed contract ID. |
| Dev server fails to start because port 3001 is in use | Another process, often an earlier dev server or the E2E run, is holding port 3001. | Stop that process, for example with `lsof -i :3001` and `kill <pid>`. |
| Card payment is unavailable (checkout shows it as disabled) | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is unset. This is intended: `isStripeConfigured()` returns `false` and card payments are turned off. | Set the test publishable key from the Stripe dashboard if you need card checkout. |
| `Simulation:` or `Transaction failed:` errors during enrollment or course registration | The contract, RPC URL, and wallet are on different networks. | Check the network rules in [stellar-integration.md](stellar-integration.md#network-configuration). |
| Images from another host fail to load | `next/image` only allows `*.sorobanlard.com` over HTTPS and `localhost` over HTTP (`next.config.js`). | Serve images from one of those hosts, or add the host to `images.remotePatterns`. |

## Authentication and routing

| Symptom | Likely cause | Fix |
|---|---|---|
| Visiting `/dashboard/...` sends you to `/login` even after you connected | The `sorobanlard_token` cookie is missing. `src/middleware.ts` checks that cookie, but the API client reads the token from `localStorage`. | Log in again so both are set. If it keeps happening, clear site data for `localhost:3001` and log in again. |
| You are sent to `/login` in the middle of using the app | The API returned `401`. The client removes the stored token and redirects to `/login`. | Log in again. |
| `/auth/login` or `/auth/signup` redirects to an unexpected page | These routes are permanent (308) redirects to `/login` and `/signup`. Browsers cache permanent redirects. | Clear the browser cache for `localhost:3001`, or test in a private window. |
| Freighter does not appear, or connect does nothing | The Freighter extension is not installed or is disabled. `isFreighterInstalled()` returns `false` in that case. | Install [Freighter](https://freighter.app) and reload the page. |
| Connect fails after you clicked it | You declined access in Freighter. The error is not caught by `connectFreighter()`, so the caller must handle it. | Click connect again and approve access in Freighter. |

## Stale or unexpected UI in production

| Symptom | Likely cause | Fix |
|---|---|---|
| The production build shows old pages or assets after a deploy | The service worker in `public/sw.js` serves cached content. Navigation is network-first, but static assets are cache-first. | Bump `CACHE_NAME` in `public/sw.js` when the app shell changes (see [pwa.md](pwa.md)). To clear it locally, unregister the worker in DevTools under Application, then reload. |
| The console shows Content-Security-Policy violation reports, but nothing is blocked | The CSP runs in report-only mode unless `CSP_ENFORCE=true` is set when the app is built (`next.config.js`). | This is expected in development. Set `CSP_ENFORCE=true` only when you want violations blocked. |

## Testing

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm run test:e2e` fails at startup with a timeout on `http://127.0.0.1:3000/health` or `http://localhost:3001/login` | Playwright starts the mock API on port 3000 and the dev server on port 3001. `reuseExistingServer` is `false`, so a server that is already running on either port makes the run fail. | Stop any dev server or mock API, then run the tests again. |
| Playwright reports `Executable doesn't exist` | The browsers are not installed. | Run `npx playwright install --with-deps`. |
| Visual tests fail on macOS or Windows but pass in CI | The baselines in `e2e/screenshots/` were generated on Linux, and font rendering differs by platform. | Run visual tests on Linux (or in the CI container). Regenerate baselines there with `npx playwright test --project=visual --update-snapshots`. |
| Storybook reports a missing framework or addon | The packages referenced in `.storybook/main.ts` are not installed locally. | Install them as described in [CONTRIBUTING.md](../CONTRIBUTING.md#storybook). |

## Build and lint

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm install` or `npm ci` fails | The Node version is older than 20, which the project requires. | Install Node.js 20 or later. CI uses Node 22. |
| `npm run lint` reports a `jsx-a11y` error | The change breaks an accessibility rule. The rules come from `plugin:jsx-a11y/recommended` in `.eslintrc.json`. | Fix the markup, for example add a label or use a semantic element. |
| `npm run format` changes many unrelated files | Prettier was run over code you did not touch. | Revert the unrelated files and keep formatting changes in their own `style:` commit, as described in [CONTRIBUTING.md](../CONTRIBUTING.md#linting-and-formatting). |

## Still stuck?

1. Check the browser console and the terminal running `npm run dev`. Most errors are logged with the failing URL or Stellar error text.
2. Search the existing issues, and open a new one with the steps to reproduce, the exact error text, and your `.env.local` keys with their values removed.
