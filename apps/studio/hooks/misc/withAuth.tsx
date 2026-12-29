import { getRouteApi, useLocation, useNavigate, useRouter } from '@tanstack/react-router'
import { useAuth } from 'common'
import { ComponentType, useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { SessionTimeoutModal } from '@/components/interfaces/SignIn/SessionTimeoutModal'
import { usePermissionsQuery } from '@/data/permissions/permissions-query'
import { useAuthenticatorAssuranceLevelQuery } from '@/data/profile/mfa-authenticator-assurance-level-query'
import { useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { useSignOut } from '@/lib/auth'
import { IS_PLATFORM } from '@/lib/constants'
import { searchParamsToRecord } from '@/lib/router-search-params'

const MAX_TIMEOUT = 10000 // 10 seconds
const rootRouteApi = getRouteApi('__root__')

export function withAuth<T>(
  WrappedComponent: ComponentType<T>,
  options: {
    /**
     * The auth level used to check the user credentials. In most cases, if the user has MFA enabled
     * we want the highest level (which is 2) for all pages, as the platform API rejects sessions
     * that haven't completed the MFA challenge. Only opt out for pages that don't read from the
     * platform API and are meant to be reachable before the user has finished signing in.
     * @default true
     */
    useHighestAAL: boolean
  } = { useHighestAAL: true }
) {
  // ignore auth in self-hosted
  if (!IS_PLATFORM) {
    return WrappedComponent
  }

  const WithAuthHOC: ComponentType<T> = (props) => {
    const router = useRouter()
    const navigate = useNavigate()
    const currentPathname = useLocation({ select: (location) => location.pathname })
    const ref = useOptionalProjectRef()
    const organizationSlug = rootRouteApi.useSearch({
      select: (s) => s.organizationSlug,
    })
    const signOut = useSignOut()
    const { isLoading, session } = useAuth()

    const timeoutIdRef = useRef<NodeJS.Timeout | null>(null)
    const [isSessionTimeoutModalOpen, setIsSessionTimeoutModalOpen] = useState(false)

    const {
      isPending: isAALLoading,
      data: aalData,
      isError: isErrorAAL,
      isSuccess: isSuccessAAL,
      error: errorAAL,
    } = useAuthenticatorAssuranceLevelQuery()

    const isAtHighestAAL = isSuccessAAL && aalData.currentLevel === aalData.nextLevel

    useEffect(() => {
      if (isErrorAAL) {
        toast.error(
          `Failed to fetch authenticator assurance level: ${errorAAL?.message}. Try refreshing your browser, or reach out to us via a support ticket if the issue persists`
        )
      }
    }, [isErrorAAL, errorAAL])

    const { isError: isErrorPermissions, error: errorPermissions } = usePermissionsQuery()

    useEffect(() => {
      if (isErrorPermissions && isAtHighestAAL) {
        toast.error(
          `Failed to fetch permissions: ${errorPermissions?.message}. Try refreshing your browser, or reach out to us via a support ticket if the issue persists`
        )
      }
    }, [isErrorPermissions, errorPermissions, isAtHighestAAL])

    const isLoggedIn = Boolean(session)
    const isFinishedLoading = !isLoading && !isAALLoading

    const isCorrectLevel = options.useHighestAAL ? isAtHighestAAL : true
    const needsMfaElevation = isLoggedIn && !isCorrectLevel

    const redirectToSignIn = useCallback(() => {
      const { pathname, searchStr } = router.state.location

      if (pathname === '/sign-in' || pathname === '/sign-in-mfa') {
        // If the user is already on the sign in page, we don't need to redirect them
        return
      }

      const searchParams = new URLSearchParams(searchStr)
      searchParams.set('returnTo', pathname)
      const search = searchParamsToRecord(searchParams)

      if (needsMfaElevation) {
        // Session is valid at AAL1 but needs to be elevated to AAL2. Preserve the session
        // and send the user to the MFA challenge — typically the IdP-initiated SSO path,
        // where the user lands directly on /dashboard without going through /sign-in-mfa.
        void navigate({ to: '/sign-in-mfa', search })
        return
      }

      // Sign out before redirecting to sign in page incase the user is stuck in a loading state
      signOut().finally(() => {
        void navigate({ to: '/sign-in', search })
      })
    }, [router, navigate, signOut, needsMfaElevation])

    useEffect(() => {
      if (!isFinishedLoading) {
        timeoutIdRef.current = setTimeout(() => {
          setIsSessionTimeoutModalOpen(true)
        }, MAX_TIMEOUT)
      } else {
        if (timeoutIdRef.current) {
          clearTimeout(timeoutIdRef.current)
          timeoutIdRef.current = null
        }
      }

      return () => {
        if (timeoutIdRef.current) {
          clearTimeout(timeoutIdRef.current)
        }
      }
    }, [isFinishedLoading, redirectToSignIn])

    const shouldRedirect = isFinishedLoading && (!isLoggedIn || !isCorrectLevel)

    useEffect(() => {
      if (shouldRedirect) {
        // Clear the timeout if it's still active and we are redirecting
        if (timeoutIdRef.current) {
          clearTimeout(timeoutIdRef.current)
          timeoutIdRef.current = null
        }
        redirectToSignIn()
      }
    }, [redirectToSignIn, shouldRedirect])

    const InnerComponent = WrappedComponent as any

    const supportContext =
      typeof ref === 'string' && currentPathname.startsWith('/project/')
        ? {
            projectRef: ref,
            ...(typeof organizationSlug === 'string' && {
              orgSlug: organizationSlug,
            }),
          }
        : undefined

    return (
      <>
        <SessionTimeoutModal
          visible={isSessionTimeoutModalOpen}
          onClose={() => setIsSessionTimeoutModalOpen(false)}
          redirectToSignIn={redirectToSignIn}
          supportContext={supportContext}
        />
        <InnerComponent {...props} />
      </>
    )
  }

  WithAuthHOC.displayName = `withAuth(${WrappedComponent.displayName})`

  return WithAuthHOC
}
