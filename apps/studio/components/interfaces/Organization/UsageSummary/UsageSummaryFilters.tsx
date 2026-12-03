import { FilterTriggerLabel } from '../UsageMeter/FilterTriggerLabel'
import { ProjectsFilter } from '../UsageMeter/ProjectsFilter'
import { CycleSelect } from './CycleSelect'
import type { UsageSummaryParamsApi } from './useUsageSummaryParams'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { getServiceGroup } from '@/data/usage-insights/meter-catalog.utils'
import type {
  MeterCatalog,
  UsageCycle,
  UsageSummary,
} from '@/data/usage-insights/usage-insights.types'

interface UsageSummaryFiltersProps {
  slug: string
  catalog: MeterCatalog
  cycles: UsageCycle[] | undefined
  summary: UsageSummary | undefined
  paramsApi: UsageSummaryParamsApi
  isFree: boolean
}

interface Option {
  value: string
  label: string
}

const getCountLabel = (count: number, noun: string, all: string) => {
  if (count === 0) return all
  return `${count} ${count === 1 ? noun : `${noun}s`}`
}

export const UsageSummaryFilters = ({
  slug,
  catalog,
  cycles,
  summary,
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
      {cycles && summary && (
        <CycleSelect
          cycles={cycles}
          selected={summary.cycle}
          dataThrough={summary.data_through}
          showProgress={isFree}
          onChange={paramsApi.setCycle}
        />
      )}

      {isFree && summary && (
        <FilterPopover<Option, 'value'>
          name="Projects"
          title="Show projects"
          buttonType="default"
          options={summary.projects.list.map((project) => ({
            value: project.ref,
            label: project.name,
          }))}
          activeOptions={params.project}
          valueKey="value"
          labelKey="label"
          triggerLabel={
            params.project.length > 0
              ? getCountLabel(params.project.length, 'project', '')
              : `All projects · ${summary.projects.active} of ${summary.projects.limit ?? summary.projects.active} active`
          }
          onSaveFilters={paramsApi.setProjects}
        />
      )}

      {!isFree && (
        <>
          <ProjectsFilter
            slug={slug}
            selectedRefs={params.project}
            onChange={paramsApi.setProjects}
          />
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
        </>
      )}
    </div>
  )
}
