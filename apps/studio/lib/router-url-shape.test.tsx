import { createRootRoute, createRoute, type AnyRouter } from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'

import { splitInternalUrl } from './internal-url'
import { parseSearch, type SearchRecord } from './router-search-params'
import { createTestRouter } from '@/tests/lib/custom-render'

// The `<AnyRouter, string>` type arguments mirror `navigateToUrl`: producers
// emit free-form runtime strings that can't satisfy the route-path union at
// compile time.
interface LooseNavigateArgs {
  to: string
  search?: SearchRecord
  hash?: string | ((prevHash: string | undefined) => string)
  replace?: boolean
}

// Integration guard for the family of URL-shape regressions from the
// TanStack migration: drives a real router (with the app's custom search
// codec) through `splitInternalUrl` and search-only navigations, and asserts
// the built hrefs are Next-shaped — no JSON coercion/quoting, no dropped
// repeated keys, no injected trailing slash, no doubled `#`, and no control
// characters stripped from query values.
describe('URL shape end-to-end against a real router', () => {
  function makeRouter(initialEntry: string) {
    const rootRoute = createRootRoute({})
    const routes = [
      '/project/$ref/advisors/security',
      '/project/$ref/auth/providers',
      '/project/$ref/logs/explorer',
      '/org',
    ].map((p) => createRoute({ getParentRoute: () => rootRoute, path: p }))
    rootRoute.addChildren(routes)
    return createTestRouter(initialEntry, rootRoute)
  }

  it('produces Next-shaped URLs for every fixed producer', async () => {
    const router = makeRouter(
      '/project/abc/advisors/security?preset=security&filter=a:eq:1&filter=b:eq:2'
    )
    await router.load()
    const build = (opts: LooseNavigateArgs) => router.buildLocation<AnyRouter, string>(opts).href

    // Custom codec: strings and repeated-key arrays, no JSON coercion.
    expect(router.state.location.search).toEqual({
      preset: 'security',
      filter: ['a:eq:1', 'b:eq:2'],
    })

    // Splitting a path+query URL must stay on the exact pathname (no
    // `/advisors/security/?...`).
    const split = splitInternalUrl(`${router.state.location.pathname}?preset=WARN`)
    expect(build({ to: split.to, search: split.search ?? {}, hash: split.hash ?? '' })).toBe(
      '/project/abc/advisors/security?preset=WARN'
    )

    // Search-only write over the current pathname keeps the exact pathname and
    // preserves repeated keys. (The codec percent-encodes `:` as `%3A` —
    // URLSearchParams semantics — and it re-parses losslessly.)
    const updatedHref = build({
      to: router.state.location.pathname,
      search: { preset: 'perf', filter: ['a:eq:1', 'b:eq:2'] },
      hash: (h: string | undefined) => h ?? '',
    })
    expect(updatedHref).toBe(
      '/project/abc/advisors/security?preset=perf&filter=a%3Aeq%3A1&filter=b%3Aeq%3A2'
    )
    expect(parseSearch(updatedHref.split('?')[1])).toEqual({
      preset: 'perf',
      filter: ['a:eq:1', 'b:eq:2'],
    })

    // Clearing all search params keeps the exact pathname.
    expect(build({ to: router.state.location.pathname, search: {} })).toBe(
      '/project/abc/advisors/security'
    )

    // A bare fragment (`splitInternalUrl`'s hash shape) produces a single '#'.
    expect(build({ to: '/org', hash: 'invoices' })).toBe('/org#invoices')
  })

  // The Logs Explorer regression: query values with newlines. Embedding the
  // query string inside `to` sends it through TanStack's path interpolation
  // (`interpolatePath` → `decodePath` → `sanitizePathSegment`), which
  // percent-decodes and then strips control chars — every `%0A` was deleted,
  // gluing `order by timestamp desc` and `limit 5` into `desclimit 5`.
  const sql = [
    'select',
    '  timestamp,',
    '  event_message',
    'from logs',
    "where source = 'edge_logs'",
    'order by timestamp desc',
    'limit 5',
  ].join('\n')

  it('round-trips newlines in query values through search-only navigate', async () => {
    const router = makeRouter('/project/abc/logs/explorer')
    await router.load()

    await router.navigate<AnyRouter, string>({
      to: router.state.location.pathname,
      search: { s: sql, its: 'PREVIOUS' },
      hash: (h) => h ?? '',
      replace: true,
    })

    expect(router.state.location.pathname).toBe('/project/abc/logs/explorer')
    expect(router.state.location.search).toEqual({ s: sql, its: 'PREVIOUS' })
    // The href itself keeps the %0A escapes and re-parses losslessly.
    expect(router.state.location.searchStr).toContain('%0A')
    expect(parseSearch(router.state.location.searchStr)).toEqual({ s: sql, its: 'PREVIOUS' })
    expect(router.state.location.search).toMatchObject({
      s: expect.stringContaining('desc\nlimit 5'),
    })
  })

  it('round-trips newlines in query values through splitInternalUrl', async () => {
    const router = makeRouter('/project/abc/logs/explorer')
    await router.load()

    const params = new URLSearchParams({ s: sql, its: 'PREVIOUS' })
    const { to, search, hash } = splitInternalUrl(`/project/abc/logs/explorer?${params.toString()}`)
    await router.navigate<AnyRouter, string>({
      to,
      search: search ?? {},
      hash: hash ?? '',
    })

    expect(router.state.location.pathname).toBe('/project/abc/logs/explorer')
    expect(router.state.location.search).toEqual({ s: sql, its: 'PREVIOUS' })
    expect(router.state.location.search).toMatchObject({
      s: expect.stringContaining('desc\nlimit 5'),
    })
  })

  it('clears the previous query when navigating without one', async () => {
    const router = makeRouter('/project/abc/logs/explorer?s=stale')
    await router.load()

    // Navigating to a plain path drops the current query entirely — `search: {}`
    // (not undefined) is what encodes that under TanStack.
    const { to, search, hash } = splitInternalUrl('/project/abc/auth/providers')
    await router.navigate<AnyRouter, string>({
      to,
      search: search ?? {},
      hash: hash ?? '',
    })

    expect(router.state.location.href).toBe('/project/abc/auth/providers')
    expect(router.state.location.search).toEqual({})
  })
})
