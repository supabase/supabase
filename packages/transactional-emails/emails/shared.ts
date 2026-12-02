import type { FunctionComponent } from 'react'

import type { ProjectUsageRow } from '../components/UsageMeter'

/**
 * A template is its subject plus its body. They are defined together because they fail
 * together: a subject that promises something the body does not say is the most common way a
 * transactional email goes wrong.
 */
export interface EmailTemplate<TProps extends object> {
  id: string
  /** One line on when this fires, for the preview index and for review. */
  trigger: string
  subject: (props: TProps) => string
  Template: FunctionComponent<TProps>
  previewProps: TProps
}

export interface ComputeQuotaProps {
  organizationName: string
  organizationSlug: string
  planName: string
  /** Included vCPU-hours for the cycle. Fractional: the allowance is under nine hours. */
  includedVcpuHours: number
  usedVcpuHours: number
  /**
   * Memory has an allowance of its own. It is measured, not derived from vCPU: an idle
   * instance keeps a memory minimum while its vCPU drops, so the two do not move together.
   */
  includedGbHours: number
  usedGbHours: number
  /** Formatted date the current billing cycle ends. */
  cycleEndsOn: string
  projects: ProjectUsageRow[]
}

export const dashboardUrl = (path: string) => `https://supabase.com/dashboard${path}`

export const usageUrl = (slug: string) => dashboardUrl(`/org/${slug}/usage#compute-services`)

export const billingUrl = (slug: string) => dashboardUrl(`/org/${slug}/billing`)

export const PRICING_URL = 'https://supabase.com/pricing'

/** Whichever allowance is further along, since that is the one that bills or stops first. */
export const leadingAllowance = ({
  usedVcpuHours,
  includedVcpuHours,
  usedGbHours,
  includedGbHours,
}: ComputeQuotaProps) =>
  usedGbHours / includedGbHours > usedVcpuHours / includedVcpuHours
    ? { used: usedGbHours, included: includedGbHours, unit: 'GB-hrs' as const }
    : { used: usedVcpuHours, included: includedVcpuHours, unit: 'vCPU-hrs' as const }

/**
 * Small values keep two decimals rather than rounding to nothing, and one decimal holds up to
 * 100 so a 16.7 GB-hrs allowance does not round to 17. Matches the dashboard.
 */
const formatFigure = (value: number) => {
  const maximumFractionDigits = value < 1 ? 2 : value < 100 ? 1 : 0
  return value.toLocaleString('en-US', { maximumFractionDigits })
}

export type ComputeUnit = 'vCPU-hrs' | 'GB-hrs'

export const formatHours = (hours: number, unit: ComputeUnit = 'vCPU-hrs') =>
  `${formatFigure(hours)} ${unit}`

/** "7.2 of 8.3 vCPU-hrs" — the unit belongs once, on the figure that carries it. */
export const formatQuota = (used: number, included: number, unit: ComputeUnit = 'vCPU-hrs') =>
  `${formatFigure(used)} of ${formatHours(included, unit)}`

/**
 * Preview values name their slot rather than inventing a customer. A plausible-looking
 * "Northwind" reads as a mockup of one account and invites review of the example instead of
 * the template; `[orgName]` says plainly that something gets substituted here.
 *
 * Figures stay concrete. A meter needs a number to have a width, and the copy around them
 * only reads correctly at a realistic magnitude.
 */
export const PREVIEW_PROJECTS: ProjectUsageRow[] = [
  { name: '[projectName1]', usage: '4.5 vCPU-hrs', share: 0.62 },
  { name: '[projectName2]', usage: '1.7 vCPU-hrs', share: 0.23 },
  { name: '[projectName3]', usage: '0.72 vCPU-hrs', share: 0.1 },
  { name: '[projectName4]', usage: '0.33 vCPU-hrs', share: 0.05 },
]

export const PREVIEW_QUOTA: ComputeQuotaProps = {
  organizationName: '[orgName]',
  organizationSlug: '[orgSlug]',
  planName: '[planName]',
  includedVcpuHours: 500 / 60,
  usedVcpuHours: 7.2,
  // 500 minutes at the 1 vCPU / 2 GB base size. Memory sits lower than vCPU here because
  // instances idle at a quarter of their size and memory follows them down to its minimum.
  includedGbHours: (500 / 60) * 2,
  usedGbHours: 11.4,
  cycleEndsOn: '[cycleEndDate]',
  projects: PREVIEW_PROJECTS,
}
