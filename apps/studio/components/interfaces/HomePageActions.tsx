import { keepPreviousData, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { LOCAL_STORAGE_KEYS } from 'common'
import { GridIcon, ListIcon, Loader2Icon, PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Button, ToggleGroup, ToggleGroupItem, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { useDebouncedCallback } from 'use-debounce'

import { FilterPopover } from '../ui/FilterPopover'
import { SortDropdown } from '../ui/SortDropdown'
import {
  isProjectListSort,
  isProjectListStatus,
  normalizeProjectListStatuses,
  PROJECT_LIST_SEARCH_DEFAULTS,
  type ProjectListSort,
} from '@/components/interfaces/Home/ProjectList/ProjectListSort.utils'
import { Shortcut } from '@/components/ui/Shortcut'
import { projectKeys } from '@/data/projects/keys'
import {
  getOrganizationProjects,
  useOrgProjectsInfiniteQuery,
} from '@/data/projects/org-projects-infinite-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { PROJECT_STATUS } from '@/lib/constants'
import { onSearchInputEscape } from '@/lib/keyboard'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const SEARCH_DEBOUNCE_MS = 500

const STATUS_TRACKING_VALUES: Record<string, 'active' | 'paused'> = {
  [PROJECT_STATUS.ACTIVE_HEALTHY]: 'active',
  [PROJECT_STATUS.INACTIVE]: 'paused',
}

interface HomePageActionsProps {
  slug?: string
  hideNewProject?: boolean
}

export const HomePageActions = ({ slug: _slug, hideNewProject = false }: HomePageActionsProps) => {
  const urlSlug = useParams({ strict: false, shouldThrow: false, select: (p) => p?.slug })
  const navigate = useNavigate()
  const track = useTrack()
  const queryClient = useQueryClient()
  const projectCreationEnabled = useIsFeatureEnabled('projects:create')

  const slug = _slug ?? urlSlug
  const updateSearch = useUpdateSearch()
  const search = useSearch({
    strict: false,
    select: (s) => {
      const value: unknown = s.search
      return typeof value === 'string' ? value : ''
    },
  })
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const rawStatus: unknown = useSearch({
    strict: false,
    select: (s) => s.status,
  })
  const filterStatus = useMemo(() => normalizeProjectListStatuses(rawStatus), [rawStatus])
  const sort = useSearch({
    strict: false,
    select: (s): ProjectListSort => {
      const value: unknown = s.sort
      return isProjectListSort(value) ? value : PROJECT_LIST_SEARCH_DEFAULTS.sort
    },
  })
  const [viewMode, setViewMode] = useLocalStorageQuery(LOCAL_STORAGE_KEYS.PROJECTS_VIEW, 'grid')

  const [filterStatusStorage, setFilterStatusStorage, { isSuccess: isSuccessFilterStatusStorage }] =
    useLocalStorageQuery<string[]>(LOCAL_STORAGE_KEYS.PROJECTS_FILTER, [])

  const [sortStorage, setSortStorage, { isSuccess: isSuccessSortStorage }] =
    useLocalStorageQuery<ProjectListSort>(LOCAL_STORAGE_KEYS.PROJECTS_SORT, 'name_asc')

  const { isFetching: isFetchingProjects } = useOrgProjectsInfiniteQuery(
    {
      slug,
      sort,
      search: search.length === 0 ? search : debouncedSearch,
      statuses: filterStatus,
    },
    { placeholderData: keepPreviousData }
  )

  const searchInputRef = useRef<HTMLInputElement>(null)

  // Filter, sort and search only take effect when there is a slug (the project picker mounts this
  // without one, where saves never reach the URL), so there is nothing to track without it.
  //
  // Waits for the same debounce as the query, then reads the result count from that query's cache
  // entry. It uses the list query's key, so it shares the list query's in-flight request, and an
  // existing entry is returned as is. Skips empty searches and never sends the search text.
  const trackSearch = useDebouncedCallback(async (value: string) => {
    if (!slug || value.length === 0) return
    try {
      const statuses = filterStatus
      const data = await queryClient.ensureInfiniteQueryData({
        queryKey: projectKeys.infiniteListByOrg(slug, { sort, search: value, statuses, refs: [] }),
        queryFn: ({ signal, pageParam }) =>
          getOrganizationProjects({ slug, page: pageParam, sort, search: value, statuses }, signal),
        initialPageParam: 0,
      })
      const projectCount = data.pages[0]?.pagination?.count
      if (projectCount !== undefined) {
        track('org_projects_filter_applied', { filterType: 'search', projectCount })
      }
    } catch {
      // No result count to report when the search request failed
    }
  }, SEARCH_DEBOUNCE_MS)

  const handleSearchChange = (value: string) => {
    void updateSearch({ search: value || undefined })
    if (value.length === 0) trackSearch.cancel()
    else trackSearch(value)
  }

  const handleSaveStatusFilter = (options: string[]) => {
    setFilterStatusStorage(options)
    if (!slug) return
    const nextStatuses = options.filter(isProjectListStatus)
    const hasChanged =
      nextStatuses.length !== filterStatus.length ||
      nextStatuses.some((x) => !filterStatus.includes(x))
    if (!hasChanged) return
    track('org_projects_filter_applied', {
      filterType: 'status',
      statuses: nextStatuses.flatMap((x) => STATUS_TRACKING_VALUES[x] ?? []),
    })
  }

  const handleSortChange = (value: ProjectListSort) => {
    setSortStorage(value)
    if (slug && value !== sort)
      track('org_projects_filter_applied', { filterType: 'sort', sort: value })
  }

  const handleViewModeChange = (value: 'grid' | 'table') => {
    setViewMode(value)
    if (value !== viewMode) track('org_projects_view_mode_updated', { viewMode: value })
  }

  useShortcut(SHORTCUT_IDS.ORG_PROJECTS_SEARCH, () => {
    searchInputRef.current?.focus()
  })

  useEffect(() => {
    if (isSuccessFilterStatusStorage && !!slug) {
      void updateSearch({ status: filterStatusStorage.filter(isProjectListStatus) })
    }
  }, [filterStatusStorage, isSuccessFilterStatusStorage, slug, updateSearch])

  useEffect(() => {
    if (isSuccessSortStorage && !!slug) {
      void updateSearch({ sort: sortStorage })
    }
  }, [sortStorage, isSuccessSortStorage, slug, updateSearch])

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 w-full">
      <div className="flex flex-col gap-2 min-w-0 flex-1 basis-full md:basis-auto sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          ref={searchInputRef}
          placeholder="Search for a project"
          icon={<SearchIcon />}
          size="tiny"
          className="w-full sm:w-32 md:w-64"
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          onKeyDown={onSearchInputEscape(search, handleSearchChange)}
          actions={[
            search && (
              <Button
                key="clear"
                size="tiny"
                variant="text"
                icon={<XIcon />}
                onClick={() => handleSearchChange('')}
                className="p-0 h-5 w-5"
                aria-label="Clear"
              />
            ),
          ]}
        />

        <div className="flex items-center gap-2">
          <FilterPopover
            name="Status"
            title="Filter projects by status"
            options={
              [
                { key: PROJECT_STATUS.ACTIVE_HEALTHY, label: 'Active' },
                { key: PROJECT_STATUS.INACTIVE, label: 'Paused' },
              ] as { key: string; label: string }[]
            }
            activeOptions={filterStatus}
            valueKey="key"
            labelKey="label"
            onSaveFilters={handleSaveStatusFilter}
          />

          <SortDropdown
            options={[
              { label: 'name', value: 'name' },
              { label: 'creation date', value: 'created' },
            ]}
            value={sort}
            setValue={(val) => handleSortChange(val as ProjectListSort)}
          />

          {isFetchingProjects && <Loader2Icon className="animate-spin" size={14} />}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {viewMode && (
          <ToggleGroup
            type="single"
            size="sm"
            value={viewMode}
            onValueChange={(value) => value && handleViewModeChange(value as 'grid' | 'table')}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <ToggleGroupItem value="grid" className="h-[26px] w-[26px] p-0">
                  <GridIcon size={14} strokeWidth={1.5} />
                  <span className="sr-only">Toggle grid view</span>
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Toggle grid view</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <ToggleGroupItem value="table" className="h-[26px] w-[26px] p-0">
                  <ListIcon size={14} strokeWidth={1.5} />
                  <span className="sr-only">Toggle list view</span>
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Toggle list view</p>
              </TooltipContent>
            </Tooltip>
          </ToggleGroup>
        )}

        {projectCreationEnabled && !hideNewProject && (
          <Shortcut
            id={SHORTCUT_IDS.ORG_PROJECTS_NEW}
            onTrigger={() => {
              if (slug) navigate({ to: '/new/$slug', params: { slug } })
            }}
            side="bottom"
          >
            <Button asChild icon={<PlusIcon />} variant="primary" size="tiny">
              <Link to="/new/$slug" params={{ slug: slug ?? '_' }}>
                New project
              </Link>
            </Button>
          </Shortcut>
        )}
      </div>
    </div>
  )
}
