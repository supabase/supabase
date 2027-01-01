import * as Sentry from '@sentry/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  classifyTableEditorError,
  getSaveAttributes,
  measureTableEditorOperation,
} from './table-editor-telemetry'
import { classifyResponseError } from '@/data/error-classification'
import { COST_THRESHOLD_ERROR } from '@/data/sql/execute-sql-mutation'

vi.mock('@sentry/react', () => {
  const span = { setAttribute: vi.fn() }
  return {
    startSpan: vi.fn((_options: unknown, cb: (span: unknown) => unknown) => cb(span)),
    metrics: { count: vi.fn(), distribution: vi.fn() },
  }
})

const baseOptions = {
  name: 'table_editor.rows.load',
  op: 'table_editor.rows.load',
  attributes: { filter_count: 0 },
}

describe('classifyTableEditorError', () => {
  it.each<[string, unknown, ReturnType<typeof classifyTableEditorError>]>([
    ['the cost threshold guard', new Error(`${COST_THRESHOLD_ERROR}: 1e9`), 'high_cost'],
    [
      'a 429 StudioError',
      classifyResponseError({ message: 'Too many', code: 429, endpoint: '/api/x' }),
      'rate_limited',
    ],
    ['a statement timeout', new Error('canceling statement due to statement timeout'), 'timeout'],
    ['a permission error', new Error('permission denied for table users'), 'permission'],
    [
      'a StudioError with SQLSTATE 57014',
      classifyResponseError({ message: 'canceled', code: 400, sqlState: '57014' }),
      'timeout',
    ],
    [
      'a StudioError with SQLSTATE 42501',
      classifyResponseError({ message: 'nope', code: 400, sqlState: '42501' }),
      'permission',
    ],
    ['a missing table', new Error('Table not found'), 'not_found'],
    ['anything else', new Error('boom'), 'other'],
  ])('classifies %s', (_label, error, expected) => {
    expect(classifyTableEditorError(error)).toBe(expected)
  })

  it('only classifies filter/ordering errors when filters/sorts are active', () => {
    const filterError = new Error('invalid input syntax for type integer: "abc"')
    const orderingError = new Error('could not identify an ordering operator for type json')

    expect(classifyTableEditorError(filterError)).toBe('other')
    expect(classifyTableEditorError(filterError, { hasFilters: true })).toBe('filter')
    expect(classifyTableEditorError(orderingError)).toBe('other')
    expect(classifyTableEditorError(orderingError, { hasSorts: true })).toBe('ordering')
  })
})

describe('measureTableEditorOperation', () => {
  beforeEach(() => vi.clearAllMocks())

  it('records success count, duration and row count', async () => {
    const result = await measureTableEditorOperation(
      {
        ...baseOptions,
        resultAttributes: (r: { rows: unknown[] }) => ({ rowCount: r.rows.length }),
      },
      async () => ({ rows: [1, 2, 3] })
    )

    expect(result.rows).toHaveLength(3)
    expect(Sentry.metrics.count).toHaveBeenCalledWith('table_editor.rows.load.count', 1, {
      attributes: { filter_count: 0, outcome: 'success' },
    })
    expect(Sentry.metrics.distribution).toHaveBeenCalledWith(
      'table_editor.rows.load.duration',
      expect.any(Number),
      expect.objectContaining({ unit: 'millisecond' })
    )
    expect(Sentry.metrics.distribution).toHaveBeenCalledWith(
      'table_editor.rows.load.row_count',
      3,
      { attributes: { filter_count: 0 } }
    )
  })

  it('records error outcome with a classified error type and rethrows', async () => {
    await expect(
      measureTableEditorOperation(baseOptions, async () => {
        throw new Error('permission denied for table users')
      })
    ).rejects.toThrow('permission denied')

    expect(Sentry.metrics.count).toHaveBeenCalledWith('table_editor.rows.load.count', 1, {
      attributes: { filter_count: 0, outcome: 'error', error_type: 'permission' },
    })
  })

  it('counts aborted operations but excludes them from the duration distribution', async () => {
    const controller = new AbortController()
    controller.abort()

    await expect(
      measureTableEditorOperation({ ...baseOptions, signal: controller.signal }, async () => {
        throw new Error('The operation was aborted')
      })
    ).rejects.toThrow()

    expect(Sentry.metrics.count).toHaveBeenCalledWith('table_editor.rows.load.count', 1, {
      attributes: { filter_count: 0, outcome: 'aborted' },
    })
    expect(Sentry.metrics.distribution).not.toHaveBeenCalled()
  })
})

describe('getSaveAttributes', () => {
  it('fills defaults and derives operation_count for a direct single-cell edit', () => {
    expect(
      getSaveAttributes({
        saveMode: 'direct',
        editCellCount: 1,
        isRoleImpersonation: false,
        isPlatform: true,
      })
    ).toEqual({
      save_mode: 'direct',
      edit_cell_count: 1,
      add_row_count: 0,
      delete_row_count: 0,
      operation_count: 1,
      table_count: 1,
      role_impersonation: false,
      is_platform: true,
    })
  })

  it('sums mixed operations for a queued batch', () => {
    const attributes = getSaveAttributes({
      saveMode: 'queue',
      editCellCount: 3,
      addRowCount: 2,
      deleteRowCount: 1,
      tableCount: 2,
      isRoleImpersonation: true,
      isPlatform: false,
    })

    expect(attributes).toMatchObject({ save_mode: 'queue', operation_count: 6, table_count: 2 })
  })
})
