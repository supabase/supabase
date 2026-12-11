'use client'

import { useVirtualizer } from '@tanstack/react-virtual'
import { Loader2 } from 'lucide-react'
import type { ComponentProps, KeyboardEvent } from 'react'
import { createContext, use, useEffect, useMemo, useRef, useState } from 'react'
import { Button, cn, ScrollBar, ScrollRoot, ScrollViewport } from 'ui'

import { useTrace, useView } from './Trace'
import type { SpanContextValue } from './types'
import { effectiveEndMs, flattenTree, formatDuration, STATUS_LABEL, STATUS_TEXT } from './utils'

const ROW_HEIGHT = 28
const OVERSCAN = 8
const INDENT = 14
const BASE_PADDING = 16
const TOGGLE_CENTER_OFFSET = 9
/** The cell's own `gap-1.5`, needed to reach the status dot from the toggle slot. */
const CELL_GAP = 6
/** Width of a guide line. The elbow starts past it so the two don't stack and read brighter. */
const GUIDE_WIDTH = 1

const SpanContext = createContext<SpanContextValue | null>(null)

export function useSpan(): SpanContextValue {
  const value = use(SpanContext)
  if (!value) throw new Error('Trace parts must be rendered inside Trace.Rows')
  return value
}

export function Rows({
  className,
  children,
  'aria-label': ariaLabel = 'Spans',
  ...props
}: ComponentProps<typeof ScrollRoot>) {
  const index = useTrace()
  const { selectedId, collapsed, select, setCollapsed, treeRef, scrollRef } = useView()
  const rows = useMemo(() => flattenTree(index, collapsed), [index, collapsed])
  const rowIndexById = useMemo(() => new Map(rows.map((row, i) => [row.span.id, i])), [rows])

  const pendingFocus = useRef(false)
  const [focusedId, setFocusedId] = useState<string | null>(null)

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN,
    getItemKey: (i) => rows[i].span.id,
  })

  const tabbableId =
    [focusedId, selectedId].find((id) => id !== null && rowIndexById.has(id)) ??
    rows[0]?.span.id ??
    null

  useEffect(() => {
    if (!pendingFocus.current || focusedId === null) return
    let frame = 0
    const focusRow = (attempt: number) => {
      const target = treeRef.current?.querySelector<HTMLElement>(
        `[data-trace-row-id="${CSS.escape(focusedId)}"]`
      )
      if (target) {
        target.focus({ preventScroll: true })
        pendingFocus.current = false
        return
      }
      if (attempt < 3) frame = requestAnimationFrame(() => focusRow(attempt + 1))
    }
    focusRow(0)
    return () => cancelAnimationFrame(frame)
  }, [focusedId])

  useEffect(() => {
    const selectedIndex = selectedId === null ? undefined : rowIndexById.get(selectedId)
    if (selectedIndex !== undefined) virtualizer.scrollToIndex(selectedIndex)
  }, [selectedId])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const current = tabbableId === null ? undefined : rowIndexById.get(tabbableId)
    if (current === undefined) return
    const { span, hasChildren, isExpanded } = rows[current]

    const moveTo = (i: number) => {
      pendingFocus.current = true
      setFocusedId(rows[i].span.id)
      virtualizer.scrollToIndex(i)
    }

    switch (event.key) {
      case 'ArrowDown':
        if (current < rows.length - 1) moveTo(current + 1)
        break
      case 'ArrowUp':
        if (current > 0) moveTo(current - 1)
        break
      case 'ArrowRight':
        if (hasChildren && !isExpanded) setCollapsed(span.id, false)
        break
      case 'ArrowLeft': {
        const parentIndex = span.parentId === null ? undefined : rowIndexById.get(span.parentId)
        if (isExpanded) setCollapsed(span.id, true)
        else if (parentIndex !== undefined) moveTo(parentIndex)
        break
      }
      case 'Enter':
      case ' ':
        select(span.id)
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <ScrollRoot data-trace-rows className={cn('relative min-h-0 flex-1', className)} {...props}>
      <ScrollViewport ref={scrollRef} className="h-full w-full">
        <div
          ref={treeRef}
          role="tree"
          aria-label={ariaLabel}
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
          onKeyDown={handleKeyDown}
        >
          {virtualizer.getVirtualItems().map((item) => {
            const row = rows[item.index]
            if (!row) return null
            const { id } = row.span
            const isSelected = id === selectedId
            return (
              <SpanContext.Provider key={item.key} value={{ row, isSelected }}>
                <div
                  role="treeitem"
                  aria-level={row.depth + 1}
                  aria-expanded={row.hasChildren ? row.isExpanded : undefined}
                  aria-selected={isSelected}
                  tabIndex={id === tabbableId ? 0 : -1}
                  data-trace-row
                  data-trace-row-id={id}
                  className="focus-inset absolute left-0 top-0 flex w-full cursor-pointer items-stretch hover:bg-control aria-selected:bg-selection"
                  style={{ height: item.size, transform: `translateY(${item.start}px)` }}
                  onClick={() => {
                    select(id)
                    setFocusedId(id)
                  }}
                  onFocus={() => setFocusedId(id)}
                >
                  {children}
                </div>
              </SpanContext.Provider>
            )
          })}
        </div>
      </ScrollViewport>
      <ScrollBar orientation="vertical" />
    </ScrollRoot>
  )
}

