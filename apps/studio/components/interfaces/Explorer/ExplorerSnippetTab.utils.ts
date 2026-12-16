import { type ChartConfig as SavedChartConfig } from '@/components/interfaces/SQLEditor/UtilityPanel/ChartConfig'
import { type ChartConfig } from '@/data/content/notebooks/notebook-schema'

/**
 * Reads the chart a snippet was saved with in the SQL Editor. A chart with no axes picked is
 * the SQL Editor's untouched default, so it reads as no chart at all.
 */
export const toQueryChart = (saved: SavedChartConfig | undefined): ChartConfig | undefined => {
  if (!saved || (!saved.xKey && !saved.yKey)) return undefined

  return {
    type: saved.type,
    x_column: saved.xKey,
    y_series: saved.yKey ? [saved.yKey] : [],
    cumulative: saved.cumulative,
    scale: saved.logScale ? 'log' : 'linear',
    show_labels: saved.showLabels ?? false,
  }
}

/**
 * Writes a chart in the shape the SQL Editor saves, so both editors open the snippet with
 * the same chart. A snippet holds one series; any further ones aren't saved. Settings only
 * the SQL Editor has are carried over from the chart saved before.
 */
export const toSavedChart = (
  chart: ChartConfig,
  previous: SavedChartConfig | undefined
): SavedChartConfig => ({
  ...previous,
  type: chart.type,
  xKey: chart.x_column,
  yKey: chart.y_series[0] ?? '',
  cumulative: chart.cumulative,
  logScale: chart.scale === 'log',
  showLabels: chart.show_labels,
})

/** Whether saving `next` would change what the snippet already has stored. */
export const isSameSavedChart = (a: SavedChartConfig | undefined, b: SavedChartConfig) =>
  a !== undefined &&
  a.type === b.type &&
  a.xKey === b.xKey &&
  a.yKey === b.yKey &&
  a.cumulative === b.cumulative &&
  Boolean(a.logScale) === Boolean(b.logScale) &&
  Boolean(a.showLabels) === Boolean(b.showLabels)
