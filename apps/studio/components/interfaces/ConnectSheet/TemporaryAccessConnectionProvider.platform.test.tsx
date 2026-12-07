import { QueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { FeatureFlagContext, LOCAL_STORAGE_KEYS } from 'common'
import { HttpResponse } from 'msw'
import { afterEach, expect, test, vi } from 'vitest'

import { TemporaryAccessConnectionProvider } from './TemporaryAccessConnectionProvider'
import { TemporaryAccessRoleField } from './TemporaryAccessRoleField'
import { FeaturePreviewContextProvider } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

afterEach(() => localStorage.removeItem(LOCAL_STORAGE_KEYS.UI_PREVIEW_JIT_DB_ACCESS))

function renderRolePicker() {
  localStorage.setItem(LOCAL_STORAGE_KEYS.UI_PREVIEW_JIT_DB_ACCESS, 'true')
  mockProjectGrantContext({ ref: 'default' })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const result = customRender(
    <FeatureFlagContext.Provider
      value={{ configcat: { jitDbAccess: true }, posthog: {}, hasLoaded: true }}
    >
      <FeaturePreviewContextProvider>
        <TemporaryAccessConnectionProvider mode="direct">
          <TemporaryAccessRoleField />
        </TemporaryAccessConnectionProvider>
      </FeaturePreviewContextProvider>
    </FeatureFlagContext.Provider>,
    {
      queryClient,
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  )
  return { ...result, queryClient }
}

test('selects an active granted role by default and allows choosing the database password', async () => {
  const user = userEvent.setup()
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () =>
      HttpResponse.json<components['schemas']['JitAccessResponse_Output']>({
        user_roles: [{ role: 'expired_reader', expires_at: 1 }, { role: 'reporting_reader' }],
      }),
  })
  renderRolePicker()
  const picker = await screen.findByRole('combobox', { name: 'Role' })
  expect(picker).toHaveTextContent('reporting_reader')
  await user.click(picker)
  await user.click(screen.getByRole('option', { name: 'Database password' }))
  expect(picker).toHaveTextContent('Database password')
})

test('shares the personal-access query and treats no mapping as a successful empty result', async () => {
  const response = vi.fn(() => new HttpResponse<never>(null, { status: 406 }))
  addAPIMock({ method: 'get', path: '/v1/projects/:ref/database/jit', response })
  const { queryClient } = renderRolePicker()
  await vi.waitFor(() =>
    expect(queryClient.getQueryState(['projects', 'default', 'jit-db-access-status'])?.status).toBe(
      'success'
    )
  )
  expect(screen.queryByRole('combobox', { name: 'Role' })).not.toBeInTheDocument()
  expect(response).toHaveBeenCalledTimes(1)
})
