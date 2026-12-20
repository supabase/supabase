import { capitalize } from 'lodash'

import {
  isOAuthRoleValidationError,
  OAuthScope,
  OAuthScopeValidationResult,
} from '@/data/oauth-apps/types'
import { OrgProject } from '@/data/projects/org-projects-infinite-query'

const DATABASE_TOKEN_ACCESS = 'database_token_access'

export function groupScopesByLevel(scopes: readonly string[]) {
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
  scopes: readonly string[]
  previousScopes: readonly string[]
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

export const getPermissionsWithLevel = (scopes: readonly string[]) => {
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
): readonly OAuthScopeValidationProjectFailure[] {
  if (!failure) return []
  return failure.scope_target === 'projects' ? failure.failures : []
}

export function getPreselectedProjectRefs({
  projectRefs,
  liveProjects,
}: {
  projectRefs: readonly string[] | undefined
  liveProjects: readonly Pick<OrgProject, 'ref'>[]
}): string[] {
  const liveRefs = new Set(liveProjects.map((project) => project.ref))
  const candidates = projectRefs?.length ? projectRefs : []
  return candidates.filter((ref) => liveRefs.has(ref))
}

/**
 * The refs to fetch up front so they can be validated and preselected. Refs approved on an earlier
 * attempt take precedence over the existing grant and the `projectRef` param.
 */
export function getInitialProjectRefs({
  isProjectScopingModeEnabled,
  approvedProjectRefs,
  existingGrantProjectRefs,
  projectRef,
}: {
  isProjectScopingModeEnabled: boolean
  approvedProjectRefs: readonly string[] | undefined
  existingGrantProjectRefs: readonly string[] | null | undefined
  projectRef: string | undefined
}): string[] {
  if (!isProjectScopingModeEnabled) return []
  if (approvedProjectRefs) return Array.from(new Set(approvedProjectRefs))

  const refs = new Set(existingGrantProjectRefs ?? [])
  if (projectRef) refs.add(projectRef)
  return Array.from(refs)
}

export type InitialProjectSelection =
  | { type: 'pending' }
  | { type: 'all-projects' }
  | { type: 'projects'; refs: string[] }

/**
 * Decides what the project picker starts with: every project, or a set of preselected refs.
 * Returns `pending` while the initial refs are still being resolved against live projects.
 */
export function getInitialProjectSelection({
  existingGrant,
  approvedOrganizationSlug,
  approvedProjectRefs,
  projectRef,
  databaseAccess,
  isProjectScopingModeEnabled,
  hasInitialRefs,
  initialProjects,
  maxSelected,
}: {
  existingGrant: { project_refs: readonly string[] | null } | null
  approvedOrganizationSlug: string | undefined
  approvedProjectRefs: readonly string[] | undefined
  projectRef: string | undefined
  databaseAccess: unknown
  isProjectScopingModeEnabled: boolean
  hasInitialRefs: boolean
  initialProjects: readonly Pick<OrgProject, 'ref' | 'status'>[] | undefined
  maxSelected: number
}): InitialProjectSelection {
  const hasAllProjectsGrant = existingGrant !== null && !existingGrant?.project_refs?.length
  if (!hasAllProjectsGrant && hasInitialRefs && !initialProjects) return { type: 'pending' }

  if (hasAllProjectsGrant && isProjectScopingModeEnabled && !databaseAccess) {
    return { type: 'all-projects' }
  }

  // For already-approved apps that the user navigates back to after a redirect error
  if (
    !databaseAccess &&
    ((approvedOrganizationSlug && approvedProjectRefs == null) || approvedProjectRefs?.length === 0)
  ) {
    return { type: 'all-projects' }
  }

  let projectRefs: readonly string[] = projectRef !== undefined ? [projectRef] : []
  if (existingGrant?.project_refs) projectRefs = existingGrant.project_refs
  if (approvedProjectRefs) projectRefs = approvedProjectRefs

  const refs = getPreselectedProjectRefs({ projectRefs, liveProjects: initialProjects ?? [] })
  return { type: 'projects', refs: refs.slice(0, maxSelected) }
}

/**
 * A role validation error from the preflight check only blocks authorization when it applies to
 * what's being granted. With specific projects selected, per-project failures are handled in the
 * picker instead.
 */
export function getPreflightRoleError({
  preflightError,
  usesSelectedProjects,
}: {
  preflightError: unknown
  usesSelectedProjects: boolean
}) {
  if (!isOAuthRoleValidationError(preflightError)) return null
  if (usesSelectedProjects && preflightError.validation.scope_target === 'projects') return null
  return preflightError
}

export function getAuthorizeActionState({
  appName,
  allowPartialGrants,
  roleFailureScopeTarget,
  flaggedRefCount,
  usesSelectedProjects,
  hasNoSelection,
  hasPreflightRoleError,
  hasApprovedPartialGrant,
  isBlockedOnProjects,
  hasBlockedProjects,
  isCheckingReadiness,
  hasReadinessError,
  isSubmitting,
}: {
  appName: string
  allowPartialGrants: boolean | undefined
  roleFailureScopeTarget: OAuthScopeValidationResult['scope_target'] | undefined
  flaggedRefCount: number
  usesSelectedProjects: boolean
  hasNoSelection: boolean
  hasPreflightRoleError: boolean
  hasApprovedPartialGrant: boolean
  isBlockedOnProjects: boolean
  hasBlockedProjects: boolean
  isCheckingReadiness: boolean
  hasReadinessError: boolean
  isSubmitting: boolean
}) {
  const hasRoleFailure =
    roleFailureScopeTarget === 'projects' || roleFailureScopeTarget === 'all_projects'

  // The primary action turns into "Deselect N projects" when the role can't cover some of them
  const shouldDeselectFlagged = hasRoleFailure && !allowPartialGrants && flaggedRefCount > 0

  const needsOrganizationRole =
    !usesSelectedProjects && !allowPartialGrants && roleFailureScopeTarget === 'all_projects'
  const cannotGrantRequestedAccess =
    needsOrganizationRole || (hasPreflightRoleError && !hasApprovedPartialGrant)

  const cannotSubmit =
    hasNoSelection ||
    isBlockedOnProjects ||
    cannotGrantRequestedAccess ||
    (hasRoleFailure && !!allowPartialGrants && !hasApprovedPartialGrant) ||
    hasBlockedProjects ||
    isCheckingReadiness ||
    hasReadinessError

  return {
    shouldDeselectFlagged,
    cannotGrantRequestedAccess,
    cannotSubmit,
    primaryActionLabel: shouldDeselectFlagged
      ? `Deselect ${flaggedRefCount} ${flaggedRefCount === 1 ? 'project' : 'projects'}`
      : `Authorize ${appName}`,
    primaryActionVariant:
      shouldDeselectFlagged || isSubmitting ? ('default' as const) : ('primary' as const),
  }
}
