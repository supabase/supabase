import dayjs from 'dayjs'
import { BarChart2Icon } from 'lucide-react'
import { cn } from 'ui'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { HourlyUsageSummary } from './HourlyUsageSummary'
import { SectionContent } from './SectionContent'
import type { Attribute } from './Usage.constants'
import { ChartTooltipValueFormatter, ChartYFormatterCompactNumber } from './Usage.utils'
import UsageBarChart from './UsageBarChart'
import { COMPUTE_ALLOWANCE_WARNING_THRESHOLD } from '@/components/interfaces/Compute/Compute.limits'
import {
  COMPUTE_OVERAGE_RATES,
  estimateComputeOverage,
  type ComputeOverageEstimate,
} from '@/components/interfaces/Compute/Compute.pricing'
import { formatSize } from '@/components/interfaces/Compute/Compute.utils'
import {
  aggregateUsageBySize,
  formatComputeHours,
  formatComputeRequests,
  formatDecimal,
  formatGbHours,
  formatPercentage,
  formatVcpuHours,
  getAverageVcpu,
  getIdleShare,
  sumBy,
} from '@/components/interfaces/Compute/ComputeUsage.utils'
import type {
  ComputeUsageByProject,
  ComputeUsageBySize,
} from '@/components/interfaces/Compute/ComputeUsage.utils'
import { useComputeLimits } from '@/components/interfaces/Compute/useComputeLimits'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import Panel from '@/components/ui/Panel'
import { SparkBar } from '@/components/ui/SparkBar'
import type { DataPoint } from '@/data/analytics/constants'
import { useComputeOrgUsage } from '@/data/compute/use-compute-org-usage'
import type { OrgSubscription } from '@/data/subscriptions/types'
import { formatCurrency } from '@/lib/helpers'

const USAGE_WINDOW_DAYS = 30

/** Label left, figure right. The one line a section gets in place of a prose subtitle. */
const TotalRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between border-b py-1">
    <p className="text-xs text-foreground-light">{label}</p>
    <p className="text-xs tabular-nums">{value}</p>
  </div>
)

/** Rates are sub-dollar, so they need cents precision where a total does not. */
const formatRate = (rate: number) => `$${rate.toFixed(2)}`

/**
 * A quantity shown next to the rate it is multiplied by. The usual formatter drops decimals
 * above ten, which leaves "19 vCPU-hrs × $0.15" sitting beside a $2.88 that it does not
 * produce — so a reader checking the arithmetic finds it wrong.
 */
const formatBillableHours = (hours: number) => hours.toFixed(1)

const DimensionRow = ({
  label,
  detail,
  value,
  isTotal = false,
}: {
  label: string
  detail?: string
  value: string
  isTotal?: boolean
}) => (
  <div
    className={cn(
      'flex items-center justify-between gap-4 py-1',
      isTotal ? 'border-t' : 'border-b'
    )}
  >
    <p className="text-xs text-foreground-light">
      {label}
      {detail && <span className="ml-2 text-foreground-lighter">{detail}</span>}
    </p>
    <p className={cn('text-xs tabular-nums', isTotal && 'text-foreground')}>{value}</p>
  </div>
)

/**
 * The arithmetic behind the summary, kept behind "How this is calculated".
 *
 * Instances bill for every hour they run, idle or not, but what they consume per hour moves:
 * each idles at a quarter of its size and bursts up under load. So vCPU-hours is runtime times
 * the vCPU actually averaged, not times the size, and memory — which keeps a minimum of its own
 * at idle — is measured and billed separately rather than derived from it.
 */
