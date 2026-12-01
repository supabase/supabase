import { EyeIcon, MoreVerticalIcon, XIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  AlertDialog,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Sheet,
  TableCell,
  TableRow,
} from 'ui'

import type { PreviewGrant } from './OAuthAppsAuthorizedPreview'
import { OAuthAppsGrantDetailsSheet } from './OAuthAppsGrantDetailsSheet'
import { OAuthAppsRevokeDialogContent } from './OAuthAppsRevokeDialogContent'
import { OAuthApproval, OAuthApprovalTarget } from '@/data/oauth-apps/oauth-apps-approvals-query'
import { pluralize } from '@/lib/helpers'

export interface OAuthAppsAuthorizedRowProps {
  approval: OAuthApproval
  className?: string
  canRevoke: boolean
  previewGrants?: PreviewGrant[]
  onFocusFallback: () => void
}

export const OAuthAppsAuthorizedRow = ({
  approval,
  className,
  canRevoke,
  previewGrants,
  onFocusFallback,
}: OAuthAppsAuthorizedRowProps) => {
  const [dialogContent, setDialogContent] = useState<'grants' | 'revoke' | null>(null)
  const AccessRoot = dialogContent === 'revoke' ? AlertDialog : Sheet
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null)
  const returnFocusRef = useRef<HTMLButtonElement | null>(null)

  const databaseGrant = previewGrants?.find((grant) => grant.databaseAccess)
  const hasDatabaseAccess =
    databaseGrant != null || previewGrants?.some((grant) => grant.scopes.includes('database:write'))
  const projectCount = new Set(
    previewGrants?.flatMap((grant) => grant.projects?.map((project) => project.ref) ?? [])
  ).size
  const permissionCount =
    new Set(previewGrants?.flatMap((grant) => grant.scopes.map((scope) => scope.split(':')[0])))
      .size + Number(databaseGrant != null)

  let scope = getGrantTargetLabel(approval.attributes.target)
  if (previewGrants) {
    scope = previewGrants.some((grant) => grant.projects == null)
      ? 'All projects'
      : `${projectCount} ${pluralize(projectCount, 'project')}`
  }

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
        </div>
      </TableCell>
      <TableCell>{scope}</TableCell>
      {previewGrants && (
        <TableCell className="min-w-40 whitespace-normal">
          <p>
            {permissionCount} {pluralize(permissionCount, 'permission')}
          </p>
          {hasDatabaseAccess && <p className="text-sm text-warning">Database access</p>}
        </TableCell>
      )}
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
            <OAuthAppsGrantDetailsSheet
              approval={approval}
              previewGrants={previewGrants}
              onRevoke={canRevoke ? handleOpenRevoke : undefined}
              onCloseAutoFocus={preventDefault}
            />
          )}
          {dialogContent === 'revoke' && (
            <OAuthAppsRevokeDialogContent
              approval={approval}
              databaseAccess={databaseGrant?.databaseAccess}
              projects={databaseGrant?.projects}
              isPreview={previewGrants != null}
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
