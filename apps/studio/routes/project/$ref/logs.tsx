import { createFileRoute, Navigate, Outlet, useLocation, useMatches } from '@tanstack/react-router'
import { useFeatureFlags } from 'common'
import { LogoLoader } from 'ui'

import { getLegacyLogsRedirect } from '@/components/interfaces/UnifiedLogs/LegacyLogsNavigation.utils'
import LogsLayout from '@/components/layouts/LogsLayout/LogsLayout'
import { useUnifiedLogsBackend } from '@/data/logs/unified-logs-infinite-query'
import { IS_PLATFORM } from '@/lib/constants'

export const Route = createFileRoute('/project/$ref/logs')({
  component: LogsShell,
})

function LogsShell() {
  // `logs/index` handles its own ProjectLayout-wrapped content
  // (UnifiedLogs view or no-permission interface) and only needs the
  // parent project shell's DefaultLayout — not LogsLayout. Opt out.
  const skip = useMatches({
    select: (matches) => matches.some((m) => m.staticData.skipLogsLayout),
  })
  const title = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData.logsLayoutTitle ?? '',
  })

  if (skip) return <Outlet />

  return <LogsLayout title={title}>{IS_PLATFORM ? <PlatformLogsPage /> : <Outlet />}</LogsLayout>
}

function PlatformLogsPage() {
  const { ref } = Route.useParams()
  const { pathname, searchStr } = useLocation()
  const { hasLoaded, isConfigCatStale } = useFeatureFlags()
  const useOtel = useUnifiedLogsBackend()
  const page = pathname.split('/').filter(Boolean).at(-1)
  if (!page?.endsWith('-logs')) return <Outlet />
  const search = getLegacyLogsRedirect(page, searchStr, useOtel)
  if (!hasLoaded || isConfigCatStale) return <LogoLoader />
  if (!search) return <Outlet />

  return <Navigate to="/project/$ref/logs" params={{ ref }} search={search} hash={true} replace />
}
