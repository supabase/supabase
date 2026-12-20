import { QueryClient } from '@tanstack/react-query'
import { act, waitFor } from '@testing-library/react'
import { FeatureFlagContext } from 'common'
import dayjs from 'dayjs'
import { HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { useApiReport } from './api-report-query'
import type { components } from '@/data/api'
import { organizationKeys } from '@/data/organizations/keys'
import { projectKeys } from '@/data/projects/keys'
import { useReportDateRange, useRefreshHandler } from '@/hooks/misc/useReportDateRange'
import { customRenderHook, CustomWrapper } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type LogsResponse = components['schemas']['AnalyticsResponse_Output']

test.each([false, true])(
  'API Gateway keeps hourly buckets without changing summary queries (otel=%s)',
  async (useOtel) => {
    const requests: { start: string | null; end: string | null; sql: string }[] = []
    addAPIMock({
      method: 'get',
      path: useOtel
        ? '/platform/projects/:ref/analytics/endpoints/logs.all.otel'
        : '/platform/projects/:ref/analytics/endpoints/logs.all',
      response: ({ request }) => {
        const params = new URL(request.url).searchParams
        requests.push({
          start: params.get('iso_timestamp_start'),
          end: params.get('iso_timestamp_end'),
          sql: params.get('sql') ?? '',
        })
        if (params.get('sql')?.includes('as report_rows'))
          return HttpResponse.json<LogsResponse>({ result: [{ report_rows: [] }] })
        return HttpResponse.json<LogsResponse>({ result: [] })
      },
    })
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
    queryClient.setQueryData(organizationKeys.list(), [
      { id: 1, slug: 'pro-org', plan: { id: 'pro' } },
    ])
    const retentionKey = organizationKeys.entitlements('pro-org')
    let finish!: () => void
    const pending = new Promise<void>((resolve) => {
      finish = resolve
    })
    const retention = queryClient.fetchQuery({
      queryKey: retentionKey,
      queryFn: async () => {
        await pending
        return {
          entitlements: [
            {
              feature: { key: 'log.retention_days' },
              type: 'numeric',
              config: { enabled: true, unlimited: false, value: 7 },
            },
          ],
        }
      },
    })
    const end = dayjs().subtract(1, 'hour').toISOString()
    const its = dayjs(end).subtract(24, 'hour').toISOString()
    const { result } = customRenderHook(
      () => {
        const {
          isRangePending,
          selectedDateRange,
          updateDateRange,
          datePickerHelpers,
          datePickerValue,
          handleDatePickerChange,
        } = useReportDateRange()
        const report = useApiReport(selectedDateRange, { enabled: !isRangePending })
        const refresh = useRefreshHandler(
          datePickerValue,
          datePickerHelpers,
          handleDatePickerChange,
          report.refresh
        )
        return { ...report, updateDateRange, refresh }
      },
      {
        wrapper: ({ children }) => (
          <FeatureFlagContext.Provider
            value={{ configcat: { otelReports: useOtel }, posthog: {}, hasLoaded: true }}
          >
            <CustomWrapper
              queryClient={queryClient}
              nuqs={{
                hasMemory: true,
                searchParams: { its, ite: end },
              }}
            >
              {children}
            </CustomWrapper>
          </FeatureFlagContext.Provider>
        ),
      }
    )
    expect(queryClient.isFetching()).toBe(1)
    finish()
    await retention
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(requests).toHaveLength(8)
    for (const request of requests) expect(request).toMatchObject({ start: its, end })
    const initialCharts = requests.filter(({ sql }) => /as timestamp/i.test(sql))
    expect(initialCharts).toHaveLength(4)
    for (const { sql } of initialCharts) expect(sql).toContain(useOtel ? 'toStartOfHour' : 'hour)')
    const summaries = requests
      .filter((request) => !/as timestamp/i.test(request.sql))
      .map((request) => request.sql)

    await act(async () => {
      await result.current.refresh()
    })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(requests.slice(8)).toHaveLength(8)
    for (const request of requests.slice(8)) expect(request.end).toBe(end)
    for (const hours of [12, 25, 167]) {
      const start = dayjs(end).subtract(hours, 'hour').toISOString()
      const count = requests.length
      act(() => result.current.updateDateRange(start, end))
      await waitFor(() => expect(requests).toHaveLength(count + 8))
      expect(requests.slice(count).map(({ start, end }) => ({ start, end }))).toEqual(
        Array.from({ length: 8 }, () => ({ start, end }))
      )
      const chartQueries = requests
        .slice(count)
        .filter((request) => /as timestamp/i.test(request.sql))
      expect(chartQueries).toHaveLength(4)
      for (const { sql } of chartQueries) {
        expect(sql).toContain(useOtel ? 'toStartOfHour' : 'hour)')
        expect(sql.includes('as report_rows')).toBe(false)
      }
      expect(
        requests
          .slice(count)
          .filter((request) => !/as timestamp/i.test(request.sql))
          .map((request) => request.sql)
      ).toEqual(summaries)
    }
  }
)
