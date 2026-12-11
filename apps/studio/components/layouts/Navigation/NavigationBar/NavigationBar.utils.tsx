import { useFlag, useParams } from 'common'
import {
  Auth,
  Compute,
  Database,
  EdgeFunctions,
  Inbox,
  Issues,
  Realtime,
  SqlEditor,
  Storage,
  TableEditor,
} from 'icons'
import {
  BlocksIcon,
  BracesIcon,
  Clock5Icon,
  Code2Icon,
  LayersIcon,
  LightbulbIcon,
  ListIcon,
  SettingsIcon,
  TelescopeIcon,
  UsersIcon,
  VaultIcon,
  type LucideIcon,
} from 'lucide-react'

import {
  useIsExplorerEnabled,
  useUnifiedLogsPreview,
} from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { INTEGRATIONS } from '@/components/interfaces/Integrations/Landing/Integrations.constants'
import { hasRequiredExtensions } from '@/components/interfaces/Integrations/Landing/Landing.utils'
import { ICON_SIZE, ICON_STROKE_WIDTH } from '@/components/interfaces/Sidebar'
import type { Route } from '@/components/ui/ui.types'
import { useDatabaseExtensionsQuery } from '@/data/database-extensions/database-extensions-query'
import { useProjectIssues } from '@/data/issues/useProjectIssues'
import { EditorIndexPageLink } from '@/data/prefetchers/project.$ref.editor'
import type { Project } from '@/data/projects/project-detail-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { PRODUCT_NAME } from '@/lib/constants/compute'
import {
  getGraduationGains,
  getPageUnavailableReason,
  isCapabilityHidden,
  PROJECT_TYPES,
  type ProjectCapability,
  type ProjectTypeId,
} from '@/lib/project-types/project-types'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

interface RouteContext {
  ref?: string
  isProjectActive: boolean
  isProjectBuilding: boolean
  buildingUrl: string
}

interface ProductFeatures {
  auth?: boolean
  edgeFunctions?: boolean
  storage?: boolean
  realtime?: boolean
  authOverviewPage?: boolean
  compute?: boolean
}

interface OtherFeatures {
  isHealthAdvisorEnabled?: boolean
  issuesInbox?: boolean
  hasIssues?: boolean
  isPlatform?: boolean
  unifiedLogs?: boolean
  showReports?: boolean
  showLogs?: boolean
}

function getIssuesIcon({
  isIssuesInboxEnabled,
  hasIssues,
}: {
  isIssuesInboxEnabled: boolean
  hasIssues: boolean
}) {
  if (!isIssuesInboxEnabled)
    return <LightbulbIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />

  const Icon = hasIssues ? Issues : Inbox
  return <Icon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />
}

function getRouteContext(ref?: string, project?: Project): RouteContext {
  return {
    ref,
    isProjectActive: project?.status === PROJECT_STATUS.ACTIVE_HEALTHY,
    isProjectBuilding: project?.status === PROJECT_STATUS.COMING_UP,
    buildingUrl: `/project/${ref}`,
  }
}

