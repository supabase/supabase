import { FilterTriggerLabel, getSelectionDetail } from './FilterTriggerLabel'
import { ProjectsFilter } from './ProjectsFilter'
import { TimeRangePicker } from './TimeRangePicker'
import { HOUR_MS, toSkuKey, type UsageMeterView } from './UsageMeter.utils'
import type { UsageMeterParamsApi } from './useUsageMeterParams'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { getBreakdownKeyLabel, hasVariants } from '@/data/usage-insights/meter-catalog.utils'
import type { UsageSeries } from '@/data/usage-insights/usage-insights.types'

interface UsageMeterFiltersProps {
  slug: string
  view: UsageMeterView
  series: UsageSeries | undefined
  paramsApi: UsageMeterParamsApi
}

const getCurrentHour = () => new Date(Math.floor(Date.now() / HOUR_MS) * HOUR_MS).toISOString()

/**
 * Every filter combines with the others. New filters (e.g. tags) slot into this row. The page
 * always shows one meter, so there's no meter filter: its variants are filtered instead.
 */
export const UsageMeterFilters = ({ slug, view, series, paramsApi }: UsageMeterFiltersProps) => {
  const { meter } = view
  const skuOptions = meter.skus.map((sku) => ({
    value: toSkuKey(meter.meter, sku.sku),
    label: sku.display_name,
  }))

  const { breakdown } = view
  const breakdownOptions = (breakdown?.definition.keys ?? []).map((key) => ({
    value: key,
    label: breakdown ? getBreakdownKeyLabel(breakdown.definition, key) : key,
  }))

  return (
    <div role="group" aria-label="Usage filters" className="flex flex-wrap items-center gap-2">
      <TimeRangePicker
        range={series ? { from: series.from, to: series.to } : view.range}
        // Until the first response, the current hour stands in: the API clamps to the watermark
        dataThrough={series?.data_through ?? getCurrentHour()}
        onChange={paramsApi.setRange}
      />
      <ProjectsFilter
        slug={slug}
        selectedRefs={view.projectRefs}
        knownProjects={view.groupBy === 'project' ? series?.table : undefined}
        onChange={paramsApi.setProjects}
      />
      {hasVariants(meter) && (
        <FilterPopover
          name="Variant"
          title="Show variants"
          buttonType="default"
          options={skuOptions}
          activeOptions={view.skus}
          valueKey="value"
          labelKey="label"
          triggerLabel={
            <FilterTriggerLabel
              label="Variant"
              detail={getSelectionDetail(view.skus.length, skuOptions.length)}
            />
          }
          onSaveFilters={paramsApi.setSkus}
        />
      )}
      {breakdown && (
        <FilterPopover
          name={breakdown.label}
          title={`Show ${breakdown.label.toLowerCase()}`}
          buttonType="default"
          options={breakdownOptions}
          activeOptions={view.breakdownKeys}
          valueKey="value"
          labelKey="label"
          triggerLabel={
            <FilterTriggerLabel
              label={breakdown.label}
              detail={getSelectionDetail(view.breakdownKeys.length, breakdownOptions.length)}
            />
          }
          onSaveFilters={paramsApi.setBreakdownKeys}
        />
      )}
    </div>
  )
}
