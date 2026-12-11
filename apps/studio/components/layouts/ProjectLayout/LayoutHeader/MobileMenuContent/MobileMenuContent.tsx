import { useLocation } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'
import { Home } from 'icons'
import { ChevronLeftIcon } from 'lucide-react'
import React, { useMemo } from 'react'
import { Button, cn, Separator, SheetTitle, SidebarGroup, SidebarMenu } from 'ui'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { resolveSectionDisplay } from './MobileMenuContent.utils'
import { getProductMenuComponent } from './mobileProductMenuRegistry'
import { TopLevelRouteItem } from './TopLevelRouteItem'
import { routeHasSubmenu, useMobileMenuNavigation } from './useMobileMenuNavigation'
import { ICON_SIZE, ICON_STROKE_WIDTH } from '@/components/interfaces/Sidebar'
import {
  generateProductRoutes,
  generateSettingsRoutes,
  generateLightweightRoutes,
  getActiveIntegrationRoute,
  useApplyProjectTypeToRoutes,
  useGenerateIntegrationRoutes,
  useGenerateOtherRoutes,
  useGenerateToolRoutes,
} from '@/components/layouts/Navigation/NavigationBar/NavigationBar.utils'
import { ProductMenuBarHeader } from '@/components/layouts/Navigation/ProductMenuBar'
import type { Route } from '@/components/ui/ui.types'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { getPathSegment } from '@/lib/pathname.utils'

export interface MobileMenuContentProps {
  currentProductMenu: React.ReactNode
  currentProductMenuHeader?: React.ReactNode
  currentProduct: string
  currentSectionKey: string | null
  onCloseSheet?: () => void
}

