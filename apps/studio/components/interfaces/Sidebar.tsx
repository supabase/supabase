import { useLocation, useNavigate } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS, useFlag, useIsMFAEnabled, useMountEffect, useParams } from 'common'
import { Home } from 'icons'
import { isUndefined } from 'lodash'
import {
  BlocksIcon,
  BoxesIcon,
  ChartAreaIcon,
  PanelLeftDashedIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
} from 'lucide-react'
import { AnimatePresence, motion, MotionProps } from 'motion/react'
import { ComponentProps, ComponentPropsWithoutRef, FC, ReactNode, useEffect } from 'react'
import {
  Badge,
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Separator,
  SidebarContent as SidebarContentPrimitive,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  Sidebar as SidebarPrimitive,
  useSidebar,
} from 'ui'

import { Shortcut } from '../ui/Shortcut'
import { Route } from '../ui/ui.types'
import {
  generateLightweightRoutes,
  generateProductRoutes,
  generateSettingsRoutes,
  useApplyProjectTypeToRoutes,
  getActiveIntegrationRoute,
  useGenerateIntegrationRoutes,
  useGenerateOtherRoutes,
  useGenerateToolRoutes,
} from '@/components/layouts/Navigation/NavigationBar/NavigationBar.utils'
import { ORG_SETTINGS_ROUTES } from '@/components/layouts/OrganizationLayout/OrganizationLayout.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { UnavailableNavHoverCard } from '@/components/ui/ProjectCapability/UnavailableNavHoverCard'
import { ProjectIndexPageLink } from '@/data/prefetchers/project.$ref'
import { useHideSidebar } from '@/hooks/misc/useHideSidebar'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useLints } from '@/hooks/misc/useLints'
import { useLocalStorage, useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { navigateToUrl } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { dismissGraduated } from '@/state/spark-projects-mock'

export const ICON_SIZE = 32
export const ICON_STROKE_WIDTH = 1.5
export type SidebarBehaviourType = 'expandable' | 'open' | 'closed'
export const DEFAULT_SIDEBAR_BEHAVIOR = 'expandable'

const SidebarMotion = motion.create(SidebarPrimitive) as FC<
  ComponentProps<typeof SidebarPrimitive> & {
    transition?: MotionProps['transition']
  }
>

export interface SidebarProps extends ComponentPropsWithoutRef<typeof SidebarPrimitive> {}

export const Sidebar = ({ className, ...props }: SidebarProps) => {
  const { setOpen } = useSidebar()
  const hideSideBar = useHideSidebar()

  // useLocalStorageQuery returns data after the first render, so seed it with the stored value
  const [storedBehavior] = useLocalStorage(
    LOCAL_STORAGE_KEYS.SIDEBAR_BEHAVIOR,
    DEFAULT_SIDEBAR_BEHAVIOR
  )
  const [sidebarBehaviour, setSidebarBehaviour] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.SIDEBAR_BEHAVIOR,
    storedBehavior
  )

  // account pages keep the provider but not this component, so a hover-expand choice made there must close it here
  useMountEffect(() => {
    if (sidebarBehaviour === 'expandable') setOpen(false)
  })

  useEffect(() => {
    // logic to toggle sidebar open based on sidebarBehaviour state
    if (sidebarBehaviour === 'open') setOpen(true)
    if (sidebarBehaviour === 'closed') setOpen(false)
  }, [sidebarBehaviour, setOpen])

  return (
    <AnimatePresence>
      {!hideSideBar && (
        <SidebarMotion
          {...props}
          className={cn('z-50', className)}
          transition={{ delay: 0.4, duration: 0.4 }}
          overflowing={sidebarBehaviour === 'expandable'}
          collapsible="icon"
          variant="sidebar"
          onMouseEnter={() => {
            if (sidebarBehaviour === 'expandable') setOpen(true)
          }}
          onMouseLeave={() => {
            if (sidebarBehaviour === 'expandable') setOpen(false)
          }}
        >
          <SidebarContent
            footer={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="text"
                    className="w-min px-1.5 mx-0.5"
                    icon={<PanelLeftDashedIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />}
                    aria-label="Sidebar control"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="w-40">
                  <DropdownMenuRadioGroup
                    value={sidebarBehaviour}
                    onValueChange={(value) => setSidebarBehaviour(value as SidebarBehaviourType)}
                  >
                    <DropdownMenuLabel>Sidebar control</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioItem value="open">Expanded</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="closed">Collapsed</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="expandable">
                      Expand on hover
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
        </SidebarMotion>
      )}
    </AnimatePresence>
  )
}

export const SidebarContent = ({ footer }: { footer?: ReactNode }) => {
  const { ref: projectRef } = useParams()

  return (
    <>
      <AnimatePresence mode="wait">
        <SidebarContentPrimitive>
          {projectRef ? (
            <motion.nav key="project-links">
              <ProjectLinks />
            </motion.nav>
          ) : (
            <motion.nav
              key="org-links"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <OrganizationLinks />
            </motion.nav>
          )}
        </SidebarContentPrimitive>
      </AnimatePresence>
      <SidebarFooter>
        <SidebarGroup className="p-0">{footer}</SidebarGroup>
      </SidebarFooter>
    </>
  )
}

export function SideBarNavLink({
  route,
  active,
  onClick,
  isLoading,
  ...props
}: {
  route: Route
  active?: boolean
  onClick?: () => void
} & ComponentPropsWithoutRef<typeof SidebarMenuButton>) {
  const navigate = useNavigate()
  const { state: sidebarState } = useSidebar()

  const isActiveLink = !!(route.link && !route.disabled)
  const hasShortcut = !!(route.shortcutId && isActiveLink)

  // Collapsed: show immediately (replaces the old label-only tooltip
  // that used to surface the name of an icon-only item). Expanded:
  // slight delay so the tooltip doesn't flash while skimming the nav.
  const shortcutPopoverDelay = sidebarState === 'collapsed' ? 0 : 1000

  const buttonProps = {
    disabled: route.disabled,
    isActive: active,
    isLoading,
    className: 'text-sm',
    size: 'default' as const,
    onClick: onClick,
  }

  const content = props.children ? (
    props.children
  ) : (
    <>
      {route.icon}
      <span>{route.label}</span>
      {route.isNew && (
        <Badge
          variant="success"
          className="ml-auto shrink-0 px-1.5 py-0.5 text-[9px] uppercase tracking-wider"
        >
          New
        </Badge>
      )}
    </>
  )

  const button = isActiveLink ? (
    <SidebarMenuButton {...buttonProps} asChild>
      <DynamicLink href={route.link!}>{content}</DynamicLink>
    </SidebarMenuButton>
  ) : (
    <SidebarMenuButton {...buttonProps}>{content}</SidebarMenuButton>
  )

  if (route.unavailableReason !== undefined) {
    return (
      <SidebarMenuItem>
        <UnavailableNavHoverCard label={route.label} url={route.link ?? ''}>
          <SidebarMenuButton {...buttonProps} disabled>
            {content}
          </SidebarMenuButton>
        </UnavailableNavHoverCard>
      </SidebarMenuItem>
    )
  }

  return (
    <SidebarMenuItem>
      {hasShortcut ? (
        <Shortcut
          label={
            route.shortcutId === SHORTCUT_IDS.NAV_ADVISORS || route.key === 'explorer'
              ? `Go to ${route.label}`
              : undefined
          }
          id={route.shortcutId!}
          onTrigger={() => navigateToUrl(navigate, route.link!)}
          side="right"
          delayDuration={shortcutPopoverDelay}
        >
          {button}
        </Shortcut>
      ) : (
        button
      )}
    </SidebarMenuItem>
  )
}

const ActiveDot = ({ hasErrors, hasWarnings }: { hasErrors: boolean; hasWarnings: boolean }) => {
  return (
    <div
      className={cn(
        'absolute pointer-events-none flex h-2 w-2 top-2 left-4.5 z-10 rounded-full',
        hasErrors ? 'bg-destructive-600' : hasWarnings ? 'bg-warning-600' : 'bg-transparent'
      )}
    />
  )
}

const ProjectLinks = () => {
  const { projectType } = useSelectedProjectType()
  if (projectType.shell === 'lightweight') return <LightweightProjectLinks />
  return <FullProjectLinks />
}

/** Home, Data, Files, Users, Logs and Settings: all a lightweight project has */
const LightweightProjectLinks = () => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref } = useParams()
  const { data: project, isPending: isProjectPending } = useSelectedProjectQuery()
  const activeRoute = pathname.replace(/\/$/, '').split('/')[3]
  // Auth settings live in Settings for a lightweight project
  const isSettingsActive = activeRoute === 'settings' || activeRoute === 'auth'
  // Once the upgrade starts, every page but Home shows it, so only Home stays a link
  const { isGraduating } = useSelectedProjectType()
  const computeEnabled = useFlag('compute')

  return (
    <SidebarGroup className="gap-0.5">
      <SidebarMenu>
        <SideBarNavLink
          key="home"
          active={isUndefined(activeRoute) && !isUndefined(ref)}
          route={{
            key: 'HOME',
            label: 'Home',
            icon: <Home size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: `/project/${ref}`,
            linkElement: <ProjectIndexPageLink projectRef={ref} />,
            shortcutId: SHORTCUT_IDS.NAV_HOME,
          }}
        />
        {generateLightweightRoutes(ref, project, { compute: computeEnabled }).map((route) => (
          <SideBarNavLink
            key={route.key}
            route={{ ...route, disabled: route.disabled || isGraduating }}
            active={activeRoute === route.key}
            isLoading={isProjectPending}
          />
        ))}
        {generateSettingsRoutes(ref).map((route) => (
          <SideBarNavLink
            key={route.key}
            route={{ ...route, disabled: route.disabled || isGraduating }}
            active={isSettingsActive}
            isLoading={isProjectPending}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

const FullProjectLinks = () => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { hasJustGraduated } = useSelectedProjectType()
  const track = useTrack()
  const { ref } = useParams()
  const { data: project, isPending: isProjectPending } = useSelectedProjectQuery()
  const { securityLints, errorLints } = useLints()

  const activeRoute = pathname.replace(/\/$/, '').split('/')[3]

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
  const toolRoutes = useGenerateToolRoutes()
  const productRoutes = applyProjectType(
    generateProductRoutes(ref, project, {
      auth: authEnabled,
      edgeFunctions: edgeFunctionsEnabled,
      storage: storageEnabled,
      realtime: realtimeEnabled,
      authOverviewPage: authOverviewPageEnabled,
      compute: computeEnabled,
    })
  )
  const integrationRoutes = useGenerateIntegrationRoutes()
  const allOtherRoutes = useGenerateOtherRoutes()
  // Integrations leads its own group, after the installed ones the rail lists by name
  const otherRoutes = allOtherRoutes.filter((route) => route.key !== 'integrations')
  const integrationsRoute = allOtherRoutes.find((route) => route.key === 'integrations')
  const settingsRoutes = generateSettingsRoutes(ref)
  const activeIntegrationRoute = getActiveIntegrationRoute(integrationRoutes, ref, pathname)

  return (
    <>
      <SidebarGroup className="gap-0.5">
        <SidebarMenu>
          <SideBarNavLink
            key="home"
            active={isUndefined(activeRoute) && !isUndefined(ref)}
            route={{
              key: 'HOME',
              label: 'Project Overview',
              icon: <Home size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
              link: `/project/${ref}`,
              linkElement: <ProjectIndexPageLink projectRef={ref} />,
              shortcutId: SHORTCUT_IDS.NAV_HOME,
            }}
          />
          {toolRoutes.map((route, i) => (
            <SideBarNavLink
              key={`tools-routes-${i}`}
              route={route}
              active={activeRoute === route.key}
              isLoading={isProjectPending}
              onClick={
                route.key === 'explorer' && activeRoute === 'sql'
                  ? () => track('sql_editor_back_explorer_clicked')
                  : undefined
              }
            />
          ))}
        </SidebarMenu>
      </SidebarGroup>
      <Separator className="w-[calc(100%-1rem)] mx-auto" />
      <SidebarGroup className="gap-0.5">
        <SidebarMenu>
          {productRoutes.map((route, i) => (
            <SideBarNavLink
              key={`product-routes-${i}`}
              route={route}
              active={activeRoute === route.key}
              isLoading={isProjectPending}
              onClick={hasJustGraduated && ref ? () => dismissGraduated(ref) : undefined}
            />
          ))}
        </SidebarMenu>
      </SidebarGroup>
      <Separator className="w-[calc(100%-1rem)] mx-auto" />
      <SidebarGroup className="gap-0.5">
        <SidebarMenu>
          {otherRoutes.map((route) => {
            if (route.key === 'issues' || route.key === 'advisors') {
              return (
                <SideBarNavLink
                  key={route.key}
                  route={route}
                  active={
                    activeRoute === route.key ||
                    (route.key === 'issues' && activeRoute === 'advisors')
                  }
                  isLoading={isProjectPending}
                >
                  {route.icon}
                  <span>{route.label}</span>
                  {!route.disabled && (
                    <ActiveDot
                      hasErrors={errorLints.length > 0}
                      hasWarnings={securityLints.length > 0}
                    />
                  )}
                </SideBarNavLink>
              )
            } else {
              return (
                <SideBarNavLink
                  key={route.key}
                  route={route}
                  active={activeRoute === route.key}
                  isLoading={isProjectPending}
                />
              )
            }
          })}
        </SidebarMenu>
      </SidebarGroup>
      {(integrationRoutes.length > 0 || integrationsRoute !== undefined) && (
        <>
          <Separator className="w-[calc(100%-1rem)] mx-auto" />
          <SidebarGroup className="gap-0.5">
            <SidebarMenu>
              {integrationRoutes.map((route) => (
                <SideBarNavLink
                  key={route.key}
                  route={route}
                  active={activeIntegrationRoute?.key === route.key}
                  isLoading={isProjectPending}
                />
              ))}
              {integrationsRoute !== undefined && (
                <SideBarNavLink
                  route={integrationsRoute}
                  active={activeRoute === 'integrations' && activeIntegrationRoute === undefined}
                  isLoading={isProjectPending}
                />
              )}
            </SidebarMenu>
          </SidebarGroup>
        </>
      )}
      <Separator className="w-[calc(100%-1rem)] mx-auto" />
      {/* Settings routes to be added in with project/org nav */}
      <SidebarGroup className="gap-0.5">
        <SidebarMenu>
          {settingsRoutes.map((route, i) => (
            <SideBarNavLink
              key={`settings-routes-${i}`}
              route={route}
              active={activeRoute === route.key}
              isLoading={isProjectPending}
            />
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </>
  )
}

const OrganizationLinks = () => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { slug, orgSlug } = useParams()

  const organizationSlug: string = slug ?? orgSlug ?? ''

  const { data: org } = useSelectedOrganizationQuery()
  const isUserMFAEnabled = useIsMFAEnabled()
  const disableAccessMfa = org?.organization_requires_mfa && !isUserMFAEnabled

  const showBilling = useIsFeatureEnabled('billing:all')

  const activeRoute = pathname.replace(/\/$/, '').split('/')[3]
  const navMenuItems = [
    {
      label: 'Projects',
      href: `/org/${organizationSlug}`,
      key: 'projects',
      icon: <BoxesIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      shortcutId: SHORTCUT_IDS.NAV_ORG_PROJECTS,
    },
    {
      label: 'Team',
      href: `/org/${organizationSlug}/team`,
      key: 'team',
      icon: <UsersIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      shortcutId: SHORTCUT_IDS.NAV_ORG_TEAM,
    },
    {
      label: 'Integrations',
      href: `/org/${organizationSlug}/integrations`,
      key: 'integrations',
      icon: <BlocksIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      shortcutId: SHORTCUT_IDS.NAV_ORG_INTEGRATIONS,
    },
    {
      label: 'Usage',
      href: `/org/${organizationSlug}/usage`,
      key: 'usage',
      icon: <ChartAreaIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      shortcutId: SHORTCUT_IDS.NAV_ORG_USAGE,
    },
    ...(showBilling
      ? [
          {
            label: 'Billing',
            href: `/org/${organizationSlug}/billing`,
            key: 'billing',
            icon: <ReceiptIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            shortcutId: SHORTCUT_IDS.NAV_ORG_BILLING,
          },
        ]
      : []),
    {
      label: 'Organization Settings',
      href: `/org/${organizationSlug}/general`,
      key: 'settings',
      icon: <SettingsIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      shortcutId: SHORTCUT_IDS.NAV_ORG_SETTINGS,
    },
  ]

  if (!organizationSlug) return null

  return (
    <SidebarGroup className="gap-0.5">
      <SidebarMenu className="flex flex-col gap-1">
        {navMenuItems.map((item, i) => (
          <SideBarNavLink
            key={item.key}
            active={
              i === 0
                ? activeRoute === undefined || activeRoute === 'new'
                : item.key === 'settings'
                  ? ORG_SETTINGS_ROUTES.includes(activeRoute ?? '')
                  : activeRoute === item.key
            }
            route={{
              label: item.label,
              link: item.href,
              key: item.label,
              icon: item.icon,
              disabled: disableAccessMfa,
              shortcutId: item.shortcutId,
            }}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
