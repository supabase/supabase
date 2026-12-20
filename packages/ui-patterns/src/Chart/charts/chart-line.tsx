'use client'

import { useReducedMotion } from 'common'
import dayjs from 'dayjs'
import { useTheme } from 'next-themes'
import { type ComponentRef, type MouseEvent, ReactNode, useId, useRef } from 'react'
import {
  Area,
  CartesianGrid,
  AreaChart as RechartAreaChart,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'
import type { CategoricalChartState } from 'recharts/types/chart/types'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, cn } from 'ui'

const CHART_COLORS = {
  TICK: 'var(--background-overlay-hover)',
  AXIS: 'var(--background-overlay-hover)',
  PRIMARY: 'var(--primary-bright)',
  PRIMARY_HOVER: 'var(--primary-bright-hover)',
}

export type ChartLineTick =
  | {
      timestamp: string
      [key: string]: string | number
    }
  | {
      [key: string]: string | number
    }

export type ChartHighlight = {
  onKeyboardSelect?: (timestamp: string, x: number, y: number, nextTimestamp?: string) => void
  onKeyboardCancel?: () => void
  handleChartMouseDown?: (
    state: CategoricalChartState,
    event: MouseEvent<HTMLElement>,
    plot: CategoricalChartState | undefined
  ) => void
  handleMouseDown: (e: {
    activeLabel?: string
    coordinates?: string
    chartX?: number
    chartY?: number
  }) => void
  handleMouseMove: (e: { activeLabel?: string; coordinates?: string }) => void
  handleMouseUp: (e: { chartX?: number; chartY?: number }) => void
  coordinates: { left?: string; right?: string }
  clearHighlight?: () => void
}

export type ChartHighlightAction = {
  id: string
  label: string | ((ctx: { start: string; end: string; clear: () => void }) => string)
  icon?: ReactNode
  isDisabled?: (ctx: { start: string; end: string; clear: () => void }) => boolean
  onSelect: (ctx: { start: string; end: string; clear: () => void }) => void
}

export type ChartReferenceLine = {
  y: number
  label?: string
  stroke?: string
  strokeWidth?: number
  strokeDasharray?: string
}

export interface ChartLineProps {
  data: ChartLineTick[]
  xKey?: string
  dataKey: string
  dataKeys?: string[]
  config?: ChartConfig
  tooltipDetails?: (datum: ChartLineTick, key: string, value: unknown) => ReactNode
  onLineClick?: (datum: ChartLineTick, tooltipData?: CategoricalChartState) => void
  DateTimeFormat?: string
  formatTimestamp?: (timestamp: string | number) => string
  isFullHeight?: boolean
  className?: string
  color?: string
  chartHighlight?: ChartHighlight
  syncId?: string
  syncMethod?: 'index' | 'value'
  showHighlightArea?: boolean
  cursor?: string
  showGrid?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  XAxisProps?: {
    tick?: boolean
    tickFormatter?: (value: any) => string
    height?: number
    [key: string]: any
  }
  YAxisProps?: {
    tick?: boolean
    tickFormatter?: (value: any) => string
    width?: number
    [key: string]: any
  }
  strokeWidth?: number
  referenceLines?: ChartReferenceLine[]
}

// [Joshen] JFYI - shouldn't rely on xKey's value to determine if its a time-based format
// Preferably provide an additional param like xFormat to be more deterministic

