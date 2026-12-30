import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { LogOutIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'
import { z } from 'zod'

import {
  InterstitialAccountRow,
  InterstitialActionError,
  InterstitialLayout,
  LogoPair,
  PartnerLogo,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useConfirmAccountRequestMutation } from '@/data/partners/stripe-projects-confirm-mutation'
import { accountRequestQueryOptions } from '@/data/partners/stripe-projects-query'
import { withAuth } from '@/hooks/misc/withAuth'
import { useSignOut } from '@/lib/auth'
import { BASE_PATH } from '@/lib/constants'
import { buildStudioPageTitle } from '@/lib/page-title'
import { useProfileNameAndPicture } from '@/lib/profile'
import { searchString } from '@/lib/search-params'

const StripeProjectsLoginSearchSchema = z.object({
  ar_id: searchString(),
})

export const Route = createFileRoute('/_auth/partners/stripe/projects/login')({
  validateSearch: StripeProjectsLoginSearchSchema,
  component: StripeProjectsLogin,
})

function StripeProjectsLogin() {
  return <StripeProjectsLoginPageWithAuth />
}

const PAGE_TITLE = buildStudioPageTitle({ section: 'Authorize Stripe Projects', brand: 'Supabase' })

function StripeProjectsLoginPage() {
  const navigate = useNavigate()
  const { ar_id } = Route.useSearch()
  const signOut = useSignOut()
  const { username, primaryEmail, avatarUrl } = useProfileNameAndPicture()

  const {
    data: accountRequest,
    isPending: isQueryPending,
    isSuccess: isQuerySuccess,
    isError: isQueryError,
    error,
  } = useQuery({
    ...accountRequestQueryOptions({ arId: ar_id }),
    enabled: typeof ar_id !== 'undefined',
  })

  const {
    mutate: confirmAccountRequest,
    isPending: isConfirmationPending,
    isSuccess: isConfirmationSuccess,
    error: confirmationMutationError,
    reset: resetConfirmationError,
  } = useConfirmAccountRequestMutation()
  const confirmationError = confirmationMutationError
    ? `Failed to authorize Stripe Projects: ${confirmationMutationError.message}`
    : undefined

  useEffect(() => {
    if (!ar_id) {
      void navigate({ href: '/404' })
    }
  }, [ar_id, navigate])

  const handleApprove = async () => {
    if (!ar_id || isConfirmationPending) return
    resetConfirmationError()
    confirmAccountRequest({ arId: ar_id })
  }

  const linkedOrg = accountRequest?.linked_organization
  const emailMatches = accountRequest?.email_matches ?? false
  const displayName = primaryEmail ?? username ?? accountRequest?.email ?? ''
  const isPending = isQueryPending
  const isConfirmed = isConfirmationSuccess
  const isConfirming = isConfirmationPending
  const isSuccess = isQuerySuccess
  const isError = isQueryError
  const showAuthorizationState = isSuccess && !isConfirmed
  const interstitialDescription = isConfirmed
    ? undefined
    : 'This will create an organization on your behalf in Supabase'

  return (
    <>
      <title>{PAGE_TITLE}</title>

      <InterstitialLayout
        logo={
          <LogoPair
            left={<PartnerLogo src={`${BASE_PATH}/img/icons/stripe-icon.svg`} alt="Stripe" />}
            right={<SupabaseLogo />}
          />
        }
        title="Authorize Stripe Projects"
        description={interstitialDescription}
      >
        <div className="px-6 pb-6">
          {isPending && (
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3 rounded-lg border border-secondary p-3">
                <ShimmeringLoader className="size-9 flex-shrink-0 rounded-full py-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <ShimmeringLoader className="h-3 w-20 py-0" />
                  <ShimmeringLoader className="h-4 w-40 max-w-full py-0" />
                </div>
                <div className="h-8 w-8 flex-shrink-0" />
              </div>
              <div className="flex flex-col gap-2">
                <ShimmeringLoader className="h-10 w-full py-0" />
                <ShimmeringLoader className="h-10 w-full py-0" />
              </div>
            </div>
          )}

          {isConfirmed && (
            <div className="flex flex-col gap-4">
              <Admonition type="success" title="Stripe Projects authorized" />
              <p className="text-center text-xs text-foreground-lighter text-balance">
                You can now close this tab.
              </p>
            </div>
          )}

          {showAuthorizationState && !emailMatches && (
            <div className="flex flex-col gap-3">
              <Admonition
                type="warning"
                description={
                  <>
                    You're signed in to a different account. Sign out and sign back in as{' '}
                    <span className="font-medium text-foreground">{accountRequest?.email}</span>.
                    Then return to Stripe to restart the request.
                  </>
                }
              />
              <Button block onClick={() => signOut()}>
                Sign out
              </Button>
            </div>
          )}

          {showAuthorizationState && emailMatches && linkedOrg && (
            <div className="flex flex-col gap-3">
              <Admonition
                type="note"
                description={
                  <>
                    <span className="font-medium text-foreground">{linkedOrg.name}</span> is already
                    linked to this Stripe account, and just needs to be confirmed.
                  </>
                }
              />
              <div className="flex flex-col gap-2">
                <Button variant="primary" block loading={isConfirming} onClick={handleApprove}>
                  Authorize Stripe Projects
                </Button>
                <Button variant="text" block onClick={() => void navigate({ href: '/' })}>
                  Cancel
                </Button>
                <InterstitialActionError error={confirmationError} />
              </div>
            </div>
          )}

          {showAuthorizationState && emailMatches && !linkedOrg && (
            <div className="flex flex-col gap-6">
              <InterstitialAccountRow
                avatarUrl={avatarUrl}
                displayName={displayName}
                action={
                  <ButtonTooltip
                    variant="text"
                    size="small"
                    className="h-8 w-8 px-0"
                    onClick={() => signOut()}
                    icon={
                      <LogOutIcon size={16} strokeWidth={1.5} className="text-foreground-lighter" />
                    }
                    tooltip={{
                      content: {
                        side: 'top',
                        text: 'Sign out',
                      },
                    }}
                  />
                }
              />

              <div className="flex flex-col gap-2">
                <Button
                  variant="primary"
                  loading={isConfirming}
                  disabled={isConfirming}
                  onClick={handleApprove}
                >
                  Create organization
                </Button>
                <Button variant="text" onClick={() => void navigate({ href: '/' })}>
                  Cancel
                </Button>
                <InterstitialActionError error={confirmationError} />
              </div>
            </div>
          )}

          {isError && (
            <div className="flex flex-col gap-3">
              <Admonition
                type="danger"
                title="Unable to load authorization"
                description={error?.message}
              />
              <Button block onClick={() => signOut()}>
                Sign out
              </Button>
            </div>
          )}
        </div>
      </InterstitialLayout>
    </>
  )
}

const StripeProjectsLoginPageWithAuth = withAuth(StripeProjectsLoginPage)
