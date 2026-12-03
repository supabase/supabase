import saveAs from 'file-saver'
import { DownloadIcon } from 'lucide-react'
import Papa from 'papaparse'
import { Badge, Button } from 'ui'

import { getMeterNameInSentence, type UsageMeterView } from './UsageMeter.utils'
import { getChartRows, getChartSeries, getUsageCsv } from './UsageMeterChart.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import type { UsageSeries } from '@/data/usage-insights/usage-insights.types'

interface UsageMeterHeaderProps {
  view: UsageMeterView
  series: UsageSeries | undefined
}

export const UsageMeterHeader = ({ view, series }: UsageMeterHeaderProps) => {
  const { meter } = view
  const reduceLabel = `How to reduce ${getMeterNameInSentence(meter)}`

  const handleExport = () => {
    if (!series) return
    const chartSeries = getChartSeries(series, view)
    const rows = getChartRows(series, chartSeries, { isCumulative: view.isCumulative })
    const { fields, data } = getUsageCsv(rows, chartSeries, meter)
    const csv = Papa.unparse({ fields, data })
    const fileRange = `${series.from.slice(0, 10)}_${series.to.slice(0, 10)}`
    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${meter.meter}_${fileRange}.csv`)
  }

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="text-2xl text-foreground">{view.title}</h1>
        <p className="text-sm text-foreground-light">{meter.description}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">{`Unit: ${meter.display_unit}`}</Badge>
          {meter.breakdown && view.breakdown && (
            <Badge variant="default">{`Breakdown: ${view.breakdown.label.toLowerCase()}`}</Badge>
          )}
          {meter.skus.length > 1 && !view.narrowedSku && (
            <Badge variant="default">{`${meter.skus.length} variants`}</Badge>
          )}
          <Badge variant="default">{meter.freshness}</Badge>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
        <div className="flex flex-wrap gap-2">
          <ButtonTooltip
            asChild
            variant="default"
            tooltip={{ content: { side: 'bottom', text: meter.reduce_hint } }}
          >
            <a href={meter.docs_url} target="_blank" rel="noreferrer">
              {reduceLabel}
            </a>
          </ButtonTooltip>
          <Button
            variant="default"
            icon={<DownloadIcon />}
            disabled={!series}
            onClick={handleExport}
          >
            Export
          </Button>
        </div>
      </div>
    </header>
  )
}