export const ChartLine = ({
  data,
  xKey = 'timestamp',
  dataKey,
  dataKeys,
  config,
  tooltipDetails,
  onLineClick,
  DateTimeFormat = 'MMM D, YYYY, hh:mma',
  formatTimestamp = (timestamp) => dayjs(timestamp).format(DateTimeFormat),
  isFullHeight = false,
  className,
  color = CHART_COLORS.PRIMARY,
  chartHighlight,
  syncId,
  syncMethod,
  showHighlightArea = true,
  cursor,
  showGrid = false,
  showXAxis = false,
  showYAxis = false,
  XAxisProps,
  YAxisProps,
  strokeWidth = 1.5,
  referenceLines,
}: ChartLineProps) => {
  const prefersReducedMotion = useReducedMotion()
  const gradientPrefix = `chart-line-fill-${useId().replace(/:/g, '')}`
  const { resolvedTheme } = useTheme()
  const isDarkMode = resolvedTheme?.includes('dark')

  const plot = useRef<ComponentRef<typeof RechartAreaChart>>(null)

  if (data.length === 0) {
    return null
  }

  const keysToRender = dataKeys || [dataKey]

  const chartConfig: ChartConfig =
    config ||
    keysToRender.reduce((acc, key) => {
      acc[key] = { label: key }
      return acc
    }, {} as ChartConfig)

  const showHighlightActions =
    showHighlightArea &&
    chartHighlight?.coordinates.left &&
    chartHighlight?.coordinates.right &&
    chartHighlight?.coordinates.left !== chartHighlight?.coordinates.right

  const chartCursor = cursor || (chartHighlight ? 'crosshair' : 'default')

  const xAxisConfig = {
    angle: 0,
    dataKey: xKey,
    tick: showXAxis
      ? { fill: 'var(--color-foreground-lighter)', fontSize: 10, fontFamily: 'var(--font-mono)' }
      : false,
    hide: !showXAxis,
    interval: 'preserveStartEnd' as const,
    tickMargin: showXAxis ? (XAxisProps?.tickMargin ?? 4) : 0,
    height: showXAxis ? (XAxisProps?.height ?? 24) : 0,
    axisLine: { stroke: CHART_COLORS.AXIS },
    tickLine: { stroke: CHART_COLORS.AXIS },
    ...XAxisProps,
  }

  const yAxisWidth = showYAxis ? (YAxisProps?.width ?? 60) : 0

  const yAxisConfig = {
    tick: showYAxis
      ? { fill: 'var(--color-foreground-lighter)', fontSize: 10, fontFamily: 'var(--font-mono)' }
      : false,
    hide: !showYAxis,
    tickMargin: showYAxis ? (YAxisProps?.tickMargin ?? 4) : 0,
    width: yAxisWidth,
    axisLine: { stroke: CHART_COLORS.AXIS },
    tickLine: { stroke: CHART_COLORS.AXIS },
    ...YAxisProps,
  }

  const hasDateRangeFooter = xKey === 'timestamp' && data.length > 0

  const resolveSeriesColor = (key: string) => {
    const keyConfig = chartConfig[key]
    return (
      keyConfig?.color ||
      (keyConfig?.theme ? (isDarkMode ? keyConfig.theme.dark : keyConfig.theme.light) : color)
    )
  }

  const margin = {
    top: 0,
    right: 0,
    left: 0,
    bottom: 0,
  }

  const formatTooltipValue = (value: unknown) => {
    if (typeof value === 'number') {
      return YAxisProps?.tickFormatter ? YAxisProps.tickFormatter(value) : value.toLocaleString()
    }

    return String(value)
  }

  return (
    <div
      data-testid="chart-line"
      onKeyDown={
        chartHighlight?.onKeyboardSelect
          ? (event) => {
              if (event.key === 'Escape') chartHighlight.onKeyboardCancel?.()
              if (event.key !== 'Enter' || event.repeat) return
              const index = plot.current?.state.activeTooltipIndex ?? -1
              const timestamp = data[index]?.[xKey]
              if (timestamp == null) return
              event.preventDefault()
              chartHighlight.onKeyboardSelect?.(
                String(timestamp),
                event.currentTarget.clientWidth / 2,
                event.currentTarget.clientHeight / 2,
                data[index + 1]?.[xKey]?.toString()
              )
            }
          : undefined
      }
      className={cn('flex flex-col gap-y-3 w-full', isFullHeight ? 'h-full' : 'h-24', className)}
    >
      <ChartContainer
        className={cn(
          'w-full! [&_.recharts-surface:focus-visible]:focus-inset',
          hasDateRangeFooter ? 'h-[calc(100%-28px)]' : 'h-full'
        )}
        config={chartConfig}
      >
        <RechartAreaChart
          ref={plot}
          accessibilityLayer
          aria-label={
            chartHighlight?.onKeyboardSelect
              ? 'Use left and right arrows to move, Enter to select the start and end, Escape to cancel.'
              : undefined
          }
          data={data}
          syncId={syncId}
          syncMethod={syncMethod}
          margin={margin}
          style={{ cursor: chartCursor }}
          onMouseMove={(e: any) => {
            if (chartHighlight) {
              const activeTimestamp = data[e.activeTooltipIndex]?.[xKey]
              chartHighlight.handleMouseMove({
                activeLabel: activeTimestamp?.toString(),
                coordinates: e.activeLabel,
              })
            }
          }}
          onMouseDown={(e, event) => {
            if (chartHighlight?.handleChartMouseDown) {
              chartHighlight.handleChartMouseDown(e, event, plot.current?.state)
              return
            }
            if (chartHighlight && e?.activeTooltipIndex !== undefined) {
              const activeTimestamp = data[e.activeTooltipIndex]?.[xKey]
              chartHighlight.handleMouseDown({
                activeLabel: activeTimestamp?.toString(),
                coordinates: e.activeLabel,
                chartX: e.chartX,
                chartY: e.chartY,
              })
            }
          }}
          onMouseUp={(e: any) => {
            if (chartHighlight) {
              chartHighlight.handleMouseUp({
                chartX: e?.chartX,
                chartY: e?.chartY,
              })
            }
          }}
          onMouseLeave={() => {
            if (chartHighlight?.clearHighlight) {
              chartHighlight.clearHighlight()
            }
          }}
          onClick={(tooltipData) => {
            const datum = tooltipData?.activePayload?.[0]?.payload
            if (onLineClick) onLineClick(datum, tooltipData)
          }}
        >
          <defs>
            {keysToRender.map((key, index) => (
              <linearGradient
                key={key}
                id={`${gradientPrefix}-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={resolveSeriesColor(key)} stopOpacity={0.8} />
                <stop offset="95%" stopColor={resolveSeriesColor(key)} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {showGrid && <CartesianGrid vertical={false} stroke={CHART_COLORS.AXIS} />}
          <YAxis {...yAxisConfig} />
          <XAxis {...xAxisConfig} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                className="text-foreground-light -mt-5"
                labelFormatter={(v: string) =>
                  xKey === 'timestamp' ? formatTimestamp(v) : 'Value'
                }
                formatter={(value, name, item) => {
                  const key = String(item.dataKey || name || dataKey)
                  const itemConfig = chartConfig[key]
                  const indicatorColor = item.payload.fill || item.color || color
                  const detail = tooltipDetails?.(item.payload as ChartLineTick, key, value)

                  return (
                    <>
                      <div
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: indicatorColor }}
                      />
                      <div className="flex flex-1 justify-between gap-3 leading-none">
                        <div className="grid gap-1">
                          <span className="text-foreground-light">
                            {itemConfig?.label || name || key}
                          </span>
                          {detail}
                        </div>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          {formatTooltipValue(value)}
                        </span>
                      </div>
                    </>
                  )
                }}
              />
            }
          />
          {/* Last bucket ends beyond the categorical axis. Mark its start. */}
          {showHighlightArea &&
            chartHighlight?.coordinates.left != null &&
            chartHighlight.coordinates.right == null && (
              <ReferenceLine
                x={chartHighlight.coordinates.left}
                stroke={isDarkMode ? '#FFFFFF' : '#0C3925'}
                strokeOpacity={0.5}
                strokeWidth={4}
              />
            )}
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
          {referenceLines?.map((line, index) => (
            <ReferenceLine
              key={`${line.y}-${index}`}
              y={line.y}
              stroke={line.stroke ?? CHART_COLORS.TICK}
              strokeWidth={line.strokeWidth ?? 1.5}
              strokeDasharray={line.strokeDasharray ?? '4 4'}
            />
          ))}
          {keysToRender.map((key, index) => (
            <Area
              key={key}
              type="step"
              isAnimationActive={prefersReducedMotion || chartHighlight ? false : undefined}
              dataKey={key}
              fill={`url(#${gradientPrefix}-${index})`}
              fillOpacity={0.1}
              stroke={resolveSeriesColor(key)}
              strokeWidth={strokeWidth}
              stackId={keysToRender.length > 1 ? `stack-${key}` : undefined}
            />
          ))}
        </RechartAreaChart>
      </ChartContainer>

      {hasDateRangeFooter && (
        <div
          className="text-foreground-lighter flex h-4 items-center justify-between text-[10px] font-mono"
          style={{ paddingLeft: yAxisWidth + margin.left }}
        >
          <span>{formatTimestamp(data[0][xKey])}</span>
          <span>{formatTimestamp(data[data.length - 1][xKey])}</span>
        </div>
      )}
    </div>
  )
}
