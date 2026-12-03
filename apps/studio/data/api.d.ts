import type { OAuthDatabaseAccessReadiness } from './oauth-apps/oauth-apps-database-access-readiness-query'
import type { OAuthCompatiblePaths } from './oauth/api-types'
import type { UsageCatalogResponse } from './usage-insights/usage-insights.types'

// Import resource schemas directly from 'api-types'.
export type * from 'api-types'

// CTRL-2277: Remove this path when the readiness endpoint is in the generated types.
type ReadinessPath =
  '/platform/organizations/{slug}/oauth/authorizations/{id}/projects/{ref}/database-access'

type ReadinessOperation = {
  get: {
    parameters: { path: { slug: string; id: string; ref: string } }
    responses: {
      200: { content: { 'application/json': OAuthDatabaseAccessReadiness } }
      default: { content: { 'application/json': unknown } }
    }
  }
  put?: never
  post?: never
  delete?: never
  options?: never
  head?: never
  patch?: never
  trace?: never
}

// TODO(usage-insights): Remove this path when `/v2/usage/catalog` is in the generated production types.
type UsageCatalogPath = '/v2/usage/catalog'

type UsageCatalogOperation = {
  get: {
    parameters: { query?: never; header?: never; path?: never; cookie?: never }
    responses: {
      200: { content: { 'application/json': UsageCatalogResponse } }
    }
  }
  put?: never
  post?: never
  delete?: never
  options?: never
  head?: never
  patch?: never
  trace?: never
}

export type paths = {
  [
    Path in keyof OAuthCompatiblePaths | ReadinessPath | UsageCatalogPath
  ]: Path extends keyof OAuthCompatiblePaths
    ? OAuthCompatiblePaths[Path]
    : Path extends ReadinessPath
      ? ReadinessOperation
      : UsageCatalogOperation
}
