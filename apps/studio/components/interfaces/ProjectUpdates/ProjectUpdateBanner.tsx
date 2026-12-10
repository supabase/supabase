import { Link, useMatchRoute } from '@tanstack/react-router'
import { useParams } from 'common'

import {
  formatUpdateTime,
  estimatedUpdateMinutes,
  getUpdatePreview,
  useUpdateDismissals,
  useUpdatePreview,
} from './preview'
import { HeaderBanner } from '@/components/interfaces/Organization/HeaderBanner'

export function ProjectUpdateBanner() {
  const { ref } = useParams()
  return ref ? <ProjectUpdateNotice projectRef={ref} /> : null
}

function ProjectUpdateNotice({ projectRef }: { projectRef: string }) {
  const matchRoute = useMatchRoute()
  const preview = useUpdatePreview(projectRef)
  const [dismissed, setDismissed, { isSuccess }] = useUpdateDismissals()
  const update = getUpdatePreview(preview, projectRef)
  if (!update || !isSuccess || preview.scenario === 'retry') return null

  const key = `${projectRef}:${preview.scenario}:${update.time}`
  if (dismissed.includes(key)) return null

  const isEmergency = preview.scenario === 'emergency'
  const needsAttention = preview.scenario === 'failed'
  const isRunning = preview.scenario === 'running'
  const title = isEmergency
    ? 'Emergency project update in progress'
    : needsAttention
      ? 'Project update needs attention'
      : isRunning
        ? 'Project update in progress'
        : preview.scenario === 'deferred' || preview.deferTo
          ? 'Project update deferred'
          : 'Project update scheduled'
  let description = formatUpdateTime(update.time)
  if (needsAttention) description = update.description
  if (isRunning || isEmergency) {
    description = `Started ${formatUpdateTime(update.time)}. Expected duration is about ${estimatedUpdateMinutes} minutes.`
  }
  const isOnUpdatesPage = matchRoute({
    to: '/project/$ref/settings/updates',
    params: { ref: projectRef },
    includeSearch: false,
  })

  return (
    <HeaderBanner
      variant={isEmergency || needsAttention ? 'danger' : isRunning ? 'warning' : 'note'}
      title={title}
      inProgress={isRunning || isEmergency}
      description={
        isOnUpdatesPage ? (
          description
        ) : (
          <>
            {description.replace(/\.$/, '')} <span aria-hidden="true">·</span>{' '}
            <Link
              to="/project/$ref/settings/updates"
              params={{ ref: projectRef }}
              hash="upcoming-update"
              className="whitespace-nowrap font-normal text-foreground-light"
            >
              View details
            </Link>
          </>
        )
      }
      onDismiss={() => setDismissed((current) => [...current, key])}
    />
  )
}
