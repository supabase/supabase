import { partition, sortBy } from 'lodash'
import { ChevronDownIcon, PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { parseAsBoolean, parseAsString, useQueryState } from 'nuqs'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { CreateRoleDialog } from './CreateRoleDialog'
import { isSupabaseManagedRole } from './Roles.utils'
import { RolesTable } from './RolesTable'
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

  const totalActiveConnections = roles.reduce((total, role) => total + role.activeConnections, 0)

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
      {isSuccess && (
        <Card className="mb-6">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
              <h2 className="font-medium">Project connections</h2>
              <p className="tabular-nums text-foreground-light">
                {maxConnectionLimit
                  ? `${totalActiveConnections} of ${maxConnectionLimit} in use`
                  : `${totalActiveConnections} in use`}
              </p>
            </div>
            {maxConnectionLimit && maxConnectionLimit > 0 ? (
              <div aria-hidden>
                <SparkBar
                  type="horizontal"
                  max={maxConnectionLimit}
                  value={Math.min(totalActiveConnections, maxConnectionLimit)}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}
      <div className="mb-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            ref={searchInputRef}
            size="tiny"
            className="w-52"
            aria-label="Search roles"
            placeholder="Search roles"
            icon={<SearchIcon />}
            value={filterString}
            onChange={(event) => setFilterString(event.target.value)}
            onKeyDown={onSearchInputEscape(filterString, setFilterString)}
            actions={
              filterString && (
                <Button
                  size="tiny"
                  variant="text"
                  aria-label="Clear search"
                  onClick={() => setFilterString('')}
                  className="px-1 mr-1"
                >
                  <XIcon size={12} strokeWidth={2} />
                </Button>
              )
            }
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="tiny" iconRight={<ChevronDownIcon />}>
                {hasActiveConnections ? 'Active roles' : 'All roles'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup
                value={hasActiveConnections ? 'active' : 'all'}
                onValueChange={(value) => setHasActiveConnections(value === 'active')}
              >
                <DropdownMenuRadioItem value="all">All roles</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="active">Active roles</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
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

      <div className="space-y-8">
        {(isLoading || otherRoles.length > 0) && (
          <section aria-labelledby="project-database-roles" className="space-y-3">
            <div className="space-y-1">
              <h2 id="project-database-roles" className="text-lg font-medium">
                Project database roles
              </h2>
              <p className="text-sm text-foreground-light">
                Includes the <code>postgres</code> administrator role and custom roles.
              </p>
            </div>
            <RolesTable
              label="Project database roles"
              roles={otherRoles}
              isLoading={isLoading}
              disabled={!canUpdateRoles}
              onSelectDelete={setSelectedRoleIdToDelete}
            />
          </section>
        )}

        {(isLoading || supabaseRoles.length > 0) && (
          <section aria-labelledby="supabase-managed-roles" className="space-y-3">
            <div className="space-y-1">
              <h2 id="supabase-managed-roles" className="text-lg font-medium">
                Roles managed by Supabase
              </h2>
              <p className="text-sm text-foreground-light">
                Supabase manages these roles for database services and integrations. You can view
                their permissions here.
              </p>
            </div>
            <RolesTable
              label="Roles managed by Supabase"
              roles={supabaseRoles}
              isLoading={isLoading}
              disabled
              onSelectDelete={setSelectedRoleIdToDelete}
            />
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

      <CreateRoleDialog open={isCreatingRole} onClose={() => setIsCreatingRole(false)} />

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
