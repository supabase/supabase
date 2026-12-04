import { useLocation } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS, useBreakpoint, useFlag, useParams } from 'common'
import { PropsWithChildren, useEffect, useState } from 'react'
import {
  ModalContainerProvider,
  ResizablePanel,
  ResizablePanelGroup,
  SidebarProvider,
  usePanelRef,
} from 'ui'
import { SkipToContent } from 'ui-patterns/SkipToContent'

import { BannerStack } from '../ui/BannerStack/BannerStack'
import { LayoutHeader } from './Navigation/LayoutHeader/LayoutHeader'
import { MobileNavigationBar } from './Navigation/NavigationBar/MobileNavigationBar'
import { MobileSheetProvider } from './Navigation/NavigationBar/MobileSheetContext'
import { StudioMobileSheetNav } from './Navigation/NavigationBar/StudioMobileSheetNav'
import { LayoutSidebar } from './ProjectLayout/LayoutSidebar'
import {
  LayoutSidebarProvider,
  SIDEBAR_KEYS,
} from './ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { ProjectContextProvider } from './ProjectLayout/ProjectContext'
import { AppBannerWrapper } from '@/components/interfaces/App/AppBannerWrapper'
import { GitHubConfigDriftBanner } from '@/components/interfaces/App/GitHubConfigDriftBanner'
import { OnboardingSurveyFollowUpCard } from '@/components/interfaces/OnboardingSurvey/OnboardingSurveyFollowUpCard'
import { DEFAULT_SIDEBAR_BEHAVIOR, Sidebar } from '@/components/interfaces/Sidebar'
import { useLastVisitedOrganization } from '@/hooks/misc/useLastVisitedOrganization'
import { useLocalStorage } from '@/hooks/misc/useLocalStorage'
import { useCheckLatestDeploy } from '@/hooks/use-check-latest-deploy'
import { IS_PLATFORM } from '@/lib/constants'
import { getPathSegment } from '@/lib/pathname.utils'
import { useAppStateSnapshot } from '@/state/app-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

export interface DefaultLayoutProps {
  headerTitle?: string
  hideMobileMenu?: boolean
}

/**
 * Base layout for all project pages in the dashboard, rendered as the first child on all page files within a project.
 *
 * A second layout as the child to this is required, and the layout depends on which section of the dashboard the page is on. (e.g Auth - AuthLayout)
 *
 * The base layout handles rendering the following UI components:
 * - App banner (e.g for notices or incidents)
 * - Mobile navigation bar
 * - First level side navigation bar (e.g For navigating to Table Editor, SQL Editor, Database page, etc)
 */
