import { AuthError } from '@supabase/auth-js'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useFlag } from 'common'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { RecoveryReminder } from '@/components/interfaces/Account/RecoveryInterstitial/RecoveryInterstitial'
import { auth } from '@/lib/gotrue'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return { ...actual, useFlag: vi.fn(() => false), useParams: () => ({ ref: 'default' }) }
})

async function enrollFactor() {
  vi.spyOn(auth.mfa, 'enroll').mockResolvedValue({
    data: {
      id: 'backup-factor',
      type: 'totp',
      friendly_name: 'Backup',
      totp: { qr_code: 'data:image/svg+xml,<svg/>', secret: 'test', uri: 'otpauth://test' },
    },
    error: null,
  })
  await userEvent.type(screen.getByRole('textbox', { name: 'Authenticator name' }), 'Backup')
  fireEvent.click(screen.getByRole('button', { name: 'Generate QR code' }))
  await screen.findByText('Verify authenticator app: Backup')
}

async function verifyFactor() {
  vi.spyOn(auth.mfa, 'challengeAndVerify').mockResolvedValue({
    data: {
      access_token: 'test',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'test',
      user: {
        id: 'user',
        aud: 'authenticated',
        app_metadata: {},
        user_metadata: {},
        created_at: '2026-01-01T00:00:00Z',
      },
    },
    error: null,
  })
  await userEvent.type(screen.getByRole('textbox', { name: 'Authentication code' }), '123456')
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
  await screen.findByText('Backup MFA method added')
}

const response = {
  data: {
    id: 'codes',
    type: 'recovery_code' as const,
    total: 1,
    codes: ['wto24t5xbeulvjmi'],
  },
  error: null,
}

async function acknowledgeCodes() {
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByRole('button', { name: 'Done' })).toBeDisabled()
  fireEvent.click(
    dialog.getByRole('checkbox', { name: 'I have saved my recovery codes somewhere safe' })
  )
  fireEvent.click(dialog.getByRole('button', { name: 'Done' }))
}

async function confirmRegeneration() {
  const dialog = await screen.findByRole('dialog')
  await userEvent.type(
    within(dialog).getByRole('textbox', { name: /Type REGENERATE to confirm/ }),
    'REGENERATE'
  )
  fireEvent.click(within(dialog).getByRole('button', { name: 'Regenerate' }))
}

