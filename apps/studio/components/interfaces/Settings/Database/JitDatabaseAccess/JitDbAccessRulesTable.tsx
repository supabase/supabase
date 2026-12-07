import { visible } from '@tanstack/react-start/hydration'
import { useParams } from 'common'
import dayjs from 'dayjs'
import { EllipsisVerticalIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { parseAsBoolean, useQueryState } from 'nuqs'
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
import {
  computeStatusFromGrants,
  createEmptyGrant,
  getJitStatusDisplay,
  serializeAllowedNetworks,
} from './JitDbAccess.utils'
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
              visibleUsers.map((user) => {
                const isCurrentUser = user.memberId === profile?.gotrue_id
                const statusDisplay = getJitStatusDisplay(user.status)
                const enabledGrants = user.grants.filter((grant) => grant.enabled)
                const canEditRule =
                  canUpdate && !disableActions && users.some((rule) => rule.id === user.id)
                const rowIsInteractive = canEditRule || isCurrentUser
                const handleOpenRule = () => {
                  if (canEditRule) onEditRule(user)
                  else setIsViewingOwnAccess(true)
                }

                return (
                  <TableRow
                    key={user.id}
                    className={rowIsInteractive ? 'cursor-pointer' : undefined}
                    onClick={
                      rowIsInteractive
                        ? (event) => {
                            if (
                              (event.target as HTMLElement).closest('button, a, [role="menuitem"]')
                            )
                              return
                            handleOpenRule()
                          }
                        : undefined
                    }
                  >
                    <TableCell className="text-sm">
                      {rowIsInteractive ? (
                        <button
                          type="button"
                          tabIndex={0}
                          onClick={handleOpenRule}
                          aria-label={`Open member access rule for ${user.name || user.email}`}
                          className="text-left rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <span className="flex items-center gap-x-2">
                            <span>{user.name || user.email}</span>
                            {isCurrentUser && <Badge>You</Badge>}
                          </span>
                          {user.name && (
                            <span className="block text-foreground-lighter">{user.email}</span>
                          )}
                        </button>
                      ) : (
                        <>
                          <p>{user.name || user.email}</p>
                          {user.name && <p className="text-foreground-lighter">{user.email}</p>}
                        </>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-foreground-light">
                      {`${enabledGrants.length} ${enabledGrants.length === 1 ? 'role' : 'roles'}`}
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
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-x-2">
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
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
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
