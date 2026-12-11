import { describe, expect, it } from 'vitest'

import {
  getUnavailablePage,
  getCapability,
  getGraduationGains,
  getPageUnavailableReason,
  getRouteCapability,
  getSparkProjectCost,
  PROJECT_CAPABILITIES,
  resolveLightweightRoute,
  resolveProjectTypeId,
} from './project-types'

describe('resolveProjectTypeId', () => {
  it('treats a tagged Spark ref as Spark even when the API marks it highly available', () => {
    // The local tag stands in for the API until it reports types, so it must win
    expect(resolveProjectTypeId({ ref: 'abc', high_availability: true }, new Set(['abc']))).toBe(
      'spark'
    )
  })

  it('keeps existing High Availability projects on the Multigres type', () => {
    expect(resolveProjectTypeId({ ref: 'abc', high_availability: true }, new Set())).toBe(
      'multigres'
    )
  })

  it('falls back to a standard project while the project is still loading', () => {
    expect(resolveProjectTypeId(undefined, new Set(['abc']))).toBe('standard')
  })
})

describe('getCapability', () => {
  it('gives every capability to standard projects', () => {
    for (const capability of PROJECT_CAPABILITIES) {
      expect(getCapability('standard', capability).isSupported).toBe(true)
    }
  })

  it('says what Edge Functions do without naming the project type, which is a technical detail', () => {
    const result = getCapability('spark', 'edgeFunctions')
    expect(result.isSupported).toBe(false)
    if (!result.isSupported) expect(result.reason).not.toMatch(/Serverless|Dedicated/)
  })

  it('keeps the Data API products Spark is built around', () => {
    expect(getCapability('spark', 'pause').isSupported).toBe(true)
  })
})

describe('getGraduationGains', () => {
  it('lists what a Serverless project unlocks by upgrading to Dedicated, so the upgrade prompt can name it', () => {
    const gains = getGraduationGains('spark')
    expect(gains).toContain('edgeFunctions')
    expect(gains).toContain('pitr')
    expect(gains).toContain('computeSize')
    expect(gains).not.toContain('pause')
  })

  it('has nothing to offer types that cannot graduate', () => {
    expect(getGraduationGains('standard')).toEqual([])
  })
})

describe('getRouteCapability', () => {
  it('guards whole products by their first path segment', () => {
    expect(getRouteCapability('/project/abc/functions/hello/logs')).toBe('edgeFunctions')
  })

  it('prefers the most specific route, so backups can differ from the rest of Database', () => {
    expect(getRouteCapability('/project/abc/database/backups/pitr')).toBe('pitr')
    expect(getRouteCapability('/project/abc/database/tables')).toBeUndefined()
  })

  it('leaves the project home and unknown routes alone', () => {
    expect(getRouteCapability('/project/abc')).toBeUndefined()
    expect(getRouteCapability('/project/abc/')).toBeUndefined()
  })
})

