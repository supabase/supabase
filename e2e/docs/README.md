# Docs E2E tests

This guide explains how to run Playwright end-to-end checks against docs pages
this repo owns.

Use this suite when you change guides or shared
partials under `apps/docs/content`. It loads each in-scope page, checks that the
article renders, and verifies that docs-owned links in the article resolve. For
links with an anchor, it also checks that the target page's article has an element
with that `id` or an `a[name]` with that value, including same-page `#anchor`
links.

This page covers:

- [Set up](#set-up) — install the browser once
- [Run the tests](#run-the-tests) — the usual local command
- [Choose a target URL](#choose-a-target-url) — production, preview, or local docs
- [Override which pages run](#override-which-pages-run) — when the default git
  scope is wrong
- [What the suite covers](#what-the-suite-covers) — in-scope paths and limits
- [Accessibility scans](#accessibility-scans) — WCAG coverage and skipped rules
- [Debug failures](#debug-failures) — reports and traces
- [How CI uses this suite](#how-ci-uses-this-suite) — pull request behavior
- [Failure alerts](#failure-alerts) — Slack alerts for docs workflows on `master`

## Set up

1. From this directory, install the Playwright Chromium browser once:

   ```bash
   cd e2e/docs
   pnpm exec playwright install chromium
   ```

## Run the tests

By default, `pnpm e2e:docs` tests pages affected by your current changes:
commits since `origin/master`, plus staged and unstaged working-tree files. If
nothing in scope changed, the command exits successfully without starting
Playwright.

1. From the repository root, point the suite at a deployed docs site and run it:

   ```bash
   PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs
   ```

2. Optional: open Playwright UI mode for the same scoped run:

   ```bash
   PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs:ui
   ```

You can also run from `e2e/docs` with `pnpm run e2e:docs`.

## Choose a target URL

Tests use `PLAYWRIGHT_BASE_URL`. When unset, they default to the local docs
dev server at `http://localhost:3001`.

Prefer a deployed site for day-to-day checks. Use the local server only when you
need unpublished content that production does not serve yet.

### Deployed site

```bash
PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs
```

For a protected Vercel preview, also set `VERCEL_AUTOMATION_BYPASS_SECRET`.

### Local docs server

1. From the repository root, start docs in a separate terminal:

   ```bash
   pnpm dev:docs
   ```

2. Run the suite without `PLAYWRIGHT_BASE_URL`, or set it to
   `http://localhost:3001`.

The local server needs a full monorepo install and credentials for some content.

Local runs are unreliable for pages whose docs-owned links point into
`/docs/reference/*` or `/docs/guides/auth/server-side/*`: reference pages can
take over a minute to compile on first request in dev mode, which exceeds the
suite's per-test timeout, and `server-side` auth guides have a known local-only
routing issue that 404s even though the page serves correctly in production.
Prefer a deployed site for pages that link into either of those sections.

## Override which pages run

Leave `DOCS_E2E_PAGE_PATHS` unset to keep the default changed-files scope.

To test specific pages instead of the git diff:

```bash
DOCS_E2E_PAGE_PATHS=/docs/guides/getting-started/quickstarts/nextjs \
  PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs
```

To compare against a different base ref:

```bash
DOCS_E2E_BASE_REF=origin/develop \
  PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs
```

`DOCS_E2E_PAGE_PATHS` accepts a comma- or newline-separated list of `/docs/...`
paths.

### Run every in-scope page

To test every guide instead of a changed-files scope
— for example, a periodic full-site check — run:

```bash
PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs:all
```

This ignores `DOCS_E2E_PAGE_PATHS` and tests every page listed by
`pnpm -C e2e/docs resolve-docs-scope` across the whole `guides`
tree — several hundred pages as of this writing. Expect a long run. A list that
long runs on three workers, and `--workers` overrides that.

Run this against a deployed site, not the local dev server — see
[Local docs server](#local-docs-server) for why local runs are unreliable for
pages linking into reference docs or server-side auth guides.

To test only the guides a deployed site serves, set `DOCS_E2E_DEPLOYED_ONLY=1`
when you run every page. The suite reads the site's `/docs/sitemap.xml` and
skips each guide missing from it, such as a guide merged after the last deploy.
The output lists each skipped guide, and GitHub Actions also shows it as a
warning:

```bash
PLAYWRIGHT_BASE_URL=https://supabase.com DOCS_E2E_DEPLOYED_ONLY=1 pnpm e2e:docs:all
```

The run fails instead when the sitemap can't be read, or when more than a tenth
of the guides are missing from it. The variable applies only to a run with
`--all`, so the default `pnpm e2e:docs` scope ignores it.

## What the suite covers

### In scope

| Changed path                        | Behavior                                                 |
| ----------------------------------- | -------------------------------------------------------- |
| `apps/docs/content/guides/**/*.mdx` | Test `/docs/guides/<slug>`, excluding federated sections |
| `apps/docs/content/_partials/**`    | Test owned pages that include that partial               |

### Out of scope

- Federated guide sections: `graphql`, `database/extensions/wrappers`,
  `ai/python`, `deployment/terraform`, `deployment/ci`
- Reference docs under `/docs/reference`
- Non-docs routes such as `/dashboard` and `/ui`, which the link checker skips
- Guides that the nav disables, listed in `NAV_DISABLED_PAGES` in
  `utils/resolve-docs-scope.ts`, because their HTML page returns 404
- Guides that `apps/docs/lib/redirects/static-redirects.json` redirects
  elsewhere, because they have no docs article to test
- In a run with `--all` and `DOCS_E2E_DEPLOYED_ONLY=1`, guides missing from the
  deployed site's sitemap
- Guides with no MDX file, such as the CLI and self-hosting config pages that
  the docs app builds from config files, because the suite only resolves MDX
  guides. This is a known limitation.

### Limits

The suite tests every in-scope page, with no cap, and doesn't stop early on
failures, so a run reports every page with a broken link. Past 20 pages it runs
on three workers instead of one.

To inspect the resolved list without running Playwright, replicate the same
scope `pnpm e2e:docs` uses by default: commits since `origin/master`, plus
staged and unstaged working-tree changes.

```bash
{
  git diff --name-only --diff-filter=ACMR origin/master...HEAD
  git diff --name-only --diff-filter=ACMR
  git diff --name-only --diff-filter=ACMR --cached
} | pnpm -C e2e/docs resolve-docs-scope
```

## Accessibility scans

The `@a11y`-tagged test scans each in-scope page with `@axe-core/playwright`. It
reports WCAG 2.1 A/AA violations in the main article, and fails on the rules in
`ENFORCED_RULES` in `utils/axe-rules.ts`, which it checks across the whole page.
The scans are slow, so Docs E2E runs skip them. Instead, the Docs Accessibility
Scan workflow (`.github/workflows/docs-a11y-scan.yml`) scans every MDX guide
that production serves, daily at 05:17 UTC. The scan skips each guide merged
after the last production deploy, as
[Run every in-scope page](#run-every-in-scope-page) describes. To start the scan
by hand, run `gh workflow run docs-a11y-scan.yml`.

When the daily scan finds a new failure or a fix, it posts to the docs alerts
channel in Slack. See [Failure alerts](#failure-alerts).

To run the scan locally:

```bash
PLAYWRIGHT_BASE_URL=https://supabase.com pnpm e2e:docs:a11y
```

Which pages get scanned comes from your branch, but the content comes from
whatever you point `PLAYWRIGHT_BASE_URL` at. Production won't have your edits and
will 404 on a page you just added, so use your pull request's preview to scan your
own content.

`EXCLUDED_RULES` in `utils/axe-rules.ts` lists the rules the scan skips.
`color-contrast` is most of the scan time and finds nothing inside an article, since
docs contrast comes from shared tokens and chrome. The rest target `<html>`, `<head>`,
and `<body>`, which an article-scoped scan can't reach.

Cross-origin frames are skipped, so a third-party embed isn't reported as ours.

Not covered: `/docs/reference/*`, shared chrome, and most of WCAG. Keyboard
navigation, focus management, and screen reader behavior need manual testing.

## Debug failures

1. Open the HTML report after a run:

   ```bash
   pnpm -C e2e/docs exec playwright show-report
   ```

2. Inspect traces and screenshots under `test-results/` for failed runs.

## How CI uses this suite

The workflow at `.github/workflows/docs-e2e.yml` runs on pull requests that touch
owned docs content, partials, or `e2e/docs`.

1. When `e2e/docs` or `e2e/shared` changed, run the harness unit tests
   (`pnpm -C e2e/docs test`).
2. Diff the pull request against its base branch and resolve in-scope page paths.
3. Skip Playwright when nothing in scope changed.
4. When `apps/docs` changed, wait for the Vercel docs preview and set
   `PLAYWRIGHT_BASE_URL` to that preview. If Vercel skipped the head commit's
   build as not affected, the newest ready preview from an earlier commit of the
   pull request is used instead. When no preview resolves, skip rather than test
   against production.
5. Run the suite with `DOCS_E2E_PAGE_PATHS` set to the resolved list, without the
   `@a11y` accessibility scans.

Draft pull requests stay skipped until you mark them ready for review. Manual
`workflow_dispatch` runs require a `page_paths` input and accept an optional
`base_url`, which defaults to production.

## Failure alerts

`.github/workflows/docs-master-alert.yml` keeps a list of open failures for each
of the following workflows when they run on `master`:

- Docs Accessibility Scan, with one failure per page and axe rule
- Docs Production Smoke Tests, with one failure per test
- Docs E2E Tests, which runs on `master` only when started by hand
- [Docs] Update last-changed dates
- Update JS Client Libraries Docs
- Update Mgmt Api Docs
- docs_sync
- Ingest Docs Content for Search V2

For the workflows without their own results, each failed job or step is one
failure.

| When                                                                         | The alert                                                                                               |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A failure is added                                                           | Posts it with the commit that introduced it, or the possible commits                                    |
| A failure is fixed                                                           | Posts the fix                                                                                           |
| The list doesn't change                                                      | Posts nothing                                                                                           |
| A page or test times out, a page doesn't render, or a job or step is skipped | Keeps its earlier result                                                                                |
| A guide isn't in production's sitemap, so the scan skips it                  | Keeps its earlier result                                                                                |
| A page returns an error status, such as 404                                  | Counts a failure for that status in place of any earlier one, and keeps the page's earlier scan results |
| No smoke test passes and some time out                                       | Counts one failure for the run                                                                          |
| A run fails before it reports results                                        | Posts that the run failed, and keeps the list as it was                                                 |

For the scan, a new failure names the deployed commit that touched the page or a
partial it includes. When no single commit did, the alert lists the possible
commits as unconfirmed.
