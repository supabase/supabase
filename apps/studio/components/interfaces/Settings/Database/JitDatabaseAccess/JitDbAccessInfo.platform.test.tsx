import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { beforeEach, expect, test } from 'vitest'

import { mockAccess } from './JitDbAccessConfiguration.test-fixtures'
import { JitDbAccessInfo } from './JitDbAccessInfo'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { allPermissionsFor } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

beforeEach(() => {
  mockPermissions(allPermissionsFor(['test-org']))
})

function renderAccess({ dbHost = '', roles = ['reader'] } = {}) {
  mockAccess({ dbHost })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () =>
      HttpResponse.json<components['schemas']['JitAccessResponse_Output']>({
        user_id: '11111111-1111-4111-8111-111111111111',
        user_roles: roles.map((role) => ({ role })),
      }),
  })
  customRender(<JitDbAccessInfo />, {
    profileContext: createMockProfileContext(),
    authContext: createMockAuthContext(),
  })
}

test.each([['reporting:reader'], ['reader', 'reporting:reader']])(
  'copies an SSL URI with an encoded role for grants %j',
  async (...roles) => {
    const user = userEvent.setup()
    renderAccess({ dbHost: 'db.default.supabase.co', roles })
    if (roles.length > 1)
      await user.click(await screen.findByRole('button', { name: /Assigned 2 roles/ }))
    const buttons = await screen.findAllByRole('button', { name: 'Copy URI' })
    await waitFor(() => expect(buttons[0]).toBeEnabled())
    await user.click(buttons[buttons.length - 1])
    expect(await navigator.clipboard.readText()).toBe(
      'postgres://reporting%3Areader:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
    )
  }
)

test('disables copying when the database host is missing', async () => {
  renderAccess()
  expect(await screen.findByRole('button', { name: 'Copy URI' })).toBeDisabled()
})

test('shows a personal access request failure instead of hiding the section', async () => {
  mockAccess()
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () =>
      HttpResponse.json<APIErrorBody>({ message: 'Service unavailable' }, { status: 500 }),
  })
  customRender(<JitDbAccessInfo />, {
    profileContext: createMockProfileContext(),
    authContext: createMockAuthContext(),
  })
  expect(await screen.findByText('Failed to retrieve member access status')).toBeInTheDocument()
})
