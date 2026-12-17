// Redirect tables consumed by `vercel.ts` (the Vercel edge) and
// `routes/__root.tsx` (`matchRedirect`, for the Node server and client-side
// navigation). Defined once here so the two don't drift.
//
// Shape mirrors Vercel's `Redirect` type (`source`, `destination`,
// `permanent`, optional `has`). Vercel doesn't apply the basePath, so
// `vercel.ts` prefixes it.

export interface StudioRedirect {
  source: string
  destination: string
  permanent: boolean
  has?: Array<{ type: 'query'; key: string; value: string }>
  /** The rule only applies when none of these query params are present. */
  missing?: Array<{ type: 'query'; key: string }>
}

// The old per-service log pages, and the aliases that used to lead to them, mapped to the unified
// logs filters that show the same logs. Unified logs is platform-only, so self-hosted keeps the
// old pages.
const logType = (type: string) => [`log_type:eq:${type}`]
// pg_cron logs are Postgres logs, matched the way the old pg_cron page matched them
const PG_CRON_FILTERS = [
  ...logType('postgres'),
  'group:or:attribute.parsed.application_name:eq:pg_cron,event_message:ilike:cron%20job',
]
const OLD_LOG_PAGE_FILTERS: Record<string, string[]> = {
  '/project/:ref/logs/auth-logs': logType('auth'),
  '/project/:ref/auth/logs': logType('auth'),
  '/project/:ref/logs/cron-logs': PG_CRON_FILTERS,
  '/project/:ref/logs/pgcron-logs': PG_CRON_FILTERS,
  '/project/:ref/logs/dedicated-pooler-logs': logType('pgbouncer'),
  '/project/:ref/logs/edge-functions-logs': logType('edge%20function'),
  '/project/:ref/logs/edge-functions': logType('edge%20function'),
  '/project/:ref/logs/edge-logs': logType('edge'),
  '/project/:ref/database/api-logs': logType('edge'),
  '/project/:ref/logs/multigres-logs': logType('multigres'),
  '/project/:ref/logs/pg-upgrade-logs': logType('pg_upgrade'),
  '/project/:ref/logs/pipelines-logs': logType('pipelines'),
  '/project/:ref/logs/replication-logs': logType('pipelines'),
  '/project/:ref/logs/pooler-logs': logType('supavisor'),
  '/project/:ref/logs/pgbouncer-logs': logType('supavisor'),
  '/project/:ref/database/pgbouncer-logs': logType('supavisor'),
  '/project/:ref/logs/postgres-logs': logType('postgres'),
  '/project/:ref/database/postgres-logs': logType('postgres'),
  '/project/:ref/logs/postgrest-logs': logType('postgrest'),
  '/project/:ref/database/postgrest-logs': logType('postgrest'),
  '/project/:ref/logs/realtime-logs': logType('realtime'),
  '/project/:ref/database/realtime-logs': logType('realtime'),
  '/project/:ref/logs/storage-logs': logType('storage'),
  '/project/:ref/storage/logs': logType('storage'),
  '/project/:ref/logs/explorer/templates': [],
  '/project/:ref/logs/explorer/recent': [],
  '/project/:ref/logs/explorer/saved': [],
  '/project/:ref/logs-explorer': [],
}

// Filter colons are escaped so Vercel doesn't read `:eq` as a param
const toUnifiedLogsDestination = (filters: string[]) => {
  const query = filters.map((filter) => `filter=${filter.replaceAll(':', '\\:')}`).join('&')
  return `/project/:ref/logs${query ? `?${query}` : ''}`
}

const OLD_LOG_PAGE_REDIRECTS: StudioRedirect[] = [
  ...Object.entries(OLD_LOG_PAGE_FILTERS).map(([source, filters]) => ({
    source,
    destination: toUnifiedLogsDestination(filters),
    permanent: false,
  })),
  // Links that prefill a query (`q`) or open a saved one (`queryId`) still reach the Logs Explorer:
  // they fall back to it when the SQL editor can't open logs queries
  {
    source: '/project/:ref/logs/explorer',
    missing: [
      { type: 'query', key: 'q' },
      { type: 'query', key: 'queryId' },
    ],
    destination: '/project/:ref/logs',
    permanent: false,
  },
]

