import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import {
  ActivityIcon,
  BarChartIcon,
  GitCommitHorizontalIcon,
  InfoIcon,
  SquareTerminalIcon,
} from 'lucide-react'
import { type Ref, useImperativeHandle, useState } from 'react'
import { Badge, cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import { formatPercentage, numberFormatter } from './Charts.utils'
import { useChartHoverState } from './useChartHoverState'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

export interface ChartHeaderStat {
  label: string
  value: number
  /** Colors the dot next to the label */
  tone: 'warning' | 'destructive'
}

export interface ChartHeaderProps {
  title?: string
  format?: string | ((value: unknown) => string)
  minimalHeader?: boolean
  highlightedLabel?: number | string | any | null
  highlightedValue?: number | string | any | null
  hideHighlightedValue?: boolean
  hideHighlightedLabel?: boolean
  hideHighlightArea?: boolean
  hideChartType?: boolean
  chartStyle?: string
  onChartStyleChange?: (style: string) => void
  showMaxValue?: boolean
  setShowMaxValue?: (value: boolean) => void
  docsUrl?: string
  syncId?: string
  data?: any[]
  xAxisKey?: string
  thresholdZoneWarning?: {
    label: string
    color: string
    textColor?: string
    badgeLabel?: string
    tooltip: string
  }
  valuePrecision?: number
  sql?: string
  titleTooltip?: string
  showNewBadge?: boolean
  /**
   * Extra stats shown on the right of the header. Receives all chart rows, or only the hovered
   * row while a point is hovered.
   */
  getHeaderStats?: (rows: Record<string, unknown>[]) => ChartHeaderStat[]
  ref?: Ref<(index: number | null) => void>
  getFocusedHighlight?: (index: number) => {
    value: string | number | undefined
    label: string | number | undefined
  }
}

export const ChartHeader = ({
  format,
  highlightedValue,
  highlightedLabel,
  hideHighlightedValue = false,
  hideHighlightedLabel = false,
  hideHighlightArea = false,
  title,
  minimalHeader = false,
  hideChartType = false,
  chartStyle = 'bar',
  onChartStyleChange,
  showMaxValue = false,
  setShowMaxValue,
  docsUrl,
  syncId,
  data,
  xAxisKey,
  thresholdZoneWarning,
  valuePrecision = 2,
  sql,
  titleTooltip,
  showNewBadge,
  getHeaderStats,
  ref: focusRef,
  getFocusedHighlight,
}: ChartHeaderProps) => {
  const { ref } = useParams()
  // Keep unsynced hover updates local to the header so the plot stays mounted and stable.
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  useImperativeHandle(focusRef, () => setFocusedIndex, [])
  const { hoveredIndex, hoveredValue, isHovered } = useChartHoverState(syncId || 'default')
  let syncedIndex: number | null = null
  if (syncId && isHovered) {
    syncedIndex = hoveredIndex
    if (hoveredValue !== null && xAxisKey) {
      syncedIndex = data?.findIndex((point) => point[xAxisKey] === hoveredValue) ?? null
      if (syncedIndex === -1) syncedIndex = null
    }
  }
  const activeIndex = syncedIndex ?? focusedIndex
  const hoveredRow = activeIndex !== null ? data?.[activeIndex] : undefined
  const focused =
    activeIndex !== null && hoveredRow ? getFocusedHighlight?.(activeIndex) : undefined
  const localHighlightedValue = focused ? focused.value : highlightedValue
  const localHighlightedLabel = focused ? focused.label : highlightedLabel
  const formatHighlightedValue = (value: any) => {
    if (typeof value !== 'number') {
      return value
    }

    if (typeof format === 'function') {
      return format(value)
    }

    if (format === '%') {
      return formatPercentage(value, valuePrecision)
    }

    const formattedValue = numberFormatter(value, valuePrecision)

    if (typeof format === 'string' && format) {
      return `${formattedValue} ${format}`
    }

    return formattedValue
  }

  const chartTitle = (
    <div className="flex flex-row items-center gap-x-2">
      <div className="flex flex-row items-center gap-x-2">
        <h3 className={'text-foreground-lighter ' + (minimalHeader ? 'text-xs' : 'text-sm')}>
          {title}
        </h3>
        {titleTooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <InfoIcon className="w-4 h-4 text-foreground-lighter" />
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              {titleTooltip}
              {docsUrl && (
                <>
                  {' '}
                  <a
                    href={docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-foreground hover:text-foreground-light"
                  >
                    Read docs
                  </a>
                </>
              )}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      {!titleTooltip && docsUrl && (
        <ButtonTooltip
          variant="text"
          className="px-1"
          asChild
          tooltip={{
            content: {
              side: 'top',
              text: 'Read docs',
            },
          }}
        >
          <a href={docsUrl} target="_blank" rel="noreferrer">
            <InfoIcon className="w-4 h-4 text-foreground-lighter" />
          </a>
        </ButtonTooltip>
      )}
    </div>
  )

  const headerStats = getHeaderStats?.(hoveredRow ? [hoveredRow] : (data ?? []))

  const highlighted = (
    <h4
      className={`text-foreground text-xl font-normal ${minimalHeader ? 'text-base' : 'text-2xl'}`}
    >
      {localHighlightedValue !== undefined && formatHighlightedValue(localHighlightedValue)}
    </h4>
  )
  const label = <h4 className="text-foreground-lighter text-xs">{localHighlightedLabel}</h4>

  if (minimalHeader) {
    return (
      <div
        className={cn('flex flex-row items-center gap-x-4', hideHighlightArea && 'hidden')}
        style={{ minHeight: '1.8rem' }}
      >
        {title && chartTitle}
        <div className="flex flex-row items-baseline gap-x-2">
          {localHighlightedValue !== undefined && !hideHighlightedValue && highlighted}
          {!hideHighlightedLabel && label}
        </div>
      </div>
    )
  }

  const hasHighlightedValue = localHighlightedValue !== undefined && !hideHighlightedValue

  return (
    <div
      className={cn(
        'grow flex justify-between items-start min-h-16',
        hideHighlightArea && 'hidden'
      )}
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          {title && chartTitle}
          {showNewBadge && <Badge variant="success">New</Badge>}
        </div>
        <div className="h-4">
          {hasHighlightedValue && highlighted}
          {!hideHighlightedLabel && label}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {headerStats && headerStats.length > 0 && (
          <div className="flex items-end gap-4 mr-2 text-foreground-light">
            {headerStats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-end">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      stat.tone === 'warning' ? 'bg-warning' : 'bg-destructive'
                    )}
                  />
                  <span className="heading-meta">{stat.label}</span>
                </div>
                <span className="text-foreground text-base">{stat.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
        {sql ? (
          <ButtonTooltip
            className="px-1.5"
            asChild
            tooltip={{
              content: {
                side: 'top',
                text: 'Open in Log Explorer',
              },
            }}
          >
            <Link to="/project/$ref/logs/explorer" params={{ ref: ref ?? '_' }} search={{ q: sql }}>
              <SquareTerminalIcon className="w-4 h-4 text-foreground-lighter" />
            </Link>
          </ButtonTooltip>
        ) : null}

        {thresholdZoneWarning && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                tabIndex={0}
                className="cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Warning: ${thresholdZoneWarning.label}`}
                style={{
                  color: thresholdZoneWarning.textColor ?? thresholdZoneWarning.color,
                  borderColor: thresholdZoneWarning.color,
                  backgroundColor: `color-mix(in srgb, ${thresholdZoneWarning.color} 10%, transparent)`,
                }}
              >
                {thresholdZoneWarning.badgeLabel ?? 'Warning'}
              </Badge>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs" side="top">
              <p className="font-medium">
                {thresholdZoneWarning.label} threshold crossed in this time range.
              </p>
              <p>{thresholdZoneWarning.tooltip}</p>
            </TooltipContent>
          </Tooltip>
        )}
        {!hideChartType && onChartStyleChange && (
          <ButtonTooltip
            aria-label={`View as ${chartStyle === 'bar' ? 'line chart' : 'bar chart'}`}
            aria-describedby={undefined} // Tooltip repeats the label; screen readers would read it twice
            className="px-1.5"
            icon={chartStyle === 'bar' ? <ActivityIcon /> : <BarChartIcon />}
            onClick={() => onChartStyleChange(chartStyle === 'bar' ? 'line' : 'bar')}
            tooltip={{
              content: {
                side: 'top',
                text: `View as ${chartStyle === 'bar' ? 'line chart' : 'bar chart'}`,
              },
            }}
          />
        )}
        {setShowMaxValue && (
          <ButtonTooltip
            variant={showMaxValue ? 'default' : 'dashed'}
            className="px-1.5"
            icon={
              <GitCommitHorizontalIcon
                className={showMaxValue ? 'text-foreground-light' : 'text-foreground-lighter'}
              />
            }
            onClick={() => setShowMaxValue(!showMaxValue)}
            tooltip={{
              content: {
                side: 'top',
                text: `${showMaxValue ? 'Hide' : 'Show'} limit`,
              },
            }}
          />
        )}
      </div>
    </div>
  )
}
