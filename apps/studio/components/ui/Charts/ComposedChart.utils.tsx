import { createContext, type RefObject, useContext } from 'react'
import { cn, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'ui'

import { CHART_COLORS, DateTimeFormats } from './Charts.constants'
import type { Datum } from './Charts.types'
import { formatPercentage, numberFormatter } from './Charts.utils'
import { getThresholdZoneValues } from './ComposedChartThresholdZones.utils'
import { PortalChartTooltip } from './PortalChartTooltip'
import { useChartHoverState } from './useChartHoverState'
import { useFormatDateTime, useTimezone } from '@/lib/datetime'
import { formatBytes, formatBytesMinMB, formatCapacityBytes } from '@/lib/helpers'

export interface ReportAttributes {
  id?: string
  titleTooltip?: string
  label: string
  attributes?: (MultiAttribute | false)[]
  thresholdZones?: ThresholdZone[]
  thresholdZoneAttribute?: string
  defaultChartStyle?: 'bar' | 'line' | 'stackedAreaLine'
  hide?: boolean
  entitlement?: string
  requiredPlan?: string
  hideChartType?: boolean
  format?: string
  className?: string
  showTooltip?: boolean
  showLegend?: boolean
  showTotal?: boolean
  showMaxValue?: boolean
  valuePrecision?: number
  docsUrl?: string
  syncId?: string
  showGrid?: boolean
  YAxisProps?: {
    width?: number
    tickFormatter?: (value: any) => string
    domain?: [number | string, number | string]
    allowDataOverflow?: boolean
  }
  normalizeVisibleStackToPercent?: boolean
  hideHighlightedValue?: boolean
}

export type ThresholdZone = {
  label: string
  color: string
  textColor?: string
  badgeLabel?: string
  tooltipLabel?: string
  isAlwaysVisible?: boolean
  tooltip: string
  getRanges: (data: Datum[]) => ([number, number] | null)[]
}

export type Provider = 'infra-monitoring' | 'daily-stats' | 'mock' | 'reference-line' | 'logs'

export type ThemedColor = {
  light?: string
  dark?: string
}

export const resolveChartColor = (
  color: string | ThemedColor | undefined,
  isDarkMode: boolean | undefined
) => {
  if (typeof color === 'string') return color
  return isDarkMode ? color?.dark : color?.light
}

export type MultiAttribute = {
  attribute: string
  provider?: Provider
  label?: string
  color?: string | { light: string; dark: string }
  fill?: string | ThemedColor
  statusCode?: string
  grantType?: string
  providerType?: string
  stackId?: string
  format?: string
  description?: string
  docsLink?: string
  isMaxValue?: boolean
  type?: 'line' | 'area-bar'
  omitFromTotal?: boolean
  tooltip?: string
  customValue?: number
  [key: string]: any
  /**
   * Manipulate the value of the attribute before it is displayed on the chart.
   * @param value - The value of the attribute.
   * @returns The manipulated value.
   */
  manipulateValue?: (value: number) => number
  /**
   * Create a virtual attribute by combining values from other attributes.
   * Expression should use attribute names and basic math operators (+, -, *, /).
   * Example: 'disk_fs_used - pg_database_size - disk_fs_used_wal'
   */
  combine?: string
  id?: string
  value?: number
  isReferenceLine?: boolean
  strokeDasharray?: string
  className?: string
  hide?: boolean
  enabled?: boolean
}

interface CustomIconProps {
  color: string
}

const CustomIcon = ({ color }: CustomIconProps) => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="5" cy="5" r="3" fill={color} />
  </svg>
)

const MaxConnectionsIcon = ({ color }: { color?: string }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line
      x1="2"
      y1="6"
      x2="12"
      y2="6"
      stroke={color ?? CHART_COLORS.REFERENCE_LINE}
      strokeWidth="2"
      strokeDasharray="2 2"
    />
  </svg>
)

export const ChartHoverContext = createContext(false)

