import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs'

import { COST_GROUP_BYS } from './UsageSummary.utils'
import type {
  UsageCostGroupBy,
  UsageSummaryRequest,
} from '@/data/usage-insights/usage-insights.types'

export const usageSummaryParsers = {
  /** Start of the selected cycle. Empty for the current cycle. */
  cycle: parseAsString,
  project: parseAsArrayOf(parseAsString).withDefault([]),
  meter: parseAsArrayOf(parseAsString).withDefault([]),
  group: parseAsStringLiteral(COST_GROUP_BYS).withDefault('service'),
  /** "Only over quota or with cost". */
  focus: parseAsBoolean.withDefault(false),
}

/** Every filter of the usage page lives in the URL, so views can be linked. */
export function useUsageSummaryParams({ canFilterMeters }: { canFilterMeters: boolean }) {
  const [params, setParams] = useQueryStates(usageSummaryParsers)

  const request: UsageSummaryRequest = {
    cycle_start: params.cycle ?? undefined,
    project_ids: params.project,
    meters: canFilterMeters ? params.meter : [],
  }

  return {
    params,
    request,
    setCycle: (cycleStart: string | null) => setParams({ cycle: cycleStart }),
    setProjects: (refs: string[]) => setParams({ project: refs }),
    setMeters: (meters: string[]) => setParams({ meter: meters }),
    setGroupBy: (group: UsageCostGroupBy) => setParams({ group }),
    setFocus: (focus: boolean) => setParams({ focus }),
  }
}

export type UsageSummaryParamsApi = ReturnType<typeof useUsageSummaryParams>