export function MobileMenuContent({
  currentProductMenu,
  currentProductMenuHeader,
  currentProduct,
  currentSectionKey,
  onCloseSheet,
}: MobileMenuContentProps) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  const sectionKey = getPathSegment(pathname, 3)
  const activeRoute = sectionKey === 'advisors' && isIssuesInboxEnabled ? 'issues' : sectionKey

  const { viewLevel, selectedSectionKey, handleTopLevelClick, handleBackToTop } =
    useMobileMenuNavigation({
      currentSectionKey,
      hasCurrentProductMenu: !!currentProductMenu,
      onCloseSheet,
    })

  const {
    projectAuthAll: authEnabled,
    projectEdgeFunctionAll: edgeFunctionsEnabled,
    projectStorageAll: storageEnabled,
    realtimeAll: realtimeEnabled,
  } = useIsFeatureEnabled([
    'project_auth:all',
    'project_edge_function:all',
    'project_storage:all',
    'realtime:all',
  ])
  const authOverviewPageEnabled = useFlag('authOverviewPage')
  const computeEnabled = useFlag('compute')

  const applyProjectType = useApplyProjectTypeToRoutes()
  const { projectType } = useSelectedProjectType()
  const isLightweight = projectType.shell === 'lightweight'
  const allToolRoutes = useGenerateToolRoutes()
  // A lightweight project's rail is its own short list, in place of tools and products
  const toolRoutes = isLightweight ? [] : allToolRoutes
  const allProductRoutes = useMemo(
    () =>
      generateProductRoutes(ref, project, {
        auth: authEnabled,
        edgeFunctions: edgeFunctionsEnabled,
        storage: storageEnabled,
        realtime: realtimeEnabled,
        authOverviewPage: authOverviewPageEnabled,
        compute: computeEnabled,
      }),
    [
      ref,
      project,
      authEnabled,
      edgeFunctionsEnabled,
      storageEnabled,
      realtimeEnabled,
      authOverviewPageEnabled,
      computeEnabled,
    ]
  )
  const productRoutes = isLightweight
    ? generateLightweightRoutes(ref, project, { compute: computeEnabled })
    : applyProjectType(allProductRoutes)
  const allOtherRoutes = useGenerateOtherRoutes()
  const allIntegrationRoutes = useGenerateIntegrationRoutes()
  // Same grouping as the desktop rail: Integrations leads its own group, after the installed ones
  // listed by name
  const otherRoutes = isLightweight
    ? []
    : allOtherRoutes.filter((route) => route.key !== 'integrations')
  const integrationRoutes = isLightweight
    ? []
    : [...allIntegrationRoutes, ...allOtherRoutes.filter((route) => route.key === 'integrations')]
  const activeIntegrationRoute = getActiveIntegrationRoute(allIntegrationRoutes, ref, pathname)
  const settingsRoutes = useMemo(() => generateSettingsRoutes(ref), [ref])

  const homeRoute: Route = useMemo(
    () => ({
      key: 'HOME',
      label: 'Project Overview',
      icon: <Home size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: ref ? `/project/${ref}` : undefined,
    }),
    [ref]
  )

  const allTopLevelRoutes = [
    homeRoute,
    ...toolRoutes,
    ...productRoutes,
    ...otherRoutes,
    ...integrationRoutes,
    ...settingsRoutes,
  ]

  const { sectionKey: sectionKeyToShow, sectionLabel } = resolveSectionDisplay({
    viewLevel,
    selectedSectionKey,
    currentSectionKey,
    currentProduct,
    routes: allTopLevelRoutes,
  })

  const SectionMenuContent = sectionKeyToShow ? getProductMenuComponent(sectionKeyToShow) : null
  const hasCurrentProductHeader =
    viewLevel === 'section' && sectionKeyToShow === currentSectionKey && !!currentProductMenuHeader

  const renderRoute = (route: Route, isActive: boolean) => (
    <TopLevelRouteItem
      key={route.key}
      route={route}
      isActive={isActive}
      hasSubmenu={routeHasSubmenu(route)}
      onTopLevelClick={handleTopLevelClick}
      onCloseSheet={onCloseSheet}
    />
  )

  return (
    <div className="flex flex-col h-full bg-background">
      <SheetTitle className="sr-only">Project menu</SheetTitle>
      {viewLevel === 'section' && sectionLabel && (
        <div
          className={cn(
            'shrink-0 flex items-center gap-2 border-b border-default px-3 min-h-(--header-height)'
          )}
        >
          <Button
            variant="text"
            className="p-1! justify-start"
            icon={<ChevronLeftIcon size={20} />}
            onClick={handleBackToTop}
            aria-label="Back to menu"
            block
          >
            <span className="font-medium truncate text-sm">{sectionLabel}</span>
          </Button>
        </div>
      )}
      {hasCurrentProductHeader && (
        <ProductMenuBarHeader>{currentProductMenuHeader}</ProductMenuBarHeader>
      )}
      <div
        className={cn(
          'flex-1 overflow-y-auto pb-8 text-sidebar-foreground',
          hasCurrentProductHeader && 'min-h-0 flex flex-col'
        )}
      >
        {viewLevel === 'top' && (
          <nav className="flex flex-col gap-2 p-1" aria-label="Project menu">
            <SidebarMenu>
              <SidebarGroup className="gap-0.5">
                {[homeRoute, ...toolRoutes].map((route) =>
                  renderRoute(
                    route,
                    activeRoute === route.key || (route.key === 'HOME' && activeRoute === undefined)
                  )
                )}
              </SidebarGroup>
              <Separator className="mx-2 w-auto bg-sidebar-border" />
              <SidebarGroup className="gap-0.5">
                {productRoutes.map((route) => renderRoute(route, activeRoute === route.key))}
              </SidebarGroup>
              <Separator className="mx-2 w-auto bg-sidebar-border" />
              <SidebarGroup className="gap-0.5">
                {otherRoutes.map((route) => renderRoute(route, activeRoute === route.key))}
              </SidebarGroup>
              {integrationRoutes.length > 0 && (
                <>
                  <Separator className="mx-2 w-auto bg-sidebar-border" />
                  <SidebarGroup className="gap-0.5">
                    {integrationRoutes.map((route) =>
                      renderRoute(
                        route,
                        activeIntegrationRoute === undefined
                          ? activeRoute === route.key
                          : activeIntegrationRoute.key === route.key
                      )
                    )}
                  </SidebarGroup>
                </>
              )}
              <Separator className="mx-2 w-auto bg-sidebar-border" />
              <SidebarGroup className="gap-0.5">
                {settingsRoutes.map((route) => renderRoute(route, activeRoute === route.key))}
              </SidebarGroup>
            </SidebarMenu>
          </nav>
        )}
        {viewLevel === 'section' && sectionKeyToShow && (
          <div className={cn('p-1', hasCurrentProductHeader && 'min-h-0 flex-1 p-0')}>
            {sectionKeyToShow === currentSectionKey && currentProductMenu ? (
              currentProductMenu
            ) : SectionMenuContent ? (
              <React.Suspense fallback={<GenericSkeletonLoader className="p-4" />}>
                <SectionMenuContent />
              </React.Suspense>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
