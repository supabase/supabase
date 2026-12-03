import { describe, expect, it } from 'vitest'

import {
  getCapability,
  getGraduationGains,
  getRouteCapability,
  PROJECT_CAPABILITIES,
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

  it('explains to Spark users why Edge Functions are missing', () => {
    const result = getCapability('spark', 'edgeFunctions')
    expect(result.isSupported).toBe(false)
    if (!result.isSupported) expect(result.reason).toMatch(/Upgrade to a full project/)
  })

  it('keeps the Data API products Spark is built around', () => {
    expect(getCapability('spark', 'pause').isSupported).toBe(true)
  })
})

describe('getGraduationGains', () => {
  it('lists what a Spark project unlocks by upgrading, so the upgrade prompt can name it', () => {
    const gains = getGraduationGains('spark')
    expect(gains).toContain('edgeFunctions')
    expect(gains).toContain('pitr')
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
