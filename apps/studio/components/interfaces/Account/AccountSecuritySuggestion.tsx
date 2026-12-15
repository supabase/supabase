import { Link } from '@tanstack/react-router'
import { Button, CardFooter } from 'ui'

import { InterstitialLayout, SupabaseLogo } from '@/components/layouts/InterstitialLayout'

export const ACCOUNT_SECURITY_SUGGESTION_TITLE = 'Suggested account security improvements'

export const AccountSecuritySuggestion = ({ onDismiss }: { onDismiss: () => void }) => (
  <InterstitialLayout
    logo={<SupabaseLogo />}
    title={ACCOUNT_SECURITY_SUGGESTION_TITLE}
    description="Add a password so you can sign in with your email if you lose access to your current sign-in provider."
    widthClassName="max-w-md"
  >
    <CardFooter className="flex-wrap justify-center gap-2 border-t px-6 py-5">
      <Button asChild>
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
      <Button variant="text" onClick={onDismiss}>
        Not now
      </Button>
    </CardFooter>
  </InterstitialLayout>
)