export const useGenerateToolRoutes = (): Route[] => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()

  const { isProjectActive, isProjectBuilding, buildingUrl } = getRouteContext(ref, project)
  const isExplorerEnabled = useIsExplorerEnabled()

  return [
    {
      key: 'editor',
      label: 'Table Editor',
      disabled: !isProjectActive,
      icon: <TableEditor size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/editor`),
      linkElement: <EditorIndexPageLink projectRef={ref} />,
      shortcutId: SHORTCUT_IDS.NAV_TABLE_EDITOR,
    },
    ...(isExplorerEnabled
      ? [
          {
            key: 'explorer',
            label: 'Explorer',
            disabled: !isProjectActive,
            icon: <SqlEditor size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/explorer`),
            shortcutId: SHORTCUT_IDS.NAV_SQL_EDITOR,
          },
        ]
      : [
          {
            key: 'sql',
            label: 'SQL Editor',
            disabled: !isProjectActive,
            icon: <SqlEditor size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/sql`),
            shortcutId: SHORTCUT_IDS.NAV_SQL_EDITOR,
          },
        ]),
  ]
}

export const generateProductRoutes = (
  ref?: string,
  project?: Project,
  features?: ProductFeatures
): Route[] => {
  const { isProjectActive, isProjectBuilding, buildingUrl } = getRouteContext(ref, project)

  const authEnabled = features?.auth ?? true
  const edgeFunctionsEnabled = features?.edgeFunctions ?? true
  const storageEnabled = features?.storage ?? true
  const realtimeEnabled = features?.realtime ?? true
  const authOverviewPageEnabled = features?.authOverviewPage ?? false
  const computeEnabled = features?.compute ?? false

  return [
    {
      key: 'database',
      label: 'Database',
      disabled: !isProjectActive,
      icon: <Database size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link:
        ref &&
        (isProjectBuilding
          ? buildingUrl
          : isProjectActive
            ? `/project/${ref}/database/schemas`
            : `/project/${ref}/database/backups/scheduled`),
      shortcutId: SHORTCUT_IDS.NAV_DATABASE,
    },
    ...(authEnabled
      ? [
          {
            key: 'auth',
            label: 'Authentication',
            disabled: !isProjectActive,
            icon: <Auth size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link:
              ref &&
              (isProjectBuilding
                ? buildingUrl
                : authOverviewPageEnabled
                  ? `/project/${ref}/auth/overview`
                  : `/project/${ref}/auth/users`),
            shortcutId: SHORTCUT_IDS.NAV_AUTH,
          },
        ]
      : []),
    ...(storageEnabled
      ? [
          {
            key: 'storage',
            label: 'Storage',
            disabled: !isProjectActive,
            icon: <Storage size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/storage/files`),
            shortcutId: SHORTCUT_IDS.NAV_STORAGE,
          },
        ]
      : []),
    ...(edgeFunctionsEnabled
      ? [
          {
            key: 'functions',
            label: 'Edge Functions',
            disabled: false,
            icon: <EdgeFunctions size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: ref && `/project/${ref}/functions`,
            shortcutId: SHORTCUT_IDS.NAV_FUNCTIONS,
          },
        ]
      : []),
    ...(computeEnabled
      ? [
          {
            key: 'compute',
            label: PRODUCT_NAME,
            disabled: !isProjectActive,
            icon: <Compute size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/compute`),
            isNew: true,
            shortcutId: SHORTCUT_IDS.NAV_COMPUTE,
          },
        ]
      : []),
    ...(realtimeEnabled
      ? [
          {
            key: 'realtime',
            label: 'Realtime',
            disabled: !isProjectActive,
            icon: <Realtime size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/realtime/inspector`),
            shortcutId: SHORTCUT_IDS.NAV_REALTIME,
          },
        ]
      : []),
  ]
}

