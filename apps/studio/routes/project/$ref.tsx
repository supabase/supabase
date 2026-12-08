import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'
import { z } from 'zod'

import {
  CONNECT_FRAMEWORK_KEYS,
  CONNECT_FRAMEWORK_VARIANT_KEYS,
  CONNECT_TABS,
  CONNECTION_STRING_METHODS,
  MCP_CLIENT_KEYS,
  WAREHOUSE_QUERY_ENGINES,
} from '@/components/interfaces/ConnectSheet/Connect.constants'
import { ASSISTANT_HANDOFF_QUERY_PARAM } from '@/components/interfaces/Support/SupportAssistant.utils'
import { DefaultLayout } from '@/components/layouts/DefaultLayout'
import { searchBoolean, searchEnum, searchString } from '@/lib/search-params'

const ProjectSearchSchema = z.object({
  showConnect: searchBoolean(),
  connectTab: searchEnum(CONNECT_TABS),
  framework: searchEnum(CONNECT_FRAMEWORK_KEYS),
  using: searchEnum(CONNECT_FRAMEWORK_VARIANT_KEYS),
  method: searchEnum(CONNECTION_STRING_METHODS),
  // Kept as string because child routes under `/project/$ref` (e.g. `/integrations`)
  // also use `?type=` and `?source=` with their own value domains; narrowing them here
  // would strip child route params before the child validator runs.
  type: searchString(),
  mcpClient: searchEnum(MCP_CLIENT_KEYS),
  warehouseQueryEngine: searchEnum(WAREHOUSE_QUERY_ENGINES),
  source: searchString(),
  upgradeInitiated: searchBoolean(),
  trackingId: searchString(),
  [ASSISTANT_HANDOFF_QUERY_PARAM]: searchString(),
})

export const Route = createFileRoute('/project/$ref')({
  validateSearch: ProjectSearchSchema,
  component: ProjectShell,
})

function ProjectShell() {
  const shouldSkipLayout = useMatches({
    select: (matches) => matches.some((match) => match.staticData.skipProjectLayout),
  })
  if (shouldSkipLayout) return <Outlet />

  return (
    <DefaultLayout>
      <Outlet />
    </DefaultLayout>
  )
}
