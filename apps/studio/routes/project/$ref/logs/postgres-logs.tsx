import { createFileRoute } from '@tanstack/react-router'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { legacyLogsReplicaSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/postgres-logs')({
  component: LogPage,
  validateSearch: legacyLogsReplicaSearchSchema,
  staticData: { logsLayoutTitle: 'Postgres Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()
  const identifier = Route.useSearch({ select: (search) => search.db })

  return (
    <LogsPreviewer
      condensedLayout
      queryType="database"
      projectRef={ref}
      tableName={LogsTableName.POSTGRES}
      filterOverride={!!identifier ? { identifier } : undefined}
    />
  )
}
