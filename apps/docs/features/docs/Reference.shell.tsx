import type { MenuId } from '~/components/Navigation/NavigationMenu/NavigationMenu'
import {
  ReferenceHeadingCrumb,
  ReferenceNavigation,
  type ReferenceNavigationProps,
} from '~/features/docs/Reference.navigation'
import { ReferenceContentScrollHandler } from '~/features/docs/Reference.navigation.client'
import { LayoutMainContent } from '~/layouts/DefaultLayout'
import { SidebarSkeleton } from '~/layouts/MainSkeleton'
import type { PropsWithChildren } from 'react'
import { ScrollBar, ScrollRoot, ScrollViewport } from 'ui'

interface ReferencePageShellProps extends PropsWithChildren {
  menuId: MenuId
  navigation: ReferenceNavigationProps
}

export const ReferencePageShell = ({ menuId, navigation, children }: ReferencePageShellProps) => (
  <ReferenceContentScrollHandler
    libPath={navigation.libPath}
    version={navigation.version}
    isLatestVersion={navigation.isLatestVersion}
  >
    <SidebarSkeleton
      menuId={menuId}
      // the server does not know the screen width, so the html has two copies and css shows one
      NavigationMenu={<ReferenceNavigation {...navigation} className="lg:hidden" />}
      rightRail={
        <ScrollRoot className="flex min-h-0 flex-1 flex-col">
          <ScrollViewport className="p-6">
            <ReferenceNavigation {...navigation} />
          </ScrollViewport>
          <ScrollBar />
        </ScrollRoot>
      }
    >
      <LayoutMainContent className="pt-6">
        <ReferenceHeadingCrumb {...navigation} />
        {children}
      </LayoutMainContent>
    </SidebarSkeleton>
  </ReferenceContentScrollHandler>
)
