import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { useEffect } from 'react'

import { useUnifiedLogsPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { ProjectLogsPage } from '@/components/interfaces/ProjectShell/ProjectShellPages'
import { UnifiedLogs } from '@/components/interfaces/UnifiedLogs/UnifiedLogs'
import { ProjectLayout } from '@/components/layouts/ProjectLayout'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { withAuth } from '@/hooks/misc/withAuth'

export const Route = createFileRoute('/project/$ref/logs/')({
  component: LogsIndexRoute,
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
  const navigate = useNavigate()
  const { ref } = useParams()

  const logsEnabled = useIsFeatureEnabled('logs:all')
  const { isEnabled: isUnifiedLogsEnabled, isLoading } = useUnifiedLogsPreview()
  const { projectType } = useSelectedProjectType()
  // Lightweight projects get the Explorer-shaped Logs page whatever the preview says
  const isLightweight = projectType.shell === 'lightweight'

  useEffect(() => {
    if (logsEnabled && !isLightweight && !isLoading && !isUnifiedLogsEnabled && ref) {
      void navigate({ to: '/project/$ref/logs/explorer', params: { ref }, replace: true })
    }
  }, [logsEnabled, isLightweight, isLoading, isUnifiedLogsEnabled, ref, navigate])

  if (!logsEnabled) {
    return (
      <ProjectLayout browserTitle={{ section: 'Logs' }}>
        <UnknownInterface urlBack={`/project/${ref}`} />
      </ProjectLayout>
    )
  }

  if (isLightweight) return <ProjectLogsPage />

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
