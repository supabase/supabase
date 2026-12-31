import { AnimatePresence } from 'motion/react'
import { Banner } from 'ui-patterns/Banners/Banner'

import { InlineLink } from '@/components/ui/InlineLink'
import { useOrganizationRestrictions } from '@/hooks/misc/useOrganizationRestrictions'

export const OrganizationResourceBanner = ({ hasHeaderBadge }: { hasHeaderBadge: boolean }) => {
  const { restriction, warnings } = useOrganizationRestrictions()
  // projects that cannot serve requests need more than an icon in the header
  const banners = [...(restriction ? [restriction] : []), ...(hasHeaderBadge ? [] : warnings)]

  return (
    <AnimatePresence initial={false}>
      {banners.map(({ id, description, action, ...banner }) => (
        <Banner
          key={id}
          {...banner}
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
