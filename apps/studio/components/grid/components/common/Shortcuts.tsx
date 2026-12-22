import { useHotkey } from '@tanstack/react-hotkeys'
import { RefObject, useContext } from 'react'
import type { DataGridHandle } from 'react-data-grid'

import { useTableFilter } from '@/components/grid/hooks/useTableFilter'
import { useTableSort } from '@/components/grid/hooks/useTableSort'
import { SupaRow } from '@/components/grid/types'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'
import {
  TableEditorTableStateContext,
  useTableEditorTableStateSnapshot,
} from '@/state/table-editor-table'

type ShortcutsProps = {
  gridRef: RefObject<DataGridHandle | null>
  rows: SupaRow[]
}

export function Shortcuts({ gridRef, rows }: ShortcutsProps) {
  const snap = useTableEditorTableStateSnapshot()
  const state = useContext(TableEditorTableStateContext)
  const canStartNavigation = !snap.selectedCellPosition && rows.length > 0

  const { filters, clearFilters } = useTableFilter()
  const { sorts, onApplySorts } = useTableSort()

  const startGridNavigation = () => {
    const frozenColumns = snap.gridColumns.filter((x) => x.frozen)
    gridRef.current?.selectCell({
      idx: frozenColumns.length,
      rowIdx: 0,
    })
  }

  useHotkey(appHotkeys['table-editor.jump-first-row'], () => {
    if (snap.selectedCellPosition) {
      gridRef.current!.selectCell({
        idx: snap.selectedCellPosition?.idx ?? 0,
        rowIdx: 0,
      })
    } else {
      gridRef.current!.scrollToCell({ rowIdx: 0 })
    }
  })

  useHotkey(appHotkeys['table-editor.jump-last-row'], () => {
    if (snap.selectedCellPosition) {
      gridRef.current!.selectCell({
        idx: snap.selectedCellPosition?.idx ?? 0,
        rowIdx: rows.length > 1 ? rows.length - 1 : 0,
      })
    } else {
      gridRef.current!.scrollToCell({ rowIdx: rows.length })
    }
  })

  useHotkey(appHotkeys['table-editor.jump-first-col'], () => {
    const frozenColumns = snap.gridColumns.filter((x) => x.frozen)
    gridRef.current!.selectCell({
      idx: frozenColumns.length,
      rowIdx: snap.selectedCellPosition?.rowIdx ?? 0,
    })
  })

  useHotkey(appHotkeys['table-editor.jump-last-col'], () => {
    gridRef.current?.selectCell({
      idx: snap.gridColumns.length - 2,
      rowIdx: snap.selectedCellPosition?.rowIdx ?? 0,
    })
  })

  useHotkey(
    appHotkeys['table-editor.toggle-row-selection'],
    () => {
      const rowIdx = state.selectedCellPosition?.rowIdx
      if (rowIdx === undefined) return

      const row = rows[rowIdx]
      if (!row) return

      const next = new Set(state.selectedRows)
      if (next.has(row.idx)) next.delete(row.idx)
      else next.add(row.idx)

      state.setSelectedRows(next)
    },
    {
      enabled: !!snap.selectedCellPosition,
    }
  )

  useHotkey(appHotkeys['table-editor.start-navigation-down'], startGridNavigation, {
    enabled: canStartNavigation,
  })

  useHotkey(appHotkeys['table-editor.start-navigation-up'], startGridNavigation, {
    enabled: canStartNavigation,
  })

  useHotkey(
    appHotkeys['table-editor.exit-selection'],
    () => {
      snap.setSelectedCellPosition(null)
      ;(document.activeElement as HTMLElement | null)?.blur()
    },
    {
      enabled: !!snap.selectedCellPosition,
    }
  )

  useHotkey(appHotkeys['table-editor.focus-filters'], () => {
    const input = document.querySelector<HTMLInputElement>(
      '[data-testid="filter-bar-freeform-input"]'
    )
    input?.focus()
  })

  useHotkey(
    appHotkeys['table-editor.clear-filters'],
    () => {
      clearFilters()
    },
    { enabled: filters.length > 0 }
  )

  useHotkey(appHotkeys['table-editor.clear-sort'], () => onApplySorts([]), {
    enabled: sorts.length > 0,
  })

  return null
}
