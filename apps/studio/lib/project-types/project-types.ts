/**
 * Project types describe what a project can do, so Studio can ask "does this project support X?"
 * instead of checking `high_availability`, OrioleDB or a project tier at each call site.
 *
 * Every capability is supported unless a type lists it in `unsupported`, with the reason shown to
 * the user. A type that can be upgraded names its `graduatesTo` type: once a project graduates,
 * the same checks start passing and the UI expands on its own.
 *
 * PROTOTYPE: Serverless projects (codename Spark) don't exist in the platform API yet, so
 * `resolveProjectTypeId` reads them from a local mock store (see `state/spark-projects-mock.ts`).
 * Multigres is the existing `high_availability` flag.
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
   * Hide unsupported features from navigation instead of showing them with an explanation.
   * Serverless could hide them to stay light; Multigres shows them because support is on the way.
   */
  hidesUnsupported: boolean
  /**
   * `lightweight` swaps the product rail for Home, Data, Files, Users, Logs and Settings, each an
   * Explorer-shaped page. `full` keeps the regular Studio.
   */
  shell: 'full' | 'lightweight'
  /** Ends "Unavailable on …", e.g. "High Availability projects" or "Serverless projects" */
  unavailableOn: string
}

const MULTIGRES_PENDING =
  "We're working to bring this to High Availability projects. Contact support if this is blocking your work."

// Serverless limits below are prototype assumptions taken from the Spark scope (Database, Data
// API, Auth and Storage). Confirm each one with the Spark team before this leaves the prototype.
/** PROTOTYPE: what the two kinds of project are called, in one place while the names settle */
export const DEDICATED_TYPE = 'Dedicated'
export const SERVERLESS_TYPE = 'Serverless'
// Upgrade prompts never name the Serverless type, which is a technical detail: they say what the
// feature is, or what this project does in its place, under an "Upgrade to unlock …" title
const CONNECTS_THROUGH_DATA_API = 'This project connects through the Data API.'

