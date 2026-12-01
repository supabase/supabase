import { useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  RadioGroupStacked,
  RadioGroupStackedItem,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

interface ComputeSize {
  key: string
  label: string
  vcpu: string
  memory: string
  price: string
}

const COMPUTE_SIZES: ComputeSize[] = [
  { key: 'nano', label: 'Nano', vcpu: '0.5 vCPU', memory: '0.5 GB', price: '~$7/month' },
  { key: 'micro', label: 'Micro', vcpu: '1 vCPU', memory: '1 GB', price: '~$10/month' },
  { key: 'small', label: 'Small', vcpu: '2 vCPU', memory: '2 GB', price: '~$20/month' },
]

interface ComputeIntegrationEnableSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  integrationName: string
  integrationId: string
}

export const ComputeIntegrationEnableSheet = ({
  open,
  onOpenChange,
  integrationName,
  integrationId,
}: ComputeIntegrationEnableSheetProps) => {
  const [selectedSize, setSelectedSize] = useState('nano')
  const [isDeploying, setIsDeploying] = useState(false)

  const size = COMPUTE_SIZES.find((s) => s.key === selectedSize) ?? COMPUTE_SIZES[0]

  const handleEnable = async () => {
    setIsDeploying(true)
    // Prototype: simulate deployment
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setIsDeploying(false)
    onOpenChange(false)
    toast.success(`${integrationName} deployment coming soon`, {
      description: 'This feature is a prototype. Full deployment support will be available soon.',
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col gap-0 overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle>Enable {integrationName}</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-6 flex-1 py-4">
          <p className="text-sm text-foreground-light">
            {integrationName} will be deployed as a container on your project&apos;s Supabase
            Compute. It runs alongside your database and is accessible via a dedicated endpoint on
            your project.
          </p>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Compute size</p>
            <RadioGroupStacked
              value={selectedSize}
              onValueChange={setSelectedSize}
              className="gap-0"
            >
              {COMPUTE_SIZES.map((s) => (
                <RadioGroupStackedItem
                  key={s.key}
                  value={s.key}
                  id={s.key}
                  label={s.label}
                  description={`${s.vcpu}, ${s.memory} — ${s.price}`}
                />
              ))}
            </RadioGroupStacked>
            <p className="text-xs text-foreground-lighter">
              Most {integrationName} workloads run comfortably on Nano.
            </p>
          </div>

          <div className="rounded-md border p-4 flex flex-col gap-2">
            <p className="text-sm font-medium">Cost summary</p>
            <div className="flex justify-between text-sm text-foreground-light">
              <span>
                {integrationName} ({size.label})
              </span>
              <span className="font-mono">{size.price}</span>
            </div>
            <div className="border-t pt-2 flex justify-between text-sm">
              <span className="font-medium">Estimated monthly</span>
              <span className="font-mono font-medium">{size.price}</span>
            </div>
          </div>

          <Admonition type="note" title="Normal compute billing applies">
            This runs on your project&apos;s compute. Usage is billed at the standard compute rate
            for the selected size. The container is billed from the moment it is deployed.
          </Admonition>

          {integrationId === 'grafana-alloy' && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">What gets deployed</p>
              <ul className="text-sm text-foreground-light space-y-1 list-disc list-inside">
                <li>Grafana Alloy agent (latest stable)</li>
                <li>Pre-configured to scrape Supabase metrics endpoints</li>
                <li>Prometheus remote write to Grafana Cloud</li>
                <li>Log forwarding via Loki push API</li>
                <li>OTLP trace export support</li>
              </ul>
            </div>
          )}

          {integrationId === 'sentry-relay' && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">What gets deployed</p>
              <ul className="text-sm text-foreground-light space-y-1 list-disc list-inside">
                <li>Sentry Relay (managed mode)</li>
                <li>Proxies SDK events to sentry.io</li>
                <li>Applies PII scrubbing rules before forwarding</li>
                <li>Reduces SDK latency by co-locating with your database</li>
              </ul>
            </div>
          )}

          {integrationId === 'otel-collector' && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">What gets deployed</p>
              <ul className="text-sm text-foreground-light space-y-1 list-disc list-inside">
                <li>OpenTelemetry Collector (contrib distribution)</li>
                <li>OTLP/gRPC and OTLP/HTTP receivers</li>
                <li>Configure exporters to any OTLP-compatible backend</li>
                <li>Prometheus scrape endpoint included</li>
              </ul>
            </div>
          )}

          {integrationId === 'jaeger' && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">What gets deployed</p>
              <ul className="text-sm text-foreground-light space-y-1 list-disc list-inside">
                <li>Jaeger all-in-one (latest stable)</li>
                <li>OTLP receiver for traces from your app</li>
                <li>Jaeger UI accessible via your project endpoint</li>
                <li>In-memory storage (suitable for dev/staging)</li>
              </ul>
            </div>
          )}
        </div>

        <SheetFooter>
          <Button type="button" variant="default" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" loading={isDeploying} onClick={handleEnable}>
            {isDeploying ? 'Deploying…' : 'Enable integration'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