const ComputeUsageDetails = ({
  limitsLabel,
  noLimitLabel,
  includedVcpuHours,
  includedGbHours,
  runningHours,
  vcpuHours,
  gbHours,
  overage,
}: {
  limitsLabel: string
  noLimitLabel: string
  includedVcpuHours: number | null
  includedGbHours: number | null
  runningHours: number
  vcpuHours: number
  gbHours: number
  overage: ComputeOverageEstimate | null
}) => {
  const averageVcpu = getAverageVcpu(vcpuHours, runningHours)
  const hasAllowance = includedVcpuHours !== null && includedGbHours !== null

  return (
    <div>
      <DimensionRow
        label={`Included in ${limitsLabel}`}
        value={
          hasAllowance
            ? `${formatVcpuHours(includedVcpuHours)} · ${formatGbHours(includedGbHours)}`
            : noLimitLabel
        }
      />
      <DimensionRow
        label="Used in period"
        value={`${formatVcpuHours(vcpuHours)} · ${formatGbHours(gbHours)}`}
      />
      <DimensionRow label="Runtime in period" value={formatComputeHours(runningHours)} />
      {averageVcpu !== null && (
        <DimensionRow
          label="Counted as"
          // Both operands and the product, to a precision that reconciles.
          detail={`${formatBillableHours(runningHours)} hrs × ${averageVcpu.toFixed(2)} vCPU average`}
          value={`${formatBillableHours(vcpuHours)} vCPU-hrs`}
        />
      )}

      {overage !== null && overage.vcpu.hours > 0 && (
        <DimensionRow
          label="Compute over quota"
          detail={`${formatBillableHours(overage.vcpu.hours)} vCPU-hrs × ${formatRate(COMPUTE_OVERAGE_RATES.perVcpuHour)}`}
          value={formatCurrency(overage.vcpu.cost) ?? '—'}
        />
      )}
      {overage !== null && overage.memory.hours > 0 && (
        <DimensionRow
          label="Memory over quota"
          detail={`${formatBillableHours(overage.memory.hours)} GB-hrs × ${formatRate(COMPUTE_OVERAGE_RATES.perGbHour)}`}
          value={formatCurrency(overage.memory.cost) ?? '—'}
        />
      )}
      {overage !== null && (
        <DimensionRow
          label="Estimated overage"
          value={formatCurrency(overage.total) ?? '—'}
          isTotal
        />
      )}

      <p className="pt-2 text-xs text-foreground-lighter">
        Instances bill for every hour they run, idle or not. Each idles at a quarter of its size and
        bursts up under load, so usage reflects what was actually provisioned. vCPU and memory are
        each measured against their own allowance and priced separately.{' '}
        {COMPUTE_OVERAGE_RATES.isIllustrative && 'Rates shown are experimental and not final. '}
        <InlineLink href="https://supabase.com/pricing">See pricing</InlineLink>
      </p>
    </div>
  )
}

/**
 * Idle time bills exactly like active time, so this is not a breakdown of the bill. It shows
 * where running time could be reclaimed: an instance waiting on a database or an LLM call is
 * doing useful work by proxy, one idle and waiting on nothing is a candidate to stop. The three
 * states are provisional until the worker lifecycle is settled.
 */
const RUNNING_STATE_ATTRIBUTES: Attribute[] = [
  { key: 'activeHours', name: 'Active', color: 'white' },
  { key: 'waitingHours', name: 'Waiting', color: 'lighter' },
  { key: 'idleHours', name: 'Idle', color: 'muted' },
]

export interface ComputeServicesProps {
  orgSlug: string
  projectRef?: string | null
  subscription: OrgSubscription | undefined
  currentBillingCycleSelected?: boolean
}

