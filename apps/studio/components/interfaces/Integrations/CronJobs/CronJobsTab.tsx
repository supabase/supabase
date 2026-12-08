import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { Loader2Icon } from 'lucide-react'
import { MouseEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { DataGridHandle } from 'react-data-grid'
import { toast } from 'sonner'
import { LoadingLine } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { PageSection } from 'ui-patterns/PageSection'

import { ConstrainedIntegrationTabScaffold } from '../ConstrainedIntegrationTabScaffold'
import { useIntegrationDetail } from '../Landing/useIntegrationDetail'
import { formatCronJobColumns } from './CronJobs.utils'
import { CronJobRunDetailsOverflowNotice } from './CronJobsTab.CleanupNotice'
import { CronJobsTabDataGrid } from './CronJobsTab.DataGrid'
import { CronJobsTabHeader } from './CronJobsTab.Header'
import { useCronJobsData } from './CronJobsTab.useCronJobsData'
import { DeleteCronJob } from './DeleteCronJob'
import { CreateCronJobSheet } from '@/components/interfaces/Integrations/CronJobs/CreateCronJobSheet/CreateCronJobSheet'
import { CronJob } from '@/data/database-cron-jobs/database-cron-jobs-infinite-query'
import { useInfiniteScroll } from '@/hooks/misc/useInfiniteScroll'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { cleanPointerEventsNoneOnBody } from '@/lib/helpers'
import { createNavigationHandler } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const EMPTY_CRON_JOB = { jobname: '', schedule: '', active: true, command: '' }
const integrationDetailRouteApi = getRouteApi('/project/$ref/integrations/$id/$pageId/')

export const CronjobsTab = () => {
  const navigate = useNavigate()
  const ref = integrationDetailRouteApi.useParams({ select: (p) => p.ref })
  const { data: project } = useSelectedProjectQuery()
  const track = useTrack()

  const { isInstalled } = useIntegrationDetail()
  const updateSearch = useUpdateSearch('/project/$ref/integrations/$id/$pageId/')

  const { searchQuery, createCronJobSheetShown, cronJobIdForEditing } =
    integrationDetailRouteApi.useSearch({
      select: (s) => ({
        searchQuery: s.search ?? '',
        createCronJobSheetShown: s.new ?? false,
        cronJobIdForEditing: s.edit ?? null,
      }),
      structuralSharing: true,
    })

  const [search, setSearch] = useState(searchQuery)

  const handleSearchSubmit = () => {
    const trimmed = search.trim()
    void updateSearch({ search: trimmed.length > 0 ? trimmed : undefined })
  }
  const handleClearSearch = () => {
    setSearch('')
    void updateSearch({ search: undefined })
  }

  const { grid, count } = useCronJobsData({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    searchQuery,
    enabled: isInstalled,
  })

  const cronJobForEditing = grid.rows.find((j) => j.jobid.toString() === cronJobIdForEditing)

  const columns = useMemo(
    () =>
      formatCronJobColumns({
        onSelectEdit: (job: CronJob) => {
          track('cron_job_update_clicked')
          void updateSearch({ edit: job.jobid.toString() })
        },
        onSelectDelete: (job: CronJob) => {
          track('cron_job_delete_clicked')
          void updateSearch({ delete: job.jobid.toString() })
        },
      }),
    [track, updateSearch]
  )

  const gridRef = useRef<DataGridHandle>(null)
  const handleScroll = useInfiniteScroll({
    isLoading: grid.isLoading,
    isFetchingNextPage: grid.isFetchingNextPage,
    isRefetching: grid.isRefetching,
    isError: !!grid.error,
    hasNextPage: grid.hasNextPage,
    fetchNextPage: grid.fetchNextPage,
    containerRef: gridRef,
    rowCount: grid.rows.length,
  })

  const onOpenCreateJobSheet = () => {
    track('cron_job_create_clicked')
    void updateSearch({ new: true })
  }

  const searchInputRef = useRef<HTMLInputElement>(null)

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search cron jobs' }
  )
  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, handleClearSearch)
  useShortcut(SHORTCUT_IDS.LIST_PAGE_NEW_ITEM, onOpenCreateJobSheet, { label: 'Create cron job' })

  // Row click handler
  const handleRowClick = (row: CronJob, event: MouseEvent<HTMLDivElement>) => {
    const { jobid, jobname } = row
    const url = `/project/${ref}/integrations/cron/jobs/${jobid}?child-label=${encodeURIComponent(
      jobname || `Job #${jobid}`
    )}`

    track('cron_job_history_clicked')

    createNavigationHandler(url, navigate)(event)
  }

  const onClose = () => {
    void updateSearch({ edit: undefined, new: undefined })
    cleanPointerEventsNoneOnBody(500)
  }

  useEffect(() => {
    if (grid.isSuccess && !!cronJobIdForEditing && !cronJobForEditing) {
      toast('Cron job not found')
      void updateSearch({ edit: undefined })
    }
  }, [cronJobForEditing, cronJobIdForEditing, grid.isSuccess, updateSearch])

  if (!isInstalled) {
    return (
      <div className="mx-auto w-full max-w-6xl px-6 xl:px-10">
        <ConstrainedIntegrationTabScaffold>
          <PageSection className="py-0">
            <Admonition type="default" description="Cron is not installed." />
          </PageSection>
        </ConstrainedIntegrationTabScaffold>
      </div>
    )
  }

  return (
    <>
      <div className="h-full w-full space-y-4">
        <div className="h-full w-full flex flex-col relative">
          <CronJobsTabHeader
            search={search}
            isRefreshing={grid.isRefetching && !grid.isFetchingNextPage}
            searchInputRef={searchInputRef}
            onSearchChange={setSearch}
            onSearchSubmit={handleSearchSubmit}
            onClearSearch={handleClearSearch}
            onRefresh={grid.refetch}
            onCreateJob={onOpenCreateJobSheet}
          />
          <LoadingLine loading={grid.isLoading || grid.isRefetching || grid.isFetchingNextPage} />
          {grid.isMinimal && (
            <CronJobRunDetailsOverflowNotice
              queryCost={grid.queryCost}
              refetchJobs={grid.refetch}
            />
          )}
          <CronJobsTabDataGrid
            gridRef={gridRef}
            columns={columns}
            rows={grid.rows}
            isLoading={grid.isLoading}
            error={grid.error}
            searchQuery={searchQuery}
            onScroll={handleScroll}
            onRowClick={handleRowClick}
          />
          <CronJobsFooter count={count} />
        </div>
      </div>

      <DeleteCronJob />

      <CreateCronJobSheet
        open={!!createCronJobSheetShown || !!cronJobForEditing}
        selectedCronJob={cronJobForEditing ?? EMPTY_CRON_JOB}
        onClose={onClose}
      />
    </>
  )
}

// Footer component for displaying job count
interface CronJobsFooterProps {
  count: {
    value: number | undefined
    isEstimate: boolean
    isLoading: boolean
  }
}

const CronJobsFooter = ({ count }: CronJobsFooterProps) => (
  <div className="flex justify-between min-h-9 h-9 overflow-hidden items-center px-6 w-full border-t text-xs text-foreground-light">
    {count.isLoading ? (
      <span className="flex items-center gap-2">
        <Loader2Icon size={14} className="animate-spin" /> Loading...
      </span>
    ) : (
      `Total: ${count.value ?? 0} jobs${count.isEstimate ? ' (estimate)' : ''}`
    )}
  </div>
)
