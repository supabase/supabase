import { useCallback, useMemo } from 'react'

import { SortPopoverPrimitive } from './SortPopoverPrimitive'
import { useTableSort } from '@/components/grid/hooks/useTableSort'
import { formatSortURLParams } from '@/components/grid/SupabaseGrid.utils'
import type { Sort } from '@/components/grid/types'
import { useTrack } from '@/lib/telemetry/track'
import { useTableEditorTableStateSnapshot } from '@/state/table-editor-table'

export interface SortPopoverProps {
  tableQueriesEnabled?: boolean
}

export const SortPopover = ({ tableQueriesEnabled }: SortPopoverProps) => {
  const { urlSorts, onApplySorts } = useTableSort()
  const track = useTrack()

  const snap = useTableEditorTableStateSnapshot()

  // Convert string[] to Sort[]
  const sorts = useMemo(() => {
    return snap.originalTable && urlSorts ? formatSortURLParams(snap.originalTable, urlSorts) : []
  }, [snap.originalTable, urlSorts])

  const handleApplySorts = useCallback(
    (appliedSorts: Sort[]) => {
      track('table_editor_sort_applied', { sortCount: appliedSorts.length, trigger: 'popover' })
      onApplySorts(appliedSorts)
    },
    [onApplySorts, track]
  )

  return (
    <SortPopoverPrimitive
      sorts={sorts}
      onApplySorts={handleApplySorts}
      tableQueriesEnabled={tableQueriesEnabled}
    />
  )
}
