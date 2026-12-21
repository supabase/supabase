import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { TimestampInfoProvider } from 'ui-patterns/TimestampInfo'
import { describe, expect, test } from 'vitest'

import { WorkflowLogs } from './WorkflowLogs'
import type { Branch } from '@/data/branches/branches-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type WorkflowRuns = components['schemas']['ListActionRunResponse_Output']

mockAnimationsApi()

const branch: Branch = {
  id: 'branch-id',
  name: 'preview',
  project_ref: 'preview-project',
  parent_project_ref: 'parent-project',
  is_default: false,
  persistent: false,
  status: 'MIGRATIONS_FAILED',
  created_at: '2025-01-01T12:00:00Z',
  updated_at: '2025-01-01T12:00:00Z',
  with_data: false,
}

function run(day: number, status?: WorkflowRuns[number]['run_steps'][number]['status']) {
  const created_at = `2025-01-0${day}T12:00:00Z`

  return {
    id: `run-${day}`,
    branch_id: branch.id,
    created_at,
    updated_at: created_at,
    check_run_id: null,
    workdir: null,
    run_steps: status ? [{ name: 'migrate', status, created_at, updated_at: created_at }] : [],
  } satisfies WorkflowRuns[number]
}

function mockRuns(runs: WorkflowRuns) {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/actions',
    response: () => HttpResponse.json<WorkflowRuns>(runs),
  })
}

function renderLogs(status: Branch['status'] = branch.status) {
  customRender(
    <TimestampInfoProvider timezone="UTC">
      <WorkflowLogs branch={{ ...branch, status }} />
    </TimestampInfoProvider>
  )
  return screen.getByRole('button', { name: 'View Logs' })
}

// The trigger's warning is a decorative SVG with no accessible label.
const warningIcon = (trigger: HTMLElement) => trigger.querySelector('svg')

describe('WorkflowLogs', () => {
  test('shows a failed run before opening and refreshes the list when opened', async () => {
    const user = userEvent.setup()
    mockRuns([run(1, 'DEAD')])
    const trigger = renderLogs('FUNCTIONS_DEPLOYED')

    await waitFor(() => expect(warningIcon(trigger)).toBeInTheDocument())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    mockRuns([run(2, 'EXITED'), run(1, 'DEAD')])
    await user.click(trigger)

    const dialog = await screen.findByRole('dialog', { name: 'Workflow logs for preview' })
    expect(await within(dialog).findByText('02 Jan 25 12:00:00')).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Migrations\s*:\s*failed/ })).toBeVisible()
    await user.keyboard('{Escape}')
    expect(warningIcon(trigger)).toBeNull()
  })

  test('shows only the timestamp for a run without steps despite the legacy failure status', async () => {
    const user = userEvent.setup()
    mockRuns([run(2), run(1, 'DEAD')])
    const trigger = renderLogs()

    await user.click(trigger)
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByRole('button', { name: '02 Jan 25 12:00:00' })).toBeVisible()
    await user.keyboard('{Escape}')
    expect(warningIcon(trigger)).toBeNull()
  })

  test('does not warn when there is no workflow history', async () => {
    const user = userEvent.setup()
    mockRuns([])
    const trigger = renderLogs()

    await user.click(trigger)
    expect(await screen.findByText('No workflow runs found.')).toBeVisible()
    await user.keyboard('{Escape}')
    expect(warningIcon(trigger)).toBeNull()
  })
})