export const PLATFORM_REDIRECTS: StudioRedirect[] = [
  {
    source: '/',
    has: [{ type: 'query', key: 'next', value: 'new-project' }],
    destination: '/new/new-project',
    permanent: false,
  },
  { source: '/', destination: '/org', permanent: false },
  { source: '/register', destination: '/sign-up', permanent: false },
  { source: '/signup', destination: '/sign-up', permanent: false },
  { source: '/signin', destination: '/sign-in', permanent: false },
  { source: '/login', destination: '/sign-in', permanent: false },
  { source: '/log-in', destination: '/sign-in', permanent: false },
  { source: '/project/:ref/building', destination: '/project/:ref', permanent: false },
  ...OLD_LOG_PAGE_REDIRECTS,
]

export const SELF_HOSTED_REDIRECTS: StudioRedirect[] = [
  { source: '/', destination: '/project/default', permanent: false },
  { source: '/register', destination: '/project/default', permanent: false },
  { source: '/signup', destination: '/project/default', permanent: false },
  { source: '/signin', destination: '/project/default', permanent: false },
  { source: '/login', destination: '/project/default', permanent: false },
  { source: '/log-in', destination: '/project/default', permanent: false },
  { source: '/project/:ref/building', destination: '/project/:ref', permanent: false },
]

