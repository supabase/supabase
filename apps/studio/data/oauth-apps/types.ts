import { OAuthAppsAuthorizeRequestData } from './oauth-apps-authorize-request-query'

export type OAuthScope = NonNullable<OAuthAppsAuthorizeRequestData['scopes']>[number]

export type OAuthValidationRole = {
  name: 'owner' | 'administrator' | 'developer' | 'read-only' | 'no-access'
}

export type OAuthScopeValidationResult =
  | {
      scope_target: 'organization'
      role: OAuthValidationRole
    }
  | {
      scope_target: 'all_projects'
      role: OAuthValidationRole
      failed_scopes: readonly string[]
    }
  | {
      scope_target: 'projects'
      failures: ReadonlyArray<{
        ref: string
        role: OAuthValidationRole
        failed_scopes: readonly string[]
      }>
    }

type OAuthAppsAuthorizeRoleValidationFailure = {
  status: 'error'
  error_code: 'role_validation_failed'
  message: string
  validation: OAuthScopeValidationResult
}

// fetch rejects with a OAuthRoleValidationException
export function isOAuthRoleValidationError(
  err: unknown
): err is OAuthAppsAuthorizeRoleValidationFailure {
  return (
    typeof err === 'object' &&
    err !== null &&
    'error_code' in err &&
    err.error_code === 'role_validation_failed'
  )
}

export const DATABASE_TOKEN_ACCESS_PERMISSION = 'database_token_access'

export function getOAuthDatabaseTokenAccess(scopes: readonly string[] | undefined) {
  if (scopes?.includes(`${DATABASE_TOKEN_ACCESS_PERMISSION}:write`)) return 'write'
  if (scopes?.includes(`${DATABASE_TOKEN_ACCESS_PERMISSION}:read`)) return 'read'
}
