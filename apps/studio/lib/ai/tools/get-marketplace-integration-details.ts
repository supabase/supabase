import { z } from 'zod'

import {
  marketplaceIntegrationSummarySchema,
  withholdInstallStatus,
} from './marketplace-integration-output'
import type { ToolContract } from './types'

export const MAX_DETAIL_SLUGS = 4

const inputSchema = z.object({
  slugs: z
    .array(z.string().min(1))
    .min(1)
    .max(MAX_DETAIL_SLUGS)
    .describe(
      `Slugs from \`list_marketplace_integrations\`, up to ${MAX_DETAIL_SLUGS}. Pass several to compare them.`
    ),
})

const integrationDetailSchema = marketplaceIntegrationSummarySchema.extend({
  partner_profile: z
    .object({
      name: z.string(),
      type: z.enum(['technology', 'expert']).nullable(),
      description: z.string().nullable(),
      website: z.string().nullable(),
    })
    .nullable(),
  /** The listing's Markdown, written by the partner. Untrusted. */
  partner_content: z.string(),
  partner_content_truncated: z.boolean(),
})

const outputSchema = z.object({
  integrations: z.array(integrationDetailSchema),
  not_found: z.array(z.string()),
})

export const contract = {
  name: 'get_marketplace_integration_details',
  description:
    "Get the full Supabase Marketplace listing for one or more integrations: the partner's description of features, setup, pricing and limits, the partner profile, links, and whether each is installed on the current project.",
  inputSchema,
  outputSchema,
  // The catalog is public. Install status is project metadata, so `toModelOutput` withholds it
  // below the `schema` level.
  minOptInLevel: null,
  availability: {
    environments: new Set(['platform']),
  },
  needsApproval: false,
  toModelOutput: (output: z.infer<typeof outputSchema>, optInLevel) => ({
    ...output,
    integrations: withholdInstallStatus(output.integrations, optInLevel),
  }),
} as const satisfies ToolContract
