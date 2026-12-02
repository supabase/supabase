import { describe, expect, it } from 'vitest'

import {
  buildCapacityNotice,
  buildPlanGateNotice,
  buildQuotaNotice,
  buildUsageReport,
  formatCliNotice,
} from './computeCliMessages'

const INCLUDED = { vcpuHours: 500 / 60, gbHours: (500 / 60) * 2 }

const QUOTA = {
  included: INCLUDED,
  planName: 'Pro Plan',
  organizationSlug: 'northwind',
  isSpendCapEnabled: false,
}

const usage = (vcpuHours: number, gbHours: number) => ({ usage: { vcpuHours, gbHours } })

describe('buildQuotaNotice', () => {
  it('says nothing while both allowances are below the threshold', () => {
    expect(buildQuotaNotice({ ...QUOTA, ...usage(2, 4) })).toBeNull()
  })

  it('warns without failing the command once either allowance passes the threshold', () => {
    const result = buildQuotaNotice({ ...QUOTA, ...usage(7.2, 8) })

    expect(result).not.toBeNull()
    expect(result?.severity).toBe('warning')
    expect(result?.exitCode).toBe(0)
    expect(result?.stream).toBe('stderr')
    expect(formatCliNotice(result!)).toContain('1.1 vCPU-hrs left')
  })

  it('leads with memory when memory is the one running out', () => {
    const text = formatCliNotice(buildQuotaNotice({ ...QUOTA, ...usage(3, 15) })!)

    expect(text).toContain('1.7 GB-hrs left')
  })

  it('shows both meters, so it is clear which one is running out', () => {
    const text = formatCliNotice(buildQuotaNotice({ ...QUOTA, ...usage(7.2, 8) })!)

    expect(text).toContain('7.2/8.3 vCPU-hrs')
    expect(text).toContain('8/16.7 GB-hrs')
  })

  it('reports overage as a warning when the spend cap is off', () => {
    const result = buildQuotaNotice({ ...QUOTA, ...usage(9.1, 12) })

    expect(result?.severity).toBe('warning')
    expect(result?.exitCode).toBe(0)
    expect(formatCliNotice(result!)).toContain('Instances keep running')
  })

  it('costs only the dimension that is over, from its own allowance', () => {
    const text = formatCliNotice(buildQuotaNotice({ ...QUOTA, ...usage(9.1, 12) })!)

    expect(text).toMatch(/0\.77 vCPU-hrs over, about \$\d+\.\d\d so far/)
    expect(text).not.toContain('GB-hrs over')
    expect(text).toContain('Rates are experimental')
    expect(text).toContain('https://supabase.com/pricing')
  })

  it('bills memory overage even when vCPU is within its allowance', () => {
    const text = formatCliNotice(buildQuotaNotice({ ...QUOTA, ...usage(5, 20) })!)

    expect(text).toMatch(/3\.3 GB-hrs over/)
    expect(text).not.toContain('vCPU-hrs over')
  })

  it('fails the command when the spend cap makes the quota a hard stop', () => {
    const result = buildQuotaNotice({
      ...QUOTA,
      ...usage(5, 20),
      isSpendCapEnabled: true,
    })

    expect(result?.severity).toBe('error')
    expect(result?.exitCode).toBe(1)
  })
})

const CAPACITY = {
  concurrentInstances: 10,
  planName: 'Pro Plan',
  organizationSlug: 'northwind',
}

describe('buildCapacityNotice', () => {
  it('stays silent when the deploy leaves comfortable headroom', () => {
    expect(
      buildCapacityNotice({ ...CAPACITY, runningInstances: 2, requestedInstances: 1 })
    ).toBeNull()
  })

  it('mentions the headroom only when the deploy nearly fills the limit', () => {
    const result = buildCapacityNotice({
      ...CAPACITY,
      runningInstances: 7,
      requestedInstances: 2,
    })

    expect(result?.severity).toBe('info')
    expect(result?.exitCode).toBe(0)
    expect(formatCliNotice(result!)).toContain('1 of 10 concurrent instances will be free')
  })

  it('fails the deploy that does not fit, and says by how much', () => {
    const result = buildCapacityNotice({
      ...CAPACITY,
      runningInstances: 9,
      requestedInstances: 3,
    })

    expect(result?.severity).toBe('error')
    expect(result?.exitCode).toBe(1)
    expect(formatCliNotice(result!)).toContain('asked for 3, 1 available')
  })

  it('says nothing at all when the plan sets no cap', () => {
    expect(
      buildCapacityNotice({
        ...CAPACITY,
        concurrentInstances: null,
        runningInstances: 90,
        requestedInstances: 20,
      })
    ).toBeNull()
  })
})

describe('buildPlanGateNotice', () => {
  it('names the plan and the remedy for a size that is gated', () => {
    const text = formatCliNotice(
      buildPlanGateNotice({
        gate: 'size',
        planName: 'Free Plan',
        organizationSlug: 'northwind',
        requested: '4gb-2vcpu',
      })
    )

    expect(text).toContain('Size 4gb-2vcpu is not available on the Free Plan')
    expect(text).toContain('Compare plans')
  })

  it('offers the public-instance workaround before the upgrade', () => {
    const text = formatCliNotice(
      buildPlanGateNotice({
        gate: 'private',
        planName: 'Free Plan',
        organizationSlug: 'northwind',
        requested: 'private',
      })
    )

    expect(text.indexOf('--exposure public')).toBeLessThan(text.indexOf('Compare plans'))
  })
})

describe('buildUsageReport', () => {
  const base = {
    organizationName: 'Northwind',
    planName: 'Pro Plan',
    included: INCLUDED,
    cycleEndsOn: '1 December',
    concurrentInstances: 10,
  }

  const report = buildUsageReport({
    ...base,
    usage: { vcpuHours: 7.2, gbHours: 13.1 },
    projectedExhaustionOn: '22 November',
    projects: [
      { name: 'checkout-api', vcpuHours: 4.47, runningHours: 7.1, runningInstances: 4 },
      { name: 'staging', vcpuHours: 0.33, runningHours: 1.3, runningInstances: 1 },
    ],
  })

  it('leads with both allowances and the projection', () => {
    const text = report.join('\n')

    expect(text).toContain('7.2/8.3 vCPU-hrs')
    expect(text).toContain('13.1/16.7 GB-hrs')
    expect(text).toContain('projected to reach the quota on 22 November')
  })

  it('reports average vCPU per project rather than a share of time active', () => {
    const text = report.join('\n')

    expect(text).toContain('AVG VCPU')
    expect(text).not.toContain('ACTIVE')
    // 4.47 vCPU-hrs over 7.1 running hours.
    expect(text).toContain('0.63')
  })

  it('drops the projection line when usage is not on track to exhaust', () => {
    const steady = buildUsageReport({
      ...base,
      usage: { vcpuHours: 2, gbHours: 4 },
      projectedExhaustionOn: null,
      projects: [{ name: 'checkout-api', vcpuHours: 2, runningHours: 4, runningInstances: 2 }],
    })

    expect(steady.join('\n')).not.toContain('projected')
  })

  it('aligns the project table on the longest name', () => {
    const rows = report.filter((line) => /\d+%/.test(line))
    const shareColumns = rows.map((line) => line.indexOf('%'))

    expect(new Set(shareColumns).size).toBe(1)
  })
})
