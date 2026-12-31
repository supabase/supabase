import { Link } from '@tanstack/react-router'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { InlineLink } from '@/components/ui/InlineLink'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { DOCS_URL } from '@/lib/constants'

/**
 * Shown on template list and editor pages when a send-email hook is active.
 * The hook bypasses template rendering entirely — Auth sends event metadata to
 * the hook, not rendered HTML — so templates are irrelevant while it's enabled.
 */
export const SendEmailHookActiveAdmonition = () => {
  const projectRef = useProjectRef()

  return (
    <Admonition
      type="default"
      layout="responsive"
      title="Email templates are not used"
      description={
        <>
          A Send Email hook is active. Email data is sent to your hook instead of using these
          templates.{' '}
          <InlineLink href={`${DOCS_URL}/guides/auth/auth-hooks/send-email-hook`}>
            Learn more
          </InlineLink>
        </>
      }
      actions={
        <Button asChild>
          <Link
            to="/project/$ref/auth/hooks"
            params={{ ref: projectRef }}
            search={{ hook: 'send-email' }}
          >
            Manage hook
          </Link>
        </Button>
      }
    />
  )
}
