import { AnimatePresence } from 'motion/react'
import { Banner } from 'ui-patterns/Banners/Banner'

import { InlineLink } from '@/components/ui/InlineLink'
import { useOrganizationRestrictions } from '@/hooks/misc/useOrganizationRestrictions'

export const OrganizationResourceBanner = () => {
  const { warnings } = useOrganizationRestrictions()

  return (
    <AnimatePresence initial={false}>
      {warnings.map(({ id, description, action, ...warning }) => (
        <Banner
          key={id}
          {...warning}
          description={
            <>
              {description} <InlineLink href={action.href}>{action.label}</InlineLink>
            </>
          }
        />
      ))}
    </AnimatePresence>
  )
}
