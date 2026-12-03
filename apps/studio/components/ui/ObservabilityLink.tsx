import { useProjectCapability } from '@/hooks/misc/useProjectType'
import { DOCS_URL } from '@/lib/constants'

export const ObservabilityLink = () => {
  const { isSupported: isObservabilitySupported } = useProjectCapability('observability')

  // The Metrics API is only available to project types with observability
  if (!isObservabilitySupported) return null

  return (
    <div className="flex items-center justify-center gap-1.5 text-sm">
      <p className="text-foreground-light">
        Export Metrics to your dashboards.{' '}
        <a
          href={`${DOCS_URL}/guides/telemetry/metrics`}
          className="text-foreground underline underline-offset-2 decoration-foreground-muted hover:decoration-foreground transition-all"
          target="_blank"
          rel="noreferrer"
        >
          Get started for free!
        </a>
      </p>
    </div>
  )
}
