import { createFileRoute } from '@tanstack/react-router'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { legacyLogsReplicaSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/edge-logs')({
  component: LogPage,
  validateSearch: legacyLogsReplicaSearchSchema,
  staticData: { logsLayoutTitle: 'Edge Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()
  const identifier = Route.useSearch({ select: (search) => search.db })

  return (
    <LogsPreviewer
      condensedLayout
      queryType="api"
      projectRef={ref}
      tableName={LogsTableName.EDGE}
      filterOverride={!!identifier ? { identifier } : undefined}
    />
  )
}