export const DefaultLayout = ({
  children,
  headerTitle,
  hideMobileMenu,
}: PropsWithChildren<DefaultLayoutProps>) => {
  useCheckLatestDeploy()

  const { ref } = useParams()
  const pathname = useLocation({ select: (location) => location.pathname })
  const panelRef = usePanelRef()
  const isMobile = useBreakpoint('md')
  const isSidebarOverlay = useBreakpoint('xl')
  const appSnap = useAppStateSnapshot()
  const { isMaximised, activeSidebar } = useSidebarManagerSnapshot()
  const { lastVisitedOrganization } = useLastVisitedOrganization()
  const showConfigDrift = useFlag('ConfigDrift') && IS_PLATFORM

  const [isMounted, setIsMounted] = useState(false)
  const [appRoot, setAppRoot] = useState<HTMLDivElement | null>(null)
  const [sidebarBehavior] = useLocalStorage(
    LOCAL_STORAGE_KEYS.SIDEBAR_BEHAVIOR,
    DEFAULT_SIDEBAR_BEHAVIOR
  )

  const backToDashboardURL = pathname.startsWith('/account')
    ? appSnap.lastRouteBeforeVisitingAccountPage.length > 0
      ? appSnap.lastRouteBeforeVisitingAccountPage
      : IS_PLATFORM && !!lastVisitedOrganization
        ? `/org/${lastVisitedOrganization}`
        : IS_PLATFORM
          ? '/organizations'
          : '/project/default'
    : undefined

  const contentMinSizePercentage = 50
  const contentMaxSizePercentage = 70

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted || !panelRef.current || !activeSidebar || isMobile || isSidebarOverlay) return
    if (isMaximised) {
      panelRef.current.collapse()
    } else {
      panelRef.current.resize(`${contentMaxSizePercentage}%`)
    }
  }, [isMounted, isMaximised, panelRef, activeSidebar, isMobile, isSidebarOverlay])

  // This is required to prevent layout shift when rendering resizable panels (they initially render at 50%, then shift
  // to whatever is specified).
  if (!isMounted) {
    return null
  }

  const appHeader = (
    <>
      <SkipToContent href="#main" />
      {/* Top Banner */}
      <AppBannerWrapper />
      <div className="shrink-0">
        {isMobile && (
          <MobileNavigationBar
            hideMobileMenu={hideMobileMenu}
            backToDashboardURL={backToDashboardURL}
          />
        )}
        <LayoutHeader headerTitle={headerTitle} backToDashboardURL={backToDashboardURL} />
        {showConfigDrift && ref && <GitHubConfigDriftBanner />}
      </div>
    </>
  )

  // On desktop the page is the app beside the chat (or another side panel). Dialogs and side
  // panels render inside the app (its transform makes their fixed overlays fit it) and don't trap
  // focus, so the chat is never covered, greyed out or locked while they're open.
  // The group sets an inline `height: 100%`, so it sits in a full-height box of its own.
  const appBesideChat = (
    <div className="h-screen w-screen">
      <ResizablePanelGroup
        orientation="horizontal"
        className="h-full w-full"
        autoSaveId="default-layout-app-chat"
      >
        <ResizablePanel id="panel-app" className="w-full" minSize="50" defaultSize="70">
          <ModalContainerProvider value={appRoot}>
            <div ref={setAppRoot} className="relative flex flex-col h-full w-full transform-gpu">
              {appHeader}
              <div className="flex flex-1 w-full overflow-y-hidden">
                {!pathname.startsWith('/account') && <Sidebar />}
                <main
                  id="main"
                  tabIndex={-1}
                  className="h-full w-full overflow-y-auto outline-hidden"
                >
                  {children}
                </main>
              </div>
            </div>
          </ModalContainerProvider>
        </ResizablePanel>
        <LayoutSidebar minSize="25" maxSize="50" defaultSize="30" className="pointer-events-auto" />
      </ResizablePanelGroup>
    </div>
  )

  return (
    <SidebarProvider defaultOpen={sidebarBehavior === 'open'}>
      <LayoutSidebarProvider>
        <ProjectContextProvider projectRef={ref}>
          <MobileSheetProvider>
            {!isMobile ? (
              appBesideChat
            ) : (
              <div className="flex flex-col h-screen w-screen">
                <SkipToContent href="#main" />
                {/* Top Banner */}
                <AppBannerWrapper />
                <div className="shrink-0">
                  {isMobile && (
                    <MobileNavigationBar
                      hideMobileMenu={hideMobileMenu}
                      backToDashboardURL={backToDashboardURL}
                    />
                  )}
                  <LayoutHeader headerTitle={headerTitle} backToDashboardURL={backToDashboardURL} />
                  {showConfigDrift && ref && <GitHubConfigDriftBanner />}
                </div>
                {/* Main Content Area */}
                <div className="flex flex-1 w-full overflow-y-hidden">
                  {/* Sidebar - Only show for project pages, not account pages */}
                  {!pathname.startsWith('/account') && <Sidebar />}
                  {/* Main Content with Layout Sidebar */}
                  <ResizablePanelGroup
                    orientation="horizontal"
                    className="h-full w-full overflow-x-hidden flex-1 flex flex-row gap-0"
                    autoSaveId="default-layout-content"
                  >
                    <ResizablePanel
                      id="panel-content"
                      className="w-full"
                      panelRef={panelRef}
                      collapsible={activeSidebar?.id === SIDEBAR_KEYS.AI_ASSISTANT}
                      minSize={`${contentMinSizePercentage}`}
                      maxSize={`${contentMaxSizePercentage}`}
                      defaultSize={`${contentMaxSizePercentage}`}
                    >
                      <main
                        id="main"
                        tabIndex={-1}
                        className="h-full overflow-y-auto outline-hidden"
                      >
                        {children}
                      </main>
                    </ResizablePanel>
                    <LayoutSidebar
                      minSize={`${100 - contentMaxSizePercentage}`}
                      maxSize="100"
                      defaultSize={`${100 - contentMaxSizePercentage}`}
                    />
                  </ResizablePanelGroup>
                </div>
              </div>
            )}

            <BannerStack />
            {IS_PLATFORM && <OnboardingSurveyFollowUpCard />}
            <StudioMobileSheetNav
              shouldCloseOnQueryChange={getPathSegment(pathname, 3) !== 'issues'}
            />
          </MobileSheetProvider>
        </ProjectContextProvider>
      </LayoutSidebarProvider>
    </SidebarProvider>
  )
}
