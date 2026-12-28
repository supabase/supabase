import { describe, expect, it } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { mergeColumnRows, type PendingRow } from './columnOverlay.utils'

const makeItem = (name: string, overrides: Partial<StorageItem> = {}): StorageItem => ({
  id: name,
  name,
  type: STORAGE_ROW_TYPES.FILE,
  status: STORAGE_ROW_STATUS.READY,
  metadata: null,
  isCorrupted: false,
  created_at: null,
  updated_at: null,
  last_accessed_at: null,
  ...overrides,
})

const pending = (name: string, isPrepend = false): PendingRow => ({
  item: { type: STORAGE_ROW_TYPES.FILE, name, status: STORAGE_ROW_STATUS.LOADING } as StorageItem,
  isPrepend,
})

const names = (items: StorageItem[]) => items.map((item) => item.name)

describe('mergeColumnRows', () => {
  it('returns the server items untouched when there is nothing to layer on', () => {
    const server = [makeItem('a.png')]
    expect(mergeColumnRows(server, {})).toBe(server)
    expect(mergeColumnRows(server, { pendingRows: [], rowOverrides: {} })).toBe(server)
  })

  it('appends pending rows after the server rows', () => {
    const merged = mergeColumnRows([makeItem('a.png')], { pendingRows: [pending('up.png')] })
    expect(names(merged)).toEqual(['a.png', 'up.png'])
  })

  it('puts prepended rows first, the latest on top', () => {
    const merged = mergeColumnRows([makeItem('a.png')], {
      pendingRows: [pending('first', true), pending('up.png'), pending('second', true)],
    })
    expect(names(merged)).toEqual(['second', 'first', 'a.png', 'up.png'])
  })

  it('applies a status override to the row with that server name', () => {
    const merged = mergeColumnRows([makeItem('a.png'), makeItem('b.png')], {
      rowOverrides: { 'a.png': { status: STORAGE_ROW_STATUS.LOADING } },
    })
    expect(merged.map((item) => item.status)).toEqual([
      STORAGE_ROW_STATUS.LOADING,
      STORAGE_ROW_STATUS.READY,
    ])
  })

  it('shows the optimistic name while keeping the rest of the row', () => {
    const [row] = mergeColumnRows([makeItem('a.png')], {
      rowOverrides: { 'a.png': { status: STORAGE_ROW_STATUS.LOADING, updatedName: 'b.png' } },
    })
    expect(row).toMatchObject({ id: 'a.png', name: 'b.png', status: STORAGE_ROW_STATUS.LOADING })
  })

  it('ignores overrides for rows the server no longer lists, and inherited keys', () => {
    const server = [makeItem('constructor')]
    const merged = mergeColumnRows(server, {
      rowOverrides: { 'gone.png': { status: STORAGE_ROW_STATUS.LOADING } },
    })
    expect(merged).toEqual(server)
  })

  it('does not mutate the server items', () => {
    const server = [makeItem('a.png')]
    mergeColumnRows(server, {
      pendingRows: [pending('up.png', true)],
      rowOverrides: { 'a.png': { status: STORAGE_ROW_STATUS.LOADING } },
    })
    expect(server).toEqual([makeItem('a.png')])
  })
})
