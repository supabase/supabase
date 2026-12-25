import { useFlag } from 'common'
import { useTheme } from 'next-themes'
import { ComponentProps, useCallback, useContext, useMemo, useRef, useState } from 'react'
import {
  Area,
  Bar,
  CartesianGrid,
  Customized,
  Label,
  Line,
  ComposedChart as RechartComposedChart,
  ReferenceArea,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CategoricalChartState } from 'recharts/types/chart/types'
import { cn } from 'ui'

import { ChartHeader, type ChartHeaderProps } from './ChartHeader'
import {
  ChartHighlightAction,
  ChartHighlightActions,
  type UpdateDateRange,
} from './ChartHighlightActions'
import { CHART_COLORS, DateTimeFormats, getStackedChartColors } from './Charts.constants'
import { CommonChartProps, Datum } from './Charts.types'
import {
  computeYAxisDomain,
  formatPercentage,
  normalizeStackedSeriesData,
  numberFormatter,
  useChartSize,
} from './Charts.utils'
import {
  calculateTotalChartAggregate,
  ChartHoverContext,
  CustomLabel,
  CustomTooltip,
  getStackId,
  MultiAttribute,
  resolveChartColor,
  ThresholdZone,
} from './ComposedChart.utils'
import {
  getThresholdZoneChart,
  getThresholdZoneXBounds,
  getThresholdZoneYBounds,
} from './ComposedChartThresholdZones.utils'
import { NoDataPlaceholder } from './NoDataPlaceholder'
import { ThresholdZoneLine } from './ThresholdZoneLine'
import { ChartHighlight } from './useChartHighlight'
import { clearChartHover, setChartHover } from './useChartHoverState'
import { formatDateTime, useFormatDateTime } from '@/lib/datetime'
import { formatBytes, formatBytesMinMB } from '@/lib/helpers'

export interface ComposedChartProps<D = Datum> extends CommonChartProps<D> {
  chartId?: string
  attributes: MultiAttribute[]
  thresholdZones?: ThresholdZone[]
  thresholdZoneAttribute?: string
  yAxisKey: string
  xAxisKey: string
  displayDateInUtc?: boolean
  onBarClick?: (datum: Datum, tooltipData?: CategoricalChartState) => void
  emptyStateMessage?: string
  showLegend?: boolean
  xAxisIsDate?: boolean
  XAxisProps?: ComponentProps<typeof XAxis>
  YAxisProps?: ComponentProps<typeof YAxis>
  showGrid?: boolean
  isAnimationActive?: boolean
  plotGapsAtZero?: boolean
  showTooltip?: boolean
  showTotal?: boolean
  showMaxValue?: boolean
  chartHighlight?: ChartHighlight
  hideChartType?: boolean
  chartStyle?: string
  onChartStyleChange?: (style: string) => void
  updateDateRange?: UpdateDateRange
  titleTooltip?: string
  hideYAxis?: boolean
  hideHighlightedValue?: boolean
  hideHighlightedLabel?: boolean
  hideHighlightArea?: boolean
  syncId?: string
  docsUrl?: string
  sql?: string
  highlightActions?: ChartHighlightAction[]
  showNewBadge?: boolean
  getHeaderStats?: ChartHeaderProps['getHeaderStats']
  normalizeVisibleStackToPercent?: boolean
  tooltipValueFormatter?: ComponentProps<typeof CustomTooltip>['valueFormatter']
}

interface CustomizedDotProps {
  activeTooltipIndex?: number
  formattedGraphicalItems?: Array<{
    props?: {
      points?: Array<{ x: number; y: number }>
      dataKey?: string
    }
    item?: {
      props?: {
        points?: Array<{ x: number; y: number }>
        dataKey?: string
      }
    }
    points?: Array<{ x: number; y: number }>
  }>
}

const AXIS_LINE = { stroke: CHART_COLORS.AXIS }
const REFERENCE_LABEL_STYLE = { fill: CHART_COLORS.REFERENCE_LINE_TEXT }

