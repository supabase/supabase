import { readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import type { VercelConfig } from '@vercel/config/v1'
import { describe, expect, it } from 'vitest'

import {
  getMaintenanceRedirects,
  MAINTENANCE_PASSTHROUGH_SEGMENTS,
  matchRedirect,
  PLATFORM_REDIRECTS,
  preserveQueryAndHash,
} from './redirects.shared'
import { getUnifiedLogsQuery } from '@/components/interfaces/UnifiedLogs/UnifiedLogs.queries'
import { createUnifiedLogsSearch } from '@/components/interfaces/UnifiedLogs/UnifiedLogs.utils'

// Vercel's redirect compiler, so the declarative rule is tested as Vercel runs it.
const require = createRequire(import.meta.url)
const vercelRequire = createRequire(require.resolve('@vercel/config/v1'))
const { getTransformedRoutes } = vercelRequire('@vercel/routing-utils') as {
  getTransformedRoutes: (config: Pick<VercelConfig, 'redirects'>) => {
    error: unknown
    routes: { src?: string; headers?: Record<string, string>; status?: number }[] | null
  }
}

describe('preserveQueryAndHash', () => {
  it('carries incoming query params onto the destination', () => {
    expect(preserveQueryAndHash('/org', { foo: '1', bar: 'x' })).toBe('/org?foo=1&bar=x')
  })

  it('returns the destination untouched when there is nothing to carry', () => {
    expect(preserveQueryAndHash('/org', {})).toBe('/org')
    expect(preserveQueryAndHash('/org', new URLSearchParams())).toBe('/org')
  })

  it('drops params consumed by the matched rule', () => {
    expect(
      preserveQueryAndHash(
        '/new/new-project',
        { next: 'new-project', a: '1' },
        {
          consumedKeys: ['next'],
        }
      )
    ).toBe('/new/new-project?a=1')
  })

  it("lets the destination's own params win on conflict", () => {
    expect(
      preserveQueryAndHash('/org/_/billing?panel=subscriptionPlan', { panel: 'other', x: '1' })
    ).toBe('/org/_/billing?panel=subscriptionPlan&x=1')
  })

  it('preserves repeated keys and array values', () => {
    expect(preserveQueryAndHash('/dest', new URLSearchParams('f=a&f=b'))).toBe('/dest?f=a&f=b')
    expect(preserveQueryAndHash('/dest', { f: ['a', 'b'] })).toBe('/dest?f=a&f=b')
  })

  it('carries the incoming hash', () => {
    expect(preserveQueryAndHash('/dest', { a: '1' }, { hash: 'section' })).toBe('/dest?a=1#section')
    expect(preserveQueryAndHash('/dest', {}, { hash: 'section' })).toBe('/dest#section')
  })

  it("lets the destination's own hash win over the incoming one", () => {
    expect(preserveQueryAndHash('/org/slug/billing#invoices', { a: '1' }, { hash: 'other' })).toBe(
      '/org/slug/billing?a=1#invoices'
    )
  })

  it('skips undefined values in a record search', () => {
    expect(preserveQueryAndHash('/dest', { a: undefined, b: '1' })).toBe('/dest?b=1')
  })
})

describe('matchRedirect moved Studio routes', () => {
  const ref = 'abcdefghijklmnopqrst'

  it.each([
    [`/project/${ref}/database/backups`, `/project/${ref}/database/backups/scheduled`],
    [`/project/${ref}/auth/emails`, `/project/${ref}/auth/templates`],
    [`/project/${ref}/settings/vault`, `/project/${ref}/integrations/vault/secrets`],
    [`/project/${ref}/settings/billing`, '/org/_/billing'],
    [`/project/${ref}/database/hooks`, `/project/${ref}/integrations/webhooks/overview`],
    ['/account', '/account/me'],
    ['/org/my-org/projects', '/org/my-org'],
    ['/project', '/organizations'],
  ])('redirects %s to %s', (pathname, destination) => {
    expect(matchRedirect({ pathname, search: {}, isPlatform: true })).toEqual({
      destination,
      permanent: true,
    })
  })

  it.each(['security', 'performance', 'health'])(
    'leaves %s advisors to the flag-aware page',
    (category) => {
      for (const isPlatform of [true, false]) {
        expect(
          matchRedirect({
            pathname: `/project/${ref}/advisors/${category}`,
            search: { severity: 'critical' },
            isPlatform,
          })
        ).toBeNull()
      }
    }
  )

  it.each([
    ['database/security-advisor', 'security'],
    ['database/performance-advisor', 'performance'],
    ['database/linter', 'security'],
  ])('preserves legacy finding links from %s', (path, category) => {
    for (const isPlatform of [true, false]) {
      expect(
        matchRedirect({
          pathname: `/project/${ref}/${path}`,
          search: { id: 'opaque-key', preset: 'WARN' },
          hash: 'finding',
          isPlatform,
        })
      ).toEqual({
        destination: `/project/${ref}/advisors/${category}?id=opaque-key&preset=WARN#finding`,
        permanent: true,
      })
    }
  })

  it('redirects the advisor root while leaving check settings and Issues alone', () => {
    expect(
      matchRedirect({ pathname: `/project/${ref}/advisors`, search: {}, isPlatform: true })
    ).toEqual({ destination: `/project/${ref}/advisors/security`, permanent: true })
    expect(
      matchRedirect({
        pathname: `/project/${ref}/advisors/rules/security`,
        search: {},
        isPlatform: true,
      })
    ).toBeNull()
    expect(
      matchRedirect({
        pathname: `/project/${ref}/issues`,
        search: { category: 'security' },
        isPlatform: true,
      })
    ).toBeNull()
  })

  it('preserves the incoming query and hash', () => {
    expect(
      matchRedirect({
        pathname: `/project/${ref}/database/backups`,
        search: { source: 'bookmark' },
        hash: 'scheduled',
        isPlatform: true,
      })
    ).toEqual({
      destination: `/project/${ref}/database/backups/scheduled?source=bookmark#scheduled`,
      permanent: true,
    })
  })

  it('does not intercept the project selector', () => {
    expect(matchRedirect({ pathname: '/project/_', search: {}, isPlatform: true })).toBeNull()
  })
})

describe('matchRedirect old log pages', () => {
  const ref = 'abcdefghijklmnopqrst'
  const unifiedLogsFilter = (pathname: string, search: Record<string, string> = {}) => {
    const match = matchRedirect({
      pathname: `/project/${ref}${pathname}`,
      search,
      isPlatform: true,
    })
    if (!match) return undefined
    const url = new URL(match.destination, 'https://studio.test')
    expect(url.pathname).toBe(`/project/${ref}/logs`)
    expect(match.permanent).toBe(false)
    return url.searchParams.getAll('filter')
  }

  it.each([
    ['/logs/postgres-logs', 'postgres'],
    ['/logs/pg-upgrade-logs', 'pg_upgrade'],
    ['/logs/edge-functions-logs', 'edge function'],
    ['/logs/replication-logs', 'pipelines'],
    ['/database/postgres-logs', 'postgres'],
    ['/logs/edge-functions', 'edge function'],
  ])('sends %s straight to unified logs filtered to %s on platform', (pathname, logType) => {
    expect(unifiedLogsFilter(pathname)).toEqual([`log_type:eq:${logType}`])
  })

  it.each(['/logs/pgcron-logs', '/logs/cron-logs'])(
    'sends %s to Postgres logs matched the way the old pg_cron page matched them',
    (pathname) => {
      const filter = unifiedLogsFilter(pathname)
      expect(filter?.[0]).toBe('log_type:eq:postgres')
      const sql = getUnifiedLogsQuery(
        createUnifiedLogsSearch({
          date: [new Date('2026-05-08T09:00:00Z'), new Date('2026-05-08T10:00:00Z')],
          filter,
        })
      )
      expect(sql).toContain(`source = 'postgres_logs'`)
      expect(sql).toMatch(
        /log_attributes\['parsed\.application_name'\] IN \('pg_cron'\).* OR .*event_message ILIKE '%cron job%'/s
      )
    }
  )

  it('sends the Logs Explorer and its templates to unified logs on platform', () => {
    expect(unifiedLogsFilter('/logs/explorer')).toEqual([])
    expect(unifiedLogsFilter('/logs/explorer/templates')).toEqual([])
    expect(unifiedLogsFilter('/logs-explorer')).toEqual([])
  })

  it('keeps Logs Explorer links that carry a query, which fall back there without the SQL editor', () => {
    expect(unifiedLogsFilter('/logs/explorer', { q: 'select 1' })).toBeUndefined()
    expect(unifiedLogsFilter('/logs/explorer', { queryId: 'saved' })).toBeUndefined()
  })

  it('keeps the old pages on self-hosted, where there is no unified logs', () => {
    const selfHosted = (pathname: string) =>
      matchRedirect({ pathname: `/project/${ref}${pathname}`, search: {}, isPlatform: false })
    expect(selfHosted('/logs/postgres-logs')).toBeNull()
    expect(selfHosted('/logs/explorer')).toBeNull()
    expect(selfHosted('/database/postgres-logs')?.destination).toBe(
      `/project/${ref}/logs/postgres-logs`
    )
  })

  it('sends each old page to the same unified logs view under Vercel as at runtime', () => {
    const compiled = getTransformedRoutes({ redirects: PLATFORM_REDIRECTS })
    expect(compiled.error).toBeNull()
    for (const pathname of ['/logs/pgcron-logs', '/logs/edge-functions-logs', '/logs/explorer']) {
      const route = compiled.routes!.find(
        ({ src }) => src && new RegExp(src).test(`/project/${ref}${pathname}`)
      )
      const location = new URL(route!.headers!.Location.replace('$1', ref), 'https://studio.test')
      expect(location.searchParams.getAll('filter'), pathname).toEqual(unifiedLogsFilter(pathname))
    }
  })
})

describe('matchRedirect query/hash preservation', () => {
  it('redirects the legacy compute and disk route while preserving query and hash', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/settings/compute-and-disk',
        search: { upgrade: 'micro' },
        isPlatform: true,
        hash: 'disk',
      })
    ).toEqual({
      destination: '/project/abc/settings/infrastructure?upgrade=micro#disk',
      permanent: true,
    })
  })

  it('redirects legacy replication replica detail to infrastructure', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/database/replication/replica/replica-1',
        search: {},
        isPlatform: true,
      })
    ).toEqual({
      destination: '/project/abc/settings/infrastructure/replica/replica-1',
      permanent: true,
    })
  })

  it('redirects the legacy replication list route to Pipelines while preserving query and hash', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/database/replication',
        search: { source: 'bookmark' },
        isPlatform: true,
        hash: 'destinations',
      })
    ).toEqual({
      destination: '/project/abc/database/pipelines?source=bookmark#destinations',
      permanent: true,
    })
  })

  it('redirects legacy pipeline detail URLs to Pipelines', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/database/replication/pipeline-1',
        search: {},
        isPlatform: true,
      })
    ).toEqual({
      destination: '/project/abc/database/pipelines/pipeline-1',
      permanent: true,
    })
  })

  it('redirects the legacy compute billing panel to the CPU section', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/settings/billing/subscription',
        search: { panel: 'computeInstance', source: 'banner' },
        isPlatform: true,
      })
    ).toEqual({
      destination: '/project/abc/settings/infrastructure?source=banner#cpu',
      permanent: true,
    })
  })

  it('carries the incoming query and hash through a plain rule', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/sql/quickstarts',
        search: { template: 'countries', flag: 'true' },
        isPlatform: true,
        hash: 'top',
      })
    ).toEqual({
      destination: '/project/abc/sql/examples?template=countries&flag=true#top',
      permanent: true,
    })
  })

  it('consumes `has` query keys but keeps the rest', () => {
    expect(
      matchRedirect({
        pathname: '/',
        search: { next: 'new-project', projectName: 'foo' },
        isPlatform: true,
      })
    ).toEqual({ destination: '/new/new-project?projectName=foo', permanent: false })
  })

  it("keeps the destination's own params when the incoming query repeats them", () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/settings/billing/subscription',
        search: { panel: 'pitr', source: 'email' },
        isPlatform: true,
      })
    ).toEqual({
      destination: '/project/abc/settings/addons?panel=pitr&source=email',
      permanent: true,
    })
  })

  it('keeps a destination hash (e.g. billing#invoices) over the incoming hash', () => {
    expect(
      matchRedirect({
        pathname: '/org/my-org/invoices',
        search: {},
        isPlatform: true,
        hash: 'ignored',
      })
    ).toEqual({ destination: '/org/my-org/billing#invoices', permanent: true })
  })

  it('leaves plain redirects without query or hash untouched', () => {
    expect(matchRedirect({ pathname: '/', search: {}, isPlatform: true })).toEqual({
      destination: '/org',
      permanent: false,
    })
    expect(matchRedirect({ pathname: '/', search: {}, isPlatform: false })).toEqual({
      destination: '/project/default',
      permanent: false,
    })
  })

  it('still returns null for non-matching paths', () => {
    expect(
      matchRedirect({ pathname: '/project/abc/editor', search: { a: '1' }, isPlatform: true })
    ).toBeNull()
  })
})

