import { partition, sortBy } from 'lodash'
import { PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Badge, Button, cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { CreateRolePanel } from './CreateRolePanel'
import { RoleRow } from './RoleRow'
import { RoleRowSkeleton } from './RoleRowSkeleton'
import { isSupabaseManagedRole } from './Roles.utils'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { NoSearchResults } from '@/components/ui/NoSearchResults'
import { Shortcut } from '@/components/ui/Shortcut'
import { SparkBar } from '@/components/ui/SparkBar'
import { useDatabaseRoleDeleteMutation } from '@/data/database-roles/database-role-delete-mutation'
import { useDatabaseRolesQuery } from '@/data/database-roles/database-roles-query'
import { useMaxConnectionsQuery } from '@/data/database/max-connections-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useQueryStates } = createQueryHooks('/project/$ref/database/roles')

export const RolesList = () => {
  const { data: project } = useSelectedProjectQuery()

  const searchInputRef = useRef<HTMLInputElement>(null)

  const [{ search: filterString = '', filter: filterType = 'all' }, setFilters] = useQueryStates([
    'search',
    'filter',
  ])
  const setFilterString = (value: string) => void setFilters({ search: value || undefined })
  const setFilterType = (value: 'all' | 'active') =>
    void setFilters({ filter: value === 'all' ? undefined : value })
  const [{ new: isCreatingRoleFlag, delete: selectedRoleIdToDelete }, setRoleQuery] =
    useQueryStates(['new', 'delete'])
  const isCreatingRole = isCreatingRoleFlag === true

  const { can: canUpdateRoles } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.DATABASE_WRITE)

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search roles' }
  )

  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, () => {
    void setFilters(null)
  })

  const { data: maxConnData } = useMaxConnectionsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const maxConnectionLimit = maxConnData?.maxConnections

  const {
    data,
    error,
    isPending: isLoading,
    isError,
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
      void setRoleQuery({ delete: undefined })
    },
  })

  const roles = sortBy(data ?? [], (r) => r.name.toLocaleLowerCase())
  const roleToDelete = roles?.find((role) => role.id.toString() === selectedRoleIdToDelete)

  const filteredRoles = (
    filterType === 'active' ? roles.filter((role) => role.activeConnections > 0) : roles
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
      void setRoleQuery({ delete: undefined })
    }
  }, [isSuccess, selectedRoleIdToDelete, roleToDelete, isSuccessDelete, setRoleQuery])

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center space-x-4">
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
                  aria-label="Clear filter"
                  onClick={() => setFilterString('')}
                  className="p-0 h-5 w-5"
                >
                  <XIcon size={12} strokeWidth={2} />
                </Button>
              )
            }
          />
          <div className="flex items-center border border-strong rounded-full w-min h-[26px]">
            <button
              tabIndex={0}
              className={cn(
                'text-xs w-[80px] h-full text-center rounded-l-full flex items-center justify-center transition',
                filterType === 'all'
                  ? 'bg-overlay-hover text-foreground'
                  : 'hover:bg-surface-200 text-foreground-light'
              )}
              onClick={() => setFilterType('all')}
            >
              All roles
            </button>
            <div className="h-full w-px border-r border-strong"></div>
            <button
              tabIndex={0}
              className={cn(
                'text-xs w-[80px] h-full text-center rounded-r-full flex items-center justify-center transition',
                filterType === 'active'
                  ? 'bg-overlay-hover text-foreground'
                  : 'hover:bg-surface-200 text-foreground-light'
              )}
              onClick={() => setFilterType('active')}
            >
              Active roles
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-6">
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
                  labelBottom="Active connections"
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
          {canUpdateRoles ? (
            <Shortcut
              id={SHORTCUT_IDS.LIST_PAGE_NEW_ITEM}
              label="Add new role"
              onTrigger={() => void setRoleQuery({ new: true })}
              side="bottom"
            >
              <Button
                variant="primary"
                icon={<PlusIcon size={12} />}
                onClick={() => void setRoleQuery({ new: true })}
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

      <div className="flex flex-col gap-y-4">
        {(isLoading || supabaseRoles.length > 0) && (
          <section aria-labelledby="supabase-service-roles">
            <div className="bg-surface-100 border border-default px-card py-3 rounded-t flex items-center space-x-4">
              <h2 id="supabase-service-roles" className="text-sm text-foreground-light">
                Roles managed by Supabase
              </h2>
              <Badge variant="success">Protected</Badge>
            </div>

            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => <RoleRowSkeleton key={i} index={i} />)
              : supabaseRoles.map((role) => (
                  <RoleRow
                    disabled
                    key={role.id}
                    role={role}
                    onSelectDelete={(id) => void setRoleQuery({ delete: id })}
                  />
                ))}
          </section>
        )}

        {(isLoading || otherRoles.length > 0) && (
          <section aria-labelledby="project-database-roles">
            <div className="bg-surface-100 border border-default px-card py-3 rounded-t">
              <div className="space-y-1">
                <h2 id="project-database-roles" className="text-sm text-foreground-light">
                  Project database roles
                </h2>
                <p className="text-xs text-foreground-lighter">
                  Includes the <code>postgres</code> administrator role and custom roles.
                </p>
              </div>
            </div>

            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => <RoleRowSkeleton key={i} index={i} />)
              : otherRoles.map((role) => (
                  <RoleRow
                    key={role.id}
                    disabled={!canUpdateRoles}
                    role={role}
                    onSelectDelete={(id) => void setRoleQuery({ delete: id })}
                  />
                ))}
          </section>
        )}

        {isError && (
          <AlertError
            error={error}
            projectRef={project?.ref}
            subject="Failed to retrieve database roles"
          />
        )}

        {isSuccess && filterString.length > 0 && filteredRoles.length === 0 && (
          <NoSearchResults searchString={filterString} onResetFilter={() => setFilterString('')} />
        )}

        {isSuccess &&
          filterString.length === 0 &&
          filterType === 'active' &&
          filteredRoles.length === 0 && (
            <NoSearchResults
              label="No active roles"
              description="No roles have active connections"
              onResetFilter={() => setFilterType('all')}
            />
          )}
      </div>

      <CreateRolePanel
        visible={isCreatingRole}
        onClose={() => void setRoleQuery({ new: undefined })}
      />

      <ConfirmationModal
        visible={!!roleToDelete}
        loading={isDeleting}
        onCancel={() => void setRoleQuery({ delete: undefined })}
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
