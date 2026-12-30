import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import type { ComponentProps, ReactNode } from 'react'
import { TooltipProvider } from 'ui'
import { describe, expect, it, vi } from 'vitest'

import type { WebhookDelivery, WebhookEndpoint } from './PlatformWebhooks.types'
import { DEFAULT_DELIVERY_FILTERS } from './PlatformWebhooksDeliveryFilters.utils'
import { PlatformWebhooksEndpointDetails } from './PlatformWebhooksEndpointDetails'
import type { StudioError } from '@/lib/errors/studio-errors'

vi.mock('@/components/ui/DataTable/DataTableColumn/DataTableColumnStatusCode', () => ({
  DataTableColumnStatusCode: ({ value }: { value: number }) => <span>{value}</span>,
}))

vi.mock('@/components/ui/AlertError', () => ({
  AlertError: ({
    subject,
    projectRef,
    additionalActions,
  }: {
    subject: string
    projectRef?: string
    additionalActions?: ReactNode
  }) => (
    <div>
      <p data-project-ref={projectRef}>{subject}</p>
      {additionalActions}
    </div>
  ),
}))

vi.mock('@/components/ui/ShortcutTooltip', () => ({
  ShortcutTooltip: ({ children }: { children: unknown }) => <>{children}</>,
}))

vi.mock('@/state/shortcuts/useShortcut', () => ({
  useShortcut: vi.fn(),
}))

vi.mock('@/components/ui/ButtonTooltip', () => ({
  ButtonTooltip: ({
    icon,
    children,
    size: _size,
    tooltip: _tooltip,
    type: _type,
    loading: _loading,
    variant: _variant,
    ...props
  }: any) => (
    <button tabIndex={0} type="button" {...props}>
      {icon}
      {children}
    </button>
  ),
}))

vi.mock('ui-patterns/TimestampInfo', async () => {
  return {
    TimestampInfo: ({ utcTimestamp, className }: { utcTimestamp: string; className?: string }) => (
      <span className={className}>{utcTimestamp}</span>
    ),
  }
})

const SELECTED_ENDPOINT_ID = '7f2c9d4a-6e31-4d9d-9a1f-2c4b5e6f7081'

const selectedEndpoint: WebhookEndpoint = {
  id: SELECTED_ENDPOINT_ID,
  url: 'https://api.lovable.dev/webhooks/supabase',
  description: 'Primary organization webhook endpoint',
  enabled: true,
  eventTypes: ['v1.project.created', 'v1.project.updated'],
  customHeaders: [],
  createdBy: 'user@supabase.io',
  createdAt: '2026-02-15T21:30:00.000Z',
}

const createDelivery = (overrides: Partial<WebhookDelivery>): WebhookDelivery => ({
  id: 'delivery',
  endpointId: SELECTED_ENDPOINT_ID,
  eventId: 'event',
  eventType: 'v1.project.updated',
  eventPayload: {},
  status: 'success',
  responseCode: 200,
  responseBody: null,
  responseHeaders: null,
  attemptAt: '2026-02-27T00:00:00.000Z',
  ...overrides,
})

const allDeliveries: WebhookDelivery[] = [
  createDelivery({
    id: 'org-delivery-1',
    eventType: 'project.created',
    status: 'success',
    responseCode: 200,
    attemptAt: '2026-02-27T08:04:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-2',
    eventType: 'project.updated',
    status: 'failure',
    responseCode: 500,
    attemptAt: '2026-02-27T07:56:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-3',
    eventType: 'project.deleted',
    status: 'pending',
    responseCode: 0,
    attemptAt: '2026-02-27T07:45:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-4',
    eventType: 'organization.member_invited',
    status: 'success',
    responseCode: 202,
    attemptAt: '2026-02-27T07:37:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-5',
    eventType: 'project.resumed',
    status: 'success',
    responseCode: 204,
    attemptAt: '2026-02-27T07:18:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-6',
    eventType: 'organization.member_removed',
    status: 'failure',
    responseCode: 400,
    attemptAt: '2026-02-27T06:59:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-7',
    eventType: 'organization.updated',
    status: 'skipped',
    responseCode: 0,
    attemptAt: '2026-02-27T06:40:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-8',
    eventType: 'project.paused',
    status: 'success',
    responseCode: 200,
    attemptAt: '2026-02-27T06:21:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-9',
    eventType: 'project.created',
    status: 'failure',
    responseCode: 503,
    attemptAt: '2026-02-27T06:03:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-10',
    eventType: 'project.updated',
    status: 'success',
    responseCode: 200,
    attemptAt: '2026-02-27T05:44:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-11',
    eventType: 'project.deleted',
    status: 'skipped',
    responseCode: 0,
    attemptAt: '2026-02-27T05:25:00.000Z',
  }),
  createDelivery({
    id: 'org-delivery-12',
    eventType: 'organization.member_invited',
    status: 'success',
    responseCode: 201,
    attemptAt: '2026-02-27T05:07:00.000Z',
  }),
]

