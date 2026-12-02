import { estimateComputeOverage } from './Compute.pricing'
import {
  COMPUTE_CAPACITY_WARNING_SLOTS,
  formatDecimal,
  getAverageVcpu,
  getComputeCapacity,
} from './ComputeUsage.utils'
import {
  formatUsageMultiple,
  getHourlyUsageStatus,
  type HourlyUsageMetric,
} from '@/components/interfaces/Organization/Usage/HourlyUsageSummary.utils'
import { CLI_NAME } from '@/lib/constants/compute'

/**
 * What the CLI says about Compute limits.
 *
 * The CLI is where the capacity and plan-gate limits are actually met: a developer deploying a
 * instance is at a terminal, mid-action, and an error there lands better than any dashboard
 * banner or email could. These builders exist so the message is written once and the dashboard
 * can show the same text next to the command it hands out — discovering a limit from a 403 you
 * were never warned about is the failure mode worth designing away.
 *
 * Four rules hold across all of them:
 *
 * 1. Warnings and errors go to stderr. Only data goes to stdout, so piping stays usable.
 * 2. Warn on write, inform on read. `push` warns; `list` states the headroom and moves on.
 * 3. A warning never fails a command. Only a hard stop exits non-zero.
 * 4. Every message names the remedy, with the command or the page that applies it.
 */

export type ComputeCliSeverity = 'info' | 'warning' | 'error'

export interface ComputeCliNotice {
  stream: 'stdout' | 'stderr'
  severity: ComputeCliSeverity
  /** Non-zero only when the command cannot proceed. */
  exitCode: number
  lines: string[]
}

const PREFIX: Record<ComputeCliSeverity, string> = {
  info: '',
  warning: 'Warning: ',
  error: 'Error: ',
}

const notice = (
  severity: ComputeCliSeverity,
  headline: string,
  remedy: string[]
): ComputeCliNotice => ({
  stream: severity === 'info' ? 'stdout' : 'stderr',
  severity,
  exitCode: severity === 'error' ? 1 : 0,
  lines: [`${PREFIX[severity]}${headline}`, ...(remedy.length > 0 ? ['', ...remedy] : [])],
})

export const formatCliNotice = (value: ComputeCliNotice): string => value.lines.join('\n')

/* ------------------------------------------------------------------ *
 * The org-wide quota                                                  *
 * ------------------------------------------------------------------ */

/** Both dimensions bill on what was actually provisioned, so both carry their own allowance. */
export interface ComputeQuotaAmounts {
  vcpuHours: number
  gbHours: number
}

export interface ComputeQuotaCliInput {
  usage: ComputeQuotaAmounts
  included: ComputeQuotaAmounts
  planName: string
  organizationSlug: string
  /** When on, the quota is a hard stop rather than the start of overage billing. */
  isSpendCapEnabled: boolean
  /** Below this fraction of every allowance the command says nothing. */
  warningThreshold?: number
}

const usageUrl = (slug: string) => `https://supabase.com/dashboard/org/${slug}/usage`
const billingUrl = (slug: string) => `https://supabase.com/dashboard/org/${slug}/billing`
const PRICING_URL = 'https://supabase.com/pricing'

/** Cents matter at these amounts, and a terminal has no currency formatter to inherit. */
const formatCliCurrency = (amount: number) => `$${amount.toFixed(2)}`

interface CliQuotaMetric extends HourlyUsageMetric {
  label: string
  included: number
}

const toQuotaMetrics = (
  usage: ComputeQuotaAmounts,
  included: ComputeQuotaAmounts
): CliQuotaMetric[] => [
  { label: 'vCPU', unit: 'vCPU-hrs', used: usage.vcpuHours, included: included.vcpuHours },
  { label: 'Memory', unit: 'GB-hrs', used: usage.gbHours, included: included.gbHours },
]

const LABEL_WIDTH = 8

/** One line per metric, so a reader sees which of the two is the one running out. */
const meterLines = (metrics: CliQuotaMetric[]) =>
  metrics.map((metric) => {
    const pair = `${formatDecimal(metric.used)}/${formatDecimal(metric.included)} ${metric.unit}`
    const multiple =
      metric.used > metric.included ? `  ${formatUsageMultiple(metric.used, metric.included)}` : ''
    return `  ${metric.label.padEnd(LABEL_WIDTH)}${pair}${multiple}`
  })

