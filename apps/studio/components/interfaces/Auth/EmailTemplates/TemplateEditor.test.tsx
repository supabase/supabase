import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { TEMPLATES_SCHEMAS } from './AuthTemplatesValidation'
import { TemplateEditor } from './TemplateEditor'
import { render } from '@/tests/helpers'
import { addAPIMock } from '@/tests/lib/msw'

const {
  resetTemplateMock,
  useAuthConfigQueryMock,
  useAuthTemplateResetMutationMock,
  useAsyncCheckPermissionsMock,
} = vi.hoisted(() => ({
  resetTemplateMock: vi.fn(),
  useAuthConfigQueryMock: vi.fn(),
  useAuthTemplateResetMutationMock: vi.fn(),
  useAsyncCheckPermissionsMock: vi.fn(),
}))

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    useParams: vi.fn().mockReturnValue({ ref: 'project-ref' }),
  }
})

vi.mock('@/components/ui/CodeEditor/CodeEditor', () => ({
  CodeEditor: ({
    value,
    onInputChange,
  }: {
    value: string
    onInputChange: (value: string) => void
  }) => (
    <textarea
      aria-label="Body source"
      value={value}
      onChange={(event) => onInputChange(event.target.value)}
    />
  ),
}))

vi.mock('@/components/ui-patterns/Dialogs/PreventNavigationOnUnsavedChanges', () => ({
  PreventNavigationOnUnsavedChanges: () => null,
}))

vi.mock('@/data/auth/auth-config-query', () => ({
  useAuthConfigQuery: useAuthConfigQueryMock,
}))

vi.mock('@/data/auth/auth-template-reset-mutation', () => ({
  useAuthTemplateResetMutation: useAuthTemplateResetMutationMock,
}))

