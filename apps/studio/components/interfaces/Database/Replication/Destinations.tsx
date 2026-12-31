import { cn } from '@graphiql/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getRouteApi, Link, linkOptions, useNavigate } from '@tanstack/react-router'
import { useFeatureFlags } from 'common'
import { MoreVerticalIcon, PlusIcon, SearchIcon, WorkflowIcon } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  LoadingLine,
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
import { GenericTableLoader } from 'ui-patterns/ShimmeringLoader'

import { DestinationPanel } from './DestinationPanel/DestinationPanel'
import { DestinationType } from './DestinationPanel/DestinationPanel.types'
import { DestinationRow } from './DestinationRow'
import { getWarningMessage } from './Destinations.utils'
import { DisablePipelinesDialog } from './DisablePipelinesDialog'
import { EnablePipelinesModal } from './EnablePipelinesCallout'
import { useUrlReplicationClusterId } from './PipelineClusterScope'
import {
  useIsPipelinesBigQueryEnabled,
  useIsPipelinesClickHouseEnabled,
  useIsPipelinesDuckLakeEnabled,
  useIsPipelinesSnowflakeEnabled,
} from './useIsPipelinesEnabled'
import { usePipelineList } from './usePipelineList'
import { useRedirectLegacyReadReplicaDestination } from './useRedirectLegacyReadReplicaDestination'
import { useReplicationClusters } from './useReplicationClusters'
import { usePipelineCreationPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { Shortcut } from '@/components/ui/Shortcut'
import { TableRowNoResults } from '@/components/ui/TableRowNoResults'
import { replicationClustersQueryOptions } from '@/data/replication/clusters-query'
import { replicationKeys } from '@/data/replication/keys'
import { checkLocalPipelinesNotSetUp } from '@/data/replication/utils'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useUrlSearchInput } from '@/hooks/misc/useUrlSearchInput'
import { IS_PLATFORM } from '@/lib/constants'
import { getErrorMessage } from '@/lib/get-error-message'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

type DestinationSortColumn = 'name' | 'status'
type DestinationSort = `${DestinationSortColumn}:${'asc' | 'desc'}`

const pipelinesIndexRoute = getRouteApi('/project/$ref/database/pipelines/')
const { useQueryState, useSetQueryState } = createQueryHooks(pipelinesIndexRoute.id)

