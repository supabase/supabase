import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { cn } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { USAGE_APPROACHING_THRESHOLD } from './BillingBreakdown.constants'
import { formatDecimal, sumBy } from '@/components/interfaces/Compute/ComputeUsage.utils'
import { useComputeLimits } from '@/components/interfaces/Compute/useComputeLimits'
import { useComputeOrgUsage } from '@/data/compute/use-compute-org-usage'
import type { OrgSubscription } from '@/data/subscriptions/types'

const USAGE_WINDOW_DAYS = 30

export interface ComputeQuotaMetricProps {
  slug: string
  projectRef?: string | null
  subscription: OrgSubscription | undefined
  relativeToSubscription: boolean
  className?: string
}

export const ComputeQuotaMetric = ({
  slug,
  projectRef,
  subscription,
  relativeToSubscription,
  className,
}: ComputeQuotaMetricProps) => {
  const { data, isPending } = useComputeOrgUsage({
    orgSlug: slug,
    projectRef,
    days: USAGE_WINDOW_DAYS,
  })

  const { limits } = useComputeLimits(subscription?.plan)

  if (isPending) {
    return (
      <div className={className}>
        <ShimmeringLoader className="w-40" />
      </div>
    )
  }

  const points = data?.points ?? []
  const instances = data?.instances ?? 0

  // vCPU and memory each have their own allowance. One row has room for one meter, so it
  // shows whichever is further along — that is the one that bills or stops first.
  const dimensions = [
    { unit: 'vCPU-hrs', used: sumBy(points, (point) => point.vcpuHours), quota: limits.vcpuHours },
    { unit: 'GB-hrs', used: sumBy(points, (point) => point.gbHours), quota: limits.gbHours },
  ]
  const ratioOf = (dimension: (typeof dimensions)[number]) =>
    dimension.quota !== null && dimension.quota > 0 ? dimension.used / dimension.quota : 0
  const lead = [...dimensions].sort((a, b) => ratioOf(b) - ratioOf(a))[0]

  const hasLimit = lead.quota !== null && lead.quota > 0
  const usageRatio = ratioOf(lead)
  const isApproachingLimit = hasLimit && usageRatio >= USAGE_APPROACHING_THRESHOLD
  const isExceededLimit = relativeToSubscription && hasLimit && usageRatio >= 1

  const usageLabel =
    hasLimit && relativeToSubscription
      ? `${formatDecimal(lead.used)}/${formatDecimal(lead.quota ?? 0)} ${lead.unit}`
      : `${formatDecimal(lead.used)} ${lead.unit}`

  const formatPercentageLabel = () => {
    if (!hasLimit || lead.used === 0) return ''
    if (usageRatio < 0.01) return '(<1%)'
    return `(${(+(usageRatio * 100).toFixed(0)).toLocaleString()}%)`
  }
  const percentageLabel = formatPercentageLabel()

  // Concurrency is capped per project, so an org-wide total has no denominator to show here.
  const computesLabel = `${instances.toLocaleString()} ${instances === 1 ? 'instance' : 'instances'} across the organization`

  return (
    <div className={cn('flex items-center justify-between', className)}>
      <Link
        to="/org/$slug/usage"
        params={{ slug }}
        hash="compute-services"
        className="block w-full group"
      >
        <div className="group flex items-center gap-1">
          <p className="text-sm text-foreground-light group-hover:text-foreground transition cursor-pointer">
            Compute
          </p>
          <span className="text-foreground-muted transition inline-block group-hover:transform group-hover:translate-x-0.5">
            <ChevronRightIcon strokeWidth={1.5} size={16} className="transition" />
          </span>
        </div>
        <span className="text-sm">{usageLabel}</span>&nbsp;
        {relativeToSubscription && percentageLabel !== '' && (
          <span className="text-sm">{percentageLabel}</span>
        )}
        <p className="text-sm text-foreground-lighter">{computesLabel}</p>
      </Link>

      {relativeToSubscription && hasLimit && (
        <svg className="h-8 w-8 -rotate-90 transform" aria-hidden>
          <circle
            cx={15}
            cy={15}
            r={12}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={4}
            className="text-background-surface-300"
          />
          <circle
            cx={15}
            cy={15}
            r={12}
            fill="transparent"
            stroke="currentColor"
            strokeDasharray={75.398}
            strokeDashoffset={`calc(75.39822 - ${
              usageRatio < 1 ? usageRatio * 100 : 100
            } / 100 * 75.39822)`}
            strokeWidth={4}
            className={
              isExceededLimit
                ? 'text-destructive'
                : isApproachingLimit
                  ? 'text-warning'
                  : 'text-foreground-muted'
            }
          />
        </svg>
      )}
    </div>
  )
}
