import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi, mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { Route } from '@/routes/project/$ref/observability/query-performance'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'
import { renderRoute } from '@/tests/lib/route-render'

mockAnimationsApi()
mockIntersectionObserver()

test('Refresh updates the metrics above the query list', async () => {
  const user = userEvent.setup()
  mockProjectGrantContext({ ref: 'default' })
  let metrics = { slow_queries: 1, cache_hit_rate: '95.00%', avg_rows_per_call: 4 }
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const { query } = (await request.json()) as { query: string }
      return HttpResponse.json<(typeof metrics)[]>(
        query.includes('reports-query-performance-metrics') ? [metrics] : []
      )
    },
  })

  await renderRoute(Route, {
    routeId: '/project/$ref/observability/query-performance',
    url: '/project/default/observability/query-performance',
  })
  expect(await screen.findByText('95.00%')).toBeVisible()

  metrics = { slow_queries: 3, cache_hit_rate: '62.50%', avg_rows_per_call: 9 }
  await user.click(screen.getByRole('button', { name: 'Refresh' }))

  expect(await screen.findByText('62.50%')).toBeVisible()
  expect(screen.getByText('Slow Queries')).toBeVisible()
})
