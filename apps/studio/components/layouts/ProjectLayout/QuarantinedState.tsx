import { ShieldAlertIcon } from 'lucide-react'
import { Button, Card, CardContent, CardFooter } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'

const SECURITY_EMAIL = 'security@supabase.io'

interface QuarantinedStateProps {
  projectRef: string
  projectName: string
}

export const QuarantinedState = ({ projectRef, projectName }: QuarantinedStateProps) => {
  const contactHref = `mailto:${SECURITY_EMAIL}?subject=${encodeURIComponent(`Quarantined project: ${projectRef}`)}`

  return (
    <PageContainer size="small" className="py-16">
      <Card>
        <CardContent>
          <ShieldAlertIcon size={48} strokeWidth={1} className="text-foreground-lighter mb-4" />
          <h2 className="mb-4">Project "{projectName}" is quarantined</h2>
          <div className="flex flex-col gap-y-2 text-sm text-foreground-light">
            <p>
              We isolated this project because of a security concern. Its network access is blocked
              until the quarantine is lifted.
            </p>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button asChild>
            <a href={contactHref}>Contact Supabase security</a>
          </Button>
        </CardFooter>
      </Card>
    </PageContainer>
  )
}