interface TooltipProps {
  plotGapsAtZero?: boolean
  chartRef?: RefObject<HTMLDivElement | null>
  coordinate?: { x?: number; y?: number }
  viewBox?: { y?: number; height?: number }
  active?: boolean
  payload?: any[]
  label?: string | number
  attributes?: MultiAttribute[]
  data?: Datum[]
  thresholdZones?: ThresholdZone[]
  xAxisKey?: string
  isPercentage?: boolean
  format?: string | ((value: unknown) => string)
  valuePrecision?: number
  showMaxValue?: boolean
  showTotal?: boolean
  syncId?: string
  valueFormatter?: (value: number, attribute: string, point: Datum) => string
}

const isMaxAttribute = (attributes?: MultiAttribute[]) => attributes?.find((a) => a.isMaxValue)

/**
 * Resolve the recharts `stackId` for a series.
 *
 * Series that share a `stackId` are stacked additively, so overlaid series
 * (e.g. min/max/avg of the same metric) must each get a distinct id. Bar
 * charts pass `'1'` as the fallback to stack together; area charts pass the
 * attribute name so each series overlays independently. An explicit per-
 * attribute `stackId` always wins.
 */
export const getStackId = (
  attributes: (MultiAttribute | false | null | undefined)[] | null | undefined,
  name: string | null | undefined,
  fallback: string
): string => {
  const configured = Array.isArray(attributes)
    ? attributes.find((a): a is MultiAttribute => !!a && a.attribute === name)?.stackId
    : undefined
  return configured ?? fallback
}

/**
 * Calculate the total aggregate of the chart values
 * by summing the values of the attributes
 * that are not in the `ignoreAttributes` array
 */
export const calculateTotalChartAggregate = (
  payload: { dataKey: string; value: number }[],
  ignoreAttributes?: string[]
) =>
  payload
    ?.filter((p) => !ignoreAttributes?.includes(p.dataKey))
    .reduce((acc, curr) => acc + curr.value, 0)

