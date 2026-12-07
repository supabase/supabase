import { FilterTriggerLabel } from '../UsageMeter/FilterTriggerLabel'
import { TimeRangePicker } from '../UsageMeter/TimeRangePicker'
import { formatCycle } from './UsageSummary.utils'
import type { UsageSummaryParamsApi } from './useUsageSummaryParams'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { getServiceGroup } from '@/data/usage-insights/meter-catalog.utils'
import type { MeterCatalog, UsageCycle } from '@/data/usage-insights/usage-insights.types'

interface UsageSummaryFiltersProps {
  catalog: MeterCatalog
  /** Newest first. `null` until the current cycle is known. */
  cycles: UsageCycle[] | undefined
  /** The range on screen: the chosen one, or the current billing cycle. */
  range: { from: string; to: string } | undefined
  dataThrough: string | undefined
  paramsApi: UsageSummaryParamsApi
}

interface Option {
  value: string
  label: string
}

const CYCLE_PRESET_LIMIT = 3

const getCycleLabel = (cycle: UsageCycle, offset: number) => {
  if (offset === 0) return 'Current billing cycle'
  return offset === 1 ? 'Previous billing cycle' : formatCycle(cycle)
}

export const UsageSummaryFilters = ({
  catalog,
  cycles,
  range,
  dataThrough,
  paramsApi,
}: UsageSummaryFiltersProps) => {
  const { params } = paramsApi
  const meterOptions: Option[] = Object.values(catalog)
    .map((meter) => ({
      value: meter.meter,
      label: `${meter.display_name} · ${getServiceGroup(meter).label}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))

  const currentCycle = cycles?.[0]
  const cyclePresets = (cycles ?? []).slice(0, CYCLE_PRESET_LIMIT).map((cycle, offset) => ({
    label: getCycleLabel(cycle, offset),
    range: { from: cycle.start, to: cycle.end },
  }))

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
      {range && dataThrough && (
        <TimeRangePicker
          range={range}
          dataThrough={dataThrough}
          extraPresets={cyclePresets}
          onChange={(next) =>
            // The current cycle is the default view, so it needs no range in the URL
            paramsApi.setRange(
              currentCycle && next.from === currentCycle.start && next.to === currentCycle.end
                ? null
                : next
            )
          }
        />
      )}

      <FilterPopover<Option, 'value'>
        name="Meters"
        title="Show meters"
        buttonType="default"
        options={meterOptions}
        activeOptions={params.meter}
        valueKey="value"
        labelKey="label"
        triggerLabel={
          params.meter.length === 0 ? (
            <FilterTriggerLabel label="All meters" detail={`${meterOptions.length}`} />
          ) : (
            <FilterTriggerLabel
              label="Meters"
              detail={`${params.meter.length} of ${meterOptions.length}`}
            />
          )
        }
        onSaveFilters={paramsApi.setMeters}
      />
    </div>
  )
}
