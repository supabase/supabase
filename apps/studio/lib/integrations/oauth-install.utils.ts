import type { MarketplaceListing } from 'common/marketplace-client'

import type { APIKey } from '@/data/api-keys/api-keys-query'
import type { ProjectAuthConfigData } from '@/data/auth/auth-config-query'
import type { AuthorizedApp } from '@/data/oauth/authorized-apps-query'
import type { IntegrationStatus } from '@/data/partners/integration-status-query'
import type { ProjectSecret } from '@/data/secrets/secrets-query'

type InstallIdentificationMethod = NonNullable<
  MarketplaceListing['installation_identification_method']
>

/** The fields of a marketplace integration that say how to tell whether it's installed. */
export type OAuthInstallIdentifiers = {
  id: string
  oauthAppId?: string
  installIdentificationMethod?: InstallIdentificationMethod
  secretKeyPrefix?: string
  edgeFunctionSecretName?: string
}

/**
 * The project and organization state that install detection reads. Only the fields it matches on,
 * so the Assistant's server tool can drop secret values and the rest of the auth config before
 * running it. The dashboard passes its fuller query data, which is assignable to this.
 */
export type OAuthInstallSignals = {
  apiKeys: readonly { type?: APIKey['type']; name: string }[]
  edgeFunctionSecrets: readonly Pick<ProjectSecret, 'name'>[]
  authConfig: Pick<ProjectAuthConfigData, 'SMTP_HOST'> | null
  partnerIntegrations: readonly Pick<IntegrationStatus, 'listing_slug' | 'status'>[]
  oauthApps: readonly { app_id?: AuthorizedApp['app_id'] }[]
}

const isPartnerIntegrationReady = (
  signals: OAuthInstallSignals,
  integration: OAuthInstallIdentifiers
) => {
  return signals.partnerIntegrations.some(
    (i) => i.listing_slug === integration.id && i.status === 'ready'
  )
}

const isOAuthAppAuthorized = (
  signals: OAuthInstallSignals,
  integration: OAuthInstallIdentifiers
) => {
  return (
    !!integration.oauthAppId &&
    signals.oauthApps.some((app) => app.app_id === integration.oauthAppId)
  )
}

const isSecretKeyPrefixPresent = (signals: OAuthInstallSignals, prefix?: string) => {
  if (!prefix) return false
  return signals.apiKeys.some((key) => key.type === 'secret' && key.name.startsWith(prefix))
}

const isEdgeFunctionSecretPresent = (signals: OAuthInstallSignals, secretName?: string) => {
  if (!secretName) return false
  return signals.edgeFunctionSecrets.some((secret) => secret.name === secretName)
}

/**
 * Whether a marketplace OAuth integration is installed on the project. Shared by the dashboard's
 * integrations pages and the Assistant, so both report the same answer.
 */
export const isOAuthInstalled = ({
  integration,
  projectData,
}: {
  integration: OAuthInstallIdentifiers
  projectData: OAuthInstallSignals
}) => {
  // Special-case logic for in-development integrations
  if (integration.id === 'resend') {
    return (
      projectData.authConfig?.SMTP_HOST === 'smtp.resend.com' &&
      // Keying off of OAuth App instead of integration status lets us show the integration as
      // installed for partner-initiated connections, without degrading the experience for
      // marketplace-initiated installations.
      isOAuthAppAuthorized(projectData, integration)
    )
  }

  if (integration.id === 'grafana' || integration.id === 'grafana-cloud') {
    // Grafana is not yet sending integration status, so just use presence of API key.
    return (
      isOAuthAppAuthorized(projectData, integration) ||
      isSecretKeyPrefixPresent(projectData, 'grafana_cloud_integration_')
    )
  }

  if (integration.id === 'aikido') {
    return isOAuthAppAuthorized(projectData, integration)
  }

  if (integration.id === 'doppler') {
    return (
      isOAuthAppAuthorized(projectData, integration) ||
      isEdgeFunctionSecretPresent(projectData, 'DOPPLER_CONFIG') ||
      isPartnerIntegrationReady(projectData, integration)
    )
  }

  // Fallback logic for generic OAuth integrations.
  if (integration.installIdentificationMethod === 'integration_status') {
    return isPartnerIntegrationReady(projectData, integration)
  }

  if (integration.installIdentificationMethod === 'oauth_authorization') {
    return isOAuthAppAuthorized(projectData, integration)
  }

  // Special-case logic that is still encoded as database fields, consider removing.
  if (integration.installIdentificationMethod === 'secret_key_prefix') {
    return isSecretKeyPrefixPresent(projectData, integration.secretKeyPrefix)
  }

  if (integration.installIdentificationMethod === 'edge_function_secret_name') {
    return isEdgeFunctionSecretPresent(projectData, integration.edgeFunctionSecretName)
  }

  return false
}
