import { describe, expect, it } from 'vitest'

import { getHealthStatus } from './ObservabilityOverview.utils'

describe('getHealthStatus', () => {
  it.each([
    [0, 0],
    [10, 99],
    // a high error rate is still unknown below the minimum sample size
    [50, 20],
  ])('returns unknown for error rate %s with only %s requests', (errorRate, total) => {
    expect(getHealthStatus(errorRate, total)).toEqual({ status: 'unknown', color: 'muted' })
  })

  it.each([
    [1, 100],
    [5, 100],
    [90, 1000],
  ])('returns error for error rate %s%% over %s requests', (errorRate, total) => {
    expect(getHealthStatus(errorRate, total)).toEqual({ status: 'error', color: 'destructive' })
  })

  it.each([
    [0, 100],
    [0.99, 100],
    [0.5, 1000000],
  ])('returns healthy for error rate %s%% over %s requests', (errorRate, total) => {
    expect(getHealthStatus(errorRate, total)).toEqual({ status: 'healthy', color: 'brand' })
  })
})
