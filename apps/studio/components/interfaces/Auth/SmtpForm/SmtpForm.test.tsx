import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { SmtpForm } from './SmtpForm'
import type { components } from '@/data/api'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type AuthConfigResponse = components['schemas']['GoTrueConfigResponse']

vi.mock('@/lib/constants', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/constants')>()
  return { ...actual, IS_PLATFORM: true }
})

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({ data: { ref: 'default', inserted_at: null } }),
}))

vi.mock('@/hooks/misc/useCheckPermissionsV2', () => ({
  useAsyncCheckPermissionsV2: () => ({ can: true, isLoading: false, isSuccess: true }),
  FGA_PERMISSIONS: {
    PROJECT: {
      AUTH_CONFIG_READ: 'auth_config_read',
      AUTH_CONFIG_WRITE: 'auth_config_write',
    },
  },
}))

const SMTP_CONFIGURED_CONFIG = {
  SMTP_ADMIN_EMAIL: 'admin@example.com',
  SMTP_SENDER_NAME: 'Example',
  SMTP_USER: 'smtp-user',
  SMTP_HOST: 'smtp.example.com',
  SMTP_PASS: 'stored-password-marker',
  SMTP_PORT: '587',
  SMTP_MAX_FREQUENCY: 60,
}

function mockAuthConfig(overrides: Partial<AuthConfigResponse>) {
  addAPIMock({
    method: 'get',
    path: '/platform/auth/:ref/config',
    response: () => HttpResponse.json<AuthConfigResponse>({ ...overrides } as AuthConfigResponse),
  })
}

function mockUpdateAuthConfig(onPatch: (body: unknown) => void, gate?: Promise<void>) {
  addAPIMock({
    method: 'patch',
    path: '/platform/auth/:ref/config',
    response: async ({ request }) => {
      const body = await request.json()
      onPatch(body)
      await gate
      return HttpResponse.json<AuthConfigResponse>({ ...(body as object) } as AuthConfigResponse)
    },
  })
}

describe('SmtpForm', () => {
  test('shows a hidden-password placeholder when a password is already saved', async () => {
    mockAuthConfig(SMTP_CONFIGURED_CONFIG)

    customRender(<SmtpForm />)

    expect(
      await screen.findByText('Stored password is hidden. Enter a new password to replace it.')
    ).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••••••••••')).toBeInTheDocument()
  })

  test('does not show the hidden-password copy or placeholder for a fresh, never-configured setup', async () => {
    mockAuthConfig({})

    customRender(<SmtpForm />)

    await userEvent.click(await screen.findByLabelText('Toggle SMTP'))

    expect(await screen.findByText('Password for your SMTP server.')).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('••••••••••••••••')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Stored password is hidden. Enter a new password to replace it.')
    ).not.toBeInTheDocument()
  })

  test('disables Save changes again once the settings have been saved', async () => {
    mockAuthConfig(SMTP_CONFIGURED_CONFIG)
    const patchBodies: unknown[] = []
    mockUpdateAuthConfig((body) => patchBodies.push(body))

    customRender(<SmtpForm />)

    const senderName = await screen.findByDisplayValue('Example')
    const saveButton = screen.getByRole('button', { name: 'Save changes' })
    expect(saveButton).toBeDisabled()

    await userEvent.clear(senderName)
    await userEvent.type(senderName, 'Renamed sender')
    await waitFor(() => expect(saveButton).toBeEnabled())

    await userEvent.click(saveButton)

    await waitFor(() => expect(patchBodies).toHaveLength(1))
    // Cancel only renders while the form is dirty, so this waits for the reset itself and not
    // just the Save button's loading state.
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull())
    expect(saveButton).toBeDisabled()
    expect(screen.getByDisplayValue('Renamed sender')).toBeInTheDocument()
  })

  test('treats the saved port as the baseline, so editing it back to the saved value is clean', async () => {
    mockAuthConfig(SMTP_CONFIGURED_CONFIG)
    mockUpdateAuthConfig(() => {})

    customRender(<SmtpForm />)

    const senderName = await screen.findByDisplayValue('Example')
    await userEvent.clear(senderName)
    await userEvent.type(senderName, 'Renamed sender')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull())

    const port = screen.getByDisplayValue('587')
    await userEvent.clear(port)
    await userEvent.type(port, '588')
    expect(await screen.findByRole('button', { name: 'Cancel' })).toBeInTheDocument()

    await userEvent.clear(port)
    await userEvent.type(port, '587')
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull())
  })

  test('locks the fields while a save is in flight', async () => {
    mockAuthConfig(SMTP_CONFIGURED_CONFIG)
    let releaseSave: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      releaseSave = resolve
    })
    mockUpdateAuthConfig(() => {}, gate)

    customRender(<SmtpForm />)

    const senderName = await screen.findByDisplayValue('Example')
    await userEvent.clear(senderName)
    await userEvent.type(senderName, 'Renamed sender')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(senderName).toBeDisabled())
    expect(screen.getByLabelText('Toggle SMTP')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()

    releaseSave()

    await waitFor(() => expect(senderName).toBeEnabled())
  })
})
