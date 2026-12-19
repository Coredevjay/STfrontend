# Testing Strategy and Conventions

This document describes how SorobanLard's frontend is tested: which layer covers what, where the
tests live, how they are named and written, and which of them run in CI. The commands are in
[CONTRIBUTING.md](../CONTRIBUTING.md#tests); this file explains the reasoning behind them.

## Test layers

| Layer | Tool | Location | Runs in CI |
|---|---|---|---|
| Unit and component tests | Vitest + Testing Library (jsdom) | Next to the source, or in `__tests__/` | Yes, `lint-and-test` job (`npm run test`) |
| Mock API script test | Vitest (`e2e/mock-api-server.test.mjs`) | `e2e/` | Yes, picked up by the Vitest include pattern |
| Token contrast checks | Vitest | `src/test/tokens-contrast.test.ts` | Yes, as part of `npm run test` |
| Functional end-to-end tests | Playwright | `e2e/*.spec.ts` | Yes, `e2e` workflow (`npm run test:e2e`) |
| Visual regression | Playwright `toHaveScreenshot` | `e2e/visual/*.spec.ts`, tagged `@visual` | No, run manually until Linux baselines are committed |
| Component stories | Storybook | `src/components/**/*.stories.tsx` | No automated check; reviewers use them to inspect states |

Use the lowest layer that can prove the behaviour. Logic belongs in unit tests, rendering and
interaction belong in component tests, and anything that depends on real routing, the browser,
or the full page belongs in E2E.

## Unit and component tests (Vitest)

- **Configuration:** `vitest.config.ts` runs in jsdom with globals enabled, loads
  `src/test/setup.ts` (Testing Library jest-dom matchers and a `localStorage` mock), and
  resolves the `@/` alias to `src/`. Tests run with at most two workers and a 15 second timeout.
- **Naming:** files match `*.test.ts` or `*.test.tsx`. Put a test next to the component
  (`Button.test.tsx`), or in a `__tests__/` folder when a route or component directory has several
  test files. Both forms exist in the repo, and either is fine for a new test.
- **Queries:** prefer `getByRole` and `getByLabelText` over class names or test IDs. If a query
  is hard to write, the markup is often missing an accessible name, which is worth fixing.
- **User interaction:** prefer `@testing-library/user-event` for typing, clicking, and keyboard
  input, since it dispatches the same event sequence a browser does. `fireEvent` is still used
  in some existing tests, and it is acceptable for simple cases.
- **Mocking:** `vi.mock` is the usual tool for module boundaries such as API hooks, wallet
  (Freighter) calls, and Stripe. Mock at the module boundary the component imports, not
  inside the component. Hook tests that use React Query wrap the hook in a `QueryClient`
  created for that test, so cached results do not leak between tests.
- **Shared harnesses:** reusable test helpers live in `src/test/`, for example
  `SearchPageHarness.tsx`. Add shared helpers there rather than copying them between files.

### Required coverage for changes

- Bug fixes include a regression test that fails without the fix.
- New components and hooks include tests in the same change.
- Changes to design tokens include a contrast assertion in `src/test/tokens-contrast.test.ts`,
  as described in [design-system-tokens.md](design-system-tokens.md#adding-new-tokens).

## End-to-end tests (Playwright)

- **Projects:** `playwright.config.ts` runs the functional suite on Chromium, Firefox, WebKit,
  Pixel 5 (mobile Chrome), and iPhone 12 (mobile Safari). Tests tagged `@visual` are excluded
  from these projects and run only in the `visual` project.
- **Servers:** Playwright starts two web servers. `e2e/mock-api-server.mjs` runs on port 3000
  and serves the backend API that `NEXT_PUBLIC_API_URL` points to. The Next.js dev server runs
  on port 3001. Readiness is checked against `/health` and `/login`. Local runs reuse nothing,
  so stop any server already on those ports first.
- **Test data:** use the mock API server for data that should be stable across runs, and
  `e2e/fixtures/` for shared course and promo-code shapes. For a single scenario, `page.route`
  can stub one endpoint, as `e2e/leaderboard.spec.ts` does.
- **Assertions:** use role-based locators and `exact: true` on headings and links when the text
  is fixed. Keep the default Playwright timeout (5 seconds for expectations) unless the test
  waits on a known slow action.
- **Retries and artifacts:** CI retries failed tests twice and keeps traces on the first retry.
  Failed runs upload the HTML report, `test-results/`, `e2e/screenshots/`, and the mock API log.

### Visual regression

- Visual tests live in `e2e/visual/` and are tagged `@visual` in the test title.
- They compare screenshots at mobile (375×667), tablet (768×1024), and desktop (1280×800)
  sizes, with `maxDiffPixels: 100` and animations disabled.
- Baselines must be generated on Linux (`npx playwright test --project=visual --update-snapshots`)
  so that font and rendering differences from other platforms do not produce false failures.
- `e2e/screenshots/` currently holds only a `.gitkeep`, so the visual project has no committed
  baselines yet. Until they are committed, the visual project is not part of CI.

## Running tests

```bash
npm run test                                   # all unit and component tests
npx vitest run path/to/file.test.tsx           # one unit test file
npm run test:e2e                               # functional E2E on all configured browsers
npx playwright test --project=chromium e2e/x.spec.ts   # one E2E file in one browser
npm run test:e2e:ui                            # Playwright UI mode for authoring and debugging
npx playwright test --project=visual           # visual regression only
```

Before opening a PR, run `npm run lint` and `npm run test`. Run `npm run test:e2e` when the
change touches routing, pages, or anything the E2E suite covers.

## Keeping this document current

Update this file when the test tooling, CI jobs, Playwright projects, or the test layout
change. If a convention here conflicts with the code, check the config files first:
`vitest.config.ts`, `playwright.config.ts`, and `.github/workflows/`.
