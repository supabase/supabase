import { useInfiniteQuery } from '@tanstack/react-query'
import { useDebounce } from '@uidotdev/usehooks'
import { useState } from 'react'
import { cn, Label } from 'ui'

import { FilterTriggerLabel } from './FilterTriggerLabel'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { usageProjectsInfiniteQueryOptions } from '@/data/usage-insights/usage-projects-infinite-query'

interface ProjectOption {
  value: string
  label: string
  parentName?: string
}

interface ProjectsFilterProps {
  slug: string
  selectedRefs: string[]
  /** Names the page already knows (e.g. table rows), for labelling selected projects. */
  knownProjects?: Array<{ key: string; label: string }>
  onChange: (refs: string[]) => void
}

function getTriggerLabel(
  selectedRefs: string[],
  names: Map<string, string>,
  total: number | undefined
) {
  const count = total?.toLocaleString('en-US')
  if (selectedRefs.length === 0) return <FilterTriggerLabel label="All projects" detail={count} />
  if (selectedRefs.length === 1) {
    return <FilterTriggerLabel label={names.get(selectedRefs[0]) ?? '1 project'} />
  }
  return (
    <FilterTriggerLabel
      label="Projects"
      detail={count ? `${selectedRefs.length} of ${count}` : `${selectedRefs.length}`}
    />
  )
}

/** Searches server-side, so it scales to organizations with millions of projects. */
export const ProjectsFilter = ({
  slug,
  selectedRefs,
  knownProjects = [],
  onChange,
}: ProjectsFilterProps) => {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const { data, isLoading, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(usageProjectsInfiniteQueryOptions({ slug, search: debouncedSearch }))
  // Unsearched, for the total in the trigger. Shares the cache with the first page above.
  const { data: allProjects } = useInfiniteQuery(usageProjectsInfiniteQueryOptions({ slug }))

  // Branches follow their parent and can be selected on their own
  const options: ProjectOption[] = (data?.pages ?? []).flatMap((page) =>
    page.projects.map((project) => ({
      value: project.ref,
      label: project.name,
      parentName: project.parent?.name,
    }))
  )
  const names = new Map([
    ...knownProjects.map((project) => [project.key, project.label] as const),
    ...options.map((option) => [option.value, option.label] as const),
  ])

  return (
    <FilterPopover<ProjectOption, 'value'>
      name="Projects"
      title="Show projects"
      searchPlaceholder="Search projects"
      buttonType="default"
      options={options}
      activeOptions={selectedRefs}
      valueKey="value"
      labelKey="label"
      triggerLabel={getTriggerLabel(selectedRefs, names, allProjects?.pages[0]?.total_count)}
      search={search}
      setSearch={setSearch}
      isLoading={isLoading}
      isFetching={isFetching}
      isFetchingNextPage={isFetchingNextPage}
      hasNextPage={hasNextPage}
      fetchNextPage={fetchNextPage}
      onSaveFilters={onChange}
      renderLabel={(option) => (
        <Label
          htmlFor={option.value}
          className={cn('flex cursor-pointer flex-col text-xs', option.parentName && 'pl-3')}
        >
          <span>{option.label}</span>
          {option.parentName && (
            <span className="text-foreground-lighter">{`Branch of ${option.parentName}`}</span>
          )}
        </Label>
      )}
    />
  )
}
