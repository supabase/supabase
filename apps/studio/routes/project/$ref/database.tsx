import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'
import { z } from 'zod'

import { DatabaseLayout } from '@/components/layouts/DatabaseLayout/DatabaseLayout'
import { searchString } from '@/lib/search-params'

// TODO(FE-3191): remove temporary child search keys (`search`, `cluster_id`, `destinationType`)
// in PR 7 once `/database/policies` and `/database/pipelines/**` declare their own `validateSearch`.
// Avoid `.passthrough()` here: an index signature on any route widens TanStack Router's
// `PartialMergeAllObject` (`FullSearchSchema` / `FullSearchSchemaInput`) to `{ [x: string]: unknown }`.
const DatabaseSearchSchema = z.object({
  schema: searchString(),
  search: searchString(),
  cluster_id: searchString(),
  destinationType: searchString(),
})

export const Route = createFileRoute('/project/$ref/database')({
  validateSearch: DatabaseSearchSchema,
  component: DatabaseShell,
})

function DatabaseShell() {
  const shouldSkipLayout = useMatches({
    select: (matches) => matches.some((match) => match.staticData.skipDatabaseLayout),
  })
  // useMatches() returns a fresh array reference on every router tick, which
  // re-renders the shell (and its subtree, e.g. DatabaseLayout → ProjectLayout
  // → the route content) even when the leaf staticData hasn't changed. The
  // `select` form lets TanStack compare the selected value (a string) and
  // only re-render when it actually changes — required to keep heavy children
  // like ReactFlow stable, otherwise their internal compose-refs chain runs
  // setRef → setState every render and trips React's max-update-depth.
  const title = useMatches({
    select: (matches) => {
      // Walk up from the leaf to the nearest match that declares a title.
      // Section layouts like `database/triggers.tsx` set `databaseLayoutTitle`
      // while their leaf children (`triggers/data`, `triggers/event`, the
      // index) don't, so a leaf-only read would drop the title to ''.
      for (let i = matches.length - 1; i >= 0; i--) {
        const title = matches[i]?.staticData.databaseLayoutTitle
        if (typeof title === 'string') return title
      }
      return ''
    },
  })

  if (shouldSkipLayout) {
    return <Outlet />
  }

  return (
    <DatabaseLayout title={title}>
      <Outlet />
    </DatabaseLayout>
  )
}
