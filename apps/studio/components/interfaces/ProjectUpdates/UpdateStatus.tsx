import { isUpdateInProgress, type useUpdatePreview } from './preview'
import { StateDot, type StateDotVariant } from '@/components/ui/StateDot'

type UpdateScenario = ReturnType<typeof useUpdatePreview>['scenario']

const variants: Record<UpdateScenario, StateDotVariant> = {
  scheduled: 'default',
  deferred: 'default',
  critical: 'warning',
  running: 'warning',
  emergency: 'destructive',
  completed: 'success',
  retry: 'destructive',
  failed: 'destructive',
  empty: 'default',
}

export function getUpdateStatusVariant(scenario: UpdateScenario) {
  return variants[scenario]
}

export function isFailedUpdate(scenario: UpdateScenario) {
  return scenario === 'retry' || scenario === 'failed'
}

export function UpdateStatus({
  scenario,
  status,
  className,
}: {
  scenario: UpdateScenario
  status: string
  className?: string
}) {
  return (
    <StateDot
      variant={getUpdateStatusVariant(scenario)}
      isPulsing={isUpdateInProgress(scenario)}
      className={className}
      labelClassName={isFailedUpdate(scenario) ? 'text-destructive' : 'text-foreground-light'}
    >
      {status}
    </StateDot>
  )
}
