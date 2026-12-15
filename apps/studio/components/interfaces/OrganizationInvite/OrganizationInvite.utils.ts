import type { OrganizationInviteFailedEvent } from 'common/telemetry-constants'

import type { OrganizationInviteByToken } from '@/data/organization-members/organization-invitation-token-query'
import type { StudioError } from '@/lib/errors/studio-errors'
import { validateReturnTo } from '@/lib/gotrue'

type OrganizationInviteStatusVariables = {
  data?: OrganizationInviteByToken
  error?: StudioError | null
  isErrorInvitation: boolean
  isLoadingInvitation: boolean
  isLoadingProfile: boolean
  isLoggedIn: boolean
  isSuccessInvitation: boolean
  profileExists: boolean
}

export type OrganizationInviteStatus =
  | 'signed-out'
  | 'loading'
  | 'ready'
  | 'wrong-account'
  | 'expired'
  | 'invalid'
  | 'no-longer-valid'
  | 'error'

export function getOrganizationInviteStatus({
  data,
  error,
  isErrorInvitation,
  isLoadingInvitation,
  isLoadingProfile,
  isLoggedIn,
  isSuccessInvitation,
  profileExists,
}: OrganizationInviteStatusVariables): OrganizationInviteStatus {
  const isSignedOut = !isLoggedIn || (!profileExists && !isLoadingProfile)

  if (isSignedOut) return 'signed-out'
  if (isLoadingProfile || isLoadingInvitation) return 'loading'

  if (error?.code === 401 && error?.message.includes('Failed to retrieve organization')) {
    return 'no-longer-valid'
  }

  if (
    (isSuccessInvitation && !!data?.token_does_not_exist) ||
    (isErrorInvitation && error?.code === 404)
  ) {
    return 'invalid'
  }

  if (isErrorInvitation) return 'error'
  if (isSuccessInvitation && !!data?.expired_token) return 'expired'
  if (isSuccessInvitation && !!data && !data.email_match) return 'wrong-account'

  return 'ready'
}

const PENDING_INVITE_STORAGE_KEY = 'pending-organization-invite'

// The invite link carries its token, so it travels to account security in sessionStorage and
// stays out of that page's URL. It also survives the MFA challenge redirect, which rewrites returnTo.
export function storePendingInvite(invitePath: string): void {
  try {
    sessionStorage.setItem(PENDING_INVITE_STORAGE_KEY, invitePath)
  } catch {
    // Without storage the invitee returns through the email link.
  }
}

export function readPendingInvite(): string | null {
  try {
    const invitePath = sessionStorage.getItem(PENDING_INVITE_STORAGE_KEY)
    if (!invitePath?.startsWith('/join?')) return null
    return validateReturnTo(invitePath, '') || null
  } catch {
    return null
  }
}

export function clearPendingInvite(): void {
  try {
    sessionStorage.removeItem(PENDING_INVITE_STORAGE_KEY)
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}

type OrganizationInviteFailureReason = OrganizationInviteFailedEvent['properties']['failureReason']

const FAILURE_REASON_BY_STATUS: Partial<
  Record<OrganizationInviteStatus, OrganizationInviteFailureReason>
> = {
  'wrong-account': 'wrong_account',
  expired: 'expired',
  invalid: 'invalid',
  'no-longer-valid': 'no_longer_valid',
  error: 'error',
}

export function getOrganizationInviteFailureReason(
  status: OrganizationInviteStatus,
  isMfaRequired: boolean
): OrganizationInviteFailureReason | undefined {
  if (status === 'error' && isMfaRequired) return 'mfa_required'
  return FAILURE_REASON_BY_STATUS[status]
}

export function getOrganizationInviteContent({
  data,
  error,
  isSignUpEnabled,
  status,
}: {
  data?: OrganizationInviteByToken
  error?: StudioError | null
  isSignUpEnabled: boolean
  status: OrganizationInviteStatus
}) {
  const signedOutDescription = `Sign in${
    isSignUpEnabled ? ' or create an account' : ''
  } to view this invitation`

  if (status === 'signed-out') {
    return {
      title: 'View invitation',
      description: signedOutDescription,
    }
  }

  if (status === 'ready') {
    return {
      title: `Join ${data?.organization_name ?? 'an organization'}`,
      description: 'You have been invited to join this Supabase organization',
    }
  }

  if (status === 'wrong-account') return { title: 'Wrong account' }
  if (status === 'expired') return { title: 'Invite expired' }
  if (status === 'invalid') return { title: 'Invalid invitation' }
  if (status === 'no-longer-valid') return { title: 'Invite no longer available' }
  if (status === 'error') {
    if (error?.message.includes('MFA required')) {
      return {
        title: 'Set up MFA for your account',
        description: 'MFA needs to be enabled on your account to join this organization',
      }
    } else return { title: 'Unable to load invitation' }
  }

  return {}
}
