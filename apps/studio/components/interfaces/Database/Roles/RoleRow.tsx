import { KeyRoundIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import type { Ref } from 'react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from 'ui'

import { SYSTEM_ROLES } from './Roles.constants'
import { StateDot } from '@/components/ui/StateDot'
import type { PgRole } from '@/data/database-roles/database-roles-query'

interface RoleRowProps {
  role: PgRole
  disabled?: boolean
  rowRef?: Ref<HTMLTableRowElement>
  onSelectEdit: (roleId: string) => void
  onSelectResetPassword: (roleId: string) => void
  onSelectDelete: (roleId: string) => void
}

export const RoleRow = ({
  role,
  disabled = false,
  rowRef,
  onSelectEdit,
  onSelectResetPassword,
  onSelectDelete,
}: RoleRowProps) => {
  const isSystemRole = SYSTEM_ROLES.some((name) => name === role.name)
  const canResetPassword = !isSystemRole && role.canLogin
  const resetDescriptionId = `role-reset-description-${role.id}`
  const deleteDescriptionId = `role-delete-description-${role.id}`

  const openEditor = () => onSelectEdit(role.id.toString())

  return (
    <TableRow
      ref={rowRef}
      tabIndex={0}
      aria-haspopup="dialog"
      className="cursor-pointer focus-inset"
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.currentTarget.contains(event.target) &&
          !event.target.closest('button')
        ) {
          openEditor()
        }
      }}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          openEditor()
        }
      }}
    >
      <TableCell className="whitespace-normal wrap-anywhere">
        <StateDot
          variant={role.activeConnections > 0 ? 'success' : 'default'}
          isPulsing={role.activeConnections > 0}
          className={
            role.activeConnections === 0 ? 'gap-x-3 [&>:first-child]:opacity-40' : 'gap-x-3'
          }
        >
          {role.name}
        </StateDot>
      </TableCell>
      <TableCell className="pr-0 text-right tabular-nums">{role.activeConnections}</TableCell>
      <TableCell className="text-right">
        {!disabled && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="tiny" icon={<MoreVerticalIcon />} aria-label={`${role.name} actions`} />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="end" className="w-auto min-w-48 max-w-56">
              {role.canLogin && (
                <DropdownMenuItem
                  className="items-start gap-x-2"
                  disabled={!canResetPassword}
                  aria-label="Reset password"
                  aria-describedby={!canResetPassword ? resetDescriptionId : undefined}
                  onSelect={() => onSelectResetPassword(role.id.toString())}
                >
                  <KeyRoundIcon size={14} className="mt-0.5 shrink-0" />
                  <div>
                    <span>Reset password</span>
                    {!canResetPassword && (
                      <p id={resetDescriptionId} className="text-xs text-foreground-light">
                        System role passwords cannot be reset here.
                      </p>
                    )}
                  </div>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className="items-start gap-x-2"
                disabled={isSystemRole}
                aria-label="Delete"
                aria-describedby={isSystemRole ? deleteDescriptionId : undefined}
                onSelect={() => onSelectDelete(role.id.toString())}
              >
                <TrashIcon size={14} className="mt-0.5 shrink-0" />
                <div>
                  <span>Delete</span>
                  {isSystemRole && (
                    <p id={deleteDescriptionId} className="text-xs text-foreground-light">
                      System roles cannot be deleted.
                    </p>
                  )}
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </TableCell>
    </TableRow>
  )
}
