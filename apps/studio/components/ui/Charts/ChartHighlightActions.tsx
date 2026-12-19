import dayjs from 'dayjs'
import { ArrowRightIcon, SearchIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'ui'

import { toChartTimestamp } from './Charts.utils'
import { ChartHighlight } from './useChartHighlight'
import { useFormatDateTime } from '@/lib/datetime'

const SELECTION_DATE_FORMAT = 'DD MMM, HH:mm'

export type UpdateDateRange = (from: string, to: string) => void

export type ChartHighlightActionContext = {
  start: string
  end: string
  clear: () => void
  chartId?: string
}

export type ChartHighlightAction = {
  id: string
  label: string | ((ctx: ChartHighlightActionContext) => string)
  icon?: ReactNode
  isDisabled?: (ctx: ChartHighlightActionContext) => boolean
  rightSlot?: ReactNode | ((ctx: ChartHighlightActionContext) => ReactNode)
  onSelect: (ctx: ChartHighlightActionContext) => void
}

export const ChartHighlightActions = ({
  chartHighlight,
  updateDateRange,
  actions,
  children,
  chartId,
}: {
  chartHighlight?: ChartHighlight
  updateDateRange?: UpdateDateRange
  children?: ReactNode
  actions?: ChartHighlightAction[]
  chartId?: string
}) => {
  const { left: selectedRangeStart, right: selectedRangeEnd, clearHighlight } = chartHighlight ?? {}
  const formatChartDate = useFormatDateTime()

  const ctx: ChartHighlightActionContext | undefined =
    selectedRangeStart && selectedRangeEnd && clearHighlight
      ? { start: selectedRangeStart, end: selectedRangeEnd, clear: clearHighlight, chartId }
      : undefined

  const position = chartHighlight?.popoverPosition
  if (!position || !ctx) return null

  const getZoomActions = (): ChartHighlightAction[] => {
    if (!updateDateRange) return []
    const start = dayjs(toChartTimestamp(ctx.start))
    const end = dayjs(toChartTimestamp(ctx.end))
    if (!start.isValid() || !end.isValid()) return []

    const isDisabled = end.diff(start, 'minute') < 5
    return [
      {
        id: 'zoom-in',
        label: 'Zoom in',
        icon: <SearchIcon className="text-foreground-lighter" size={12} />,
        rightSlot: isDisabled ? <span className="text-xs">Min. 5 minutes</span> : null,
        isDisabled: () => isDisabled,
        onSelect: ({ clear }) => {
          if (isDisabled) return
          updateDateRange(start.toISOString(), end.toISOString())
          clear()
        },
      },
    ]
  }

  const allActions = [...getZoomActions(), ...(actions ?? [])]
  if (!allActions.length && !children) return null

  return (
    <DropdownMenu
      open
      onOpenChange={(open) => {
        if (!open) ctx.clear()
      }}
    >
      <DropdownMenuTrigger
        tabIndex={-1}
        aria-label="Chart selection"
        className="w-auto p-0"
        style={{
          position: position.fixed ? 'fixed' : 'absolute',
          left: position.x,
          top: position.y,
        }}
      />
      <DropdownMenuContent className="flex flex-col gap-1 p-1 w-fit text-left data-[state=open]:animate-none! data-[state=closed]:animate-none!">
        <DropdownMenuLabel className="flex items-center justify-center text-foreground-light font-mono gap-x-2 text-xs">
          <span>{formatChartDate(toChartTimestamp(ctx.start), SELECTION_DATE_FORMAT)}</span>
          <ArrowRightIcon size={10} />
          <span>{formatChartDate(toChartTimestamp(ctx.end), SELECTION_DATE_FORMAT)}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-0" />
        {children}
        {allActions.map((action) => {
          const disabled = action.isDisabled?.(ctx) ?? false
          const rightSlot =
            typeof action.rightSlot === 'function' ? action.rightSlot(ctx) : action.rightSlot
          return (
            <DropdownMenuItem asChild key={action.id} disabled={disabled} className="group">
              <button
                disabled={disabled}
                tabIndex={-1}
                onClick={() => action.onSelect(ctx)}
                className="w-full flex items-center gap-1.5"
              >
                {action.icon}
                <span className="grow text-left">
                  {typeof action.label === 'function' ? action.label(ctx) : action.label}
                </span>
                {rightSlot}
              </button>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
