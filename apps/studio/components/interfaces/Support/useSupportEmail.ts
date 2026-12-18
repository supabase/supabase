import { useIsLoggedIn } from 'common'
import { useCallback, useEffect, useMemo } from 'react'
import { toast } from 'sonner'

import { isAppleRelayEmail, scrollToRequiredField } from './SupportForm.utils'
import { useProfileQuery } from '@/data/profile/profile-query'
import { IS_PLATFORM } from '@/lib/constants'

export type SupportEmailCheck =
  | { status: 'pending' }
  | { status: 'expired' }
  | { status: 'error'; isRetrying: boolean; retry: () => void }
  | { status: 'relay' }
  | { status: 'ready'; email: string | null | undefined }

export function useSupportEmail() {
  const isLoggedIn = useIsLoggedIn()
  const {
    data: profile,
    error,
    isPending,
    isFetching,
    refetch,
  } = useProfileQuery({
    enabled: IS_PLATFORM && isLoggedIn,
    // Preferences opens in another tab and the profile normally stays fresh for 30 minutes.
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
  })

  const emailCheck = useMemo<SupportEmailCheck>(() => {
    if (IS_PLATFORM) {
      if (!isLoggedIn || isPending) return { status: 'pending' }
      if (error?.code === 401) return { status: 'expired' }
      if (error) return { status: 'error', isRetrying: isFetching, retry: () => void refetch() }
      if (isAppleRelayEmail(profile?.primary_email)) return { status: 'relay' }
    }
    return { status: 'ready', email: profile?.primary_email }
  }, [isLoggedIn, error, isFetching, isPending, profile, refetch])

  const verifyEmail = useCallback(async () => {
    if (!IS_PLATFORM) return true
    if (emailCheck.status !== 'ready') return false

    const result = await refetch()
    if (!result.isSuccess) return false
    if (isAppleRelayEmail(result.data.primary_email)) {
      requestAnimationFrame(() => scrollToRequiredField('support-form', 'primaryEmail'))
      return false
    }
    return true
  }, [emailCheck.status, refetch])

  // ProfileProvider signs out on a 401, so the message needs to survive navigation.
  useEffect(() => {
    if (emailCheck.status === 'expired') {
      toast.error(
        'Your session expired. Your support request wasn’t sent. Sign in again to start a new request.'
      )
    }
  }, [emailCheck.status])

  return useMemo(() => ({ profile, emailCheck, verifyEmail }), [profile, emailCheck, verifyEmail])
}
