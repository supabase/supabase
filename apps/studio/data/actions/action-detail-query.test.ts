import { describe, expect, it } from 'vitest'

import { getActionRunStatus, type ActionRun } from './action-detail-query'

const toSteps = (statuses: ActionRun['run_steps'][number]['status'][]): ActionRun['run_steps'] =>
  statuses.map((status) => ({ name: 'migrate', status, created_at: '', updated_at: '' }))

describe('getActionRunStatus', () => {
  it.each([
    { statuses: [], expected: 'RUNNING' },
    { statuses: ['EXITED', 'PAUSED'], expected: 'SUCCESS' },
    { statuses: ['EXITED', 'DEAD', 'RUNNING'], expected: 'FAILED' },
    { statuses: ['EXITED', 'RUNNING'], expected: 'RUNNING' },
    { statuses: ['DEAD'], expected: 'FAILED' },
    { statuses: ['PAUSED', 'RESTARTING'], expected: 'RUNNING' },
  ] as const)('returns $expected for steps $statuses', ({ statuses, expected }) => {
    expect(getActionRunStatus(toSteps([...statuses]))).toBe(expected)
  })
})
