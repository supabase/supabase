import { createFileRoute, Outlet } from '@tanstack/react-router'
import { safeLocalStorage } from 'common'

import { EditorBaseLayout } from '@/components/layouts/editors/EditorBaseLayout'
import { TableEditorLayout } from '@/components/layouts/TableEditorLayout/TableEditorLayout'
import { TableEditorMenu } from '@/components/layouts/TableEditorLayout/TableEditorMenu'
import { schemasQueryOptions } from '@/data/database/schemas-query'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { entityTypesInfiniteQueryOptions } from '@/data/entity-types/entity-types-infinite-query'
import { isValidConnString } from '@/data/fetchers'
import { projectDetailQueryOptions } from '@/data/projects/project-detail-query'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'

function getEntityTypesSort(): 'alphabetical' | 'grouped-alphabetical' {
  const item = safeLocalStorage.getItem('table-editor-sort')
  if (!item) return 'alphabetical'
  try {
    const parsed = JSON.parse(item)
    return parsed === 'grouped-alphabetical' ? 'grouped-alphabetical' : 'alphabetical'
  } catch {
    return 'alphabetical'
  }
}

export const Route = createFileRoute('/project/$ref/editor')({
  loaderDeps: ({ search }) => {
    const schema = (search as Record<string, unknown>).schema
    return { schema: typeof schema === 'string' && schema.length > 0 ? schema : 'public' }
  },
  loader: ({ context, params, deps, cause }) => {
    if (!params.ref || params.ref === '_') return

    void (async () => {
      const project = await context.queryClient.ensureQueryData(
        projectDetailQueryOptions({
          ref: params.ref,
          skipWake: cause === 'preload',
        })
      )
      if (
        !isValidConnString(project.connectionString) ||
        (IS_PLATFORM && project.status !== PROJECT_STATUS.ACTIVE_HEALTHY)
      ) {
        return
      }

      const connectionString = project.connectionString
      await Promise.allSettled([
        context.queryClient.ensureQueryData(
          schemasQueryOptions({
            projectRef: project.ref,
            connectionString,
          })
        ),
        context.queryClient.ensureInfiniteQueryData(
          entityTypesInfiniteQueryOptions({
            projectRef: project.ref,
            connectionString,
            schemas: [deps.schema],
            sort: getEntityTypesSort(),
            filterTypes: Object.values(ENTITY_TYPE),
            excludePartitions: true,
          })
        ),
      ])
    })().catch(() => {})
  },
  component: TableEditorShell,
})

// All three editor leaves (index, $id, new) share identical layout
// wrapping (DefaultLayout > EditorBaseLayout > TableEditorLayout). DefaultLayout is provided by the parent
// `routes/project/$ref.tsx` shell, so this file only adds the
// editor-specific layers.
//
// Note on the ProjectLayoutWithAuth chain: EditorBaseLayout always
// wraps in <ProjectLayoutWithAuth>. TableEditorLayout *also* wraps in
// one — but only on its no-permission path; the happy path returns
// `<>{children}<SaveQueueActionBar/></>` so no double-wrap occurs in
// normal use. Mirrors current Next behaviour exactly.
function TableEditorShell() {
  return (
    <EditorBaseLayout
      productMenu={<TableEditorMenu />}
      product="Table Editor"
      productMenuClassName="overflow-y-hidden"
    >
      <TableEditorLayout>
        <Outlet />
      </TableEditorLayout>
    </EditorBaseLayout>
  )
}
