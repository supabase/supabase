import dayjs from 'dayjs'
import { ExternalLinkIcon, TriangleAlertIcon, WrenchIcon } from 'lucide-react'
import { Button, Popover, PopoverContent, PopoverTrigger } from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import type { SystemStatus } from './SystemStatus.utils'
import { SystemStatusIcon } from './SystemStatusIcon'
import { useSystemStatus } from './useSystemStatus'
import { InlineLink } from '@/components/ui/InlineLink'

const TIMESTAMP_FORMAT = 'DD MMM, HH:mm'

/**
 * Header badge summarising platform health from the status page. Rendered only while
 * the "System status badge" feature preview is on; the global status banner then
 * stops repeating active incidents and in-progress maintenance (see `AppBannerWrapper`).
 */
export const SystemStatusBadge = () => {
  const state = useSystemStatus()

  // Stay out of the header until there's something to report: a badge that flips from
  // "operational" to "incident" after load would be misleading.
  if (state.status !== 'success') return null

  const { systemStatus, pageUrl } = state

  return (
    <Popover>
      <SystemStatusTrigger systemStatus={systemStatus} />
      <PopoverContent side="bottom" align="end" className="w-72 p-0">
        <div className="flex flex-col gap-y-2 p-3">
          <SystemStatusDetails systemStatus={systemStatus} />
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

const SystemStatusTrigger = ({ systemStatus }: { systemStatus: SystemStatus }) => {
  if (systemStatus.kind === 'operational') {
    return (
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="tiny"
          aria-label="System status: all systems operational"
          className="rounded-full w-[32px] h-[32px] p-0"
        >
          <SystemStatusIcon />
        </Button>
      </PopoverTrigger>
    )
  }

  const isIncident = systemStatus.kind === 'incident' || systemStatus.kind === 'override'

  return (
    <PopoverTrigger asChild>
      <Button
        variant={isIncident ? 'warning' : 'outline'}
        size="tiny"
        icon={isIncident ? <TriangleAlertIcon /> : <WrenchIcon />}
        className="rounded-full h-[32px]"
      >
        {isIncident ? 'Incident' : 'Maintenance'}
      </Button>
    </PopoverTrigger>
  )
}

const SystemStatusDetails = ({ systemStatus }: { systemStatus: SystemStatus }) => {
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
