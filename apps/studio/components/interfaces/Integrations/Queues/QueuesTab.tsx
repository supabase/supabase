import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { RefreshCwIcon, SearchIcon, XIcon } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import DataGrid, { Row } from 'react-data-grid'
import { Button, cn, LoadingLine, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { Input } from 'ui-patterns/DataInputs/Input'
import { PageSection } from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { ConstrainedIntegrationTabScaffold } from '../ConstrainedIntegrationTabScaffold'
import { useIntegrationDetail } from '../Landing/useIntegrationDetail'
import { CreateQueueSheet } from './CreateQueueSheet'
import { formatQueueColumns, prepareQueuesForDataGrid } from './Queues.utils'
import { AlertError } from '@/components/ui/AlertError'
import { useQueuesQuery } from '@/data/database-queues/database-queues-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { onSearchInputEscape } from '@/lib/keyboard'
import { navigateToUrl } from '@/lib/navigation'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const integrationDetailRouteApi = getRouteApi('/project/$ref/integrations/$id/$pageId/')

export const QueuesTab = () => {
  const navigate = useNavigate()
  const ref = integrationDetailRouteApi.useParams({ select: (p) => p.ref })
  const { data: project } = useSelectedProjectQuery()

  const { isInstalled } = useIntegrationDetail()
  const updateSearch = useUpdateSearch('/project/$ref/integrations/$id/$pageId/')

  const { searchQuery, createQueueSheetShown } = integrationDetailRouteApi.useSearch({
    select: (s) => ({
      searchQuery: s.search ?? '',
      createQueueSheetShown: s.new ?? false,
    }),
    structuralSharing: true,
  })
  const [search, setSearch] = useState(searchQuery)

  const searchInputRef = useRef<HTMLInputElement>(null)

  const clearSearch = () => {
    setSearch('')
    void updateSearch({ search: undefined })
  }

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search queues' }
  )
  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, clearSearch)
  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_NEW_ITEM,
    () => void updateSearch({ new: true }, { replace: false }),
    { label: 'Create queue' }
  )

  const {
    data: queues,
    error,
    isPending: isLoading,
    isError,
    isRefetching,
    refetch,
  } = useQueuesQuery(
    {
      projectRef: project?.ref,
      connectionString: project?.connectionString,
    },
    { enabled: isInstalled }
  )

  // Filter queues based on search query
  const filteredQueues = useMemo(() => {
    if (!queues) return []
    if (!searchQuery) return queues
    return queues.filter((queue) =>
      queue.queue_name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [queues, searchQuery])

  // Prepare queues for DataGrid
  const queueData = useMemo(() => prepareQueuesForDataGrid(filteredQueues), [filteredQueues])

  // Get columns configuration
  const columns = useMemo(() => formatQueueColumns(), [])

  if (!isInstalled) {
    return (
      <div className="mx-auto w-full max-w-6xl px-6 xl:px-10">
        <ConstrainedIntegrationTabScaffold>
          <PageSection className="py-0">
            <Admonition type="default" description="Queues is not installed." />
          </PageSection>
        </ConstrainedIntegrationTabScaffold>
      </div>
    )
  }

  return (
    <>
      <div className="h-full w-full space-y-4">
        <div className="h-full w-full flex flex-col relative">
          <div className="bg-surface-200 py-3 px-10 flex items-center justify-between flex-wrap">
            <Input
              ref={searchInputRef}
              size="tiny"
              className="w-52"
              placeholder="Search for a queue"
              icon={<SearchIcon />}
              value={search ?? ''}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                onSearchInputEscape(search ?? '', clearSearch)(e)
                if (e.code === 'Enter' || e.code === 'NumpadEnter') {
                  const trimmed = search.trim()
                  void updateSearch({ search: trimmed.length > 0 ? trimmed : undefined })
                }
              }}
              actions={[
                search && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        key="clear"
                        size="tiny"
                        variant="text"
                        icon={<XIcon />}
                        onClick={clearSearch}
                        className="p-0 h-5 w-5"
                        aria-label="Clear search"
                        // Tooltip repeats the label; screen readers would read it twice
                        aria-describedby={undefined}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Clear search</TooltipContent>
                  </Tooltip>
                ),
              ]}
            />

            <div className="flex items-center gap-x-2">
              <Button icon={<RefreshCwIcon />} loading={isRefetching} onClick={() => refetch()}>
                Refresh
              </Button>
              <Button
                variant="primary"
                onClick={() => void updateSearch({ new: true }, { replace: false })}
              >
                Create queue
              </Button>
            </div>
          </div>

          <LoadingLine loading={isLoading || isRefetching} />

          <DataGrid
            className="grow border-t-0! border-b-0!"
            rowHeight={44}
            headerRowHeight={36}
            columns={columns}
            rows={queueData}
            rowKeyGetter={(row) => row.id}
            rowClass={() => {
              return cn(
                'cursor-pointer',
                '[&>.rdg-cell]:border-box [&>.rdg-cell]:outline-hidden [&>.rdg-cell]:shadow-none',
                '[&>.rdg-cell:first-child>div]:ml-8'
              )
            }}
            renderers={{
              renderRow(_, props) {
                return (
                  <Row
                    key={props.row.queue_name}
                    {...props}
                    onClick={() => {
                      const { queue_name } = props.row
                      const url = `/project/${ref}/integrations/queues/queues/${queue_name}`
                      navigateToUrl(navigate, url)
                    }}
                  />
                )
              },
            }}
          />

          {/* Render 0 rows state outside of the grid */}
          {queueData.length === 0 ? (
            isLoading ? (
              <div className="absolute top-28 px-10 w-full">
                <GenericSkeletonLoader />
              </div>
            ) : isError ? (
              <div className="absolute top-28 px-10 flex flex-col items-center justify-center w-full">
                <AlertError subject="Failed to retrieve database queues" error={error} />
              </div>
            ) : (
              <div className="absolute top-32 px-6 w-full">
                <div className="text-center text-sm flex flex-col gap-y-1">
                  <p className="text-foreground">
                    {!!searchQuery ? 'No queues found' : 'No queues created yet'}
                  </p>
                  <p className="text-foreground-light">
                    {!!searchQuery
                      ? 'There are currently no queues based on the search applied'
                      : 'There are currently no queues created yet in your project'}
                  </p>
                </div>
              </div>
            )
          ) : null}

          <div className="flex justify-between min-h-9 h-9 overflow-hidden items-center px-6 w-full border-t text-xs text-foreground-light">
            {`Total: ${queueData.length} queues`}
          </div>
        </div>
      </div>

      <CreateQueueSheet
        visible={createQueueSheetShown}
        onClose={() => void updateSearch({ new: undefined }, { replace: false })}
      />
    </>
  )
}
