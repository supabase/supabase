import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { VercelDisconnectDialog } from './VercelDisconnectDialog'
import type { VercelConnectionEnvVarsData } from '@/data/integrations/integrations-vercel-connection-env-vars-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('@/lib/constants', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/constants')>()
  return { ...actual, IS_PLATFORM: true }
})

const CONNECTION_ID = 'connection-1'
const ENV_VARS_PATH = '/platform/integrations/vercel/connections/:connection_id/env-vars'

const ENV_VARS: VercelConnectionEnvVarsData = {
  env_vars: [
    { id: 'prod-url', key: 'SUPABASE_URL', target: ['production'], git_branch: null },
    { id: 'prod-anon', key: 'SUPABASE_ANON_KEY', target: ['production'], git_branch: null },
    { id: 'dev-url', key: 'SUPABASE_URL', target: ['development'], git_branch: null },
    { id: 'branch-url', key: 'SUPABASE_URL', target: ['preview'], git_branch: 'feature-x' },
  ],
}

function renderDialog() {
  const onConfirm = vi.fn()
  customRender(
    <VercelDisconnectDialog connectionId={CONNECTION_ID} onConfirm={onConfirm} onClose={vi.fn()} />
  )
  return { onConfirm, user: userEvent.setup() }
}

describe('VercelDisconnectDialog', () => {
  test('lists variables by environment and preview branch with nothing selected', async () => {
    addAPIMock({
      method: 'get',
      path: ENV_VARS_PATH,
      response: () => HttpResponse.json<VercelConnectionEnvVarsData>(ENV_VARS),
    })
    renderDialog()

    expect(await screen.findByRole('checkbox', { name: /Production \(2\)/ })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Development \(1\)/ })).not.toBeChecked()
    expect(
      screen.getByRole('checkbox', { name: /Preview branch: feature-x \(1\)/ })
    ).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Disconnect' })).toBeEnabled()
  })

  test('disconnecting with nothing selected keeps every variable', async () => {
    addAPIMock({
      method: 'get',
      path: ENV_VARS_PATH,
      response: () => HttpResponse.json<VercelConnectionEnvVarsData>(ENV_VARS),
    })
    const { onConfirm, user } = renderDialog()

    await screen.findByRole('checkbox', { name: /Production \(2\)/ })
    await user.click(screen.getByRole('button', { name: 'Disconnect' }))

    expect(onConfirm).toHaveBeenCalledWith([])
  })

  test('only the selected variables are sent for deletion', async () => {
    addAPIMock({
      method: 'get',
      path: ENV_VARS_PATH,
      response: () => HttpResponse.json<VercelConnectionEnvVarsData>(ENV_VARS),
    })
    const { onConfirm, user } = renderDialog()

    // Select the whole Production group, then only the preview branch copy of SUPABASE_URL. Groups
    // render Production, Development, then branches, so the branch copy is the last unchecked one.
    await user.click(await screen.findByRole('checkbox', { name: /Production \(2\)/ }))
    const unselectedUrls = screen.getAllByRole('checkbox', { name: 'SUPABASE_URL', checked: false })
    await user.click(unselectedUrls[unselectedUrls.length - 1])
    await user.click(
      await screen.findByRole('button', { name: /Disconnect and delete 3 variables/ })
    )

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onConfirm.mock.calls[0][0].toSorted()).toEqual(['branch-url', 'prod-anon', 'prod-url'])
  })

  test('still allows disconnecting when the variables fail to load', async () => {
    addAPIMock({
      method: 'get',
      path: ENV_VARS_PATH,
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Installation not found' }, { status: 404 }),
    })
    const { onConfirm, user } = renderDialog()

    expect(await screen.findByText(/Couldn't load the variables in Vercel/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Disconnect' }))

    expect(onConfirm).toHaveBeenCalledWith([])
  })
})
