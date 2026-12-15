import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'

import { mockAccess } from './JitDbAccessConfiguration.test-fixtures'
import { JitDbAccessInfo } from './JitDbAccessInfo'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { allPermissionsFor } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

beforeEach(() => {
  mockPermissions(allPermissionsFor(['test-org']))
})

function renderAccess({ dbHost = '', roles = ['reader'] } = {}) {
  mockAccess({ dbHost })
  customRender(<JitDbAccessInfo roles={roles.map((role) => ({ role }))} />, {
    profileContext: createMockProfileContext(),
    authContext: createMockAuthContext(),
  })
}

test.each([['reporting:reader'], ['reader', 'reporting:reader']])(
  'copies an SSL URI with an encoded role for grants %j',
  async (...roles) => {
    const user = userEvent.setup()
    renderAccess({ dbHost: 'db.default.supabase.co', roles })
    if (roles.length === 1) {
      expect(screen.queryByRole('combobox', { name: 'Connect as' })).not.toBeInTheDocument()
    }
    if (roles.length > 1) {
      await user.click(await screen.findByRole('combobox', { name: 'Connect as' }))
      await user.click(
        within(await screen.findByRole('listbox')).getByRole('option', { name: 'reporting:reader' })
      )
    }
    const buttons = await screen.findAllByRole('button', { name: 'Copy' })
    await waitFor(() => expect(buttons[0]).toBeEnabled())
    await user.click(buttons[buttons.length - 1])
    expect(await navigator.clipboard.readText()).toBe(
      'postgresql://reporting%3Areader:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
    )
  }
)

test('disables copying when the database host is missing', async () => {
  renderAccess()
  expect(await screen.findByText('Connection string unavailable.')).toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Connection string' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument()
})

test('omits Connect as when only one of several granted roles is active', async () => {
  mockAccess({ dbHost: 'db.default.supabase.co' })
  customRender(
    <JitDbAccessInfo
      roles={[{ role: 'expired_reader', expires_at: 1 }, { role: 'active_reader' }]}
    />,
    {
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  )
  expect(await screen.findByRole('textbox', { name: 'Connection string' })).toHaveValue(
    'postgresql://active_reader:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
  )
  expect(screen.getByText('expired_reader')).toBeInTheDocument()
  expect(screen.getByText('active_reader')).toBeInTheDocument()
  expect(screen.queryByRole('combobox', { name: 'Connect as' })).not.toBeInTheDocument()
})
