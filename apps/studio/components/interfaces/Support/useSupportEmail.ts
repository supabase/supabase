import { useIsLoggedIn } from 'common'
import { useCallback, useMemo } from 'react'
import { toast } from 'sonner'

import { isAppleRelayEmail, scrollToRequiredField } from './SupportForm.utils'
import { useProfileQuery } from '@/data/profile/profile-query'
import { IS_PLATFORM } from '@/lib/constants'

export function useSupportEmail() {
  const isLoggedIn = useIsLoggedIn()
  const enabled = IS_PLATFORM && isLoggedIn
  const { data: profile, refetch } = useProfileQuery({
    enabled,
    // Preferences opens in another tab and the profile normally stays fresh for 30 minutes.
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
  })

  const verifyEmail = useCallback(async () => {
    if (!enabled) return true

    const result = await refetch()
    if (!result.isSuccess) {
      toast.error('Failed to check your primary email. Try sending your request again.')
      return false
    }
    if (isAppleRelayEmail(result.data.primary_email)) {
      requestAnimationFrame(() => scrollToRequiredField('support-form', 'primaryEmail'))
      return false
    }
    return true
  }, [enabled, refetch])

  return useMemo(
    () => ({
      profile,
      isRelayEmail: enabled && isAppleRelayEmail(profile?.primary_email),
      verifyEmail,
    }),
    [enabled, profile, verifyEmail]
  )
}
