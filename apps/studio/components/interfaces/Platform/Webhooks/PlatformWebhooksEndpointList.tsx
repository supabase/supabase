import { useNavigate } from '@tanstack/react-router'
import {
  ChevronRightIcon,
  EyeIcon,
  MoreVerticalIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  WebhookIcon,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableHeadSort,
  TableRow,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import type { WebhookEndpoint } from './PlatformWebhooks.types'
import { Shortcut } from '@/components/ui/Shortcut'
import { onSearchInputEscape } from '@/lib/keyboard'
import { createNavigationHandler } from '@/lib/navigation'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

interface PlatformWebhooksEndpointListProps {
  filteredEndpoints: WebhookEndpoint[]
  hasEndpoints: boolean
  search: string
  webhooksHref: string
  onCreateEndpoint: () => void
  onDeleteEndpoint: (endpointId: string) => void
  onSearchChange: (value: string) => void
  onViewEndpoint: (endpointId: string) => void
}

export const PlatformWebhooksEndpointList = ({
  filteredEndpoints,
  hasEndpoints,
  search,
  webhooksHref,
  onCreateEndpoint,
  onDeleteEndpoint,
  onSearchChange,
  onViewEndpoint,
}: PlatformWebhooksEndpointListProps) => {
  const navigate = useNavigate()
  const searchInputRef = useRef<HTMLInputElement>(null)

  useShortcut(SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH, () => searchInputRef.current?.focus(), {
    label: 'Search endpoints',
  })

  const formatEventCount = (eventTypes: string[]) => {
    if (eventTypes.includes('*')) return 'All events'
    if (eventTypes.length === 1) return '1 event'
    return `${eventTypes.length} events`
  }
  const [sort, setSort] = useState<'status:asc' | 'status:desc' | 'created:asc' | 'created:desc'>(
    'created:desc'
  )

  const [sortColumn, sortDirection] = sort.split(':') as ['status' | 'created', 'asc' | 'desc']

  const getAriaSort = (column: 'status' | 'created') => {
    if (sortColumn !== column) return 'none'
    return sortDirection === 'asc' ? 'ascending' : 'descending'
  }

  const handleSortChange = (column: 'status' | 'created') => {
    if (sortColumn !== column) {
      setSort(`${column}:asc`)
      return
    }

    setSort(`${column}:${sortDirection === 'asc' ? 'desc' : 'asc'}`)
  }

  const sortedEndpoints = useMemo(() => {
    const items = [...filteredEndpoints]

    items.sort((a, b) => {
      if (sortColumn === 'status') {
        const statusA = a.enabled ? 'enabled' : 'disabled'
        const statusB = b.enabled ? 'enabled' : 'disabled'
        const comparison = statusA.localeCompare(statusB)

        if (comparison !== 0) return sortDirection === 'asc' ? comparison : -comparison
      }

      const createdComparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      return sortDirection === 'asc' ? createdComparison : -createdComparison
    })

    return items
  }, [filteredEndpoints, sortColumn, sortDirection])

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Endpoints</PageSectionTitle>
        </PageSectionSummary>
      </PageSectionMeta>

      <PageSectionContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-x-2">
          <Input
            ref={searchInputRef}
            placeholder="Search endpoints"
            size="tiny"
            icon={<SearchIcon />}
            value={search}
            className="w-full lg:w-52"
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={onSearchInputEscape(search, onSearchChange)}
          />

          <Shortcut
            id={SHORTCUT_IDS.LIST_PAGE_NEW_ITEM}
            label="Add endpoint"
            onTrigger={onCreateEndpoint}
          >
            <Button variant="primary" icon={<PlusIcon />} onClick={onCreateEndpoint}>
              Add endpoint
            </Button>
          </Shortcut>
        </div>

        {filteredEndpoints.length === 0 ? (
          <EmptyStatePresentational
            icon={WebhookIcon}
            title={hasEndpoints ? 'No matching endpoints' : 'No endpoints yet'}
            description={
              hasEndpoints
                ? 'Try a different search.'
                : 'Add a URL and choose which events to send to it.'
            }
          />
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead aria-sort={getAriaSort('status')}>
                    <TableHeadSort
                      column="status"
                      currentSort={sort}
                      onSortChange={handleSortChange}
                    >
                      Status
                    </TableHeadSort>
                  </TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Events</TableHead>
                  <TableHead aria-sort={getAriaSort('created')}>
                    <TableHeadSort
                      column="created"
                      currentSort={sort}
                      onSortChange={handleSortChange}
                    >
                      Created
                    </TableHeadSort>
                  </TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedEndpoints.map((endpoint) => {
                  return (
                    <TableRow
                      key={endpoint.id}
                      className="relative cursor-pointer focus-inset"
                      onClick={createNavigationHandler(
                        `${webhooksHref}/${encodeURIComponent(endpoint.id)}`,
                        navigate
                      )}
                      onAuxClick={createNavigationHandler(
                        `${webhooksHref}/${encodeURIComponent(endpoint.id)}`,
                        navigate
                      )}
                      onKeyDown={createNavigationHandler(
                        `${webhooksHref}/${encodeURIComponent(endpoint.id)}`,
                        navigate
                      )}
                      tabIndex={0}
                    >
                      <TableCell>
                        <Badge variant={endpoint.enabled ? 'success' : 'default'}>
                          {endpoint.enabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[420px]">
                        <p className="truncate">{endpoint.url}</p>
                      </TableCell>
                      <TableCell className="max-w-[280px] truncate">
                        {formatEventCount(endpoint.eventTypes)}
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <TimestampInfo className="text-sm" utcTimestamp={endpoint.createdAt} />
                        <p className="text-xs text-foreground-lighter mt-0.5 truncate">
                          by {endpoint.createdBy}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <div
                          className="flex justify-end items-center h-full gap-3"
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button icon={<MoreVerticalIcon />} className="w-7 hit-area-2" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent side="bottom" align="end" className="w-40">
                              <DropdownMenuItem
                                className="gap-x-2"
                                onClick={() => {
                                  onViewEndpoint(endpoint.id)
                                }}
                              >
                                <EyeIcon size={14} />
                                <span>View details</span>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                className="gap-x-2"
                                onClick={() => onDeleteEndpoint(endpoint.id)}
                              >
                                <Trash2Icon size={14} />
                                <span>Remove endpoint</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <ChevronRightIcon
                            aria-hidden={true}
                            size={14}
                            className="text-foreground-muted/60"
                          />
                          <button tabIndex={-1} className="sr-only">
                            Go to endpoint details
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>
        )}
      </PageSectionContent>
    </PageSection>
  )
}
