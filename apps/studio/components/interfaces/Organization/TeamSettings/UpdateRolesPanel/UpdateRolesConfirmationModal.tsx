import { useQueryClient } from '@tanstack/react-query'
import { useParams } from 'common'
import { useState } from 'react'
import { toast } from 'sonner'
import { Admonition } from 'ui-patterns/Admonition'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import {
  deriveChanges,
  deriveChangesWithNoAccess,
  deriveRoleChangeActions,
  formatMemberRoleToProjectRoleConfiguration,
  getEmptyConfigurationNoAccessRoleId,
  isOrgWideConfiguration,
  ProjectRoleConfiguration,
} from './UpdateRolesPanel.utils'
import { organizationKeys } from '@/data/organization-members/keys'
import { useOrganizationMemberAssignRoleMutation } from '@/data/organization-members/organization-member-role-assign-mutation'
import { useOrganizationMemberUnassignRoleMutation } from '@/data/organization-members/organization-member-role-unassign-mutation'
import { useOrganizationMemberUpdateRoleMutation } from '@/data/organization-members/organization-member-role-update-mutation'
import {
  OrganizationRole,
  useOrganizationRolesV2Query,
} from '@/data/organization-members/organization-roles-query'
import { organizationKeys as organizationKeysV1 } from '@/data/organizations/keys'
import { OrganizationMember } from '@/data/organizations/organization-members-query'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { getErrorMessage } from '@/lib/get-error-message'

type UpdateRolesModalCloseResult = 'success' | 'error' | 'refresh-error'

interface UpdateRolesConfirmationModal {
  visible: boolean
  member: OrganizationMember
  projectsRoleConfiguration: ProjectRoleConfiguration[]
  hasExternalChanges?: boolean
  onClose: (result?: UpdateRolesModalCloseResult) => void
}

