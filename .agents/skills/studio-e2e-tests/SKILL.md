---
name: studio-e2e-tests
description: Write, run, and debug Playwright E2E tests for Supabase Studio
  (e2e/studio). Use for running E2E suites, avoiding race conditions, using
  Studio fixtures/waiters/cleanup helpers, updating E2E selectors, or debugging
  CI cold-start vs local dev differences.
---

# Studio Playwright E2E Tests

End-to-end tests live in `e2e/studio/features/*.spec.ts` and cover critical user
journeys (covering both mouse and keyboard interactions where each protects the
journey) or platform vs self-hosted differences that unit/MSW tests cannot
prove.

## Running Tests

Always run from `e2e/studio` (omit `--` so pnpm 12 forwards flags directly to
Playwright):

```bash
cd e2e/studio && pnpm run e2e                               # full suite (auto-starts local containers, 3 workers)
cd e2e/studio && pnpm run e2e features/cron-jobs.spec.ts    # single file
cd e2e/studio && pnpm run e2e --grep "test name pattern"    # grep filter
cd e2e/studio && pnpm run e2e:ui                            # interactive UI mode
```

Self-hosted mode (`IS_PLATFORM=false`, `CI` unset) auto-starts local Supabase
containers via Playwright's web server config once browsers are installed
(`cd e2e/studio && pnpm exec playwright install`), provided nothing is already
listening on port `8082`.

## Fixtures & File Setup

Always import `test` (providing `page`, `ref`, and Studio fixtures) from the
custom harness:

```ts
import { test, withSetupCleanup } from '../utils/test.js'
import { withFileOnceSetup, releaseFileOnceCleanup } from '../utils/once-per-file.js'
```

- Use `test.describe.configure({ mode: 'serial' })` when tests in a file share
  database state.
- Use `withFileOnceSetup(import.meta.url, fn)` /
  `releaseFileOnceCleanup(import.meta.url)` in `beforeAll` / `afterAll` for
  expensive one-time file setup (passing `import.meta.url` is required — an
  arbitrary string throws at runtime).
- Dismiss toasts before clicking elements they can overlay:
  ```ts
  import { dismissToastsIfAny } from '../utils/dismiss-toast.js'
  await dismissToastsIfAny(page)
  ```

## Selectors & Accessibility Sync

Prefer `getByRole` (with accessible name) -> `getByTestId` -> exact `getByText`
over CSS/XPath/parent traversal (`locator('..')`), and scope to containers such
as `[data-radix-popper-content-wrapper]` or a specific side panel test ID.

- When an icon-only control lacks an accessible name, add one in the component:
  ```tsx
  <Button aria-label="Configure API privileges">
    <SettingsIcon />
  </Button>
  ```
- When improving accessible names on repeated row buttons (e.g.
  `${item.name} actions` instead of `"More options"`) or changing visible copy,
  update matching selectors in `e2e/studio/` in the same PR.
- Never bypass hidden controls with `click({ force: true })` — hover or open the
  owning container first, assert visibility, then click.

## Avoiding Race Conditions & Waits

**Register API waiters BEFORE triggering the action or navigation.** Setting up
a waiter after `.click()` or `.goto()` is the primary cause of E2E flakes:

```ts
import { toUrl } from '../utils/to-url.js'
import { waitForApiResponse, waitForTableToLoad } from '../utils/wait-for-response.js'

// ✅ Single waiter registered before action
const createPromise = waitForApiResponse(page, 'pg-meta', ref, 'query?key=table-create')
await page.getByRole('button', { name: 'Save' }).click()
await createPromise

// ✅ Multiple required requests from one action — register BOTH strict waiters before clicking
const savePromise = waitForApiResponse(page, 'pg-meta', ref, 'query?key=table-create')
const tablesPromise = waitForApiResponse(page, 'pg-meta', ref, 'tables?include_columns=true')
await page.getByRole('button', { name: 'Save' }).click()
await Promise.all([savePromise, tablesPromise])

// ✅ Navigation
const loadPromise = waitForTableToLoad(page, ref)
await page.goto(toUrl(`/project/${ref}/editor?schema=public`))
await loadPromise
```

