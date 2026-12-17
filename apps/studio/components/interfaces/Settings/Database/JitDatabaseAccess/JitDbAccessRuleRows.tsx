import { EllipsisVerticalIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { Fragment } from 'react'
import {
  Badge,
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import type { JitRoleGrantDraft, JitUserRule } from './JitDbAccess.types'
import { getJitExpiryDisplay, getJitIpRanges } from './JitDbAccess.utils'

interface JitDbAccessRuleRowsProps {
  user: JitUserRule
  isCurrentUser: boolean
  canManage: boolean
  disableActions: boolean
  onViewOwnAccess: () => void
  onEditRule: (user: JitUserRule) => void
  onDeleteRule: (user: JitUserRule) => void
}

// One table row per granted role, so each role's scope, expiry and IP restrictions line up.
// Role names break after underscores and IP ranges break anywhere, so a long value wraps instead of
// pushing the row actions out of the card.
// The member and the row actions only appear on the first row of a rule.
export function JitDbAccessRuleRows({
  user,
  isCurrentUser,
  canManage,
  disableActions,
  onViewOwnAccess,
  onEditRule,
  onDeleteRule,
}: JitDbAccessRuleRowsProps) {
  const enabledGrants = user.grants.filter((grant) => grant.enabled)
  const rows = enabledGrants.length > 0 ? enabledGrants : [undefined]

  return rows.map((grant, index) => {
    const isFirstRow = index === 0
    const isLastRow = index === rows.length - 1

    return (
      <TableRow key={grant?.roleId ?? 'no-access'} className={cn(!isLastRow && 'border-b-0')}>
        <TableCell className="align-top text-sm">
          {isFirstRow ? (
            <>
              <span className="flex items-center gap-x-2">
                <span>{user.name || user.email}</span>
                {isCurrentUser && <Badge>You</Badge>}
              </span>
              {user.name && <p className="text-foreground-lighter">{user.email}</p>}
              {user.isFormerMember && (
                <Badge variant="warning" className="mt-1">
                  No longer a member
                </Badge>
              )}
            </>
          ) : (
            <span className="sr-only">{user.name || user.email}</span>
          )}
        </TableCell>
        {grant ? (
          <GrantCells grant={grant} />
        ) : (
          <TableCell colSpan={4} className="align-top">
            <Badge>No access</Badge>
          </TableCell>
        )}
        <TableCell className="align-top text-right">
          {isFirstRow && (
            <div className="flex items-center justify-end gap-x-2">
              {isCurrentUser && <Button onClick={onViewOwnAccess}>View access</Button>}
              {canManage && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      icon={<EllipsisVerticalIcon />}
                      aria-label={`${user.name || user.email} actions`}
                      size="tiny"
                      className="px-1 hit-area-2"
                      disabled={disableActions}
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" side="bottom" className="w-32">
                    <DropdownMenuItem
                      className="gap-x-2"
                      onClick={(event) => {
                        event.stopPropagation()
                        onEditRule(user)
                      }}
                      disabled={disableActions}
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
                      disabled={disableActions}
                    >
                      <Trash2Icon size={14} className="text-foreground-lighter" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
        </TableCell>
      </TableRow>
    )
  })
}

function GrantCells({ grant }: { grant: JitRoleGrantDraft }) {
  const expiry = getJitExpiryDisplay(grant)
  const [firstIpRange, ...otherIpRanges] = getJitIpRanges(grant)

  return (
    <>
      <TableCell className="align-top text-sm">
        <code className="text-xs">
          {grant.roleId.split('_').map((part, index, parts) => (
            <Fragment key={index}>
              {part}
              {index < parts.length - 1 && (
                <>
                  _<wbr />
                </>
              )}
            </Fragment>
          ))}
        </code>
      </TableCell>
      <TableCell className="align-top text-sm text-foreground-light">
        {grant.branchesOnly ? 'Preview branches only' : 'All project databases'}
      </TableCell>
      <TableCell className="align-top text-sm">
        {expiry.kind === 'never' && (
          <>
            <p className="text-foreground-light">Never</p>
            <p className="text-foreground-lighter">Until revoked</p>
          </>
        )}
        {expiry.kind === 'active' && (
          <>
            <p className="text-foreground-light">{expiry.relative}</p>
            <p className="text-foreground-lighter">{expiry.absolute}</p>
          </>
        )}
        {expiry.kind === 'expired' && (
          <>
            <span className="flex items-center gap-x-2 text-foreground-light">
              <Badge>Expired</Badge>
              <span>{expiry.relative}</span>
            </span>
            <p className="text-foreground-lighter">{expiry.absolute}</p>
          </>
        )}
      </TableCell>
      <TableCell className="align-top text-sm">
        {firstIpRange ? (
          <span className="flex flex-col items-start gap-y-0.5">
            <code className="text-xs break-all">{firstIpRange}</code>
            {otherIpRanges.length > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} className="text-foreground-lighter">
                    {`+${otherIpRanges.length} more`}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {otherIpRanges.map((range) => (
                    <p key={range}>{range}</p>
                  ))}
                </TooltipContent>
              </Tooltip>
            )}
          </span>
        ) : (
          <span className="text-foreground-lighter">None</span>
        )}
      </TableCell>
    </>
  )
}
