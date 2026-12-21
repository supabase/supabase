import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { LogDrains } from './LogDrains'
import type { LogDrainsData } from '@/data/log-drains/log-drains-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type BackendConnectionTest = components['schemas']['BackendConnectionTest_Output']

mockAnimationsApi()

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: mockToastSuccess, error: mockToastError },
}))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: 'my-project' }),
}))

vi.mock('@/hooks/misc/useCheckEntitlements', () => ({
  useCheckEntitlements: () => ({ hasAccess: true, isLoading: false }),
}))

const DRAINS: LogDrainsData = [
  {
    id: 1,
    token: 'tok-1',
    metadata: { project_ref: 'my-project', type: 'log-drain' },
    name: 'My drain',
    description: '',
    type: 'webhook',
    config: { url: 'https://example.com' },
  },
]

const testDrain = async (result: BackendConnectionTest) => {
  addAPIMock({
    method: 'post',
    path: '/platform/projects/:ref/analytics/log-drains/:token/test',
    response: () => HttpResponse.json<BackendConnectionTest>(result, { status: 201 }),
  })

  const user = userEvent.setup()
  customRender(<LogDrains onNewDrainClick={vi.fn()} onUpdateDrainClick={vi.fn()} />)

  await user.click(await screen.findByRole('button', { name: 'More options' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Test connection' }))
}

describe('LogDrains connection test', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/analytics/log-drains',
      response: () => HttpResponse.json<LogDrainsData>(DRAINS),
    })
  })

  test('shows a success toast when the destination is reachable', async () => {
    await testDrain({ 'connected?': true })

    await vi.waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith('Log drain connection test succeeded')
    )
    expect(mockToastError).not.toHaveBeenCalled()
  })

  test('shows the failure reason when the destination is unreachable', async () => {
    await testDrain({ 'connected?': false, reason: 'econnrefused' })

    await vi.waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith('Log drain connection test failed: econnrefused')
    )
    expect(mockToastSuccess).not.toHaveBeenCalled()
  })
})
