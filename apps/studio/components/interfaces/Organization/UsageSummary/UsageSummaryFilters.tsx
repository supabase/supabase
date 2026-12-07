import { FilterTriggerLabel } from '../UsageMeter/FilterTriggerLabel'
import { CycleSelect } from './CycleSelect'
import type { UsageSummaryParamsApi } from './useUsageSummaryParams'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { getServiceGroup } from '@/data/usage-insights/meter-catalog.utils'
import type { MeterCatalog, UsageCycle } from '@/data/usage-insights/usage-insights.types'

interface UsageSummaryFiltersProps {
  catalog: MeterCatalog
  cycles: UsageCycle[] | undefined
  selectedOffset: number
  dataThrough: string | undefined
  paramsApi: UsageSummaryParamsApi
  isFree: boolean
}

interface Option {
  value: string
  label: string
}

export const UsageSummaryFilters = ({
  catalog,
  cycles,
  selectedOffset,
  dataThrough,
  paramsApi,
  isFree,
}: UsageSummaryFiltersProps) => {
  const { params } = paramsApi
  const meterOptions: Option[] = Object.values(catalog)
    .map((meter) => ({
      value: meter.meter,
      label: `${meter.display_name} · ${getServiceGroup(meter).label}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label))

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
      {cycles && dataThrough && (
        <CycleSelect
          cycles={cycles}
          selectedOffset={selectedOffset}
          dataThrough={dataThrough}
          showProgress={isFree}
          onChange={paramsApi.setCycle}
        />
      )}

      {!isFree && (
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
      )}
    </div>
  )
}
