import type { UsageSummaryResponse } from '@/data/usage-insights/usage-summary.adapter'

const DAYS = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map(
  (d) => `${d}T00:00:00.000Z`
)
const GB = 1_000_000_000

type Plan = UsageSummaryResponse['meta']['plan']

const variantDaily = (total: number, cost: (amount: number) => number | null) =>
  DAYS.map((date, i) => ({
    date,
    usage: total / DAYS.length,
    cumulative_usage: (total / DAYS.length) * (i + 1),
    cost: cost(0),
    partial: false,
  }))

const quota = (included: number, used: number, enforcement: 'billed' | 'capped') => ({
  enforcement,
  included,
  project_ref: null,
  scope: 'organization' as const,
  unit: 'gigabyte' as const,
  used,
})

/** Egress over its uncached quota, a database near its quota and users within theirs. */
export const createUsageSummaryResponse = (
  plan: Plan,
  { usageBillingEnabled = true }: { usageBillingEnabled?: boolean } = {}
): UsageSummaryResponse => {
  const isFree = plan === 'free'
  const included = isFree ? 5 : 250
  const uncachedGb = isFree ? 6.8 : 412.5
  const enforcement = isFree || !usageBillingEnabled ? 'capped' : 'billed'
  const cost = (amount: number) => (isFree ? null : amount)
  return {
    data: [
      {
        id: 'egress',
        type: 'usage_summary_meter',
        attributes: {
          meter: 'egress',
          service: 'networking',
          kind: 'counter',
          unit: 'gigabyte',
          usage: (uncachedGb + 1) * GB,
          cost: cost(162.5),
          quota: null,
          daily: DAYS.map((date, i) => ({
            date,
            usage: 0,
            cumulative_usage: ((i + 1) / DAYS.length) * (uncachedGb + 1) * GB,
            cost: cost(40),
            partial: false,
          })),
          variants: [
            {
              variant: 'uncached',
              usage: uncachedGb * GB,
              quota: quota(included, uncachedGb, enforcement),
              cost: { amount: cost(162.5) ?? 0, unit_price_description: '$0.09 per GB' },
              daily: variantDaily(uncachedGb * GB, cost),
            },
            {
              variant: 'cached',
              usage: 1 * GB,
              quota: quota(included, 1, enforcement),
              cost: { amount: 0, unit_price_description: '$0.03 per GB' },
              daily: variantDaily(1 * GB, cost),
            },
          ],
        },
      },
      {
        id: 'db_size',
        type: 'usage_summary_meter',
        attributes: {
          meter: 'db_size',
          service: 'database',
          kind: 'counter',
          unit: 'byte',
          usage: 0.43 * GB,
          cost: cost(0),
          quota: { ...quota(isFree ? 0.5 : 8, isFree ? 0.43 : 1, 'billed'), enforcement },
          daily: DAYS.map((date, i) => ({
            date,
            usage: 0.4 * GB,
            cumulative_usage: 0.4 * GB * (i + 1),
            cost: cost(0),
            partial: false,
          })),
          variants: [],
        },
      },
      {
        id: 'auth_mau',
        type: 'usage_summary_meter',
        attributes: {
          meter: 'auth_mau',
          service: 'auth',
          kind: 'gauge_last',
          unit: 'user',
          usage: 1200,
          cost: cost(0),
          quota: { ...quota(100000, 1200, 'billed'), unit: 'count' },
          daily: DAYS.map((date, i) => ({
            date,
            usage: 1000 + i * 50,
            cumulative_usage: 1000 + i * 50,
            cost: cost(0),
            partial: false,
          })),
          variants: [],
        },
      },
    ],
    meta: {
      plan,
      start: DAYS[0],
      end: '2026-12-04T13:00:00.000Z',
      cycles: [{ start: DAYS[0], end: '2027-01-01T00:00:00.000Z' }],
      data_through: '2026-12-04T13:00:00.000Z',
      estimated_total: isFree ? null : 177.57,
      usage_billing_enabled: usageBillingEnabled,
    },
  } as UsageSummaryResponse
}
