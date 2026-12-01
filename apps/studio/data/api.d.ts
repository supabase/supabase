/**
 * Studio API paths include temporary OAuth scope and replication response rollout compatibility.
 * Import resource schemas directly from 'api-types'.
 */
export type * from 'api-types'

export type { OAuthCompatiblePaths as paths } from './oauth/api-types'
