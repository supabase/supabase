import { Link } from '@tanstack/react-router'
import { KeyRoundIcon } from 'lucide-react'
import { Button, CardFooter } from 'ui'

import { RecoveryTaskRow } from './RecoveryInterstitial/RecoveryTaskRow'
import {
  InterstitialLayout,
  InterstitialLogoBadge,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'

export const ACCOUNT_SECURITY_SUGGESTION_TITLE = 'Add a backup sign-in'

export const AccountSecuritySuggestion = ({ onDismiss }: { onDismiss: () => void }) => (
  <InterstitialLayout
    logo={
      <SupabaseLogo
        badge={
          <InterstitialLogoBadge>
            <KeyRoundIcon aria-hidden="true" />
          </InterstitialLogoBadge>
        }
      />
    }
    title={ACCOUNT_SECURITY_SUGGESTION_TITLE}
    description="Keep a way into your account if you lose access to your sign-in provider."
    widthClassName="max-w-md"
    containerClassName="relative before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-64 before:bg-gradient-to-b before:from-brand-600/10 before:to-transparent"
    cardClassName="relative"
  >
    <div className="border-t">
      <RecoveryTaskRow
        title="Email and password"
        description="Use the email address already on your account."
        isComplete={false}
      >
        <Button asChild variant="primary" size="tiny" className="w-full">
          <Link
            to="/account/security"
            search={{ securityAction: 'set-password' }}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onDismiss()
            }}
          >
            Add password
          </Link>
        </Button>
      </RecoveryTaskRow>
    </div>
    <CardFooter className="justify-center border-t px-6 py-5">
      <Button variant="text" size="tiny" className="text-foreground-lighter" onClick={onDismiss}>
        Skip for now
      </Button>
    </CardFooter>
  </InterstitialLayout>
)
