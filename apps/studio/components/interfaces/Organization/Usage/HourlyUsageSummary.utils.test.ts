import { describe, expect, it } from 'vitest'

import {
  formatUsageMultiple,
  getHourlyUsageStatus,
  getOverrunMetrics,
  type HourlyUsageMetric,
} from './HourlyUsageSummary.utils'

const metric = (used: number, included: number | null, unit = 'vCPU-hrs'): HourlyUsageMetric => ({
  unit,
  used,
  included,
})

describe('getOverrunMetrics', () => {
  it('judges each metric against its own allowance', () => {
    const vcpu = metric(5, 8.3)
    const memory = metric(20, 16.7, 'GB-hrs')

    expect(getOverrunMetrics([vcpu, memory])).toEqual([memory])
  })

  it('never counts a metric with no allowance as over', () => {
    expect(getOverrunMetrics([metric(900, null), metric(5, 0)])).toEqual([])
  })
})

describe('getHourlyUsageStatus', () => {
  it('is over when any one metric is over', () => {
    expect(getHourlyUsageStatus([metric(1, 8.3), metric(17, 16.7, 'GB-hrs')], 0.8)).toBe('over')
  })

  it('is approaching once any metric reaches the threshold', () => {
    expect(getHourlyUsageStatus([metric(6.7, 8.3), metric(1, 16.7, 'GB-hrs')], 0.8)).toBe(
      'approaching'
    )
  })

  it('is within when every metric is below the threshold', () => {
    expect(getHourlyUsageStatus([metric(1, 8.3), metric(1, 16.7, 'GB-hrs')], 0.8)).toBe('within')
  })

  it('is within when nothing has an allowance', () => {
    expect(getHourlyUsageStatus([metric(900, null)], 0.8)).toBe('within')
  })
})

describe('formatUsageMultiple', () => {
  it('states how many times the allowance was used, to one decimal', () => {
    expect(formatUsageMultiple(19, 8.3)).toBe('2.3×')
  })
})
