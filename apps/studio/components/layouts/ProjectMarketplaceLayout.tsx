import { useParams } from 'common'
import { PropsWithChildren } from 'react'

import { MarketplaceProductMenu } from '@/components/interfaces/Integrations/Marketplace/MarketplaceSidebar'
import { RAIL_INTEGRATIONS } from '@/components/layouts/Navigation/NavigationBar/NavigationBar.utils'
import { ProjectLayout } from '@/components/layouts/ProjectLayout'
import { withAuth } from '@/hooks/misc/withAuth'

export const ProjectMarketplaceLayout = withAuth(({ children }: PropsWithChildren) => {
  const { id } = useParams()
  // An integration the rail lists by name opens like a product, without the Integrations menu
  const isRailIntegration = RAIL_INTEGRATIONS.some((integration) => integration.id === id)

  return (
    <ProjectLayout
      product="Integrations"
      browserTitle={{ section: 'Integrations' }}
      isBlocking={false}
      productMenu={isRailIntegration ? undefined : <MarketplaceProductMenu />}
    >
      {children}
    </ProjectLayout>
  )
})
