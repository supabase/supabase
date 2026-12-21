import type { ProjectUpgradeEligibilityWarning } from './project-upgrade-eligibility-query'

// The server decides whether an upgrade crosses a collation lineage boundary; Studio
// only reads the resulting warning.
export const isCollationLineageCrossed = (
  warnings: readonly ProjectUpgradeEligibilityWarning[] | undefined
): boolean => (warnings ?? []).some((warning) => warning.type === 'collation_reindex_required')
