import { useLocation } from '@tanstack/react-router'
import { useParams } from 'common'
import type { PropsWithChildren } from 'react'

import { ProjectLayout } from '../ProjectLayout'
import { SettingsProductMenu } from '../ProjectSettingsLayout/SettingsLayout'
import { useGenerateAuthMenu } from './AuthLayout.utils'
import { ProductMenu } from '@/components/ui/ProductMenu'
import { ProductMenuShortcuts } from '@/components/ui/ProductMenu/ProductMenuShortcuts'
import { useAuthConfigPrefetch } from '@/data/auth/auth-config-query'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { withAuth } from '@/hooks/misc/withAuth'

export const AuthProductMenu = () => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref: projectRef = 'default' } = useParams()

  useAuthConfigPrefetch({ projectRef })
  const page = pathname.split('/')[4]
  const menu = useGenerateAuthMenu()

  return <ProductMenu page={page} menu={menu} />
}

const AuthLayout = ({ title, children }: PropsWithChildren<{ title: string }>) => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref: projectRef = 'default' } = useParams()

  useAuthConfigPrefetch({ projectRef })
  const page = pathname.split('/')[4]
  const menu = useGenerateAuthMenu()
  const { projectType } = useSelectedProjectType()

  // A lightweight project configures sign-in from Settings, so its Auth pages keep that menu
  if (projectType.shell === 'lightweight') {
    return (
      <ProjectLayout
        product="Settings"
        browserTitle={{ section: title }}
        productMenu={<SettingsProductMenu />}
        isBlocking={false}
      >
        {children}
      </ProjectLayout>
    )
  }

  return (
    <ProjectLayout
      product="Authentication"
      browserTitle={{ section: title }}
      productMenu={<ProductMenu page={page} menu={menu} />}
      isBlocking={false}
    >
      <ProductMenuShortcuts menu={menu} />
      {children}
    </ProjectLayout>
  )
}

/**
 * Layout for all auth pages on the dashboard, wrapped with withAuth to verify logged in state
 *
 * Handles rendering the navigation for each section under the auth pages.
 */
export default withAuth(AuthLayout)
