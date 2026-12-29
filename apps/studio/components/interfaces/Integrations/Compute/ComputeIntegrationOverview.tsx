import { useParams } from 'common'
import { CopyIcon, ServerIcon } from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, cn, copyToClipboard, Input } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { ComputeIntegrationEnableSheet } from './ComputeIntegrationEnableSheet'

interface ComputeIntegrationConfig {
  name: string
  deploysBullets: string[]
  configSteps: { label: string; value: string }[]
  docsHint?: string
}

const COMPUTE_INTEGRATION_CONFIGS: Record<string, ComputeIntegrationConfig> = {
  'grafana-alloy': {
    name: 'Grafana Alloy',
    deploysBullets: [
      'Grafana Alloy agent (latest stable)',
      'Pre-configured to scrape Supabase metrics endpoints',
      'Prometheus remote_write to your Grafana Cloud stack',
      'Log forwarding via Loki push API',
      'OTLP trace ingestion support',
    ],
    configSteps: [
      {
        label: 'GRAFANA_CLOUD_PROMETHEUS_URL',
        value: 'https://<stack>.grafana.net/api/prom/push',
      },
      { label: 'GRAFANA_CLOUD_LOKI_URL', value: 'https://<stack>.grafana.net/loki/api/v1/push' },
      { label: 'GRAFANA_CLOUD_API_KEY', value: '<your Grafana Cloud API key>' },
    ],
    docsHint:
      'After enabling, set the environment variables above in the integration settings. Grafana Alloy will start shipping metrics within ~2 minutes.',
  },
  'sentry-relay': {
    name: 'Sentry Relay',
    deploysBullets: [
      'Sentry Relay (managed mode)',
      'Proxies Sentry SDK events to sentry.io',
      'PII scrubbing rules applied before forwarding',
      'Reduces SDK round-trip latency by running next to your database',
    ],
    configSteps: [
      { label: 'SENTRY_DSN_HOST', value: 'https://<ref>.supabase.co/integrations/sentry-relay' },
      { label: 'SENTRY_AUTH_TOKEN', value: '<your Sentry auth token>' },
    ],
    docsHint:
      'Point your Sentry SDK DSN at the endpoint above. The relay forwards events to sentry.io with your auth token.',
  },
  'otel-collector': {
    name: 'OpenTelemetry Collector',
    deploysBullets: [
      'OpenTelemetry Collector (contrib distribution)',
      'OTLP/gRPC and OTLP/HTTP receivers',
      'Configurable exporters to any OTLP-compatible backend',
      'Prometheus scrape endpoint included',
      'Batch processor and memory limiter pre-configured',
    ],
    configSteps: [
      {
        label: 'OTEL_EXPORTER_OTLP_ENDPOINT',
        value: 'https://<ref>.supabase.co/integrations/otel-collector',
      },
      { label: 'OTEL_BACKEND_ENDPOINT', value: '<your OTLP backend URL>' },
      { label: 'OTEL_BACKEND_API_KEY', value: '<your backend API key>' },
    ],
    docsHint:
      'Configure your services to send telemetry to the endpoint above. Add your backend credentials to forward data onwards.',
  },
  jaeger: {
    name: 'Jaeger',
    deploysBullets: [
      'Jaeger all-in-one (latest stable)',
      'OTLP receiver for traces from your application',
      'Jaeger UI accessible via your project endpoint',
      'In-memory storage — suitable for development and staging',
    ],
    configSteps: [
      {
        label: 'JAEGER_ENDPOINT',
        value: 'https://<ref>.supabase.co/integrations/jaeger',
      },
      { label: 'OTEL_EXPORTER_OTLP_TRACES_ENDPOINT', value: '<endpoint>/v1/traces' },
    ],
    docsHint:
      'Point your OTEL SDK at the endpoint above. Access the Jaeger UI at /integrations/jaeger/ui once deployed.',
  },
}

export const ComputeIntegrationOverview = () => {
  const { ref, id } = useParams()
  const [sheetOpen, setSheetOpen] = useState(false)

  const config = id ? COMPUTE_INTEGRATION_CONFIGS[id] : undefined

  if (!config || !id) return null

  const endpoint = `https://${ref}.supabase.co/integrations/${id}`

  return (
    <>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <ServerIcon size={16} className="text-foreground-lighter" />
            <span className="text-sm font-medium">Runs on Supabase Compute</span>
            <Badge variant="warning">alpha</Badge>
          </div>
          <p className="text-sm text-foreground-light">
            {config.name} is deployed as a container on your project's Supabase Compute — the same
            infrastructure that runs your database. It starts immediately and is billed at the
            standard compute rate.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">What gets deployed</p>
          <ul className="flex flex-col gap-1.5">
            {config.deploysBullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-sm text-foreground-light">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground-lighter" />
                {bullet}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">Your endpoint</p>
          <div
            className={cn(
              'flex items-center rounded-md border',
              'focus-within:ring-2 focus-within:ring-ring'
            )}
          >
            <Input
              readOnly
              value={endpoint}
              className="font-mono text-xs border-0 shadow-none focus-visible:ring-0"
            />
            <Button
              type="button"
              variant="text"
              icon={<CopyIcon size={14} />}
              className="shrink-0 mr-1"
              onClick={() => copyToClipboard(endpoint)}
            >
              Copy
            </Button>
          </div>
          <p className="text-xs text-foreground-lighter">
            Available after the integration is enabled. Secured with your project&apos;s API
            credentials.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">Configuration</p>
          <div className="rounded-md border divide-y">
            {config.configSteps.map((step) => (
              <div key={step.label} className="flex flex-col gap-1 p-3">
                <span className="font-mono text-xs text-foreground-lighter">{step.label}</span>
                <span className="font-mono text-xs text-foreground">{step.value}</span>
              </div>
            ))}
          </div>
          {config.docsHint && <p className="text-xs text-foreground-lighter">{config.docsHint}</p>}
        </div>

        <Admonition type="note" title="Normal compute billing applies">
          This integration runs on your project&apos;s compute. Usage is billed at the standard
          compute rate from the moment it is deployed. No additional platform fees.
        </Admonition>

        <div>
          <Button type="button" size="medium" onClick={() => setSheetOpen(true)}>
            Enable {config.name}
          </Button>
        </div>
      </div>

      <ComputeIntegrationEnableSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        integrationName={config.name}
        integrationId={id}
      />
    </>
  )
}
