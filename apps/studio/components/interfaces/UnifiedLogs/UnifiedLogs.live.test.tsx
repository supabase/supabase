import { QueryClient } from '@tanstack/react-query'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { platformComponents } from 'api-types'
import { FeatureFlagContext } from 'common'
import { mockAnimationsApi, mockResizeObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { UnifiedLogs } from './UnifiedLogs'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

mockAnimationsApi()
mockResizeObserver()

const requestSchema = z.object({
  sql: z.string(),
  iso_timestamp_start: z.string(),
  iso_timestamp_end: z.string(),
})

const createRow = (id: string) => ({
  id,
  timestamp: (Date.now() - 1000) * 1000,
  log_type: 'postgres',
  status: null,
  level: 'success',
  pathname: null,
  event_message: id,
  method: null,
  log_count: null,
  logs: null,
})

afterEach(() => vi.useRealTimers())

const getLogSequence = (table: HTMLElement) =>
  within(table)
    .getAllByRole('row')
    .flatMap((row) => {
      const content = within(row)
      if (content.queryByText('Refresh', { exact: true })) return ['refresh']
      const message = content.queryByText(/^(initial-log|.*arrival)$/)
      return message ? [message.textContent] : []
    })

describe('UnifiedLogs Live counts and arrival batches', () => {
  it.each([false, true])(
    'refreshes totals and facets without counting overlap twice and pauses with otel=%s',
    async (useOtel) => {
      const rows = [createRow('initial-log')]
      const requests: Array<z.infer<typeof requestSchema>> = []
      let pendingRefresh: Promise<void> | undefined
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref',
        response: {
          id: 1,
          ref: 'default',
          organization_id: 1,
          name: 'Test project',
          status: 'ACTIVE_HEALTHY',
          cloud_provider: 'AWS',
          region: 'us-east-1',
          db_host: 'db.default.supabase.co',
          restUrl: 'https://default.supabase.co/rest/v1/',
          inserted_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-01T00:00:00Z',
          subscription_id: 'subscription-1',
          is_branch_enabled: false,
          is_physical_backups_enabled: false,
          high_availability: false,
          integration_source: null,
          connectionString: null,
        },
      })
      addAPIMock({
        method: 'post',
        path: '/platform/pg-meta/:ref/query',
        response: () => HttpResponse.json<[]>([]),
      })
      addAPIMock({
        method: 'post',
        path: useOtel
          ? '/platform/projects/:ref/analytics/endpoints/logs.all.otel'
          : '/platform/projects/:ref/analytics/endpoints/logs.all',
        response: async ({ request }) => {
          const body = requestSchema.parse(await request.json())
          requests.push(body)
          let result: platformComponents['schemas']['AnalyticsResponse_Output']['result']
          if (body.sql.includes('AS facet') || body.sql.includes('log_type_counts')) {
            const facetColumn = useOtel
              ? 'facet'
              : z.enum(['facet', 'dimension']).parse(body.sql.match(/SELECT 'total' AS (\w+)/)?.[1])
            result = [
              { [facetColumn]: 'total', value: 'all', count: rows.length },
              { [facetColumn]: 'log_type', value: 'postgres', count: rows.length },
            ]
          } else if (body.sql.includes('time_bucket')) {
            result = []
          } else {
            await pendingRefresh
            result = rows.filter(
              (row) => row.timestamp > Date.parse(body.iso_timestamp_start) * 1000
            )
          }
          return HttpResponse.json<platformComponents['schemas']['AnalyticsResponse_Output']>({
            result,
          })
        },
      })
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      const waitForLiveUpdate = async (assertion: () => void) => {
        await act(async () => {
          await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0))
          await vi.advanceTimersByTimeAsync(1)
        })
        assertion()
      }
      const root = createRootRoute()
      const route = createRoute({ getParentRoute: () => root, path: '/project/$ref/logs' })
      const router = createTestRouter('/project/default/logs', root.addChildren([route]))
      await router.load()
      const { unmount } = customRender(
        <FeatureFlagContext.Provider
          value={{
            configcat: {
              otelUnifiedLogs: useOtel,
              compute: false,
              showMultigresLogs: false,
              platformWebhooks: false,
              jitDbAccess: false,
              marketplaceIntegrations: false,
              explorer: false,
              storageVersioningPrivateAlpha: false,
              sqlEditorManualSaveForced: false,
            },
            posthog: {},
            hasLoaded: true,
          }}
        >
          <style>{'.opacity-60 { opacity: 0.6; }'}</style>
          <UnifiedLogs />
        </FeatureFlagContext.Provider>,
        { router, queryClient, nuqs: { hasMemory: true } }
      )
      await screen.findByText('initial-log')
      const postgresFilter = screen.getByRole('checkbox', { name: /^Postgres/ })
      const refreshButton = screen.getByRole('button', { name: 'Refresh logs' })
      const liveButton = screen.getByRole('button', { name: 'Live' })
      const table = screen.getByRole<HTMLTableElement>('table')
      await waitFor(() => expect(postgresFilter).toHaveAccessibleName(/\b1\b/))

      await waitFor(() => expect(refreshButton).toBeEnabled())
      let completeRefresh = () => {}
      pendingRefresh = new Promise<void>((resolve) => {
        completeRefresh = resolve
      })
      fireEvent.click(refreshButton)
      expect(await screen.findByRole('button', { name: 'Load more' })).toBeDisabled()
      expect(screen.getByText('initial-log')).toBeVisible()
      let tableOpacity = 1
      let element: HTMLElement | null = table
      while (element) {
        tableOpacity *= Number(getComputedStyle(element).opacity || '1')
        element = element.parentElement
      }
      expect(tableOpacity).toBe(1)
      completeRefresh()
      await waitFor(() => expect(refreshButton).toBeEnabled())
      pendingRefresh = undefined

      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      rows.push(createRow('first-arrival'), {
        ...createRow('late-arrival'),
        timestamp: rows[0].timestamp - 30_000_000,
      })
      fireEvent.click(liveButton)
      await waitForLiveUpdate(() => {
        expect(postgresFilter).toHaveAccessibleName(/\b3\b/)
        expect(screen.getByText('first-arrival')).toBeInTheDocument()
        expect(screen.getByText(/No more data to load/)).toHaveTextContent('3 of 3 rows')
      })
      expect(getLogSequence(table)).toEqual([
        'first-arrival',
        'late-arrival',
        'refresh',
        'initial-log',
      ])
      const separator = screen.getByText('Refresh', { exact: true })
      expect(separator.closest('tr')).toHaveTextContent(
        /\d{2} \w{3} \d{2} \d{2}:\d{2}:\d{2}Refresh/
      )
      expect(separator.closest('tr')).not.toHaveAttribute('tabindex')
      fireEvent.click(separator)
      expect(within(table).queryAllByRole('row', { selected: true })).toEqual([])
      await act(async () => {})

      rows.push(createRow('second-arrival'))
      await act(async () => vi.advanceTimersByTimeAsync(10_000))
      await waitForLiveUpdate(() => {
        expect(postgresFilter).toHaveAccessibleName(/\b4\b/)
        expect(screen.getByText('second-arrival')).toBeInTheDocument()
        expect(screen.getByText(/No more data to load/)).toHaveTextContent('4 of 4 rows')
      })
      expect(getLogSequence(table)).toEqual([
        'second-arrival',
        'refresh',
        'first-arrival',
        'late-arrival',
        'refresh',
        'initial-log',
      ])
      expect(screen.getAllByText('initial-log')).toHaveLength(1)
      expect(screen.getAllByText('first-arrival')).toHaveLength(1)
      expect(requests).toHaveLength(10)

      await act(async () => vi.advanceTimersByTimeAsync(10_000))
      await waitForLiveUpdate(() => expect(requests).toHaveLength(12))
      expect(screen.getAllByText('Refresh', { exact: true })).toHaveLength(2)

      fireEvent.click(liveButton)
      const requestsAfterPause = requests.length
      rows.push(createRow('paused-arrival'))
      await act(async () => vi.advanceTimersByTimeAsync(30_000))
      expect(requests).toHaveLength(requestsAfterPause)
      expect(screen.queryByText('paused-arrival')).not.toBeInTheDocument()
      expect(postgresFilter).toHaveAccessibleName(/\b4\b/)
      expect(screen.getAllByText('Refresh', { exact: true })).toHaveLength(2)

      const sameTimestamp = Date.now()
      const clock = vi.spyOn(Date, 'now').mockReturnValue(sameTimestamp)
      fireEvent.click(refreshButton)
      await waitForLiveUpdate(() => expect(screen.getByText('paused-arrival')).toBeVisible())
      const refreshStatus = screen.getByRole('status', { name: 'Refresh updates' })
      const firstAnnouncement = refreshStatus.textContent
      expect(refreshStatus).toHaveTextContent('added 1 new log')
      rows.push(createRow('manual-arrival'))
      fireEvent.click(refreshButton)
      await waitForLiveUpdate(() => expect(screen.getByText('manual-arrival')).toBeVisible())
      expect(refreshStatus).toHaveTextContent('added 1 new log')
      expect(refreshStatus.textContent).not.toBe(firstAnnouncement)
      clock.mockRestore()
      unmount()
    },
    20_000
  )
})
