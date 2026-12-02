import { keepPreviousData } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { LOCAL_STORAGE_KEYS, useParams } from 'common'
import { GridIcon, ListIcon, Loader2Icon, PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { parseAsArrayOf, parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs'
import { useEffect, useRef } from 'react'
import { Button, ToggleGroup, ToggleGroupItem, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'

import { FilterPopover } from '../ui/FilterPopover'
import { SortDropdown } from '../ui/SortDropdown'
import {
  PROJECT_LIST_SORT_VALUES,
  type ProjectListSort,
} from '@/components/interfaces/Home/ProjectList/ProjectListSort.utils'
import { Shortcut } from '@/components/ui/Shortcut'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { PROJECT_STATUS } from '@/lib/constants'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

interface HomePageActionsProps {
  slug?: string
  hideNewProject?: boolean
}

export const HomePageActions = ({ slug: _slug, hideNewProject = false }: HomePageActionsProps) => {
  const { slug: urlSlug } = useParams()
  const navigate = useNavigate()
  const projectCreationEnabled = useIsFeatureEnabled('projects:create')

  const slug = _slug ?? urlSlug
  const [search, setSearch] = useQueryState('search', parseAsString.withDefault(''))
  const debouncedSearch = useDebounce(search, 500)
  const [filterStatus, setFilterStatus] = useQueryState(
    'status',
    parseAsArrayOf(parseAsString, ',').withDefault([])
  )
  const [sort, setSort] = useQueryState(
    'sort',
    parseAsStringLiteral(PROJECT_LIST_SORT_VALUES).withDefault('name_asc')
  )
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

  useShortcut(SHORTCUT_IDS.ORG_PROJECTS_SEARCH, () => {
    searchInputRef.current?.focus()
  })

  useEffect(() => {
    if (isSuccessFilterStatusStorage && !!slug) setFilterStatus(filterStatusStorage)
  }, [filterStatusStorage, isSuccessFilterStatusStorage, setFilterStatus, slug])

  useEffect(() => {
    if (isSuccessSortStorage && slug) setSort(sortStorage)
  }, [sortStorage, isSuccessSortStorage, setSort, slug])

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
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={onSearchInputEscape(search, (v) => setSearch(v))}
          actions={[
            search && (
              <Button
                key="clear"
                size="tiny"
                variant="text"
                icon={<XIcon />}
                onClick={() => setSearch('')}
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
            onSaveFilters={(options) => setFilterStatusStorage(options)}
          />

          <SortDropdown
            options={[
              { label: 'name', value: 'name' },
              { label: 'creation date', value: 'created' },
            ]}
            value={sort}
            setValue={(val) => setSortStorage(val as ProjectListSort)}
          />

          {isFetchingProjects && <Loader2Icon className="animate-spin" size={14} />}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {viewMode && setViewMode && (
          <ToggleGroup
            type="single"
            size="sm"
            value={viewMode}
            onValueChange={(value) => value && setViewMode(value as 'grid' | 'table')}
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
