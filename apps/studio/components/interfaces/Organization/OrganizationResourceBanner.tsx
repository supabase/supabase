import { AnimatePresence } from 'motion/react'
import { HeaderBanner } from 'ui-patterns/Banners/HeaderBanner'

import { useOrganizationRestrictions } from '@/hooks/misc/useOrganizationRestrictions'

export const OrganizationResourceBanner = () => {
  const { warnings } = useOrganizationRestrictions()

  return (
    <AnimatePresence initial={false}>
      {warnings.map((warning) => (
        <HeaderBanner key={`${warning.variant}-${warning.title}`} {...warning} />
      ))}
    </AnimatePresence>
  )
}
