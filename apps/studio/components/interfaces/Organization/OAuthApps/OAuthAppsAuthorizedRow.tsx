import { EyeIcon, MoreVerticalIcon, XIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  AlertDialog,
  Button,
  Dialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from 'ui'

import { IdCopyChip } from './IdCopyChip'
import { OAuthAppsMemberGrantsDialogContent } from './OAuthAppsMemberGrantsDialogContent'
import { OAuthAppsRevokeDialogContent } from './OAuthAppsRevokeDialogContent'
import { OAuthApproval, OAuthApprovalTarget } from '@/data/oauth-apps/oauth-apps-approvals-query'

export interface OAuthAppsAuthorizedRowProps {
  approval: OAuthApproval
  className?: string
  canRevoke: boolean
  onFocusFallback: () => void
}

export const OAuthAppsAuthorizedRow = ({
  approval,
  className,
  canRevoke,
  onFocusFallback,
}: OAuthAppsAuthorizedRowProps) => {
  const [dialogContent, setDialogContent] = useState<'grants' | 'revoke' | null>(null)
  const AccessRoot = dialogContent === 'revoke' ? AlertDialog : Dialog
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null)
  const returnFocusRef = useRef<HTMLButtonElement | null>(null)

  const handleCloseAccess = (revoked: boolean) => {
    setDialogContent(null)
    // Wait for the closing surface to finish restoring its own focus.
    setTimeout(() => {
      if (!revoked) {
        const trigger = returnFocusRef.current
        if (trigger?.isConnected) trigger.focus()
        else if (menuTriggerRef.current?.isConnected) menuTriggerRef.current.focus()
        else onFocusFallback()
      } else {
        onFocusFallback()
      }
    })
  }

  const handleOpenAccess = () => {
    returnFocusRef.current = menuTriggerRef.current
    setDialogContent('grants')
  }

  const handleOpenRevoke = () => {
    returnFocusRef.current = menuTriggerRef.current
    setDialogContent('revoke')
  }

  return (
    <TableRow
      className={`cursor-pointer ${className ?? ''}`}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          (!event.currentTarget.contains(event.target) ||
            event.target.closest('button, a, [role="dialog"], [role="alertdialog"], [role="menu"]'))
        )
          return
        handleOpenAccess()
      }}
    >
      <TableCell className="pr-2">
        <div
          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border border-control bg-cover bg-center bg-no-repeat text-xs"
          style={{
            backgroundImage: approval.attributes.app.icon
              ? `url('${approval.attributes.app.icon}')`
              : 'none',
          }}
        >
          {!!approval.attributes.app.icon ? '' : approval.attributes.app.name[0]}
        </div>
      </TableCell>
      <TableCell className="pl-0">
        <div>
          <button
            type="button"
            tabIndex={0}
            className="min-w-0 truncate text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            onClick={(event) => {
              returnFocusRef.current = event.currentTarget
              setDialogContent('grants')
            }}
          >
            {approval.attributes.app.name}
          </button>
          <IdCopyChip id={approval.id} label="Copy app ID" />
        </div>
      </TableCell>
      <TableCell>{getGrantTargetLabel(approval.attributes.target)}</TableCell>
      <TableCell className="text-right">
        <AccessRoot
          open={dialogContent !== null}
          onOpenChange={(open) => {
            if (!open) handleCloseAccess(false)
          }}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                ref={menuTriggerRef}
                icon={<MoreVerticalIcon />}
                className="px-1"
                aria-label="Manage app"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="bottom" className="w-40">
              <DropdownMenuItem className="gap-x-2" onSelect={handleOpenAccess}>
                <EyeIcon size={14} />
                View access
              </DropdownMenuItem>
              {canRevoke && <DropdownMenuSeparator />}
              {canRevoke && (
                <DropdownMenuItem className="gap-x-2" onSelect={handleOpenRevoke}>
                  <XIcon size={14} />
                  Revoke access
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          {dialogContent === 'grants' && (
            <OAuthAppsMemberGrantsDialogContent
              approval={approval}
              onCloseAutoFocus={preventDefault}
            />
          )}
          {dialogContent === 'revoke' && (
            <OAuthAppsRevokeDialogContent
              approval={approval}
              onClose={handleCloseAccess}
              onCloseAutoFocus={preventDefault}
            />
          )}
        </AccessRoot>
      </TableCell>
    </TableRow>
  )
}

const preventDefault = (event: Event) => {
  event.preventDefault()
}

const getGrantTargetLabel = (target: OAuthApprovalTarget) => {
  if (target === 'members') return 'Members'
  if (target === 'organization') return 'Organization'
  return 'Organization & members'
}
