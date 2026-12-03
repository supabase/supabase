/**
 * Project types describe what a project can do, so Studio can ask "does this project support X?"
 * instead of checking `high_availability`, OrioleDB or a project tier at each call site.
 *
 * Every capability is supported unless a type lists it in `unsupported`, with the reason shown to
 * the user. A type that can be upgraded names its `graduatesTo` type: once a project graduates,
 * the same checks start passing and the UI expands on its own.
 *
 * PROTOTYPE: Spark projects don't exist in the platform API yet, so `resolveProjectTypeId` reads
 * them from a local mock store (see `state/spark-projects-mock.ts`). Multigres is the existing
 * `high_availability` flag.
 */

export const PROJECT_CAPABILITIES = [
  // Products in the project rail
  'edgeFunctions',
  'realtime',
  'compute',
  'observability',
  // Database platform features
  'connectionPooling',
  'sslEnforcement',
  'networkBans',
  'networkRestrictions',
  'readReplicas',
  'scheduledBackups',
  'pitr',
  'restoreToNewProject',
  'pipelines',
  'branching',
  // Project infrastructure and settings
  'infrastructure',
  'computeSize',
  'diskManagement',
  'addons',
  'customDomains',
  'logDrains',
  'pause',
  'legacyApiKeys',
  'usageInsights',
] as const

export type ProjectCapability = (typeof PROJECT_CAPABILITIES)[number]

export const CAPABILITY_LABELS: Record<ProjectCapability, string> = {
  edgeFunctions: 'Edge Functions',
  realtime: 'Realtime',
  compute: 'Compute',
  observability: 'Observability',
  connectionPooling: 'Connection pooling',
  sslEnforcement: 'SSL enforcement',
  networkBans: 'Network bans',
  networkRestrictions: 'Network restrictions',
  readReplicas: 'Read replicas',
  scheduledBackups: 'Daily backups',
  pitr: 'Point-in-time recovery',
  restoreToNewProject: 'Restore to a new project',
  pipelines: 'Pipelines',
  branching: 'Branching',
  infrastructure: 'Infrastructure settings',
  computeSize: 'Compute sizes',
  legacyApiKeys: 'Legacy API keys',
  diskManagement: 'Disk management',
  addons: 'Add-ons',
  customDomains: 'Custom domains',
  logDrains: 'Log drains',
  pause: 'Pausing',
  usageInsights: 'Usage insights',
}

export type ProjectTypeId = 'standard' | 'multigres' | 'spark'

export interface ProjectTypeDefinition {
  id: ProjectTypeId
  label: string
  description: string
  /** Capabilities this type lacks, keyed to the sentence that explains why */
  unsupported: Partial<Record<ProjectCapability, string>>
  /** The type a project upgrades to, when it can */
  graduatesTo?: ProjectTypeId
  /**
   * Hide unsupported features from navigation instead of showing them with an explanation. Spark
   * hides them to stay light; Multigres shows them because support is on the way.
   */
  hidesUnsupported: boolean
}

const MULTIGRES_PENDING =
  "We're working to bring this to High Availability projects. Contact support if this is blocking your work."

// Spark limits below are prototype assumptions taken from the Spark scope (Database, Data API,
// Auth and Storage). Confirm each one with the Spark team before this leaves the prototype.
const SPARK_GRADUATE = 'Upgrade to a full project to use it.'

