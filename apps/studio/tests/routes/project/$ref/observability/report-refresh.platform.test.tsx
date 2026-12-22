import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { FeatureFlagContext } from 'common'
import dayjs from 'dayjs'
import { mockAnimationsApi, mockIntersectionObserver } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import type { components } from '@/data/api'
import { organizationKeys } from '@/data/organizations/keys'
import { projectKeys } from '@/data/projects/keys'
import { reportKeys } from '@/data/reports/keys'
import { Route as ApiOverview } from '@/routes/project/$ref/observability/api-overview'
import { Route as EdgeFunctions } from '@/routes/project/$ref/observability/edge-functions'
import { Route as Postgrest } from '@/routes/project/$ref/observability/postgrest'
import { Route as Realtime } from '@/routes/project/$ref/observability/realtime'
import { Route as Storage } from '@/routes/project/$ref/observability/storage'
import { CustomWrapper } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { renderRoute } from '@/tests/lib/route-render'

type LogsResponse = components['schemas']['AnalyticsResponse_Output']

mockAnimationsApi()
mockIntersectionObserver()

const reports = [
  ['edge-functions', EdgeFunctions],
  ['realtime', Realtime],
  ['storage', Storage],
  ['postgrest', Postgrest],
  ['api-overview', ApiOverview],
] as const

async function checkRefresh([name, route]: (typeof reports)[number], rolling: boolean) {
  const end = dayjs().subtract(2, 'hour').toISOString()
  const start = dayjs(end).subtract(1, 'hour').toISOString()
  mswServer.use(
    http.get('*/json/worldmap.json', () =>
      HttpResponse.json({ type: 'FeatureCollection', features: [] })
    )
  )
  const requests: (string | null)[] = []
  let pending: Promise<void> | undefined
  const record = async (request: Request) => {
    const params = new URL(request.url).searchParams
    requests.push(params.get('iso_timestamp_end') ?? params.get('endDate'))
    await pending
  }
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/analytics/endpoints/logs.all.otel',
    response: async ({ request }) => {
      await record(request)
      return HttpResponse.json<LogsResponse>({ result: [] })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/load-balancers',
    response: () => HttpResponse.json<never[]>([]),
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/functions',
    response: () => HttpResponse.json<never[]>([]),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/infra-monitoring',
    response: async ({ request }) => {
      await record(request)
      return HttpResponse.json({ data: [], format: 'number', total: 0, totalAverage: 0 })
    },
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
  queryClient.setQueryData(organizationKeys.list(), [
    { id: 1, slug: 'test-org', plan: { id: 'free' } },
  ])
  queryClient.setQueryData(organizationKeys.entitlements('test-org'), {
    entitlements: [],
  })

  await renderRoute(route, {
    routeId: `/project/$ref/observability/${name}`,
    url: `/project/default/observability/${name}`,
    queryClient,
    renderOptions: {
      wrapper: ({ children }) => (
        <FeatureFlagContext.Provider
          value={{ configcat: { otelReports: true }, posthog: {}, hasLoaded: true }}
        >
          <CustomWrapper
            queryClient={queryClient}
            nuqs={{
              hasMemory: true,
              searchParams: {
                its: start,
                ite: end,
                isHelper: String(rolling),
                helperText: rolling ? 'Last 60 minutes' : '',
              },
            }}
          >
            {children}
          </CustomWrapper>
        </FeatureFlagContext.Provider>
      ),
    },
  })

  await waitFor(() => expect(requests.length).toBeGreaterThan(0))
  await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  // Storage mounts before its product filter applies. Refresh runs only the nine active queries.
  const count = name === 'storage' ? 9 : requests.length
  expect(requests.splice(0).every((value) => value === end)).toBe(true)
  const button = screen.getByRole('button', { name: 'Refresh report' })
  await waitFor(() => expect(button).toBeEnabled())
  if (rolling && (name === 'edge-functions' || name === 'realtime')) {
    // A previous range can still be fetching after the user changes dates.
    const oldKey = [
      ...reportKeys.charts('default'),
      {
        queryGroup: name === 'realtime' ? 'realtime' : 'edge-otel',
        startDate: dayjs(start).subtract(1, 'day').toISOString(),
        endDate: start,
      },
    ]
    let finishOld!: () => void
    const old = queryClient.fetchQuery({
      queryKey: oldKey,
      queryFn: () =>
        new Promise<null>((resolve) => {
          finishOld = () => resolve(null)
        }),
    })
    let release!: () => void
    pending = new Promise<void>((resolve) => {
      release = resolve
    })
    try {
      fireEvent.click(button)
      await waitFor(() => expect(requests.length).toBeGreaterThan(0))
      await waitFor(() => expect(button).toBeDisabled())
      release()
      await waitFor(() => expect(button).toBeEnabled())
      expect(queryClient.isFetching({ queryKey: oldKey })).toBe(1)
    } finally {
      finishOld()
      await old
      release()
    }
  } else fireEvent.click(button)
  await waitFor(() => expect(requests.length).toBeGreaterThanOrEqual(count))
  await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  await waitFor(() => expect(button).toBeEnabled())
  expect(requests).toHaveLength(count)
  if (rolling) {
    expect(requests.every((value) => value && Date.parse(value) > Date.parse(end))).toBe(true)
  } else {
    expect(requests).toEqual(Array(count).fill(end))
  }
}
for (const report of reports) {
  test(`${report[0]} refresh fetches only the new rolling window`, () => checkRefresh(report, true))
  test(`${report[0]} refresh keeps fixed dates`, () => checkRefresh(report, false))
}
