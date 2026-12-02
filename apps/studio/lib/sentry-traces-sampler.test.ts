import { describe, expect, it } from 'vitest'

import {
  DEFAULT_TRACES_SAMPLE_RATE,
  isPerfRoute,
  PERF_ROUTE_TRACES_SAMPLE_RATE,
  studioTracesSampler,
} from './sentry-traces-sampler'

describe('isPerfRoute', () => {
  it.each([
    '/project/$ref',
    '/project/$ref/',
    '/project/$ref/editor',
    '/project/$ref/editor/$id',
    '/project/$ref/sql/$id',
    '/project/$ref/auth/users',
    '/project/$ref/database/tables',
    '/project/abc123/editor',
    '/project/abc123',
    // Resolved paths under the `/dashboard` base path
    '/dashboard/project/abc123',
    '/dashboard/project/abc123/editor/456',
    '/dashboard/project/abc123/sql/new',
  ])('treats %s as a perf route', (name) => {
    expect(isPerfRoute(name)).toBe(true)
  })

  it.each([
    '/',
    '/org/$slug',
    '/project/$ref/storage',
    '/project/$ref/settings/general',
    // A shared prefix isn't enough: `editor-foo` is a different route
    '/project/$ref/editor-foo',
    '/project',
    '/dashboard/project/abc123/storage',
    '/dashboard/org/my-org',
    // The prefix only applies to `/dashboard` exactly
    '/dashboard-foo/project/abc123/editor',
  ])('treats %s as a regular route', (name) => {
    expect(isPerfRoute(name)).toBe(false)
  })
})

describe('studioTracesSampler', () => {
  // Mirrors Sentry's own `inheritOrSampleWith`: an upstream decision wins over the fallback rate.
  const sample = (name: string, parentSampled?: boolean, op?: string) =>
    studioTracesSampler({
      name,
      attributes: op ? { 'sentry.op': op } : undefined,
      parentSampled,
      inheritOrSampleWith: (fallback) =>
        parentSampled === undefined ? fallback : Number(parentSampled),
    })

  it('samples perf routes at the boosted rate', () => {
    expect(sample('/project/$ref/editor')).toBe(PERF_ROUTE_TRACES_SAMPLE_RATE)
  })

  it('samples everything else at the default rate', () => {
    expect(sample('/project/$ref/storage')).toBe(DEFAULT_TRACES_SAMPLE_RATE)
  })

  it('keeps the boost higher than the default', () => {
    expect(PERF_ROUTE_TRACES_SAMPLE_RATE).toBeGreaterThan(DEFAULT_TRACES_SAMPLE_RATE)
  })

  it('honors an upstream sampling decision on any route', () => {
    expect(sample('/project/$ref/editor', false)).toBe(0)
    expect(sample('/project/$ref/storage', true)).toBe(1)
  })

  it('ignores the frozen shell trace on pageload', () => {
    // `_shell.html` bakes an unsampled `sentry-trace` into every visitor's document
    expect(sample('/dashboard/project/abc123/editor/456', false, 'pageload')).toBe(
      PERF_ROUTE_TRACES_SAMPLE_RATE
    )
    expect(sample('/dashboard/project/abc123/storage', false, 'pageload')).toBe(
      DEFAULT_TRACES_SAMPLE_RATE
    )
    expect(sample('/dashboard/project/abc123/editor/456', true, 'pageload')).toBe(
      PERF_ROUTE_TRACES_SAMPLE_RATE
    )
  })

  it('still honors an upstream decision on navigation', () => {
    expect(sample('/project/$ref/editor/$id', false, 'navigation')).toBe(0)
  })
})