export const PROJECT_TYPES: Record<ProjectTypeId, ProjectTypeDefinition> = {
  standard: {
    id: 'standard',
    label: 'Project',
    description:
      'A dedicated Postgres instance with every Supabase product, compute you can resize, backups and branching.',
    unsupported: {},
    hidesUnsupported: false,
  },
  multigres: {
    id: 'multigres',
    label: 'High Availability',
    description: 'A highly available Postgres cluster.',
    hidesUnsupported: false,
    unsupported: {
      observability: MULTIGRES_PENDING,
      connectionPooling: MULTIGRES_PENDING,
      sslEnforcement: MULTIGRES_PENDING,
      networkBans: MULTIGRES_PENDING,
      networkRestrictions: MULTIGRES_PENDING,
      readReplicas: MULTIGRES_PENDING,
      scheduledBackups: MULTIGRES_PENDING,
      pitr: MULTIGRES_PENDING,
      restoreToNewProject: MULTIGRES_PENDING,
      pipelines: MULTIGRES_PENDING,
      branching: MULTIGRES_PENDING,
      computeSize:
        'High Availability projects run on a fixed compute size during Alpha. Contact support if this is blocking your work.',
      diskManagement: MULTIGRES_PENDING,
      addons: MULTIGRES_PENDING,
      customDomains: MULTIGRES_PENDING,
      pause: MULTIGRES_PENDING,
      legacyApiKeys: 'High Availability projects only use publishable and secret API keys.',
      usageInsights: 'Usage insights for High Availability projects are coming soon.',
    },
  },
  spark: {
    id: 'spark',
    label: 'Spark',
    description:
      'A lightweight Postgres database with the Data API, Auth and Storage. Ready in seconds, for prototypes and side projects.',
    graduatesTo: 'standard',
    hidesUnsupported: true,
    unsupported: {
      edgeFunctions: `Spark projects don't run Edge Functions. ${SPARK_GRADUATE}`,
      realtime: `Spark projects don't include Realtime. ${SPARK_GRADUATE}`,
      compute: `Spark projects don't include Compute. ${SPARK_GRADUATE}`,
      observability: `Spark projects show request and error rates on the project home. ${SPARK_GRADUATE}`,
      connectionPooling: `Spark projects connect through the Data API. ${SPARK_GRADUATE}`,
      sslEnforcement: `Spark projects connect through the Data API. ${SPARK_GRADUATE}`,
      networkBans: `Spark projects connect through the Data API. ${SPARK_GRADUATE}`,
      networkRestrictions: `Spark projects connect through the Data API. ${SPARK_GRADUATE}`,
      readReplicas: `Spark projects run on shared infrastructure. ${SPARK_GRADUATE}`,
      scheduledBackups: `Spark projects aren't backed up. ${SPARK_GRADUATE}`,
      pitr: `Spark projects aren't backed up. ${SPARK_GRADUATE}`,
      restoreToNewProject: `Spark projects aren't backed up. ${SPARK_GRADUATE}`,
      pipelines: `Spark projects don't replicate to other destinations. ${SPARK_GRADUATE}`,
      branching: `Spark projects don't have branches. ${SPARK_GRADUATE}`,
      infrastructure: `Spark projects run on shared infrastructure. ${SPARK_GRADUATE}`,
      computeSize: `Spark projects run on shared infrastructure. ${SPARK_GRADUATE}`,
      diskManagement: `Spark projects run on shared infrastructure. ${SPARK_GRADUATE}`,
      addons: `Spark projects don't take add-ons. ${SPARK_GRADUATE}`,
      customDomains: `Spark projects use their supabase.co domain. ${SPARK_GRADUATE}`,
      logDrains: `Spark projects keep logs in Studio. ${SPARK_GRADUATE}`,
    },
  },
}

export type CapabilityResult = { isSupported: true } | { isSupported: false; reason: string }

export function getCapability(
  typeId: ProjectTypeId,
  capability: ProjectCapability
): CapabilityResult {
  const reason = PROJECT_TYPES[typeId].unsupported[capability]
  return reason === undefined ? { isSupported: true } : { isSupported: false, reason }
}

export function isCapabilitySupported(typeId: ProjectTypeId, capability: ProjectCapability) {
  return getCapability(typeId, capability).isSupported
}

/** Whether navigation should leave out a capability for this type */
export function isCapabilityHidden(typeId: ProjectTypeId, capability: ProjectCapability) {
  return PROJECT_TYPES[typeId].hidesUnsupported && !isCapabilitySupported(typeId, capability)
}

/** Capabilities a project gains by graduating to its next type */
export function getGraduationGains(typeId: ProjectTypeId): ProjectCapability[] {
  const target = PROJECT_TYPES[typeId].graduatesTo
  if (target === undefined) return []
  return PROJECT_CAPABILITIES.filter(
    (capability) =>
      !isCapabilitySupported(typeId, capability) && isCapabilitySupported(target, capability)
  )
}

export function resolveProjectTypeId(
  project: { ref?: string; high_availability?: boolean | null } | undefined,
  sparkRefs: ReadonlySet<string>
): ProjectTypeId {
  if (project?.ref !== undefined && sparkRefs.has(project.ref)) return 'spark'
  if (project?.high_availability) return 'multigres'
  return 'standard'
}

/**
 * Project routes that need a capability, keyed by the path after `/project/:ref/`. The longest
 * matching prefix wins, so `database/backups/pitr` can differ from `database`.
 */
const ROUTE_CAPABILITIES: Record<string, ProjectCapability> = {
  functions: 'edgeFunctions',
  realtime: 'realtime',
  compute: 'compute',
  observability: 'observability',
  branches: 'branching',
  merge: 'branching',
  'database/pipelines': 'pipelines',
  'database/backups/scheduled': 'scheduledBackups',
  'database/backups/pitr': 'pitr',
  'database/backups/restore-to-new-project': 'restoreToNewProject',
  'settings/infrastructure': 'infrastructure',
  'settings/addons': 'addons',
  'settings/log-drains': 'logDrains',
}

export function getRouteCapability(pathname: string): ProjectCapability | undefined {
  const match = pathname.match(/^\/project\/[^/]+\/(.+?)\/?$/)
  if (!match) return undefined
  const segments = match[1].split('/')
  for (let length = segments.length; length > 0; length--) {
    const capability = ROUTE_CAPABILITIES[segments.slice(0, length).join('/')]
    if (capability !== undefined) return capability
  }
  return undefined
}
