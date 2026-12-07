import {
  createParser,
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from 'nuqs'

import type { UsageSummaryRequest } from '@/data/usage-insights/usage-insights.types'

/** A flag written as `?issues=1`. */
const parseAsFlag = createParser({
  parse: (value) => (value === '1' || value === 'true' ? true : value === '0' ? false : null),
  serialize: (value) => (value ? '1' : '0'),
})

export const usageSummaryParsers = {
  /** Billing cycles back from the current one. Empty for the current cycle. */
  cycle: parseAsInteger,
  meter: parseAsArrayOf(parseAsString).withDefault([]),
  /** The daily cost chart shows running totals. */
  cum: parseAsBoolean.withDefault(false),
  /** The line item table's "only problems" toggle: over or near quota, or with cost. */
  issues: parseAsFlag.withDefault(false),
}

/** Every filter of the usage page lives in the URL, so views can be linked. */
export function useUsageSummaryParams() {
  const [params, setParams] = useQueryStates(usageSummaryParsers)

  const request: UsageSummaryRequest = {
    cycle_offset: params.cycle ?? undefined,
  }

  return {
    params,
    request,
    setCycle: (offset: number | null) => setParams({ cycle: offset }),
    setMeters: (meters: string[]) => setParams({ meter: meters }),
    setCumulative: (cum: boolean) => setParams({ cum }),
    setIssues: (issues: boolean) => setParams({ issues: issues || null }),
  }
}

export type UsageSummaryParamsApi = ReturnType<typeof useUsageSummaryParams>
