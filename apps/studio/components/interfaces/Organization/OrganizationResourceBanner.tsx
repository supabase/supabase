import { AnimatePresence } from 'motion/react'
import { Banner } from 'ui-patterns/Banners/Banner'

import { useOrganizationRestrictions } from '@/hooks/misc/useOrganizationRestrictions'

export const OrganizationResourceBanner = () => {
  const { warnings } = useOrganizationRestrictions()

  return (
    <AnimatePresence initial={false}>
      {warnings.map((warning) => (
        <Banner key={`${warning.variant}-${warning.title}`} {...warning} />
      ))}
    </AnimatePresence>
  )
}
