import { useParams } from 'common'
import dayjs from 'dayjs'
import { EllipsisVerticalIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import {
  Badge,
  Button,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'

import type { JitUserRule } from './JitDbAccess.types'
import { computeStatusFromGrants, createEmptyGrant, getJitStatusDisplay } from './JitDbAccess.utils'
import { JitDbAccessInfo } from './JitDbAccessInfo'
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
  }
  const getVisibleUsers = () => {
    if (!canManageJitDbAccess) return accessError || !profile ? [] : [currentUser]
    if (users.some((user) => user.memberId === profile?.gotrue_id) || accessError || !profile) {
      return users
    }
    return [currentUser, ...users]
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
        <Table>
          <TableHeader className="[&>tr]:bg-background">
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-1">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleUsers.length === 0 && !accessError ? (
              <TableRow className="[&>td]:hover:bg-inherit">
                <TableCell colSpan={4}>
                  <p className="text-sm text-foreground">No rules yet</p>
                  <p className="text-sm text-foreground-lighter">
                    Add a member access rule to grant a database role
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              visibleUsers.map((user) => {
                const isCurrentUser = user.memberId === profile?.gotrue_id
                const statusDisplay = getJitStatusDisplay(user.status)
                const enabledGrants = user.grants.filter((grant) => grant.enabled)
                const rowIsInteractive =
                  canUpdate && !disableActions && users.some((rule) => rule.id === user.id)

                return (
                  <TableRow
                    key={user.id}
                    className={rowIsInteractive ? 'relative focus-inset cursor-pointer' : undefined}
                    onClick={
                      rowIsInteractive
                        ? (event) => {
                            if ((event.target as HTMLElement).closest('button')) return
                            onEditRule(user)
                          }
                        : undefined
                    }
                    onKeyDown={
                      rowIsInteractive
                        ? (event) => {
                            if ((event.target as HTMLElement).closest('button')) return
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              onEditRule(user)
                            }
                          }
                        : undefined
                    }
                    tabIndex={rowIsInteractive ? 0 : undefined}
                  >
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-x-2">
                        {user.name && <p>{user.name}</p>}
                        {isCurrentUser && <Badge>You</Badge>}
                      </div>
                      <p className="text-foreground-lighter">{user.email}</p>
                    </TableCell>
                    <TableCell className="text-sm text-foreground-light">
                      {isCurrentUser && jitDbAccess?.user_roles.length ? (
                        <JitDbAccessInfo roles={jitDbAccess.user_roles} />
                      ) : (
                        <>
                          {enabledGrants.length} {enabledGrants.length === 1 ? 'role' : 'roles'}
                        </>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-foreground-light">
                      {statusDisplay.badges.length > 0 ? (
                        <span className="flex flex-wrap gap-1.5">
                          {statusDisplay.badges.map((badge) => (
                            <Badge key={badge.label} variant={badge.variant}>
                              {badge.label}
                            </Badge>
                          ))}
                        </span>
                      ) : (
                        <Badge>No access</Badge>
                      )}
                      {isCurrentUser && user.status.active === 0 && (
                        <p className="mt-1 text-xs text-foreground-lighter">
                          {canManageJitDbAccess && enabledGrants.length > 0 && (
                            <span>Edit your access rule to renew your access.</span>
                          )}
                          {canManageJitDbAccess && enabledGrants.length === 0 && (
                            <span>Add an access rule to connect.</span>
                          )}
                          {!canManageJitDbAccess && (
                            <span>
                              Contact your project’s owner or administrator to request access.
                            </span>
                          )}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {canManageJitDbAccess && users.some((rule) => rule.id === user.id) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              icon={<EllipsisVerticalIcon />}
                              aria-label="More actions"
                              size="tiny"
                              className="w-7 hit-area-2"
                              disabled={!canUpdate || disableActions}
                            />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" side="bottom" className="w-40">
                            <DropdownMenuItem
                              className="gap-x-2"
                              onClick={(event) => {
                                event.stopPropagation()
                                onEditRule(user)
                              }}
                              disabled={!canUpdate || disableActions}
                            >
                              <PencilIcon size={14} className="text-foreground-lighter" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="gap-x-2"
                              onClick={(event) => {
                                event.stopPropagation()
                                onDeleteRule(user)
                              }}
                              disabled={!canUpdate || disableActions}
                            >
                              <Trash2Icon size={14} className="text-foreground-lighter" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      {!canManageJitDbAccess && (
        <CardFooter>
          <p className="text-foreground-lighter text-sm">
            Only your access is shown. You need additional permissions to view and manage other
            members.
          </p>
        </CardFooter>
      )}
    </>
  )
}
