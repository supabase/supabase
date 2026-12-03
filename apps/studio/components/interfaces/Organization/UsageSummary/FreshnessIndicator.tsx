import { formatTimestamp } from '../UsageMeter/UsageMeter.utils'

interface FreshnessIndicatorProps {
  dataThrough: string
  /** From the API, e.g. `hourly`. */
  cadence: string
}

export const FreshnessIndicator = ({ dataThrough, cadence }: FreshnessIndicatorProps) => (
  <p className="flex items-center gap-1.5 text-xs text-foreground-lighter">
    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
    <span>{`Data through ${formatTimestamp(dataThrough)} · updates ${cadence}`}</span>
  </p>
)
