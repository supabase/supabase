import { createFileRoute } from '@tanstack/react-router'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { legacyLogsSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/multigres-logs')({
  component: LogPage,
  validateSearch: legacyLogsSearchSchema,
  staticData: { logsLayoutTitle: 'Multigres Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()

  return (
    <LogsPreviewer
      condensedLayout
      queryType="multigres"
      projectRef={ref}
      tableName={LogsTableName.MULTIGRES}
    />
  )
}
