import { describe, expect, it } from 'vitest'

import { contract, outputSchema } from './get-org-usage'
import { summarizeOrgUsage } from './get-org-usage-output'
import type { OrgUsageResponse } from '@/data/usage/org-usage-query'

const response: OrgUsageResponse = {
  usage_billing_enabled: true,
  usages: [
    {
      metric: 'EGRESS',
      usage: 10,
      usage_original: 10,
      cost: 0,
      unit_price_desc: '$0.09 per GB',
      available_in_plan: true,
      unlimited: false,
      capped: false,
      pricing_strategy: 'UNIT',
      project_allocations: [{ ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 10 }],
    },
  ],
}

describe('get_org_usage toModelOutput', () => {
  const readAt = summarizeOrgUsage(response, {}, 'schema_and_log')

  it('shows the model project names when the level still allows them', () => {
    expect(JSON.stringify(contract.toModelOutput(readAt, 'schema_and_log'))).toContain(
      'billing-prod'
    )
  })

  it('hides project names on replay after the organization lowers its level', () => {
    const replayed = contract.toModelOutput(readAt, 'schema')

    expect(JSON.stringify(replayed)).not.toMatch(/billing-prod|abcdefghijklmnopqrst/)
    expect(replayed).toMatchObject({ projectBreakdown: 'requires_opt_in' })
  })

  it('does not widen what a lower level read when the setting is raised later', () => {
    const readLow = summarizeOrgUsage(response, {}, 'schema')

    expect(contract.toModelOutput(readLow, 'schema_and_log_and_data')).toMatchObject({
      projectBreakdown: 'requires_opt_in',
    })
  })

  it('replays outputs saved before project breakdowns existed', () => {
    const saved = {
      status: 'ok',
      spendCapEnabled: false,
      range: { start: null, end: null },
      projectRef: null,
      omittedUnusedMetricCount: 0,
      metrics: [
        {
          metric: 'EGRESS',
          usage: 1,
          includedQuota: 250,
          overage: 0,
          cost: 0,
          unitPrice: '$0.09 per GB',
          isUnlimited: false,
          isCapped: false,
          isAvailableInPlan: true,
          projectCount: 2,
        },
      ],
    }

    const parsed = outputSchema.parse(saved)

    expect(contract.toModelOutput(parsed, 'schema_and_log_and_data')).toMatchObject({
      projectBreakdown: 'not_applicable',
      metrics: [{ projects: [] }],
    })
  })
})
