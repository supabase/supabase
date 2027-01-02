import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import dayjs from 'dayjs'
import { CirclePauseIcon, CirclePlayIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge, Button, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { z } from 'zod'

import { Activity } from '@/components/interfaces/Observability/DatabaseConnections/Activity'
import { buildDatabaseConnectionsSummaryPrompt } from '@/components/interfaces/Observability/DatabaseConnections/DatabaseConnections.ai'
import { ACTIVITY_VIEW_VALUES } from '@/components/interfaces/Observability/DatabaseConnections/DatabaseConnections.utils'
import { Overview } from '@/components/interfaces/Observability/DatabaseConnections/Overview'
import { DEFAULT_ROLES_FILTER } from '@/components/interfaces/Observability/DatabaseConnections/useActivityFilters'
import { ReportPadding } from '@/components/interfaces/Reports/ReportPadding'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { AiAssistantDropdown } from '@/components/ui/AiAssistantDropdown'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { useDatabaseActivityQuery } from '@/data/database/activity-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { searchEnum, searchInt, searchString, searchStringArray } from '@/lib/search-params'
import { useTrack } from '@/lib/telemetry/track'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

const CONNECTIONS_SEARCH_DEFAULTS = {
  search: '',
  states: [] as string[],
  applications: [] as string[],
  roles: DEFAULT_ROLES_FILTER,
}

const connectionsSearchSchema = z.object({
  search: searchString(''),
  states: searchStringArray([], { acceptLegacyCsv: true }),
  applications: searchStringArray([], { acceptLegacyCsv: true }),
  roles: searchStringArray(DEFAULT_ROLES_FILTER, { acceptLegacyCsv: true }).transform((roles) =>
    roles.filter((role) => role !== '')
  ),
  view: searchEnum(ACTIVITY_VIEW_VALUES),
  pid: searchInt(),
})

// `stringifySearch` omits empty arrays, which would revert `roles: []` (all roles) back to
// `DEFAULT_ROLES_FILTER` on reload. Encoding `[]` as `['']` serializes `?roles=`, which
// `connectionsSearchSchema` parses back to `[]`.
const preserveEmptyRolesMiddleware = <TSearch extends { roles?: string[] }>({
  search,
  next,
}: {
  search: TSearch
  next: (newSearch: TSearch) => TSearch
}): TSearch => {
  const result = next(search)
  return Array.isArray(result.roles) && result.roles.length === 0
    ? { ...result, roles: [''] }
    : result
}

export const Route = createFileRoute('/project/$ref/observability/connections')({
  validateSearch: connectionsSearchSchema,
  search: {
    middlewares: [stripSearchParams(CONNECTIONS_SEARCH_DEFAULTS), preserveEmptyRolesMiddleware],
  },
  component: DatabaseConnections,
  staticData: {
    observabilityLayoutTitle: 'Database Connections',
  },
})

function DatabaseConnections() {
  const track = useTrack()
  const { data: project } = useSelectedProjectQuery()
  const { openSidebar } = useSidebarManagerSnapshot()
  const aiSnap = useAiAssistantStateSnapshot()

  const [live, setLive] = useState(true)
  const [now, setNow] = useState(() => dayjs.utc())

  useShortcut(SHORTCUT_IDS.DATA_TABLE_TOGGLE_LIVE, handleToggleLive, {
    registerInCommandMenu: false,
  })

  const {
    data,
    isPending: isLoadingActivity,
    refetch: refetchActivity,
  } = useDatabaseActivityQuery(
    {
      projectRef: project?.ref,
      connectionString: project?.connectionString,
    },
    {
      refetchOnWindowFocus: live,
      refetchInterval: live ? 3000 : false,
    }
  )

  function handleToggleLive() {
    const nextLive = !live

    track('database_connections_live_mode_clicked', {
      newState: nextLive ? 'enabled' : 'disabled',
    })

    setLive(nextLive)
    if (nextLive) {
      setNow(dayjs.utc())
      refetchActivity()
    }
  }

  const buildPrompt = () => {
    return buildDatabaseConnectionsSummaryPrompt({
      activities: data ?? [],
      timestamp: now.toISOString(),
    })
  }

  const handleSummarizeActivity = () => {
    openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    const prompt = buildPrompt()
    aiSnap.newChat({
      name: `DB Connections Summary ${dayjs().format('DD/MM/YYYY HH:mm')}`,
      initialMessage: prompt,
    })
  }

  // [Joshen] Just to trigger a UI re-render for the duration to be "live"
  useEffect(() => {
    if (!live) return
    const interval = setInterval(() => setNow(dayjs.utc()), 1000)
    return () => clearInterval(interval)
  }, [live])

  return (
    <ReportPadding className="gap-y-12">
      <div className="flex items-center justify-between gap-x-4">
        <div className="flex items-center gap-x-2">
          <h1 className="w-max">Database Connections</h1>
          {live && (
            <Tooltip>
              <TooltipTrigger className="flex items-center">
                <Badge variant="success">
                  <span className="h-1.5 w-1.5 bg-brand-default rounded-full animate-pulse" />
                  <span>Live</span>
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="bottom">Refreshes data every 3 seconds</TooltipContent>
            </Tooltip>
          )}
        </div>

        <div className="flex items-center gap-x-2">
          <ShortcutTooltip
            shortcutId={SHORTCUT_IDS.DATA_TABLE_TOGGLE_LIVE}
            label={live ? 'Pause live mode' : 'Refresh data every 3 seconds'}
            side="bottom"
          >
            <Button
              variant={live ? 'default' : 'primary'}
              onClick={handleToggleLive}
              icon={live ? <CirclePauseIcon /> : <CirclePlayIcon />}
            >
              {live ? 'Pause' : 'Live'}
            </Button>
          </ShortcutTooltip>
          <AiAssistantDropdown
            label="Summarize activity"
            buildPrompt={buildPrompt}
            onOpenAssistant={handleSummarizeActivity}
            disabled={isLoadingActivity}
            loading={isLoadingActivity}
            telemetrySource="database_connections"
            size="tiny"
            variant="default"
          />
        </div>
      </div>

      <Overview live={live} />
      <Activity live={live} />
    </ReportPadding>
  )
}
