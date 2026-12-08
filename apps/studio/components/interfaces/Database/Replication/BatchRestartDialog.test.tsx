import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { BatchRestartDialog } from './BatchRestartDialog'
import { getStatusName } from './Pipeline.utils'
import { PipelineStatePill } from './PipelineStatePill'
import { PipelineStatusName } from './Replication.constants'
import { RestartTableDialog } from './RestartTableDialog'
import { replicationKeys } from '@/data/replication/keys'
import type { ReplicationPipelineTableStatus } from '@/data/replication/pipeline-replication-status-query'
import { useReplicationPipelineStatusQuery } from '@/data/replication/pipeline-status-query'
import {
  PipelineRequestStatusProvider,
  usePipelineRequestStatus,
} from '@/state/replication-pipeline-request-status'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

type PipelineStatusResponse = components['schemas']['PipelineStatusResponse_Output']
vi.mock('./RestartCostEstimate', () => ({
  RestartCostEstimate: ({ tables }: { tables: { schema: string; name: string }[] }) => (
    <div data-testid="copy-targets">
      {tables.map(({ schema, name }) => `${schema}.${name}`).join(',')}
    </div>
  ),
}))

const table = (
  id: number,
  state: ReplicationPipelineTableStatus['state']
): ReplicationPipelineTableStatus => ({
  id,
  schema: 'public',
  name: `table_${id}`,
  table_id: id,
  table_name: `public.table_${id}`,
  state,
})

const pipelineRouteOptions = {
  initialUrl: '/project/default/database/pipelines/9',
  routeId: '/project/$ref/database/pipelines/$pipelineId',
}

