import { capitalize } from 'lodash'

import type { OAuthAppsAuthorizeRequestData } from '@/data/oauth-apps/oauth-apps-authorize-request-query'
import type { OAuthAppsPreflightValidationData } from '@/data/oauth-apps/oauth-apps-preflight-validation-query'
import { OAuthScope, OAuthScopeValidationResult } from '@/data/oauth-apps/types'
import { OrgProject } from '@/data/projects/org-projects-infinite-query'

const DATABASE_TOKEN_ACCESS = 'database_token_access'

export function groupScopesByLevel(scopes: string[]) {
  const read = new Set<string>()
  const write = new Set<string>()
  const readWrite = new Set<string>()

  for (const scope of scopes) {
    const [permission, level] = scope.split(':')
    if (level === 'read' || (permission === DATABASE_TOKEN_ACCESS && level === 'write')) {
      read.add(permission)
    }
    if (level === 'write') {
      write.add(permission)
    }
  }

  for (const permission of write) {
    if (read.has(permission)) {
      readWrite.add(permission)
      write.delete(permission)
      read.delete(permission)
    }
  }

  return {
    ['read-write']: Array.from(readWrite),
    ['write']: Array.from(write),
    ['read']: Array.from(read),
  }
}

export function formatPermissionName(name: string) {
  if (name === 'database') return 'Database management'
  if (name === DATABASE_TOKEN_ACCESS) return 'Database token access'
  return name
    .split('_')
    .map((part) => capitalize(part))
    .join(' ')
}

export type ScopeGroupLevel = 'read' | 'write' | 'read-write'

type ScopeGroup = {
  'read-write': string[]
  write: string[]
  read: string[]
}

export type DiffScopePermission = {
  permission: string
  previousLevel: ScopeGroupLevel | undefined
}

type DiffScopeGroup = {
  'read-write': DiffScopePermission[]
  write: DiffScopePermission[]
  read: DiffScopePermission[]
  removed: DiffScopePermission[]
}

type ScopePermission =
  | (OAuthScope extends `${infer Permission}:${string}` ? Permission : never)
  | typeof DATABASE_TOKEN_ACCESS
type ScopeLevel = OAuthScope extends `${string}:${infer Level}` ? Level : never

export const getDiffBetweenScopes = ({
  scopes,
  previousScopes,
}: {
  scopes: string[]
  previousScopes: string[]
}) => {
  const unchanged: ScopeGroup = { 'read-write': [], write: [], read: [] }
  const changed: DiffScopeGroup = { 'read-write': [], write: [], read: [], removed: [] }

  const permissionsWithLevel = getPermissionsWithLevel(scopes)
  const previousPermissionsWithLevel = getPermissionsWithLevel(previousScopes)

  const permissionsKeys = Object.keys(permissionsWithLevel) as ScopePermission[]
  for (const permission of permissionsKeys) {
    // New permission
    if (!previousPermissionsWithLevel[permission]) {
      changed[permissionsWithLevel[permission]!].push({ permission, previousLevel: undefined })
      continue
    }

    // Updated permission
    if (permissionsWithLevel[permission] !== previousPermissionsWithLevel[permission]) {
      changed[permissionsWithLevel[permission]!].push({
        permission,
        previousLevel: previousPermissionsWithLevel[permission],
      })
      continue
    }

    // Unchanged permission
    unchanged[permissionsWithLevel[permission]].push(permission)
  }

  // Now detect removed permissions
  const previousPermissionsKeys = Object.keys(previousPermissionsWithLevel) as ScopePermission[]
  for (const permission of previousPermissionsKeys) {
    if (permissionsWithLevel[permission] == null) {
      changed.removed.push({
        permission,
        previousLevel: previousPermissionsWithLevel[permission],
      })
    }
  }

  return { unchanged, changed }
}

export const getPermissionsWithLevel = (scopes: string[]) => {
  const scopesWithLevel: Partial<Record<ScopePermission, ScopeGroupLevel>> = {}

  for (const scope of scopes) {
    const [permission, level] = extractPermissionAndLevelFromScope(scope)

    if (permission === DATABASE_TOKEN_ACCESS && level === 'write') {
      scopesWithLevel[permission] = 'read-write'
      continue
    }

    if (!scopesWithLevel[permission]) {
      scopesWithLevel[permission] = level
    }
    if (scopesWithLevel[permission] === 'read-write') {
      continue
    }
    if (scopesWithLevel[permission] === 'read' && level === 'write') {
      scopesWithLevel[permission] = 'read-write'
      continue
    }

    if (scopesWithLevel[permission] === 'write' && level === 'read') {
      scopesWithLevel[permission] = 'read-write'
      continue
    }
  }

  return scopesWithLevel
}

export const extractPermissionAndLevelFromScope = (
  scope: string
): [ScopePermission, ScopeLevel] => {
  const [permission, level] = scope.split(':')
  return [permission as ScopePermission, level as ScopeLevel]
}

type OAuthScopeValidationProjectFailure = Extract<
  OAuthScopeValidationResult,
  { scope_target: 'projects' }
>['failures'][number]

export function getFailedProjects(
  failure: OAuthScopeValidationResult | null | undefined
): OAuthScopeValidationProjectFailure[] {
  if (!failure) return []
  return failure.scope_target === 'projects' ? failure.failures : []
}

export function getPreselectedProjectRefs({
  projectRefs,
  liveProjects,
}: {
  projectRefs: string[] | undefined
  liveProjects: Pick<OrgProject, 'ref'>[]
}): string[] {
  const liveRefs = new Set(liveProjects.map((project) => project.ref))
  const candidates = projectRefs?.length ? projectRefs : []
  return candidates.filter((ref) => liveRefs.has(ref))
}

export type EffectiveAppSettings = {
  grantKind: OAuthAppsAuthorizeRequestData['grant_kind'] | undefined
  isProjectScopingModeEnabled: boolean
  allowPartialGrants: boolean
}

/**
 * The authorization request carries the app's own settings. Outside the scoped OAuth rollout the
 * server approves the app as organization-bound with project scoping and partial grants off, and
 * reports that in the preflight response. A server that predates the field, or a preflight that
 * hasn't resolved or failed, leaves us on the app's own settings.
 */
export function getEffectiveAppSettings({
  request,
  preflight,
}: {
  request:
    | Pick<
        OAuthAppsAuthorizeRequestData,
        'grant_kind' | 'project_scoping_mode' | 'allow_partial_grants'
      >
    | null
    | undefined
  preflight: Partial<Pick<OAuthAppsPreflightValidationData, 'effective_app_settings'>> | undefined
}): EffectiveAppSettings {
  const settings = preflight?.effective_app_settings ?? request
  return {
    grantKind: settings?.grant_kind,
    isProjectScopingModeEnabled: settings?.project_scoping_mode === true,
    allowPartialGrants: settings?.allow_partial_grants === true,
  }
}
