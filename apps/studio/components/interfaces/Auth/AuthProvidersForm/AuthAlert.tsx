import { Link } from '@tanstack/react-router'
import { ExternalLinkIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle, Button, WarningIcon } from 'ui'

import { useProjectRef } from '@/hooks/misc/routeParams'
import { DOCS_URL } from '@/lib/constants'

export const AuthAlert = ({
  title,
  isHookSendSMSEnabled,
}: {
  title: string
  isHookSendSMSEnabled: boolean
}) => {
  const ref = useProjectRef()

  switch (title) {
    // TODO (KM): Remove after 10th October 2024 when we disable the provider
    case 'Slack (Deprecated)':
      return (
        <Alert variant="warning">
          <WarningIcon />
          <AlertTitle>Slack (Deprecated) Provider</AlertTitle>
          <AlertDescription>
            Recently, Slack has updated their OAuth API. Please use the new Slack (OIDC) provider
            below. Developers using this provider should move over to the new provider. Please refer
            to our{' '}
            <a
              href={`${DOCS_URL}/guides/auth/social-sign-in/auth-slack`}
              className="underline"
              target="_blank"
            >
              documentation
            </a>{' '}
            for more details.
          </AlertDescription>
        </Alert>
      )
    case 'Phone':
      return (
        isHookSendSMSEnabled && (
          <Alert>
            <WarningIcon />
            <AlertTitle>
              SMS provider settings are disabled while the SMS hook is enabled.
            </AlertTitle>
            <AlertDescription className="flex flex-col gap-y-3">
              <p>The SMS hook will be used in place of the SMS provider configured</p>
              <Button asChild className="w-min" icon={<ExternalLinkIcon />}>
                <Link to="/project/$ref/auth/hooks" params={{ ref }}>
                  View auth hooks
                </Link>
              </Button>
            </AlertDescription>
          </Alert>
        )
      )
    default:
      return null
  }
}
