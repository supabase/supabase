import { untrustedSql } from '@supabase/pg-meta'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ChartConfig } from './ChartConfig'
import { UtilityPanel } from './UtilityPanel'
import type { UpsertContentPayload } from '@/data/content/content-upsert-mutation'
import { SqlEditorSaveCoordinatorProvider } from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'
import { createTabsState, TabsStateContext } from '@/state/tabs'

const { upsertContentMock, toastErrorMock } = vi.hoisted(() => ({
  upsertContentMock: vi.fn<
    (vars: { projectRef: string; payload: UpsertContentPayload }) => Promise<null>
  >(async () => null),
  toastErrorMock: vi.fn(),
}))

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
    useParams: () => ({ ref: 'default' }),
  }
})

vi.mock('sonner', () => ({
  toast: {
    error: toastErrorMock,
    success: vi.fn(),
  },
}))

vi.mock('@/data/content/content-upsert-mutation', async () => {
  const { useMutation } = await import('@tanstack/react-query')
  return {
    upsertContent: upsertContentMock,
    useContentUpsertMutation: (options?: {
      onError?: (err: unknown, vars: unknown, ctx: unknown) => void
      onSuccess?: (data: unknown, vars: unknown, ctx: unknown) => void
    }) =>
      useMutation({
        mutationFn: (vars: { projectRef: string; payload: UpsertContentPayload }) =>
          upsertContentMock(vars),
        onError: options?.onError,
        onSuccess: options?.onSuccess,
      }),
  }
})

vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsSqlEditorManualSaveEnabled: () => true,
}))

vi.mock('@/lib/telemetry/track', () => ({
  useTrack: () => vi.fn(),
}))

vi.mock('./UtilityTabResults', () => ({
  UtilityTabResults: () => <div data-testid="results" />,
}))

vi.mock('./ChartConfig', () => ({
  ChartConfig: ({
    config,
    onConfigChange,
  }: {
    config: ChartConfig
    onConfigChange: (next: ChartConfig) => void
  }) => (
    <div>
      <span data-testid="chart-x">{config.xKey}</span>
      <span data-testid="chart-y">{config.yKey}</span>
      <button
        type="button"
        tabIndex={0}
        onClick={() => onConfigChange({ ...config, xKey: 'created_at' })}
      >
        Set X
      </button>
      <button
        type="button"
        tabIndex={0}
        onClick={() => onConfigChange({ ...config, yKey: 'count' })}
      >
        Set Y
      </button>
    </div>
  ),
}))

function createDeferred<T = null>() {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const SNIPPET_ID = 'chart-snippet-1'

function getStoredChart() {
  const snippet = sqlEditorState.snippets[SNIPPET_ID]?.snippet
  if (!snippet || snippet.type !== 'sql') return undefined
  return snippet.content?.chart
}

function seedSnippet(chart?: ChartConfig) {
  sqlEditorState.snippets = {
    [SNIPPET_ID]: {
      projectRef: 'default',
      splitSizes: [50, 50],
      snippet: {
        id: SNIPPET_ID,
        type: 'sql',
        name: 'Chart query',
        description: '',
        visibility: 'user',
        project_id: 1,
        owner_id: 1,
        folder_id: null,
        favorite: false,
        inserted_at: '2026-01-01T00:00:00.000Z',
        updated_at: '2026-01-01T00:00:00.000Z',
        status: 'saved',
        content: {
          content_id: SNIPPET_ID,
          schema_version: '1',
          unchecked_sql: untrustedSql('select created_at, count(*) from users group by 1'),
          ...(chart ? { chart } : {}),
        },
      },
    },
  }
}

function renderPanel() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const tabsStore = createTabsState('default')
  return render(
    <QueryClientProvider client={queryClient}>
      <TabsStateContext.Provider value={tabsStore}>
        <SqlEditorSaveCoordinatorProvider>
          <UtilityPanel
            id={SNIPPET_ID}
            activeTab="chart"
            onDebug={vi.fn()}
            buildDebugPrompt={() => ''}
          />
        </SqlEditorSaveCoordinatorProvider>
      </TabsStateContext.Provider>
    </QueryClientProvider>
  )
}

describe('UtilityPanel chart optimistic updates', () => {
  beforeEach(() => {
    upsertContentMock.mockReset()
    upsertContentMock.mockResolvedValue(null)
    toastErrorMock.mockReset()
    sqlEditorState.needsSaving.clear()
    seedSnippet({
      type: 'bar',
      cumulative: false,
      xKey: '',
      yKey: '',
      showLabels: false,
      showGrid: false,
    })
  })

  it('applies optimistic chart updates immediately so rapid X and Y selections preserve both axes', async () => {
    const firstWrite = createDeferred<null>()
    const secondWrite = createDeferred<null>()
    upsertContentMock
      .mockImplementationOnce(() => firstWrite.promise)
      .mockImplementationOnce(() => secondWrite.promise)

    renderPanel()

    fireEvent.click(screen.getByRole('button', { name: 'Set X' }))

    // Optimistic store update happens synchronously before waiting in the queue.
    expect(getStoredChart()?.xKey).toBe('created_at')
    await waitFor(() => expect(screen.getByTestId('chart-x')).toHaveTextContent('created_at'))

    fireEvent.click(screen.getByRole('button', { name: 'Set Y' }))

    expect(getStoredChart()).toMatchObject({
      xKey: 'created_at',
      yKey: 'count',
    })
    await waitFor(() => {
      expect(screen.getByTestId('chart-x')).toHaveTextContent('created_at')
      expect(screen.getByTestId('chart-y')).toHaveTextContent('count')
    })

    await waitFor(() => expect(upsertContentMock).toHaveBeenCalledTimes(1))
    expect(upsertContentMock.mock.calls[0]?.[0].payload.content).toMatchObject({
      chart: { xKey: 'created_at', yKey: '' },
    })

    await act(async () => {
      firstWrite.resolve(null)
    })

    await waitFor(() => expect(upsertContentMock).toHaveBeenCalledTimes(2))
    expect(upsertContentMock.mock.calls[1]?.[0].payload.content).toMatchObject({
      chart: { xKey: 'created_at', yKey: 'count' },
    })

    await act(async () => {
      secondWrite.resolve(null)
    })

    expect(getStoredChart()).toMatchObject({
      xKey: 'created_at',
      yKey: 'count',
    })
    expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('saved')
  })

  it('rolls back local chart config and shows an error toast when chart persistence fails, then recovers on retry', async () => {
    upsertContentMock
      .mockRejectedValueOnce(new Error('network failure'))
      .mockResolvedValueOnce(null)

    renderPanel()

    fireEvent.click(screen.getByRole('button', { name: 'Set X' }))
    expect(getStoredChart()?.xKey).toBe('created_at')

    await waitFor(() => expect(toastErrorMock).toHaveBeenCalledTimes(1))
    expect(toastErrorMock).toHaveBeenCalledWith('Failed to update chart. Please try again.')
    expect(getStoredChart()?.xKey).toBe('')
    await waitFor(() => expect(screen.getByTestId('chart-x')).toHaveTextContent(''))

    // Retry succeeds and retains the selected axis.
    fireEvent.click(screen.getByRole('button', { name: 'Set X' }))
    await waitFor(() => expect(upsertContentMock).toHaveBeenCalledTimes(2))
    expect(getStoredChart()?.xKey).toBe('created_at')
    expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('saved')
  })
})