describe('matchRedirect maintenance mode', () => {
  it('sends every other path to /maintenance when enabled', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/editor',
        search: {},
        isPlatform: true,
        maintenanceMode: true,
      })
    ).toEqual({ destination: '/maintenance', permanent: false })
  })

  it('carries query and hash onto /maintenance', () => {
    expect(
      matchRedirect({
        pathname: '/project/abc/editor',
        search: { a: '1' },
        isPlatform: true,
        maintenanceMode: true,
        hash: 'section',
      })
    ).toEqual({ destination: '/maintenance?a=1#section', permanent: false })
  })

  it('leaves /maintenance and /img reachable when enabled', () => {
    expect(
      matchRedirect({
        pathname: '/maintenance',
        search: {},
        isPlatform: true,
        maintenanceMode: true,
      })
    ).toBeNull()
    expect(
      matchRedirect({
        pathname: '/img/supabase-logo.svg',
        search: {},
        isPlatform: true,
        maintenanceMode: true,
      })
    ).toBeNull()
  })

  // Static files the maintenance page (or the SPA shell rendering it) loads.
  const assetPaths = [
    '/maintenance',
    '/maintenance/',
    '/img/supabase-dark.svg',
    '/favicon/favicon.ico',
    '/favicon/manifest.json',
    '/fonts/CustomFont-Book.woff2',
    '/assets/main-abc123.js',
    '/_vercel/immutable/salt/nitro/main-abc123.js',
    '/_vercel/immutable/salt/nitro/styles-abc123.css',
    '/monaco-editor/vs/loader.js',
    '/supabase-logo.svg',
  ]
  const pagePaths = [
    '/',
    '/project/abc/editor',
    '/org/acme/billing',
    '/sign-in',
    '/maintenance-other',
    '/images/logo.svg',
    '/project/img',
    '/api/platform/profile',
    '/_serverFn/function-id',
  ]

  it.each(assetPaths)('leaves %s reachable when enabled', (pathname) => {
    expect(
      matchRedirect({ pathname, search: {}, isPlatform: true, maintenanceMode: true })
    ).toBeNull()
  })

  it.each(pagePaths)('redirects %s when enabled', (pathname) => {
    expect(
      matchRedirect({ pathname, search: {}, isPlatform: true, maintenanceMode: true })
    ).toEqual({ destination: '/maintenance', permanent: false })
  })

  it.each(['', '/dashboard'])(
    'declarative rule agrees with the runtime matcher under Vercel with base path "%s"',
    (basePath) => {
      const [rule] = getMaintenanceRedirects(true)
      const compiled = getTransformedRoutes({
        redirects: [
          {
            ...rule,
            source: `${basePath}${rule.source}`,
            destination: `${basePath}${rule.destination}`,
          },
        ],
      })
      expect(compiled.error).toBeNull()
      expect(compiled.routes).not.toBeNull()
      const redirectFor = (pathname: string) =>
        compiled.routes!.find(({ src }) => src && new RegExp(src).test(pathname))?.headers?.Location
      for (const pathname of assetPaths) {
        expect(redirectFor(`${basePath}${pathname}`), pathname).toBeUndefined()
      }
      for (const pathname of pagePaths) {
        expect(redirectFor(`${basePath}${pathname}`), pathname).toBe(`${basePath}/maintenance`)
      }
    }
  )

  it('returns the reverse redirect rule when maintenance mode is disabled', () => {
    expect(getMaintenanceRedirects(false)).toEqual([
      { source: '/maintenance', destination: '/', permanent: false },
    ])
  })

  it('keeps every top-level public/ entry reachable', () => {
    const publicDir = fileURLToPath(new URL('./public', import.meta.url))
    for (const entry of readdirSync(publicDir)) {
      if (entry.startsWith('.')) continue
      expect(MAINTENANCE_PASSTHROUGH_SEGMENTS, entry).toContain(entry)
    }
  })

  it('bounces /maintenance back to / when disabled', () => {
    expect(matchRedirect({ pathname: '/maintenance', search: {}, isPlatform: true })).toEqual({
      destination: '/',
      permanent: false,
    })
    expect(
      matchRedirect({
        pathname: '/maintenance',
        search: {},
        isPlatform: true,
        maintenanceMode: false,
      })
    ).toEqual({ destination: '/', permanent: false })
  })
})
