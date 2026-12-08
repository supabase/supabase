import { createFileRoute } from '@tanstack/react-router'
import { LogoLoader } from 'ui'

import { LogsTableName } from '@/components/interfaces/Settings/Logs/Logs.constants'
import { LogsPreviewer } from '@/components/interfaces/Settings/Logs/LogsPreviewer'
import { useSupavisorConfigurationQuery } from '@/data/database/supavisor-configuration-query'
import { legacyLogsReplicaSearchSchema } from '@/hooks/analytics/useLogsUrlState'

export const Route = createFileRoute('/project/$ref/logs/pooler-logs')({
  component: LogPage,
  validateSearch: legacyLogsReplicaSearchSchema,
  staticData: { logsLayoutTitle: 'Pooler Logs' },
})

function LogPage() {
  const { ref } = Route.useParams()
  const identifier = Route.useSearch({ select: (search) => search.db })
  const { isPending: isLoading } = useSupavisorConfigurationQuery({ projectRef: ref })

  // this prevents initial load of pooler logs before config has been retrieved
  if (isLoading) return <LogoLoader />

  return (
    <LogsPreviewer
      condensedLayout
      queryType="supavisor"
      projectRef={ref}
      tableName={LogsTableName.SUPAVISOR}
      filterOverride={!!identifier ? { identifier } : undefined}
    />
  )
}
