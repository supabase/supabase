import { useMemo } from 'react'

import { useEnabledIdentityProviders } from '@/hooks/misc/useEnabledIdentityProviders'
import { matchesExternalIdentityProvider } from '@/lib/external-identity-providers'

/** Enabled providers that can be connected from account settings and aren't linked yet. */
export function useUnlinkedExternalProviders(identities: { provider: string }[]) {
  const enabledProviders = useEnabledIdentityProviders()
  return useMemo(
    () =>
      enabledProviders.filter(
        (provider) =>
          provider.showInAccountPreferences &&
          !identities.some((identity) =>
            matchesExternalIdentityProvider(identity.provider, provider)
          )
      ),
    [enabledProviders, identities]
  )
}
