import { createFileRoute } from '@tanstack/react-router'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { LogsTableEmptyState } from '@/components/interfaces/Settings/Logs/LogsTableEmptyState'
import { legacyLogsReplicaSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/postgrest-logs')({
  component: LogPage,
  validateSearch: legacyLogsReplicaSearchSchema,
  staticData: { logsLayoutTitle: 'Postgrest Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()
  const identifier = Route.useSearch({ select: (search) => search.db })

  return (
    <LogsPreviewer
      condensedLayout
      queryType="postgrest"
      projectRef={ref}
      tableName={LogsTableName.POSTGREST}
      EmptyState={
        <LogsTableEmptyState
          title="No results found"
          description="Only errors are captured into PostgREST logs by default. Check the API Gateway logs for HTTP requests."
        />
      }
      filterOverride={!!identifier ? { identifier } : undefined}
    />
  )
}
