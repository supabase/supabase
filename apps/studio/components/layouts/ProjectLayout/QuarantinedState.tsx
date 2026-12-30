import { Link } from '@tanstack/react-router'
import { ShieldAlertIcon } from 'lucide-react'
import { Button, Card, CardContent, CardFooter } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'

import { ResetDbPassword } from '@/components/interfaces/Settings/Database/DatabaseSettings/ResetDbPassword'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'

interface QuarantinedStateProps {
  projectRef: string
  projectName: string
}

export const QuarantinedState = ({ projectRef, projectName }: QuarantinedStateProps) => {
  return (
    <PageContainer size="small" className="flex flex-col gap-y-4 py-16">
      <Card>
        <CardContent>
          <ShieldAlertIcon size={48} strokeWidth={1} className="text-foreground-lighter mb-4" />
          <h2 className="mb-4">Project "{projectName}" is quarantined</h2>
          <div className="flex flex-col gap-y-2 text-sm text-foreground-light">
            <p>
              We isolated this project because of a security concern. Its network access is blocked
              until the quarantine is lifted.
            </p>
            <p>
              To secure the project, rotate its API keys and reset the database password. Nothing
              else is available until then.
            </p>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button asChild>
            <SupportLink queryParams={{ projectRef }}>Contact support</SupportLink>
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardContent className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-sm text-foreground">API keys</h3>
            <p className="text-sm text-foreground-lighter text-balance">
              Create new keys, then delete the old ones and disable the legacy keys.
            </p>
          </div>
          <div className="flex items-center gap-x-2">
            <Button asChild>
              <Link to="/project/$ref/settings/api-keys/legacy" params={{ ref: projectRef }}>
                Legacy API keys
              </Link>
            </Button>
            <Button asChild>
              <Link to="/project/$ref/settings/api-keys" params={{ ref: projectRef }}>
                Rotate API keys
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <ResetDbPassword />
    </PageContainer>
  )
}

/** Leads back to the quarantine page, as the product menu is hidden during a quarantine. */
export const QuarantinedNotice = ({ projectRef }: Pick<QuarantinedStateProps, 'projectRef'>) => (
  <div className="flex items-center justify-between gap-x-4 border-b px-6 py-3">
    <p className="text-sm text-foreground-light">This project is quarantined.</p>
    <Button asChild>
      <Link to="/project/$ref" params={{ ref: projectRef }}>
        Back to quarantine details
      </Link>
    </Button>
  </div>
)
