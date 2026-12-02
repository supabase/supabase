import { PermissionAction, SupportCategories } from '@supabase/shared-types/out/constants'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'common'
import { Loader2Icon } from 'lucide-react'
import { parseAsBoolean, parseAsString, useQueryState } from 'nuqs'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button, Card, CardContent, Switch } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import type { JitUserRule, SheetMode } from './JitDbAccess.types'
import {
  getAssignableJitRoleOptions,
  getJitMemberOptions,
  mapJitMembersToUserRules,
} from './JitDbAccess.utils'
import { JitDbAccessApps } from './JitDbAccessApps'
import { JitDbAccessDeleteDialog } from './JitDbAccessDeleteDialog'
import { JitDbAccessRuleSheet } from './JitDbAccessRuleSheet'
import { JitDbAccessRulesTable } from './JitDbAccessRulesTable'
import { JitDbAccessToggleDialog } from './JitDbAccessToggleDialog'
import { SSLEnforcementConfirmDialog } from '@/components/interfaces/Settings/Database/SSLEnforcementConfirmDialog'
import { getServiceVersionsPath } from '@/components/interfaces/Settings/General/ServiceVersions/ServiceVersions.utils'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { InlineLink, InlineLinkClassName } from '@/components/ui/InlineLink'
import { useDatabaseRolesQuery } from '@/data/database-roles/database-roles-query'
import { useJitDbAccessMembersQuery } from '@/data/jit-db-access/jit-db-access-members-query'
import { useJitDbAccessQuery } from '@/data/jit-db-access/jit-db-access-query'
import { useJitDbAccessRevokeMutation } from '@/data/jit-db-access/jit-db-access-revoke-mutation'
import { useJitDbAccessUpdateMutation } from '@/data/jit-db-access/jit-db-access-update-mutation'
import { oauthProjectDatabaseAccessQueryOptions } from '@/data/oauth-apps/oauth-apps-project-database-access-query'
import { useOrganizationMembersQuery } from '@/data/organizations/organization-members-query'
import { useProjectMembersQuery } from '@/data/projects/project-members-query'
import { useSSLEnforcementUpdateMutation } from '@/data/ssl-enforcement/ssl-enforcement-update-mutation'
import { useAsyncCheckPermissions } from '@/hooks/misc/useCheckPermissions'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { DOCS_URL, IS_PLATFORM } from '@/lib/constants'

