import { FeatureFlagContext, type FeatureFlagContextType } from 'common'
import type { ReactNode } from 'react'

type ConfigCatFlags = FeatureFlagContextType['configcat']

/** Supplies ConfigCat flag values to the components under test. PostHog flags stay empty. */
export const MockFeatureFlags = ({
  flags,
  children,
}: {
  flags: ConfigCatFlags
  children: ReactNode
}) => (
  <FeatureFlagContext.Provider value={{ configcat: flags, posthog: {}, hasLoaded: true }}>
    {children}
  </FeatureFlagContext.Provider>
)
