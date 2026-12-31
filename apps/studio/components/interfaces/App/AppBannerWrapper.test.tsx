import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { AppBannerWrapper } from './AppBannerWrapper'
import { BannerStackProvider } from '@/components/ui/BannerStack/BannerStackProvider'
import { invoicesKeys } from '@/data/invoices/keys'
import { BASE_PATH } from '@/lib/constants'
import type { StatusPageResponse } from '@/lib/status-page/status-page.schema'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type OverdueInvoiceCount = components['schemas']['OverdueInvoiceCount_Output']

const EMPTY_STATUS_PAGE: StatusPageResponse = {
  page_title: 'Supabase status',
  page_url: 'https://status.supabase.com/',
  ongoing_incidents: [],
  in_progress_maintenances: [],
  scheduled_maintenances: [],
}

const INCIDENT_TITLE = 'We are investigating a technical issue'
const INVOICES_TITLE = 'Outstanding invoices in other organizations'
const RESTRICTED_TITLE = 'Services restricted'

const { mockUseFlag, route } = vi.hoisted(() => ({
  mockUseFlag: vi.fn(),
  route: { slug: undefined as string | undefined },
}))

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useFlag: mockUseFlag, useParams: () => route, useIsLoggedIn: () => true }
})

vi.mock(import('@/hooks/misc/routeParams'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useOptionalOrganizationSlug: () => route.slug,
    useOptionalProjectRef: () => undefined,
  }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, IS_PLATFORM: true }
})

const renderBanners = ({
  slug,
  organizationsRequest = 'success',
  restriction_status = null,
}: {
  slug?: string
  restriction_status?: OrganizationResponse['restriction_status']
  organizationsRequest?: 'success' | 'error' | 'pending'
}) => {
  route.slug = slug
  const onOrganizations = vi.fn()
  mswServer.use(
    http.get(`${BASE_PATH}/api/status-page`, () =>
      HttpResponse.json<StatusPageResponse>(EMPTY_STATUS_PAGE)
    )
  )
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: async () => {
      onOrganizations()
      if (organizationsRequest === 'pending') await delay('infinite')
      return organizationsRequest === 'error'
        ? HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
        : HttpResponse.json<OrganizationResponse[]>([
            createMockOrganizationResponse({
              id: 1,
              name: 'Mine',
              slug: 'mine',
              restriction_status,
            }),
            createMockOrganizationResponse({ id: 2, name: 'Acme', slug: 'acme' }),
          ])
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/stripe/invoices/overdue',
    response: () =>
      HttpResponse.json<OverdueInvoiceCount[]>([{ organization_id: 2, overdue_invoice_count: 1 }]),
  })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  customRender(
    <BannerStackProvider>
      <AppBannerWrapper />
    </BannerStackProvider>,
    { profileContext: createMockProfileContext(), queryClient }
  )
  const waitForInvoices = () =>
    waitFor(() => expect(queryClient.getQueryData(invoicesKeys.overdueInvoices())).toHaveLength(1))
  return { onOrganizations, waitForInvoices }
}

describe('AppBannerWrapper', () => {
  beforeEach(() => {
    mockUseFlag.mockReturnValue(false)
    window.localStorage.clear()
  })

  test('shows the billing banner on a page with no organization in the header', async () => {
    renderBanners({})
    expect(await screen.findByText(INVOICES_TITLE)).toBeInTheDocument()
  })

  test('shows no banner while the header loads its organization', async () => {
    const { waitForInvoices } = renderBanners({ slug: 'mine', organizationsRequest: 'pending' })
    await waitForInvoices()
    expect(screen.queryByText(INVOICES_TITLE)).not.toBeInTheDocument()
  })

  test('shows the banners again when the header cannot load its organization', async () => {
    const { onOrganizations } = renderBanners({ slug: 'mine', organizationsRequest: 'error' })
    expect(await screen.findByText(INVOICES_TITLE)).toBeInTheDocument()
    // one request, and one retry when the banners mount
    expect(onOrganizations.mock.calls.length).toBeLessThanOrEqual(2)
  })

  test('keeps the restriction in a banner when the header badge has the other notices', async () => {
    const { waitForInvoices } = renderBanners({ slug: 'mine', restriction_status: 'restricted' })
    expect(await screen.findByText(RESTRICTED_TITLE)).toBeInTheDocument()
    await waitForInvoices()
    expect(screen.queryByText(INVOICES_TITLE)).not.toBeInTheDocument()
  })

  test('keeps the banner for an overall incident only, when the header has a badge', async () => {
    mockUseFlag.mockImplementation((flag: string) => flag === 'ongoingIncident')
    const { waitForInvoices } = renderBanners({ slug: 'mine' })

    await waitForInvoices()
    expect(await screen.findByText(INCIDENT_TITLE)).toBeInTheDocument()
    expect(screen.queryByText(INVOICES_TITLE)).not.toBeInTheDocument()
  })
})