const joinAnd = (parts: string[]) => parts.join(' and ')

/**
 * Attached to writes — `push`, `new` — and to nothing else. Returns `null` below the
 * threshold, which is the common case and should stay silent.
 */
export const buildQuotaNotice = ({
  usage,
  included,
  planName,
  organizationSlug,
  isSpendCapEnabled,
  warningThreshold = 0.8,
}: ComputeQuotaCliInput): ComputeCliNotice | null => {
  const metrics = toQuotaMetrics(usage, included)
  const status = getHourlyUsageStatus(metrics, warningThreshold)

  if (status === 'within') return null

  if (status === 'over' && isSpendCapEnabled) {
    return notice('error', 'Compute quota used in full for this organization.', [
      ...meterLines(metrics),
      '',
      `  The spend cap is on, so instances stop at the included amount rather than billing`,
      `  overage. Nothing will deploy until the quota resets.`,
      '',
      `  Turn off the spend cap or change plan:`,
      `    ${billingUrl(organizationSlug)}`,
    ])
  }

  if (status === 'over') {
    // Each dimension is costed from its own allowance: memory can be over while vCPU is not.
    const overage = estimateComputeOverage(usage, included)
    const overParts = [
      ...(overage !== null && overage.vcpu.hours > 0
        ? [`${formatDecimal(overage.vcpu.hours)} vCPU-hrs`]
        : []),
      ...(overage !== null && overage.memory.hours > 0
        ? [`${formatDecimal(overage.memory.hours)} GB-hrs`]
        : []),
    ]

    return notice('warning', 'Compute past the included amount is billing overage.', [
      ...meterLines(metrics),
      '',
      ...(overage === null
        ? []
        : [`  ${joinAnd(overParts)} over, about ${formatCliCurrency(overage.total)} so far.`]),
      `  Instances keep running. Rates are experimental: ${PRICING_URL}`,
      '',
      `    ${usageUrl(organizationSlug)}`,
    ])
  }

  // Lead with whichever allowance is closer to running out.
  const closest = [...metrics].sort((a, b) => b.used / b.included - a.used / a.included)[0]
  const remaining = closest.included - closest.used

  return notice(
    'warning',
    `${formatDecimal(remaining)} ${closest.unit} left in this billing cycle.`,
    [
      ...meterLines(metrics),
      '',
      `  On the ${planName}. Run \`supabase ${CLI_NAME} usage\` for the breakdown by project.`,
    ]
  )
}

/* ------------------------------------------------------------------ *
 * Per-project capacity                                                *
 * ------------------------------------------------------------------ */

export interface ComputeCapacityCliInput {
  runningInstances: number
  /** `null` when the plan sets no cap. */
  concurrentInstances: number | null
  requestedInstances: number
  planName: string
  organizationSlug: string
}

/**
 * Capacity is binary, so this is an error when the deploy does not fit and a one-line
 * heads-up when it only just does. There is no middle state to warn about: a ratio means
 * nothing when the question is whether the next instance has somewhere to run.
 */
export const buildCapacityNotice = ({
  runningInstances,
  concurrentInstances,
  requestedInstances,
  planName,
  organizationSlug,
}: ComputeCapacityCliInput): ComputeCliNotice | null => {
  const capacity = getComputeCapacity(runningInstances, concurrentInstances)
  if (capacity.limit === null || capacity.remaining === null) return null

  if (requestedInstances > capacity.remaining) {
    return notice(
      'error',
      `Not enough concurrent instances: asked for ${requestedInstances}, ${capacity.remaining} available.`,
      [
        `  This project runs ${runningInstances} of ${capacity.limit} allowed by the ${planName}.`,
        '',
        `  Stop an instance, deploy fewer, or raise the limit:`,
        `    supabase ${CLI_NAME} list`,
        `    ${billingUrl(organizationSlug)}`,
      ]
    )
  }

  const remainingAfter = capacity.remaining - requestedInstances
  if (remainingAfter > COMPUTE_CAPACITY_WARNING_SLOTS) return null

  return notice(
    'info',
    `${remainingAfter} of ${capacity.limit} concurrent instances will be free after this deploy.`,
    []
  )
}

/* ------------------------------------------------------------------ *
 * Plan gates                                                          *
 * ------------------------------------------------------------------ */

export type ComputePlanGate = 'size' | 'private' | 'invocationDuration'

