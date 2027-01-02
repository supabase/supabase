import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { OrganizationInvite } from './OrganizationInvite'
import { readPendingInvite, storePendingInvite } from './OrganizationInvite.utils'
import type { OrganizationInviteByToken } from '@/data/organization-members/organization-invitation-token-query'
import { organizationKeys } from '@/data/organizations/keys'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { ProfileContextType } from '@/lib/profile'
import { customRender } from '@/tests/lib/custom-render'

const mocks = vi.hoisted(() => ({
  isLoggedIn: vi.fn(),
  useProfile: vi.fn(),
  useProfileNameAndPicture: vi.fn(),
  useIsFeatureEnabled: vi.fn(),
  useInvitationQuery: vi.fn(),
  useAcceptInvitationMutation: vi.fn(),
  acceptInvitation: vi.fn(),
  signOut: vi.fn(),
  track: vi.fn(),
}))

vi.mock('@/lib/telemetry/track', () => ({
  useTrack: () => mocks.track,
}))

vi.mock('common', async (importOriginal) => {
  const actual = (await importOriginal()) as typeof import('common')
  return {
    ...actual,
    useIsLoggedIn: mocks.isLoggedIn,
    useConsentState: () => ({ hasAccepted: true }),
  }
})

vi.mock('@/lib/profile', () => ({
  useProfile: mocks.useProfile,
  useProfileNameAndPicture: mocks.useProfileNameAndPicture,
}))

vi.mock('@/lib/auth', () => ({
  useSignOut: () => mocks.signOut,
}))

vi.mock('@/hooks/misc/useIsFeatureEnabled', () => ({
  useIsFeatureEnabled: mocks.useIsFeatureEnabled,
}))

vi.mock('@/data/organization-members/organization-invitation-token-query', () => ({
  useOrganizationInvitationTokenQuery: mocks.useInvitationQuery,
}))

vi.mock('@/data/organization-members/organization-invitation-accept-mutation', () => ({
  useOrganizationAcceptInvitationMutation: mocks.useAcceptInvitationMutation,
}))

const READY_INVITE: OrganizationInviteByToken = {
  authorized_user: true,
  email_match: true,
  expired_token: false,
  invite_id: 42,
  organization_name: 'Acme Corp',
  sso_mismatch: false,
  token_does_not_exist: false,
}

const PROFILE: ProfileContextType['profile'] = {
  id: 1,
  auth0_id: 'auth0|test',
  gotrue_id: 'gotrue-test',
  username: 'jane',
  primary_email: 'jane@acmecorp.io',
  first_name: null,
  last_name: null,
  mobile: null,
  is_alpha_user: false,
  is_sso_user: false,
  disabled_features: [],
  free_project_limit: null,
}

const responseError = (message: string, code = 500) => ({ message, code }) as StudioError

function setSignedInDefaults() {
  mocks.isLoggedIn.mockReturnValue(true)
  mocks.useProfile.mockReturnValue({
    profile: PROFILE,
    isLoading: false,
  })
  mocks.useProfileNameAndPicture.mockReturnValue({
    username: 'jane',
    primaryEmail: 'jane@acmecorp.io',
    avatarUrl: undefined,
    isLoading: false,
  })
  mocks.useIsFeatureEnabled.mockReturnValue(true)
  mocks.useInvitationQuery.mockReturnValue({
    data: READY_INVITE,
    error: null,
    isSuccess: true,
    isError: false,
    isPending: false,
  })
  mocks.useAcceptInvitationMutation.mockReturnValue({
    mutate: mocks.acceptInvitation,
    isPending: false,
  })
}

const render = (ui: React.ReactElement) =>
  customRender(ui, {
    initialUrl: '/join?slug=acme-corp&token=invite-token',
    routeId: '/join',
  })

