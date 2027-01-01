import type { STORAGE_ROW_STATUS } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'

/** A row that exists only in the browser: the new-folder placeholder or a file mid-upload. */
export type PendingRow = {
  item: StorageItem
  /** Whether the row sits above the server rows rather than below them. */
  isPrepend: boolean
}

/** Local state for a row the server also lists, keyed by the row's server name. */
export type RowOverride = {
  status: STORAGE_ROW_STATUS
  /** Optimistic name shown while a rename is in flight. */
  updatedName?: string
}

export type ColumnOverlay = {
  pendingRows?: readonly PendingRow[]
  rowOverrides?: Readonly<Record<string, Readonly<RowOverride>>>
}

/**
 * Layers browser-only rows and per-row overrides over a column's server listing, so the
 * server data itself can stay a pure cache of what the API returned.
 */
export const mergeColumnRows = (
  serverItems: StorageItem[],
  { pendingRows = [], rowOverrides = {} }: ColumnOverlay
): StorageItem[] => {
  const hasOverrides = Object.keys(rowOverrides).length > 0
  if (pendingRows.length === 0 && !hasOverrides) return serverItems

  const rows = hasOverrides
    ? serverItems.map((item) => {
        if (!Object.hasOwn(rowOverrides, item.name)) return item
        const { status, updatedName } = rowOverrides[item.name]
        return { ...item, status, ...(updatedName && { name: updatedName }) }
      })
    : serverItems

  // Later prepends land above earlier ones, as they did when rows were inserted in place.
  const prepended = pendingRows.filter((row) => row.isPrepend).map((row) => row.item)
  const appended = pendingRows.filter((row) => !row.isPrepend).map((row) => row.item)
  return [...prepended.reverse(), ...rows, ...appended]
}