export const Destinations = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const projectRef = useProjectRef()
  const setDestinationType = useSetQueryState('destinationType', { history: 'push' })
  const { isEnabled: isWizardEnabled, isLoading: isPreviewLoading } = usePipelineCreationPreview()

  const bigQuery = useIsPipelinesBigQueryEnabled()
  const duckLake = useIsPipelinesDuckLakeEnabled()
  const snowflake = useIsPipelinesSnowflakeEnabled()
  const clickHouse = useIsPipelinesClickHouseEnabled()
  const hasWizardDestination = bigQuery || duckLake || snowflake || clickHouse

  const { hasLoaded: hasFlagsLoaded } = useFeatureFlags()
  const isCreationGateLoading = isPreviewLoading || (IS_PLATFORM && !hasFlagsLoaded)
  const { data: organization } = useSelectedOrganizationQuery()

  useRedirectLegacyReadReplicaDestination()

  const [filterString = '', setSearch] = useQueryState('search')
  const setFilterString = useCallback(
    (value: string) => void setSearch(value || undefined),
    [setSearch]
  )
  const [searchInput, setSearchInput] = useUrlSearchInput(filterString, setFilterString)

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search pipelines' }
  )
  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, () => setFilterString(''))

  const searchInputRef = useRef<HTMLInputElement>(null)
  const [showEnablePipelinesDialog, setShowEnablePipelinesDialog] = useState(false)
  const pendingCreationTypeRef = useRef<DestinationType | null>(null)
  const [showDisablePipelinesDialog, setShowDisablePipelinesDialog] = useState(false)

  const edit = pipelinesIndexRoute.useSearch({ select: (search) => search.edit ?? null })
  const editClusterId = useUrlReplicationClusterId()

  const { clusters } = useReplicationClusters()
  const {
    isLoading: isDiscoveringRegions,
    isSuccess: isRegionsSuccess,
    isError: isRegionsError,
    error: regionsError,
    isFetching: isRetryingDiscovery,
    refetch: refetchRegions,
  } = useQuery(replicationClustersQueryOptions())
  const [sort, setSort] = useState<DestinationSort>('name:asc')
  const [sortColumn, sortDirection] = sort.split(':') as [DestinationSortColumn, 'asc' | 'desc']

  const getAriaSort = (column: DestinationSortColumn) => {
    if (sortColumn !== column) return 'none'
    return sortDirection === 'asc' ? 'ascending' : 'descending'
  }

  const handleSortChange = (column: DestinationSortColumn) => {
    if (sortColumn !== column) return setSort(`${column}:asc`)
    setSort(`${column}:${sortDirection === 'asc' ? 'desc' : 'asc'}`)
  }

  const { clusterResults, sortedDestinations } = usePipelineList({
    projectRef,
    clusters,
    filterString,
    sortColumn,
    sortDirection,
  })
  const isDestinationsLoading =
    isDiscoveringRegions || clusterResults.some(({ isPending }) => isPending)
  const hasDestinations = clusterResults.some(
    ({ visibleDestinations }) => visibleDestinations.length > 0
  )
  const failedRegions = clusterResults.filter(({ destinationsResult, pipelinesResult }) => {
    const error = destinationsResult.error ?? pipelinesResult.error
    return error !== null && !checkLocalPipelinesNotSetUp(error)
  })
  const hasClusterErrors = failedRegions.length > 0
  const failedSourceRegions = clusterResults.filter(({ sourcesResult }) => sourcesResult.isError)
  const hasSourceErrors = failedSourceRegions.length > 0
  const failedRequestRegions = clusterResults.filter(
    (region) => failedRegions.includes(region) || failedSourceRegions.includes(region)
  )
  const shouldShowTable = hasDestinations
  const tableColumnCount = 6

  const retryRegion = ({
    destinationsResult,
    pipelinesResult,
    sourcesResult,
  }: (typeof clusterResults)[number]) => {
    if (destinationsResult.isError) void destinationsResult.refetch()
    if (pipelinesResult.isError) void pipelinesResult.refetch()
    if (sourcesResult.isError) void sourcesResult.refetch()
  }
  const isRetryingRegion = ({
    destinationsResult,
    pipelinesResult,
    sourcesResult,
  }: (typeof clusterResults)[number]) =>
    destinationsResult.isFetching || pipelinesResult.isFetching || sourcesResult.isFetching

  const pendingRegions = clusterResults.filter(
    (region) => region.isPending && !failedRegions.includes(region)
  )
  const loadingStatus = isDestinationsLoading ? 'Loading pipelines' : ''

  const {
    isSuccess: isSourcesSuccess,
    isError: isSourcesError,
    error: sourcesError,
  } = clusterResults[0].sourcesResult
  const clustersWithProjectSource = clusterResults
    .filter(({ sourcesResult }) =>
      sourcesResult.data?.sources.some(({ name }) => name === projectRef)
    )
    .map(({ cluster }) => cluster)
  const hasExternalReplicationSource = clustersWithProjectSource.length > 0
  const replicationNotEnabled = isSourcesSuccess && !hasExternalReplicationSource

  const hasRegionalPipelines = clusterResults.some(
    ({ destinations, pipelines }) => destinations.length > 0 || pipelines.length > 0
  )
  const canConfirmDisable =
    (!IS_PLATFORM || isRegionsSuccess) &&
    !hasRegionalPipelines &&
    clusterResults.every(
      ({ destinationsResult, pipelinesResult, sourcesResult }) =>
        destinationsResult.isSuccess && pipelinesResult.isSuccess && sourcesResult.isSuccess
    )
  const canDisablePipelines = canConfirmDisable && hasExternalReplicationSource

  const canCreate = isSourcesSuccess && !isCreationGateLoading
  const isCheckingPipelineStatus = isCreationGateLoading || (!isSourcesSuccess && !isSourcesError)
  const hasListErrors = isRegionsError || hasSourceErrors || hasClusterErrors
  const isRetryingList = isRetryingDiscovery || failedRequestRegions.some(isRetryingRegion)
  const retryList = () => {
    if (isRegionsError) void refetchRegions()
    failedRequestRegions.forEach(retryRegion)
  }
  const sourceErrorTitle = checkLocalPipelinesNotSetUp(sourcesError)
    ? 'Replication unavailable locally'
    : 'Failed to retrieve pipeline enablement status'

  const hasVisibleOtherRegions =
    hasClusterErrors &&
    sortedDestinations.some(
      ({ cluster }) =>
        !failedRegions.some((failed) => failed.cluster.clusterId === cluster.clusterId)
    )
  const { title: warningTitle, description: warningDescription } = getWarningMessage({
    isRegionsError,
    sourceErrorRegions: failedSourceRegions.map(({ cluster }) => cluster),
    failedRegions: failedRegions.map(({ cluster }) => cluster),
    hasVisibleOtherRegions,
  })
  const getClusterError = ({
    destinationsResult,
    pipelinesResult,
  }: (typeof failedRegions)[number]) => destinationsResult.error ?? pipelinesResult.error
  // Discovery and setup failures take priority over regional result failures.
  const primaryError =
    (isRegionsError ? regionsError : undefined) ??
    failedSourceRegions[0]?.sourcesResult.error ??
    (failedRegions[0] ? getClusterError(failedRegions[0]) : undefined)
  const isPrimaryErrorListed =
    failedRegions.length > 1 && primaryError === getClusterError(failedRegions[0])
  const pipelineListStatus = hasListErrors ? `Warning: ${warningTitle}` : ''

  const canLinkToWizard =
    isWizardEnabled && hasWizardDestination && !!projectRef && !replicationNotEnabled && canCreate
  const wizardLink = linkOptions({
    to: '/project/$ref/database/pipelines/new',
    params: { ref: projectRef },
  })

  const openCreation = (type: DestinationType) => {
    if (isWizardEnabled && hasWizardDestination) {
      void navigate(wizardLink)
    } else {
      void setDestinationType(type)
    }
  }

  const handleAddPipeline = () => {
    if (!canCreate) return
    if (replicationNotEnabled) {
      pendingCreationTypeRef.current = 'BigQuery'
      setShowEnablePipelinesDialog(true)
      return
    }
    openCreation('BigQuery')
  }

  const handleEnableDialogOpenChange = (open: boolean) => {
    setShowEnablePipelinesDialog(open)
    if (!open) pendingCreationTypeRef.current = null
  }

  const handlePipelinesEnabled = () => {
    const type = pendingCreationTypeRef.current
    pendingCreationTypeRef.current = null
    if (
      type &&
      queryClient.getQueryState(replicationKeys.sources(projectRef))?.status === 'success'
    ) {
      openCreation(type)
    }
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Input
            ref={searchInputRef}
            placeholder="Search pipelines"
            size="tiny"
            icon={<SearchIcon />}
            value={searchInput}
            containerClassName="w-full lg:w-52"
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={onSearchInputEscape(searchInput, setSearchInput)}
            onClear={() => setSearchInput('')}
          />
        </div>
        <div className="flex items-center gap-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="More actions"
                variant="default"
                icon={<MoreVerticalIcon />}
                className="w-6.5 hit-area-1"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuItem asChild>
                <Link
                  to="/org/$slug/usage"
                  params={{ slug: organization?.slug ?? '_' }}
                  hash="pipeline-initial-sync-data"
                >
                  View Pipelines usage
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {replicationNotEnabled ? (
                <DropdownMenuItem
                  onClick={() => {
                    pendingCreationTypeRef.current = null
                    setShowEnablePipelinesDialog(true)
                  }}
                >
                  Enable Pipelines
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  className="data-disabled:pointer-events-auto data-disabled:cursor-not-allowed"
                  disabled={!canDisablePipelines}
                  onClick={() => {
                    if (!canDisablePipelines) return
                    setShowDisablePipelinesDialog(true)
                  }}
                >
                  <div className="flex flex-col gap-y-0.5">
                    <p>Disable Pipelines</p>
                    {!canDisablePipelines && (
                      <p className="text-foreground-lighter">
                        {hasRegionalPipelines
                          ? 'Delete all pipelines first'
                          : 'Check every region first'}
                      </p>
                    )}
                  </div>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Shortcut
            id={SHORTCUT_IDS.LIST_PAGE_NEW_ITEM}
            label="Add pipeline"
            onTrigger={handleAddPipeline}
            options={{ enabled: canCreate }}
            side="bottom"
            tooltipOpen={canCreate ? undefined : false}
          >
            <ButtonTooltip
              tooltip={{
                content: {
                  text: isSourcesError && !canCreate ? sourceErrorTitle : undefined,
                },
              }}
              variant="primary"
              icon={<PlusIcon />}
              loading={isCheckingPipelineStatus}
              disabled={!canCreate}
              asChild={canLinkToWizard}
              onClick={canLinkToWizard ? undefined : handleAddPipeline}
            >
              {canLinkToWizard ? <Link {...wizardLink}>Add pipeline</Link> : 'Add pipeline'}
            </ButtonTooltip>
          </Shortcut>
        </div>
      </div>

      <div className="w-full overflow-hidden overflow-x-auto flex flex-col gap-y-4">
        {/* Mounted whether or not it has anything to say, so the update is announced */}
        <p role="status" aria-live="polite" className="sr-only">
          {pipelineListStatus || loadingStatus}
        </p>

        {hasListErrors && (
          <AlertError
            layout="responsive"
            projectRef={projectRef}
            subject={warningTitle}
            description={warningDescription}
            error={isPrimaryErrorListed ? undefined : primaryError}
            hideContactSupport
            additionalActions={
              <Button loading={isRetryingList} onClick={retryList}>
                Retry
              </Button>
            }
          >
            {failedRegions.length > 1 && (
              <ul className="list-disc pl-5 space-y-1">
                {failedRegions.map((region) => {
                  const { cluster } = region
                  const message = getErrorMessage(getClusterError(region))
                  return (
                    <li key={cluster.clusterId ?? 'default'}>
                      <span>{cluster.regionName ?? 'Default region'}</span>
                      {message && <span>: {message}</span>}
                    </li>
                  )
                })}
              </ul>
            )}
            {hasVisibleOtherRegions && failedRegions.length > 1 && (
              <p>Pipelines from other regions are still shown.</p>
            )}
            {isSourcesError && checkLocalPipelinesNotSetUp(sourcesError) && (
              <p>Configure the replication API to manage pipelines in local development.</p>
            )}
          </AlertError>
        )}

        {isDestinationsLoading && !shouldShowTable && (
          <GenericTableLoader headers={[null, 'Name', 'Status', 'Region', 'Lag', null]} />
        )}

        {shouldShowTable && (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead key="type" className="w-[40px]" />
                    <TableHead key="name" className="w-[250px]" aria-sort={getAriaSort('name')}>
                      <TableHeadSort
                        column="name"
                        currentSort={sort}
                        onSortChange={handleSortChange}
                      >
                        Name
                      </TableHeadSort>
                    </TableHead>
                    <TableHead key="status" className="w-[150px]" aria-sort={getAriaSort('status')}>
                      <TableHeadSort
                        column="status"
                        currentSort={sort}
                        onSortChange={handleSortChange}
                      >
                        Status
                      </TableHeadSort>
                    </TableHead>
                    <TableHead key="region">Region</TableHead>
                    <TableHead key="lag" className="w-[150px]">
                      Lag
                    </TableHead>
                    <TableHead key="actions" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow
                    aria-hidden
                    className={cn(
                      'border-0',
                      pendingRegions.length > 0 ? 'opacity-100' : 'opacity-0'
                    )}
                  >
                    <TableCell colSpan={6} className="p-0">
                      <LoadingLine loading={pendingRegions.length > 0} />
                    </TableCell>
                  </TableRow>

                  {sortedDestinations.map(({ cluster, destination, lifecycleState }) => (
                    <DestinationRow
                      key={`${cluster.clusterId ?? 'default'}:${destination.id}`}
                      destinationId={destination.id}
                      clusterId={cluster.clusterId}
                      pipelineRegion={cluster.regionName}
                      pipelineRegionCode={cluster.regionCode}
                      lifecycleState={lifecycleState}
                    />
                  ))}

                  {!isDestinationsLoading &&
                    !hasClusterErrors &&
                    sortedDestinations.length === 0 &&
                    hasDestinations && (
                      <TableRowNoResults colSpan={tableColumnCount} search={filterString} />
                    )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {!isDestinationsLoading && !hasDestinations && !hasListErrors && (
          <EmptyStatePresentational
            icon={WorkflowIcon}
            title="Add a pipeline"
            description="Send tables to an external destination for analytics workloads."
          >
            <ButtonTooltip
              tooltip={{
                content: {
                  text: isSourcesError && !canCreate ? sourceErrorTitle : undefined,
                },
              }}
              variant="default"
              icon={<PlusIcon />}
              loading={isCheckingPipelineStatus}
              disabled={!canCreate}
              asChild={canLinkToWizard}
              onClick={canLinkToWizard ? undefined : handleAddPipeline}
            >
              {canLinkToWizard ? <Link {...wizardLink}>Add pipeline</Link> : 'Add pipeline'}
            </ButtonTooltip>
          </EmptyStatePresentational>
        )}
      </div>

      <DestinationPanel clusterId={edit === null ? undefined : editClusterId} />

      <EnablePipelinesModal
        open={showEnablePipelinesDialog}
        onOpenChange={handleEnableDialogOpenChange}
        onSuccess={handlePipelinesEnabled}
      />

      <DisablePipelinesDialog
        canConfirm={canConfirmDisable}
        hasPipelines={hasRegionalPipelines}
        clusters={clustersWithProjectSource}
        open={showDisablePipelinesDialog}
        setOpen={setShowDisablePipelinesDialog}
      />
    </div>
  )
}
