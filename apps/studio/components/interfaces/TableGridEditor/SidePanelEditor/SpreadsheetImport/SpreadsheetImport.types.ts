import type { InferredColumnType } from './SpreadsheetImport.utils'

export interface SpreadsheetData {
  headers: string[]
  rows: unknown[]
  rowCount: number
  columnTypeMap: Record<string, InferredColumnType>
}
