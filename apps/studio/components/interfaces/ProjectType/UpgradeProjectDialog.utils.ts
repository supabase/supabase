import { getSparkProjectCost } from '@/lib/project-types/project-types'

/** PROTOTYPE: how many Dedicated projects a Free Plan organization gets, as with today's limit */
export const FREE_PLAN_DEDICATED_PROJECTS = 2
/** The compute credit a paid plan includes, which covers the organization's first project */
const PLAN_COMPUTE_CREDIT = 10

export type DedicatedUpgradeQuote =
  | { status: 'plan-limit'; limit: number }
  | {
      status: 'ready'
      /** What this project costs a month as Spark */
      before: number
      /** What it costs a month as Dedicated */
      after: number
    }

/**
 * What upgrading one Spark project to Dedicated changes on the bill, priced the way creating a
 * project of each type is.
 *
 * - Spark: the organization's first 100 are free. Past that, each one costs $1 a month, so
 *   upgrading one of them saves that $1.
 * - Dedicated on the Free Plan: free, up to the plan's project limit.
 * - Dedicated on a paid plan: Micro compute, which the plan's credit covers when it's the
 *   organization's first Dedicated project.
 */
export function getDedicatedUpgradeQuote({
  isFreePlan,
  sparkProjectCount,
  dedicatedProjectCount,
  microComputePrice,
}: {
  isFreePlan: boolean
  /** Spark projects in the organization, including this one */
  sparkProjectCount: number
  /** Active Dedicated projects in the organization */
  dedicatedProjectCount: number
  microComputePrice: number
}): DedicatedUpgradeQuote {
  // Priced as the organization's newest Spark project, the one a removal takes off the bill
  const sparkCost = getSparkProjectCost(sparkProjectCount - 1)
  const before = sparkCost.isFree ? 0 : sparkCost.monthlyPrice

  if (isFreePlan) {
    if (dedicatedProjectCount >= FREE_PLAN_DEDICATED_PROJECTS) {
      return { status: 'plan-limit', limit: FREE_PLAN_DEDICATED_PROJECTS }
    }
    return { status: 'ready', before, after: 0 }
  }

  const credit = dedicatedProjectCount === 0 ? PLAN_COMPUTE_CREDIT : 0
  return { status: 'ready', before, after: Math.max(0, microComputePrice - credit) }
}

/**
 * What the upgrade does, in order, with how long each step takes and what's down while it runs.
 *
 * PROTOTYPE: the estimates and what's offline are assumptions to confirm with the Spark team.
 */
export const DEDICATED_UPGRADE_STEPS = [
  {
    label: 'Provision',
    estimateMinutes: 2,
    isOffline: false,
    detail: 'Your project keeps serving requests while its dedicated instance starts.',
  },
  {
    label: 'Copy data',
    estimateMinutes: 2,
    isOffline: true,
    detail: 'The database refuses connections, so nothing is written while your data copies.',
  },
  {
    label: 'Move services',
    estimateMinutes: 2,
    isOffline: true,
    detail: 'Auth, Storage and the Data API return errors while they move to the new instance.',
  },
  {
    label: 'Switch traffic',
    estimateMinutes: 1,
    isOffline: true,
    detail: 'Requests to your API URL fail until they reach the new instance.',
  },
]

/** How long the project is offline, from the offline steps' estimates */
export const DEDICATED_UPGRADE_DOWNTIME = `about ${DEDICATED_UPGRADE_STEPS.filter(
  (step) => step.isOffline
).reduce((total, step) => total + step.estimateMinutes, 0)} minutes`

/** Which upgrade step is running, splitting the upgrade's duration evenly across its steps */
export function getUpgradeStepIndex({
  elapsedMs,
  durationMs,
  stepCount,
}: {
  elapsedMs: number
  durationMs: number
  stepCount: number
}): number {
  const stepMs = durationMs / stepCount
  return Math.min(stepCount - 1, Math.max(0, Math.floor(elapsedMs / stepMs)))
}