export function Cell({ className, style, ...props }: ComponentProps<'div'>) {
  const { row } = useSpan()
  const { setCollapsed } = useView()

  return (
    <div
      data-trace-cell
      className={cn(
        'relative flex w-(--trace-tree-width) shrink-0 items-center gap-1.5 overflow-hidden pr-2',
        className
      )}
      style={{ paddingLeft: row.depth * INDENT + BASE_PADDING, ...style }}
      {...props}
    >
      {Array.from({ length: row.depth }, (_, depth) => (
        <span
          key={depth}
          aria-hidden
          className="absolute inset-y-0 w-px bg-border"
          style={{ left: depth * INDENT + BASE_PADDING + TOGGLE_CENTER_OFFSET }}
        />
      ))}
      {/*
        A leaf has no toggle to anchor it to its parent's guide, so an elbow runs from that
        guide across the empty toggle slot to the status dot. Rows that do have a toggle are
        already anchored by the toggle itself.
      */}
      {!row.hasChildren && row.depth > 0 && (
        <span
          aria-hidden
          className="absolute top-1/2 h-px -translate-y-1/2 bg-border"
          style={{
            left: (row.depth - 1) * INDENT + BASE_PADDING + TOGGLE_CENTER_OFFSET + GUIDE_WIDTH,
            width: INDENT + TOGGLE_CENTER_OFFSET + CELL_GAP - GUIDE_WIDTH,
          }}
        />
      )}
      <span className="flex size-4.5 shrink-0 items-center justify-center">
        {row.hasChildren && (
          <Button
            variant="outline"
            size="tiny"
            tabIndex={-1}
            aria-label={row.isExpanded ? 'Collapse' : 'Expand'}
            className="size-4.5 rounded-xs border-border p-0 font-mono text-[10px] tabular-nums text-foreground-muted"
            onClick={(event) => {
              event.stopPropagation()
              setCollapsed(row.span.id, row.isExpanded)
            }}
          >
            {row.childCount}
          </Button>
        )}
      </span>
      <span
        aria-hidden
        className={cn('size-1.5 shrink-0 rounded-full bg-current', STATUS_TEXT[row.span.status])}
      />
      <span
        data-trace-name
        className={cn(
          'min-w-0 flex-1 truncate font-mono text-xs',
          row.span.endMs === null && 'text-foreground-light'
        )}
      >
        {row.span.name}
      </span>
      {row.span.endMs === null && (
        <Loader2
          aria-hidden
          data-trace-spinner
          className="size-3 shrink-0 text-foreground-muted motion-safe:animate-spin"
        />
      )}
      {/* The dot carries status by color alone, so every row states it in text too. */}
      <span className="sr-only">
        {row.span.endMs === null ? 'Running' : STATUS_LABEL[row.span.status]}
      </span>
    </div>
  )
}

export function Lane({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-trace-lane
      className={cn('relative min-w-0 flex-1 overflow-hidden', className)}
      {...props}
    />
  )
}

export function Duration({ className, ...props }: ComponentProps<'span'>) {
  const { row } = useSpan()
  const { nowMs } = useTrace()
  const { span } = row
  const isRunning = span.endMs === null

  return (
    <span
      data-trace-duration
      className={cn(
        'shrink-0 font-mono text-xs tabular-nums text-foreground-lighter',
        isRunning && 'text-foreground-light motion-safe:animate-pulse',
        className
      )}
      {...props}
    >
      {formatDuration(effectiveEndMs(span, nowMs) - span.startMs)}
    </span>
  )
}
