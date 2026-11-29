import { partition, sortBy } from 'lodash'
import { PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { parseAsBoolean, parseAsString, useQueryState } from 'nuqs'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button, Checkbox, Label, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { CreateRolePanel } from './CreateRolePanel'
import { RoleRow } from './RoleRow'
import { RoleRowSkeleton } from './RoleRowSkeleton'
import { isSupabaseManagedRole } from './Roles.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { NoSearchResults } from '@/components/ui/NoSearchResults'
import { Shortcut } from '@/components/ui/Shortcut'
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
  const searchInputRef = useRef<HTMLInputElement>(null)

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
    mutate: deleteDatabaseRole,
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
  const roleToDelete = roles?.find((role) => role.id.toString() === selectedRoleIdToDelete)

  const filteredRoles = (
    hasActiveConnections ? roles.filter((role) => role.activeConnections > 0) : roles
  ).filter((role) => role.name.includes(filterString))
  const [supabaseRoles, otherRoles] = partition(filteredRoles, isSupabaseManagedRole)

  const totalActiveConnections = roles
    .map((role) => role.activeConnections)
    .reduce((a, b) => a + b, 0)
  // order the roles with active connections by number of connections, most connections first
  const rolesWithActiveConnections = sortBy(
    roles.filter((role) => role.activeConnections > 0),
    (r) => -r.activeConnections
  )

  const deleteRole = async () => {
    if (!project) return console.error('Project is required')
    if (!roleToDelete) return console.error('Failed to delete role: role is missing')
    deleteDatabaseRole({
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
      <div className="mb-4 flex">
        <Tooltip>
          <TooltipTrigger>
            <div className="w-44">
              <SparkBar
                type="horizontal"
                // if the maxConnectionLimit is undefined, set totalActiveConnections so that
                // the width of the bar is set to 100%
                max={maxConnectionLimit || totalActiveConnections}
                value={totalActiveConnections}
                barClass={
                  maxConnectionLimit === 0 || maxConnectionLimit === undefined
                    ? 'bg-foreground'
                    : totalActiveConnections > 0.9 * maxConnectionLimit
                      ? 'bg-destructive'
                      : totalActiveConnections > 0.75 * maxConnectionLimit
                        ? 'bg-warning'
                        : undefined
                }
                labelTop={
                  Number.isInteger(maxConnectionLimit)
                    ? `${totalActiveConnections}/${maxConnectionLimit}`
                    : `${totalActiveConnections}`
                }
                labelTopClass="text-xs"
                labelBottom="Project active connections"
                labelBottomClass="text-xs"
              />
            </div>
          </TooltipTrigger>
          <TooltipContent align="start" side="bottom" className="space-y-1">
            <p className="text-foreground-light pr-2">Connections by roles:</p>
            {rolesWithActiveConnections.map((role) => (
              <div key={role.id}>
                {role.name}: {role.activeConnections}
              </div>
            ))}
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="mb-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            ref={searchInputRef}
            size="tiny"
            className="w-52"
            placeholder="Search for a role"
            icon={<SearchIcon />}
            value={filterString}
            onChange={(event) => setFilterString(event.target.value)}
            onKeyDown={onSearchInputEscape(filterString, setFilterString)}
            actions={
              filterString && (
                <Button
                  size="tiny"
                  variant="text"
                  onClick={() => setFilterString('')}
                  className="px-1 mr-1"
                >
                  <XIcon size={12} strokeWidth={2} />
                </Button>
              )
            }
          />
          <div className="flex items-center gap-2">
            <Checkbox
              id="roles-active-connections"
              checked={hasActiveConnections}
              onCheckedChange={(checked) => setHasActiveConnections(checked === true)}
            />
            <Label htmlFor="roles-active-connections">Has active connections</Label>
          </div>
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

      <div className="space-y-6">
        {(isLoading || otherRoles.length > 0) && (
          <section aria-labelledby="project-database-roles" className="space-y-2">
            <h2 id="project-database-roles" className="text-sm font-medium">
              Project database roles
            </h2>
            <div>
              {isLoading
                ? Array.from({ length: 3 }).map((_, i) => <RoleRowSkeleton key={i} index={i} />)
                : otherRoles.map((role) => (
                    <RoleRow
                      key={role.id}
                      disabled={!canUpdateRoles}
                      role={role}
                      onSelectDelete={setSelectedRoleIdToDelete}
                    />
                  ))}
            </div>
          </section>
        )}

        {(isLoading || supabaseRoles.length > 0) && (
          <section aria-labelledby="supabase-managed-roles" className="space-y-2">
            <h2 id="supabase-managed-roles" className="text-sm font-medium">
              Roles managed by Supabase
            </h2>
            <div>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => <RoleRowSkeleton key={i} index={i} />)
                : supabaseRoles.map((role) => (
                    <RoleRow
                      disabled
                      key={role.id}
                      role={role}
                      onSelectDelete={setSelectedRoleIdToDelete}
                    />
                  ))}
            </div>
          </section>
        )}
      </div>

      {isSuccess && filteredRoles.length === 0 && (filterString || hasActiveConnections) && (
        <NoSearchResults
          label="No matching roles"
          description="Clear the filters to see all roles."
          onResetFilter={resetFilters}
        />
      )}

      <CreateRolePanel visible={isCreatingRole} onClose={() => setIsCreatingRole(false)} />

      <ConfirmationModal
        visible={!!roleToDelete}
        loading={isDeleting}
        onCancel={() => setSelectedRoleIdToDelete(null)}
        title={`Confirm to delete role "${roleToDelete?.name}"`}
        onConfirm={deleteRole}
      >
        <p className="text-sm">
          This will automatically revoke any membership of this role in other roles, and this action
          cannot be undone.
        </p>
      </ConfirmationModal>
    </>
  )
}
