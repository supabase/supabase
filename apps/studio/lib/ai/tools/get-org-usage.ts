import { z } from 'zod'

import type { ToolContract } from './types'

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
  /** How many projects contributed. The projects themselves are never shown. */
  projectCount: z.number(),
})

export const outputSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    /** True when the spend cap is on, so usage past the quota is blocked, not billed. */
    spendCapEnabled: z.boolean(),
    range: z.object({ start: z.string().nullable(), end: z.string().nullable() }),
    projectRef: z.string().nullable(),
    metrics: z.array(metricSchema),
    /** Metrics with no usage and no cost, left out to keep the output short. */
    omittedUnusedMetricCount: z.number(),
  }),
  z.object({ status: z.literal('no_billing_access'), message: z.string() }),
])

export const contract = {
  name: 'get_org_usage',
  description:
    "Read the organization's usage per billing metric for a date range, with each metric's included quota, overage and cost. Returns aggregates only: no project names or per-project breakdown.",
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
- Report numbers as the tool returns them, in the unit of the metric. Never work out an invoice total: link the user to the billing page.`,
  toModelOutput: (output: z.infer<typeof outputSchema>) => output,
} as const satisfies ToolContract
