import 'katex/dist/katex.min.css'
import type { ReactNode, PropsWithChildren } from 'react'

import { type NavMenuSection } from '~/components/Navigation/Navigation.types'
import { SidebarSkeleton } from '~/layouts/MainSkeleton'

const Layout = ({
  children,
  additionalNavItems,
  NavigationMenu,
}: PropsWithChildren<{
  additionalNavItems?: Record<string, Partial<NavMenuSection>[]>
  NavigationMenu?: ReactNode
}>) => {
  return (
    <SidebarSkeleton
      NavigationMenu={NavigationMenu}
      additionalNavItems={additionalNavItems}
      hideFooter
      contentClassName="flex flex-col"
    >
      {children}
    </SidebarSkeleton>
  )
}

export default Layout