describe('BatchRestartDialog', () => {
  it.each(['single', 'all'] as const)(
    'blocks an open %s reset when the pipeline starts moving',
    (mode) => {
      const renderDialog = (lifecycleState: 'ready' | 'moving') => (
        <PipelineRequestStatusProvider>
          {mode === 'single' ? (
            <RestartTableDialog
              clusterId={undefined}
              open
              onOpenChange={() => {}}
              lifecycleState={lifecycleState}
              table={table(1, { name: 'following_wal' })}
            />
          ) : (
            <BatchRestartDialog
              clusterId={undefined}
              open
              onOpenChange={() => {}}
              lifecycleState={lifecycleState}
              mode="all"
              tables={[table(1, { name: 'following_wal' })]}
            />
          )}
        </PipelineRequestStatusProvider>
      )
      const { rerender } = customRender(renderDialog('ready'), pipelineRouteOptions)
      const actionName = mode === 'single' ? 'Reset table' : 'Reset all tables'
      expect(screen.getByRole('button', { name: actionName })).toBeEnabled()
      rerender(renderDialog('moving'))
      expect(screen.getByRole('button', { name: actionName })).toBeDisabled()
    }
  )

  it('describes every table reset by the all-errored backend target', async () => {
    const tables = [
      table(1, { name: 'error', reason: 'manual', retry_policy: { policy: 'manual_retry' } }),
      table(2, { name: 'error', reason: 'terminal', retry_policy: { policy: 'no_retry' } }),
      table(3, {
        name: 'error',
        reason: 'timed',
        retry_policy: { policy: 'timed_retry', next_retry: '2026-07-21T12:00:00Z' },
      }),
      table(4, { name: 'following_wal' }),
    ]

    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
      response: () =>
        HttpResponse.json<PipelineStatusResponse>({
          pipeline_id: '9',
          status: { name: 'stopped' },
        }),
    })
    const requests: unknown[] = []
    const onOpenChange = vi.fn()
    addAPIMock({
      method: 'post',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/rollback-tables',
      response: async ({ request }) => {
        requests.push(await request.json())
        return HttpResponse.json<components['schemas']['RollbackTablesResponse_Output']>({
          pipeline_id: '9',
          tables: [1, 2, 3].map((table_id) => ({ table_id, new_state: { name: 'queued' } })),
        })
      },
    })

    customRender(
      <PipelineRequestStatusProvider>
        <BatchRestartDialog
          clusterId={undefined}
          open
          onOpenChange={onOpenChange}
          mode="errored"
          tables={tables}
          tableSyncCopy={{ type: 'include_tables', table_ids: [1, 2] }}
        />
      </PipelineRequestStatusProvider>,
      pipelineRouteOptions
    )

    expect(screen.getByText(/saved replication progress for 3 failed tables/)).toBeInTheDocument()
    expect(
      screen.getByText(
        /Existing source rows are copied again for 2 of 3 tables\. The remaining table skips initial sync/
      )
    ).toBeInTheDocument()
    expect(screen.getByTestId('copy-targets')).toHaveTextContent('public.table_1,public.table_2')

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Reset failed tables' }))
    })

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(requests).toEqual([{ target: { type: 'all_errored_tables' } }])
  })

  it('uses singular copy when resetting the only table', () => {
    customRender(
      <PipelineRequestStatusProvider>
        <BatchRestartDialog
          clusterId={undefined}
          open
          onOpenChange={vi.fn()}
          mode="all"
          tables={[table(1, { name: 'following_wal' })]}
          tableSyncCopy={{ type: 'include_tables', table_ids: [1] }}
        />
      </PipelineRequestStatusProvider>,
      pipelineRouteOptions
    )

    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveTextContent('saved replication progress for the table')
    expect(dialog).toHaveTextContent('When replication resumes, its destination data is deleted.')
    expect(dialog).toHaveTextContent('Existing source rows are copied again.')
  })

  it('explains that skipping initial sync still deletes destination data after a reset', () => {
    customRender(
      <PipelineRequestStatusProvider>
        <RestartTableDialog
          clusterId={undefined}
          open
          table={table(1, { name: 'following_wal' })}
          tableSyncCopy={{ type: 'skip_all_tables' }}
          pipelineStatusName={PipelineStatusName.STOPPED}
          onOpenChange={vi.fn()}
        />
      </PipelineRequestStatusProvider>,
      pipelineRouteOptions
    )

    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveTextContent('When replication resumes, its destination data is deleted.')
    expect(dialog).toHaveTextContent('Initial sync is skipped, so only new changes are replicated.')
    expect(dialog).toHaveTextContent('A stopped pipeline stays stopped until you start it.')
    expect(screen.getByTestId('copy-targets')).toBeEmptyDOMElement()
  })

  it.each([
    {
      target: 'all',
      initialStatus: 'started',
      optimisticLabel: 'Stopping',
      nextStatus: 'starting',
      nextLabel: 'Starting',
    },
    {
      target: 'single',
      initialStatus: 'started',
      optimisticLabel: 'Stopping',
      nextStatus: 'starting',
      nextLabel: 'Starting',
    },
    {
      target: 'all',
      initialStatus: 'stopped',
      optimisticLabel: 'Stopped',
      nextStatus: 'stopped',
      nextLabel: 'Stopped',
    },
    {
      target: 'single',
      initialStatus: 'stopped',
      optimisticLabel: 'Stopped',
      nextStatus: 'stopped',
      nextLabel: 'Stopped',
    },
  ] as const)(
    'resets $target tables while honoring a $initialStatus pipeline',
    async ({ target, initialStatus, optimisticLabel, nextStatus, nextLabel }) => {
      const onOpenChange = vi.fn()
      const onResetStart = vi.fn()
      const onResetComplete = vi.fn()
      const requests: unknown[] = []
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      let backendStatus: PipelineStatusResponse['status']['name'] = initialStatus
      let complete = () => {}
      const response = new Promise<void>((resolve) => {
        complete = resolve
      })
      addAPIMock({
        method: 'get',
        path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
        response: () =>
          HttpResponse.json<PipelineStatusResponse>({
            pipeline_id: '9',
            status: { name: backendStatus },
          }),
      })
      addAPIMock({
        method: 'post',
        path: '/platform/replication/:ref/pipelines/:pipeline_id/rollback-tables',
        response: async ({ request }) => {
          requests.push(await request.json())
          await response
          return HttpResponse.json<components['schemas']['RollbackTablesResponse_Output']>({
            pipeline_id: '9',
            tables: [{ table_id: 1, new_state: { name: 'queued' } }],
          })
        },
      })
      customRender(
        <PipelineRequestStatusProvider>
          <RestartDialogWithStatus
            target={target}
            onOpenChange={onOpenChange}
            onResetStart={onResetStart}
            onResetComplete={onResetComplete}
          />
        </PipelineRequestStatusProvider>,
        { ...pipelineRouteOptions, queryClient }
      )
      await screen.findByText(initialStatus === 'started' ? 'Running' : 'Stopped')
      const dialog = screen.getByRole('alertdialog')
      expect(dialog).toHaveTextContent('saved replication progress')
      expect(dialog).toHaveTextContent('When replication resumes, its destination data is deleted')
      expect(dialog).toHaveTextContent('source rows are copied again')
      if (initialStatus === 'started') {
        expect(dialog).toHaveTextContent('The pipeline restarts automatically.')
        expect(dialog).toHaveTextContent("Other tables' unfinished initial syncs also start over.")
      } else {
        expect(dialog).toHaveTextContent('A stopped pipeline stays stopped until you start it.')
        expect(dialog).not.toHaveTextContent('The pipeline restarts automatically.')
      }
      fireEvent.click(
        screen.getByRole('button', {
          name: target === 'all' ? 'Reset all tables' : 'Reset table',
        })
      )
      expect(onResetStart).toHaveBeenCalledWith(target === 'all' ? [1] : 1)
      expect(screen.getByText(optimisticLabel)).toBeInTheDocument()
      backendStatus = nextStatus
      await act(async () => {
        await queryClient.invalidateQueries(
          { queryKey: replicationKeys.pipelinesStatus('default', '9') },
          { cancelRefetch: false }
        )
      })
      expect(screen.getByText(optimisticLabel)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Resetting…' })).toBeDisabled()
      await act(async () => {
        complete()
      })
      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
      expect(onResetComplete).toHaveBeenCalledWith(target === 'all' ? [1] : 1)
      await waitFor(() => expect(screen.getByText(nextLabel)).toBeInTheDocument())
      expect(requests).toEqual([
        {
          target: target === 'all' ? { type: 'all_tables' } : { type: 'single_table', table_id: 1 },
        },
      ])
    }
  )

  it.each(['all', 'single'] as const)(
    'keeps the $target reset dialog open after an error',
    async (target) => {
      const onOpenChange = vi.fn()
      const onResetStart = vi.fn()
      const onResetComplete = vi.fn()

      addAPIMock({
        method: 'get',
        path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
        response: () =>
          HttpResponse.json<PipelineStatusResponse>({
            pipeline_id: '9',
            status: { name: 'started' },
          }),
      })
      addAPIMock({
        method: 'post',
        path: '/platform/replication/:ref/pipelines/:pipeline_id/rollback-tables',
        response: () =>
          HttpResponse.json<APIErrorBody>({ message: 'Unable to reset tables' }, { status: 500 }),
      })

      customRender(
        <PipelineRequestStatusProvider>
          <RestartDialogWithStatus
            target={target}
            onOpenChange={onOpenChange}
            onResetStart={onResetStart}
            onResetComplete={onResetComplete}
          />
        </PipelineRequestStatusProvider>,
        pipelineRouteOptions
      )

      await screen.findByText('Running')
      fireEvent.click(
        screen.getByRole('button', {
          name: target === 'all' ? 'Reset all tables' : 'Reset table',
        })
      )

      await waitFor(() => {
        expect(onResetComplete).toHaveBeenCalledWith(target === 'all' ? [1] : 1)
      })
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(
        screen.getByRole('button', {
          name: target === 'all' ? 'Reset all tables' : 'Reset table',
        })
      ).toBeEnabled()
    }
  )
})