export const ComputeServices = ({
  orgSlug,
  projectRef,
  subscription,
  currentBillingCycleSelected = true,
}: ComputeServicesProps) => {
  const { data, error, isPending, isError, isSuccess } = useComputeOrgUsage({
    orgSlug,
    projectRef,
    days: USAGE_WINDOW_DAYS,
  })

  const { limits, limitsLabel, noLimitLabel } = useComputeLimits(subscription?.plan)
  const points = data?.points ?? []
  const byProject = data?.byProject ?? []
  const bySize = aggregateUsageBySize(data?.instanceRows ?? [])

  const totalRunningHours = sumBy(points, (point) => point.runningHours)
  const totalIdleHours = sumBy(points, (point) => point.idleHours)
  const totalVcpuHours = sumBy(points, (point) => point.vcpuHours)
  const totalGbHours = sumBy(points, (point) => point.gbHours)
  const totalRequests = sumBy(points, (point) => point.requests)
  const averageVcpu = getAverageVcpu(totalVcpuHours, totalRunningHours)
  const idleShare = getIdleShare(totalIdleHours, totalRunningHours)
  const hasRunningTime = totalRunningHours > 0

  // vCPU and memory each have their own allowance and rate, so either can be over alone.
  const overage = estimateComputeOverage(
    { vcpuHours: totalVcpuHours, gbHours: totalGbHours },
    { vcpuHours: limits.vcpuHours, gbHours: limits.gbHours }
  )
  const isSpendCapEnabled = !(subscription?.usage_billing_enabled ?? false)

  const runningStateChartData: DataPoint[] = points.map((point) => ({
    period_start: point.timestamp,
    periodStartFormatted: dayjs(point.timestamp).format('DD MMM'),
    activeHours: Number(point.activeHours.toFixed(2)),
    waitingHours: Number(point.waitingHours.toFixed(2)),
    idleHours: Number(point.idleHours.toFixed(2)),
  }))

  return (
    <div id="compute-services" className="scroll-my-12">
      <SectionContent
        section={{
          name: 'Compute',
          description:
            'Usage across every compute in the organization. Instances bill for every hour they run, idle or not; what they consume each hour depends on how hard they worked. Suspended instances accrue nothing.\nCompute is in alpha and these figures are estimates. Nothing here is billed yet.',
          links: [],
        }}
      >
        {isPending && <GenericSkeletonLoader />}

        {isError && <AlertError subject="Failed to retrieve Compute usage" error={error} />}

        {isSuccess && (
          <>
            {!projectRef && (
              <HourlyUsageSummary
                product="Compute"
                stoppedEntity="Instances"
                metrics={[
                  { unit: 'vCPU-hrs', used: totalVcpuHours, included: limits.vcpuHours },
                  { unit: 'GB-hrs', used: totalGbHours, included: limits.gbHours },
                ]}
                formatValue={formatDecimal}
                warningThreshold={COMPUTE_ALLOWANCE_WARNING_THRESHOLD}
                orgSlug={orgSlug}
                isSpendCapEnabled={isSpendCapEnabled}
                isCurrentCycle={currentBillingCycleSelected}
                cycleEndsAt={
                  subscription?.current_period_end
                    ? dayjs.unix(subscription.current_period_end).toDate()
                    : null
                }
                estimatedOverage={overage === null ? null : formatCurrency(overage.total)}
                details={
                  <ComputeUsageDetails
                    limitsLabel={limitsLabel}
                    noLimitLabel={noLimitLabel}
                    includedVcpuHours={limits.vcpuHours}
                    includedGbHours={limits.gbHours}
                    runningHours={totalRunningHours}
                    vcpuHours={totalVcpuHours}
                    gbHours={totalGbHours}
                    overage={overage}
                  />
                }
              />
            )}

            <div className="space-y-2">
              <p className="text-sm">Running hours per day</p>
              <p className="text-xs text-foreground-lighter">
                Idle hours bill like active ones. This shows where running time could be cut.
              </p>
              <div>
                <TotalRow label="Running hours" value={formatComputeHours(totalRunningHours)} />
                {idleShare !== null && (
                  <TotalRow label="Idle share" value={formatPercentage(idleShare)} />
                )}
                {averageVcpu !== null && (
                  <TotalRow label="Avg vCPU" value={averageVcpu.toFixed(2)} />
                )}
              </div>
            </div>
            {hasRunningTime && (
              <UsageBarChart
                name="Running hours"
                unit="hours"
                attributes={RUNNING_STATE_ATTRIBUTES}
                data={runningStateChartData}
                yFormatter={(value) => ChartYFormatterCompactNumber(value, 'hours')}
                tooltipFormatter={(value) => ChartTooltipValueFormatter(value, 'hours')}
              />
            )}
            {!hasRunningTime && <NoComputeUsage />}

            <div className="space-y-2">
              <p className="text-sm">Running hours by size</p>
              <TotalRow label="Total running hours" value={formatComputeHours(totalRunningHours)} />
            </div>
            {bySize.length > 0 && <ComputeSizeMeters rows={bySize} />}
            {bySize.length === 0 && <NoComputeUsage />}

            <div className="space-y-2">
              <p className="text-sm">Usage by project</p>
              <div>
                <TotalRow label="Projects with usage" value={byProject.length.toLocaleString()} />
                <TotalRow label="Total requests" value={formatComputeRequests(totalRequests)} />
              </div>
            </div>
            {byProject.length > 0 && <ComputeProjectTable rows={byProject} />}
            {byProject.length === 0 && <NoComputeUsage />}
          </>
        )}
      </SectionContent>
    </div>
  )
}

