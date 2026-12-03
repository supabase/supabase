import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import type { UrlUpdateEvent } from 'nuqs/adapters/testing'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { UsageMeterPage } from './UsageMeterPage'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

/** The page loads 400 ms of mocked usage per view. */
const LOAD_TIMEOUT = { timeout: 3000 }

const INVOICE_DEEP_LINK = '?sku=uncached&from=2026-11-16T00:00:00Z&to=2026-12-01T13:00:00Z'

const renderPage = (meterId: string, searchParams: string) => {
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>()
  customRender(<UsageMeterPage slug="acme" meterId={meterId} />, {
    nuqs: { hasMemory: true, searchParams, onUrlUpdate },
  })
  const getLastUrl = () => onUrlUpdate.mock.lastCall?.[0].searchParams
  return { getLastUrl }
}

describe('UsageMeterPage', () => {
  beforeEach(() => {
    // The breadcrumb looks up the selected organization through the current project
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
    })
  })

  it('opens a deep link with its meter, variant and range', async () => {
    renderPage('egress', INVOICE_DEEP_LINK)

    expect(await screen.findByRole('heading', { name: 'By source' }, LOAD_TIMEOUT)).toBeVisible()
    expect(screen.getByRole('button', { name: /16 Nov, 00:00 – 1 Dec, 13:00 UTC/ })).toBeVisible()
    expect(screen.getByRole('button', { name: /Variant 1 of 2/ })).toBeVisible()
    expect(screen.getByText('412.6 GB')).toBeVisible()
    // Narrowed to one variant, the page is named after it
    expect(screen.getByRole('heading', { level: 1, name: 'Egress (uncached)' })).toBeVisible()
  })

  it("links the meter's usage docs, with no meter picker or export", async () => {
    renderPage('egress', INVOICE_DEEP_LINK)
    await screen.findByRole('heading', { name: 'By source' }, LOAD_TIMEOUT)

    const docs = screen.getByRole('link', { name: 'Egress usage documentation (opens in new tab)' })
    expect(docs.getAttribute('href')).toMatch(/\/guides\/platform\/manage-your-usage\/egress$/)
    // The page always shows one meter: only its variants can be filtered
    expect(screen.queryByRole('group', { name: 'Meters' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument()
    expect(screen.queryByText('Largest variant')).not.toBeInTheDocument()
  })

  it('writes every filter change to the URL', async () => {
    const user = userEvent.setup()
    const { getLastUrl } = renderPage('egress', INVOICE_DEEP_LINK)
    await screen.findByRole('heading', { name: 'By source' }, LOAD_TIMEOUT)

    // Clicking a table row adds that row as a filter
    await user.click(screen.getByRole('button', { name: 'Filter by Storage' }))
    expect(getLastUrl()?.get('bk')).toBe('storage')

    await user.click(screen.getByRole('radio', { name: 'Project' }))
    expect(getLastUrl()?.get('group')).toBe('project')

    await user.click(screen.getByRole('checkbox', { name: 'Cumulative' }))
    expect(getLastUrl()?.get('cum')).toBe('true')

    await user.click(screen.getByRole('button', { name: /16 Nov, 00:00 – 1 Dec, 13:00 UTC/ }))
    await user.click(await screen.findByRole('button', { name: 'Last 7 days' }))
    expect(getLastUrl()?.get('from')).toBe('2026-11-24T13:00:00.000Z')
    expect(getLastUrl()?.get('to')).toBe('2026-12-01T13:00:00.000Z')

    // Earlier filters stay in the URL
    expect(getLastUrl()?.get('sku')).toBe('uncached')
    expect(getLastUrl()?.get('bk')).toBe('storage')
    expect(await screen.findByRole('heading', { name: 'By project' }, LOAD_TIMEOUT)).toBeVisible()
  })

  it('hides the cumulative toggle and variant filter for MAU', async () => {
    renderPage('auth_mau', '')

    expect(await screen.findByRole('heading', { name: 'By project' }, LOAD_TIMEOUT)).toBeVisible()
    expect(screen.getByText('Latest value')).toBeVisible()
    expect(screen.queryByRole('checkbox', { name: 'Cumulative' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Variant/ })).not.toBeInTheDocument()
  })

  it("explains when a meter isn't in the catalog", async () => {
    renderPage('not_a_meter', '')

    expect(await screen.findByText("This meter doesn't exist")).toBeVisible()
  })
})
