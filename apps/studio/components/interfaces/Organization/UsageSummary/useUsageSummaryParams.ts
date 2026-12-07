import { parseAsArrayOf, parseAsBoolean, parseAsString, useQueryStates } from 'nuqs'

export const usageSummaryParsers = {
  /** Range start, ISO timestamp. Without a range, the current billing cycle is shown. */
  from: parseAsString,
  to: parseAsString,
  meter: parseAsArrayOf(parseAsString).withDefault([]),
  /** The daily cost chart shows running totals. */
  cum: parseAsBoolean.withDefault(false),
}

/** Every filter of the usage page lives in the URL, so views can be linked. */
export function useUsageSummaryParams() {
  const [params, setParams] = useQueryStates(usageSummaryParsers)

  const range = params.from && params.to ? { from: params.from, to: params.to } : undefined

  return {
    params,
    range,
    setRange: (next: { from: string; to: string } | null) =>
      setParams({ from: next?.from ?? null, to: next?.to ?? null }),
    setMeters: (meters: string[]) => setParams({ meter: meters }),
    setCumulative: (cum: boolean) => setParams({ cum }),
  }
}

export type UsageSummaryParamsApi = ReturnType<typeof useUsageSummaryParams>