const RestartDialogWithStatus = ({
  target,
  onOpenChange,
  onResetStart,
  onResetComplete,
}: {
  target: 'single' | 'all'
  onOpenChange: (open: boolean) => void
  onResetStart: (tableIds: number[] | number) => void
  onResetComplete: (tableIds: number[] | number) => void
}) => {
  const { data, error, isPending, isError, isSuccess } = useReplicationPipelineStatusQuery({
    projectRef: 'default',
    pipelineId: '9',
  })
  const { getRequestStatus } = usePipelineRequestStatus()
  const pipelineStatusName = getStatusName(data?.status)
  return (
    <>
      <PipelineStatePill
        pipelineStatus={data?.status}
        error={error}
        isLoading={isPending}
        isError={isError}
        isSuccess={isSuccess}
        requestStatus={getRequestStatus('9')}
      />
      {target === 'all' ? (
        <BatchRestartDialog
          clusterId={undefined}
          open
          mode="all"
          tables={[table(1, { name: 'following_wal' })]}
          pipelineStatusName={pipelineStatusName}
          onOpenChange={onOpenChange}
          onResetStart={onResetStart}
          onResetComplete={onResetComplete}
        />
      ) : (
        <RestartTableDialog
          clusterId={undefined}
          open
          table={table(1, { name: 'following_wal' })}
          pipelineStatusName={pipelineStatusName}
          onOpenChange={onOpenChange}
          onResetStart={onResetStart}
          onResetComplete={onResetComplete}
        />
      )}
    </>
  )
}