const EVENT_TYPE_OPTIONS: ComponentProps<
  typeof PlatformWebhooksEndpointDetails
>['eventTypeOptions'] = ['v1.project.paused', 'v1.project.restarted']

describe('PlatformWebhooksEndpointDetails', () => {
  // The filter popovers watch their scroll sentinel with IntersectionObserver, which jsdom lacks
  mockIntersectionObserver()

  const renderComponent = (
    props?: Partial<ComponentProps<typeof PlatformWebhooksEndpointDetails>>
  ) =>
    render(
      <TooltipProvider>
        <PlatformWebhooksEndpointDetails
          deliveriesError={null}
          deliveries={allDeliveries.slice(0, 5)}
          eventTypeOptions={EVENT_TYPE_OPTIONS}
          filters={DEFAULT_DELIVERY_FILTERS}
          hasNextPage={false}
          hasPreviousPage={false}
          hasRefreshError={false}
          isLive={false}
          isLoadingDeliveries={false}
          isRefetchingDeliveries={false}
          pageNumber={1}
          selectedEndpoint={selectedEndpoint}
          onCopyUrl={vi.fn()}
          onFiltersChange={vi.fn()}
          onLiveChange={vi.fn()}
          onNextPage={vi.fn()}
          onPreviousPage={vi.fn()}
          onOpenDelivery={vi.fn()}
          onRefetchDeliveries={vi.fn()}
          onRetryDelivery={vi.fn()}
          {...props}
        />
      </TooltipProvider>
    )

  it('shows every delivery it is given, without slicing them into pages', () => {
    renderComponent()

    expect(screen.getByText('Page 1')).toBeInTheDocument()
    expect(screen.getByText('2026-02-27T08:04:00.000Z')).toBeInTheDocument()
  })

  it('only offers Clear filters while a filter is active, and resets them when it is clicked', async () => {
    const onFiltersChange = vi.fn()
    const { rerender } = renderComponent({ onFiltersChange })

    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()

    rerender(
      <TooltipProvider>
        <PlatformWebhooksEndpointDetails
          deliveriesError={null}
          deliveries={allDeliveries.slice(0, 5)}
          eventTypeOptions={EVENT_TYPE_OPTIONS}
          filters={{ ...DEFAULT_DELIVERY_FILTERS, status: ['failure'] }}
          hasNextPage={false}
          hasPreviousPage={false}
          hasRefreshError={false}
          isLive={false}
          isLoadingDeliveries={false}
          isRefetchingDeliveries={false}
          pageNumber={1}
          selectedEndpoint={selectedEndpoint}
          onCopyUrl={vi.fn()}
          onFiltersChange={onFiltersChange}
          onLiveChange={vi.fn()}
          onNextPage={vi.fn()}
          onPreviousPage={vi.fn()}
          onOpenDelivery={vi.fn()}
          onRefetchDeliveries={vi.fn()}
          onRetryDelivery={vi.fn()}
        />
      </TooltipProvider>
    )
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(onFiltersChange).toHaveBeenCalledWith(DEFAULT_DELIVERY_FILTERS)
  })

  it('says no deliveries match when filters hide every row, instead of the first-time message', () => {
    renderComponent({
      deliveries: [],
      filters: { ...DEFAULT_DELIVERY_FILTERS, response: '5xx' },
    })

    expect(screen.getByText('No deliveries match these filters')).toBeInTheDocument()
    expect(screen.queryByText('No deliveries found')).not.toBeInTheDocument()
  })

  it('lets several statuses be picked at once and applies them on Save', async () => {
    const user = userEvent.setup()
    const onFiltersChange = vi.fn()
    renderComponent({ onFiltersChange })

    await user.click(screen.getByRole('button', { name: 'Status' }))
    await user.click(screen.getByRole('checkbox', { name: 'Failure' }))
    await user.click(screen.getByRole('checkbox', { name: 'Pending' }))
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onFiltersChange).toHaveBeenCalledWith({
      ...DEFAULT_DELIVERY_FILTERS,
      status: ['failure', 'pending'],
    })
  })

  it('narrows the event list as you type in the event search', async () => {
    const user = userEvent.setup()
    renderComponent()

    await user.click(screen.getByRole('button', { name: 'Event' }))
    expect(screen.getByRole('checkbox', { name: 'v1.project.paused' })).toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('Search events'), 'restart')

    expect(screen.getByRole('checkbox', { name: 'v1.project.restarted' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'v1.project.paused' })).not.toBeInTheDocument()
  })

  it('clears the event search on Escape without discarding pending selections', async () => {
    const user = userEvent.setup()
    const onFiltersChange = vi.fn()
    renderComponent({ onFiltersChange })

    await user.click(screen.getByRole('button', { name: 'Event' }))
    await user.click(screen.getByRole('checkbox', { name: 'v1.project.paused' }))
    const search = screen.getByPlaceholderText('Search events')
    await user.click(search)
    await user.paste('restart')
    expect(screen.queryByRole('checkbox', { name: 'v1.project.paused' })).not.toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(search).toHaveFocus()
    expect(search).toHaveValue('')

    await user.keyboard('{Escape}')
    expect(search).not.toHaveFocus()
    expect(screen.getByRole('checkbox', { name: 'v1.project.paused' })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onFiltersChange).toHaveBeenCalledWith({
      ...DEFAULT_DELIVERY_FILTERS,
      eventType: ['v1.project.paused'],
    })
  })

  it('shows which page the deliveries are from', () => {
    renderComponent({ pageNumber: 3, hasPreviousPage: true })

    expect(screen.getByText('Page 3')).toBeInTheDocument()
  })

  it('disables both pagination buttons when there is no next or previous page', () => {
    renderComponent({ hasNextPage: false, hasPreviousPage: false })

    expect(screen.getByLabelText('Previous page')).toBeDisabled()
    expect(screen.getByLabelText('Next page')).toBeDisabled()
  })

  it('calls onNextPage and onPreviousPage from the pagination buttons', async () => {
    const user = userEvent.setup()
    const onNextPage = vi.fn()
    const onPreviousPage = vi.fn()

    renderComponent({ hasNextPage: true, hasPreviousPage: true, onNextPage, onPreviousPage })

    await user.click(screen.getByLabelText('Next page'))
    expect(onNextPage).toHaveBeenCalledTimes(1)

    await user.click(screen.getByLabelText('Previous page'))
    expect(onPreviousPage).toHaveBeenCalledTimes(1)
  })

  it('keeps the pagination controls when the current page has no deliveries', () => {
    renderComponent({ deliveries: [], hasNextPage: true })

    expect(screen.getByLabelText('Next page')).toBeEnabled()
  })

  it('shows five skeleton rows instead of the empty state while deliveries load', () => {
    const { container } = renderComponent({ deliveries: [], isLoadingDeliveries: true })

    // 5 skeleton rows in the table body plus 1 in the footer
    expect(container.querySelectorAll('.shimmering-loader')).toHaveLength(6)
    expect(screen.queryByText('No deliveries found')).not.toBeInTheDocument()
    expect(screen.queryByText(/^Page \d/)).not.toBeInTheDocument()
  })

  it('shows an error instead of the empty state when deliveries fail to load', () => {
    renderComponent({
      deliveries: [],
      deliveriesError: { message: 'Something went wrong' } as StudioError,
    })

    expect(screen.getByText(/Failed to retrieve deliveries/)).toBeInTheDocument()
    expect(screen.queryByText('No deliveries found')).not.toBeInTheDocument()
  })

  it('passes the project to the error so the support link is pre-filled', () => {
    renderComponent({
      deliveries: [],
      deliveriesError: { message: 'Something went wrong' } as StudioError,
      projectRef: 'abcdefghijklmnopqrst',
    })

    expect(screen.getByText('Failed to retrieve deliveries')).toHaveAttribute(
      'data-project-ref',
      'abcdefghijklmnopqrst'
    )
  })

  it('reloads the deliveries when "Try again" is clicked on the error', async () => {
    const user = userEvent.setup()
    const onRefetchDeliveries = vi.fn()

    renderComponent({
      deliveries: [],
      deliveriesError: { message: 'Something went wrong' } as StudioError,
      onRefetchDeliveries,
    })

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(onRefetchDeliveries).toHaveBeenCalledTimes(1)
  })

  it('does not offer "Try again" while there is no error', () => {
    renderComponent()

    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('warns that the rows may be out of date when a refresh fails, and offers Try again', async () => {
    const user = userEvent.setup()
    const onRefetchDeliveries = vi.fn()

    renderComponent({ hasRefreshError: true, onRefetchDeliveries })

    expect(screen.getByText('Unable to refresh deliveries')).toBeInTheDocument()
    expect(screen.getByText('Page 1')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRefetchDeliveries).toHaveBeenCalledTimes(1)
  })

  it('does not warn about out of date rows when nothing failed', () => {
    renderComponent()

    expect(screen.queryByText('Unable to refresh deliveries')).not.toBeInTheDocument()
  })

  it('turns Live on from the toolbar button', async () => {
    const user = userEvent.setup()
    const onLiveChange = vi.fn()

    renderComponent({ isLive: false, onLiveChange })

    expect(screen.getByRole('button', { name: 'Live' })).toHaveAttribute('aria-pressed', 'false')
    await user.click(screen.getByRole('button', { name: 'Live' }))
    expect(onLiveChange).toHaveBeenCalledWith(true)
  })

  it('turns Live off from the toolbar button when it is on', async () => {
    const user = userEvent.setup()
    const onLiveChange = vi.fn()

    renderComponent({ isLive: true, onLiveChange })

    expect(screen.getByRole('button', { name: 'Live' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Live' }))
    expect(onLiveChange).toHaveBeenCalledWith(false)
  })

  it('refreshes the deliveries from the Refresh button', async () => {
    const user = userEvent.setup()
    const onRefetchDeliveries = vi.fn()

    renderComponent({ onRefetchDeliveries })
    await user.click(screen.getByRole('button', { name: 'Refresh deliveries' }))

    expect(onRefetchDeliveries).toHaveBeenCalledTimes(1)
  })

  it('explains on hover that a failed delivery is retried automatically', async () => {
    const user = userEvent.setup()

    renderComponent()
    await user.hover(screen.getAllByText('failure')[0])

    expect(
      await screen.findAllByText(/Failed deliveries are usually retried automatically/)
    ).not.toHaveLength(0)
  })

  it('keeps showing deliveries when a refetch fails after they loaded', () => {
    renderComponent({ deliveriesError: { message: 'Something went wrong' } as StudioError })

    expect(screen.getByText('Page 1')).toBeInTheDocument()
    expect(screen.queryByText(/Failed to retrieve deliveries/)).not.toBeInTheDocument()
  })

  it('retries a failed delivery without opening the delivery row', async () => {
    const user = userEvent.setup()
    const onOpenDelivery = vi.fn()
    const onRetryDelivery = vi.fn()

    renderComponent({ onOpenDelivery, onRetryDelivery })

    await user.click(screen.getByLabelText('Retry org-delivery-2'))

    expect(onRetryDelivery).toHaveBeenCalledWith('org-delivery-2')
    expect(onOpenDelivery).not.toHaveBeenCalled()
  })

  it('does not open a pending delivery, but opens one that has finished', async () => {
    const user = userEvent.setup()
    const onOpenDelivery = vi.fn()
    const pending = createDelivery({
      id: 'pending-delivery',
      eventType: 'event.pending',
      status: 'pending',
    })
    const finished = createDelivery({
      id: 'failed-delivery',
      eventType: 'event.finished',
      status: 'failure',
    })

    renderComponent({ deliveries: [pending, finished], onOpenDelivery })

    await user.click(screen.getByText('event.pending'))
    expect(onOpenDelivery).not.toHaveBeenCalled()

    await user.click(screen.getByText('event.finished'))
    expect(onOpenDelivery).toHaveBeenCalledWith('failed-delivery')
  })

  it('does not open a pending delivery from the keyboard', async () => {
    const user = userEvent.setup()
    const onOpenDelivery = vi.fn()
    const pending = createDelivery({
      id: 'pending-delivery',
      eventType: 'event.pending',
      status: 'pending',
    })

    renderComponent({ deliveries: [pending], onOpenDelivery })

    screen.getByText('event.pending').closest('tr')?.focus()
    await user.keyboard('{Enter}')

    expect(onOpenDelivery).not.toHaveBeenCalled()
  })

  it('still lets a pending delivery be retried from its row', async () => {
    const user = userEvent.setup()
    const onRetryDelivery = vi.fn()
    const pending = createDelivery({
      id: 'pending-delivery',
      eventType: 'event.pending',
      status: 'pending',
    })

    renderComponent({ deliveries: [pending], onRetryDelivery })

    await user.click(screen.getByLabelText('Retry pending-delivery'))

    expect(onRetryDelivery).toHaveBeenCalledWith('pending-delivery')
  })

  it('shows a Test badge on deliveries sent as test events', () => {
    renderComponent({
      deliveries: [
        createDelivery({
          id: 'test-delivery',
          eventType: 'event.test',
          eventPayload: { is_test: true },
        }),
      ],
    })

    expect(screen.getByText('Test')).toBeInTheDocument()
  })

  it('does not show a Test badge on real deliveries', () => {
    renderComponent({
      deliveries: [
        createDelivery({ id: 'real-delivery', eventType: 'event.real', eventPayload: {} }),
        createDelivery({
          id: 'explicit-false',
          eventType: 'event.false',
          eventPayload: { is_test: false },
        }),
      ],
    })

    expect(screen.queryByText('Test')).not.toBeInTheDocument()
  })

  it('renders a zero response code instead of the placeholder', () => {
    renderComponent({
      deliveries: [{ ...allDeliveries[0], id: 'org-delivery-zero', responseCode: 0 }],
    })

    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.queryByText('–')).not.toBeInTheDocument()
  })
})