export const UpdateRolesConfirmationModal = ({
  visible,
  member,
  projectsRoleConfiguration,
  hasExternalChanges = false,
  onClose,
}: UpdateRolesConfirmationModal) => {
  const { slug } = useParams()
  const queryClient = useQueryClient()
  const { data: organization } = useSelectedOrganizationQuery()

  const { data: allRoles } = useOrganizationRolesV2Query({ slug: organization?.slug })

  // [Joshen] Separate saving state instead of using RQ due to several successive steps
  const [saving, setSaving] = useState(false)
  const { mutateAsync: assignRole } = useOrganizationMemberAssignRoleMutation({
    onError: () => {},
  })
  const { mutateAsync: removeRole } = useOrganizationMemberUnassignRoleMutation({
    onError: () => {},
  })
  const { mutateAsync: updateRole } = useOrganizationMemberUpdateRoleMutation({
    onError: () => {},
  })

  const availableRoles = allRoles?.org_scoped_roles ?? []
  const { org_scoped_roles, project_scoped_roles } = allRoles ?? {
    org_scoped_roles: [],
    project_scoped_roles: [],
  }
  const originalConfiguration =
    allRoles !== undefined ? formatMemberRoleToProjectRoleConfiguration(member, allRoles) : []
  const changesToRoles = deriveChanges(originalConfiguration, projectsRoleConfiguration)
  const noAccessRoleId = getEmptyConfigurationNoAccessRoleId(member, allRoles)
  const displayedChanges = deriveChangesWithNoAccess(
    originalConfiguration,
    projectsRoleConfiguration,
    noAccessRoleId
  )

  const refreshMemberRoles = async (orgSlug: string): Promise<boolean> => {
    const results = await Promise.allSettled([
      queryClient.invalidateQueries(
        { queryKey: organizationKeys.rolesV2(orgSlug) },
        { throwOnError: true }
      ),
      queryClient.invalidateQueries(
        { queryKey: organizationKeysV1.members(orgSlug) },
        { throwOnError: true }
      ),
    ])
    return results.every((result) => result.status === 'fulfilled')
  }

  const onConfirmUpdateMemberRoles = async () => {
    if (slug === undefined) return console.error('Slug is required')
    if (hasExternalChanges) return

    setSaving(true)
    const gotrueId = member.gotrue_id
    const existingRoles = member.role_ids
      .map((id) => {
        return [...org_scoped_roles, ...project_scoped_roles].find((r) => r.id === id)
      })
      .filter(Boolean) as OrganizationRole[]

    const isChangeWithinOrgScope = isOrgWideConfiguration(projectsRoleConfiguration)

    // Early return if we're just updating org level roles
    // Everything else below is just project level role changes then
    if (isChangeWithinOrgScope) {
      let isSuccess = false
      try {
        await assignRole({
          slug,
          gotrueId,
          roleId: projectsRoleConfiguration[0].roleId,
          skipInvalidation: true,
        })
        isSuccess = true
      } catch (error) {
        const message = getErrorMessage(error)
        toast.error(message ? `Failed to update role: ${message}` : 'Failed to update role')
      } finally {
        const didRefresh = await refreshMemberRoles(slug)
        if (isSuccess) {
          toast.success(`Successfully updated role for ${member.username}`)
        }
        setSaving(false)
        onClose(isSuccess ? 'success' : didRefresh ? 'error' : 'refresh-error')
      }
      return
    }

    const { toRemove, toAssign, toUpdate } = deriveRoleChangeActions(
      existingRoles,
      changesToRoles,
      projectsRoleConfiguration.length === 0 ? noAccessRoleId : undefined
    )

    let isSuccess = false
    try {
      for (const { roleId, refs } of toAssign) {
        await assignRole({
          slug,
          gotrueId,
          roleId,
          projects: refs.length > 0 ? refs : undefined,
          skipInvalidation: true,
        })
      }
      for (const roleId of toRemove) {
        await removeRole({ slug, gotrueId, roleId, skipInvalidation: true })
      }
      for (const { roleId, refs } of toUpdate) {
        await updateRole({
          slug,
          gotrueId,
          roleId,
          roleName: project_scoped_roles.find((r) => r.id === roleId)?.name as string,
          projects: refs,
          skipInvalidation: true,
        })
      }
      isSuccess = true
    } catch (error) {
      const message = getErrorMessage(error)
      toast.error(message ? `Failed to update role: ${message}` : 'Failed to update role')
    } finally {
      const didRefresh = await refreshMemberRoles(slug)
      if (isSuccess) {
        toast.success(`Successfully updated role for ${member.username}`)
      }
      setSaving(false)
      onClose(isSuccess ? 'success' : didRefresh ? 'error' : 'refresh-error')
    }
  }

  return (
    <ConfirmationModal
      size="medium"
      visible={visible}
      loading={saving}
      disabled={hasExternalChanges && !saving}
      title="Confirm to change roles of member"
      confirmLabel="Update roles"
      confirmLabelLoading="Updating"
      onCancel={() => onClose()}
      onConfirm={onConfirmUpdateMemberRoles}
    >
      <div className="flex flex-col gap-y-3">
        {hasExternalChanges && !saving && (
          <Admonition
            type="warning"
            title="Roles changed while you were editing"
            description="Cancel and reload the latest roles before saving to avoid overwriting external changes."
          />
        )}
        <p className="text-sm text-foreground-light">
          You are making the following changes to the role of{' '}
          <span className="text-foreground">{member.username}</span> in the organization{' '}
          <span className="text-foreground">{organization?.name}</span>:
        </p>
        <div className="flex flex-col gap-y-2">
          {displayedChanges.removed.length !== 0 && (
            <div>
              <p className="text-sm">
                Removing {displayedChanges.removed.length} role
                {displayedChanges.removed.length > 1 ? <span>s</span> : ''} <span>for user:</span>
              </p>
              <ul className="list-disc pl-6">
                {displayedChanges.removed.map((x, i) => {
                  const role =
                    org_scoped_roles.find((y) => y.id === x.roleId) ??
                    project_scoped_roles.find((y) => y.id === x.roleId)
                  const roleName = (role?.name ?? 'Unknown').split('_')[0]

                  return (
                    <li key={`update-${i}`} className="text-sm text-foreground-light">
                      <span className="text-foreground">{roleName}</span> on{' '}
                      <span className="text-foreground">{x?.name ?? 'organization'}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {displayedChanges.added.length !== 0 && (
            <div>
              <p className="text-sm">
                Adding {displayedChanges.added.length} role
                {displayedChanges.added.length > 1 ? <span>s</span> : ''} <span>for user:</span>
              </p>
              <ul className="list-disc pl-6">
                {displayedChanges.added.map((x, i) => {
                  const role = availableRoles.find((y) => y.id === x.roleId)
                  return (
                    <li key={`update-${i}`} className="text-sm text-foreground-light">
                      <span className="text-foreground">{role?.name}</span> on{' '}
                      <span className="text-foreground">{x?.name ?? 'organization'}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {displayedChanges.updated.length !== 0 && (
            <div>
              <p className="text-sm">
                Updating {displayedChanges.updated.length} role
                {displayedChanges.updated.length > 1 ? <span>s</span> : ''} <span>for user:</span>
              </p>
              <ul className="list-disc pl-6">
                {displayedChanges.updated.map((x, i) => {
                  const originalRole =
                    org_scoped_roles.find((y) => y.id === x.originalRole) ??
                    project_scoped_roles.find((y) => y.id === x.originalRole)
                  const updatedRole = org_scoped_roles.find((y) => y.id === x.updatedRole)
                  const originalRoleName = (originalRole?.name ?? 'Unknown').split('_')[0]

                  return (
                    <li key={`update-${i}`} className="text-sm text-foreground-light">
                      From <span className="text-foreground">{originalRoleName}</span> to{' '}
                      <span className="text-foreground">{updatedRole?.name ?? 'Unknown'}</span> on{' '}
                      <span className="text-foreground">{x?.name ?? 'organization'}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
        <p className="text-sm text-foreground">
          By changing the role of this member their permissions will change.
        </p>
      </div>
    </ConfirmationModal>
  )
}