export const SHARED_REDIRECTS: StudioRedirect[] = [
  { source: '/project', destination: '/organizations', permanent: true },
  { source: '/account', destination: '/account/me', permanent: true },
  { source: '/org/:slug/projects', destination: '/org/:slug', permanent: true },
  {
    source: '/project/:ref/database/backups',
    destination: '/project/:ref/database/backups/scheduled',
    permanent: true,
  },
  {
    source: '/project/:ref/auth/emails',
    destination: '/project/:ref/auth/templates',
    permanent: true,
  },
  {
    source: '/project/:ref/logs/edge-functions',
    destination: '/project/:ref/logs/edge-functions-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/vault',
    destination: '/project/:ref/integrations/vault/secrets',
    permanent: true,
  },
  { source: '/project/:ref/settings/billing', destination: '/org/_/billing', permanent: true },
  { source: '/project/:ref/auth', destination: '/project/:ref/auth/users', permanent: true },
  {
    source: '/project/:ref/auth/advanced',
    destination: '/project/:ref/auth/performance',
    permanent: true,
  },
  {
    source: '/project/:ref/auth/policies',
    destination: '/project/:ref/database/policies',
    permanent: true,
  },
  {
    source: '/project/:ref/database',
    destination: '/project/:ref/database/tables',
    permanent: true,
  },
  {
    source: '/project/:ref/database/graphiql',
    destination: '/project/:ref/api/graphiql',
    permanent: true,
  },
  { source: '/project/:ref/storage', destination: '/project/:ref/storage/files', permanent: true },
  {
    source: '/project/:ref/storage/buckets',
    destination: '/project/:ref/storage/files',
    permanent: true,
  },
  {
    source: '/project/:ref/storage/policies',
    destination: '/project/:ref/storage/files/policies',
    permanent: true,
  },
  {
    source: '/project/:ref/storage/buckets/:bucketId',
    destination: '/project/:ref/storage/files/buckets/:bucketId',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/api-keys/new',
    destination: '/project/:ref/settings/api-keys',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/storage',
    destination: '/project/:ref/storage/files/settings',
    permanent: true,
  },
  {
    source: '/project/:ref/storage/settings',
    destination: '/project/:ref/storage/files/settings',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/database',
    destination: '/project/:ref/database/settings',
    permanent: true,
  },
  {
    source: '/project/:ref/settings',
    destination: '/project/:ref/settings/general',
    permanent: true,
  },
  {
    source: '/project/:ref/auth/settings',
    destination: '/project/:ref/auth/providers',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/subscription',
    has: [{ type: 'query', key: 'panel', value: 'subscriptionPlan' }],
    destination: '/org/_/billing?panel=subscriptionPlan',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/compute-and-disk',
    destination: '/project/:ref/settings/infrastructure',
    permanent: true,
  },
  {
    source: '/project/:ref/database/replication/replica/:replicaId',
    destination: '/project/:ref/settings/infrastructure/replica/:replicaId',
    permanent: true,
  },
  {
    source: '/project/:ref/database/replication',
    destination: '/project/:ref/database/pipelines',
    permanent: true,
  },
  {
    source: '/project/:ref/database/replication/:pipelineId',
    destination: '/project/:ref/database/pipelines/:pipelineId',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/subscription',
    has: [{ type: 'query', key: 'panel', value: 'pitr' }],
    destination: '/project/:ref/settings/addons?panel=pitr',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/subscription',
    has: [{ type: 'query', key: 'panel', value: 'computeInstance' }],
    destination: '/project/:ref/settings/infrastructure#cpu',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/subscription',
    has: [{ type: 'query', key: 'panel', value: 'customDomain' }],
    destination: '/project/:ref/settings/addons?panel=customDomain',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/subscription',
    destination: '/org/_/billing',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/jwt/signing-keys',
    destination: '/project/:ref/settings/jwt',
    permanent: true,
  },
  {
    source: '/project/:ref/database/api-logs',
    destination: '/project/:ref/logs/edge-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/database/postgres-logs',
    destination: '/project/:ref/logs/postgres-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/database/postgrest-logs',
    destination: '/project/:ref/logs/postgrest-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/database/pgbouncer-logs',
    destination: '/project/:ref/logs/pooler-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/logs/pgbouncer-logs',
    destination: '/project/:ref/logs/pooler-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/database/realtime-logs',
    destination: '/project/:ref/logs/realtime-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/storage/logs',
    destination: '/project/:ref/logs/storage-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/auth/logs',
    destination: '/project/:ref/logs/auth-logs',
    permanent: true,
  },
  {
    source: '/project/:ref/logs-explorer',
    destination: '/project/:ref/logs/explorer',
    permanent: true,
  },
  {
    source: '/project/:ref/logs/explorer/recent',
    destination: '/project/:ref/logs/explorer',
    permanent: true,
  },
  {
    source: '/project/:ref/logs/explorer/saved',
    destination: '/project/:ref/logs/explorer',
    permanent: true,
  },
  {
    source: '/project/:ref/sql/quickstarts',
    destination: '/project/:ref/sql/examples',
    permanent: true,
  },
  { source: '/org/:slug/settings', destination: '/org/:slug/general', permanent: true },
  {
    source: '/project/:ref/settings/billing/update',
    destination: '/org/_/billing',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/update/free',
    destination: '/org/_/billing',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/update/pro',
    destination: '/org/_/billing',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/update/team',
    destination: '/org/_/billing',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/billing/update/enterprise',
    destination: '/org/_/billing',
    permanent: true,
  },
  {
    source: '/project/:ref/reports/linter',
    destination: '/project/:ref/database/linter',
    permanent: true,
  },
  {
    source: '/project/:ref/reports',
    destination: '/project/:ref/observability',
    permanent: true,
  },
  {
    source: '/project/:ref/reports/:path*',
    destination: '/project/:ref/observability/:path*',
    permanent: true,
  },
  {
    source: '/project/:ref/query-performance',
    destination: '/project/:ref/observability/query-performance',
    permanent: true,
  },
  {
    source: '/project/:ref/advisors',
    destination: '/project/:ref/advisors/security',
    permanent: true,
  },
  {
    source: '/project/:ref/advisors/query-performance',
    destination: '/project/:ref/observability/query-performance',
    permanent: true,
  },
  {
    source: '/project/:ref/database/query-performance',
    destination: '/project/:ref/observability/query-performance',
    permanent: true,
  },
  {
    source: '/project/:ref/observability/query-insights',
    destination: '/project/:ref/observability/query-performance',
    permanent: true,
  },
  {
    source: '/project/:ref/auth/column-privileges',
    destination: '/project/:ref/database/column-privileges',
    permanent: true,
  },
  {
    source: '/project/:ref/database/linter',
    destination: '/project/:ref/advisors/security',
    permanent: true,
  },
  {
    source: '/project/:ref/database/security-advisor',
    destination: '/project/:ref/advisors/security',
    permanent: true,
  },
  {
    source: '/project/:ref/database/performance-advisor',
    destination: '/project/:ref/advisors/performance',
    permanent: true,
  },
  {
    source: '/project/:ref/database/webhooks',
    destination: '/project/:ref/integrations/webhooks/overview',
    permanent: true,
  },
  {
    source: '/project/:ref/database/hooks',
    destination: '/project/:ref/integrations/webhooks/overview',
    permanent: true,
  },
  {
    source: '/project/:ref/database/wrappers',
    destination: '/project/:ref/integrations?category=wrapper',
    permanent: true,
  },
  {
    source: '/project/:ref/database/cron-jobs',
    destination: '/project/:ref/integrations/cron',
    permanent: true,
  },
  {
    source: '/project/:ref/api/graphiql',
    destination: '/project/:ref/integrations/graphiql',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/vault/secrets',
    destination: '/project/:ref/integrations/vault/secrets',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/vault/keys',
    destination: '/project/:ref/integrations/vault/keys',
    permanent: true,
  },
  {
    source: '/project/:ref/integrations/cron-jobs',
    destination: '/project/:ref/integrations/cron',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/warehouse',
    destination: '/project/:ref/settings/general',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/functions',
    destination: '/project/:ref/functions/secrets',
    permanent: true,
  },
  { source: '/org/:slug/invoices', destination: '/org/:slug/billing#invoices', permanent: true },
  { source: '/projects', destination: '/organizations', permanent: false },
  {
    source: '/project/:ref/settings/auth',
    destination: '/project/:ref/auth/providers',
    permanent: true,
  },
  {
    source: '/project/:ref/settings/api',
    destination: '/project/:ref/integrations/data_api/overview',
    permanent: false,
  },
  {
    source: '/project/:ref/api',
    destination: '/project/:ref/integrations/data_api/docs',
    permanent: false,
  },
]

