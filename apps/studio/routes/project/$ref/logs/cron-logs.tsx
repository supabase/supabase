// select * from cron.job_run_details where jobid = '1' order by start_time desc limit 10

import { createFileRoute } from '@tanstack/react-router'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { legacyLogsSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/cron-logs')({
  component: LogPage,
  validateSearch: legacyLogsSearchSchema,
  staticData: { logsLayoutTitle: 'Cron Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()

  return (
    <LogsPreviewer
      projectRef={ref}
      condensedLayout={true}
      tableName={LogsTableName.PG_CRON}
      queryType={'pg_cron'}
    />
  )
}
