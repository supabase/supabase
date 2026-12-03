import { Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { useParams } from 'common'
import { FilesBucket as FilesBucketIcon } from 'icons'
import { Table2Icon, UserIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import {
  ListEmpty,
  NothingOpen,
  ProjectShellAddButton,
  ProjectShellAddMenuTrigger,
  ProjectShellLayout,
} from './ProjectShellLayout'
import { ProjectTableView } from './ProjectTableView'
import { AddUserDropdown } from '@/components/interfaces/Auth/Users/AddUserDropdown'
import { UserCard } from '@/components/interfaces/Auth/Users/UserCard'
import { UserOverview } from '@/components/interfaces/Auth/Users/UserOverview'
import { getDisplayName } from '@/components/interfaces/Auth/Users/Users.utils'
import {
  AUTH_USERS_ENTITY,
  entityQueryId,
} from '@/components/interfaces/Explorer/entityQuery.utils'
import { ExplorerBucketView } from '@/components/interfaces/Explorer/ExplorerBucketView'
import { ExplorerLogsView } from '@/components/interfaces/Explorer/ExplorerLogsTab'
import { EXPLORER_LOGS_VIEWS } from '@/components/interfaces/Explorer/ExplorerLogsTab.utils'
import { CreateBucketModal } from '@/components/interfaces/Storage/FilesBuckets/CreateBucketModal'
import {
  ExplorerNavPanel,
  rowClassName,
} from '@/components/layouts/ExplorerLayout/ExplorerLayout.constants'
import { ExplorerNavLogs } from '@/components/layouts/ExplorerLayout/ExplorerNavLogs'
import { ExplorerNavTables } from '@/components/layouts/ExplorerLayout/ExplorerNavTables'
import { AlertError } from '@/components/ui/AlertError'
import { useUserQuery } from '@/data/auth/user-query'
import { useUsersInfiniteQuery } from '@/data/auth/users-infinite-query'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { usePaginatedBucketsQuery, type Bucket } from '@/data/storage/buckets-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { isCapabilitySupported, type ProjectCapability } from '@/lib/project-types/project-types'
import { useTableEditorStateSnapshot } from '@/state/table-editor'

/*
 * The pages of a lightweight project. Each is the Explorer's shape: its list in the sidebar, built
 * from the Explorer's own panels, and the open item beside it using the Explorer's views.
 */

// Data

/** Lightweight projects keep their tables in `public`, so there's no schema to pick */
const DATA_SCHEMA = 'public'

export const ProjectDataLayout = () => {
  const navigate = useNavigate()
  const { ref, schema, name } = useParams()
  const tableEditor = useTableEditorStateSnapshot()
  const { can: canCreateTables } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_WRITE
  )

  return (
    <ProjectShellLayout
      product="Data"
      action={
        <ProjectShellAddButton
          label="New table"
          disabledReason={
            canCreateTables ? undefined : 'You need additional permissions to create tables'
          }
          onClick={() => tableEditor.onAddTable()}
        />
      }
      sidebar={
        <ExplorerNavTables
          schema={DATA_SCHEMA}
          activeQueryId={schema && name ? entityQueryId({ schema, name }) : undefined}
          onOpenEntity={(entity) => {
            if (!ref) return
            void navigate({
              to: '/project/$ref/data/$schema/$name',
              params: { ref, schema: entity.schema, name: entity.name },
            })
          }}
        />
      }
    >
      <Outlet />
    </ProjectShellLayout>
  )
}

export const ProjectDataIndex = () => (
  <NothingOpen icon={<Table2Icon size={20} strokeWidth={1.5} />}>
    Pick a table to see its rows
  </NothingOpen>
)

export const ProjectTablePage = ({ schema, name }: { schema: string; name: string }) => (
  <ProjectTableView entity={{ schema, name, type: ENTITY_TYPE.TABLE }} />
)

// Files

const isFilesBucket = (bucket: Bucket) => !('type' in bucket) || bucket.type === 'STANDARD'

export const ProjectFilesLayout = () => {
  const { ref, bucketId } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const [search, setSearch] = useState('')
  const [isCreateBucketOpen, setIsCreateBucketOpen] = useState(false)
  const { can: canCreateBuckets } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.STORAGE_WRITE
  )
  const { data, error, isPending, isError } = usePaginatedBucketsQuery({
    projectRef: project?.ref,
    sortColumn: 'name',
    sortOrder: 'asc',
  })
  const query = search.trim().toLowerCase()
  const buckets = (data?.pages.flat() ?? [])
    .filter(isFilesBucket)
    .filter((bucket) => bucket.name.toLowerCase().includes(query))

  return (
    <ProjectShellLayout
      product="Files"
      action={
        <ProjectShellAddButton
          label="New bucket"
          disabledReason={
            canCreateBuckets ? undefined : 'You need additional permissions to create buckets'
          }
          onClick={() => setIsCreateBucketOpen(true)}
        />
      }
      sidebar={
        <ExplorerNavPanel
          label="Buckets"
          search={search}
          setSearch={setSearch}
          searchPlaceholder="Search buckets"
        >
          <nav
            aria-label="Buckets"
            className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto p-3"
          >
            {isPending && <GenericSkeletonLoader className="px-2" />}
            {isError && <AlertError error={error} subject="Failed to retrieve buckets" />}
            {!isPending && !isError && buckets.length === 0 && (
              <ListEmpty>{query ? 'No buckets match' : 'No buckets yet'}</ListEmpty>
            )}
            {ref &&
              buckets.map((bucket) => (
                <Link
                  key={bucket.id}
                  to="/project/$ref/files/$bucketId"
                  params={{ ref, bucketId: bucket.id }}
                  aria-current={bucket.id === bucketId ? 'page' : undefined}
                  className={rowClassName(bucket.id === bucketId)}
                >
                  <FilesBucketIcon size={14} strokeWidth={1.5} className="shrink-0" />
                  <span className="flex-1 truncate">{bucket.name}</span>
                  {bucket.public && <span className="text-xs text-foreground-lighter">Public</span>}
                </Link>
              ))}
          </nav>
        </ExplorerNavPanel>
      }
    >
      <Outlet />
      <CreateBucketModal open={isCreateBucketOpen} onOpenChange={setIsCreateBucketOpen} />
    </ProjectShellLayout>
  )
}

