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
      {},
      'disabled'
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
      {},
      'disabled'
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
      {},
      'disabled'
    )

    expect(result.metrics.map(({ metric }) => metric)).toEqual(['EGRESS'])
    expect(result.omittedUnusedMetricCount).toBe(1)
  })

  it('reads the spend cap as the opposite of usage billing', () => {
    expect(summarizeOrgUsage(response([], true), {}, 'disabled').spendCapEnabled).toBe(false)
    expect(summarizeOrgUsage(response([], false), {}, 'disabled').spendCapEnabled).toBe(true)
  })

  describe('project breakdown', () => {
    const egress = entry({
      metric: 'EGRESS',
      // Billed in GB, while allocations are in bytes.
      usage: 10,
      usage_original: 10e9,
      project_allocations: [
        { ref: 'tsrqponmlkjihgfedcba', name: 'internal-tools', usage: 1e9 },
        { ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 8e9 },
        { ref: 'aaaaaaaaaaaaaaaaaaaa', name: 'idle', usage: 0 },
        { ref: 'bbbbbbbbbbbbbbbbbbbb', name: 'docs-site', usage: 1e9 },
      ],
    })

    it('lists the projects that used the most, largest first, scaled to the billed unit', () => {
      const result = summarizeOrgUsage(response([egress]), {}, 'schema_and_log')

      expect(result.projectBreakdown).toBe('included')
      expect(result.metrics[0]).toMatchObject({
        projectCount: 4,
        otherProjectCount: 0,
        projects: [
          { ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 8, share: 0.8 },
          { ref: 'tsrqponmlkjihgfedcba', name: 'internal-tools', usage: 1, share: 0.1 },
          { ref: 'bbbbbbbbbbbbbbbbbbbb', name: 'docs-site', usage: 1, share: 0.1 },
        ],
      })
    })

    it("converts allocations with the metric's own unit when the total is not their sum", () => {
      const maxAggregate = entry({
        metric: 'DATABASE_SIZE',
        // The total is the largest project, not the sum.
        usage: 0.4,
        usage_original: 0.4e9,
        project_allocations: [
          { ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 0.4e9 },
          { ref: 'tsrqponmlkjihgfedcba', name: 'internal-tools', usage: 0.2e9 },
        ],
      })

      const [metric] = summarizeOrgUsage(response([maxAggregate]), {}, 'schema_and_log').metrics

      expect(metric.projects.map(({ name, usage }) => ({ name, usage }))).toEqual([
        { name: 'billing-prod', usage: 0.4 },
        { name: 'internal-tools', usage: 0.2 },
      ])
    })

    it('scales allocations to add up to the billed usage when there is no raw total', () => {
      const noRawTotal = entry({
        metric: 'EGRESS',
        usage: 8,
        usage_original: 0,
        project_allocations: [
          { ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 3 },
          { ref: 'tsrqponmlkjihgfedcba', name: 'internal-tools', usage: 1 },
        ],
      })

      const [metric] = summarizeOrgUsage(response([noRawTotal]), {}, 'schema_and_log').metrics

      expect(metric.projects).toMatchObject([
        { name: 'billing-prod', usage: 6, share: 0.75 },
        { name: 'internal-tools', usage: 2, share: 0.25 },
      ])
    })

    it('caps the list and counts the projects left out', () => {
      const many = entry({
        metric: 'EGRESS',
        usage: 7,
        project_allocations: Array.from({ length: 7 }, (_, index) => ({
          ref: `${'a'.repeat(19)}${index}`,
          name: `project-${index}`,
          usage: 7 - index,
        })),
      })

      const [metric] = summarizeOrgUsage(response([many]), {}, 'schema_and_log').metrics

      expect(metric.projects.map(({ name }) => name)).toEqual([
        'project-0',
        'project-1',
        'project-2',
        'project-3',
        'project-4',
      ])
      expect(metric.otherProjectCount).toBe(2)
    })

    it.each(['disabled', 'schema'] as const)(
      'shares no project names or refs at %s and says why',
      (level) => {
        const result = summarizeOrgUsage(response([egress]), {}, level)

        expect(result.projectBreakdown).toBe('requires_opt_in')
        expect(result.metrics[0].projectCount).toBe(4)
        expect(result.metrics[0].projects).toEqual([])
        expect(JSON.stringify(result)).not.toMatch(
          /billing-prod|internal-tools|docs-site|abcdefghijklmnopqrst/
        )
      }
    )

    it('adds no breakdown when the numbers are already for one project', () => {
      const result = summarizeOrgUsage(
        response([egress]),
        { projectRef: 'abcdefghijklmnopqrst' },
        'schema_and_log_and_data'
      )

      expect(result.projectBreakdown).toBe('not_applicable')
      expect(result.metrics[0].projects).toEqual([])
    })
  })
})
