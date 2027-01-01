import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { IS_PLATFORM } from 'common'
import { Admonition } from 'ui-patterns/Admonition'
import { z } from 'zod'

import { OBSERVABILITY_DOCS_HREFS } from '@/components/interfaces/Observability/Observability.constants'
import { useIndexAdvisorStatus } from '@/components/interfaces/QueryPerformance/hooks/useIsIndexAdvisorStatus'
import { useQueryPerformanceSort } from '@/components/interfaces/QueryPerformance/hooks/useQueryPerformanceSort'
import { QueryPerformance } from '@/components/interfaces/QueryPerformance/QueryPerformance'
import {
  QUERY_PERFORMANCE_PRESET_VALUES,
  QUERY_PERFORMANCE_REPORT_TYPES,
  QUERY_PERFORMANCE_SORT_COLUMNS,
  QUERY_PERFORMANCE_SORT_ORDERS,
  QUERY_SOURCE_VALUES,
} from '@/components/interfaces/QueryPerformance/QueryPerformance.constants'
import { type QuerySource } from '@/components/interfaces/QueryPerformance/QueryPerformance.types'
import {
  useQueryPerformanceInfiniteQuery,
  useQueryPerformanceQuery,
} from '@/components/interfaces/QueryPerformance/useQueryPerformanceQuery'
import { PRESET_CONFIG } from '@/components/interfaces/Reports/Reports.constants'
import { Presets } from '@/components/interfaces/Reports/Reports.types'
import { queriesFactory } from '@/components/interfaces/Reports/Reports.utils'
import { numericFilterSchema } from '@/components/interfaces/Reports/v2/ReportsNumericFilter'
import { DatabaseSelector } from '@/components/ui/DatabaseSelector'
import { DocsButton } from '@/components/ui/DocsButton'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import {
  searchBoolean,
  searchEnum,
  searchJsonObject,
  searchString,
  searchStringArray,
} from '@/lib/search-params'

const QUERY_PERFORMANCE_SEARCH_DEFAULTS = {
  search: '',
  roles: [] as string[],
  sources: [] as QuerySource[],
  indexAdvisor: false,
  preset: QUERY_PERFORMANCE_REPORT_TYPES.UNIFIED,
}

const queryPerformanceSearchSchema = z.object({
  sort: searchEnum(QUERY_PERFORMANCE_SORT_COLUMNS),
  order: searchEnum(QUERY_PERFORMANCE_SORT_ORDERS),
  search: searchString(''),
  roles: searchStringArray([], { acceptLegacyCsv: true }),
  sources: searchStringArray([], { acceptLegacyCsv: true }).transform((items) =>
    items.filter((item): item is QuerySource =>
      (QUERY_SOURCE_VALUES as readonly string[]).includes(item)
    )
  ),
  callsFilter: searchJsonObject(numericFilterSchema),
  totalTimeFilter: searchJsonObject(numericFilterSchema),
  indexAdvisor: searchBoolean(false),
  preset: searchEnum(QUERY_PERFORMANCE_PRESET_VALUES, QUERY_PERFORMANCE_REPORT_TYPES.UNIFIED),
})

export const Route = createFileRoute('/project/$ref/observability/query-performance')({
  validateSearch: queryPerformanceSearchSchema,
  search: { middlewares: [stripSearchParams(QUERY_PERFORMANCE_SEARCH_DEFAULTS)] },
  component: QueryPerformanceReport,
  staticData: {
    observabilityLayoutTitle: 'Query Performance',
  },
})

const REPORT_TITLE = 'Query Performance'

function QueryPerformanceReport() {
  const { ref } = Route.useParams()
  const { data: project, isLoading: isLoadingProject } = useSelectedProjectQuery()
  const { isIndexAdvisorEnabled } = useIndexAdvisorStatus()
  const { sort: sortConfig } = useQueryPerformanceSort()

  const {
    search: searchQuery,
    roles,
    sources,
    callsFilter,
    totalTimeFilter,
    indexAdvisor,
  } = Route.useSearch()

  const config = PRESET_CONFIG[Presets.QUERY_PERFORMANCE]
  const hooks = queriesFactory(config.queries, ref)
  const queryHitRate = hooks.queryHitRate()
  const queryMetrics = useQueryPerformanceQuery({ preset: 'queryMetrics' })

  const queryPerformanceQuery = useQueryPerformanceInfiniteQuery({
    searchQuery,
    orderBy: sortConfig || undefined,
    preset: 'unified',
    roles,
    sources,
    runIndexAdvisor: isIndexAdvisorEnabled,
    callsFilter,
    totalTimeFilter,
    filterIndexAdvisor: indexAdvisor,
  })

  if (!isLoadingProject && !project) {
    return (
      <div className="h-full flex flex-col p-6">
        <Admonition
          type="destructive"
          title="Project not found"
          description="Unable to load project data. Please check your project reference and try again."
        />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="w-full mb-0 flex lg:items-center justify-between gap-4 py-4 px-6 lg:flex-row flex-col">
        <h3 className="text-foreground text-xl prose">{REPORT_TITLE}</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <DocsButton href={OBSERVABILITY_DOCS_HREFS.queryPerformance} topic={REPORT_TITLE} />
          {IS_PLATFORM && <DatabaseSelector />}
        </div>
      </div>
      <QueryPerformance
        queryHitRate={queryHitRate}
        queryPerformanceQuery={queryPerformanceQuery}
        queryMetrics={queryMetrics}
      />
    </div>
  )
}
