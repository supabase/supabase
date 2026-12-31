import { describe, expect, it } from 'vitest'

import {
  ChartTooltipValueFormatter,
  ChartYFormatterCompactNumber,
  dailyUsageToDataPoints,
  getUsageBranchOptions,
  resolveUsageProjectRef,
} from './Usage.utils'
import { PricingMetric } from '@/data/analytics/org-daily-stats-query'
import type { OrgDailyUsageResponse } from '@/data/analytics/org-daily-stats-query'
import { createTestBranch } from '@/tests/lib/branch-test-utils'

describe('usage chart labels', () => {
  it.each([
    { bytes: 0, axis: '0', tooltip: '0' },
    { bytes: 1_024, axis: '1KB', tooltip: '1.024KB' },
    { bytes: 500_000_000, axis: '500MB', tooltip: '500MB' },
    { bytes: 1_000_000_000, axis: '1GB', tooltip: '1GB' },
    { bytes: 1_234_567_890, axis: '1.2GB', tooltip: '1.235GB' },
    { bytes: 15_000_000_000, axis: '15GB', tooltip: '15GB' },
  ])('uses decimal billing units for $bytes bytes', ({ bytes, axis, tooltip }) => {
    expect({
      axis: ChartYFormatterCompactNumber(bytes, 'bytes'),
      tooltip: ChartTooltipValueFormatter(bytes, 'bytes'),
    }).toEqual({ axis, tooltip })
  })

  it.each([
    { value: 15, unit: 'gigabytes', expected: '15GB' },
    { value: 1_500, unit: 'absolute', expected: '1.5K' },
    { value: 'No data', unit: 'bytes', expected: 'No data' },
  ])('preserves $value for $unit', ({ value, unit, expected }) => {
    expect(ChartYFormatterCompactNumber(value, unit)).toBe(expected)
    expect(ChartTooltipValueFormatter(value, unit)).toBe(expected)
  })
})

describe('dailyUsageToDataPoints', () => {
  it('returns empty array when dailyUsage is undefined', () => {
    const result = dailyUsageToDataPoints(undefined, () => true)
    expect(result).toEqual([])
  })

  it('returns empty array when usages array is empty', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [],
    }
    const result = dailyUsageToDataPoints(dailyUsage, () => true)
    expect(result).toEqual([])
  })

  it('transforms single usage entry correctly', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [
        {
          date: '2025-10-01',
          metric: PricingMetric.EGRESS,
          usage: 15,
          usage_original: 15 * 1e9,
          breakdown: null,
        },
      ],
    }

    const result = dailyUsageToDataPoints(dailyUsage, () => true)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      period_start: '2025-10-01',
      periodStartFormatted: '01 Oct',
      egress: 15 * 1e9,
    })
  })

  it('groups multiple metrics by date correctly', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [
        {
          date: '2025-10-01',
          metric: PricingMetric.EGRESS,
          usage: 1000000,
          usage_original: 1000000,
          breakdown: null,
        },
        {
          date: '2025-10-01',
          metric: PricingMetric.DATABASE_SIZE,
          usage: 5000000,
          usage_original: 5000000,
          breakdown: null,
        },
      ],
    }

    const result = dailyUsageToDataPoints(dailyUsage, () => true)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      period_start: '2025-10-01',
      periodStartFormatted: '01 Oct',
      egress: 1000000,
      database_size: 5000000,
    })
  })

  it('creates separate data points for different dates', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [
        {
          date: '2025-10-01',
          metric: PricingMetric.EGRESS,
          usage: 1000000,
          usage_original: 1000000,
          breakdown: null,
        },
        {
          date: '2025-10-02',
          metric: PricingMetric.EGRESS,
          usage: 2000000,
          usage_original: 2000000,
          breakdown: null,
        },
      ],
    }

    const result = dailyUsageToDataPoints(dailyUsage, () => true)

    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({
      period_start: '2025-10-01',
      periodStartFormatted: '01 Oct',
      egress: 1000000,
    })
    expect(result[1]).toEqual({
      period_start: '2025-10-02',
      periodStartFormatted: '02 Oct',
      egress: 2000000,
    })
  })

  it('includes breakdown data when present', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [
        {
          date: '2025-10-01',
          metric: PricingMetric.EGRESS,
          usage: 1000000,
          usage_original: 1000000,
          breakdown: {
            egress_rest: 400000,
            egress_realtime: 300000,
            egress_storage: 200000,
            egress_supavisor: 100000,
            egress_function: 0,
            egress_graphql: 0,
            egress_logdrain: 0,
          },
        },
      ],
    }

    const result = dailyUsageToDataPoints(dailyUsage, () => true)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      period_start: '2025-10-01',
      periodStartFormatted: '01 Oct',
      egress: 1000000,
      egress_rest: 400000,
      egress_realtime: 300000,
      egress_storage: 200000,
      egress_supavisor: 100000,
      egress_function: 0,
      egress_graphql: 0,
      egress_logdrain: 0,
    })
  })

  it('handles complex scenario with multiple dates, metrics, and breakdowns', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [
        {
          date: '2025-10-01',
          metric: PricingMetric.EGRESS,
          usage: 1000000,
          usage_original: 1000000,
          breakdown: {
            egress_rest: 600000,
            egress_realtime: 400000,
            egress_storage: 0,
            egress_supavisor: 0,
            egress_function: 0,
            egress_graphql: 0,
            egress_logdrain: 0,
          },
        },
        {
          date: '2025-10-01',
          metric: PricingMetric.DATABASE_SIZE,
          usage: 5000000,
          usage_original: 5000000,
          breakdown: null,
        },
        {
          date: '2025-10-02',
          metric: PricingMetric.EGRESS,
          usage: 1500000,
          usage_original: 1500000,
          breakdown: {
            egress_rest: 900000,
            egress_realtime: 600000,
            egress_storage: 0,
            egress_supavisor: 0,
            egress_function: 0,
            egress_graphql: 0,
            egress_logdrain: 0,
          },
        },
        {
          date: '2025-10-02',
          metric: PricingMetric.STORAGE_SIZE,
          usage: 2000000,
          usage_original: 2000000,
          breakdown: null,
        },
      ],
    }

    const result = dailyUsageToDataPoints(dailyUsage, () => true)

    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({
      period_start: '2025-10-01',
      periodStartFormatted: '01 Oct',
      egress: 1000000,
      egress_rest: 600000,
      egress_realtime: 400000,
      egress_storage: 0,
      egress_supavisor: 0,
      egress_function: 0,
      egress_graphql: 0,
      egress_logdrain: 0,
      database_size: 5000000,
    })
    expect(result[1]).toEqual({
      period_start: '2025-10-02',
      periodStartFormatted: '02 Oct',
      egress: 1500000,
      egress_rest: 900000,
      egress_realtime: 600000,
      egress_storage: 0,
      egress_supavisor: 0,
      egress_function: 0,
      egress_graphql: 0,
      egress_logdrain: 0,
      storage_size: 2000000,
    })
  })

  it('handles zero usage values', () => {
    const dailyUsage: OrgDailyUsageResponse = {
      usages: [
        {
          date: '2025-10-01',
          metric: PricingMetric.EGRESS,
          usage: 0,
          usage_original: 0,
          breakdown: null,
        },
      ],
    }

    const result = dailyUsageToDataPoints(dailyUsage, () => true)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      period_start: '2025-10-01',
      periodStartFormatted: '01 Oct',
      egress: 0,
    })
  })
})