describe('RecoveryReminder', () => {
  beforeEach(() => {
    vi.mocked(useFlag).mockReturnValue(false)
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Project not selected' }, { status: 404 }),
    })
  })

  test('dismisses an untouched reminder only after the resolved check finishes', async () => {
    const onDismiss = vi.fn()
    const { rerender } = customRender(<RecoveryReminder gap="missing" onDismiss={onDismiss} />)
    rerender(<RecoveryReminder gap={null} isLoading onDismiss={onDismiss} />)
    expect(onDismiss).not.toHaveBeenCalled()
    rerender(<RecoveryReminder gap={null} onDismiss={onDismiss} />)
    await waitFor(() => expect(onDismiss).toHaveBeenCalledOnce())
    expect(screen.queryByText('You’re all set')).not.toBeInTheDocument()
  })

  test('dismisses unavailable checks without displaying a warning', async () => {
    const onDismiss = vi.fn()
    const { container } = customRender(
      <RecoveryReminder gap="missing" onDismiss={onDismiss} isUnavailable />
    )
    await waitFor(() => expect(onDismiss).toHaveBeenCalledOnce())
    expect(container).toBeEmptyDOMElement()
  })

  test('shimmers until a resolved check dismisses the untouched reminder', async () => {
    const onDismiss = vi.fn()
    const { rerender } = customRender(
      <RecoveryReminder gap={null} onDismiss={onDismiss} isLoading />
    )
    expect(screen.getByRole('status', { name: 'Checking account recovery' })).toBeInTheDocument()
    expect(onDismiss).not.toHaveBeenCalled()
    rerender(<RecoveryReminder gap={null} onDismiss={onDismiss} />)
    await waitFor(() => expect(onDismiss).toHaveBeenCalledOnce())
    expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()
    expect(screen.queryByText('You’re all set')).not.toBeInTheDocument()
  })

  test('completes optional authenticator independently and preserves codes task on cancellation', async () => {
    vi.spyOn(auth.mfa, 'unenroll').mockResolvedValue({ data: { id: 'backup-factor' }, error: null })
    vi.spyOn(auth.mfa.recoveryCodes, 'generate').mockResolvedValue(response)
    const { rerender } = customRender(
      <RecoveryReminder gap="missing" onDismiss={vi.fn()} hasAuthenticatorTask />
    )
    expect(screen.getByRole('button', { name: 'Skip for now' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add backup' }))
    await enrollFactor()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Add backup' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate codes' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add backup' }))
    await enrollFactor()
    rerender(<RecoveryReminder gap={null} onDismiss={vi.fn()} hasAuthenticatorTask />)
    await verifyFactor()
    expect(screen.getByRole('button', { name: 'Done' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate codes' })).toBeInTheDocument()
    expect(screen.queryByText('Recovery codes saved')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Generate codes' }))
    await screen.findByText('WTO2-4T5X-BEUL-VJMI')
    await acknowledgeCodes()
    await screen.findByText('Recovery codes saved')
    expect(screen.getAllByRole('button', { name: 'Done' })).toHaveLength(2)
    screen.getAllByRole('button', { name: 'Done' }).forEach((button) => {
      expect(button).toBeDisabled()
    })
  })

  test('reports actions, acknowledged completion, and exit state', async () => {
    vi.spyOn(auth.mfa.recoveryCodes, 'generate').mockResolvedValue(response)
    const onAction = vi.fn()
    const onTaskComplete = vi.fn()
    const onExit = vi.fn()
    customRender(
      <RecoveryReminder
        gap="missing"
        onDismiss={vi.fn()}
        hasAuthenticatorTask={false}
        onAction={onAction}
        onTaskComplete={onTaskComplete}
        onExit={onExit}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }))
    expect(onExit).toHaveBeenLastCalledWith({
      gap: 'missing',
      areCodesSaved: false,
      isFactorComplete: false,
      isPasswordComplete: false,
    })
    fireEvent.click(screen.getByRole('button', { name: 'Generate codes' }))
    expect(onAction).toHaveBeenCalledWith('generate_codes')
    await screen.findByText('WTO2-4T5X-BEUL-VJMI')
    expect(screen.getByRole('link', { name: /Account Security/ })).toHaveAttribute(
      'target',
      '_blank'
    )
    expect(onTaskComplete).not.toHaveBeenCalled()
    await acknowledgeCodes()
    await screen.findByText('Recovery codes saved')
    expect(onTaskComplete).toHaveBeenCalledWith('recovery_codes')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onExit).toHaveBeenLastCalledWith({
      gap: 'missing',
      areCodesSaved: true,
      isFactorComplete: false,
      isPasswordComplete: false,
    })
  })

  test('retains the authenticator dialog when background factors change', async () => {
    const { rerender } = customRender(
      <RecoveryReminder gap="missing" onDismiss={vi.fn()} hasAuthenticatorTask />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Add backup' }))
    await enrollFactor()
    rerender(<RecoveryReminder gap="missing" onDismiss={vi.fn()} hasAuthenticatorTask={false} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await verifyFactor()
  })

  test('offers a password as a secondary task and keeps recovery codes after cancellation', async () => {
    customRender(
      <RecoveryReminder gap="missing" onDismiss={vi.fn()} passwordEmail="person@example.com" />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Add password' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Add password' }))
    expect(dialog.getByLabelText('Email')).toHaveValue('person@example.com')
    fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Add password' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate codes' })).toBeInTheDocument()
  })

  test('adds a password without completing the recovery-code task', async () => {
    vi.spyOn(auth, 'updateUser').mockResolvedValue({
      data: {
        user: {
          id: 'user',
          aud: 'authenticated',
          app_metadata: {},
          user_metadata: {},
          created_at: '2026-01-01T00:00:00Z',
        },
      },
      error: null,
    })
    vi.spyOn(auth, 'signOut').mockResolvedValue({ error: null })
    vi.spyOn(auth, 'refreshSession').mockResolvedValue({
      data: { session: null, user: null },
      error: null,
    })
    const onTaskComplete = vi.fn()
    const onExit = vi.fn()
    const { rerender } = customRender(
      <RecoveryReminder
        gap="missing"
        onDismiss={vi.fn()}
        passwordEmail="person@example.com"
        onTaskComplete={onTaskComplete}
        onExit={onExit}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Add password' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Add password' }))
    // The identities refetch can remove eligibility before the success callback runs.
    rerender(
      <RecoveryReminder
        gap="missing"
        onDismiss={vi.fn()}
        onTaskComplete={onTaskComplete}
        onExit={onExit}
      />
    )
    fireEvent.change(dialog.getByPlaceholderText('••••••••'), {
      target: { value: 'Str0ng!password' },
    })
    fireEvent.click(dialog.getByRole('button', { name: 'Add password' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText('Password added')).toBeInTheDocument()
    expect(onTaskComplete).toHaveBeenCalledWith('password')
    expect(screen.getByRole('button', { name: 'Generate codes' })).toBeInTheDocument()
    expect(screen.queryByText('Recovery codes saved')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onExit).toHaveBeenCalledWith({
      gap: 'missing',
      areCodesSaved: false,
      isFactorComplete: false,
      isPasswordComplete: true,
    })
  })

  test('does not offer a password without an eligible OAuth account', () => {
    customRender(<RecoveryReminder gap="missing" onDismiss={vi.fn()} />)
    expect(screen.queryByRole('button', { name: 'Add password' })).not.toBeInTheDocument()
  })

  test('supports a codes-only task list', () => {
    customRender(
      <RecoveryReminder gap="missing" onDismiss={vi.fn()} hasAuthenticatorTask={false} />
    )
    expect(screen.getByText('No recovery codes')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add backup' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Skip for now' })).toBeInTheDocument()
  })

  test('keeps newly generated codes visible through a live status update until acknowledged', async () => {
    const onDismiss = vi.fn()
    vi.spyOn(auth.mfa.recoveryCodes, 'generate').mockResolvedValue(response)
    const { rerender } = customRender(
      <RecoveryReminder gap="missing" onDismiss={onDismiss} hasAuthenticatorTask={false} />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Generate codes' }))
    await screen.findByText('WTO2-4T5X-BEUL-VJMI')

    // A refetch sees new codes before the user has saved them.
    rerender(<RecoveryReminder gap={null} onDismiss={onDismiss} hasAuthenticatorTask={false} />)
    expect(screen.getByText('WTO2-4T5X-BEUL-VJMI')).toBeInTheDocument()
    expect(screen.queryByText('Recovery codes saved')).not.toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await acknowledgeCodes()
    await screen.findByText('Recovery codes saved')
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(onDismiss).not.toHaveBeenCalled()
  })

  test('keeps the pending dialog open and prevents premature completion', async () => {
    let resolveGeneration: (value: typeof response) => void = () => {}
    const generation = new Promise<typeof response>((resolve) => {
      resolveGeneration = resolve
    })
    vi.spyOn(auth.mfa.recoveryCodes, 'generate').mockReturnValue(generation)
    customRender(
      <RecoveryReminder gap="missing" onDismiss={vi.fn()} hasAuthenticatorTask={false} />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Generate codes' }))
    await screen.findByText('Generating your recovery codes...')
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Done' })).not.toBeInTheDocument()
    resolveGeneration(response)
    await screen.findByText('WTO2-4T5X-BEUL-VJMI')
    await acknowledgeCodes()
    await screen.findByText('Recovery codes saved')
  })

  test('returns to the reminder on error and allows retry', async () => {
    vi.spyOn(auth.mfa.recoveryCodes, 'generate')
      .mockResolvedValueOnce({ data: null, error: new AuthError('generation failed') })
      .mockResolvedValue(response)
    customRender(
      <RecoveryReminder gap="missing" onDismiss={vi.fn()} hasAuthenticatorTask={false} />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Generate codes' }))
    await screen.findByText('Unable to generate recovery codes')
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByText('Recovery codes saved')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Generate codes' }))
    await screen.findByText('WTO2-4T5X-BEUL-VJMI')
    await acknowledgeCodes()
    await screen.findByText('Recovery codes saved')
  })

  test('requires regeneration confirmation and preserves the reminder when cancelled', async () => {
    const regenerate = vi.spyOn(auth.mfa.recoveryCodes, 'regenerate').mockResolvedValue(response)
    customRender(
      <RecoveryReminder gap="exhausted" onDismiss={vi.fn()} hasAuthenticatorTask={false} />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Regenerate codes' }))
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Close' })
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(regenerate).not.toHaveBeenCalled()
    expect(screen.queryByText('Recovery codes saved')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Regenerate codes' }))
    await confirmRegeneration()
    await screen.findByText('WTO2-4T5X-BEUL-VJMI')
    await acknowledgeCodes()
    await screen.findByText('Recovery codes saved')
  })

  test('does not claim the account is safe when recovery checks fail', () => {
    customRender(<RecoveryReminder gap={null} onDismiss={vi.fn()} isError />)
    expect(screen.queryByText('You’re all set')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Account recovery check unavailable' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
  })
})