export const CustomTooltip = ({
  plotGapsAtZero,
  chartRef,
  coordinate,
  viewBox,
  active,
  payload,
  label: _label,
  attributes,
  data,
  thresholdZones,
  xAxisKey = 'period_start',
  isPercentage,
  format,
  valuePrecision,
  showTotal,
  syncId,
  valueFormatter,
}: TooltipProps) => {
  const formatDateTime = useFormatDateTime()
  const { timezone } = useTimezone()
  const isActiveHoveredChart = useContext(ChartHoverContext)
  const { isHovered, syncTooltip } = useChartHoverState(syncId || 'default')
  if (!isActiveHoveredChart && !(syncId && syncTooltip && isHovered)) return null
  if (active && payload && payload.length) {
    const timestamp = payload[0].payload[xAxisKey]
    const rawDataPoint = data?.find((point) => point[xAxisKey] === timestamp)
    const thresholdValues = getThresholdZoneValues(rawDataPoint, thresholdZones)
    const maxValueAttribute = isMaxAttribute(attributes)
    const maxValue =
      maxValueAttribute && rawDataPoint
        ? Number(rawDataPoint[maxValueAttribute.attribute])
        : undefined
    const hasFiniteMaxValue = typeof maxValue === 'number' && Number.isFinite(maxValue)
    const isRamChart =
      !payload?.some((p: any) => p.dataKey.toLowerCase() === 'ram_usage') &&
      payload?.some((p: any) => p.dataKey.toLowerCase().includes('ram_'))
    const isSwapChart = payload?.some((p: any) => p.dataKey.toLowerCase().includes('swap_'))
    const isMemoryChart = isRamChart || isSwapChart
    const isDBSizeChart =
      payload?.some((p: any) => p.dataKey.toLowerCase().includes('disk_fs_')) ||
      payload?.some((p: any) => p.dataKey.toLowerCase().includes('pg_database_size'))
    const isNetworkChart = payload?.some((p: any) => p.dataKey.toLowerCase().includes('network_'))
    const isBytesFormat = format === 'bytes' || format === 'bytes-per-second'
    const shouldFormatBytes = isBytesFormat || isMemoryChart || isDBSizeChart || isNetworkChart
    const byteUnitSuffix = format === 'bytes-per-second' ? '/s' : ''

    const attributesToIgnore =
      attributes?.filter((a) => a.omitFromTotal)?.map((a) => a.attribute) ?? []
    const referenceLines =
      attributes
        ?.filter((attribute: MultiAttribute) => attribute?.provider === 'reference-line')
        ?.map((a: MultiAttribute) => a.attribute) ?? []

    const attributesToIgnoreFromTotal = [
      ...attributesToIgnore,
      ...referenceLines,
      ...(maxValueAttribute?.attribute ? [maxValueAttribute.attribute] : []),
    ]

    const localTimeZone = timezone

    const rawPayload = payload.map((entry: any) => ({
      ...entry,
      value:
        rawDataPoint && typeof rawDataPoint[entry.dataKey] === 'number'
          ? Number(rawDataPoint[entry.dataKey])
          : entry.value,
    }))

    const total = showTotal && calculateTotalChartAggregate(rawPayload, attributesToIgnoreFromTotal)

    const getIcon = (color: string, isMax: boolean) =>
      isMax ? <MaxConnectionsIcon /> : <CustomIcon color={color} />

    const formatNumeric = (value: number) => {
      if (typeof format === 'function') return format(value)
      if (!shouldFormatBytes && valuePrecision === 0 && value > 0 && value < 1) return '<1'
      if (shouldFormatBytes) {
        const val = isNetworkChart ? Math.abs(value) : value
        if (isMemoryChart) return formatBytesMinMB(val, valuePrecision)
        if (isDBSizeChart) return formatCapacityBytes(val, valuePrecision)
        return formatBytes(val, valuePrecision)
      }
      const formatted = numberFormatter(value, valuePrecision)
      if (
        !isBytesFormat &&
        format !== '%' &&
        format !== 'ms' &&
        typeof format === 'string' &&
        format
      ) {
        return `${formatted}${format}`
      }
      return formatted
    }

    const renderItem = (entry: (typeof payload)[number]) => {
      const attribute = attributes?.find((a: MultiAttribute) => a?.attribute === entry.dataKey)
      const rawValue =
        rawDataPoint && typeof rawDataPoint[entry.dataKey] === 'number'
          ? Number(rawDataPoint[entry.dataKey])
          : entry.value
      const percentage =
        hasFiniteMaxValue && maxValue > 0
          ? ((rawValue / maxValue) * 100).toFixed(valuePrecision)
          : null
      const isMax = entry.dataKey === maxValueAttribute?.attribute

      return (
        <div key={entry.dataKey} className="flex items-center w-full">
          {getIcon(entry.color, isMax)}
          <span className="text-foreground-lighter ml-1 grow cursor-default select-none">
            {attribute?.label || entry.name}
          </span>
          <span className="ml-3.5 flex items-end gap-1">
            {plotGapsAtZero && rawDataPoint?.[entry.dataKey] == null ? (
              '—'
            ) : valueFormatter && rawDataPoint ? (
              valueFormatter(rawValue, String(entry.dataKey), rawDataPoint)
            ) : (
              <>
                {formatNumeric(rawValue) + (!isPercentage && format !== 'ms' ? byteUnitSuffix : '')}
                {isPercentage ? <span>%</span> : ''}
                {format === 'ms' ? <span>ms</span> : ''}

                {/* Show percentage if max value is set */}
                {percentage !== null && !isMax && !isPercentage && (
                  <span className="text-[11px] text-foreground-light mb-0.5">({percentage}%)</span>
                )}
              </>
            )}
          </span>
        </div>
      )
    }

    const content = (
      <div className="grid min-w-32 items-start gap-1.5 rounded-lg border border-border/50 bg-default px-2.5 py-1.5 text-xs shadow-xl">
        <p className="text-foreground-light text-xs">{localTimeZone}</p>
        <p className="font-medium">{formatDateTime(timestamp, DateTimeFormats.FULL_SECONDS)}</p>
        <div className="grid gap-0">
          {[...payload].reverse().map(renderItem)}
          {thresholdValues?.map((threshold) => (
            <div key={threshold.label} className="flex items-center w-full">
              <MaxConnectionsIcon color={threshold.color} />
              <span className="text-foreground-lighter ml-1 grow cursor-default select-none">
                {threshold.label}
              </span>
              <span className="ml-3.5">{formatNumeric(threshold.value)}</span>
            </div>
          ))}
          {active && showTotal && (
            <div className="flex md:flex-col gap-1 md:gap-0 text-foreground mt-1">
              <span className="grow text-foreground-lighter">Total</span>
              <div className="flex items-end gap-1">
                <span className="text-base">
                  {isPercentage
                    ? formatPercentage(total as number, valuePrecision)
                    : formatNumeric(total as number) +
                      (!isPercentage && format !== 'ms' ? byteUnitSuffix : '')}
                  {format === 'ms' ? <span>ms</span> : ''}
                </span>
                {maxValueAttribute &&
                  hasFiniteMaxValue &&
                  !isPercentage &&
                  !isNaN((total as number) / maxValue) &&
                  isFinite((total as number) / maxValue) && (
                    <span className="text-[11px] text-foreground-light mb-0.5">
                      ({(((total as number) / maxValue) * 100).toFixed(1)}%)
                    </span>
                  )}
              </div>
            </div>
          )}
        </div>
      </div>
    )
    if (!chartRef) return content
    return (
      <PortalChartTooltip
        active
        animateMovement
        chartRef={chartRef}
        coordinate={{
          x: coordinate?.x,
          y: viewBox?.height != null ? (viewBox.y ?? 0) + viewBox.height / 2 : coordinate?.y,
        }}
        payload={payload}
      >
        {content}
      </PortalChartTooltip>
    )
  }

  return null
}

