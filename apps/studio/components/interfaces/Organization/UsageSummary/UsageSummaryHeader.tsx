import saveAs from 'file-saver'
import { DownloadIcon } from 'lucide-react'
import Papa from 'papaparse'
import { Button } from 'ui'

import { FreshnessIndicator } from './FreshnessIndicator'
import { getLineItemsCsv } from './UsageSummary.utils'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface UsageSummaryHeaderProps {
  subtitle: string
  summary: UsageSummary | undefined
}

export const UsageSummaryHeader = ({ subtitle, summary }: UsageSummaryHeaderProps) => (
  <header className="flex flex-col gap-1">
    <h1 className="text-2xl text-foreground">Usage</h1>
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <p className="text-sm text-foreground-light">{subtitle}</p>
      {summary && (
        <FreshnessIndicator dataThrough={summary.data_through} cadence={summary.update_cadence} />
      )}
    </div>
  </header>
)

interface ExportLineItemsButtonProps {
  summary: UsageSummary | undefined
  catalog: MeterCatalog
}

/** Downloads the line items for the current filters as CSV. */
export const ExportLineItemsButton = ({ summary, catalog }: ExportLineItemsButtonProps) => {
  const handleExport = () => {
    if (!summary) return
    const { fields, data } = getLineItemsCsv(summary, catalog)
    const csv = Papa.unparse({ fields, data })
    const cycle = `${summary.cycle.start.slice(0, 10)}_${summary.cycle.end.slice(0, 10)}`
    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `usage_${cycle}.csv`)
  }

  return (
    <Button variant="default" icon={<DownloadIcon />} disabled={!summary} onClick={handleExport}>
      Export
    </Button>
  )
}
