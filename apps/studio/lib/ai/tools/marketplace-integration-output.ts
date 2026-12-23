import { z } from 'zod'

import type { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import { isOptInLevelAtLeast } from '@/lib/ai/opt-in-level'

/**
 * Whether an integration is installed on the current project. `unknown` when Studio can't tell:
 * the org hasn't opted in to sharing project metadata, the user can't read something detection
 * needs, a request failed, or the listing is a foreign data wrapper (detected from the database).
 */
export const installStatusSchema = z.enum(['installed', 'not_installed', 'unknown'])
export type InstallStatus = z.infer<typeof installStatusSchema>

export const marketplaceIntegrationSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
  summary: z.string(),
  partner: z.string(),
  built_by: z.string(),
  categories: z.array(z.string()),
  featured: z.boolean(),
  kind: z.enum(['partner_app', 'foreign_data_wrapper']),
  install_status: installStatusSchema,
  dashboard_url: z.string().nullable(),
  docs_url: z.string().nullable(),
  website_url: z.string().nullable(),
})
export type MarketplaceIntegrationSummary = z.infer<typeof marketplaceIntegrationSummarySchema>

/** Install status describes the project's configuration, so it needs the `schema` opt-in level. */
export const INSTALL_STATUS_MIN_OPT_IN_LEVEL: AiOptInLevel = 'schema'

export function canShareInstallStatus(optInLevel: AiOptInLevel) {
  return isOptInLevelAtLeast(optInLevel, INSTALL_STATUS_MIN_OPT_IN_LEVEL)
}

/**
 * Hides install status below the opt-in level that allows it. The catalog itself is public, so
 * everything else passes through. Safe to run on its own result.
 */
export function withholdInstallStatus<T extends { install_status: InstallStatus }>(
  integrations: readonly T[],
  optInLevel: AiOptInLevel
): T[] {
  if (canShareInstallStatus(optInLevel)) return [...integrations]
  return integrations.map((integration) => ({ ...integration, install_status: 'unknown' }))
}
