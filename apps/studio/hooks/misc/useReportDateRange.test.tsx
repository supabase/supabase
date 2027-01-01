import { QueryClient } from '@tanstack/react-query'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, waitFor } from '@testing-library/react'
import dayjs from 'dayjs'
import { describe, expect, test } from 'vitest'

import { reportDateRangeSearchSchema, useReportDateRange } from './useReportDateRange'
import { REPORT_DATERANGE_HELPER_LABELS } from '@/components/interfaces/Reports/Reports.constants'
import { organizationKeys } from '@/data/organizations/keys'
import { projectKeys } from '@/data/projects/keys'
import { Route as ObservabilityRoute } from '@/routes/project/$ref/observability'
import { Route as DatabaseReportRoute } from '@/routes/project/$ref/observability/database'
import { createTestRouter, customRenderHook } from '@/tests/lib/custom-render'

const hoursAgo = (hours: number) => dayjs().subtract(hours, 'hour').toISOString()

const render = (searchParams?: Record<string, string>, hash?: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
  queryClient.setQueryData(organizationKeys.list(), [
    { id: 1, slug: 'free-org', plan: { id: 'free' } },
  ])
  queryClient.setQueryData(organizationKeys.entitlements('free-org'), {
    entitlements: [
      {
        feature: { key: 'log.retention_days' },
        type: 'numeric',
        config: { enabled: true, unlimited: false, value: 1 },
      },
    ],
  })
  const query = searchParams ? `?${new URLSearchParams(searchParams).toString()}` : ''
  const fragment = hash ? `#${hash}` : ''
  return customRenderHook(() => useReportDateRange(), {
    queryClient,
    initialUrl: `/project/default/observability/database${query}${fragment}`,
    searchValidator: reportDateRangeSearchSchema,
  })
}

describe('useReportDateRange retention entitlement', () => {
  test('handleDatePickerChange prompts for a start 36 hours ago with a one-day entitlement', async () => {
    const { result } = render()
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    let isLocked = false
    act(() => {
      isLocked = result.current.handleDatePickerChange({
        from: hoursAgo(36),
        to: dayjs().toISOString(),
        isHelper: false,
      })
    })

    expect(isLocked).toBe(true)
    expect(result.current.showUpgradePrompt).toBe(true)
  })

  test('handleDatePickerChange accepts a start inside the entitlement', async () => {
    const { result } = render()
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    let isLocked = true
    act(() => {
      isLocked = result.current.handleDatePickerChange({
        from: hoursAgo(12),
        to: dayjs().toISOString(),
        isHelper: false,
      })
    })

    expect(isLocked).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)
  })

  test('ignores a stored start 36 hours ago and falls back to the default range', async () => {
    const stored = hoursAgo(36)
    const { result } = render({ its: stored, ite: dayjs().toISOString() })
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    expect(result.current.selectedDateRange.period_start.date).not.toBe(stored)
  })

  test('keeps a stored start inside the entitlement', async () => {
    const stored = hoursAgo(12)
    const { result } = render({ its: stored, ite: dayjs().toISOString() })
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    expect(result.current.selectedDateRange.period_start.date).toBe(stored)
  })

  test('updates all date range search params atomically while replacing history and preserving hash', async () => {
    const { result, router } = render(undefined, 'database-size-report')
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    const historyLengthBefore = router.history.length
    const from = hoursAgo(12)
    const to = hoursAgo(1)

    await act(async () => {
      result.current.handleDatePickerChange({
        from,
        to,
        isHelper: true,
        text: 'Last 12 hours',
      })
    })

    await waitFor(() => expect(result.current.selectedDateRange.period_start.date).toBe(from))
    expect(result.current.selectedDateRange.period_end.date).toBe(to)
    expect(result.current.datePickerValue.isHelper).toBe(true)
    expect(result.current.datePickerValue.text).toBe('Last 12 hours')
    expect(router.history.length).toBe(historyLengthBefore)
    expect(router.state.location.hash).toBe('database-size-report')

    const customFrom = hoursAgo(6)
    const customTo = hoursAgo(2)
    await act(async () => {
      result.current.updateDateRange(customFrom, customTo)
    })

    await waitFor(() => expect(result.current.selectedDateRange.period_start.date).toBe(customFrom))
    expect(result.current.datePickerValue.isHelper).toBe(false)
    expect(result.current.datePickerValue.text).toBeUndefined()
    expect(new URLSearchParams(router.state.location.searchStr).has('helperText')).toBe(false)
    expect(router.history.length).toBe(historyLengthBefore)
    expect(router.state.location.hash).toBe('database-size-report')
  })

  test('treats isHelper=false in the URL as false rather than truthy', async () => {
    const from = hoursAgo(6)
    const to = hoursAgo(1)
    const { result } = render({ its: from, ite: to, isHelper: 'false' })
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    expect(result.current.datePickerValue.isHelper).toBe(false)
  })
})

