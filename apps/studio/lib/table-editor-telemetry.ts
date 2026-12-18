import * as Sentry from '@sentry/react'

import { isFilterRelatedError } from '@/components/grid/components/grid/GridError.utils'
import { COST_THRESHOLD_ERROR } from '@/data/sql/execute-sql-mutation'
import { isStudioError } from '@/lib/errors/studio-errors'

// Attributes must stay low-cardinality and never carry table names, column names, SQL or row
// values: every distinct value becomes a metric series, and this data leaves the user's browser.
type Attributes = Record<string, string | number | boolean>

type TableEditorOutcome = 'success' | 'error' | 'aborted'

export type TableEditorErrorType =
  | 'high_cost'
  | 'filter'
  | 'ordering'
  | 'rate_limited'
  | 'timeout'
  | 'permission'
  | 'not_found'
  | 'other'

export const TABLE_EDITOR_SAVE = 'table_editor.save'

// Shared by the direct and queued save paths so one monitor covers every save, whichever mode
// the user has enabled.
export function getSaveAttributes({
  saveMode,
  editCellCount = 0,
  addRowCount = 0,
  deleteRowCount = 0,
  tableCount = 1,
  isRoleImpersonation,
  isPlatform,
}: {
  saveMode: 'direct' | 'queue'
  editCellCount?: number
  addRowCount?: number
  deleteRowCount?: number
  tableCount?: number
  isRoleImpersonation: boolean
  isPlatform: boolean
}): Attributes {
  return {
    save_mode: saveMode,
    edit_cell_count: editCellCount,
    add_row_count: addRowCount,
    delete_row_count: deleteRowCount,
    operation_count: editCellCount + addRowCount + deleteRowCount,
    table_count: tableCount,
    role_impersonation: isRoleImpersonation,
    is_platform: isPlatform,
  }
}

function getErrorFields(error: unknown): { message: string; status?: number } {
  if (isStudioError(error)) return { message: error.message, status: error.code }
  if (error instanceof Error) return { message: error.message }
  if (typeof error !== 'object' || error === null) return { message: '' }

  const message = 'message' in error && typeof error.message === 'string' ? error.message : ''
  const status = 'status' in error && typeof error.status === 'number' ? error.status : undefined
  return { message, status }
}

// Keep this list short: every value becomes a series in Sentry metrics.
export function classifyTableEditorError(
  error: unknown,
  context: { hasFilters?: boolean; hasSorts?: boolean } = {}
): TableEditorErrorType {
  const { message, status } = getErrorFields(error)
  // SQLSTATE is more reliable than message text: 57014 = query_canceled, 42501 = insufficient_privilege
  const sqlState = isStudioError(error) ? error.sqlState : undefined

  if (message.includes(COST_THRESHOLD_ERROR)) return 'high_cost'
  if (status === 429) return 'rate_limited'
  if (
    sqlState === '57014' ||
    /statement timeout|canceling statement due to|timed out/i.test(message)
  )
    return 'timeout'
  if (sqlState === '42501' || /permission denied|must be owner/i.test(message)) return 'permission'
  if (message === 'Table not found') return 'not_found'
  // Without an active sort or filter these messages point at a Studio bug, not user input.
  if (context.hasSorts && message.includes('identify an ordering operator')) return 'ordering'
  if (context.hasFilters && isFilterRelatedError(message)) return 'filter'
  return 'other'
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true
  return error instanceof Error && error.name === 'AbortError'
}

export async function measureTableEditorOperation<T>(
  {
    name,
    op,
    attributes,
    signal,
    classifyContext,
    resultAttributes,
  }: {
    name: string
    op: string
    attributes: Attributes
    signal?: AbortSignal
    classifyContext?: { hasFilters?: boolean; hasSorts?: boolean }
    resultAttributes?: (result: T) => { rowCount?: number }
  },
  fn: () => Promise<T>
): Promise<T> {
  const start = performance.now()

  // Spans are sampled with tracesSampleRate and serve drill-down; the metrics below are not
  // sampled, so counts and percentiles stay accurate enough to alert on.
  return Sentry.startSpan({ name, op, attributes }, async (span) => {
    let outcome: TableEditorOutcome = 'success'
    let errorType: TableEditorErrorType | undefined

    try {
      const result = await fn()
      const rowCount = resultAttributes?.(result)?.rowCount
      if (rowCount !== undefined) {
        span.setAttribute('row_count', rowCount)
        Sentry.metrics.distribution(`${name}.row_count`, rowCount, { attributes })
      }
      return result
    } catch (error) {
      if (isAbortError(error, signal)) {
        outcome = 'aborted'
      } else {
        outcome = 'error'
        errorType = classifyTableEditorError(error, classifyContext)
      }
      throw error
    } finally {
      const durationMs = performance.now() - start
      const metricAttributes: Attributes = {
        ...attributes,
        outcome,
        ...(errorType && { error_type: errorType }),
      }

      span.setAttribute('outcome', outcome)
      if (errorType) span.setAttribute('error_type', errorType)

      Sentry.metrics.count(`${name}.count`, 1, { attributes: metricAttributes })
      // Aborts (navigation, superseded queries) are counted but would skew p75/p95.
      if (outcome !== 'aborted') {
        Sentry.metrics.distribution(`${name}.duration`, durationMs, {
          unit: 'millisecond',
          attributes: metricAttributes,
        })
      }
    }
  })
}
