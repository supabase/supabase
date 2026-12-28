import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { useEffect } from 'react'

import { useUnifiedLogsPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { UnifiedLogs } from '@/components/interfaces/UnifiedLogs/UnifiedLogs'
import {
  UNIFIED_LOGS_SEARCH_DEFAULTS,
  unifiedLogsSearchSchema,
} from '@/components/interfaces/UnifiedLogs/UnifiedLogs.constants'
import { ProjectLayout } from '@/components/layouts/ProjectLayout'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { withAuth } from '@/hooks/misc/withAuth'

export const Route = createFileRoute('/project/$ref/logs/')({
  component: LogsIndexRoute,
  validateSearch: unifiedLogsSearchSchema,
  search: {
    middlewares: [stripSearchParams(UNIFIED_LOGS_SEARCH_DEFAULTS)],
  },
  staticData: {
    // Page body wraps in its own <ProjectLayout> conditionally; LogsLayout
    // is not appropriate here.
    skipLogsLayout: true,
  },
})

const LogPageWithAuth = withAuth(LogPage)

function LogsIndexRoute() {
  return <LogPageWithAuth />
}

function LogPage() {
  const navigate = Route.useNavigate()
  const { ref } = Route.useParams()

  const logsEnabled = useIsFeatureEnabled('logs:all')
  const { isEnabled: isUnifiedLogsEnabled, isLoading } = useUnifiedLogsPreview()

  useEffect(() => {
    if (logsEnabled && !isLoading && !isUnifiedLogsEnabled) {
      void navigate({ to: '/project/$ref/logs/explorer', params: { ref }, replace: true })
    }
  }, [logsEnabled, isLoading, isUnifiedLogsEnabled, ref, navigate])

  if (!logsEnabled) {
    return (
      <ProjectLayout browserTitle={{ section: 'Logs' }}>
        <UnknownInterface urlBack={`/project/${ref}`} />
      </ProjectLayout>
    )
  }

  if (isUnifiedLogsEnabled) {
    return (
      // Omit the generic product segment here; project/org context already makes the route clear.
      <ProjectLayout browserTitle={{ section: 'Unified Logs' }}>
        <UnifiedLogs />
      </ProjectLayout>
    )
  }

  return null
}
