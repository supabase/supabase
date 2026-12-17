import { useParams } from 'common'
import dayjs from 'dayjs'
import { PlusIcon } from 'lucide-react'
import { parseAsBoolean, useQueryState } from 'nuqs'
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'

import type { JitUserRule } from './JitDbAccess.types'
import {
  computeStatusFromGrants,
  createEmptyGrant,
  serializeAllowedNetworks,
} from './JitDbAccess.utils'
import { JitDbAccessRuleRows } from './JitDbAccessRuleRows'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useJitDbAccessStatusQuery } from '@/data/jit-db-access/jit-db-access-status-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useProfile } from '@/lib/profile'

interface JitDbAccessRulesTableProps {
  users: JitUserRule[]
  isLoading?: boolean
  canUpdate: boolean
  disableActions?: boolean
  allProjectMembersHaveRules?: boolean
  onAddRule: () => void
  onEditRule: (user: JitUserRule) => void
  onDeleteRule: (user: JitUserRule) => void
}

export function JitDbAccessRulesTable({
  users,
  isLoading = false,
  canUpdate,
  disableActions = false,
  allProjectMembersHaveRules = false,
  onAddRule,
  onEditRule,
  onDeleteRule,
}: JitDbAccessRulesTableProps) {
  const { ref: projectRef } = useParams()
  const { profile } = useProfile()
  const [, setIsViewingOwnAccess] = useQueryState('jit_view', parseAsBoolean.withDefault(false))

  const addDisabled = disableActions || !canUpdate || allProjectMembersHaveRules
  const addRuleTooltip = !canUpdate
    ? 'Additional permissions required'
    : allProjectMembersHaveRules
      ? 'All project members already have access rules'
      : undefined

  const { can: canManageJitDbAccess } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_JIT_WRITE
  )

  const {
    data: jitDbAccess,
    isPending: isLoadingUserJitDbAccess,
    error: accessError,
  } = useJitDbAccessStatusQuery({ projectRef })

  const ownGrants = (jitDbAccess?.user_roles ?? []).map((role) => ({
    ...createEmptyGrant(role.role),
    enabled: true,
    branchesOnly: role.branches_only ?? false,
    ipRanges: serializeAllowedNetworks(role).map((cidr) => ({ value: cidr })),
    hasExpiry: role.expires_at !== undefined,
    expiry: role.expires_at !== undefined ? dayjs.unix(role.expires_at).toISOString() : '',
  }))

  const currentUser: JitUserRule = {
    id: profile?.gotrue_id ?? '',
    memberId: profile?.gotrue_id ?? '',
    email: profile?.primary_email ?? '',
    name: profile?.username ?? undefined,
    grants: ownGrants,
    status: computeStatusFromGrants(ownGrants),
    isFormerMember: false,
  }

  const getVisibleUsers = () => {
    if (canManageJitDbAccess) {
      // Pin the current user's rule to the top, keeping the order of everyone else
      return [
        ...users.filter((user) => user.memberId === profile?.gotrue_id),
        ...users.filter((user) => user.memberId !== profile?.gotrue_id),
      ]
    }
    if (accessError || !profile || ownGrants.length === 0) return []
    return [currentUser]
  }

  const visibleUsers = getVisibleUsers()

  if (isLoading || isLoadingUserJitDbAccess) {
    return (
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
        <Skeleton className="h-32 w-full" />
      </CardContent>
    )
  }

  return (
    <>
      <CardContent className="p-0">
        <CardHeader className="bg flex flex-row items-center justify-between">
          <div className="flex flex-col gap-y-0.5 mb-0">
            <CardTitle>Members</CardTitle>
            <CardDescription>Database token access for project members.</CardDescription>
          </div>
          {canManageJitDbAccess && (
            <ButtonTooltip
              icon={<PlusIcon />}
              onClick={onAddRule}
              disabled={addDisabled}
              tooltip={{ content: { side: 'bottom', text: addRuleTooltip } }}
            >
              Add member
            </ButtonTooltip>
          )}
        </CardHeader>

        {accessError && (
          <AlertError
            subject="Failed to retrieve member access status"
            projectRef={projectRef}
            error={accessError}
            className="rounded-none border-0"
          />
        )}
        {/* Tighter horizontal padding keeps six columns inside the card at laptop width, and the
            sticky last column keeps the row actions reachable if a long value still overflows */}
        <Table className="[&_td]:px-3 [&_th]:px-3" containerProps={{ stickyLastColumn: true }}>
          <TableHeader className="[&>tr]:bg-background">
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Applies to</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>IP restrictions</TableHead>
              <TableHead className="w-1">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleUsers.length === 0 && !accessError ? (
              <TableRow className="[&>td]:hover:bg-inherit">
                <TableCell colSpan={6}>
                  {canManageJitDbAccess ? (
                    <>
                      <p className="text-sm text-foreground">No rules yet</p>
                      <p className="text-sm text-foreground-lighter">
                        Add a member access rule to grant a database role
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-foreground-lighter">
                      You don’t have database token access. Contact your project’s owner or
                      administrator to request access.
                    </p>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              visibleUsers.map((user) => (
                <JitDbAccessRuleRows
                  key={user.id}
                  user={user}
                  isCurrentUser={user.memberId === profile?.gotrue_id}
                  canManage={canManageJitDbAccess && users.some((rule) => rule.id === user.id)}
                  disableActions={!canUpdate || disableActions}
                  onViewOwnAccess={() => setIsViewingOwnAccess(true)}
                  onEditRule={onEditRule}
                  onDeleteRule={onDeleteRule}
                />
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>

      {!canManageJitDbAccess && visibleUsers.length > 0 && (
        <CardFooter className="border-b last:border-b-0">
          <p className="text-foreground-lighter text-sm">
            Only your access is shown. You need additional permissions to view and manage other
            members.
          </p>
        </CardFooter>
      )}
    </>
  )
}