const NoComputeUsage = () => (
  <Panel>
    <Panel.Content>
      <div className="flex flex-col items-center justify-center">
        <BarChart2Icon className="text-foreground-light mb-2" />
        <p className="text-sm">No data in period</p>
        <p className="text-sm text-foreground-light">Deploy an instance to start tracking usage</p>
      </div>
    </Panel.Content>
  </Panel>
)

const ComputeSizeMeters = ({ rows }: { rows: ComputeUsageBySize[] }) => {
  const totalRunningHours = sumBy(rows, (row) => row.runningHours)

  return (
    <div className="flex flex-col gap-4">
      {rows.map((row) => (
        <SparkBar
          key={row.size}
          type="horizontal"
          barClass="bg-foreground-light"
          bgClass="bg-surface-300"
          value={row.runningHours}
          max={totalRunningHours || 1}
          labelBottom={formatSize(row.size)}
          labelTop={formatComputeHours(row.runningHours)}
        />
      ))}
    </div>
  )
}

const pluralize = (count: number, singular: string) =>
  `${count.toLocaleString()} ${singular}${count === 1 ? '' : 's'}`

/**
 * Rows are ranked by vCPU-hours, which is the comparison the reader wants; a bar alongside
 * them was read as progress toward a limit rather than a share of the total, so the figures
 * carry it alone.
 */
const ComputeProjectTable = ({ rows }: { rows: ComputeUsageByProject[] }) => {
  return (
    <div className="divide-y border-b">
      <div className="grid grid-cols-12 gap-4 py-2 text-xs font-mono uppercase text-foreground-lighter">
        <span className="col-span-5">Project</span>
        <span className="col-span-5 text-right">vCPU-hrs</span>
        <span className="col-span-2 text-right">Avg vCPU</span>
      </div>
      {rows.map((row) => {
        const averageVcpu = getAverageVcpu(row.vcpuHours, row.runningHours)

        return (
          <div key={row.projectRef} className="grid grid-cols-12 items-center gap-4 py-1.5">
            <div className="col-span-5 min-w-0">
              <p className="truncate text-sm text-foreground">{row.projectName}</p>
              <p className="truncate text-xs text-foreground-lighter">
                {pluralize(row.deployments, 'compute')} · {pluralize(row.instances, 'instance')}
              </p>
            </div>
            <p className="col-span-5 text-right text-sm tabular-nums text-foreground-light">
              {formatDecimal(row.vcpuHours)}
            </p>
            <p className="col-span-2 text-right text-sm tabular-nums text-foreground-light">
              {averageVcpu === null ? '—' : averageVcpu.toFixed(2)}
            </p>
          </div>
        )
      })}
    </div>
  )
}
