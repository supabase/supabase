import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'

import { safeDecodeURIComponent } from '../Reports.utils'
import { ReportWidgetProps, ReportWidgetRendererProps } from '../ReportWidget'
import { TextFormatter } from '@/components/interfaces/Settings/Logs/LogsFormatters'
import { AlertError } from '@/components/ui/AlertError'
import { genStackColorScales } from '@/components/ui/Charts/Charts.constants'
import { precisionFormatter } from '@/components/ui/Charts/Charts.utils'
import { ComposedChart } from '@/components/ui/Charts/ComposedChart'
import { useChartHighlight } from '@/components/ui/Charts/useChartHighlight'
import { useFillTimeseriesSorted } from '@/hooks/analytics/useFillTimeseriesSorted'
import { getErrorMessage } from '@/lib/get-error-message'

export const CacheHitRateChartRenderer = (
  props: ReportWidgetProps<{
    timestamp: string
    hit_count: number
    miss_count: number
  }>
) => {
  const chartHighlight = useChartHighlight({
    startDate: props.params?.iso_timestamp_start,
    endDate: props.params?.iso_timestamp_end,
  })
  const [hitColors, missColors] = genStackColorScales(['brand', 'amber'])
  const chartData = props.data.map((datum) => {
    const hitCount = Number(datum.hit_count)
    const missCount = Number(datum.miss_count)
    const total = hitCount + missCount
    return {
      timestamp: datum.timestamp,
      hit_count: hitCount,
      miss_count: missCount,
      hit: total > 0 ? (hitCount / total) * 100 : 0,
      miss: total > 0 ? (missCount / total) * 100 : 0,
    }
  })
  const { data, error, isError } = useFillTimeseriesSorted({
    data: chartData,
    timestampKey: 'timestamp',
    valueKey: ['hit', 'miss', 'hit_count', 'miss_count'],
    defaultValue: null,
    startDate: props.params?.iso_timestamp_start,
    endDate: props.params?.iso_timestamp_end,
    interval: props.interval,
  })

  if (props.error)
    return (
      <AlertError
        subject={props.title}
        error={{ message: getErrorMessage(props.error, 'Unknown error') }}
      />
    )
  if (isError) return <AlertError subject={props.title} error={error} />

  return (
    <ComposedChart
      chartStyle="bar"
      hideChartType
      hideHighlightArea
      chartHighlight={chartHighlight}
      updateDateRange={props.updateDateRange}
      data={data}
      xAxisKey="timestamp"
      yAxisKey="hit"
      YAxisProps={{
        domain: [0, 100],
        ticks: [0, 50, 100],
        tickFormatter: (value) => `${value}%`,
        width: 48,
      }}
      attributes={[
        { attribute: 'hit', label: 'hit', color: hitColors.base },
        { attribute: 'miss', label: 'miss', color: missColors.base },
      ]}
      format="%"
      showLegend
      showTooltip
      syncId={props.syncId}
      showTotal={false}
      hideHighlightedValue
      hideHighlightedLabel
      tooltipValueFormatter={(value, attribute, point) =>
        `${precisionFormatter(value, 1)}% (${point[`${attribute}_count`]})`
      }
    />
  )
}

export const TopCacheMissesRenderer = (
  props: ReportWidgetRendererProps<{
    path: string
    search: string
    count: number
  }>
) => {
  if (props.data.length === 0) return null
  const cellClasses = 'text-xs py-2'

  return (
    <>
      <h3 className="py-4 px-6">Top Cache Misses</h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Request</TableHead>
            <TableHead className="text-right">Count</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.data.map((datum) => (
            <TableRow key={datum.path + (datum.search || '')}>
              <TableCell className={cellClasses}>
                <div className=" truncate max-w-sm lg:max-w-lg">
                  <TextFormatter className="text-foreground-light" value={datum.path} />
                  <TextFormatter
                    className="max-w-sm text-foreground-lighter truncate "
                    value={safeDecodeURIComponent(datum.search || '')}
                  />
                </div>
              </TableCell>
              <TableCell className={`${cellClasses} text-right`}>{datum.count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}
