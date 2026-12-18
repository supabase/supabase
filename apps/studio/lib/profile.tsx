import * as Sentry from '@sentry/react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useIsLoggedIn, useUser } from 'common'
import { createContext, PropsWithChildren, useContext, useEffect, useMemo } from 'react'
import { toast } from 'sonner'

import { useSignOut } from './auth'
import { getProviderDisplay } from './external-identity-providers'
import { getGitHubProfileImgUrl } from './github'
import { organizationKeys } from '@/data/organizations/keys'
import { permissionKeys } from '@/data/permissions/keys'
import { usePermissionsQuery } from '@/data/permissions/permissions-query'
import { usePermissionsQueryV2 } from '@/data/permissions/permissions-query-v2'
import { profileKeys } from '@/data/profile/keys'
import { useProfileCreateMutation } from '@/data/profile/profile-create-mutation'
import { useProfileIdentitiesQuery } from '@/data/profile/profile-identities-query'
import { useProfileQuery } from '@/data/profile/profile-query'
import type { Profile } from '@/data/profile/types'
import type { StudioError } from '@/lib/errors/studio-errors'
import { useTrack } from '@/lib/telemetry/track'

export type ProfileContextType = {
  profile: Profile | undefined
  error: StudioError | null
  isLoading: boolean
  isError: boolean
  isSuccess: boolean
}

export const ProfileContext = createContext<ProfileContextType>({
  profile: undefined,
  error: null,
  isLoading: true,
  isError: false,
  isSuccess: false,
})

const getSignUpMethod = (provider: string | undefined) => {
  if (!provider) return 'unknown'
  // SSO providers are `sso:<provider id>`; the id identifies a customer's identity provider.
  if (provider.startsWith('sso:')) return 'sso'
  return getProviderDisplay(provider).id
}

export const ProfileProvider = ({ children }: PropsWithChildren<{}>) => {
  const user = useUser()
  const queryClient = useQueryClient()
  const isLoggedIn = useIsLoggedIn()
  const navigate = useNavigate()
  const signOut = useSignOut()

  const track = useTrack()
  const { mutate: createProfile, isPending: isCreatingProfile } = useProfileCreateMutation({
    onSuccess: () => {
      track('sign_up', {
        category: 'conversion',
        method: getSignUpMethod(user?.app_metadata.provider),
      })

      if (user) {
        // Send an event to GTM, will do nothing if GTM is not enabled
        const thisWindow = window as any
        thisWindow.dataLayer = thisWindow.dataLayer || []
        thisWindow.dataLayer.push({
          event: 'sign_up',
          email: user.email,
        })
      }
    },
    onError: (error) => {
      if (error.code === 409) {
        // The profile already exists (e.g. GET hit a lagging replica, or it was created
        // elsewhere), so the earlier "not found" is stale. Refetch rather than leaving the
        // user stuck on the cached error. Sentry capture is kept to monitor how often this occurs.
        Sentry.captureMessage('Profile already exists: ' + error.message)
        queryClient.invalidateQueries({ queryKey: profileKeys.profile() })
        queryClient.invalidateQueries({ queryKey: organizationKeys.list() })
        queryClient.invalidateQueries({ queryKey: permissionKeys.list() })
      } else {
        Sentry.captureMessage('Failed to create users profile: ' + error.message)
        toast.error('Failed to create your profile. Please refresh to try again.')
      }
    },
  })

  // Track telemetry for the current user
  const {
    error,
    data: profile,
    isPending: isLoadingProfile,
    isError,
    isSuccess,
  } = useProfileQuery({
    enabled: isLoggedIn,
  })

  const isProfileNotFound = isError && error?.message === "User's profile not found"
  useEffect(() => {
    if (!isProfileNotFound || !user?.id) return
    createProfile()
  }, [isProfileNotFound, user?.id, createProfile])

  // [Alaister] If the user has a bad auth token, auth-js won't know about it
  // and will think the user is authenticated. Since fetching the profile happens
  // on every page load, we can check for a 401 here and sign the user out if
  // they have a bad token.
  const isUnauthorized = isError && error?.code === 401
  useEffect(() => {
    if (!isUnauthorized) return
    signOut().then(() => void navigate({ to: '/sign-in' }))
  }, [isUnauthorized, signOut, navigate])

  const { isInitialLoading: isLoadingPermissions } = usePermissionsQuery({ enabled: isLoggedIn })
  const { isInitialLoading: isLoadingPermissionsV2 } = usePermissionsQueryV2({
    enabled: isLoggedIn,
  })

  const value = useMemo(() => {
    const isLoading =
      isLoadingProfile || isCreatingProfile || isLoadingPermissions || isLoadingPermissionsV2

    return {
      error,
      profile,
      isLoading,
      isError,
      isSuccess,
    }
  }, [
    isLoadingProfile,
    isCreatingProfile,
    isLoadingPermissions,
    isLoadingPermissionsV2,
    profile,
    error,
    isError,
    isSuccess,
  ])

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

export const useProfile = () => useContext(ProfileContext)

export function useProfileNameAndPicture(): {
  username?: string
  primaryEmail?: string
  avatarUrl?: string
  isLoading: boolean
} {
  const { profile, isLoading: isLoadingProfile } = useProfile()
  const { data: identitiesData, isPending: isLoadingIdentities } = useProfileIdentitiesQuery()

  const isGitHubProfile = profile?.auth0_id?.startsWith('github')

  const gitHubUsername = isGitHubProfile
    ? identitiesData?.identities.find((x) => x.provider === 'github')?.identity_data?.user_name
    : undefined
  const avatarUrl = isGitHubProfile ? getGitHubProfileImgUrl(gitHubUsername) : undefined

  return {
    username: profile?.username,
    primaryEmail: profile?.primary_email ?? '',
    avatarUrl,
    isLoading: isLoadingProfile || isLoadingIdentities,
  }
}
