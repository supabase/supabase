import type { JSONValue } from 'ai'
import { z } from 'zod'

import type { ToolContract } from './types'
import type { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import { isOptInLevelAtLeast, lowerOptInLevel, optInLevelSchema } from '@/lib/ai/opt-in-level'

/**
 * Project names are customer-chosen free text, and no opt-in level says they are shared. They are
 * treated like logs: shared only when the organization has opted in to that level or above.
 */
export const PROJECT_NAMES_MIN_OPT_IN_LEVEL = 'schema_and_log'

/** How many projects to list per metric, largest first. */
export const TOP_PROJECTS_PER_METRIC = 5

const inputSchema = z.object({
  start: z
    .string()
    .datetime()
    .optional()
    .describe(
      'Start of the range as an ISO 8601 UTC timestamp. Omit it, with `end`, to use the current billing cycle.'
    ),
  end: z
    .string()
    .datetime()
    .optional()
    .describe(
      'End of the range as an ISO 8601 UTC timestamp. Omit it, with `start`, to use the current billing cycle.'
    ),
  projectRef: z
    .string()
    .regex(/^[a-z]{20}$/)
    .optional()
    .describe('Limit the numbers to one project. Omit it for the whole organization.'),
})

const projectUsageSchema = z.object({
  ref: z.string(),
  name: z.string(),
  /** This project's part of the metric's `usage`, in the same unit as `usage`. */
  usage: z.number(),
  /** This project's fraction of the metric's usage across all projects, from 0 to 1. */
  share: z.number(),
})

const metricSchema = z.object({
  /** The platform's metric id, such as `EGRESS` or `STORAGE_SIZE`. */
  metric: z.string(),
  usage: z.number(),
  /** Usage included in the plan, in the same unit as `usage`. `null` when the metric has none. */
  includedQuota: z.number().nullable(),
  /** Usage beyond `includedQuota`. `null` when there is no quota to compare to. */
  overage: z.number().nullable(),
  cost: z.number(),
  unitPrice: z.string(),
  isUnlimited: z.boolean(),
  isCapped: z.boolean(),
  isAvailableInPlan: z.boolean(),
  /** How many projects contributed. */
  projectCount: z.number(),
  /** The projects that used the most, largest first. Empty unless `projectBreakdown` is `included`. */
  projects: z.array(projectUsageSchema).default([]),
  /** Contributing projects beyond those listed in `projects`. */
  otherProjectCount: z.number().default(0),
})

/**
 * Whether per-project numbers are in the output:
 * - `included`: the organization's opt-in level allows sharing project names.
 * - `requires_opt_in`: they exist, but the organization's opt-in level is too low to share them.
 * - `not_applicable`: the numbers are already for a single project.
 */
const projectBreakdownSchema = z.enum(['included', 'requires_opt_in', 'not_applicable'])

export const outputSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    /** True when the spend cap is on, so usage past the quota is blocked, not billed. */
    spendCapEnabled: z.boolean(),
    range: z.object({ start: z.string().nullable(), end: z.string().nullable() }),
    projectRef: z.string().nullable(),
    projectBreakdown: projectBreakdownSchema.default('not_applicable'),
    /**
     * The opt-in level the numbers were read under. Replay shares project names only at the lower
     * of this and the organization's level now, so lowering the setting hides them from the model.
     */
    optInLevel: optInLevelSchema.default('disabled'),
    metrics: z.array(metricSchema),
    /** Metrics with no usage and no cost, left out to keep the output short. */
    omittedUnusedMetricCount: z.number(),
  }),
  z.object({ status: z.literal('no_billing_access'), message: z.string() }),
])

type Output = z.infer<typeof outputSchema>

export function toModelOutput(output: Output, optInLevel: AiOptInLevel): JSONValue {
  if (output.status !== 'ok') return output

  const level = lowerOptInLevel(output.optInLevel, optInLevel)
  if (isOptInLevelAtLeast(level, PROJECT_NAMES_MIN_OPT_IN_LEVEL)) return output

  return {
    ...output,
    projectBreakdown:
      output.projectBreakdown === 'not_applicable' ? 'not_applicable' : 'requires_opt_in',
    metrics: output.metrics.map((metric) => ({ ...metric, projects: [], otherProjectCount: 0 })),
  }
}

export const contract = {
  name: 'get_org_usage',
  description:
    "Read the organization's usage per billing metric for a date range, with each metric's included quota, overage and cost. When the organization's opt-in level allows it, each metric also lists the projects that used the most.",
  inputSchema,
  outputSchema,
  minOptInLevel: null,
  availability: {
    environments: new Set(['platform']),
    scopes: new Set(['org']),
  },
  needsApproval: false,
  promptGuidance: `- Call \`get_org_usage\` for questions about how much the organization has used. Use the date range and project filter from the page context unless the user asks for something else.
- Before reading usage against quota and overage, or explaining how a metric is billed, call \`load_knowledge\` with \`billing\`. Use \`search_docs\` for how a specific metric is billed.
- Report numbers as the tool returns them, in the unit of the metric. Never work out an invoice total: link the user to the billing page.
- When \`projectBreakdown\` is \`included\`, answer "which project" questions from each metric's \`projects\`: name the largest, give its usage and share, and say whether it is most of the metric or one of several. A project's cost is not reported, so describe its part of the usage and that metric's overage, not an invoice amount. Say where to look next: link the project at \`/project/<ref>/observability\` and name the report that fits the metric.
- When \`projectBreakdown\` is \`requires_opt_in\`, project names are not shared because of the organization's AI opt-in level. Say that, give the organization-wide numbers, and call \`update_opt_in_level\` with \`requiredLevel\` \`schema_and_log\` so the user can choose to allow it. Do not ask again in this chat after they skip it.`,
  toModelOutput,
} as const satisfies ToolContract
