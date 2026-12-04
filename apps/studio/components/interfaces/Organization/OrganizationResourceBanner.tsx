import { AnimatePresence } from 'motion/react'

import { InboxNotice } from '@/components/interfaces/Inbox/InboxNotice'
import { useOrganizationRestrictions } from '@/hooks/misc/useOrganizationRestrictions'

export const OrganizationResourceBanner = () => {
  const { warnings } = useOrganizationRestrictions()

  return (
    <AnimatePresence initial={false}>
      {warnings.map((warning) => (
        <InboxNotice
          key={`${warning.variant}-${warning.title}`}
          id={`organization-${warning.variant}-${warning.title}`}
          {...warning}
        />
      ))}
    </AnimatePresence>
  )
}