vi.mock('@/hooks/misc/useCheckPermissionsV2', () => ({
  useAsyncCheckPermissionsV2: useAsyncCheckPermissionsMock,
  FGA_PERMISSIONS: {
    PROJECT: { AUTH_CONFIG_WRITE: 'auth_config_write' },
  },
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const confirmationTemplate = TEMPLATES_SCHEMAS.find((template) => template.id === 'CONFIRMATION')!

const customSmtpConfig = {
  SMTP_ADMIN_EMAIL: 'admin@example.com',
  SMTP_HOST: 'smtp.example.com',
  SMTP_PASS: 'password',
  SMTP_PORT: '587',
  SMTP_SENDER_NAME: 'Example',
  SMTP_USER: 'user',
}

const createAuthConfig = ({
  subject = 'Confirm your email address',
  body,
  hasCustomBody,
  hasCustomSubject = false,
  hasCustomSmtp = false,
}: {
  subject?: string
  body: string
  hasCustomBody: boolean
  hasCustomSubject?: boolean
  hasCustomSmtp?: boolean
}) => ({
  MAILER_SUBJECTS_CONFIRMATION: subject,
  MAILER_SUBJECTS_CUSTOM_CONTENTS: {
    MAILER_SUBJECTS_CONFIRMATION: hasCustomSubject,
  },
  MAILER_TEMPLATES_CONFIRMATION_CONTENT: body,
  MAILER_TEMPLATES_CUSTOM_CONTENTS: {
    MAILER_TEMPLATES_CONFIRMATION_CONTENT: hasCustomBody,
  },
  ...(hasCustomSmtp ? customSmtpConfig : {}),
})

const renderTemplateEditor = ({
  body = '<p>Default template</p>',
  canUpdateConfig = true,
  hasCustomBody = false,
  hasCustomSubject = false,
  hasCustomSmtp = false,
}: {
  body?: string
  canUpdateConfig?: boolean
  hasCustomBody?: boolean
  hasCustomSubject?: boolean
  hasCustomSmtp?: boolean
} = {}) => {
  useAuthConfigQueryMock.mockReturnValue({
    data: createAuthConfig({ body, hasCustomBody, hasCustomSubject, hasCustomSmtp }),
    isSuccess: true,
  })
  useAsyncCheckPermissionsMock.mockReturnValue({ can: canUpdateConfig })
  useAuthTemplateResetMutationMock.mockImplementation((options = {}) => ({
    mutateAsync: (vars: unknown) => resetTemplateMock(vars, options),
    isPending: false,
  }))

  // the unsaved-changes guard blocks navigation through the router
  const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() })
  return render(
    <RouterContextProvider router={router}>
      <TemplateEditor template={confirmationTemplate} />
    </RouterContextProvider>
  )
}

const patchAuthConfigSpy = vi.fn()

const mockSpamCheck = (
  response: Parameters<
    typeof addAPIMock<'/platform/auth/:ref/validate/spam', 'post'>
  >[0]['response']
) => addAPIMock({ method: 'post', path: '/platform/auth/:ref/validate/spam', response })

const mockAuthConfigUpdate = (
  response: Parameters<typeof addAPIMock<'/platform/auth/:ref/config', 'patch'>>[0]['response']
) => addAPIMock({ method: 'patch', path: '/platform/auth/:ref/config', response })

beforeEach(() => {
  patchAuthConfigSpy.mockClear()
  mockSpamCheck({ rules: [] })
  mockAuthConfigUpdate(async ({ params, request }) => {
    patchAuthConfigSpy(params.ref, await request.json())
    return HttpResponse.json(null)
  })
})

describe('TemplateEditor reset to default', () => {
  const resetAuthConfig = createAuthConfig({
    subject: 'Confirm your email address',
    body: '<h2>Confirm your email address</h2>\n\n<p>Follow the link below to confirm this email address and finish signing up.</p>\n<p><a href="{{ .ConfirmationURL }}">Confirm email address</a></p>',
    hasCustomBody: false,
    hasCustomSubject: false,
  })

  it('hides reset when the API does not mark the body as custom', () => {
    renderTemplateEditor()

    expect(screen.queryByRole('button', { name: 'Reset template' })).not.toBeInTheDocument()
  })

  it.each([
    { field: 'body', options: { hasCustomBody: true } },
    { field: 'subject', options: { hasCustomSubject: true } },
  ])('shows reset when the API marks the $field as custom', ({ options }) => {
    renderTemplateEditor(options)

    expect(screen.getByRole('button', { name: 'Reset template' })).toBeInTheDocument()
  })

  it('keeps reset visible with unsaved editor changes, and warns that reset discards them', async () => {
    const user = userEvent.setup()
    renderTemplateEditor({ hasCustomBody: true })

    await user.clear(screen.getByLabelText('Body source'))
    await user.paste('<p>Unsaved body</p>')

    expect(screen.getByRole('button', { name: 'Reset template' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset template' }))

    expect(
      await screen.findByText(
        'This will discard your unsaved changes and use the default subject line and email body content.'
      )
    ).toBeInTheDocument()
  })

  it('resets through the dedicated reset endpoint and uses its response as the new editor state', async () => {
    const user = userEvent.setup()
    resetTemplateMock.mockImplementation((_vars, callbacks) =>
      callbacks?.onSuccess?.(resetAuthConfig)
    )

    renderTemplateEditor({
      body: '<p>Custom body</p>',
      hasCustomBody: true,
      hasCustomSubject: true,
    })

    await user.click(screen.getByRole('button', { name: 'Reset template' }))
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Reset' }))

    await waitFor(() =>
      expect(resetTemplateMock).toHaveBeenCalledWith(
        { projectRef: 'project-ref', template: 'confirmation' },
        expect.any(Object)
      )
    )
    expect(toast.success).toHaveBeenCalledWith('Email template reset to default')
    // Reset must not go through the auth config update payload
    expect(patchAuthConfigSpy).not.toHaveBeenCalled()

    await waitFor(() => {
      expect(screen.getByDisplayValue('Confirm your email address')).toBeInTheDocument()
      expect(screen.getByLabelText('Body source')).toHaveValue(
        '<h2>Confirm your email address</h2>\n\n<p>Follow the link below to confirm this email address and finish signing up.</p>\n<p><a href="{{ .ConfirmationURL }}">Confirm email address</a></p>'
      )
    })
  })

  it('disables reset when the user cannot update auth config', () => {
    renderTemplateEditor({ hasCustomBody: true, canUpdateConfig: false })

    expect(screen.getByRole('button', { name: 'Reset template' })).toBeDisabled()
  })

  it('keeps the dialog open and shows an inline error when reset fails', async () => {
    const user = userEvent.setup()
    resetTemplateMock.mockImplementation(async () => {
      throw new Error('Reset endpoint unavailable')
    })

    renderTemplateEditor({ hasCustomBody: true })

    await user.click(screen.getByRole('button', { name: 'Reset template' }))
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Reset' }))

    expect(await within(dialog).findByText('Reset endpoint unavailable')).toBeInTheDocument()
    expect(within(dialog).getByText('Unable to reset email template')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Reset' })).toBeInTheDocument()
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe('TemplateEditor save', () => {
  const spamRule = { name: 'HTML_IMAGE_ONLY', desc: 'HTML has images but little text', score: 1 }

  const saveUpdatedBody = async () => {
    const user = userEvent.setup()
    await user.clear(screen.getByLabelText('Body source'))
    await user.paste('<p>Updated body</p>')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
  }

  const expectTemplateSaved = async () => {
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Successfully updated email template')
    )
    expect(patchAuthConfigSpy).toHaveBeenCalledWith(
      'project-ref',
      expect.objectContaining({
        MAILER_TEMPLATES_CONFIRMATION_CONTENT: '<p>Updated body</p>',
      })
    )
  }

  it('saves on custom SMTP when the spam check cannot be reached', async () => {
    mockSpamCheck(() => HttpResponse.error())
    renderTemplateEditor({ hasCustomSmtp: true })

    await saveUpdatedBody()

    await expectTemplateSaved()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('clears stale spam warnings when a retry spam check fails on custom SMTP', async () => {
    mockSpamCheck({ rules: [spamRule] })
    mockAuthConfigUpdate(() =>
      HttpResponse.json({ message: 'Temporary save error' }, { status: 500 })
    )
    renderTemplateEditor({ hasCustomSmtp: true })

    await saveUpdatedBody()

    expect(await screen.findByText(spamRule.desc)).toBeInTheDocument()

    mockSpamCheck(() => HttpResponse.error())
    mockAuthConfigUpdate(async ({ params, request }) => {
      patchAuthConfigSpy(params.ref, await request.json())
      return HttpResponse.json(null)
    })
    const user = userEvent.setup()
    await user.clear(screen.getByLabelText('Body source'))
    await user.paste('<p>Updated body v2</p>')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Successfully updated email template')
      expect(screen.queryByText(spamRule.desc)).not.toBeInTheDocument()
    })
    expect(patchAuthConfigSpy).toHaveBeenCalledWith(
      'project-ref',
      expect.objectContaining({
        MAILER_TEMPLATES_CONFIRMATION_CONTENT: '<p>Updated body v2</p>',
      })
    )
  })

  it('blocks saving on built-in SMTP when the spam check cannot be reached', async () => {
    mockSpamCheck(() => HttpResponse.error())
    renderTemplateEditor()

    await saveUpdatedBody()

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringMatching(/^Failed to validate template: .+/)
      )
    )
    expect(patchAuthConfigSpy).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })

  it('saves on custom SMTP despite spam warnings', async () => {
    mockSpamCheck({ rules: [spamRule] })
    renderTemplateEditor({ hasCustomSmtp: true })

    await saveUpdatedBody()

    await expectTemplateSaved()
  })

  it('blocks saving on built-in SMTP until spam warnings are fixed', async () => {
    mockSpamCheck({ rules: [spamRule] })
    renderTemplateEditor()

    await saveUpdatedBody()

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Please rectify all spam warnings before saving while using the built-in email service'
      )
    )
    expect(patchAuthConfigSpy).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })

  it('re-enables saving and reports the error when the update fails', async () => {
    mockAuthConfigUpdate(() => HttpResponse.json({ message: 'Update rejected' }, { status: 400 }))
    renderTemplateEditor({ hasCustomSmtp: true })

    await saveUpdatedBody()

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Failed to update email templates: Update rejected')
    )
    expect(toast.success).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })
})