interface CustomLabelProps {
  payload?: { name?: string; color: string }[]
  attributes?: MultiAttribute[]
  showMaxValue?: boolean
  onToggleAttribute?: (attribute: string, options?: { exclusive?: boolean }) => void
  hiddenAttributes?: Set<string>
}

export const CustomLabel = ({
  payload = [],
  attributes,
  showMaxValue,
  onToggleAttribute,
  hiddenAttributes,
}: CustomLabelProps) => {
  const maxValueAttribute = isMaxAttribute(attributes)

  const renderItem = ({ name, color }: { name?: string; color: string }) => {
    if (!name) return null
    const isMax = name === maxValueAttribute?.attribute
    if (isMax && !showMaxValue) return null

    const attribute = attributes?.find((a) => a.attribute === name)
    const isHidden = hiddenAttributes?.has(name)
    const button = (
      <button
        key={name}
        type="button"
        aria-pressed={onToggleAttribute ? !isHidden : undefined}
        tabIndex={0}
        className={cn(
          'flex items-center gap-1 w-fit text-foreground rounded-lg hover:bg-background-overlay-hover',
          attribute?.tooltip && 'p-1.5'
        )}
        onClick={(e) => onToggleAttribute?.(name, { exclusive: e.metaKey || e.ctrlKey })}
      >
        {isMax ? <MaxConnectionsIcon /> : <CustomIcon color={isHidden ? 'gray' : color} />}
        <span className={cn('text-nowrap text-foreground-lighter', isHidden && 'opacity-50')}>
          {attribute?.label || name}
        </span>
      </button>
    )
    if (!attribute?.tooltip) return button
    return (
      <Tooltip key={name}>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent sideOffset={6} side="bottom" align="center" className="max-w-[250px]">
          {attribute.tooltip}
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div className="relative z-10 mx-auto flex flex-col items-center gap-1 text-xs w-full">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <TooltipProvider delayDuration={800}>{payload.map(renderItem)}</TooltipProvider>
      </div>
    </div>
  )
}