export const generateOtherRoutes = (
  ref?: string,
  project?: Project,
  features?: OtherFeatures
): Route[] => {
  const { isProjectActive, isProjectBuilding, buildingUrl } = getRouteContext(ref, project)

  const isIssuesInboxEnabled = features?.issuesInbox ?? false
  const hasIssues = features?.hasIssues ?? false
  const legacyCategory = features?.isHealthAdvisorEnabled ? 'health' : 'security'
  const advisorDestination = isIssuesInboxEnabled
    ? `/project/${ref}/issues`
    : `/project/${ref}/advisors/${legacyCategory}`
  const unifiedLogsEnabled = features?.unifiedLogs ?? false
  const reportsEnabled = features?.showReports ?? true
  const logsEnabled = features?.showLogs ?? true

  return [
    {
      key: isIssuesInboxEnabled ? 'issues' : 'advisors',
      label: isIssuesInboxEnabled ? 'Issues' : 'Advisors',
      disabled: !isProjectActive,
      icon: getIssuesIcon({ isIssuesInboxEnabled, hasIssues }),
      link: ref && (isProjectBuilding ? buildingUrl : advisorDestination),
      shortcutId: SHORTCUT_IDS.NAV_ADVISORS,
    },
    ...(reportsEnabled
      ? [
          {
            key: 'observability',
            label: 'Observability',
            disabled: !isProjectActive,
            icon: <TelescopeIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link:
              ref &&
              (isProjectBuilding
                ? buildingUrl
                : IS_PLATFORM
                  ? `/project/${ref}/observability`
                  : `/project/${ref}/query-performance`),
            shortcutId: SHORTCUT_IDS.NAV_OBSERVABILITY,
          },
        ]
      : []),
    ...(logsEnabled
      ? [
          {
            key: 'logs',
            label: 'Logs',
            disabled: false,
            icon: <ListIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link:
              ref &&
              (unifiedLogsEnabled ? `/project/${ref}/logs` : `/project/${ref}/logs/explorer`),
            shortcutId: SHORTCUT_IDS.NAV_LOGS,
          },
        ]
      : []),
    {
      key: 'integrations',
      label: 'Integrations',
      disabled: !isProjectActive,
      icon: <BlocksIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/integrations`),
      shortcutId: SHORTCUT_IDS.NAV_INTEGRATIONS,
    },
  ]
}

/**
 * Integrations that move up into the rail once installed, in rail order, so the ones used like
 * products sit beside them. Data API is always installed, which also gives projects without the
 * Integrations page (Serverless) a way to reach it.
 */
export const RAIL_INTEGRATIONS: { id: string; icon: LucideIcon }[] = [
  { id: 'data_api', icon: Code2Icon },
  { id: 'cron', icon: Clock5Icon },
  { id: 'queues', icon: LayersIcon },
  { id: 'vault', icon: VaultIcon },
]

/** Rail entries for the installed integrations listed in `RAIL_INTEGRATIONS` */
export const generateIntegrationRoutes = (
  ref: string | undefined,
  project: Project | undefined,
  installedIds: readonly string[]
): Route[] => {
  const { isProjectActive, isProjectBuilding, buildingUrl } = getRouteContext(ref, project)

  return RAIL_INTEGRATIONS.flatMap(({ id, icon: Icon }) => {
    const integration = INTEGRATIONS.find((item) => item.id === id)
    if (integration === undefined || !installedIds.includes(id)) return []
    return [
      {
        key: `integrations/${id}`,
        label: integration.name,
        disabled: !isProjectActive,
        icon: <Icon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
        link:
          ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/integrations/${id}/overview`),
      },
    ]
  })
}

/**
 * The rail-listed integration whose page is open. Its page is still under /integrations, so this
 * lights up its own entry in place of Integrations.
 */
export const getActiveIntegrationRoute = (
  integrationRoutes: Route[],
  ref: string | undefined,
  pathname: string
): Route | undefined =>
  ref === undefined
    ? undefined
    : integrationRoutes.find((route) => pathname.startsWith(`/project/${ref}/${route.key}/`))

export const useGenerateIntegrationRoutes = (): Route[] => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const applyProjectType = useApplyProjectTypeToRoutes()
  const { data: extensions } = useDatabaseExtensionsQuery({
    projectRef: ref,
    connectionString: project?.connectionString,
  })

  const installedIds = RAIL_INTEGRATIONS.map(({ id }) => id).filter((id) => {
    const integration = INTEGRATIONS.find((item) => item.id === id)
    if (integration === undefined) return false
    if (integration.requiredExtensions.length === 0) return true
    return extensions !== undefined && hasRequiredExtensions({ integration, extensions })
  })

  return applyProjectType(generateIntegrationRoutes(ref, project, installedIds))
}

// [Joshen] Main hook to consume as it standardizes the generation of the menu items
export const useGenerateOtherRoutes = (): Route[] => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const { isEnabled: unifiedLogsEnabled } = useUnifiedLogsPreview()
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  const isHealthAdvisorEnabled = useFlag('healthAdvisor')
  const reportsEnabled = useIsFeatureEnabled('reports:all')
  const logsEnabled = useIsFeatureEnabled('logs:all')
  const { issues } = useProjectIssues({ projectRef: ref, enabled: isIssuesInboxEnabled })
  const applyProjectType = useApplyProjectTypeToRoutes()

  return applyProjectType(
    generateOtherRoutes(ref, project, {
      issuesInbox: isIssuesInboxEnabled,
      hasIssues: issues.length > 0,
      isHealthAdvisorEnabled,
      unifiedLogs: unifiedLogsEnabled,
      showReports: reportsEnabled,
      showLogs: logsEnabled,
    })
  )
}

/**
 * The rail of a lightweight project: its data, files, users, API and logs. Home and Settings sit
 * around these as in the full rail. Compute is listed so it can lead to the upgrade that adds it.
 */
