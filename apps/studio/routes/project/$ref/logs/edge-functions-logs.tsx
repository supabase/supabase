import { createFileRoute } from '@tanstack/react-router'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { legacyLogsSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/edge-functions-logs')({
  component: LogPage,
  validateSearch: legacyLogsSearchSchema,
  staticData: { logsLayoutTitle: 'Edge Functions Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()

  return (
    <LogsPreviewer
      condensedLayout
      queryType="fn_edge"
      projectRef={ref}
      tableName={LogsTableName.FN_EDGE}
    />
  )
}
