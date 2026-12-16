import { Link } from '@tanstack/react-router'
import type { MouseEvent } from 'react'
import { Button, CardFooter } from 'ui'
import { InfoIcon } from 'ui-patterns/Admonition'

import { RecoveryTaskRow } from './RecoveryInterstitial/RecoveryTaskRow'
import {
  InterstitialLayout,
  InterstitialLogoBadge,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'
import { useEnabledIdentityProviders } from '@/hooks/misc/useEnabledIdentityProviders'
import {
  getProviderDisplay,
  matchesExternalIdentityProvider,
} from '@/lib/external-identity-providers'

export const ACCOUNT_SECURITY_SUGGESTION_TITLE = 'Add a backup sign-in'

export const AccountSecuritySuggestion = ({
  provider,
  onAddPasswordClick,
  onConnectProviderClick,
  onDismiss,
}: {
  provider?: string
  onAddPasswordClick: () => void
  onConnectProviderClick: () => void
  onDismiss: () => void
}) => {
  const enabledProviders = useEnabledIdentityProviders()
  const canConnectProvider =
    !!provider &&
    enabledProviders.some(
      (option) =>
        option.showInAccountPreferences && !matchesExternalIdentityProvider(provider, option)
    )

  const handleActionClick = (event: MouseEvent<HTMLAnchorElement>, onClick: () => void) => {
    onClick()
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onDismiss()
  }

  return (
    <InterstitialLayout
      logo={
        <SupabaseLogo
          badge={
            <InterstitialLogoBadge>
              <InfoIcon />
            </InterstitialLogoBadge>
          }
        />
      }
      title={ACCOUNT_SECURITY_SUGGESTION_TITLE}
      description={`Keep access to your Supabase account if you lose access to ${provider ? getProviderDisplay(provider).displayName : 'your sign-in provider'}.`}
      widthClassName="max-w-md"
      containerClassName="relative before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-64 before:bg-gradient-to-b before:from-warning-600/10 before:to-transparent"
      cardClassName="relative"
    >
      <div className="border-t divide-y">
        <RecoveryTaskRow
          title="Email and password"
          description="Sign in with the email address already on your account."
          isComplete={false}
        >
          <Button asChild variant="primary" size="tiny" className="w-full">
            <Link
              to="/account/security"
              search={{ securityAction: 'set-password' }}
              onClick={(event) => handleActionClick(event, onAddPasswordClick)}
            >
              Add password
            </Link>
          </Button>
        </RecoveryTaskRow>
        {canConnectProvider && (
          <RecoveryTaskRow
            title="Another sign-in method"
            description="Sign in with another account you already use."
            isComplete={false}
          >
            <Button asChild variant="default" size="tiny" className="w-full">
              <Link
                to="/account/security"
                hash="sign-in-methods"
                onClick={(event) => handleActionClick(event, onConnectProviderClick)}
              >
                Connect account
              </Link>
            </Button>
          </RecoveryTaskRow>
        )}
      </div>
      <CardFooter className="justify-center border-t px-6 py-5">
        <Button variant="text" size="tiny" className="text-foreground-lighter" onClick={onDismiss}>
          Skip for now
        </Button>
      </CardFooter>
    </InterstitialLayout>
  )
}
