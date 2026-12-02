import { useFeatureFlags, useFlag } from 'common'

/**
 * Gate for the usage insights revamp (new usage summary, invoice details and meter pages).
 * `isLoading` is true until ConfigCat flags have loaded, so pages can avoid flashing their
 * "not found" state before the flag resolves.
 */
export function useUsageInsightsRevamped() {
  const { hasLoaded } = useFeatureFlags()
  const isEnabled = useFlag('usageInsightsRevamped')
  return { isEnabled: Boolean(isEnabled), isLoading: !hasLoaded }
}
