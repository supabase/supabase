import { createFileRoute } from '@tanstack/react-router'

import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { legacyLogsSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/pipelines-logs')({
  component: LogPage,
  validateSearch: legacyLogsSearchSchema,
  staticData: { logsLayoutTitle: 'Pipelines Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()

  return <LogsPreviewer condensedLayout queryType="pipelines" projectRef={ref} />
}
