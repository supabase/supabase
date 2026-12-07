import { describe, expect, test } from 'vitest'

import {
  getPipelineDeleteErrorMessage,
  getPipelineDisplayState,
  getPipelineLegacyLogsUrl,
  getPipelineLifecycleActions,
  getPipelineUnifiedLogsUrl,
  getRestartRequestStatus,
  isPipelineGoneError,
  isPipelineLifecycleChanging,
  resolvePipelineCopies,
} from './Pipeline.utils'
import { PipelineStatusName } from './Replication.constants'
import { PipelineStatusRequestStatus } from '@/state/replication-pipeline-request-status'

describe('restart feedback', () => {
  test.each([PipelineStatusName.STARTED, PipelineStatusName.FAILED])(
    'shows Stopping when an active pipeline (%s) restarts',
    (status) => {
      expect(getPipelineDisplayState(getRestartRequestStatus(status), status).label).toBe(
        'Stopping'
      )
    }
  )

  test.each([
    PipelineStatusName.STOPPED,
    PipelineStatusName.STARTING,
    PipelineStatusName.STOPPING,
    PipelineStatusName.UNKNOWN,
    undefined,
  ])('keeps the backend state for %s', (status) => {
    expect(getRestartRequestStatus(status)).toBe(PipelineStatusRequestStatus.None)
    expect(getPipelineDisplayState(getRestartRequestStatus(status), status)).toEqual(
      getPipelineDisplayState(undefined, status)
    )
  })
})

describe('Pipelines logs links', () => {
  test.each(['150', '03dg2o5teb2eucxr9ggh3uie6', 'opaque:id'])(
    'filters unified logs to Pipelines and pipeline %s',
    (pipelineId) => {
      const url = new URL(
        getPipelineUnifiedLogsUrl({ projectRef: 'project', pipelineId }),
        'http://localhost'
      )
      expect(url.pathname).toBe('/project/project/logs')
      expect(url.searchParams.get('filter')).toBe(
        `log_type:eq:pipelines,pipeline_id:eq:${pipelineId}`
      )
    }
  )

  test('filters unified logs to Pipelines without a pipeline', () => {
    const url = new URL(getPipelineUnifiedLogsUrl({ projectRef: 'project' }), 'http://localhost')
    expect(url.searchParams.get('filter')).toBe('log_type:eq:pipelines')
  })

  test.each(['150', '03dg2o5teb2eucxr9ggh3uie6'])(
    'filters the legacy collection to pipeline %s',
    (pipelineId) => {
      const url = new URL(
        getPipelineLegacyLogsUrl({ projectRef: 'project', pipelineId }),
        'http://localhost'
      )
      expect(url.pathname).toBe('/project/project/logs/pipelines-logs')
      expect(JSON.parse(url.searchParams.get('f')!)).toEqual({ pipeline_id: pipelineId })
    }
  )

  test('opens the full legacy collection without a pipeline', () => {
    expect(getPipelineLegacyLogsUrl({ projectRef: 'project' })).toBe(
      '/project/project/logs/pipelines-logs'
    )
  })
})

describe('merged pipeline status', () => {
  const { STARTED, STOPPED, FAILED } = PipelineStatusName
  const { None, StopRequested, DeleteRequested } = PipelineStatusRequestStatus

  test.each([
    ['ready', STARTED, None, 'Running'],
    ['ready', STOPPED, None, 'Stopped'],
    ['ready', FAILED, None, 'Failed'],
    ['ready', STARTED, StopRequested, 'Stopping'],
    ['ready', STARTED, DeleteRequested, 'Deleting'],
    ['creating', STOPPED, None, 'Creating'],
    ['creating', STARTED, None, 'Creating'],
    ['deleting', STOPPED, None, 'Deleting'],
    ['deleting', STARTED, None, 'Deleting'],
    ['deleting', STARTED, DeleteRequested, 'Deleting'],
    ['moving', STOPPED, None, 'Moving'],
    ['moving', STARTED, StopRequested, 'Moving'],
    ['moved', STOPPED, None, 'Moved'],
    ['unknown', STARTED, None, 'Unknown'],
    [undefined, STARTED, None, 'Running'],
  ] as const)(
    'shows a %s pipeline that is %s with request %s as %s',
    (lifecycle, status, request, label) => {
      expect(getPipelineDisplayState(request, status, lifecycle).label).toBe(label)
    }
  )

  test('says a pipeline whose deletion did not finish is still running', () => {
    expect(getPipelineDisplayState(None, STARTED, 'deleting').message).toContain('still running')
    expect(getPipelineDisplayState(None, STOPPED, 'deleting').message).not.toContain(
      'still running'
    )
  })

  test.each([
    ['ready', { canChange: true, canDelete: true }],
    ['creating', { canChange: false, canDelete: true }],
    ['deleting', { canChange: false, canDelete: true }],
    ['moving', { canChange: false, canDelete: false }],
    ['moved', { canChange: false, canDelete: false }],
    ['unknown', { canChange: false, canDelete: false }],
  ] as const)('allows only the actions a %s pipeline accepts', (lifecycleState, actions) => {
    expect(getPipelineLifecycleActions(lifecycleState)).toEqual(actions)
  })

  test.each([
    ['creating', true],
    ['deleting', true],
    ['moving', true],
    ['ready', false],
    ['moved', false],
    ['unknown', false],
  ] as const)('polls a %s pipeline: %s', (lifecycleState, polled) => {
    expect(isPipelineLifecycleChanging(lifecycleState)).toBe(polled)
  })

  test('treats a deletion of a pipeline that is already gone as done', () => {
    expect(isPipelineGoneError({ code: 404, message: 'Pipeline not found.' })).toBe(true)
    expect(isPipelineGoneError({ code: 409, message: 'Pipeline is running.' })).toBe(false)
  })

  test('explains a deletion refused because another operation holds the pipeline', () => {
    expect(getPipelineDeleteErrorMessage({ code: 423, message: 'Locked' })).toContain(
      'Another operation is running on this pipeline'
    )
    expect(getPipelineDeleteErrorMessage({ code: 409, message: 'Changed.' })).toBe(
      'Failed to delete pipeline: Changed.'
    )
  })
})

describe('pipeline copies across clusters', () => {
  test('shows a pipeline being moved once, from its source cluster, as moving', () => {
    const source = { id: 'p', lifecycle_state: 'ready' } as const
    const target = { id: 'p', lifecycle_state: 'moving' } as const
    const other = { id: 'q', lifecycle_state: 'ready' } as const
    const copies = resolvePipelineCopies([source, target, other])

    expect([source, target, other].map(copies.isMoveTarget)).toEqual([false, true, false])
    expect(copies.lifecycleStateOf(source)).toBe('moving')
    expect(copies.lifecycleStateOf(other)).toBe('ready')
  })

  test('shows a moving copy that no other cluster lists', () => {
    const copy = { id: 'p', lifecycle_state: 'moving' } as const
    const copies = resolvePipelineCopies([copy])

    expect(copies.isMoveTarget(copy)).toBe(false)
    expect(copies.lifecycleStateOf(copy)).toBe('moving')
  })
})