const ChartDots = ({
  formattedGraphicalItems,
  activeTooltipIndex,
  attributes,
}: CustomizedDotProps & {
  attributes: { name: string; color: string; fill: string; isolated: number[] }[]
}) => {
  const isActiveHoveredChart = useContext(ChartHoverContext)
  if (!formattedGraphicalItems) return null
  return (
    <g>
      {formattedGraphicalItems.map((item, index) => {
        const points = item.props?.points || item.item?.props?.points || item.points
        const dataKey = item.props?.dataKey || item.item?.props?.dataKey
        const attribute = attributes.find((a) => a.name === dataKey)
        if (!points || !attribute) return null
        const active = isActiveHoveredChart ? activeTooltipIndex : undefined
        const indices =
          active == null || attribute.isolated.includes(active)
            ? attribute.isolated
            : [...attribute.isolated, active]
        return indices.map((i) => {
          const point = points[i]
          if (!point || !Number.isFinite(point.y)) return null
          const hovered = i === active
          return (
            <circle
              key={`${index}-${i}`}
              cx={point.x}
              cy={point.y}
              r={hovered ? 4 : 2}
              fill={hovered ? attribute.fill : attribute.color}
              stroke={attribute.color}
            />
          )
        })
      })}
    </g>
  )
}

export function ComposedChart({
  chartId,
  data,
  attributes,
  thresholdZones,
  thresholdZoneAttribute,
  yAxisKey,
  xAxisKey,
  format,
  customDateFormat = DateTimeFormats.FULL,
  title,
  highlightedValue,
  highlightedLabel,
  displayDateInUtc,
  minimalHeader,
  valuePrecision,
  className = '',
  size = 'normal',
  emptyStateMessage,
  onBarClick,
  showLegend = false,
  xAxisIsDate = true,
  XAxisProps,
  YAxisProps,
  showGrid = false,
  isAnimationActive,
  plotGapsAtZero = false,
  showTooltip = false,
  showTotal = true,
  showMaxValue = false,
  chartHighlight,
  hideChartType,
  chartStyle,
  onChartStyleChange,
  updateDateRange,
  hideYAxis,
  hideHighlightedValue,
  hideHighlightedLabel = false,
  hideHighlightArea = false,
  syncId,
  docsUrl,
  sql,
  highlightActions,
  titleTooltip,
  showNewBadge,
  getHeaderStats,
  normalizeVisibleStackToPercent = false,
  tooltipValueFormatter,
}: ComposedChartProps) {
  const shouldDefaultToLineCharts = useFlag('defaultToLineCharts')
  const effectiveChartStyle = shouldDefaultToLineCharts ? 'line' : chartStyle
  const { resolvedTheme } = useTheme()
  const [_showMaxValue, setShowMaxValue] = useState(showMaxValue)
  const focusHeader = useRef<((index: number | null) => void) | null>(null)
  const [isActiveHoveredChart, setIsActiveHoveredChart] = useState(false)
  const [hiddenAttributes, setHiddenAttributes] = useState<Set<string>>(new Set())
  const isDarkMode = resolvedTheme?.includes('dark')

  const { colors, fills } = getStackedChartColors(isDarkMode ?? false)

  const chartRef = useRef<HTMLDivElement>(null)
  const { Container } = useChartSize(size)

  // When `displayDateInUtc` is set the chart explicitly wants UTC labels.
  // Otherwise honour the user's selected timezone via the picker.
  const formatPickerDate = useFormatDateTime()
  const formatChartDate = (value: number | string) =>
    displayDateInUtc
      ? formatDateTime(value, { tz: 'UTC', format: customDateFormat })
      : formatPickerDate(value, customDateFormat)

  const formatTimestamp = (ts: unknown) => {
    if (typeof ts !== 'number' && typeof ts !== 'string') {
      return ''
    }

    if (typeof ts === 'number' && ts > 1e14) {
      // Microsecond timestamp; convert to milliseconds before formatting.
      return formatChartDate(ts / 1000)
    }

    return formatChartDate(ts)
  }

  const _XAxisProps = useMemo(
    () => ({
      dataKey: xAxisKey,
      ...(XAxisProps || { interval: data.length - 2, angle: 0, tick: false }),
    }),
    [xAxisKey, XAxisProps, data.length]
  )

  const _YAxisProps = useMemo<ComponentProps<typeof YAxis>>(
    () =>
      YAxisProps || {
        tickFormatter: (value: number) => numberFormatter(value, valuePrecision),
        tick: false,
        width: 0,
      },
    [YAxisProps, valuePrecision]
  )
  const yAxisPadding = useMemo(() => {
    const needsTopPadding = normalizeVisibleStackToPercent && effectiveChartStyle !== 'bar'
    if (!needsTopPadding) return _YAxisProps.padding

    return {
      ..._YAxisProps.padding,
      top: Math.max(8, _YAxisProps.padding?.top ?? 0),
    }
  }, [_YAxisProps.padding, effectiveChartStyle, normalizeVisibleStackToPercent])

  function formatHighlightedValue(value: number | string | undefined) {
    if (typeof value !== 'number') {
      return value
    }

    if (typeof format === 'function') {
      return format(value)
    }

    if (shouldFormatBytes) {
      const bytesValue = isNetworkChart ? Math.abs(value) : value
      if (isMemoryChart) return formatBytesMinMB(bytesValue, valuePrecision)
      if (isDBSizeChart) return formatBytes(bytesValue, valuePrecision)
      const formatted = formatBytes(bytesValue, valuePrecision)
      return format === 'bytes-per-second' ? `${formatted}/s` : formatted
    }

    if (format === '%') {
      return formatPercentage(value, valuePrecision)
    }

    if (valuePrecision === 0 && value > 0 && value < 1) {
      return '<1'
    }

    const formatted = numberFormatter(value, valuePrecision)
    if (typeof format === 'string' && format) {
      return `${formatted}${format}`
    }
    return formatted
  }

  function computeHighlightedValue(index: number | null) {
    const point = data[index ?? data.length - 1]
    if (thresholdZoneAttribute && !Number.isFinite(point?.[thresholdZoneAttribute])) {
      return 'Unavailable'
    }
    if (!showTotal && index === null) return highlightedValue
    if (!showTotal && attributes.length === 1) return point?.[yAxisKey] ?? '—'
    if (!point) return highlightedValue

    const metrics = Object.entries(point)
      .filter(
        ([key, value]) =>
          typeof value === 'number' &&
          key !== 'timestamp' &&
          key !== 'period_start' &&
          attributes.some((attr) => attr.attribute === key && attr.enabled !== false)
      )
      .map(([dataKey, value]) => ({ dataKey, value: value as number }))
    return calculateTotalChartAggregate(metrics, [
      ...attributes.filter((attr) => attr.omitFromTotal).map((attr) => attr.attribute),
      ...referenceLines.map((attr) => attr.attribute),
      ...(maxAttribute ? [maxAttribute.attribute] : []),
      ...hiddenAttributes,
    ])
  }

  const maxAttribute = attributes.find((a) => a.isMaxValue)
  const maxAttributeData = {
    name: maxAttribute?.attribute,
    color: resolveChartColor(maxAttribute?.color, isDarkMode) ?? CHART_COLORS.REFERENCE_LINE,
  }

  const referenceLines = useMemo(
    () => attributes.filter((attribute) => attribute?.provider === 'reference-line'),
    [attributes]
  )

  const showHighlightActions =
    chartHighlight?.coordinates.left &&
    chartHighlight?.coordinates.right &&
    chartHighlight?.coordinates.left !== chartHighlight?.coordinates.right

  const chartData = useMemo(() => {
    const firstChartPoint = { ...data[0] }
    // A series can start after the first bucket, especially for sparse gauges.
    for (const { attribute } of attributes) {
      if (attribute in firstChartPoint) continue
      if (plotGapsAtZero) {
        firstChartPoint[attribute] = 0
        continue
      }
      const firstMetricPoint = data.find((point) => attribute in point)
      if (firstMetricPoint) firstChartPoint[attribute] = firstMetricPoint[attribute]
    }

    return data && !!data[0]
      ? Object.entries(firstChartPoint)
          ?.map(([key, value]) => ({
            name: key,
            value: value,
          }))
          .filter(
            (att) =>
              att.name !== 'timestamp' &&
              att.name !== 'period_start' &&
              att.name !== maxAttribute?.attribute &&
              !referenceLines.some((a) => a.attribute === att.name) &&
              attributes.some((attr) => attr.attribute === att.name && attr.enabled !== false)
          )
          .map((att, index) => {
            const attribute = attributes.find((attr) => attr.attribute === att.name)
            // A line has no visible segment when both neighboring samples are missing.
            const isolated: number[] = []
            if (!plotGapsAtZero && effectiveChartStyle !== 'bar') {
              data.forEach((point, i) => {
                if (
                  point[att.name] != null &&
                  data[i - 1]?.[att.name] == null &&
                  data[i + 1]?.[att.name] == null
                ) {
                  isolated.push(i)
                }
              })
            }
            return {
              ...att,
              isolated,
              color:
                resolveChartColor(attribute?.color, isDarkMode) ?? colors[index % colors.length],
              fill: resolveChartColor(attribute?.fill, isDarkMode) ?? fills[index % fills.length],
            }
          })
      : []
  }, [
    data,
    effectiveChartStyle,
    plotGapsAtZero,
    maxAttribute?.attribute,
    referenceLines,
    attributes,
    isDarkMode,
    colors,
    fills,
  ])

  const visibleAttributes = useMemo(
    () =>
      chartData.filter(
        (att) =>
          !hiddenAttributes.has(att.name) &&
          !attributes.some((attribute) => attribute.attribute === att.name && attribute.isMaxValue)
      ),
    [chartData, hiddenAttributes, attributes]
  )
  const displayData = useMemo(() => {
    if (normalizeVisibleStackToPercent) {
      return normalizeStackedSeriesData({
        data,
        attributeNames: visibleAttributes.map((attribute) => attribute.name),
      })
    }
    if (!plotGapsAtZero || effectiveChartStyle === 'bar') return data

    // Only the line gets zeroes. Headers and tooltips read the original measurements.
    return data.map((point) => {
      let plotted = point
      for (const { name } of visibleAttributes) {
        if (point[name] != null) continue
        if (plotted === point) plotted = { ...point }
        plotted[name] = 0
      }
      return plotted
    })
  }, [data, normalizeVisibleStackToPercent, visibleAttributes, plotGapsAtZero, effectiveChartStyle])

  const thresholdZoneChart = useMemo(
    () => getThresholdZoneChart(data, thresholdZones, thresholdZoneAttribute),
    [data, thresholdZones, thresholdZoneAttribute]
  )

  const isPercentage = format === '%'
  const isRamChart =
    !chartData?.some((att: any) => att.name.toLowerCase() === 'ram_usage') &&
    chartData?.some((att: any) => att.name.toLowerCase().includes('ram_'))
  const isSwapChart = chartData?.some((att: any) => att.name.toLowerCase().includes('swap_'))
  const isMemoryChart = isRamChart || isSwapChart
  const isDiskSpaceChart = chartData?.some((att: any) =>
    att.name.toLowerCase().includes('disk_space_')
  )
  const isDBSizeChart = chartData?.some((att: any) =>
    att.name.toLowerCase().includes('pg_database_size')
  )
  const isNetworkChart = chartData?.some((att: any) => att.name.toLowerCase().includes('network_'))
  const isBytesFormat = format === 'bytes' || format === 'bytes-per-second'
  const shouldFormatBytes =
    isBytesFormat || isMemoryChart || isDiskSpaceChart || isDBSizeChart || isNetworkChart
  const yMaxFromVisible = Math.max(
    0,
    ...visibleAttributes.map((att) => (typeof att.value === 'number' ? att.value : 0))
  )

  const yAxisDomain = useMemo(
    () =>
      computeYAxisDomain({
        isPercentage,
        showMaxValue,
        yMaxFromVisible,
        thresholdZoneMax: thresholdZoneChart.maxValue,
        maxAttributeKey: maxAttribute?.attribute,
        showMaxLine: _showMaxValue,
        data,
        visibleAttributeNames: visibleAttributes.map((a) => a.name),
      }),
    [
      isPercentage,
      showMaxValue,
      yMaxFromVisible,
      thresholdZoneChart.maxValue,
      maxAttribute,
      _showMaxValue,
      data,
      visibleAttributes,
    ]
  )

  const chartDots = useMemo(() => <ChartDots attributes={visibleAttributes} />, [visibleAttributes])
  const renderTooltip = useCallback(
    (props: ComponentProps<typeof CustomTooltip>) =>
      showTooltip && !showHighlightActions ? (
        <CustomTooltip
          {...props}
          plotGapsAtZero={plotGapsAtZero}
          chartRef={chartRef}
          data={data}
          thresholdZones={thresholdZoneChart.zones}
          format={format}
          isPercentage={isPercentage}
          attributes={attributes}
          xAxisKey={xAxisKey}
          valuePrecision={valuePrecision}
          showTotal={showTotal}
          valueFormatter={tooltipValueFormatter}
          syncId={syncId}
        />
      ) : null,
    [
      showTooltip,
      showHighlightActions,
      plotGapsAtZero,
      data,
      thresholdZoneChart.zones,
      format,
      isPercentage,
      attributes,
      xAxisKey,
      valuePrecision,
      showTotal,
      tooltipValueFormatter,
      syncId,
    ]
  )
  const tooltipCursor = useMemo(
    () => ({
      stroke: isDarkMode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
      strokeWidth: 1,
    }),
    [isDarkMode]
  )
  const thresholdAreas = useMemo(
    () =>
      thresholdZoneChart.zones.flatMap((zone) =>
        zone.runs.map((run, index) => {
          const yBounds = getThresholdZoneYBounds(run, zone.runs[index - 1])
          const hasVisibleBars = effectiveChartStyle === 'bar' && visibleAttributes.length > 0
          return (
            <ReferenceArea
              key={`${zone.label}-${run.startIndex}`}
              {...getThresholdZoneXBounds(run, data, hasVisibleBars, _XAxisProps.dataKey)}
              {...yBounds}
              fill="none"
              stroke={zone.color}
              shape={
                <ThresholdZoneLine
                  isRising={yBounds.y1 > yBounds.y2}
                  label={zone.isAlwaysVisible ? zone.label : undefined}
                />
              }
            />
          )
        })
      ),
    [
      thresholdZoneChart.zones,
      effectiveChartStyle,
      visibleAttributes.length,
      data,
      _XAxisProps.dataKey,
    ]
  )

  if (data.length === 0) {
    return (
      <NoDataPlaceholder
        hideTotalPlaceholder={highlightedValue === undefined}
        message={emptyStateMessage}
        description="It may take up to 24 hours for data to refresh"
        size={size}
        className={className}
        attribute={title}
        format={format}
        docsUrl={docsUrl}
        titleTooltip={titleTooltip}
      />
    )
  }

  return (
    <div className={cn('flex flex-col gap-y-3', className)}>
      <ChartHeader
        thresholdZoneWarning={thresholdZoneChart.selectedZone}
        hideHighlightedValue={hideHighlightedValue}
        title={title}
        showNewBadge={showNewBadge}
        getHeaderStats={getHeaderStats}
        ref={focusHeader}
        getFocusedHighlight={(index) => {
          const label = data[index]?.[xAxisKey]
          return {
            value: formatHighlightedValue(computeHighlightedValue(index)),
            label: xAxisIsDate ? formatTimestamp(label) || highlightedLabel : label,
          }
        }}
        format={format}
        hideHighlightedLabel={hideHighlightedLabel}
        hideHighlightArea={hideHighlightArea}
        titleTooltip={titleTooltip}
        highlightedValue={formatHighlightedValue(computeHighlightedValue(null))}
        highlightedLabel={highlightedLabel}
        minimalHeader={minimalHeader}
        hideChartType={hideChartType || shouldDefaultToLineCharts}
        chartStyle={effectiveChartStyle}
        onChartStyleChange={onChartStyleChange}
        showMaxValue={_showMaxValue}
        setShowMaxValue={maxAttribute ? setShowMaxValue : undefined}
        docsUrl={docsUrl}
        syncId={syncId}
        data={data}
        xAxisKey={xAxisKey}
        valuePrecision={valuePrecision}
        sql={sql}
      />
      <ChartHoverContext.Provider value={isActiveHoveredChart}>
        <Container ref={chartRef} className="relative z-10">
          <RechartComposedChart
            data={displayData}
            syncId={syncId}
            syncMethod="value"
            style={{ cursor: 'crosshair' }}
            onMouseMove={({ activeLabel, activeTooltipIndex }) => {
              if (activeTooltipIndex === undefined || activeTooltipIndex === null) return

              setIsActiveHoveredChart(true)
              focusHeader.current?.(activeTooltipIndex)

              const activeTimestamp =
                data[activeTooltipIndex]?.[xAxisKey] ?? data[activeTooltipIndex]?.timestamp
              setChartHover(syncId || 'default', activeTooltipIndex, activeTimestamp)
              chartHighlight?.handleMouseMove({
                activeLabel: activeTimestamp?.toString(),
                coordinates: activeLabel,
              })
            }}
            onMouseDown={({ activeLabel, activeTooltipIndex }) => {
              if (activeTooltipIndex === undefined || activeTooltipIndex === null) return

              const activeTimestamp =
                data[activeTooltipIndex]?.[xAxisKey] ?? data[activeTooltipIndex]?.timestamp

              const next = data[activeTooltipIndex + 1]
              const prev = data[activeTooltipIndex - 1]
              const prevTimestamp = prev?.[xAxisKey] ?? prev?.timestamp
              const nextTimestamp =
                next?.[xAxisKey] ??
                next?.timestamp ??
                (prevTimestamp != null && activeTimestamp != null
                  ? Number(activeTimestamp) + (Number(activeTimestamp) - Number(prevTimestamp))
                  : undefined)

              chartHighlight?.handleMouseDown({
                activeLabel: activeTimestamp?.toString(),
                coordinates: activeLabel,
                nextLabel: nextTimestamp?.toString(),
                nextCoordinate: nextTimestamp,
              })
            }}
            onMouseUp={chartHighlight?.handleMouseUp}
            onMouseLeave={() => {
              setIsActiveHoveredChart(false)
              focusHeader.current?.(null)

              clearChartHover()
            }}
            onClick={(tooltipData) => {
              const datum = tooltipData?.activePayload?.[0]?.payload
              if (onBarClick) onBarClick(datum, tooltipData)
            }}
          >
            {showGrid && <CartesianGrid stroke={CHART_COLORS.AXIS} />}
            <YAxis
              {..._YAxisProps}
              hide={hideYAxis}
              axisLine={AXIS_LINE}
              tickLine={AXIS_LINE}
              domain={_YAxisProps.domain ?? yAxisDomain}
              padding={yAxisPadding}
              key={yAxisKey}
            />
            <XAxis
              {..._XAxisProps}
              axisLine={AXIS_LINE}
              tickLine={AXIS_LINE}
              tickMargin={8}
              minTickGap={3}
              key={xAxisKey}
            />

            <defs>
              {visibleAttributes.map((attribute) => (
                <linearGradient
                  key={`gradient-${attribute.name}`}
                  id={`gradient-${attribute.name}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor={attribute.color} stopOpacity={0.15} />
                  <stop
                    offset="95%"
                    stopColor={isDarkMode ? '#131313' : '#FFFFFF'}
                    stopOpacity={0}
                  />
                </linearGradient>
              ))}
            </defs>

            {effectiveChartStyle === 'bar'
              ? visibleAttributes.map((attribute) => (
                  <Bar
                    isAnimationActive={isAnimationActive}
                    key={attribute.name}
                    dataKey={attribute.name}
                    stackId={getStackId(attributes, attribute?.name, '1')}
                    fill={attribute.color}
                    radius={0.75}
                    opacity={1}
                    name={
                      attributes?.find((a) => a.attribute === attribute?.name)?.label ||
                      attribute?.name
                    }
                    maxBarSize={24}
                  />
                ))
              : visibleAttributes.map((attribute) => (
                  <Area
                    isAnimationActive={isAnimationActive}
                    key={attribute.name}
                    type="linear"
                    dataKey={attribute.name}
                    stackId={getStackId(attributes, attribute.name, attribute.name)}
                    fill={`url(#gradient-${attribute.name})`}
                    fillOpacity={1}
                    stroke={attribute.color}
                    radius={20}
                    animationDuration={375}
                    name={
                      attributes?.find((a) => a.attribute === attribute.name)?.label ||
                      attribute.name
                    }
                    dot={false}
                    activeDot={false}
                  />
                ))}
            {thresholdAreas}

            {/* Max value, if available */}
            {maxAttribute && _showMaxValue && (
              <Line
                isAnimationActive={isAnimationActive}
                key={maxAttribute.attribute}
                type="linear"
                dataKey={maxAttribute.attribute}
                stroke={
                  resolveChartColor(maxAttribute.color, isDarkMode) ?? CHART_COLORS.REFERENCE_LINE
                }
                strokeWidth={2}
                strokeDasharray={maxAttribute.strokeDasharray ?? '3 3'}
                dot={false}
                name={maxAttribute.label}
              />
            )}
            {referenceLines
              .filter((line) => {
                return line.isReferenceLine
              })
              .map((line) => (
                <ReferenceLine
                  key={line.attribute}
                  y={line.value}
                  strokeWidth={1}
                  stroke={resolveChartColor(line.color, isDarkMode)}
                  strokeDasharray={line.strokeDasharray ?? '3 3'}
                  label={undefined}
                >
                  <Label
                    value={line.label}
                    position="insideTopRight"
                    fill={CHART_COLORS.REFERENCE_LINE_TEXT}
                    className="text-xs"
                    style={REFERENCE_LABEL_STYLE}
                  />
                </ReferenceLine>
              ))}

            {showHighlightActions && (
              <ReferenceArea
                x1={chartHighlight?.coordinates.left}
                x2={chartHighlight?.coordinates.right}
                strokeOpacity={0.5}
                stroke={isDarkMode ? '#FFFFFF' : '#0C3925'}
                fill={isDarkMode ? '#FFFFFF' : '#0C3925'}
                fillOpacity={0.2}
              />
            )}
            <Tooltip content={renderTooltip} cursor={tooltipCursor} />
            <Customized component={chartDots} />
          </RechartComposedChart>
        </Container>
      </ChartHoverContext.Provider>
      <ChartHighlightActions
        chartHighlight={chartHighlight}
        updateDateRange={updateDateRange}
        actions={highlightActions}
        chartId={chartId}
      />
      {data && (
        <div
          className="text-foreground-lighter -mt-9 flex items-center justify-between text-xs"
          style={{ marginLeft: YAxisProps?.width }}
        >
          <span>{xAxisIsDate ? formatTimestamp(data[0]?.[xAxisKey]) : data[0]?.[xAxisKey]}</span>
          <span>
            {xAxisIsDate
              ? formatTimestamp(data[data.length - 1]?.[xAxisKey])
              : data[data.length - 1]?.[xAxisKey]}
          </span>
        </div>
      )}
      {showLegend && (
        <div className="relative z-0">
          <CustomLabel
            payload={[maxAttributeData, ...chartData]}
            attributes={attributes}
            showMaxValue={_showMaxValue}
            onToggleAttribute={(attribute, options) => {
              setHiddenAttributes((prev) => {
                if (options?.exclusive) {
                  // Hide every attribute except the selected one. If all but one are hidden, clicking again will reset to all visible.
                  const allNames = chartData.map((c) => c.name)
                  const allHiddenExcept = allNames.filter((n) => n !== attribute)
                  const isAlreadyExclusive =
                    allHiddenExcept.every((n) => prev.has(n)) && !prev.has(attribute)
                  return isAlreadyExclusive ? new Set() : new Set(allHiddenExcept)
                }

                const next = new Set(prev)
                if (next.has(attribute)) {
                  next.delete(attribute)
                } else {
                  next.add(attribute)
                }
                return next
              })
            }}
            hiddenAttributes={hiddenAttributes}
          />
        </div>
      )}
    </div>
  )
}
