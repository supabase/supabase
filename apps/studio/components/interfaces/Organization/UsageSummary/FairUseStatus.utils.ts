import { formatDay, formatMeterValue } from './UsageSummary.utils'
import type {
  FairUseState,
  FairUseStatus,
  MeterCatalog,
} from '@/data/usage-insights/usage-insights.types'

const DAY_MS = 24 * 60 * 60 * 1000

export type FairUseTone = 'neutral' | 'warning' | 'watch' | 'destructive'

export const FAIR_USE_TONES: Record<FairUseState, FairUseTone> = {
  within_quota: 'neutral',
  grace_period: 'warning',
  watch_period: 'watch',
  restricted: 'destructive',
}

export interface FairUseStep {
  state: FairUseState
  label: string
  dates: string
  description: string
  /** Shown on steps that only happen under a condition. */
  condition?: string
  status: 'complete' | 'current' | 'upcoming'
}

const STEP_ORDER: FairUseState[] = ['within_quota', 'grace_period', 'watch_period', 'restricted']

const formatPeriod = (period: { start: string; end: string | null } | null) => {
  if (!period) return 'Not started'
  return period.end
    ? `${formatDay(period.start)} – ${formatDay(period.end)}`
    : `From ${formatDay(period.start)}`
}

const getDaysLeft = (end: string, now: number) =>
  Math.max(0, Math.ceil((Date.parse(end) - now) / DAY_MS))

/** The four steps of the fair-use process, with the organization's dates and current step. */
export function getFairUseSteps(status: FairUseStatus, { now }: { now: number }): FairUseStep[] {
  const currentIdx = STEP_ORDER.indexOf(status.state)
  const stepStatus = (state: FairUseState) => {
    const idx = STEP_ORDER.indexOf(state)
    if (idx === currentIdx) return 'current' as const
    return idx < currentIdx ? ('complete' as const) : ('upcoming' as const)
  }

  const grace = status.grace_period
  const graceDates =
    grace && status.state === 'grace_period'
      ? `${formatPeriod(grace)} · ${getDaysLeft(grace.end, now)} days left`
      : formatPeriod(grace)

  return [
    {
      state: 'within_quota',
      label: 'Within quota',
      dates: status.trigger ? `Until ${formatDay(status.trigger.exceeded_at)}` : 'Now',
      description: 'Usage stays within every quota.',
      status: stepStatus('within_quota'),
    },
    {
      state: 'grace_period',
      label: 'Grace period',
      dates: graceDates,
      description: 'Usage over quota is allowed.',
      status: stepStatus('grace_period'),
    },
    {
      state: 'watch_period',
      label: 'Watch period',
      dates: formatPeriod(status.watch_period),
      description: "Going over any quota restricts projects. We'll email you when it starts.",
      status: stepStatus('watch_period'),
    },
    {
      state: 'restricted',
      label: 'Restricted',
      dates: status.restriction ? `Since ${formatDay(status.restriction.start)}` : '',
      description: 'API returns 402 until the next cycle starts or you upgrade.',
      condition: status.state === 'restricted' ? undefined : 'Only if exceeded again',
      status: stepStatus('restricted'),
    },
  ]
}

/** Heading and body of the fair-use section, in plain sentences with dates. */
export function getFairUseCopy(
  status: FairUseStatus,
  { catalog, isSpendCapOn = false }: { catalog: MeterCatalog; isSpendCapOn?: boolean }
) {
  const meter = status.trigger ? catalog[status.trigger.meter] : undefined
  const breach =
    status.trigger && meter
      ? `${meter.display_name} went over the ${formatMeterValue(status.trigger.quota, meter)} quota on ${formatDay(status.trigger.exceeded_at)}.`
      : 'Your organization went over a quota.'
  const spendCapNote = isSpendCapOn
    ? " Usage over quota isn't charged while the spend cap is on."
    : ''
  const watch = status.watch_period

  if (status.state === 'grace_period' && status.grace_period) {
    const next = watch
      ? ` If any quota is exceeded again after ${formatDay(watch.start)}, your projects will be restricted and API requests will fail.`
      : ''
    return {
      heading: `Your organization is in a grace period until ${formatDay(status.grace_period.end)}`,
      body: `${breach} Nothing is restricted now.${next}${spendCapNote}`,
    }
  }

  if (status.state === 'watch_period' && watch) {
    const until = watch.end ? ` until ${formatDay(watch.end)}` : ''
    return {
      heading: `Your organization is in a watch period${until}`,
      body: `${breach} The grace period is over: if any quota is exceeded${watch.end ? ` before ${formatDay(watch.end)}` : ''}, your projects will be restricted and API requests will fail.${spendCapNote}`,
    }
  }

  if (status.state === 'restricted') {
    const until = status.restriction
      ? `until the next cycle starts on ${formatDay(status.restriction.end)}`
      : 'until the next cycle starts'
    return {
      heading: "Your organization's projects are restricted",
      body: `A quota was exceeded again during the watch period. API requests return 402 ${until}, or until you upgrade.`,
    }
  }

  return { heading: 'All within quotas', body: '' }
}
