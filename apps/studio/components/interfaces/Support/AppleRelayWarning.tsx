import { Admonition } from 'ui-patterns/Admonition'

import { InlineLink } from '@/components/ui/InlineLink'

export function AppleRelayWarning() {
  return (
    <Admonition
      type="warning"
      title="We can’t reply to Apple private relay addresses"
      data-support-field="primaryEmail"
      tabIndex={-1}
    >
      Apple blocks our emails to these addresses. To send a support request, choose a different
      primary email in{' '}
      <InlineLink href="/account/me" target="_blank" rel="noopener noreferrer">
        Account preferences
      </InlineLink>
      .
    </Admonition>
  )
}
