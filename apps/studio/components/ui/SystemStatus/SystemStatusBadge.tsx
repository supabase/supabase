import dayjs from 'dayjs'
import { ExternalLinkIcon, TriangleAlertIcon, WrenchIcon } from 'lucide-react'
import { Button, Popover, PopoverContent, PopoverTrigger } from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import type { SystemStatus } from './SystemStatus.utils'
import { SystemStatusIcon } from './SystemStatusIcon'
import { useSystemStatus, type SystemStatusState } from './useSystemStatus'
import { DEFAULT_STATUS_PAGE_URL } from '@/components/interfaces/Support/SupportStatus.utils'
import { InlineLink } from '@/components/ui/InlineLink'

const TIMESTAMP_FORMAT = 'DD MMM, HH:mm'

/**
 * Header badge summarising platform health from the status page. While it's visible,
 * the global status banner stops repeating active incidents and in-progress
 * maintenance (see `AppBannerWrapper`).
 */
export const SystemStatusBadge = () => {
  const state = useSystemStatus()
  const pageUrl = state.status === 'success' ? state.pageUrl : DEFAULT_STATUS_PAGE_URL

  return (
    <Popover>
      <SystemStatusTrigger state={state} />
      <PopoverContent side="bottom" align="end" className="w-72 p-0">
        <div className="flex flex-col gap-y-2 p-3">
          <SystemStatusDetails state={state} />
        </div>
        <footer className="border-t p-3">
          <Button asChild variant="default" size="tiny" iconRight={<ExternalLinkIcon />}>
            <a href={pageUrl} target="_blank" rel="noopener noreferrer">
              Open status page
            </a>
          </Button>
        </footer>
      </PopoverContent>
    </Popover>
  )
}

function getIconTriggerLabel(state: SystemStatusState): string | null {
  if (state.status === 'pending') return 'System status: checking'
  if (state.status === 'error') return 'System status: unavailable'
  if (state.systemStatus.kind === 'operational') return 'System status: all systems operational'
  return null
}

const SystemStatusTrigger = ({ state }: { state: SystemStatusState }) => {
  const iconLabel = getIconTriggerLabel(state)

  if (iconLabel !== null) {
    return (
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="tiny"
          aria-label={iconLabel}
          className="rounded-full w-[32px] h-[32px] p-0"
        >
          <SystemStatusIcon tone={state.status === 'success' ? 'brand' : 'muted'} />
        </Button>
      </PopoverTrigger>
    )
  }

  const isMaintenance = state.status === 'success' && state.systemStatus.kind === 'maintenance'

  return (
    <PopoverTrigger asChild>
      <Button
        variant={isMaintenance ? 'outline' : 'warning'}
        size="tiny"
        icon={isMaintenance ? <WrenchIcon /> : <TriangleAlertIcon />}
        className="rounded-full h-[32px]"
      >
        {isMaintenance ? 'Maintenance' : 'Incident'}
      </Button>
    </PopoverTrigger>
  )
}

const SystemStatusDetails = ({ state }: { state: SystemStatusState }) => {
  if (state.status === 'pending') {
    return <p className="text-sm text-foreground-light">Checking status…</p>
  }

  if (state.status === 'error') {
    return (
      <p className="text-sm text-foreground-light">
        Couldn't load the current status. Check the status page for updates.
      </p>
    )
  }

  return <SystemStatusSummary systemStatus={state.systemStatus} />
}

const SystemStatusSummary = ({ systemStatus }: { systemStatus: SystemStatus }) => {
  switch (systemStatus.kind) {
    case 'operational':
      return <p className="text-sm text-foreground-light">All systems operational</p>

    case 'override':
      return <p className="text-sm text-foreground">We are investigating a technical issue</p>

    case 'incident': {
      const { incidents } = systemStatus
      return (
        <>
          <p className="text-sm text-foreground">
            {incidents.length > 1
              ? 'We are investigating multiple technical issues'
              : 'We are investigating a technical issue'}
          </p>
          <ul className="flex flex-col gap-y-1 text-xs">
            {incidents.map((incident) => (
              <li key={incident.id}>
                <InlineLink href={incident.url}>{incident.name}</InlineLink>
              </li>
            ))}
          </ul>
        </>
      )
    }

    case 'maintenance':
      return (
        <>
          <p className="text-sm text-foreground">Scheduled maintenance in progress</p>
          <ul className="flex flex-col gap-y-1 text-xs">
            {systemStatus.maintenances.map((maintenance) => (
              <li key={maintenance.id} className="flex flex-col gap-y-0.5">
                <InlineLink href={maintenance.url}>{maintenance.name}</InlineLink>
                {maintenance.scheduledEndAt !== null &&
                  dayjs(maintenance.scheduledEndAt).isAfter(dayjs()) && (
                    <span className="text-foreground-lighter">
                      Expected to end{' '}
                      <TimestampInfo
                        utcTimestamp={maintenance.scheduledEndAt}
                        label={dayjs(maintenance.scheduledEndAt).format(TIMESTAMP_FORMAT)}
                      />
                    </span>
                  )}
              </li>
            ))}
          </ul>
        </>
      )
  }
}
