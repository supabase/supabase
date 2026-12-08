import { useQueryClient } from '@tanstack/react-query'
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { useConsentState, useIsLoggedIn } from 'common'
import { useEffect, type ReactNode } from 'react'
import { Button, Card, CardContent } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import {
  clearPendingInvite,
  getOrganizationInviteContent,
  getOrganizationInviteFailureReason,
  getOrganizationInviteStatus,
  storePendingInvite,
} from './OrganizationInvite.utils'
import { OrganizationInviteError } from './OrganizationInviteError'
import {
  InterstitialAccountRow,
  InterstitialActionError,
  InterstitialLayout,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'
import { useOrganizationAcceptInvitationMutation } from '@/data/organization-members/organization-invitation-accept-mutation'
import { useOrganizationInvitationTokenQuery } from '@/data/organization-members/organization-invitation-token-query'
import { organizationKeys } from '@/data/organizations/keys'
import {
  invalidateOrganizationsQuery,
  type OrganizationsData,
} from '@/data/organizations/organizations-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useProfile, useProfileNameAndPicture } from '@/lib/profile'
import { useTrack } from '@/lib/telemetry/track'

const routeApi = getRouteApi('/join')

export const OrganizationInvite = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const track = useTrack()
  const { hasAccepted } = useConsentState()
  const isLoggedIn = useIsLoggedIn()
  const { slug, token } = routeApi.useSearch({ shouldThrow: false }) ?? {}
  const { profile, isLoading: isLoadingProfile } = useProfile()
  const { username, avatarUrl, primaryEmail } = useProfileNameAndPicture()

  const isSignUpEnabled = useIsFeatureEnabled('dashboard_auth:sign_up')

  const {
    data,
    error,
    isSuccess: isSuccessInvitation,
    isError: isErrorInvitation,
    isPending: isLoadingInvitation,
  } = useOrganizationInvitationTokenQuery(
    { slug, token },
    {
      retry: false,
      refetchOnWindowFocus: false,
      enabled: !!profile && !!slug && !!token,
    }
  )
  const inviteStatus = getOrganizationInviteStatus({
    data,
    error,
    isErrorInvitation,
    isLoadingInvitation,
    isLoadingProfile,
    isLoggedIn,
    isSuccessInvitation,
    profileExists: !!profile,
  })
  const isSignedOut = inviteStatus === 'signed-out'
  const isInvitationLoading = inviteStatus === 'loading'
  const inviteContent = getOrganizationInviteContent({
    data,
    error,
    isSignUpEnabled,
    status: inviteStatus,
  })
  const hasError = ['wrong-account', 'expired', 'invalid', 'error'].includes(inviteStatus)
  const returnTo = `/join?token=${token}&slug=${slug}`

  const mfaRequiredError = error?.message.includes('MFA required')
  const failureReason = getOrganizationInviteFailureReason(inviteStatus, mfaRequiredError ?? false)

  const {
    mutate: joinOrganization,
    isPending: isJoining,
    error: joinError,
  } = useOrganizationAcceptInvitationMutation({
    onSuccess: () => {
      const organizations = queryClient.getQueryState<OrganizationsData>(organizationKeys.list())
      track('organization_invite_completed', {
        orgInListAfterAccept:
          organizations?.status === 'success'
            ? organizations.data?.some((org) => org.slug === slug)
            : undefined,
      })
      clearPendingInvite()
      navigate({ to: '/organizations' })
    },
  })

  async function handleJoinOrganization() {
    if (!slug) return console.error('Slug is required')
    if (!token) return console.error('Token is required')
    joinOrganization({ slug, token })
  }

  const withLayout = (children: ReactNode) => (
    <InterstitialLayout
      logo={<SupabaseLogo />}
      titleClassName="text-xl"
      title={
        isInvitationLoading ? (
          <ShimmeringLoader className="mx-auto h-7 w-36 max-w-full py-0" />
        ) : (
          inviteContent.title
        )
      }
      description={
        isInvitationLoading ? (
          <ShimmeringLoader className="mx-auto h-4 w-48 max-w-full py-0" />
        ) : (
          inviteContent.description
        )
      }
    >
      <div className="px-6 pb-6">{children}</div>
    </InterstitialLayout>
  )

  useEffect(() => {
    if (failureReason && hasAccepted) track('organization_invite_failed', { failureReason })
  }, [failureReason, hasAccepted, track])

  if (isSignedOut) {
    return withLayout(
      <div className="flex flex-col gap-2">
        <Button asChild variant="primary" block>
          <Link to="/sign-in" search={{ returnTo }}>
            Sign in
          </Link>
        </Button>
        {isSignUpEnabled && (
          <Button asChild block>
            <Link to="/sign-up" search={{ returnTo }}>
              Sign up
            </Link>
          </Button>
        )}
      </div>
    )
  }

  if (isInvitationLoading) {
    return withLayout(
      <div className="flex flex-col gap-6">
        <Card className="shadow-none">
          <CardContent className="flex items-center gap-3 border-none px-4 py-3">
            <ShimmeringLoader className="size-8 flex-shrink-0 rounded-full py-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <ShimmeringLoader className="h-3 w-20 py-0" />
              <ShimmeringLoader className="h-4 w-40 max-w-full py-0" />
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-2">
          <ShimmeringLoader className="h-10 w-full py-0" />
          <ShimmeringLoader className="h-10 w-full py-0" />
        </div>
      </div>
    )
  }

  if (inviteStatus === 'no-longer-valid') {
    return withLayout(
      <div className="flex flex-col gap-3">
        <Admonition
          type="warning"
          description="This invite has already been accepted or declined."
        />
        <Button block asChild>
          <Link to="/" onClick={() => void invalidateOrganizationsQuery(queryClient)}>
            Back to dashboard
          </Link>
        </Button>
      </div>
    )
  }

  if (mfaRequiredError) {
    return withLayout(
      <div className="flex flex-col gap-3">
        <Button block asChild>
          <Link to="/account/security" onClick={() => storePendingInvite(returnTo)}>
            Go to account settings
          </Link>
        </Button>
      </div>
    )
  }

  if (hasError) {
    return withLayout(
      <OrganizationInviteError
        data={data}
        error={error}
        isError={isErrorInvitation}
        isInvalidInvite={inviteStatus === 'invalid'}
      />
    )
  }

  return withLayout(
    <div className="flex flex-col gap-6">
      <InterstitialAccountRow avatarUrl={avatarUrl} displayName={primaryEmail ?? username ?? ''} />

      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          block
          loading={isJoining}
          disabled={isJoining}
          onClick={handleJoinOrganization}
        >
          Accept invite
        </Button>
        <Button asChild variant="text" block>
          <Link
            to="/organizations"
            onClick={() => track('organization_invite_decline_button_clicked')}
          >
            Decline
          </Link>
        </Button>
        <InterstitialActionError
          error={joinError && `Failed to join organization: ${joinError.message}`}
        />
      </div>
    </div>
  )
}
