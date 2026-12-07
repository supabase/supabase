import type {
  UsageMeterResponse,
  UsageSummaryResponse,
} from '@/data/usage-insights/usage-summary.adapter'

const DAYS = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map(
  (d) => `${d}T00:00:00.000Z`
)
const GB = 1_000_000_000

type Plan = UsageSummaryResponse['meta']['plan']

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
            },
            {
              variant: 'cached',
              usage: 1 * GB,
              quota: quota(included, 1, enforcement),
              cost: { amount: 0, unit_price_description: '$0.03 per GB' },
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
      cycle_start: DAYS[0],
      cycle_end: '2027-01-01T00:00:00.000Z',
      period_end: DAYS[3],
      data_through: '2026-12-04T13:00:00.000Z',
      cycle_plans: [plan],
      estimated_total: isFree ? null : 177.57,
      pricing_basis: isFree ? 'free_plan' : 'current_prices',
      usage_billing_enabled: usageBillingEnabled,
    },
  } as UsageSummaryResponse
}

export const createEgressMeterResponse = (plan: Plan): UsageMeterResponse => {
  const isFree = plan === 'free'
  const uncached = (isFree ? 6.8 : 412.5) * GB
  return {
    data: DAYS.map((timestamp) => ({
      id: timestamp,
      type: 'usage_data_point',
      attributes: {
        timestamp,
        partial: false,
        value: uncached / DAYS.length + 2.5 * GB,
        breakdown: {},
        variants: [
          { variant: 'uncached', value: uncached / DAYS.length, breakdown: {} },
          { variant: 'cached', value: 2.5 * GB, breakdown: {} },
        ],
      },
    })),
    meta: {
      meter: 'egress',
      kind: 'counter',
      unit: 'gigabyte',
      interval: 'daily',
      period_start: DAYS[0],
      period_end: DAYS[3],
      data_through: '2026-12-04T13:00:00.000Z',
      total: uncached,
    },
  } as UsageMeterResponse
}