- Use `{ soft: true, fallbackWaitMs: 1000 }` with `waitForApiResponse` (or
  `waitForApiResponseWithTimeout` from `../utils/wait-for-response-with-timeout.js`,
  which resolves to `null` on timeout — assert non-null if the response is
  required) for optional calls.
- Avoid `waitForLoadState('networkidle')` and avoid `waitForTimeout` for UI or
  network waits (use explicit API waiters, `expect(locator).toBeVisible()`,
  `waitForSelector(..., { state: 'detached' })`, or `expect.poll`). The **sole**
  exception for `waitForTimeout` is waiting out a known client-side input
  debounce (e.g. `300ms`).
- Include descriptive messages on `expect(locator, 'reason')` and generous
  explicit timeouts (`{ timeout: 30000 }` / `{ timeout: 50000 }`) on slow DB/DDL
  operations.

## Studio Utilities & Mocking

- **Clipboard:** Use `expectClipboardValue` instead of manual `navigator.clipboard.readText()`
  with sleeps:
  ```ts
  import { expectClipboardValue } from '../utils/clipboard.js'
  await expectClipboardValue({ page, value: 'expectedValue' })
  ```
- **API mocking:** Stub external/analytics endpoints with
  `await page.route('*/**/logs.all*', (route) => route.fulfill({ body: JSON.stringify(mock) }))`.
- **Domain helpers:** Extract reusable flows into `e2e/studio/utils/*-helpers.ts`
  (see `storage-helpers.ts`, `filter-bar-helpers.ts`).

## Cleanup

Prefer `withSetupCleanup` with `await using` so cleanup always runs on both pass
and failure **once `setup` resolves** (keep `setup` atomic or handle
partial-setup cleanup inside `setup` — if `setup` throws mid-way, the disposable
is never registered). Always generate a unique resource name per run (e.g.
`createBucket` no-ops on name collisions, so cleanup with a fixed/shared name
could delete a seeded bucket or another test's data):

```ts
import { createBucket, deleteBucket } from '../utils/storage/index.js'

const bucketName = `test-bucket-${crypto.randomUUID().slice(0, 8)}`
await using _ = await withSetupCleanup(
  () => createBucket(bucketName),
  async () => {
    await deleteBucket(bucketName)
  }
)
```

- If using manual `try / finally`, create the resource inside `try` and guard
  deletion on whether creation succeeded and `!page.isClosed()`. For UI cleanup,
  check `(await row.count()) === 0` before deleting.
- Reset modified local storage with `resetLocalStorage(page, ref)` from
  `../utils/reset-local-storage.js`.

## Debugging & CI Cold Start vs Local Dev

CI starts from a **blank database** (fresh containers, extensions like `pg_cron`
disabled by default), whereas `pnpm dev:studio-local` may hold leftover tables
or enabled extensions from previous runs.

1. Reproduce CI failures with a true cold-start run: `playwright.config.ts` sets
   `reuseExistingServer: true`, so **stop any Studio server already listening on
   port `8082` first** (and keep `IS_PLATFORM=false` and `CI` unset) before
   running `cd e2e/studio && pnpm run e2e features/<file>.spec.ts` so Playwright
   runs `e2e:setup:selfhosted` and resets the DB — or run `pnpm e2e:setup:cli`
   from the repo root to reset the stack explicitly. **Warning:** both invoke
   `supabase stop --all --no-backup`, which wipes data from **all** local
   Supabase projects on the machine, not only the E2E stack.
2. Inspect `e2e/studio/test-results/` error context, traces
   (`pnpm exec playwright show-trace <trace.zip>`), or HTML reports
   (`pnpm exec playwright show-report`). To inspect live UI and locators
   interactively, start `pnpm dev:studio-local` and use Playwright MCP tools
   (bearing in mind local dev holds warm DB state unlike CI).
3. Watch for the 3 classic cold-start bugs: missing extension setup, parallel
   tests mutating shared DB state (add `mode: 'serial'`), or locators assuming
   pre-existing seed data.