export const JitDbAccessConfiguration = () => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const { data: organization } = useSelectedOrganizationQuery()
  const parentProjectRef = project?.parent_project_ref

  const { can: canReadApps, isLoading: isLoadingAppPermissions } = useAsyncCheckPermissions(
    PermissionAction.READ,
    'approved_oauth_apps'
  )
  const appsQuery = useQuery({
    ...oauthProjectDatabaseAccessQueryOptions({ slug: organization?.slug, projectRef: ref }),
    enabled:
      IS_PLATFORM &&
      !parentProjectRef &&
      canReadApps &&
      !isLoadingAppPermissions &&
      Boolean(organization?.slug && ref),
  })
  const apps = IS_PLATFORM ? (appsQuery.data ?? []) : []
  const isCheckingApps =
    IS_PLATFORM &&
    (isLoadingAppPermissions || (canReadApps && (appsQuery.isPending || appsQuery.isFetching)))
  const cannotVerifyApps = IS_PLATFORM && (!canReadApps || isCheckingApps || appsQuery.isError)

  const [enabled, setEnabled] = useState(false)
  const [, setShowCreateRuleSheet] = useQueryState('jit_new', parseAsBoolean.withDefault(false))
  const [ruleIdToEdit, setRuleIdToEdit] = useQueryState('jit_edit', parseAsString)
  const [pendingJitEnabled, setPendingJitEnabled] = useState<boolean | null>(null)
  const [toggleJitError, setToggleJitError] = useState<string | null>(null)
  const [selectedUserToDelete, setSelectedUserToDelete] = useState<JitUserRule | null>(null)
  const [deleteRuleError, setDeleteRuleError] = useState<string | null>(null)

  const { can: canUpdateSSLEnforcement } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_SSL_CONFIG_WRITE
  )

  // [Joshen] API uses DATABASE_JIT_WRITE atm to check against read access as well
  // Opting to stay consistent, unless API changes to use DATABASE_JIT_READ
  const { can: canUpdateJitDbAccess } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_JIT_WRITE
  )

  const {
    data: jitDbAccessConfiguration,
    error: jitDbAccessConfigurationError,
    isError: isErrorJitDbAccessConfiguration,
    isLoading: isLoadingConfiguration,
    isSuccess: isSuccessConfiguration,
  } = useJitDbAccessQuery({ projectRef: ref }, { enabled: canUpdateJitDbAccess })

  const {
    data: jitMembers,
    error: jitMembersError,
    isError: isErrorJitMembers,
    isLoading: isLoadingJitMembers,
  } = useJitDbAccessMembersQuery({ projectRef: ref }, { enabled: canUpdateJitDbAccess })

  const { data: projectMembers, isLoading: isLoadingProjectMembers } = useProjectMembersQuery({
    projectRef: ref,
  })

  const { data: organizationMembers, isLoading: isLoadingOrganizationMembers } =
    useOrganizationMembersQuery({ slug: organization?.slug })

  const { data: databaseRoles, isLoading: isLoadingDatabaseRoles } = useDatabaseRolesQuery({
    projectRef: ref,
    connectionString: project?.connectionString,
  })

  const { mutateAsync: updateJitDbAccess, isPending: isUpdatingJitDbAccess } =
    useJitDbAccessUpdateMutation({
      onSuccess: (_, variables) => {
        const nextEnabled = variables.requestedConfig.state === 'enabled'

        if (nextEnabled) {
          toast.success('Database token access enabled')
        } else {
          toast.success(
            activeRuleCount > 0
              ? `Database token access disabled. ${activeRuleCount} member${activeRuleCount === 1 ? '' : 's'} with existing rules can no longer connect to this database using access tokens.`
              : 'Database token access disabled'
          )
        }
      },
      onError: () => {},
    })

  const { mutateAsync: enableSSLEnforcement, isPending: isEnablingSSLEnforcement } =
    useSSLEnforcementUpdateMutation({
      onSuccess: () => {
        toast.success('Successfully enabled SSL enforcement')
      },
      onError: (error) => {
        toast.error(`Failed to enable SSL enforcement: ${error.message}`)
      },
    })

  const handleEnableSSLEnforcement = async () => {
    if (!ref) return console.error('Project ref is required')
    await enableSSLEnforcement({ projectRef: ref, requestedConfig: { database: true } })
  }

  const { mutateAsync: revokeUserAccess, isPending: isRevokingAccess } =
    useJitDbAccessRevokeMutation({
      onSuccess: (_, variables) => {
        toast.success('Member access rule deleted')
        setSelectedUserToDelete(null)
        if (ruleIdToEdit === variables.userId) resetSheetState()
      },
      onError: () => {},
    })

  const isMutating = isUpdatingJitDbAccess || isRevokingAccess
  const disableRuleActions = isMutating || isLoadingDatabaseRoles || isLoadingOrganizationMembers
  const isRulesLoading = isLoadingJitMembers || isLoadingProjectMembers

  const initialIsEnabled =
    jitDbAccessConfiguration?.state === 'enabled'
      ? jitDbAccessConfiguration?.appliedSuccessfully
      : false
  const isJitDbAccessUnavailable = jitDbAccessConfiguration?.state === 'unavailable'
  const unavailableReason = isJitDbAccessUnavailable
    ? jitDbAccessConfiguration.unavailableReason
    : undefined

  const roleOptions = useMemo(() => getAssignableJitRoleOptions(databaseRoles), [databaseRoles])

  const users = useMemo(
    () => mapJitMembersToUserRules(jitMembers, projectMembers, roleOptions),
    [jitMembers, projectMembers, roleOptions]
  )

  const allMembers = useMemo(
    () => getJitMemberOptions(organizationMembers, projectMembers),
    [organizationMembers, projectMembers]
  )

  const editingUser = useMemo(
    () => users.find((user) => user.id === ruleIdToEdit) ?? null,
    [users, ruleIdToEdit]
  )

  const sheetMode: SheetMode = ruleIdToEdit ? 'edit' : 'add'

  const membersWithRules = useMemo(() => new Set(users.map((user) => user.memberId)), [users])

  const availableMembersForAdd = useMemo(
    () => allMembers.filter((member) => !membersWithRules.has(member.id)),
    [allMembers, membersWithRules]
  )

  const memberOptionsForSheet = useMemo(() => {
    if (sheetMode !== 'edit') return availableMembersForAdd
    if (!editingUser) return allMembers

    if (allMembers.some((member) => member.id === editingUser.memberId)) return allMembers

    return [
      {
        id: editingUser.memberId,
        email: editingUser.email,
        name: editingUser.name,
      },
      ...allMembers,
    ]
  }, [sheetMode, availableMembersForAdd, allMembers, editingUser])

  const activeUsers = users.filter((user) => user.status.active > 0)
  const activeRuleCount = activeUsers.length

  const resetSheetState = () => {
    setShowCreateRuleSheet(false)
    setRuleIdToEdit(null)
  }

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'An unknown error occurred'

  const submitJitToggle = async (nextEnabled: boolean) => {
    if (!ref) throw new Error('Project ref is required')

    setEnabled(nextEnabled)

    try {
      await updateJitDbAccess({
        projectRef: ref,
        requestedConfig: { state: nextEnabled ? 'enabled' : 'disabled' },
      })
    } catch (error) {
      setEnabled(initialIsEnabled ?? false)
      throw error
    }
  }

  const handleJitToggleChange = (checked: boolean) => {
    if (isJitDbAccessUnavailable || !canUpdateJitDbAccess || cannotVerifyApps) return
    setToggleJitError(null)
    setPendingJitEnabled(checked)
  }

  const handleConfirmJitToggle = async () => {
    if (pendingJitEnabled === null) return
    if (cannotVerifyApps) throw new Error('Wait until authorized app access has been checked.')
    setToggleJitError(null)

    try {
      await submitJitToggle(pendingJitEnabled)
    } catch (error) {
      setToggleJitError(getErrorMessage(error))
      throw error
    }
  }

  const openAddRuleSheet = () => {
    if (!canUpdateJitDbAccess) return
    setRuleIdToEdit(null)
    setShowCreateRuleSheet(true)
  }

  const openEditRuleSheet = (user: JitUserRule) => {
    if (!canUpdateJitDbAccess) return
    setShowCreateRuleSheet(false)
    setRuleIdToEdit(user.id)
  }

  const openDeleteDialog = (user: JitUserRule) => {
    if (!canUpdateJitDbAccess) return
    setDeleteRuleError(null)
    setSelectedUserToDelete(user)
  }

  const handleConfirmDelete = async () => {
    setDeleteRuleError(null)

    try {
      if (!ref) throw new Error('Project ref is required')
      if (!selectedUserToDelete) throw new Error('User is required')

      await revokeUserAccess({ projectRef: ref, userId: selectedUserToDelete.memberId })
    } catch (error) {
      setDeleteRuleError(getErrorMessage(error))
      throw error
    }
  }

  const switchDisabled =
    isLoadingConfiguration ||
    isRulesLoading ||
    isUpdatingJitDbAccess ||
    isErrorJitMembers ||
    cannotVerifyApps ||
    !canUpdateJitDbAccess
  const showTokenAccessSwitch =
    !parentProjectRef &&
    !isErrorJitDbAccessConfiguration &&
    !isJitDbAccessUnavailable &&
    canUpdateJitDbAccess

  const showToggleFailedWarning =
    isSuccessConfiguration &&
    jitDbAccessConfiguration?.state !== 'unavailable' &&
    !jitDbAccessConfiguration.appliedSuccessfully

  const projectReference = ref ? (
    <>
      This project <code>{ref}</code>
    </>
  ) : (
    'This project'
  )
  const unavailableTitle =
    unavailableReason === 'postgres_upgrade_required'
      ? 'Postgres upgrade required'
      : unavailableReason === 'ssl_enforcement_required'
        ? 'SSL enforcement required'
        : 'Database token access unavailable'
  const unavailableDescription =
    unavailableReason === 'postgres_upgrade_required'
      ? 'must be upgraded to Postgres 17 or later before database token access can be enabled.'
      : unavailableReason === 'ssl_enforcement_required'
        ? 'must have SSL enforcement enabled before database token access can be enabled.'
        : 'This feature is currently unavailable for this project. Contact support if you need help enabling it.'

  useEffect(() => {
    if (!isLoadingConfiguration && jitDbAccessConfiguration) {
      setEnabled(initialIsEnabled ?? false)
    }
  }, [initialIsEnabled, isLoadingConfiguration, jitDbAccessConfiguration])

  return (
    <>
      <div id="jit-db-access-configuration" className="space-y-4">
        <Card>
          <CardContent className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h3 id="token-access-title" className="text-sm text-foreground">
                Token access
              </h3>
              <p id="token-access-description" className="text-sm text-foreground-lighter">
                Allow members and approved apps to connect using{' '}
                <InlineLink href={`${DOCS_URL}/guides/platform/token-access`}>
                  access tokens
                </InlineLink>
                .
              </p>
            </div>
            {showTokenAccessSwitch && (
              <div className="flex w-fit shrink-0 items-center justify-end gap-2">
                {(isLoadingConfiguration || isUpdatingJitDbAccess) && (
                  <Loader2Icon
                    className="animate-spin text-foreground-muted/50"
                    strokeWidth={2}
                    size={16}
                  />
                )}
                <Switch
                  aria-labelledby="token-access-title"
                  aria-describedby="token-access-description"
                  aria-busy={isLoadingConfiguration || isRulesLoading || isCheckingApps}
                  size="large"
                  checked={enabled}
                  onCheckedChange={handleJitToggleChange}
                  disabled={switchDisabled}
                />
              </div>
            )}
          </CardContent>
          {showTokenAccessSwitch && showToggleFailedWarning && (
            <Admonition
              type="warning"
              layout="horizontal"
              title="Database token access update didn’t apply"
              description={
                <>
                  The change didn’t apply. Try enabling or disabling database token access again, or{' '}
                  <SupportLink
                    queryParams={{
                      category: SupportCategories.DASHBOARD_BUG,
                      subject: 'Database token access update didn’t apply',
                    }}
                    className={InlineLinkClassName}
                  >
                    contact support
                  </SupportLink>{' '}
                  if the issue persists.
                </>
              }
              className="mb-0 rounded-none border-0"
            />
          )}
          {!parentProjectRef && !isJitDbAccessUnavailable && isErrorJitMembers && (
            <AlertError
              projectRef={ref}
              subject="Failed to load member access rules"
              error={jitMembersError}
              className="rounded-none border-x-0 border-t-0"
            />
          )}

          {!parentProjectRef && enabled && !isJitDbAccessUnavailable && !isUpdatingJitDbAccess && (
            <JitDbAccessRulesTable
              users={users}
              isLoading={isRulesLoading}
              canUpdate={!!canUpdateJitDbAccess}
              disableActions={disableRuleActions}
              allProjectMembersHaveRules={availableMembersForAdd.length === 0}
              onAddRule={openAddRuleSheet}
              onEditRule={openEditRuleSheet}
              onDeleteRule={openDeleteDialog}
            />
          )}
          {IS_PLATFORM &&
            !parentProjectRef &&
            !isJitDbAccessUnavailable &&
            (enabled || cannotVerifyApps) && (
              <JitDbAccessApps
                apps={apps}
                organizationSlug={organization?.slug}
                isPending={isCheckingApps && !appsQuery.isError}
                canRead={canReadApps}
                error={appsQuery.error}
                onRetry={() => void appsQuery.refetch()}
              />
            )}
        </Card>

        {parentProjectRef && (
          <Admonition
            type="note"
            title="Managed in the main branch"
            description={
              <>
                Member access rules are configured in the main branch and apply across all preview
                branches. Return to the{' '}
                <InlineLink href={`/project/${parentProjectRef}/settings/database`}>
                  main branch
                </InlineLink>{' '}
                to manage member access rules.
              </>
            }
          />
        )}

        {!parentProjectRef && isErrorJitDbAccessConfiguration && (
          <AlertError
            projectRef={ref}
            subject="Failed to load database token access"
            error={jitDbAccessConfigurationError as { message: string } | null}
            showInstructions={false}
          />
        )}

        {!parentProjectRef && !isErrorJitDbAccessConfiguration && isJitDbAccessUnavailable && (
          <Admonition
            type="note"
            layout="responsive"
            title={unavailableTitle}
            description={
              unavailableReason === 'postgres_upgrade_required' ||
              unavailableReason === 'ssl_enforcement_required' ? (
                <>
                  {projectReference} {unavailableDescription}
                </>
              ) : (
                unavailableDescription
              )
            }
            actions={
              unavailableReason === 'postgres_upgrade_required' && ref ? (
                <Button asChild>
                  <DynamicLink href={getServiceVersionsPath(ref)}>Upgrade Postgres</DynamicLink>
                </Button>
              ) : unavailableReason === 'ssl_enforcement_required' && ref ? (
                <SSLEnforcementConfirmDialog
                  isSubmitting={isEnablingSSLEnforcement}
                  onConfirm={handleEnableSSLEnforcement}
                >
                  <ButtonTooltip
                    disabled={!canUpdateSSLEnforcement}
                    loading={isEnablingSSLEnforcement}
                    tooltip={{
                      content: {
                        side: 'bottom',
                        text: 'You need additional permissions to enable SSL enforcement',
                      },
                    }}
                  >
                    Enable SSL enforcement
                  </ButtonTooltip>
                </SSLEnforcementConfirmDialog>
              ) : (
                <Button asChild>
                  <SupportLink
                    queryParams={{
                      category: SupportCategories.PROBLEM,
                      projectRef: ref,
                      subject: unavailableTitle,
                    }}
                  >
                    Contact support
                  </SupportLink>
                </Button>
              )
            }
          />
        )}
      </div>

      <JitDbAccessRuleSheet
        memberOptions={memberOptionsForSheet}
        membersWithRules={membersWithRules}
        availableMembersForAddCount={availableMembersForAdd.length}
      />

      <JitDbAccessDeleteDialog
        user={selectedUserToDelete}
        isDeleting={isRevokingAccess}
        error={deleteRuleError}
        onClose={() => {
          setDeleteRuleError(null)
          setSelectedUserToDelete(null)
        }}
        onConfirm={handleConfirmDelete}
      />

      <JitDbAccessToggleDialog
        nextEnabled={pendingJitEnabled}
        users={activeUsers}
        apps={apps}
        canConfirm={!cannotVerifyApps}
        isSubmitting={isUpdatingJitDbAccess}
        error={toggleJitError}
        onClose={() => setPendingJitEnabled(null)}
        onConfirm={handleConfirmJitToggle}
      />
    </>
  )
}
