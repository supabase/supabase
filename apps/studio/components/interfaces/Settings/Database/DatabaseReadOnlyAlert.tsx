import { Link } from '@tanstack/react-router'
import { AlertTriangleIcon, ExternalLinkIcon } from 'lucide-react'
import { useState } from 'react'
import { Alert, AlertDescription, AlertTitle, Button } from 'ui'

import ConfirmDisableReadOnlyModeModal from './DatabaseSettings/ConfirmDisableReadOnlyModal'
import { InlineLinkClassName } from '@/components/ui/InlineLink'
import { useResourceWarningsQuery } from '@/data/usage/resource-warnings-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { DOCS_URL } from '@/lib/constants'

export const DatabaseReadOnlyAlert = () => {
  const projectRef = useProjectRef()
  const { data: organization } = useSelectedOrganizationQuery()
  const [showConfirmationModal, setShowConfirmationModal] = useState(false)

  const { data: resourceWarnings } = useResourceWarningsQuery({ ref: projectRef })
  // [Joshen Cleanup] JFYI this can be cleaned up once BE changes are live which will only return the warnings based on the provided ref
  // No longer need to filter by ref on the client side
  const isReadOnlyMode =
    (resourceWarnings ?? [])?.find((warning) => warning.project === projectRef)
      ?.is_readonly_mode_enabled ?? false

  return (
    <>
      {isReadOnlyMode && (
        <Alert variant="destructive">
          <AlertTriangleIcon />
          <AlertTitle>
            Project is in read-only mode and database is no longer accepting write requests
          </AlertTitle>
          <AlertDescription>
            You have reached 95% of your project's disk space, and read-only mode has been enabled
            to preserve your database's stability and prevent your project from exceeding its
            current billing plan. To resolve this, you may:
            <ul className="list-disc pl-6 mt-1">
              <li>
                Temporarily disable read-only mode to free up space and reduce your database size
              </li>
              {organization?.plan.id === 'free' ? (
                <li>
                  <Link
                    to="/org/$slug/billing"
                    params={{ slug: organization?.slug ?? '_' }}
                    search={{
                      panel: 'subscriptionPlan',
                      source: 'databaseReadOnlyAlertUpgradePlan',
                    }}
                    className={InlineLinkClassName}
                  >
                    Upgrade to the Pro Plan
                  </Link>{' '}
                  to increase your database size limit to 8GB.
                </li>
              ) : organization?.plan.id === 'pro' && organization?.usage_billing_enabled ? (
                <li>
                  <Link
                    to="/org/$slug/billing"
                    params={{ slug: organization?.slug ?? '_' }}
                    search={{
                      panel: 'subscriptionPlan',
                      source: 'databaseReadOnlyAlertSpendCap',
                    }}
                    className={InlineLinkClassName}
                  >
                    Disable your Spend Cap
                  </Link>{' '}
                  to allow your project to auto-scale and expand beyond the 8GB database size limit
                </li>
              ) : null}
            </ul>
          </AlertDescription>
          <div className="mt-4 flex items-center space-x-2">
            <Button onClick={() => setShowConfirmationModal(true)}>Disable read-only mode</Button>
            <Button asChild icon={<ExternalLinkIcon />}>
              <a
                href={`${DOCS_URL}/guides/platform/database-size#disabling-read-only-mode`}
                target="_blank"
                rel="noreferrer"
              >
                Learn more
              </a>
            </Button>
          </div>
        </Alert>
      )}
      <ConfirmDisableReadOnlyModeModal
        visible={showConfirmationModal}
        onClose={() => setShowConfirmationModal(false)}
      />
    </>
  )
}
