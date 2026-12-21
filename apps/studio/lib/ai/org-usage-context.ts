import { z } from 'zod'

/**
 * What the organization Usage page is showing, so "this month" or "this project" in a
 * question resolves to the user's actual selection. Advisory page context: validated
 * strictly because it ends up in a model message, and dropped rather than rejected when
 * invalid so it can never block a chat.
 */
export const orgUsageContextSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  currentBillingCycleSelected: z.boolean().optional(),
  projectRef: z
    .string()
    .regex(/^[a-z]{20}$/)
    .optional(),
})

export type OrgUsageContext = z.infer<typeof orgUsageContextSchema>
