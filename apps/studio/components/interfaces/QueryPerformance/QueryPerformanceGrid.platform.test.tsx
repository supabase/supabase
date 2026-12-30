import { safeSql } from '@supabase/pg-meta'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi, mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { QueryPerformanceGrid } from './QueryPerformanceGrid'
import { Route as QueryPerformanceRoute } from '@/routes/project/$ref/observability/query-performance'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()
mockIntersectionObserver()

const metrics = {
  calls: 156,
  prop_total_time: 56,
  total_time: 1248,
  max_time: 20,
  mean_time: 8,
  min_time: 3,
  rows_read: 2530,
  cache_hit_rate: 97,
}

describe('QueryPerformanceGrid', () => {
  it('displays query details when moving from Indexes to a query on a protected schema', async () => {
    const user = userEvent.setup()
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json<unknown[]>([]),
    })

    customRender(
      <QueryPerformanceGrid
        aggregatedData={[
          { ...metrics, query: safeSql`SELECT name FROM public.products` },
          {
            ...metrics,
            query: safeSql`SELECT table_name FROM information_schema.tables`,
            calls: 84,
          },
        ]}
        isLoading={false}
        hasNextPage={false}
        isFetchingNextPage={false}
        isRefetching={false}
        fetchNextPage={vi.fn()}
      />,
      {
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
        routeId: '/project/$ref/observability/query-performance',
        initialUrl: '/project/default/observability/query-performance',
        searchValidator: QueryPerformanceRoute.options.validateSearch,
      }
    )

    const row = await screen.findByRole('row', { name: /products/ })
    await user.click(within(row).getAllByRole('gridcell')[0])
    await user.click(await screen.findByRole('tab', { name: 'Indexes' }))
    expect(screen.getByRole('tab', { name: 'Indexes', selected: true })).toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(screen.queryByRole('tab', { name: 'Indexes' })).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Query details', selected: true })).toBeInTheDocument()
    expect(within(screen.getByRole('tabpanel')).getByText('84')).toBeInTheDocument()

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('tab', { name: 'Indexes', selected: true })).toBeInTheDocument()
  })
})
