import { CheckIcon } from 'lucide-react'
import { useId } from 'react'
import { Button, cn } from 'ui'

import { getMeterNameInSentence } from '../UsageMeter/UsageMeter.utils'
import {
  FAIR_USE_TONES,
  getFairUseCopy,
  getFairUseSteps,
  type FairUseStep,
  type FairUseTone,
} from './FairUseStatus.utils'
import { getLineMeterUrl } from './UsageSummary.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import type {
  FairUseStatus,
  MeterCatalog,
  UsageSummary,
} from '@/data/usage-insights/usage-insights.types'

interface FairUseStatusSectionProps {
  slug: string
  status: FairUseStatus
  catalog: MeterCatalog
  summary: Pick<UsageSummary, 'cycle' | 'data_through'>
  /** Free plans upgrade; Pro plans with the spend cap on manage it. */
  primaryAction: { label: string; href: string }
  isSpendCapOn?: boolean
  /** For tests. Defaults to now. */
  now?: number
}

const SECTION_CLASSES: Record<FairUseTone, string> = {
  neutral: 'border-default',
  warning: 'border-warning',
  watch: 'border-default',
  destructive: 'border-destructive bg-destructive-200',
}

const CURRENT_MARKER_CLASSES: Record<FairUseTone, string> = {
  neutral: 'border-brand bg-brand text-background',
  warning: 'border-warning bg-warning text-background',
  watch: 'border-destructive bg-destructive text-background',
  destructive: 'border-destructive bg-destructive text-background',
}

const STEP_STATUS_LABELS: Record<FairUseStep['status'], string> = {
  complete: 'Done',
  current: 'Current step',
  upcoming: 'Upcoming',
}

const StepMarker = ({ step, idx, tone }: { step: FairUseStep; idx: number; tone: FairUseTone }) => (
  <span
    aria-hidden="true"
    className={cn(
      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs',
      step.status === 'complete' && 'border-strong bg-surface-300 text-foreground-light',
      step.status === 'current' && CURRENT_MARKER_CLASSES[tone],
      step.status === 'upcoming' && 'border-strong text-foreground-lighter'
    )}
  >
    {step.status === 'complete' ? <CheckIcon size={12} /> : idx + 1}
  </span>
)

/** Where the organization is in the fair-use process: grace period → watch period → restricted. */
export const FairUseStatusSection = ({
  slug,
  status,
  catalog,
  summary,
  primaryAction,
  isSpendCapOn = false,
  now = Date.now(),
}: FairUseStatusSectionProps) => {
  const headingId = useId()
  const tone = FAIR_USE_TONES[status.state]
  const { heading, body } = getFairUseCopy(status, { catalog, isSpendCapOn })
  const steps = getFairUseSteps(status, { now })
  const triggerMeter = status.trigger ? catalog[status.trigger.meter] : undefined

  return (
    <section
      aria-labelledby={headingId}
      className={cn('flex flex-col gap-4 rounded-md border p-4', SECTION_CLASSES[tone])}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={headingId} className="text-base text-foreground">
            {heading}
          </h2>
          <p className="max-w-3xl text-sm text-foreground-light">{body}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {status.trigger && triggerMeter && (
            <Button asChild variant="default">
              <DynamicLink href={getLineMeterUrl(slug, status.trigger, summary)}>
                {`What's driving ${getMeterNameInSentence(triggerMeter)}`}
              </DynamicLink>
            </Button>
          )}
          <Button asChild variant="primary">
            <DynamicLink href={primaryAction.href}>{primaryAction.label}</DynamicLink>
          </Button>
        </div>
      </div>

      <ol className="grid gap-3 md:grid-cols-4" aria-label="Fair-use steps">
        {steps.map((step, idx) => (
          <li
            key={step.state}
            aria-current={step.status === 'current' ? 'step' : undefined}
            className="flex gap-2"
          >
            <StepMarker step={step} idx={idx} tone={tone} />
            <div className="flex min-w-0 flex-col gap-0.5 text-xs">
              <span className="text-sm text-foreground">{step.label}</span>
              <span className="sr-only">{STEP_STATUS_LABELS[step.status]}</span>
              {step.dates && <span className="text-foreground-light">{step.dates}</span>}
              <span className="text-foreground-lighter">{step.description}</span>
              {step.condition && <span className="text-foreground-lighter">{step.condition}</span>}
            </div>
          </li>
        ))}
      </ol>

      <p className="text-xs text-foreground-lighter">{`Quotas are checked ${status.check_cadence}.`}</p>
    </section>
  )
}
