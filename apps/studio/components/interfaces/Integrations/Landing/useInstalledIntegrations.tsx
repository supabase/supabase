import { PermissionAction } from '@supabase/shared-types/out/constants';
import { useMemo } from 'react';



import { hasMatchingWrapper, hasRequiredExtensions, isOAuthInstalled, isStripeSyncEngineInstalled, useProjectOAuthIntegrationData } from './Landing.utils';
import { useAvailableIntegrations } from './useAvailableIntegrations';
import { isOneSignalInstalled } from '@/components/interfaces/Integrations/OneSignal/OneSignal.utils';
import { isPostHogInstalled } from '@/components/interfaces/Integrations/PostHog/PostHog.utils';
import { isSentryInstalled } from '@/components/interfaces/Integrations/Sentry/Sentry.utils';
import { useDatabaseExtensionsQuery } from '@/data/database-extensions/database-extensions-query';
import { useSchemasQuery } from '@/data/database/schemas-query';
import { useFDWsQuery } from '@/data/fdw/fdws-query';
import { useVaultSecretsQuery } from '@/data/vault/vault-secrets-query';
import { useAsyncCheckPermissions } from '@/hooks/misc/useCheckPermissions';
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization';
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject';
import { EMPTY_ARR } from '@/lib/void';


export const useInstalledIntegrations = () => {
  const { data: project } = useSelectedProjectQuery()
  const { data: org } = useSelectedOrganizationQuery()

  const { can: canReadOAuthApps } = useAsyncCheckPermissions(
    PermissionAction.READ,
    'oauth_apps',
    undefined,
    {
      organizationSlug: org?.slug,
      projectRef: null,
    }
  )

  const {
    data: allIntegrations = EMPTY_ARR,
    error: availableIntegrationsError,
    isPending: isAvailableIntegrationsLoading,
    isSuccess: isSuccessAvailableIntegrations,
    isError: isErrorAvailableIntegrations,
  } = useAvailableIntegrations()

  const hasOAuthIntegration = useMemo(() => {
    return allIntegrations.some((integration) => integration.type === 'oauth')
  }, [allIntegrations])

  const {
    data: oauthData,
    error: oauthDataError,
    isError: isErrorOAuthData,
    isLoading: isOAuthDataLoading,
    isSuccess: isSuccessOAuthData,
  } = useProjectOAuthIntegrationData(project?.ref, { enabled: hasOAuthIntegration })

  const {
    data: wrappers = EMPTY_ARR,
    error: fdwError,
    isError: isErrorFDWs,
    isPending: isFDWLoading,
    isSuccess: isSuccessFDWs,
  } = useFDWsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const {
    data: extensions = EMPTY_ARR,
    error: extensionsError,
    isError: isErrorExtensions,
    isPending: isExtensionsLoading,
    isSuccess: isSuccessExtensions,
  } = useDatabaseExtensionsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  const {
    data: schemas = EMPTY_ARR,
    error: schemasError,
    isError: isErrorSchemas,
    isPending: isSchemasLoading,
    isSuccess: isSuccessSchemas,
  } = useSchemasQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  // Errors are deliberately not surfaced: the query fails when the supabase_vault extension isn't
  // installed, and that should only hide PostHog's installed state, not the whole list.
  const { data: vaultSecrets = EMPTY_ARR, isPending: isVaultSecretsLoading } = useVaultSecretsQuery(
    {
      projectRef: project?.ref,
      connectionString: project?.connectionString,
    }
  )

  const isHooksEnabled =
    !!extensions.find((ext) => ext.name === 'pg_net')?.installed_version &&
    schemas.some((schema) => schema.name === 'supabase_functions')

  const installedIntegrations = useMemo(() => {
    return allIntegrations
      .filter((integration) => {
        if (integration.id === 'webhooks') return isHooksEnabled
        if (integration.id === 'data_api') return true
        // Availability is already gated by the org allow-list in `useAvailableIntegrations`, and
        // whether Warehouse is set up on this project is handled inside its tabs, following the same split
        // Data API uses.
        if (integration.id === 'warehouse') return true
        if (integration.id === 'posthog') return isPostHogInstalled(vaultSecrets)
        if (integration.id === 'sentry') return isSentryInstalled(vaultSecrets)
        if (integration.id === 'onesignal') return isOneSignalInstalled(vaultSecrets)
        if (integration.id === 'stripe_sync_engine') {
          return isStripeSyncEngineInstalled(schemas)
        }
        if (integration.type === 'wrapper') {
          return hasMatchingWrapper({ meta: integration.meta, wrappers })
        }
        if (integration.type === 'postgres_extension') {
          return hasRequiredExtensions({ integration, extensions })
        }
        if (integration.type === 'oauth') {
          return isOAuthInstalled({
            integration,
            projectData: oauthData,
          })
        }
        return false
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [allIntegrations, wrappers, extensions, schemas, vaultSecrets, isHooksEnabled, oauthData])

  const error =
    fdwError ||
    extensionsError ||
    schemasError ||
    availableIntegrationsError ||
    (canReadOAuthApps && hasOAuthIntegration ? oauthDataError : null)
  const isLoading =
    isSchemasLoading ||
    isFDWLoading ||
    isExtensionsLoading ||
    isAvailableIntegrationsLoading ||
    isVaultSecretsLoading ||
    (hasOAuthIntegration && canReadOAuthApps && isOAuthDataLoading)
  const isError =
    isErrorFDWs ||
    isErrorExtensions ||
    isErrorSchemas ||
    isErrorAvailableIntegrations ||
    (hasOAuthIntegration && canReadOAuthApps && isErrorOAuthData)
  const isSuccess =
    isSuccessFDWs &&
    isSuccessExtensions &&
    isSuccessSchemas &&
    isSuccessAvailableIntegrations &&
    (!hasOAuthIntegration || !canReadOAuthApps || isSuccessOAuthData)

  return {
    // show all integrations at once instead of showing partial results
    installedIntegrations: isLoading ? EMPTY_ARR : installedIntegrations,
    error,
    isError,
    isLoading,
    isSuccess,
  }
}
