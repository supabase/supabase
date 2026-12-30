import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button } from 'ui'
import { z } from 'zod'

import { AuthenticationError } from '@/components/interfaces/SignIn/AuthenticationError'
import { SignInForm } from '@/components/interfaces/SignIn/SignInForm'
import { SignInOptions } from '@/components/interfaces/SignIn/SignInOptions'
import { SignInWithExternalProvider } from '@/components/interfaces/SignIn/SignInWithExternalProvider'
import { AuthenticationLayout } from '@/components/layouts/AuthenticationLayout'
import { SignInLayout } from '@/components/layouts/SignInLayout/SignInLayout'
import { useCustomContent } from '@/hooks/custom-content/useCustomContent'
import { useEnabledIdentityProviders } from '@/hooks/misc/useEnabledIdentityProviders'
import { useHydratedQuery } from '@/hooks/misc/useHydratedQuery'
import { useInboundBranding } from '@/hooks/misc/useInboundBranding'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { IS_PLATFORM } from '@/lib/constants'
import { getSignUpReturnTo } from '@/lib/gotrue'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'

const PAGE_TITLE = buildStudioPageTitle({ section: 'Sign in', brand: 'Supabase Dashboard' })
const PAGE_DESCRIPTION =
  'Sign into the Supabase dashboard. Build production-grade applications with a Postgres database, Authentication, instant APIs, Realtime, Functions, Storage and Vector embeddings.'

const SignInSearchSchema = z.object({
  auth_id: searchString(),
  token: searchString(),
  organization_slug: searchString(),
  returnTo: searchString(),
  destination: searchString(),
  method: searchString(),
  'siwclaude-enabled': searchString(),
})

export const Route = createFileRoute('/_auth/sign-in')({
  validateSearch: SignInSearchSchema,
  head: () => ({
    meta: [{ title: PAGE_TITLE }, { name: 'description', content: PAGE_DESCRIPTION }],
  }),
  component: SignIn,
})

function SignIn() {
  return (
    <AuthenticationLayout>
      <SignInLayout
        heading="Welcome back"
        subheading="Sign in to your account"
        logoLinkToMarketingSite={true}
        inboundFlow="sign-in"
        hasStatusBanner
      >
        <SignInPage />
      </SignInLayout>
    </AuthenticationLayout>
  )
}

function SignInPage() {
  const navigate = useNavigate()
  const query = useHydratedQuery()
  const [showOtherOptions, setShowOtherOptions] = useState(false)

  const {
    dashboardAuthSignInWithSso: signInWithSsoEnabled,
    dashboardAuthSignInWithEmail: signInWithEmailEnabled,
    dashboardAuthSignUp: signUpEnabled,
  } = useIsFeatureEnabled([
    'dashboard_auth:sign_in_with_sso',
    'dashboard_auth:sign_in_with_email',
    'dashboard_auth:sign_up',
  ])

  const {
    dashboardAuthCustomProvider: customProvider,
    dashboardAuthCustomProviders: customProvidersNew,
  } = useCustomContent(['dashboard_auth:custom_provider', 'dashboard_auth:custom_providers'])

  // [Joshen] This is just for backward compatibility - singular customProvider needs to be deprecated subsequently
  // Just need to remove customProvider and rename customProvidersNew to customProviders
  const customProviders = customProvidersNew ?? (customProvider ? [customProvider] : [])

  const { focusProvider } = useInboundBranding('sign-in')
  const signInProviders = useEnabledIdentityProviders().filter((provider) => provider.showOnSignIn)

  useEffect(() => {
    if (!IS_PLATFORM) {
      // on selfhosted instance just redirect to projects page
      void navigate({ to: '/project/$ref', params: { ref: 'default' }, replace: true })
    }
  }, [navigate])

  // Inbound link focused us on a single provider — lead with that one (SignInLayout renders the
  // matching interstitial frame around it), but let the user reveal the rest of our options.
  if (focusProvider) {
    const otherProviders = signInProviders.filter((provider) => provider.id !== focusProvider.id)
    const hasOtherOptions =
      otherProviders.length > 0 ||
      signInWithSsoEnabled ||
      customProviders.length > 0 ||
      signInWithEmailEnabled

    return (
      <div className="flex flex-col gap-5">
        <AuthenticationError />
        <SignInWithExternalProvider provider={focusProvider} />
        {hasOtherOptions &&
          (showOtherOptions ? (
            <>
              <SignInOptions providers={otherProviders} dividerBgClass="bg-surface-100" />
              {signInWithEmailEnabled && <SignInForm />}
            </>
          ) : (
            <Button
              block
              variant="text"
              size="large"
              className="-mt-2 text-foreground-light"
              onClick={() => setShowOtherOptions(true)}
            >
              Show other options
            </Button>
          ))}
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-5">
        <AuthenticationError />
        <SignInOptions providers={signInProviders} />
        {signInWithEmailEnabled && <SignInForm />}
      </div>

      {signUpEnabled && (
        <div className="self-center my-8 text-sm">
          <span className="text-foreground-light">Don’t have an account?</span>{' '}
          <Link
            to="/sign-up"
            search={{ ...query, returnTo: getSignUpReturnTo(query.returnTo) }}
            className="underline transition text-foreground hover:text-foreground-light"
          >
            Sign up
          </Link>
        </div>
      )}
    </>
  )
}
