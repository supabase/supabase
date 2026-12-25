import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'

import { safeDecodeURIComponent } from '../Reports.utils'
import { ReportWidgetProps, ReportWidgetRendererProps } from '../ReportWidget'
import { TextFormatter } from '@/components/interfaces/Settings/Logs/LogsFormatters'
import { genStackColorScales } from '@/components/ui/Charts/Charts.constants'
import { precisionFormatter } from '@/components/ui/Charts/Charts.utils'
import { ComposedChart } from '@/components/ui/Charts/ComposedChart'

export const CacheHitRateChartRenderer = (
  props: ReportWidgetProps<{
    timestamp: string
    hit_count: number
    miss_count: number
  }>
) => {
  const [hitColors, missColors] = genStackColorScales(['brand', 'amber'])
  const chartData = props.data
    .map((datum) => {
      const hitCount = Number(datum.hit_count)
      const missCount = Number(datum.miss_count)
      const total = hitCount + missCount
      return {
        timestamp: Number(datum.timestamp) / 1000,
        hit_count: hitCount,
        miss_count: missCount,
        hit: total > 0 ? (hitCount / total) * 100 : 0,
        miss: total > 0 ? (missCount / total) * 100 : 0,
      }
    })
    .sort((a, b) => a.timestamp - b.timestamp)
  return (
    <ComposedChart
      chartStyle="bar"
      hideChartType
      hideHighlightArea
      data={chartData}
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
