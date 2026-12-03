import { useQueryStates } from 'nuqs'

import { usageMeterParsers } from './UsageMeter.params'
import { getRowFilterParam, toSkuParam, type MeterPageGroupBy } from './UsageMeter.utils'
import type { UsageGroupBy, UsageInterval } from '@/data/usage-insights/usage-insights.types'

/** Every filter of the meter page lives in the URL, so links can be shared and deep-linked. */
export function useUsageMeterParams() {
  const [params, setParams] = useQueryStates(usageMeterParsers)

  const withValue = (list: string[], value: string) =>
    list.includes(value) ? list : [...list, value]

  return {
    params,
    setRange: (range: { from: string; to: string } | null) =>
      setParams({ from: range?.from ?? null, to: range?.to ?? null }),
    setProjects: (refs: string[]) => setParams({ project: refs }),
    setSkus: (keys: string[]) => setParams({ sku: keys.map(toSkuParam) }),
    setBreakdownKeys: (keys: string[]) => setParams({ bk: keys }),
    setGroupBy: (group: MeterPageGroupBy) => setParams({ group }),
    setInterval: (interval: UsageInterval) => setParams({ interval }),
    setCumulative: (cum: boolean) => setParams({ cum }),
    /** Clicking a table row narrows the view to that row. */
    addRowFilter: (groupBy: UsageGroupBy, key: string) => {
      const param = getRowFilterParam(groupBy)
      if (param === 'project') return setParams({ project: withValue(params.project, key) })
      if (param === 'bk') return setParams({ bk: withValue(params.bk, key) })
      if (param === 'sku') return setParams({ sku: withValue(params.sku, toSkuParam(key)) })
    },
  }
}

export type UsageMeterParamsApi = ReturnType<typeof useUsageMeterParams>