describe('resolveLightweightRoute', () => {
  it("keeps a lightweight project's own pages, including what's below them", () => {
    expect(resolveLightweightRoute('/project/abc')).toEqual({ status: 'allowed' })
    expect(resolveLightweightRoute('/project/abc/data/public/todos')).toEqual({
      status: 'allowed',
    })
    expect(resolveLightweightRoute('/project/abc/auth/providers')).toEqual({ status: 'allowed' })
  })

  it('sends old Table Editor, Storage, Auth and Data API links to the matching page', () => {
    expect(resolveLightweightRoute('/project/abc/editor/123')).toEqual({
      status: 'redirect',
      to: '/project/abc/data',
    })
    expect(resolveLightweightRoute('/project/abc/storage/files/buckets/avatars')).toEqual({
      status: 'redirect',
      to: '/project/abc/files',
    })
    expect(resolveLightweightRoute('/project/abc/auth/users')).toEqual({
      status: 'redirect',
      to: '/project/abc/users',
    })
    expect(resolveLightweightRoute('/project/abc/integrations/data_api/overview')).toEqual({
      status: 'redirect',
      to: '/project/abc/data-api',
    })
  })

  // `/api` itself is sent to the Data API docs site-wide, which redirect here, so the API page
  // must live elsewhere or the two redirects loop
  it('keeps the API page off `/api`, where a site-wide redirect would loop with this one', () => {
    expect(resolveLightweightRoute('/project/abc/data-api')).toEqual({ status: 'allowed' })
    expect(resolveLightweightRoute('/project/abc/data')).toEqual({ status: 'allowed' })
  })

  it('keeps Compute and its sub-pages, which show the upgrade that adds Compute', () => {
    expect(resolveLightweightRoute('/project/abc/compute')).toEqual({ status: 'allowed' })
    expect(resolveLightweightRoute('/project/abc/compute/secrets')).toEqual({ status: 'allowed' })
  })

  it('folds the per-source log pages into the one Logs page', () => {
    expect(resolveLightweightRoute('/project/abc/logs/auth-logs')).toEqual({
      status: 'redirect',
      to: '/project/abc/logs',
    })
  })

  it("marks pages a lightweight project doesn't have, like database triggers", () => {
    expect(resolveLightweightRoute('/project/abc/database/triggers')).toEqual({
      status: 'unsupported',
    })
    expect(resolveLightweightRoute('/project/abc/settings/infrastructure')).toEqual({
      status: 'unsupported',
    })
  })
})

describe('getSparkProjectCost', () => {
  it('keeps Spark free while an organization has fewer than 100, so prototyping costs nothing', () => {
    expect(getSparkProjectCost(0)).toEqual({ isFree: true, freeRemaining: 100 })
    expect(getSparkProjectCost(99)).toEqual({ isFree: true, freeRemaining: 1 })
  })

  it('charges $1 a month for each Spark project past the first 100', () => {
    expect(getSparkProjectCost(100)).toEqual({ isFree: false, monthlyPrice: 1 })
    expect(getSparkProjectCost(250)).toEqual({ isFree: false, monthlyPrice: 1 })
  })
})

describe('getUnavailablePage', () => {
  it('keeps the pages the lightweight shell had, and their full Studio equivalents', () => {
    for (const path of ['', '/editor/1', '/sql/new', '/storage/files/buckets/a', '/auth/users']) {
      expect(getUnavailablePage('spark', `/project/ref${path}`)).toBeUndefined()
    }
    expect(getUnavailablePage('spark', '/project/ref/settings/infrastructure')).toBeUndefined()
  })

  it('keeps the Schema Visualizer, so Serverless users can see how their tables relate', () => {
    expect(getUnavailablePage('spark', '/project/ref/database/schemas')).toBeUndefined()
  })

  it("names the page a Serverless project can't use, as the upgrade prompt's title", () => {
    expect(getUnavailablePage('spark', '/project/ref/auth/oauth-server')).toEqual({
      label: 'OAuth Server',
    })
    expect(getUnavailablePage('spark', '/project/ref/database/functions')).toEqual({
      label: 'Database functions',
    })
    expect(getUnavailablePage('spark', '/project/ref/something-new')).toEqual({
      label: 'Page',
    })
  })

  it('never blocks a page on larger compute sizes', () => {
    expect(getUnavailablePage('standard', '/project/ref/auth/oauth-server')).toBeUndefined()
  })
})

describe('getPageUnavailableReason', () => {
  it('explains a page Serverless has none of, so navigation can say why before anyone opens it', () => {
    expect(getPageUnavailableReason('spark', '/project/ref/functions')).toMatch(/server-side logic/)
    expect(getPageUnavailableReason('spark', '/project/ref/database/functions?schema=public')).toBe(
      'Not included on this project.'
    )
  })

  it('leaves pages with some Serverless features enabled', () => {
    for (const path of [
      '/settings/infrastructure',
      '/database/schemas',
      '/storage/files',
      '/logs',
    ]) {
      expect(getPageUnavailableReason('spark', `/project/ref${path}`)).toBeUndefined()
    }
  })

  it('leaves High Availability pages enabled, since their pages explain what is coming', () => {
    expect(getPageUnavailableReason('multigres', '/project/ref/database/pipelines')).toBeUndefined()
  })
})