describe('OrganizationInvite', () => {
  beforeEach(() => {
    setSignedInDefaults()
  })

  afterEach(() => {
    sessionStorage.clear()
    vi.unstubAllGlobals()
  })

  test('renders sign-in actions for signed-out users', () => {
    mocks.isLoggedIn.mockReturnValue(false)
    mocks.useProfile.mockReturnValue({ profile: null, isLoading: true })
    mocks.useProfileNameAndPicture.mockReturnValue({
      username: undefined,
      primaryEmail: undefined,
      avatarUrl: undefined,
      isLoading: false,
    })

    render(<OrganizationInvite />)

    expect(screen.getByText('View invitation')).toBeInTheDocument()
    expect(
      screen.getByText('Sign in or create an account to view this invitation')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/sign-in?returnTo=%2Fjoin%3Ftoken%3Dinvite-token%26slug%3Dacme-corp'
    )
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute(
      'href',
      '/sign-up?returnTo=%2Fjoin%3Ftoken%3Dinvite-token%26slug%3Dacme-corp'
    )
  })

  test('renders a ready invite for the signed-in account', () => {
    render(<OrganizationInvite />)

    expect(screen.getByText('Join Acme Corp')).toBeInTheDocument()
    expect(
      screen.getByText('You have been invited to join this Supabase organization')
    ).toBeInTheDocument()
    expect(screen.getByText('Signed in as')).toBeInTheDocument()
    expect(screen.getByText('jane@acmecorp.io')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Accept invite' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Decline' })).toHaveAttribute('href', '/organizations')
  })

  test('accepts an invite with the current slug and token', async () => {
    const user = userEvent.setup()

    render(<OrganizationInvite />)

    await user.click(screen.getByRole('button', { name: 'Accept invite' }))

    expect(mocks.acceptInvitation).toHaveBeenCalledWith({
      slug: 'acme-corp',
      token: 'invite-token',
    })
  })

  test('renders an inline error when joining the organization fails', () => {
    mocks.useAcceptInvitationMutation.mockReturnValue({
      mutate: mocks.acceptInvitation,
      isPending: false,
      error: responseError('You are already a member of this organization'),
    })

    render(<OrganizationInvite />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to join organization: You are already a member of this organization'
    )
  })

  test('renders a wrong-account warning and signs out', async () => {
    const user = userEvent.setup()
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })
    mocks.useInvitationQuery.mockReturnValue({
      data: { ...READY_INVITE, email_match: false },
      error: null,
      isSuccess: true,
      isError: false,
      isPending: false,
    })
    mocks.signOut.mockResolvedValue(undefined)

    render(<OrganizationInvite />)

    expect(screen.getByText('Wrong account')).toBeInTheDocument()
    expect(screen.queryByText('Join Acme Corp')).not.toBeInTheDocument()
    expect(
      screen.queryByText('You have been invited to join this Supabase organization')
    ).not.toBeInTheDocument()
    expect(screen.getByText(/jane@acmecorp\.io/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    await waitFor(() => expect(mocks.signOut).toHaveBeenCalled())
    expect(reload).toHaveBeenCalled()
  })

  test('tracks a completed accept, with whether the joined org is in the refetched list', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(organizationKeys.list(), [{ slug: 'acme-corp' }])

    render(
      <QueryClientProvider client={queryClient}>
        <OrganizationInvite />
      </QueryClientProvider>
    )
    mocks.useAcceptInvitationMutation.mock.lastCall?.[0].onSuccess()

    expect(mocks.track).toHaveBeenCalledWith('organization_invite_completed', {
      orgInListAfterAccept: true,
    })
    expect(mocks.track).not.toHaveBeenCalledWith('organization_invite_failed', expect.anything())
  })

  test('forgets the pending invite once an invite is accepted', () => {
    storePendingInvite('/join?token=invite-token&slug=acme-corp')

    render(<OrganizationInvite />)
    mocks.useAcceptInvitationMutation.mock.lastCall?.[0].onSuccess()

    expect(readPendingInvite()).toBeNull()
  })

  test('tracks a decline click', async () => {
    const user = userEvent.setup()

    render(<OrganizationInvite />)
    await user.click(screen.getByRole('link', { name: 'Decline' }))

    expect(mocks.track).toHaveBeenCalledWith('organization_invite_decline_button_clicked')
  })

  test('tracks an expired invite once and shows the expiry copy even for another account', () => {
    mocks.useInvitationQuery.mockReturnValue({
      data: { ...READY_INVITE, expired_token: true, email_match: false },
      error: null,
      isSuccess: true,
      isError: false,
      isPending: false,
    })

    const { rerender } = render(<OrganizationInvite />)
    rerender(<OrganizationInvite />)

    expect(mocks.track).toHaveBeenCalledTimes(1)
    expect(mocks.track).toHaveBeenCalledWith('organization_invite_failed', {
      failureReason: 'expired',
    })
    expect(screen.getByText(/Invites expire after 24 hours/)).toBeInTheDocument()
  })

  test('sends MFA-required invitees to account security and keeps the invite for the way back', async () => {
    const user = userEvent.setup()
    mocks.useInvitationQuery.mockReturnValue({
      data: undefined,
      error: responseError('Insufficient AAL: MFA required', 403),
      isSuccess: false,
      isError: true,
      isPending: false,
    })

    render(<OrganizationInvite />)

    expect(mocks.track).toHaveBeenCalledWith('organization_invite_failed', {
      failureReason: 'mfa_required',
    })

    const link = screen.getByRole('link', { name: 'Go to account settings' })
    expect(link).toHaveAttribute('href', '/account/security')
    await user.click(link)
    expect(readPendingInvite()).toBe('/join?token=invite-token&slug=acme-corp')
  })

  test('renders no-longer-valid, invalid lookup, and generic error states', () => {
    mocks.useInvitationQuery.mockReturnValueOnce({
      data: undefined,
      error: responseError('Failed to retrieve organization', 401),
      isSuccess: false,
      isError: true,
      isPending: false,
    })

    const { rerender } = render(<OrganizationInvite />)

    expect(screen.getByText('Invite no longer available')).toBeInTheDocument()
    expect(
      screen.getByText('This invite has already been accepted or declined.')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/')

    mocks.useInvitationQuery.mockReturnValueOnce({
      data: undefined,
      error: responseError('Not Found', 404),
      isSuccess: false,
      isError: true,
      isPending: false,
    })

    rerender(<OrganizationInvite />)

    expect(screen.getByText('Invalid invitation')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Open the full invite link again, or ask the organization owner for a new invite.'
      )
    ).toBeInTheDocument()
    expect(screen.queryByText('Not Found')).not.toBeInTheDocument()

    mocks.useInvitationQuery.mockReturnValueOnce({
      data: undefined,
      error: responseError('Failed to retrieve token', 500),
      isSuccess: false,
      isError: true,
      isPending: false,
    })

    rerender(<OrganizationInvite />)

    expect(screen.getByText('Unable to load invitation')).toBeInTheDocument()
    expect(screen.getByText('Failed to retrieve token')).toBeInTheDocument()
  })
})
