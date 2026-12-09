import dayjs from 'dayjs'
import { ExternalLinkIcon, TriangleAlertIcon, WrenchIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import type { SystemStatus } from './SystemStatus.utils'
import { SystemStatusIcon } from './SystemStatusIcon'
import { useSystemStatus, type SystemStatusState } from './useSystemStatus'
import { DEFAULT_STATUS_PAGE_URL } from '@/components/interfaces/Support/SupportStatus.utils'
import {
  HEADER_ICON_BUTTON_CLASS_NAME,
  HEADER_PILL_BUTTON_CLASS_NAME,
} from '@/components/layouts/Navigation/LayoutHeader/LayoutHeader.constants'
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

type TriggerAppearance =
  | { kind: 'icon'; tone: 'brand' | 'muted' }
  | { kind: 'pill'; variant: 'warning' | 'outline'; icon: ReactNode }

function getTrigger(state: SystemStatusState): {
  label: string
  appearance: TriggerAppearance
} {
  if (state.status === 'pending') {
    return { label: 'Checking', appearance: { kind: 'icon', tone: 'muted' } }
  }
  if (state.status === 'error') {
    return { label: 'Unavailable', appearance: { kind: 'icon', tone: 'muted' } }
  }

  switch (state.systemStatus.kind) {
    case 'operational':
      return { label: 'Operational', appearance: { kind: 'icon', tone: 'brand' } }
    case 'maintenance':
      return {
        label: 'Maintenance',
        appearance: { kind: 'pill', variant: 'outline', icon: <WrenchIcon /> },
      }
    case 'incident':
    case 'override':
      return {
        label: 'Incident',
        appearance: { kind: 'pill', variant: 'warning', icon: <TriangleAlertIcon /> },
      }
  }
}

const SystemStatusTrigger = ({ state }: { state: SystemStatusState }) => {
  const { label, appearance } = getTrigger(state)
  const tooltipText = `System status — ${label}`

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <PopoverTrigger asChild>
          {appearance.kind === 'icon' ? (
            <Button
              variant="outline"
              size="tiny"
              aria-label={tooltipText}
              // Tooltip repeats the label; screen readers would read it twice
              aria-describedby={undefined}
              className={HEADER_ICON_BUTTON_CLASS_NAME}
            >
              <SystemStatusIcon tone={appearance.tone} />
            </Button>
          ) : (
            <Button
              variant={appearance.variant}
              size="tiny"
              icon={appearance.icon}
              className={HEADER_PILL_BUTTON_CLASS_NAME}
            >
              {label}
            </Button>
          )}
        </PopoverTrigger>
      </TooltipTrigger>
      <TooltipContent side="bottom">{tooltipText}</TooltipContent>
    </Tooltip>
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