export const ProjectFilesIndex = () => (
  <NothingOpen icon={<FilesBucketIcon size={20} strokeWidth={1.5} />}>
    Pick a bucket to see its files
  </NothingOpen>
)

export const ProjectBucketPage = () => <ExplorerBucketView />

// Users

export const ProjectUsersLayout = () => {
  const { ref, userId } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const [search, setSearch] = useState('')
  const keywords = useDebounce(search.trim(), 300)
  const { data, error, isPending, isError } = useUsersInfiniteQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    keywords,
  })
  const users = data?.pages.flatMap((page) => page.result) ?? []

  return (
    <ProjectShellLayout
      product="Users"
      action={<AddUserDropdown trigger={<ProjectShellAddMenuTrigger label="Add user" />} />}
      sidebar={
        <ExplorerNavPanel
          label="Users"
          search={search}
          setSearch={setSearch}
          searchPlaceholder="Search users"
        >
          <nav
            aria-label="Users"
            className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto p-3"
          >
            {ref && (
              <Link
                to="/project/$ref/users"
                params={{ ref }}
                aria-current={userId === undefined ? 'page' : undefined}
                className={rowClassName(userId === undefined)}
              >
                <UsersIcon size={14} strokeWidth={1.5} className="shrink-0" />
                <span className="truncate">All users</span>
              </Link>
            )}
            <p className="px-2 pb-1 pt-3 text-xs text-foreground-lighter">
              {keywords ? 'Matching' : 'Recent'}
            </p>
            {isPending && <GenericSkeletonLoader className="px-2" />}
            {isError && <AlertError error={error} subject="Failed to retrieve users" />}
            {!isPending && !isError && users.length === 0 && (
              <ListEmpty>{keywords ? 'No users match' : 'No users yet'}</ListEmpty>
            )}
            {ref &&
              users.map((user) => {
                if (!user.id) return null
                const isActive = user.id === userId
                return (
                  <Link
                    key={user.id}
                    to="/project/$ref/users/$userId"
                    params={{ ref, userId: user.id }}
                    aria-current={isActive ? 'page' : undefined}
                    className={rowClassName(isActive)}
                  >
                    <UserIcon size={14} strokeWidth={1.5} className="shrink-0" />
                    <span className="truncate">
                      {getDisplayName(user, user.email ?? user.phone ?? user.id)}
                    </span>
                  </Link>
                )
              })}
          </nav>
        </ExplorerNavPanel>
      }
    >
      <Outlet />
    </ProjectShellLayout>
  )
}

/** Everyone who can sign in, as rows: the view the Explorer gives `auth.users` */
// Add user lives in the page header here, so the table leaves its own out
export const ProjectUsersIndex = () => (
  <ProjectTableView entity={AUTH_USERS_ENTITY} hideRelationAddAction />
)

/** One user: who they are, how they sign in, and what can be done about them */
export const ProjectUserPage = ({ userId }: { userId: string }) => {
  const navigate = useNavigate()
  const { data: project } = useSelectedProjectQuery()
  const {
    data: user,
    error,
    isPending,
    isError,
  } = useUserQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    userId,
  })

  return (
    <div className="h-full overflow-y-auto">
      {isPending && <GenericSkeletonLoader className="p-6" />}
      {isError && <AlertError error={error} subject="Failed to retrieve user" />}
      {!isPending && !isError && !user && (
        <NothingOpen icon={<UserIcon size={20} strokeWidth={1.5} />}>
          This user wasn't found. They may have been deleted.
        </NothingOpen>
      )}
      {user && (
        <div className="mx-auto flex w-full max-w-2xl flex-col">
          <UserCard user={user} className="pb-3" />
          <UserOverview
            user={user}
            onDeleteSuccess={() => {
              if (project)
                void navigate({ to: '/project/$ref/users', params: { ref: project.ref } })
            }}
          />
        </div>
      )}
    </div>
  )
}

// Logs

/** Log views for products the project has, so a Spark project isn't offered Edge Functions */
const VIEW_CAPABILITIES: Partial<Record<string, ProjectCapability>> = {
  realtime: 'realtime',
  'edge-functions': 'edgeFunctions',
}

export const ProjectLogsPage = () => {
  const navigate = useNavigate()
  const { ref } = useParams()
  const { projectType } = useSelectedProjectType()
  const views = EXPLORER_LOGS_VIEWS.filter((view) => {
    const capability = VIEW_CAPABILITIES[view.id]
    return capability === undefined || isCapabilitySupported(projectType.id, capability)
  })

  return (
    <ProjectShellLayout
      product="Logs"
      sidebar={<ExplorerNavLogs logsPathname={`/project/${ref}/logs`} views={views} />}
    >
      <ExplorerLogsView
        onOpenUser={(userId) => {
          if (ref) void navigate({ to: '/project/$ref/users/$userId', params: { ref, userId } })
        }}
      />
    </ProjectShellLayout>
  )
}