export const PROJECT_TYPES: Record<ProjectTypeId, ProjectTypeDefinition> = {
  standard: {
    id: 'standard',
    label: DEDICATED_TYPE,
    description: 'Every Supabase product, with a compute size you choose, backups and branching.',
    unsupported: {},
    hidesUnsupported: false,
    shell: 'full',
    unavailableOn: `${DEDICATED_TYPE} projects`,
  },
  multigres: {
    id: 'multigres',
    label: 'High Availability',
    description: 'A highly available Postgres cluster.',
    hidesUnsupported: false,
    shell: 'full',
    unavailableOn: 'High Availability projects',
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
  // `spark` is the internal codename; people only ever see the Serverless type
  spark: {
    id: 'spark',
    label: SERVERLESS_TYPE,
    description:
      'The database, Data API, Auth and Storage, ready in seconds. For prototypes and side projects.',
    graduatesTo: 'standard',
    hidesUnsupported: false,
    shell: 'full',
    // Phrases like "Pausing is unavailable on this project" leave the type unnamed
    unavailableOn: 'this project',
    unsupported: {
      edgeFunctions: 'Run server-side logic close to your users.',
      realtime: 'Send messages, presence and database changes to clients.',
      compute: 'Run managed compute in isolation next to your database.',
      observability: 'Request and error rates are on the project home.',
      connectionPooling: CONNECTS_THROUGH_DATA_API,
      sslEnforcement: CONNECTS_THROUGH_DATA_API,
      networkBans: CONNECTS_THROUGH_DATA_API,
      networkRestrictions: CONNECTS_THROUGH_DATA_API,
      readReplicas: 'Serve reads from copies of your database in other regions.',
      scheduledBackups: 'Restore your database from daily backups.',
      pitr: 'Restore your database to any point in time.',
      restoreToNewProject: 'Copy a backup into a new project.',
      pipelines: 'Copy your data to other databases and warehouses.',
      branching: 'Try changes on a copy of your project before they go live.',
      computeSize: 'Compute is managed for you.',
      diskManagement: 'Disk is managed for you.',
      addons: 'Extras like an IPv4 address and a custom domain.',
      customDomains: 'This project uses its supabase.co domain.',
      logDrains: 'Logs stay in Studio.',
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

/**
 * Pages a lightweight project keeps, by path after `/project/:ref/`. A prefix keeps everything
 * below it; anything else isn't part of the project.
 */
const LIGHTWEIGHT_PAGES = [
  'data',
  'files',
  'users',
  'data-api',
  'logs',
  'explorer',
  // Shows the upgrade to Dedicated in place of the product
  'compute',
  'settings/general',
  // The upgrade to Dedicated's own page
  'upgrade',
  'settings/api-keys',
  'settings/jwt',
  'auth/providers',
  'auth/url-configuration',
  'auth/templates',
  'auth/smtp',
  'auth/mfa',
]

/** Full-Studio pages with a lightweight equivalent, so old links and habits still land */
const LIGHTWEIGHT_REDIRECTS: Record<string, string> = {
  editor: 'data',
  'database/tables': 'data',
  storage: 'files',
  'auth/users': 'users',
  'integrations/data_api': 'data-api',
}

export type LightweightRoute =
  | { status: 'allowed' }
  | { status: 'redirect'; to: string }
  | { status: 'unsupported' }

export function resolveLightweightRoute(pathname: string): LightweightRoute {
  const match = pathname.match(/^\/project\/([^/]+)(?:\/(.*?))?\/?$/)
  if (!match) return { status: 'allowed' }
  const [, ref, rest = ''] = match
  if (rest === '') return { status: 'allowed' }

  const isUnder = (prefix: string) => rest === prefix || rest.startsWith(`${prefix}/`)
  // The Logs page's older per-source pages all become the one Logs page
  if (rest.startsWith('logs/')) return { status: 'redirect', to: `/project/${ref}/logs` }
  if (LIGHTWEIGHT_PAGES.some(isUnder)) return { status: 'allowed' }

  const redirect = Object.keys(LIGHTWEIGHT_REDIRECTS).find(isUnder)
  if (redirect !== undefined) {
    return { status: 'redirect', to: `/project/${ref}/${LIGHTWEIGHT_REDIRECTS[redirect]}` }
  }
  return { status: 'unsupported' }
}

/**
 * Full Studio pages that do the job of a lightweight page, so a Serverless project keeps
 * them in the full rail: the Table Editor for Data, the SQL Editor for the Explorer, the files
 * browser for Files, Auth's users for Users, and the API docs and settings for the Data API.
 */
const LIGHTWEIGHT_EQUIVALENTS = [
  'editor',
  'database/tables',
  'sql',
  // The full view of the schema graph a Serverless project home already shows
  'database/schemas',
  'storage/files',
  'auth/users',
  'integrations/data_api',
  'api',
  // Offers the upgrade to Dedicated, with what Serverless doesn't include blocked off inside
  'settings/infrastructure',
  // PROTOTYPE: Serverless is assumed to deploy from GitHub like Dedicated
  'settings/integrations',
]

/** Section roots that only redirect into one of their pages, which is then checked itself */
const SECTION_ROOTS = ['storage', 'auth', 'database', 'settings']

/** What to call a page a Serverless project can't use, by path after `/project/:ref/` */
const UNAVAILABLE_PAGE_LABELS: Record<string, string> = {
  advisors: 'Advisors',
  issues: 'Issues',
  integrations: 'Integrations',
  'auth/overview': 'Auth overview',
  'auth/audit-logs': 'Auth audit logs',
  'auth/hooks': 'Auth Hooks',
  'auth/oauth-apps': 'OAuth apps',
  'auth/oauth-server': 'OAuth Server',
  'auth/passkeys': 'Passkeys',
  'auth/performance': 'Auth performance settings',
  'auth/protection': 'Attack protection',
  'auth/rate-limits': 'Rate limits',
  'auth/sessions': 'Sessions',
  'auth/third-party': 'Third-party Auth',
  database: 'Database',
  'database/functions': 'Database functions',
  'database/triggers': 'Triggers',
  'database/indexes': 'Indexes',
  'database/extensions': 'Extensions',
  'database/policies': 'Policies',
  'database/roles': 'Roles',
  'database/types': 'Enumerated types',
  'database/publications': 'Publications',
  'database/migrations': 'Migrations',
  'database/column-privileges': 'Column privileges',
  'database/settings': 'Database settings',
  'database/backups': 'Backups',
  'storage/analytics': 'Analytics buckets',
  'storage/vectors': 'Vector buckets',
  'storage/s3': 'S3 connection',
  'storage/signing-keys': 'Storage signing keys',
  'settings/api': 'Data API settings',
  'settings/code-configuration': 'Code configuration',
  'settings/dashboard': 'Dashboard settings',
  'settings/webhooks': 'Webhooks',
}

/**
 * PROTOTYPE: the page a Serverless project can't use, named for the upgrade to Dedicated, or
 * undefined when it can. Serverless keeps the full rail, so this follows what the lightweight shell
 * kept: its pages, their full Studio equivalents, and nothing else.
 */
export function getUnavailablePage(
  typeId: ProjectTypeId,
  pathname: string
): { label: string } | undefined {
  if (typeId !== 'spark') return undefined
  const match = pathname.match(/^\/project\/[^/]+(?:\/(.*?))?\/?$/)
  const rest = match?.[1] ?? ''
  if (rest === '' || SECTION_ROOTS.includes(rest)) return undefined

  const isUnder = (prefix: string) => rest === prefix || rest.startsWith(`${prefix}/`)
  if ([...LIGHTWEIGHT_PAGES, ...LIGHTWEIGHT_EQUIVALENTS].some(isUnder)) return undefined

  const segments = rest.split('/')
  for (let length = segments.length; length > 0; length--) {
    const label = UNAVAILABLE_PAGE_LABELS[segments.slice(0, length).join('/')]
    if (label !== undefined) return { label }
  }
  return { label: 'Page' }
}

/**
 * Why none of a page works for a type, or undefined when some or all of it does. Navigation shows
 * such pages disabled with this reason on hover, so nobody has to open each page to find out.
 * Only types that can upgrade to another one get this, since the hover offers the upgrade.
 */
export function getPageUnavailableReason(typeId: ProjectTypeId, url: string): string | undefined {
  const type = PROJECT_TYPES[typeId]
  if (type.graduatesTo === undefined) return undefined
  const pathname = url.split(/[?#]/)[0]

  const capability = getRouteCapability(pathname)
  if (capability !== undefined) {
    const result = getCapability(typeId, capability)
    if (!result.isSupported) return result.reason
  }
  if (getUnavailablePage(typeId, pathname) === undefined) return undefined
  return `Not included on ${type.unavailableOn}.`
}

/**
 * PROTOTYPE pricing. Serverless: the first 100 projects in an organization are free, then each
 * costs a flat $1 a month. Dedicated projects keep today's free plan limit and compute pricing.
 */
export const SPARK_FREE_PROJECTS = 100
const SPARK_MONTHLY_PRICE = 1

export type SparkProjectCost =
  | { isFree: true; freeRemaining: number }
  | { isFree: false; monthlyPrice: number }

/** What one more Serverless project costs, given how many the organization already has */
export function getSparkProjectCost(existingSparkProjects: number): SparkProjectCost {
  const freeRemaining = SPARK_FREE_PROJECTS - existingSparkProjects
  return freeRemaining > 0
    ? { isFree: true, freeRemaining }
    : { isFree: false, monthlyPrice: SPARK_MONTHLY_PRICE }
}
