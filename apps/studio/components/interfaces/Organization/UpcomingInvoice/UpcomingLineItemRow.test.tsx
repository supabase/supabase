import { QueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { UpcomingLineItemRow } from './UpcomingLineItemRow'
import { buildMockUpcomingInvoice } from '@/data/usage-insights/upcoming-invoice.mock'
import { MOCK_METER_CATALOG } from '@/data/usage-insights/usage-insights.mock'
import type { UpcomingUsageLineItem } from '@/data/usage-insights/usage-insights.types'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const HINT: MockOrganizationHint = { planId: 'pro', planName: 'Pro', isSpendCapEnabled: false }
const invoice = buildMockUpcomingInvoice(HINT)
const egressLine = invoice.line_items.find(
  (item): item is UpcomingUsageLineItem => item.type === 'usage' && item.id === 'up_egress_uncached'
)!

/** The mocked breakdown takes 600 ms. */
const LOAD_TIMEOUT = { timeout: 3000 }

/** Counts breakdown fetches through the query cache, the boundary the row talks to. */
function trackBreakdownFetches(queryClient: QueryClient) {
  const fetches: unknown[] = []
  queryClient.getQueryCache().subscribe((event) => {
    const isBreakdown = event.query.queryKey.includes('upcoming-line-breakdown')
    if (isBreakdown && event.type === 'updated' && event.action.type === 'fetch') {
      fetches.push(event.query.queryKey)
    }
  })
  return fetches
}

const renderRow = (line: UpcomingUsageLineItem) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const fetches = trackBreakdownFetches(queryClient)
  customRender(
    <UpcomingLineItemRow
      slug="acme"
      line={line}
      meter={MOCK_METER_CATALOG.egress}
      invoice={invoice}
      hint={HINT}
      color="var(--chart-1)"
      canExpand
    />,
    { queryClient }
  )
  return { fetches }
}

describe('UpcomingLineItemRow', () => {
  it('shows the projection with its estimate markers', () => {
    renderRow(egressLine)

    expect(screen.getByText('Over included quota')).toBeInTheDocument()
    expect(screen.getByText(/^≈ \$/)).toBeInTheDocument()
    expect(screen.getByText(/^likely \$/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Docs: Egress (uncached)' })).toHaveAttribute(
      'target',
      '_blank'
    )
    expect(screen.getByRole('link', { name: 'Meter: Egress (uncached)' })).toBeInTheDocument()
  })

  it('does not request the breakdown on expand, only after Load breakdown', async () => {
    const user = userEvent.setup()
    const { fetches } = renderRow(egressLine)

    const expand = screen.getByRole('button', { name: 'Expand Egress (uncached)' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    await user.click(expand)

    expect(screen.getByRole('button', { name: 'Collapse Egress (uncached)' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(screen.getByRole('button', { name: 'Load breakdown' })).toBeInTheDocument()
    expect(fetches).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'Load breakdown' }))

    expect(screen.getByText(/Loading 16 days of hourly usage/)).toBeInTheDocument()
    expect(
      await screen.findByText('Open in meter page', undefined, LOAD_TIMEOUT)
    ).toBeInTheDocument()
    expect(fetches).toHaveLength(1)
  })

  it('keeps a loaded breakdown across collapse and expand', async () => {
    const user = userEvent.setup()
    const { fetches } = renderRow(egressLine)

    await user.click(screen.getByRole('button', { name: 'Expand Egress (uncached)' }))
    await user.click(screen.getByRole('button', { name: 'Load breakdown' }))
    await screen.findByText('Open in meter page', undefined, LOAD_TIMEOUT)
    await user.click(screen.getByRole('button', { name: 'Collapse Egress (uncached)' }))
    await user.click(screen.getByRole('button', { name: 'Expand Egress (uncached)' }))

    expect(screen.getByText('Open in meter page')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Load breakdown' })).not.toBeInTheDocument()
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
    renderRow({ ...egressLine, id: 'up_unknown' })

    await user.click(screen.getByRole('button', { name: 'Expand Egress (uncached)' }))
    await user.click(screen.getByRole('button', { name: 'Load breakdown' }))

    expect(
      await screen.findByText(/Failed to load the breakdown/, undefined, LOAD_TIMEOUT)
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })
})
