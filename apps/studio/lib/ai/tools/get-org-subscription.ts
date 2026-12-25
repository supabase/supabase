import { z } from 'zod'

import type { ToolContract } from './types'

const inputSchema = z.object({})

export const outputSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    plan: z.object({ id: z.string(), name: z.string() }),
    billingCycle: z.object({ start: z.string(), end: z.string() }),
    nextInvoiceAt: z.string(),
    /** True when the spend cap is on, so usage past the quota is blocked, not billed. */
    spendCapEnabled: z.boolean(),
    billedThroughPartner: z.boolean(),
    /** Names of the organization-level add-ons. Project add-ons are left out. */
    addOnNames: z.array(z.string()),
  }),
  z.object({ status: z.literal('no_billing_access'), message: z.string() }),
])

export const contract = {
  name: 'get_org_subscription',
  description:
    "Read the organization's plan, current billing cycle dates, whether the spend cap is on, and its organization-level add-ons. Use it to tell which plan's quotas apply and which dates the billing cycle covers.",
  inputSchema,
  outputSchema,
  minOptInLevel: null,
  availability: {
    environments: new Set(['platform']),
    scopes: new Set(['org']),
  },
  needsApproval: false,
  toModelOutput: (output: z.infer<typeof outputSchema>) => output,
} as const satisfies ToolContract
