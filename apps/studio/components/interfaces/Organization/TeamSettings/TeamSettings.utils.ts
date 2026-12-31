import {
  MEMBER_ROLE_LINE_HEIGHT,
  MEMBER_ROW_MIN_HEIGHT,
  type MfaFilter,
} from './MembersList.constants'
import {
  type OrganizationRole,
  type OrganizationRolesResponse,
} from '@/data/organization-members/organization-roles-query'
import type { OrganizationMember } from '@/data/organizations/organization-members-query'
import { PermissionsV2Data } from '@/data/permissions/permissions-query-v2'

export const hasMultipleOwners = (
  members: readonly OrganizationMember[] = [],
  roles: readonly OrganizationRole[] = []
) => {
  const membersWhoAreOwners = members.filter((member) => {
    const [memberRoleId] = member.role_ids ?? []
    const role = roles.find((role) => role.id === memberRoleId)
    return role?.name === 'Owner' && !member.invited_at
  })
  return membersWhoAreOwners.length > 1
}

/**
 * The API omits the None role from every member's `role_ids`, so an accepted member
 * with no role ids holds only the org-wide No-access role. Returns no ids while roles
 * load, or when the org's plan has no No-access role (Free and Pro).
 */
export const getMemberRoleIds = (
  member: Pick<OrganizationMember, 'role_ids'>,
  roles?: OrganizationRolesResponse
) => {
  if (member.role_ids.length > 0) return member.role_ids
  const noAccessRole = roles?.org_scoped_roles.find((role) => role.name === 'No-access')
  return noAccessRole ? [noAccessRole.id] : []
}

export function getOrgRole(
  data: PermissionsV2Data | undefined,
  slug?: string
): PermissionsV2Data['organizations'][number]['role'] | null {
  if (!data || !slug) return null
  return data.organizations.find((org) => org.slug === slug)?.role ?? null
}

/**
 * Only administrators and owners can assign/update roles;
 * the Owner role can only be assigned by another owner.
 */
export function getAssignableRoleIds(
  orgRole: PermissionsV2Data['organizations'][number]['role'] | null,
  orgScopedRoles: readonly { id: number; name: string }[]
): number[] {
  if (orgRole !== 'administrator' && orgRole !== 'owner') return []
  return orgScopedRoles
    .filter((role) => role.name !== 'Owner' || orgRole === 'owner')
    .map((role) => role.id)
}

/**
 * Whether the current user's org role can manage (invite/remove/reassign) a member
 * holding `targetRoleName`.
 * Same rule as assignment: administrators and owners can manage members,
 * but Owner role members can only be managed by another owner.
 */
export function canManageRole(
  orgRole: PermissionsV2Data['organizations'][number]['role'] | null,
  targetRoleName?: string
): boolean {
  if (orgRole !== 'administrator' && orgRole !== 'owner') return false
  if (!targetRoleName) return false
  return targetRoleName !== 'Owner' || orgRole === 'owner'
}

/** Each role renders on its own line, so members with several roles need taller rows */
export const getMemberRowHeight = (member: Pick<OrganizationMember, 'role_ids'>) =>
  Math.max(MEMBER_ROW_MIN_HEIGHT, (member.role_ids?.length ?? 0) * MEMBER_ROLE_LINE_HEIGHT)

/** Pending invites have no MFA status, so they only show when the filter is off */
export const matchesMfaFilter = (
  member: Pick<OrganizationMember, 'invited_id' | 'mfa_enabled'>,
  filter: MfaFilter
) => {
  if (filter === 'all') return true
  if (member.invited_id) return false
  return filter === 'enabled' ? member.mfa_enabled : !member.mfa_enabled
}

export const matchesOrgRole = (
  member: Pick<OrganizationMember, 'role_ids'>,
  roleIds: readonly number[],
  roles?: OrganizationRolesResponse
) => {
  if (roleIds.length === 0) return true
  const memberRoleIds = getMemberRoleIds(member, roles)
  if (memberRoleIds.some((id) => roleIds.includes(id))) return true

  // The filter lists organization roles, but project assignments have their own IDs.
  return (
    roles?.project_scoped_roles.some(
      (role) =>
        role.base_role_id !== null &&
        roleIds.includes(role.base_role_id) &&
        memberRoleIds.includes(role.id)
    ) ?? false
  )
}