describe('getUsageBranchOptions', () => {
  it('returns no options when there are no branches', () => {
    expect(getUsageBranchOptions(undefined)).toEqual([])
    expect(getUsageBranchOptions([])).toEqual([])
  })

  it('returns no options when the project only has a main branch', () => {
    const branches = [createTestBranch({ name: 'main', project_ref: 'parent', is_default: true })]
    expect(getUsageBranchOptions(branches)).toEqual([])
  })

  it('puts the main branch first, then the newest branches', () => {
    const branches = [
      createTestBranch({
        name: 'older',
        project_ref: 'older-ref',
        created_at: '2026-01-01T00:00:00Z',
      }),
      createTestBranch({ name: 'main', project_ref: 'parent', is_default: true }),
      createTestBranch({
        name: 'newer',
        project_ref: 'newer-ref',
        created_at: '2026-02-01T00:00:00Z',
      }),
    ]

    expect(getUsageBranchOptions(branches).map((branch) => branch.name)).toEqual([
      'main',
      'newer',
      'older',
    ])
  })

  it('returns branches without a main branch', () => {
    const branches = [
      createTestBranch({ name: 'one', project_ref: 'one-ref' }),
      createTestBranch({ name: 'two', project_ref: 'two-ref' }),
    ]

    expect(getUsageBranchOptions(branches).map((branch) => branch.name)).toEqual(['one', 'two'])
  })

  it('returns a lone branch that is not the main branch', () => {
    const branches = [createTestBranch({ name: 'only', project_ref: 'only-ref' })]

    expect(getUsageBranchOptions(branches).map((branch) => branch.name)).toEqual(['only'])
  })
})

describe('resolveUsageProjectRef', () => {
  const branchOptions = [
    createTestBranch({ name: 'main', project_ref: 'parent-ref', is_default: true }),
    createTestBranch({ name: 'preview', project_ref: 'branch-ref' }),
  ]

  it('returns null when no project is selected', () => {
    expect(resolveUsageProjectRef(undefined, branchOptions, 'branch-ref')).toBe(null)
  })

  it('returns the selected branch ref', () => {
    expect(resolveUsageProjectRef('parent-ref', branchOptions, 'branch-ref')).toBe('branch-ref')
  })

  it('falls back to the project when the branch ref is not one of its branches', () => {
    expect(resolveUsageProjectRef('parent-ref', branchOptions, 'other-org-branch-ref')).toBe(
      'parent-ref'
    )
  })

  it('falls back to the project while its branches are still unknown', () => {
    expect(resolveUsageProjectRef('parent-ref', [], 'branch-ref')).toBe('parent-ref')
  })

  it('rejects a matching branch ref belonging to another parent', () => {
    expect(resolveUsageProjectRef('other-parent', branchOptions, 'branch-ref')).toBe('other-parent')
  })
})
