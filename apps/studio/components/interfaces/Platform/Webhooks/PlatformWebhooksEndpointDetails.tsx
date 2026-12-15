import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  RefreshCwIcon,
  RotateCcwIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  cn,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { DELIVERIES_PAGE_SIZE } from './PlatformWebhooks.constants'
import type { WebhookDelivery, WebhookEndpoint } from './PlatformWebhooks.types'
import { isTestDelivery } from './PlatformWebhooks.utils'
import { PlatformWebhooksDeliveryFilters } from './PlatformWebhooksDeliveryFilters'
import {
  hasActiveDeliveryFilters,
  type DeliveryEventTypeFilter,
  type DeliveryFilters,
} from './PlatformWebhooksDeliveryFilters.utils'
import { formatDeliveryStatus, statusBadgeVariant } from './PlatformWebhooksView.utils'
import { getStatusLevel } from '@/components/interfaces/UnifiedLogs/UnifiedLogs.utils'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DataTableColumnStatusCode } from '@/components/ui/DataTable/DataTableColumn/DataTableColumnStatusCode'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import type { StudioError } from '@/lib/errors/studio-errors'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

interface DetailItemProps {
  label: string
  children: ReactNode
  ddClassName?: string
}

const DetailItem = ({ label, children, ddClassName = 'text-sm' }: DetailItemProps) => (
  <div className="space-y-1">
    <dt className="text-sm text-foreground-lighter">{label}</dt>
    <dd className={ddClassName}>{children}</dd>
  </div>
)

interface PlatformWebhooksEndpointDetailsProps {
  deliveries: WebhookDelivery[]
  deliveriesError: StudioError | null
  eventTypeOptions: DeliveryEventTypeFilter[]
  filters: DeliveryFilters
  hasNextPage: boolean
  hasPreviousPage: boolean
  hasRefreshError: boolean
  isLive: boolean
  isLoadingDeliveries: boolean
  isRefetchingDeliveries: boolean
  // 1-based. The API pages by cursor and sends no total, so only the current page can be shown
  pageNumber: number
  orgSlug?: string
  projectRef?: string
  selectedEndpoint: WebhookEndpoint
  onCopyUrl: () => void
  onFiltersChange: (filters: DeliveryFilters) => void
  onLiveChange: (isLive: boolean) => void
  onRefetchDeliveries: () => void
  onNextPage: () => void
  onPreviousPage: () => void
  onOpenDelivery: (deliveryId: string) => void
  onRetryDelivery: (deliveryId: string) => void
}

const DELIVERY_ACTIONS_COLUMN_ID = 'actions'

const DELIVERY_COLUMNS: ColumnDef<WebhookDelivery>[] = [
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const badge = (
        <Badge variant={statusBadgeVariant[row.original.status]}>
          {formatDeliveryStatus(row.original.status)}
        </Badge>
      )
      if (row.original.status !== 'failure') return badge

      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span>{badge}</span>
          </TooltipTrigger>
          <TooltipContent side="top">
            Failed deliveries are usually retried automatically with increasing delays.
          </TooltipContent>
        </Tooltip>
      )
    },
  },
  {
    accessorKey: 'eventType',
    header: 'Event',
    cell: ({ row }) => (
      <div className="flex items-center gap-x-2">
        <code className="text-xs">{row.original.eventType}</code>
        {isTestDelivery(row.original) && <Badge variant="success">Test</Badge>}
      </div>
    ),
  },
  {
    accessorKey: 'responseCode',
    header: 'Response',
    cell: ({ row }) =>
      row.original.responseCode ? (
        <DataTableColumnStatusCode
          value={row.original.responseCode}
          level={getStatusLevel(row.original.responseCode)}
          className="text-xs"
        />
      ) : (
        <span className="text-xs text-foreground-muted">No response</span>
      ),
  },
  {
    accessorKey: 'attemptAt',
    header: 'Attempted',
    cell: ({ row }) => (
      <TimestampInfo
        className="text-sm text-foreground-lighter"
        utcTimestamp={row.original.attemptAt}
      />
    ),
  },
  {
    id: DELIVERY_ACTIONS_COLUMN_ID,
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row, table }) => {
      const { onRetryDelivery } = table.options.meta as {
        onRetryDelivery: (deliveryId: string) => void
      }

      return (
        <div className="flex h-full items-center justify-end">
          {row.original.status !== 'success' ? (
            <ButtonTooltip
              size="tiny"
              className="w-7 shrink-0 hit-area-2"
              icon={<RotateCcwIcon />}
              aria-label={`Retry ${row.original.id}`}
              tooltip={{ content: { side: 'top', text: 'Retry' } }}
              onClick={(event) => {
                event.stopPropagation()
                onRetryDelivery(row.original.id)
              }}
              onKeyDown={(event) => event.stopPropagation()}
            />
          ) : (
            <Button
              size="tiny"
              className="w-7 shrink-0 hit-area-2 invisible pointer-events-none"
              icon={<RotateCcwIcon />}
              aria-hidden
              tabIndex={-1}
            />
          )}
        </div>
      )
    },
  },
]