export const generateLightweightRoutes = (
  ref?: string,
  project?: Project,
  features?: Pick<ProductFeatures, 'compute'>
): Route[] => {
  const { isProjectActive, isProjectBuilding, buildingUrl } = getRouteContext(ref, project)
  const link = (path: string) =>
    ref && (isProjectBuilding ? buildingUrl : `/project/${ref}/${path}`)

  return [
    {
      key: 'data',
      label: 'Data',
      disabled: !isProjectActive,
      icon: <TableEditor size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: link('data'),
      shortcutId: SHORTCUT_IDS.NAV_TABLE_EDITOR,
    },
    {
      key: 'files',
      label: 'Files',
      disabled: !isProjectActive,
      icon: <Storage size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: link('files'),
      shortcutId: SHORTCUT_IDS.NAV_STORAGE,
    },
    {
      key: 'users',
      label: 'Users',
      disabled: !isProjectActive,
      icon: <UsersIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: link('users'),
      shortcutId: SHORTCUT_IDS.NAV_AUTH,
    },
    {
      key: 'data-api',
      label: 'API',
      disabled: !isProjectActive,
      icon: <BracesIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: link('data-api'),
    },
    ...(features?.compute
      ? [
          {
            key: 'compute',
            label: PRODUCT_NAME,
            disabled: !isProjectActive,
            icon: <Compute size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
            link: link('compute'),
            shortcutId: SHORTCUT_IDS.NAV_COMPUTE,
          },
        ]
      : []),
    {
      key: 'logs',
      label: 'Logs',
      disabled: false,
      icon: <ListIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: ref && `/project/${ref}/logs`,
      shortcutId: SHORTCUT_IDS.NAV_LOGS,
    },
  ]
}

export const generateSettingsRoutes = (ref?: string): Route[] => {
  return [
    {
      key: 'settings',
      label: 'Project Settings',
      icon: <SettingsIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} />,
      link: ref && `/project/${ref}/settings/general`,
      disabled: false,
      shortcutId: SHORTCUT_IDS.NAV_SETTINGS,
    },
  ]
}

/** Rail entries that belong to a capability, keyed by route key */
const ROUTE_KEY_CAPABILITIES: Partial<Record<string, ProjectCapability>> = {
  functions: 'edgeFunctions',
  realtime: 'realtime',
  compute: 'compute',
  observability: 'observability',
}

/**
 * Rail entries that land on a page the type can't use while other pages of the section work, and
 * where to land instead. Auth's overview isn't on Serverless, but its users are.
 */
const LANDING_FALLBACKS: Record<string, { from: string; to: string }> = {
  auth: { from: '/auth/overview', to: '/auth/users' },
}

/**
 * Drops rail entries the project type hides, and marks the ones whose whole section it doesn't
 * include so they show disabled with the reason. Right after a project graduates, the entries it
 * gained are marked new, so the rail visibly expands rather than silently changing.
 */
export function applyProjectTypeToRoutes(
  routes: Route[],
  typeId: ProjectTypeId,
  justGraduatedFrom?: ProjectTypeId
): Route[] {
  const gained = justGraduatedFrom ? getGraduationGains(justGraduatedFrom) : []
  return routes.flatMap((route) => {
    const capability = ROUTE_KEY_CAPABILITIES[route.key]
    if (capability !== undefined && isCapabilityHidden(typeId, capability)) return []

    let link = route.link
    const fallback = LANDING_FALLBACKS[route.key]
    if (link !== undefined && fallback !== undefined && getPageUnavailableReason(typeId, link)) {
      link = link.replace(fallback.from, fallback.to)
    }
    const unavailableReason =
      link === undefined ? undefined : getPageUnavailableReason(typeId, link)
    const isNew = capability !== undefined && gained.includes(capability) ? true : route.isNew

    return [{ ...route, link, isNew, unavailableReason }]
  })
}

export function useApplyProjectTypeToRoutes() {
  const { projectType, hasJustGraduated } = useSelectedProjectType()
  const graduatedFrom = hasJustGraduated
    ? Object.values(PROJECT_TYPES).find((type) => type.graduatesTo === projectType.id)?.id
    : undefined
  return (routes: Route[]) => applyProjectTypeToRoutes(routes, projectType.id, graduatedFrom)
}