export interface ComputePlanGateCliInput {
  gate: ComputePlanGate
  planName: string
  organizationSlug: string
  /** The value that was asked for: a size name, or a duration in minutes. */
  requested: string
}

/**
 * The strongest upsell moment in the product, and the reason these are worth writing
 * carefully: the developer has already said what they want. "Not on this plan" answers an
 * explicit request, where a quota alert interrupts someone who asked for nothing.
 */
export const buildPlanGateNotice = ({
  gate,
  planName,
  organizationSlug,
  requested,
}: ComputePlanGateCliInput): ComputeCliNotice => {
  const upgrade = [`  Compare plans:`, `    ${billingUrl(organizationSlug)}`]

  if (gate === 'size') {
    return notice('error', `Size ${requested} is not available on the ${planName}.`, [
      `  Deploy at the base size, or upgrade for larger instances.`,
      '',
      ...upgrade,
    ])
  }

  if (gate === 'private') {
    return notice('error', `Private instances are not available on the ${planName}.`, [
      `  Private instances never suspend, so they consume the quota continuously.`,
      `  Deploy with \`--exposure public\`, or upgrade to run private instances.`,
      '',
      ...upgrade,
    ])
  }

  return notice('error', `Invocation ran past the ${requested}-minute limit on the ${planName}.`, [
    `  The instance was stopped mid-request. Split the work into shorter invocations,`,
    `  or upgrade to remove the per-invocation cap.`,
    '',
    ...upgrade,
  ])
}

/* ------------------------------------------------------------------ *
 * The read surface: `supabase compute usage`                          *
 * ------------------------------------------------------------------ */

export interface ComputeUsageReportInput {
  organizationName: string
  planName: string
  usage: ComputeQuotaAmounts
  included: ComputeQuotaAmounts
  cycleEndsOn: string
  /** Formatted date the current rate reaches either allowance, or `null` when it does not. */
  projectedExhaustionOn: string | null
  projects: { name: string; vcpuHours: number; runningHours: number; runningInstances: number }[]
  concurrentInstances: number | null
}

const bar = (ratio: number, width = 24) => {
  const filled = Math.round(Math.min(Math.max(ratio, 0), 1) * width)
  return `${'█'.repeat(filled)}${'░'.repeat(width - filled)}`
}

/**
 * Deliberately the same facts the dashboard leads with — both allowances, the burn-down,
 * projects — so that someone moving between the two is reading one model rather than two.
 * The projection line is the part a terminal can give that a monthly email cannot.
 */
export const buildUsageReport = ({
  organizationName,
  planName,
  usage,
  included,
  cycleEndsOn,
  projectedExhaustionOn,
  projects,
  concurrentInstances,
}: ComputeUsageReportInput): string[] => {
  const metrics = toQuotaMetrics(usage, included)
  const nameWidth = Math.max(...projects.map((project) => project.name.length), 7)
  const instanceCount = (running: number) =>
    concurrentInstances === null ? `${running}` : `${running} / ${concurrentInstances}`

  return [
    `${organizationName} · ${planName} · cycle ends ${cycleEndsOn}`,
    '',
    ...metrics.map((metric) => {
      const pair = `${formatDecimal(metric.used)}/${formatDecimal(metric.included)} ${metric.unit}`
      return `  ${metric.label.padEnd(LABEL_WIDTH)}${bar(metric.used / metric.included)}  ${pair}`
    }),
    ...(projectedExhaustionOn === null
      ? []
      : [`  ${' '.repeat(LABEL_WIDTH)}projected to reach the quota on ${projectedExhaustionOn}`]),
    '',
    `  ${'PROJECT'.padEnd(nameWidth)}   VCPU-HRS   AVG VCPU   SHARE   INSTANCES`,
    ...projects.map((project) => {
      const share = `${Math.round((project.vcpuHours / usage.vcpuHours) * 100)}%`
      const averageVcpu = getAverageVcpu(project.vcpuHours, project.runningHours)
      return [
        `  ${project.name.padEnd(nameWidth)}`,
        `${project.vcpuHours.toFixed(2).padStart(11)}`,
        `${(averageVcpu === null ? '—' : averageVcpu.toFixed(2)).padStart(11)}`,
        `${share.padStart(8)}`,
        `${instanceCount(project.runningInstances).padStart(12)}`,
      ].join('')
    }),
  ]
}
