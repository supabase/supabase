import { partition, sortBy } from 'lodash'
import { ChevronDownIcon, PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { parseAsBoolean, parseAsString, useQueryState } from 'nuqs'
import { useCallback, useEffect, useRef, useState, type RefCallback } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  InputGroupButton,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'

import { CreateRoleDialog } from './CreateRoleDialog'
import { ResetRolePasswordDialog } from './ResetRolePasswordDialog'
import { RolePermissionsDialog } from './RolePermissionsDialog'
import { isSupabaseManagedRole } from './Roles.utils'
import { RolesTable } from './RolesTable'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { Shortcut } from '@/components/ui/Shortcut'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { SparkBar } from '@/components/ui/SparkBar'
import { useDatabaseRoleDeleteMutation } from '@/data/database-roles/database-role-delete-mutation'
import { useDatabaseRolesQuery } from '@/data/database-roles/database-roles-query'
import { useMaxConnectionsQuery } from '@/data/database/max-connections-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

export const RolesList = () => {
  const { data: project } = useSelectedProjectQuery()

  const [filterString, setFilterString] = useState('')
  const [hasActiveConnections, setHasActiveConnections] = useState(false)
  const [permissionsRoleId, setPermissionsRoleId] = useState<string | null>(null)
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false)
  const [resetPasswordRoleId, setResetPasswordRoleId] = useState<string | null>(null)
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const rowRefs = useRef(new Map<string, HTMLTableRowElement>())

  const { can: canUpdateRoles } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.DATABASE_WRITE)

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search roles' }
  )

  const resetFilters = () => {
    setFilterString('')
    setHasActiveConnections(false)
  }

  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, resetFilters)

  const { data: maxConnData } = useMaxConnectionsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const maxConnectionLimit = maxConnData?.maxConnections

  const {
    data,
    isPending: isLoading,
    isSuccess,
  } = useDatabaseRolesQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  const {
    mutateAsync: deleteDatabaseRole,
    isPending: isDeleting,
    isSuccess: isSuccessDelete,
  } = useDatabaseRoleDeleteMutation({
    onSuccess: () => {
      toast.success(`Successfully deleted role`)
      setSelectedRoleIdToDelete(null)
    },
  })

  const [isCreatingRole, setIsCreatingRole] = useQueryState(
    'new',
    parseAsBoolean.withDefault(false)
  )

  const [selectedRoleIdToDelete, setSelectedRoleIdToDelete] = useQueryState('delete', parseAsString)
  const roles = sortBy(data ?? [], (r) => r.name.toLocaleLowerCase())
  const roleToDelete = roles.find((role) => role.id.toString() === selectedRoleIdToDelete)
  // Keep dialogs on the unfiltered list so Active roles / search cannot unmount them mid-edit
  const permissionsRole = roles.find((role) => role.id.toString() === permissionsRoleId)
  const resetPasswordRole = roles.find((role) => role.id.toString() === resetPasswordRoleId)

  const filteredRoles = (
    hasActiveConnections ? roles.filter((role) => role.activeConnections > 0) : roles
  ).filter((role) => role.name.toLowerCase().includes(filterString.toLowerCase()))
  const [supabaseRoles, otherRoles] = partition(filteredRoles, isSupabaseManagedRole)
  const hasFilters = filterString.length > 0 || hasActiveConnections

  const totalActiveConnections = roles.reduce((total, role) => total + role.activeConnections, 0)

  const getRowRef = useCallback((roleId: string): RefCallback<HTMLTableRowElement> => {
    return (node) => {
      if (node) rowRefs.current.set(roleId, node)
      else rowRefs.current.delete(roleId)
    }
  }, [])

  const openPermissions = (roleId: string) => {
    setPermissionsRoleId(roleId)
    setIsPermissionsOpen(true)
  }

  const openResetPassword = (roleId: string) => {
    setResetPasswordRoleId(roleId)
    setIsResetPasswordOpen(true)
  }

  useEffect(() => {
    if (permissionsRoleId && !permissionsRole) {
      setPermissionsRoleId(null)
      setIsPermissionsOpen(false)
    }
  }, [permissionsRoleId, permissionsRole])

  useEffect(() => {
    if (resetPasswordRoleId && !resetPasswordRole) {
      setResetPasswordRoleId(null)
      setIsResetPasswordOpen(false)
    }
  }, [resetPasswordRoleId, resetPasswordRole])

  const deleteRole = async () => {
    if (!project) return console.error('Project is required')
    if (!roleToDelete) return console.error('Failed to delete role: role is missing')
    await deleteDatabaseRole({
      projectRef: project.ref,
      connectionString: project.connectionString,
      id: roleToDelete.id,
    })
  }

  useEffect(() => {
    if (isSuccess && !!selectedRoleIdToDelete && !roleToDelete && !isSuccessDelete) {
      toast('Role cannot be found')
      setSelectedRoleIdToDelete(null)
    }
  }, [isSuccess, selectedRoleIdToDelete, roleToDelete, isSuccessDelete, setSelectedRoleIdToDelete])

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            ref={searchInputRef}
            size="tiny"
            containerClassName="w-52 max-w-full"
            className="min-w-0"
            aria-label="Search roles"
            placeholder="Search roles"
            icon={<SearchIcon />}
            value={filterString}
            onChange={(event) => setFilterString(event.target.value)}
            onKeyDown={onSearchInputEscape(filterString, setFilterString)}
            actions={
              filterString && (
                <InputGroupButton
                  aria-label="Clear search"
                  onClick={() => setFilterString('')}
                  icon={<XIcon />}
                />
              )
            }
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="tiny"
                variant={hasActiveConnections ? 'default' : 'dashed'}
                iconRight={<ChevronDownIcon />}
              >
                {hasActiveConnections ? 'Active roles only' : 'All roles'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-auto min-w-0 whitespace-nowrap">
              <DropdownMenuRadioGroup
                value={hasActiveConnections ? 'active' : 'all'}
                onValueChange={(value) => setHasActiveConnections(value === 'active')}
              >
                <DropdownMenuRadioItem value="all">All roles</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="active">Active roles only</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          {hasFilters && (
            <ShortcutTooltip
              shortcutId={SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS}
              label="Clear filters"
            >
              <Button size="tiny" variant="text" onClick={resetFilters}>
                Clear filters
              </Button>
            </ShortcutTooltip>
          )}
        </div>
        <div>
          {canUpdateRoles ? (
            <Shortcut
              id={SHORTCUT_IDS.LIST_PAGE_NEW_ITEM}
              label="Add new role"
              onTrigger={() => setIsCreatingRole(true)}
              side="bottom"
            >
              <Button
                variant="primary"
                icon={<PlusIcon size={12} />}
                onClick={() => setIsCreatingRole(true)}
              >
                Add role
              </Button>
            </Shortcut>
          ) : (
            <ButtonTooltip
              variant="primary"
              disabled
              icon={<PlusIcon size={12} />}
              tooltip={{
                content: {
                  side: 'bottom',
                  text: 'You need additional permissions to add a new role',
                },
              }}
            >
              Add role
            </ButtonTooltip>
          )}
        </div>
      </div>

      <div className="space-y-10">
        {(isLoading || otherRoles.length > 0) && (
          <section aria-labelledby="project-database-roles" className="space-y-4">
            <div className="space-y-0.5">
              <h2 id="project-database-roles" className="text-lg font-medium">
                Project database roles
              </h2>
              <p className="text-sm text-foreground-light">
                Roles for your applications and database administration.
              </p>
            </div>
            <RolesTable
              label="Project database roles"
              roles={otherRoles}
              isLoading={isLoading}
              disabled={!canUpdateRoles}
              getRowRef={getRowRef}
              onSelectEdit={openPermissions}
              onSelectResetPassword={openResetPassword}
              onSelectDelete={setSelectedRoleIdToDelete}
            />
          </section>
        )}

        {(isLoading || supabaseRoles.length > 0) && (
          <section aria-labelledby="supabase-managed-roles" className="space-y-4">
            <div className="space-y-0.5">
              <h2 id="supabase-managed-roles" className="text-lg font-medium">
                Roles managed by Supabase
              </h2>
              <p className="text-sm text-foreground-light">
                Roles for Supabase services and partner integrations.
              </p>
            </div>
            <RolesTable
              label="Roles managed by Supabase"
              roles={supabaseRoles}
              isLoading={isLoading}
              disabled
              getRowRef={getRowRef}
              onSelectEdit={openPermissions}
              onSelectResetPassword={openResetPassword}
              onSelectDelete={setSelectedRoleIdToDelete}
            />
          </section>
        )}
      </div>

      {isSuccess && filteredRoles.length === 0 && (
        <RolesTable
          label="Database roles"
          roles={[]}
          isLoading={false}
          disabled={!canUpdateRoles}
          onSelectEdit={openPermissions}
          onSelectResetPassword={openResetPassword}
          onSelectDelete={setSelectedRoleIdToDelete}
          emptyDescription={
            filterString
              ? `Your search for “${filterString}” did not return any results`
              : 'No roles have active connections.'
          }
        />
      )}

      {isSuccess && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-foreground-muted">
          <div className="flex flex-col flex-wrap items-center gap-3">
            {!!maxConnectionLimit && maxConnectionLimit > 0 && (
              <div aria-hidden className="w-40">
                <SparkBar
                  type="horizontal"
                  max={maxConnectionLimit}
                  value={Math.min(totalActiveConnections, maxConnectionLimit)}
                />
              </div>
            )}
            <p className="tabular-nums">
              {maxConnectionLimit
                ? `${totalActiveConnections} of ${maxConnectionLimit} connections in use`
                : `${totalActiveConnections} connections in use`}
            </p>
          </div>
        </div>
      )}

      <CreateRoleDialog open={isCreatingRole} onClose={() => setIsCreatingRole(false)} />

      {permissionsRole && (
        <RolePermissionsDialog
          role={permissionsRole}
          open={isPermissionsOpen}
          disabled={isSupabaseManagedRole(permissionsRole) || !canUpdateRoles}
          onRestoreFocus={() => {
            const row = rowRefs.current.get(String(permissionsRole.id))
            if (row) row.focus()
            else searchInputRef.current?.focus()
          }}
          onOpenChange={setIsPermissionsOpen}
        />
      )}

      {resetPasswordRole && (
        <ResetRolePasswordDialog
          role={resetPasswordRole}
          open={isResetPasswordOpen}
          onOpenChange={setIsResetPasswordOpen}
        />
      )}

      <AlertDialog
        open={!!roleToDelete}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setSelectedRoleIdToDelete(null)
        }}
      >
        <AlertDialogContent
          onEscapeKeyDown={(event) => {
            if (isDeleting) event.preventDefault()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete role</AlertDialogTitle>
            <AlertDialogDescription>
              Deleting “{roleToDelete?.name}” also revokes its membership in other roles. This
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="danger" loading={isDeleting} onClick={deleteRole}>
              Delete role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
