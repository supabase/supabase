import { QueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { UsageLineItemRow } from './UsageLineItemRow'
import { MOCK_INVOICE_DETAILS, MOCK_METER_CATALOG } from '@/data/usage-insights/usage-insights.mock'
import type { UsageLineItem } from '@/data/usage-insights/usage-insights.types'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const period = { start: MOCK_INVOICE_DETAILS.period_start, end: MOCK_INVOICE_DETAILS.period_end }

const egressLine = MOCK_INVOICE_DETAILS.line_items.find(
  (item): item is UsageLineItem => item.type === 'usage' && item.id === 'li_egress_uncached'
)!

/** Counts breakdown fetches through the query cache, the boundary the row talks to. */
function trackBreakdownFetches(queryClient: QueryClient) {
  const fetches: unknown[] = []
  queryClient.getQueryCache().subscribe((event) => {
    const isBreakdown = event.query.queryKey.includes('meter-breakdown')
    if (isBreakdown && event.type === 'updated' && event.action.type === 'fetch') {
      fetches.push(event.query.queryKey)
    }
  })
  return fetches
}

const renderRow = (line: UsageLineItem, options: { canExpand?: boolean } = {}) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const fetches = trackBreakdownFetches(queryClient)
  customRender(
    <UsageLineItemRow
      slug="acme"
      line={line}
      meter={MOCK_METER_CATALOG.egress}
      period={period}
      canExpand={options.canExpand ?? true}
    />,
    { queryClient }
  )
  return { fetches }
}

describe('UsageLineItemRow', () => {
  it('does not load the breakdown until the row is expanded', () => {
    const { fetches } = renderRow(egressLine)

    expect(fetches).toHaveLength(0)
    expect(screen.queryByText('Loading 31 days of hourly usage...')).not.toBeInTheDocument()
  })

  it('loads the breakdown on expand, once, and keeps it across collapse and expand', async () => {
    const user = userEvent.setup()
    const { fetches } = renderRow(egressLine)

    await user.click(screen.getByRole('button', { name: 'Expand Egress (uncached)' }))

    expect(screen.getByText('(1,412 − 250 GB included) × $0.09')).toBeInTheDocument()
    expect(screen.getByText('Loading 31 days of hourly usage...')).toBeInTheDocument()
    expect(
      await screen.findByText(
        'Included 250 GB used up on 22 Oct. Charges start from that day.',
        undefined,
        { timeout: 3000 }
      )
    ).toBeInTheDocument()
    expect(screen.getByText('web-app')).toBeInTheDocument()
    // Branches are listed separately from their parent project
    expect(screen.getByText('Branch of web-app')).toBeInTheDocument()
    expect(fetches).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Collapse Egress (uncached)' }))
    await user.click(screen.getByRole('button', { name: 'Expand Egress (uncached)' }))

    expect(screen.getByText('web-app')).toBeInTheDocument()
    expect(fetches).toHaveLength(1)
  })

  it('shows an error with a retry when the breakdown fails', async () => {
    // AlertError looks up the current project for its support link
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
    })
    const user = userEvent.setup()
    renderRow({ ...egressLine, sku: 'unknown' })

    await user.click(screen.getByRole('button', { name: 'Expand Egress (uncached)' }))

    expect(
      await screen.findByText(/Failed to load the breakdown/, undefined, { timeout: 3000 })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })

  it('hides the expand control without permission to view usage', () => {
    renderRow(egressLine, { canExpand: false })

    expect(screen.getByText('Egress (uncached)')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Expand/ })).not.toBeInTheDocument()
  })
})