// Top-level path segments (below the base path) that stay reachable in
// maintenance mode: the maintenance page itself plus every static file it may
// need to render. Page routes, `/api` and `/_serverFn` are still redirected —
// maintenance takes the dashboard's backend offline too, and the maintenance
// page doesn't depend on either.
export const MAINTENANCE_PASSTHROUGH_SEGMENTS = [
  'maintenance',
  // Build output. Vite's chunks are under `/assets`, or
  // `/_vercel/immutable/<salt>/nitro` on Vercel.
  '_vercel',
  'assets',
  // Top-level entries of `public/` (kept in sync by a unit test).
  'archive',
  'deno',
  'favicon',
  'fonts',
  'img',
  'json',
  'monaco-editor',
  'supabase-logo.svg',
]

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// The two maintenance-mode rules are mutually exclusive; pick by env at
// build time. The lookahead matches whole segments only, so
// `/maintenance-foo` or `/images` still redirect.
export function getMaintenanceRedirects(maintenanceMode: boolean): StudioRedirect[] {
  const passthrough = MAINTENANCE_PASSTHROUGH_SEGMENTS.map(escapeRegex).join('|')
  return maintenanceMode
    ? [
        {
          source: `/((?!(?:${passthrough})(?:/|$)).*)`,
          destination: '/maintenance',
          permanent: false,
        },
      ]
    : [{ source: '/maintenance', destination: '/', permanent: false }]
}

// ---------------------------------------------------------------------------
// Runtime matcher — used by TanStack's `__root` beforeLoad so self-hosted
// (and any request Vercel's edge didn't already intercept) gets the same
// redirect behavior as Vercel's edge redirects.
//
// The patterns above are written in Vercel redirect syntax: `:name` for a
// single segment, `:name*` for a trailing catch-all, literals otherwise.
// That's all the redirect rules use, so a hand-rolled matcher is simpler
// (and dependency-free) than pulling in path-to-regexp here.
// ---------------------------------------------------------------------------

type RedirectMatch = { destination: string; permanent: boolean }

function matchPattern(pattern: string, pathname: string): Record<string, string> | null {
  const patternParts = pattern.split('/')
  const pathParts = pathname.split('/')
  const params: Record<string, string> = {}

  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i]
    if (p?.startsWith(':') && p.endsWith('*')) {
      params[p.slice(1, -1)] = pathParts.slice(i).join('/')
      return params
    }
    if (p?.startsWith(':')) {
      const v = pathParts[i]
      if (!v) return null
      params[p.slice(1)] = decodeURIComponent(v)
      continue
    }
    if (p !== pathParts[i]) return null
  }
  return patternParts.length === pathParts.length ? params : null
}

// `\:` is a literal colon, as in Vercel's destinations
function substituteDestination(dest: string, params: Record<string, string>): string {
  return dest.replace(/(\\)?:(\w+)\*?/g, (match, escaped, name) =>
    escaped ? match.slice(1) : (params[name] ?? '')
  )
}

