import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CreatePublishableAPIKeyDialog } from './CreatePublishableAPIKeyDialog'
import { CreateSecretAPIKeyDialog } from './CreateSecretAPIKeyDialog'
import { Route as ApiKeysRoute } from '@/routes/project/$ref/settings/api-keys/index'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { customRender as render } from '@/tests/lib/custom-render'
import { mockPermissionsError } from '@/tests/lib/msw-permissions'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const { mockShortcut } = vi.hoisted(() => ({
  mockShortcut: vi.fn(({ children }: any) => <div data-testid="shortcut">{children}</div>),
}))

vi.mock('@/components/ui/Shortcut', () => ({
  Shortcut: mockShortcut,
}))

vi.mock('common', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('common')
  return { ...actual, useIsLoggedIn: () => true }
})

const profileContext = createMockProfileContext()
const API_KEYS_URL = '/project/project-ref/settings/api-keys'
const API_KEYS_ROUTE_OPTS = {
  routeId: '/project/$ref/settings/api-keys/',
  searchValidator: ApiKeysRoute.options.validateSearch,
}

describe('API key create dialogs', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'project-ref' })
  })

  it('registers and surfaces the publishable key shortcut on the visible trigger', async () => {
    const user = userEvent.setup()

    const { router } = render(<CreatePublishableAPIKeyDialog />, {
      profileContext,
      initialUrl: API_KEYS_URL,
      ...API_KEYS_ROUTE_OPTS,
    })

    expect(mockShortcut).toHaveBeenCalledWith(
      expect.objectContaining({
        id: SHORTCUT_IDS.API_KEYS_NEW_PUBLISHABLE,
        onTrigger: expect.any(Function),
      }),
      undefined
    )

    const trigger = screen.getByRole('button', { name: 'New publishable key' })
    await waitFor(() => expect(trigger).toBeEnabled())
    await user.click(trigger)

    await waitFor(() => expect(router.state.location.search).toMatchObject({ new: 'publishable' }))
    expect(screen.getByRole('button', { name: 'Create Publishable API key' })).toBeInTheDocument()
  })

  it('registers and surfaces the publishable key submit shortcut on the primary action', () => {
    render(<CreatePublishableAPIKeyDialog />, {
      profileContext,
      initialUrl: `${API_KEYS_URL}?new=publishable`,
      ...API_KEYS_ROUTE_OPTS,
    })

    expect(mockShortcut).toHaveBeenCalledWith(
      expect.objectContaining({
        id: SHORTCUT_IDS.API_KEYS_CREATE_PUBLISHABLE,
        onTrigger: expect.any(Function),
        options: { enabled: true },
      }),
      undefined
    )
    expect(screen.getByRole('button', { name: 'Create Publishable API key' })).toBeInTheDocument()
  })

  it('shows an inline error when a publishable key name breaks the naming rules', async () => {
    const user = userEvent.setup()

    render(<CreatePublishableAPIKeyDialog />, {
      profileContext,
      initialUrl: `${API_KEYS_URL}?new=publishable`,
      ...API_KEYS_ROUTE_OPTS,
    })

    const submit = screen.getByRole('button', { name: 'Create Publishable API key' })
    await waitFor(() => expect(submit).toBeEnabled())
    await user.type(screen.getByLabelText('Name'), 'My Key')
    await user.click(submit)

    expect(
      await screen.findByText('Name can only contain lowercased letters, digits and underscore')
    ).toBeInTheDocument()
  })

  it('registers and surfaces the secret key shortcut on the visible trigger', async () => {
    const user = userEvent.setup()

    const { router } = render(<CreateSecretAPIKeyDialog />, {
      profileContext,
      initialUrl: API_KEYS_URL,
      ...API_KEYS_ROUTE_OPTS,
    })

    expect(mockShortcut).toHaveBeenCalledWith(
      expect.objectContaining({
        id: SHORTCUT_IDS.API_KEYS_NEW_SECRET,
        onTrigger: expect.any(Function),
      }),
      undefined
    )

    const trigger = screen.getByRole('button', { name: 'New secret key' })
    await waitFor(() => expect(trigger).toBeEnabled())
    await user.click(trigger)

    await waitFor(() => expect(router.state.location.search).toMatchObject({ new: 'secret' }))
    expect(screen.getByRole('button', { name: 'Create API key' })).toBeInTheDocument()
  })

  it('registers and surfaces the secret key submit shortcut on the primary action', () => {
    render(<CreateSecretAPIKeyDialog />, {
      profileContext,
      initialUrl: `${API_KEYS_URL}?new=secret`,
      ...API_KEYS_ROUTE_OPTS,
    })

    expect(mockShortcut).toHaveBeenCalledWith(
      expect.objectContaining({
        id: SHORTCUT_IDS.API_KEYS_CREATE_SECRET,
        onTrigger: expect.any(Function),
        options: { enabled: true },
      }),
      undefined
    )
    expect(screen.getByRole('button', { name: 'Create API key' })).toBeInTheDocument()
  })

  it.each([
    {
      name: 'denied',
      setup: () => mockProjectGrantContext({ ref: 'project-ref', permissions: NO_PERMISSIONS }),
      tooltip: 'You need additional permissions to create API keys',
    },
    {
      name: 'a permission-check error',
      setup: () => mockPermissionsError(),
      tooltip: 'Failed to check permissions to create API keys',
    },
  ])('keeps the create triggers disabled when the grant is $name', async ({ setup, tooltip }) => {
    mockProjectGrantContext({ ref: 'project-ref' })
    setup()
    const user = userEvent.setup()

    const { router } = render(
      <>
        <CreatePublishableAPIKeyDialog />
        <CreateSecretAPIKeyDialog />
      </>,
      { profileContext, initialUrl: API_KEYS_URL, ...API_KEYS_ROUTE_OPTS }
    )

    const publishable = screen.getByRole('button', { name: 'New publishable key' })
    const secret = screen.getByRole('button', { name: 'New secret key' })

    // Wait for the grant to settle: the trigger is also disabled while loading
    for (const trigger of [publishable, secret]) {
      await user.hover(trigger)
      expect((await screen.findAllByText(tooltip)).length).toBeGreaterThan(0)
      await user.unhover(trigger)
    }
    expect(publishable).toBeAriaDisabled()
    expect(secret).toBeAriaDisabled()

    await user.click(publishable)
    await user.click(secret)
    expect(router.state.location.search).toEqual({})
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('disables the submit button when the grant is denied', async () => {
    mockProjectGrantContext({ ref: 'project-ref', permissions: NO_PERMISSIONS })

    render(<CreateSecretAPIKeyDialog />, {
      profileContext,
      initialUrl: `${API_KEYS_URL}?new=secret`,
      ...API_KEYS_ROUTE_OPTS,
    })

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Create API key' })).toBeDisabled()
    )
  })
})
