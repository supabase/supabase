import { stripSearchParams } from '@tanstack/react-router'
import { act, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { z } from 'zod'

import {
  parseUnifiedLogsFilterParam,
  UNIFIED_LOGS_SEARCH_DEFAULTS,
  unifiedLogsSearchSchema,
  type UnifiedLogsRouteSearch,
} from './UnifiedLogs.constants'
import { useUnifiedLogsSearchParams, useUnifiedLogsViewOptionBooleans } from './UnifiedLogs.hooks'
import { serializeUnifiedLogsSearchParams } from './UnifiedLogs.utils'
import { applyView, isViewModified, LOGS_VIEW_VERSION, type LogsView } from './UnifiedLogs.views'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'
import { customRenderHook } from '@/tests/lib/custom-render'

type UnifiedLogsSearchInput = z.input<typeof unifiedLogsSearchSchema>

// Compile-time guard: delimited string & date fields keep narrowed `string | undefined` input types.
const _validSearchInput: UnifiedLogsSearchInput = {
  date: '1774000800000-1774004400000',
  latency: '10-500',
  sort: undefined,
}
// @ts-expect-error date rejects non-string inputs
const _invalidDateInput: UnifiedLogsSearchInput = { date: 123 }
// @ts-expect-error latency rejects non-string inputs
const _invalidLatencyInput: UnifiedLogsSearchInput = { latency: [10, 500] }
void _validSearchInput
void _invalidDateInput
void _invalidLatencyInput

describe('unifiedLogsSearchSchema wire format and canonicalization', () => {
  const strip = stripSearchParams<Partial<UnifiedLogsRouteSearch>>(UNIFIED_LOGS_SEARCH_DEFAULTS)

  const canonicalize = (rawSearch: string) => {
    const validated = unifiedLogsSearchSchema.parse(parseSearch(rawSearch))
    const stripped = strip({ search: validated, next: (s) => s })
    return { validated, url: stringifySearch(stripped) }
  }

  it('keeps delimited params as single canonical wire strings and converges in one pass', () => {
    const cases = [
      '',
      '?latency=10-500&timing.dns=0-50&timing.transfer=1-20&date=1774000800000-1774004400000&sort=timestamp.desc&filter=level%3Aeq%3Aerror%2Cgroup%3Aor%3Astatus%3Aneq%3A200%252Cpathname%3Aneq%3A%252Fhealth',
      '?live=true&show_connection_logs=false&edge_auth=false&direction=prev&size=100&start=20&user=u-1',
      '?size=40&start=0&direction=next&live=false&show_connection_logs=true&edge_auth=true&edge_storage=true&edge_postgrest=true',
      '?latency=bad&date=NaN-NaN&sort=invalid&live=garbage&size=abc&cursor=9999999999999999999',
    ]

    for (const raw of cases) {
      const pass1 = canonicalize(raw)
      const pass2 = canonicalize(pass1.url)
      expect(pass2.url).toBe(pass1.url)
      expect(pass2.validated).toEqual(pass1.validated)
    }

    // Delimited params never expand into repeated keys.
    const rich = canonicalize(cases[1])
    const params = new URLSearchParams(rich.url)
    expect(params.getAll('latency')).toEqual(['10-500'])
    expect(params.getAll('timing.dns')).toEqual(['0-50'])
    expect(params.getAll('date')).toEqual(['1774000800000-1774004400000'])
    expect(params.getAll('sort')).toEqual(['timestamp.desc'])
    expect(params.getAll('filter')).toHaveLength(1)

    // Defaults and malformed values strip cleanly without throwing.
    expect(canonicalize(cases[3]).url).toBe('')
    expect(canonicalize(cases[4]).url).toBe('')
  })

  it('serializes readable filter/date URLs while preserving escaping and hash round-trips', () => {
    const simpleUrl = serializeUnifiedLogsSearchParams('/project/ref/logs', {
      filter: ['level:eq:error', 'log_type:eq:edge function'],
      date: [new Date(1774000800000), new Date(1774004400000)],
      id: 'log-1',
    })
    expect(simpleUrl).toBe(
      '/project/ref/logs?filter=level:eq:error,log_type:eq:edge+function&date=1774000800000-1774004400000&id=log-1'
    )

    const specialFilters = [
      'event_message:eq:a,b+c&d#e%25f',
      'group:or:status:neq:200,pathname:neq:%2Fhealth',
    ]
    const complexUrl = serializeUnifiedLogsSearchParams('/project/ref/logs?keep=1#section', {
      filter: specialFilters,
      user: 'user+tag@example.com',
    })
    const parsed = new URL(complexUrl, 'http://localhost')
    expect(parsed.hash).toBe('#section')
    expect(parsed.searchParams.get('keep')).toBe('1')
    expect(parsed.searchParams.get('user')).toBe('user+tag@example.com')
    expect(parseUnifiedLogsFilterParam(parsed.searchParams.get('filter') ?? undefined)).toEqual(
      specialFilters
    )
  })
})

describe('Saved Views URL invariants via useUnifiedLogsSearchParams', () => {
  const savedView: LogsView = {
    id: 'view-errors',
    type: 'logs_view',
    version: LOGS_VIEW_VERSION,
    name: 'Auth errors',
    logSource: 'edge_logs',
    filters: {
      logicalOperator: 'AND',
      conditions: [{ propertyName: 'level', operator: '=', value: 'error' }],
    },
    viewOptions: {
      edge_postgrest: false,
    },
  }

  it('applies a view in one atomic write, preserves `date`, resets all 12 options, and strips default booleans', async () => {
    const { result, router } = customRenderHook(
      () => ({
        params: useUnifiedLogsSearchParams(),
        booleans: useUnifiedLogsViewOptionBooleans(),
      }),
      {
        initialUrl:
          '/project/default/logs?filter=method:eq:POST&date=1774000800000-1774004400000&latency=10-500&timing.dns=5-50&sort=timestamp.desc&show_connection_logs=false&edge_auth=false&edge_storage=false&user=user-1',
        searchValidator: unifiedLogsSearchSchema,
        searchMiddlewares: [
          stripSearchParams<Partial<UnifiedLogsRouteSearch>>(UNIFIED_LOGS_SEARCH_DEFAULTS),
        ],
      }
    )

    const resolvedSpy = vi.fn()
    router.subscribe('onResolved', resolvedSpy)

    const { params } = applyView(savedView, { filterableNames: new Set(['level', 'method']) })

    await act(async () => {
      await result.current.params.setSearch(params)
    })

    // Single atomic write for filter + all 12 VIEW_OPTION_KEYS.
    expect(resolvedSpy).toHaveBeenCalledTimes(1)

    // `date` is completely preserved.
    const urlParams = new URLSearchParams(router.state.location.searchStr)
    expect(urlParams.get('date')).toBe('1774000800000-1774004400000')
    expect(result.current.params.search.date).toEqual([
      new Date(1774000800000),
      new Date(1774004400000),
    ])

    // Non-default view option is written; cleared options and default `true` booleans are stripped.
    expect(urlParams.get('filter')).toBe('level:eq:error')
    expect(urlParams.get('edge_postgrest')).toBe('false')
    expect(urlParams.has('latency')).toBe(false)
    expect(urlParams.has('timing.dns')).toBe(false)
    expect(urlParams.has('sort')).toBe(false)
    expect(urlParams.has('user')).toBe(false)
    expect(urlParams.has('show_connection_logs')).toBe(false)
    expect(urlParams.has('edge_auth')).toBe(false)
    expect(urlParams.has('edge_storage')).toBe(false)

    // Boolean-with-default options decode back to `true`, so `isViewModified` is clean (`false`).
    expect(result.current.params.search.show_connection_logs).toBe(true)
    expect(result.current.params.search.edge_auth).toBe(true)
    expect(result.current.params.search.edge_storage).toBe(true)
    expect(result.current.params.search.edge_postgrest).toBe(false)
    expect(isViewModified(savedView, result.current.params.search)).toBe(false)

    // Toggling a boolean option off marks the view modified; toggling back to `true` strips it again.
    await act(async () => {
      result.current.booleans.setBooleanParam('show_connection_logs', false)
    })
    await waitFor(() => {
      expect(result.current.booleans.getBooleanParam('show_connection_logs')).toBe(false)
      expect(isViewModified(savedView, result.current.params.search)).toBe(true)
    })
    expect(new URLSearchParams(router.state.location.searchStr).get('show_connection_logs')).toBe(
      'false'
    )

    await act(async () => {
      result.current.booleans.setBooleanParam('show_connection_logs', true)
    })
    await waitFor(() => {
      expect(result.current.booleans.getBooleanParam('show_connection_logs')).toBe(true)
      expect(isViewModified(savedView, result.current.params.search)).toBe(false)
    })
    expect(new URLSearchParams(router.state.location.searchStr).has('show_connection_logs')).toBe(
      false
    )
  })
})
