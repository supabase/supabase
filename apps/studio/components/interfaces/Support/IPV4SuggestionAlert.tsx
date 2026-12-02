import { ExternalLinkIcon, HelpCircleIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle, Button } from 'ui'

export const IPV4SuggestionAlert = () => {
  return (
    <Alert variant="default">
      <HelpCircleIcon strokeWidth={2} />
      <AlertTitle>Connection issues?</AlertTitle>
      <AlertDescription className="grid gap-3">
        <p>
          Having trouble connecting to your project? It could be related to our migration from
          PGBouncer and IPv4.
        </p>
        <p>
          Please review this GitHub discussion. It's up to date and covers many frequently asked
          questions.
        </p>
        <p>
          <Button asChild icon={<ExternalLinkIcon strokeWidth={1.5} />}>
            <a
              target="_blank"
              rel="noreferrer noopener"
              href="https://github.com/orgs/supabase/discussions/17817"
            >
              PGBouncer and IPv4 Deprecation #17817
            </a>
          </Button>
        </p>
      </AlertDescription>
    </Alert>
  )
}