function hasQueryMatches(
  { has, missing }: Pick<StudioRedirect, 'has' | 'missing'>,
  search: URLSearchParams | Record<string, string | string[] | undefined>
): boolean {
  const get = (k: string) =>
    search instanceof URLSearchParams
      ? search.get(k)
      : Array.isArray(search[k])
        ? (search[k] as string[])[0]
        : (search[k] as string | undefined)
  const hasAll = (has ?? []).every((h) => h.type === 'query' && get(h.key) === h.value)
  const missesAll = (missing ?? []).every((m) => m.type === 'query' && get(m.key) == null)
  return hasAll && missesAll
}

// Merge the incoming request's query params (and hash) onto a redirect
// destination, matching Vercel redirect semantics: the query string is
// carried through to the destination; params the destination already sets
// win; params consumed by the matched rule (its `has` query keys) are
// dropped; a hash on the destination wins over the incoming one. `hash` is
// the bare fragment without the leading `#`. Runtime-agnostic (also usable
// from the Vercel edge). Exported for unit tests.
export function preserveQueryAndHash(
  destination: string,
  search: URLSearchParams | Record<string, string | string[] | undefined>,
  options: { consumedKeys?: string[]; hash?: string } = {}
): string {
  const { consumedKeys = [], hash = '' } = options

  const hashIdx = destination.indexOf('#')
  const destHash = hashIdx >= 0 ? destination.slice(hashIdx + 1) : ''
  const beforeHash = hashIdx >= 0 ? destination.slice(0, hashIdx) : destination
  const queryIdx = beforeHash.indexOf('?')
  const destPath = queryIdx >= 0 ? beforeHash.slice(0, queryIdx) : beforeHash
  const params = new URLSearchParams(queryIdx >= 0 ? beforeHash.slice(queryIdx + 1) : '')

  const incoming =
    search instanceof URLSearchParams
      ? search
      : new URLSearchParams(
          Object.entries(search).flatMap(([key, value]): Array<[string, string]> => {
            if (value === undefined || value === null) return []
            if (Array.isArray(value)) return value.map((v) => [key, v])
            return [[key, value]]
          })
        )
  for (const key of new Set(incoming.keys())) {
    if (consumedKeys.includes(key)) continue
    if (params.has(key)) continue // destination's own value wins
    for (const value of incoming.getAll(key)) params.append(key, value)
  }

  const queryStr = params.toString()
  const finalHash = destHash || hash
  return `${destPath}${queryStr ? `?${queryStr}` : ''}${finalHash ? `#${finalHash}` : ''}`
}

export function matchRedirect(input: {
  pathname: string
  search: URLSearchParams | Record<string, string | string[] | undefined>
  isPlatform: boolean
  maintenanceMode?: boolean
  // Bare fragment without the leading `#` (TanStack's `location.hash` shape).
  hash?: string
}): RedirectMatch | null {
  const { pathname, search, isPlatform, maintenanceMode = false, hash } = input

  // Maintenance mode handled inline — the maintenance-on rule uses a
  // negative-lookahead regex source that the segment matcher above can't
  // parse. Checks the same segment list the regex is built from.
  if (maintenanceMode) {
    const firstSegment = pathname.split('/')[1] ?? ''
    if (!MAINTENANCE_PASSTHROUGH_SEGMENTS.includes(firstSegment)) {
      return {
        destination: preserveQueryAndHash('/maintenance', search, { hash }),
        permanent: false,
      }
    }
  } else if (pathname === '/maintenance') {
    return { destination: preserveQueryAndHash('/', search, { hash }), permanent: false }
  }

  const ordered = [
    ...(isPlatform ? PLATFORM_REDIRECTS : SELF_HOSTED_REDIRECTS),
    ...SHARED_REDIRECTS,
  ]
  for (const rule of ordered) {
    const params = matchPattern(rule.source, pathname)
    if (!params) continue
    if (!hasQueryMatches(rule, search)) continue
    return {
      // Carry the incoming query and hash through to the destination;
      // keys the rule matched on (`has`) are consumed.
      destination: preserveQueryAndHash(substituteDestination(rule.destination, params), search, {
        consumedKeys: rule.has?.map((h) => h.key) ?? [],
        hash,
      }),
      permanent: rule.permanent,
    }
  }
  return null
}
