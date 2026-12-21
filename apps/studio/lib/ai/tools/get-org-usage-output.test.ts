import { describe, expect, it } from 'vitest'

import { summarizeOrgUsage } from './get-org-usage-output'
import type { OrgUsageResponse } from '@/data/usage/org-usage-query'

type UsageEntry = OrgUsageResponse['usages'][number]

const entry = (overrides: Partial<UsageEntry> & Pick<UsageEntry, 'metric'>): UsageEntry => ({
  usage: 0,
  usage_original: 0,
  cost: 0,
  unit_price_desc: '$0.09 per GB',
  available_in_plan: true,
  unlimited: false,
  capped: false,
  pricing_strategy: 'UNIT',
  project_allocations: [],
  ...overrides,
})

const response = (usages: UsageEntry[], usageBillingEnabled = true): OrgUsageResponse => ({
  usage_billing_enabled: usageBillingEnabled,
  usages,
})

describe('summarizeOrgUsage', () => {
  it('reports overage as usage beyond the included quota', () => {
    const result = summarizeOrgUsage(
      response([entry({ metric: 'EGRESS', usage: 260, pricing_free_units: 250, cost: 0.9 })]),
      {}
    )

    expect(result.metrics).toMatchObject([
      { metric: 'EGRESS', usage: 260, includedQuota: 250, overage: 10, cost: 0.9 },
    ])
  })

  it('reports no overage under quota, and none when there is no quota or it is unlimited', () => {
    const result = summarizeOrgUsage(
      response([
        entry({ metric: 'EGRESS', usage: 100, pricing_free_units: 250 }),
        entry({ metric: 'DATABASE_SIZE', usage: 5 }),
        entry({ metric: 'MONTHLY_ACTIVE_USERS', usage: 9, pricing_free_units: 1, unlimited: true }),
      ]),
      {}
    )

    expect(result.metrics.map(({ metric, overage }) => [metric, overage])).toEqual([
      ['EGRESS', 0],
      ['DATABASE_SIZE', null],
      ['MONTHLY_ACTIVE_USERS', null],
    ])
  })

  it('leaves out unused metrics and counts them', () => {
    const result = summarizeOrgUsage(
      response([entry({ metric: 'EGRESS', usage: 1 }), entry({ metric: 'STORAGE_SIZE' })]),
      {}
    )

    expect(result.metrics.map(({ metric }) => metric)).toEqual(['EGRESS'])
    expect(result.omittedUnusedMetricCount).toBe(1)
  })

  it('reads the spend cap as the opposite of usage billing', () => {
    expect(summarizeOrgUsage(response([], true), {}).spendCapEnabled).toBe(false)
    expect(summarizeOrgUsage(response([], false), {}).spendCapEnabled).toBe(true)
  })

  it('never exposes project names or refs, only how many projects contributed', () => {
    const result = summarizeOrgUsage(
      response([
        entry({
          metric: 'EGRESS',
          usage: 3,
          project_allocations: [
            { ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 2 },
            { ref: 'tsrqponmlkjihgfedcba', name: 'internal-tools', usage: 1 },
          ],
        }),
      ]),
      {}
    )

    expect(result.metrics[0].projectCount).toBe(2)
    expect(JSON.stringify(result)).not.toMatch(/billing-prod|internal-tools|abcdefghijklmnopqrst/)
  })
})