function createObservabilityDatabaseRouter(initialUrl: string) {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
  })
  const observabilityRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'observability',
    validateSearch: ObservabilityRoute.options.validateSearch,
  })
  const databaseRoute = createRoute({
    getParentRoute: () => observabilityRoute,
    path: 'database',
    validateSearch: DatabaseReportRoute.options.validateSearch,
  })
  return createTestRouter(
    initialUrl,
    rootRoute.addChildren([
      projectRoute.addChildren([observabilityRoute.addChildren([databaseRoute])]),
    ])
  )
}

function createEntitledQueryClient(retentionDays: number) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  const orgSlug = retentionDays >= 7 ? 'pro-org' : 'free-org'
  queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
  queryClient.setQueryData(organizationKeys.list(), [
    { id: 1, slug: orgSlug, plan: { id: retentionDays >= 7 ? 'pro' : 'free' } },
  ])
  queryClient.setQueryData(organizationKeys.entitlements(orgSlug), {
    entitlements: [
      {
        feature: { key: 'log.retention_days' },
        type: 'numeric',
        config: { enabled: true, unlimited: false, value: retentionDays },
      },
    ],
  })
  return queryClient
}

describe('useReportDateRange with nested observability and database route schemas', () => {
  test('writes parent date range search params without child database validateSearch stripping them', async () => {
    const queryClient = createEntitledQueryClient(7)
    const router = createObservabilityDatabaseRouter(
      '/project/default/observability/database?db=replica-1&chart=cpu'
    )

    const { result } = customRenderHook(
      () => useReportDateRange(REPORT_DATERANGE_HELPER_LABELS.LAST_60_MINUTES),
      { queryClient, router }
    )
    await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))

    const from = hoursAgo(24)
    const to = hoursAgo(1)

    await act(async () => {
      result.current.handleDatePickerChange({
        from,
        to,
        isHelper: true,
        text: REPORT_DATERANGE_HELPER_LABELS.LAST_24_HOURS,
      })
    })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.get('its')).toBe(from)
      expect(params.get('ite')).toBe(to)
      expect(params.get('isHelper')).toBe('true')
      expect(params.get('helperText')).toBe(REPORT_DATERANGE_HELPER_LABELS.LAST_24_HOURS)
      expect(params.get('db')).toBe('replica-1')
      expect(params.get('chart')).toBe('cpu')
    })

    expect(result.current.selectedDateRange.period_start.date).toBe(from)
    expect(result.current.selectedDateRange.period_end.date).toBe(to)
    expect(result.current.datePickerValue.isHelper).toBe(true)
    expect(result.current.datePickerValue.text).toBe(REPORT_DATERANGE_HELPER_LABELS.LAST_24_HOURS)
  })

  test('selects Last 7 days from helperText when entitled and falls back to Last 60 minutes when limited to 1 day', async () => {
    const url = '/project/default/observability/database?helperText=Last+7+days&isHelper=true'

    const entitled = customRenderHook(
      () => useReportDateRange(REPORT_DATERANGE_HELPER_LABELS.LAST_60_MINUTES),
      {
        queryClient: createEntitledQueryClient(7),
        router: createObservabilityDatabaseRouter(url),
      }
    )
    await waitFor(() => expect(entitled.result.current.isOrgPlanLoading).toBe(false))
    expect(entitled.result.current.datePickerValue.isHelper).toBe(true)
    expect(entitled.result.current.datePickerValue.text).toBe(
      REPORT_DATERANGE_HELPER_LABELS.LAST_7_DAYS
    )

    const limited = customRenderHook(
      () => useReportDateRange(REPORT_DATERANGE_HELPER_LABELS.LAST_60_MINUTES),
      {
        queryClient: createEntitledQueryClient(1),
        router: createObservabilityDatabaseRouter(url),
      }
    )
    await waitFor(() => expect(limited.result.current.isOrgPlanLoading).toBe(false))
    expect(limited.result.current.datePickerValue.isHelper).toBe(true)
    expect(limited.result.current.datePickerValue.text).toBe(
      REPORT_DATERANGE_HELPER_LABELS.LAST_60_MINUTES
    )
  })
})

test.each([6, 12])('restores a %ih preset from a shared URL', async (hours) => {
  const helperText = `Last ${hours} hours`
  const { result } = render({ isHelper: 'true', helperText })
  await waitFor(() => expect(result.current.isOrgPlanLoading).toBe(false))
  const { selectedDateRange, datePickerValue } = result.current
  expect(datePickerValue.text).toBe(helperText)
  const elapsed =
    Date.parse(selectedDateRange.period_end.date) - Date.parse(selectedDateRange.period_start.date)
  expect(Math.abs(elapsed - hours * 3600000)).toBeLessThan(1000)
})