export const PlatformWebhooksEndpointDetails = ({
  deliveries,
  deliveriesError,
  eventTypeOptions,
  filters,
  hasNextPage,
  hasPreviousPage,
  hasRefreshError,
  isLive,
  isLoadingDeliveries,
  isRefetchingDeliveries,
  pageNumber,
  orgSlug,
  projectRef,
  selectedEndpoint,
  onCopyUrl,
  onFiltersChange,
  onLiveChange,
  onRefetchDeliveries,
  onNextPage,
  onPreviousPage,
  onOpenDelivery,
  onRetryDelivery,
}: PlatformWebhooksEndpointDetailsProps) => {
  const hasCustomHeaders = selectedEndpoint.customHeaders.length > 0
  const hasDescription = selectedEndpoint.description.trim().length > 0

  const table = useReactTable({
    data: deliveries,
    columns: DELIVERY_COLUMNS,
    meta: { onRetryDelivery },
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  })

  const deliveryRows = table.getRowModel().rows
  const areFiltersActive = hasActiveDeliveryFilters(filters)

  const tryAgainButton = (
    <Button loading={isRefetchingDeliveries} onClick={onRefetchDeliveries}>
      Try again
    </Button>
  )

  return (
    <>
      <PageSection>
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Overview</PageSectionTitle>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent>
          <Card className="overflow-hidden">
            <CardContent className="pb-5">
              <dl className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
                <DetailItem label="URL" ddClassName="flex items-start gap-2 text-sm">
                  <span className="break-all">{selectedEndpoint.url}</span>
                  <ShortcutTooltip
                    shortcutId={SHORTCUT_IDS.PLATFORM_WEBHOOKS_COPY_ENDPOINT_URL}
                    label="Copy endpoint URL"
                  >
                    <Button
                      variant="text"
                      size="tiny"
                      className="mt-0.5 shrink-0 h-5 w-5 p-0"
                      icon={<CopyIcon size={12} />}
                      aria-label="Copy endpoint URL"
                      onClick={onCopyUrl}
                    />
                  </ShortcutTooltip>
                </DetailItem>

                {hasDescription && (
                  <DetailItem label="Description">{selectedEndpoint.description}</DetailItem>
                )}

                <DetailItem label="Event types" ddClassName="flex flex-wrap gap-2">
                  {(selectedEndpoint.eventTypes.includes('*')
                    ? ['All events (*)']
                    : selectedEndpoint.eventTypes
                  ).map((eventType) => (
                    <code key={eventType} className="rounded-md border px-3 py-1.5 text-2xs">
                      {eventType}
                    </code>
                  ))}
                </DetailItem>

                {hasCustomHeaders && (
                  <DetailItem label="Custom headers">
                    <div className="rounded-md border divide-y divide-border">
                      {selectedEndpoint.customHeaders.map((header) => (
                        <div
                          key={header.id}
                          data-code-style="plain"
                          className="px-2 py-2 font-mono font-medium text-xs flex items-center gap-2 flex-wrap"
                        >
                          <code className="text-code_block-4">{header.key}:</code>
                          <code>{header.value}</code>
                        </div>
                      ))}
                    </div>
                  </DetailItem>
                )}

                <DetailItem label="Created by">{selectedEndpoint.createdBy}</DetailItem>

                <DetailItem label="Created at">
                  <TimestampInfo className="text-sm" utcTimestamp={selectedEndpoint.createdAt} />
                </DetailItem>
              </dl>
            </CardContent>
          </Card>
        </PageSectionContent>
      </PageSection>

      <PageSection>
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Deliveries</PageSectionTitle>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PlatformWebhooksDeliveryFilters
              eventTypes={eventTypeOptions}
              filters={filters}
              onFiltersChange={onFiltersChange}
            />
            <div className="flex items-center gap-2">
              <ButtonTooltip
                size="tiny"
                variant={isLive ? 'primary' : 'default'}
                aria-pressed={isLive}
                icon={
                  <span
                    className={cn(
                      'size-2 rounded-full',
                      isLive ? 'bg-brand-400 animate-pulse' : 'bg-foreground-muted'
                    )}
                  />
                }
                tooltip={{
                  content: {
                    side: 'top',
                    text: isLive ? 'Stop refreshing automatically' : 'Refresh automatically',
                  },
                }}
                onClick={() => onLiveChange(!isLive)}
              >
                Live
              </ButtonTooltip>
              <ButtonTooltip
                size="tiny"
                className="w-7"
                icon={<RefreshCwIcon />}
                loading={isRefetchingDeliveries}
                aria-label="Refresh deliveries"
                tooltip={{ content: { side: 'top', text: 'Refresh' } }}
                onClick={onRefetchDeliveries}
              />
            </div>
          </div>
          {hasRefreshError && (
            <Admonition
              type="warning"
              layout="responsive"
              title="Unable to refresh deliveries"
              description="These deliveries may be out of date."
              actions={tryAgainButton}
            />
          )}
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead
                          key={header.id}
                          className={header.column.id === DELIVERY_ACTIONS_COLUMN_ID ? 'w-1' : ''}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {isLoadingDeliveries ? (
                  Array.from({ length: DELIVERIES_PAGE_SIZE }, (_, index) => (
                    <TableRow key={`loading-${index}`} className="[&>td]:hover:bg-inherit">
                      <TableCell colSpan={DELIVERY_COLUMNS.length}>
                        <ShimmeringLoader />
                      </TableCell>
                    </TableRow>
                  ))
                ) : deliveryRows.length > 0 ? (
                  deliveryRows.map((row) => {
                    // A pending delivery has no result yet, so there is nothing to show in the sheet
                    const canOpen = row.original.status !== 'pending'
                    return (
                      <TableRow
                        key={row.id}
                        className={canOpen ? 'cursor-pointer focus-inset' : 'focus-inset'}
                        aria-disabled={!canOpen || undefined}
                        onClick={() => canOpen && onOpenDelivery(row.original.id)}
                        onKeyDown={(event) => {
                          if (canOpen && (event.key === 'Enter' || event.key === ' ')) {
                            event.preventDefault()
                            onOpenDelivery(row.original.id)
                          }
                        }}
                        tabIndex={0}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={
                              cell.column.id === DELIVERY_ACTIONS_COLUMN_ID ? 'w-1 text-right' : ''
                            }
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    )
                  })
                ) : deliveriesError ? (
                  <TableRow className="[&>td]:hover:bg-inherit">
                    <TableCell
                      colSpan={DELIVERY_COLUMNS.length}
                      className="p-0! rounded-b! overflow-hidden"
                    >
                      <AlertError
                        className="border-0 rounded-none"
                        error={deliveriesError}
                        orgSlug={orgSlug}
                        projectRef={projectRef}
                        subject="Failed to retrieve deliveries"
                        additionalActions={tryAgainButton}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow className="[&>td]:hover:bg-inherit">
                    <TableCell colSpan={DELIVERY_COLUMNS.length}>
                      <p className="text-sm text-foreground">
                        {areFiltersActive
                          ? 'No deliveries match these filters'
                          : 'No deliveries found'}
                      </p>
                      <p className="text-sm text-foreground-lighter">
                        {areFiltersActive
                          ? 'Try a different status, response, or time range.'
                          : 'Webhook attempts will show up here once this endpoint receives events.'}
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            {(isLoadingDeliveries || deliveryRows.length > 0 || hasNextPage || hasPreviousPage) && (
              <CardFooter className="border-t p-4 flex items-center justify-between">
                {isLoadingDeliveries ? (
                  <ShimmeringLoader className="w-28" />
                ) : (
                  <p className="text-foreground-muted text-sm">{`Page ${pageNumber}`}</p>
                )}
                <div className="flex items-center gap-x-2" aria-label="Pagination">
                  <Button
                    icon={<ChevronLeftIcon />}
                    className="w-7 hit-area-2"
                    aria-label="Previous page"
                    size="tiny"
                    disabled={!hasPreviousPage}
                    onClick={onPreviousPage}
                  />
                  <Button
                    icon={<ChevronRightIcon />}
                    className="w-7 hit-area-2"
                    aria-label="Next page"
                    size="tiny"
                    disabled={!hasNextPage}
                    onClick={onNextPage}
                  />
                </div>
              </CardFooter>
            )}
          </Card>
        </PageSectionContent>
      </PageSection>
    </>
  )
}
