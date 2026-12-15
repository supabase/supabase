import dayjs from 'dayjs'
import { has } from 'lodash'
import { ExternalLinkIcon } from 'lucide-react'
import Papa from 'papaparse'
import { toast } from 'sonner'
import { Button } from 'ui'

import {
  MAX_TABLE_EDITOR_IMPORT_CSV_SIZE,
  UPLOAD_FILE_EXTENSIONS,
  UPLOAD_FILE_TYPES,
} from './SpreadsheetImport.constants'
import type { SpreadsheetData } from './SpreadsheetImport.types'
import { DOCS_URL } from '@/lib/constants'
import { isObject, tryParseJson } from '@/lib/helpers'

const CHUNK_SIZE = 1024 * 1024 * 0.25 // 0.25MB

export function parseSpreadsheetText({
  text,
  emptyStringAsNullHeaders,
}: {
  text: string
  emptyStringAsNullHeaders: Array<string> | undefined
}): Promise<{
  headers: Array<string>
  emptyStringAsNullHeaders: Array<string>
  rows: Array<unknown>
  previewRows: Array<unknown>
  columnTypeMap: Record<string, InferredColumnType>
  errors: Array<Papa.ParseError & { data: unknown }>
}> {
  const columnTypeMap: Record<string, InferredColumnType> = {}
  let previewRows: Array<unknown> = []
  return new Promise((resolve) => {
    Papa.parse(text, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields || []
        const rows = results.data
        const errors = results.errors.map((error) => ({ ...error, data: results.data[error.row] }))

        headers.forEach((header) => {
          const type = inferColumnType(header, results.data)
          if (!has(columnTypeMap, header)) {
            columnTypeMap[header] = type
          } else if (columnTypeMap[header] !== type) {
            columnTypeMap[header] = 'text'
          }
        })

        const resolvedEmptyStringAsNullHeaders = emptyStringAsNullHeaders
          ? emptyStringAsNullHeaders.filter((header) => headers.includes(header))
          : headers

        const transformedRows =
          resolvedEmptyStringAsNullHeaders.length > 0
            ? rows.map((row) => {
                const rowAsObject = isObject(row) ? row : {}
                return Object.fromEntries(
                  Object.entries(rowAsObject).map(([k, v]) => [
                    k,
                    v === '' && resolvedEmptyStringAsNullHeaders!.includes(k) ? null : v,
                  ])
                )
              })
            : rows

        previewRows = transformedRows.slice(0, 20)
        resolve({
          headers,
          emptyStringAsNullHeaders: resolvedEmptyStringAsNullHeaders,
          rows: transformedRows,
          previewRows,
          columnTypeMap,
          errors,
        })
      },
    })
  })
}

/**
 * For SpreadsheetImport side panel
 * @param file File object (CSV or TSV)
 * @returns SpreadsheetData
 */
export const parseSpreadsheet = (
  file: File,
  onProgressUpdate: (progress: number) => void,
  emptyStringAsNullHeaders: Array<string> | undefined
): Promise<
  Omit<SpreadsheetData, 'rows'> & {
    previewRows: Array<unknown>
    emptyStringAsNullHeaders: Array<string>
    errors: Array<Papa.ParseError & { data: unknown }>
  }
> => {
  let headers: Array<string> = []
  let resolvedEmptyStringAsNullHeaders: Array<string> | undefined = emptyStringAsNullHeaders
  let chunkNumber = 0
  let rowCount = 0
  let previewRows: Array<unknown> = []

  const columnTypeMap: Record<string, InferredColumnType> = {}
  const epochDateColumns = new Set<string>()
  const nonIsoDateColumns = new Set<string>()
  const errors: (Papa.ParseError & { data: unknown })[] = []

  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      worker: true,
      quoteChar: file.type === 'text/tab-separated-values' ? '' : '"',
      chunkSize: CHUNK_SIZE,
      chunk: (results) => {
        headers = results.meta.fields ?? []
        // Default to all headers selected for empty string → null
        // transformation if no specific headers were provided, otherwise
        // filter down to only the allowed headers
        resolvedEmptyStringAsNullHeaders = resolvedEmptyStringAsNullHeaders
          ? resolvedEmptyStringAsNullHeaders.filter((header) => headers.includes(header))
          : headers

        // transform option is silently ignored when worker: true, so we apply
        // the empty → null conversion manually here instead
        const data =
          resolvedEmptyStringAsNullHeaders.length > 0
            ? results.data.map((row) => {
                const rowAsObject = isObject(row) ? row : {}
                return Object.fromEntries(
                  Object.entries(rowAsObject).map(([k, v]) => [
                    k,
                    v === '' && resolvedEmptyStringAsNullHeaders!.includes(k) ? null : v,
                  ])
                )
              })
            : results.data

        headers.forEach((header) => {
          let type = inferColumnType(header, data)
          if (type === 'timestamptz') {
            const firstRow = data[0]
            if (isObject(firstRow) && Date.parse(String(firstRow[header])) === 0) {
              epochDateColumns.add(header)
            }
            if (!data.every((row) => isObject(row) && isValidEpochColumnDate(row[header]))) {
              nonIsoDateColumns.add(header)
            }
            if (epochDateColumns.has(header) && nonIsoDateColumns.has(header)) {
              type = 'text'
            }
          }
          if (!has(columnTypeMap, header)) {
            columnTypeMap[header] = type
          } else if (columnTypeMap[header] !== type) {
            columnTypeMap[header] = 'text'
          }
        })

        if (chunkNumber === 0) {
          previewRows = data.slice(0, 20)
        }
        rowCount += data.length
        if (results.errors.length > 0) {
          const formattedErrors = results.errors
            .map((error) => {
              if (error) return { ...error, data: results.data[error.row] }
            })
            .filter((error) => error !== undefined)
          errors.push(...formattedErrors)
        }

        chunkNumber += 1
        const progress = (chunkNumber * CHUNK_SIZE) / file.size
        onProgressUpdate(progress > 1 ? 100 : Number((progress * 100).toFixed(2)))
      },
      complete: () => {
        const data = {
          headers,
          emptyStringAsNullHeaders:
            emptyStringAsNullHeaders?.filter((header) => headers.includes(header)) ?? headers,
          rowCount,
          previewRows,
          columnTypeMap,
          errors,
        }
        resolve(data)
      },
    })
  })
}

export const revertSpreadsheet = (headers: string[], rows: any[]) => {
  return Papa.unparse(rows, { columns: headers })
}

export type InferredColumnType = 'int8' | 'float8' | 'bool' | 'jsonb' | 'timestamptz' | 'text'

// A conservative ISO-style subset for newly inferred epoch-first columns.
// Day.js's non-strict parser can silently roll invalid calendar dates over.
const isValidEpochColumnDate = (value: unknown) => {
  if (typeof value !== 'string') return false

  const pattern =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,6})?)?(?:Z| UTC|[+-](\d{2}):(\d{2}))?)?$/
  const match = value.trim().match(pattern)
  if (!match) return false

  const [
    ,
    year,
    month,
    day,
    hour = '0',
    minute = '0',
    second = '0',
    offsetHour = '0',
    offsetMinute = '0',
  ] = match
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  if (y === 0 || m < 1 || m > 12 || d < 1) return false

  const lastDay = new Date(0)
  lastDay.setUTCFullYear(y, m, 0)

  return (
    d <= lastDay.getUTCDate() &&
    Number(hour) <= 23 &&
    Number(minute) <= 59 &&
    Number(second) <= 59 &&
    Number(offsetHour) <= 15 &&
    Number(offsetMinute) <= 59 &&
    !Number.isNaN(Date.parse(value))
  )
}

export const inferColumnType = (column: string, rows: unknown[]): InferredColumnType => {
  // General strategy is to check the first row first, before checking across all the rows
  // to ensure uniformity in data type. Thinking we do this as an optimization instead of
  // checking all the rows up front.

  // If there are no rows to infer for, default to text
  if (rows.length === 0) return 'text'

  const firstRow = rows[0]
  if (!isObject(firstRow)) {
    return 'text'
  }

  const columnData = firstRow[column]
  const columnDataAcrossRows = rows.map((row) => (isObject(row) ? row[column] : undefined))

  // Unable to infer any type as there's no data, default to text
  if (columnData === undefined || columnData === null) {
    return 'text'
  }

  // Infer numerical data type (defaults to either int8 or float8)
  const columnAsNumber = Number(columnData)
  if (!Number.isNaN(columnAsNumber)) {
    const columnNumberCheck = rows.map((row) => (isObject(row) ? Number(row[column]) : NaN))
    if (columnNumberCheck.includes(NaN)) {
      return 'text'
    } else {
      const columnFloatCheck = columnNumberCheck.map((num: number) => num % 1)
      return columnFloatCheck.every((item) => item === 0) ? 'int8' : 'float8'
    }
  }

  // Infer boolean type
  const firstCellLowerCase = columnData.toString().toLowerCase()
  if (firstCellLowerCase === 'true' || firstCellLowerCase === 'false') {
    const isAllBoolean = columnDataAcrossRows.every((item) => {
      if (item === null || item === undefined) {
        return true
      }
      const cellLowerCase = item.toString().toLowerCase()
      return cellLowerCase === 'true' || cellLowerCase === 'false'
    })
    if (isAllBoolean) {
      return 'bool'
    }
  }

  // Infer json type
  if (tryParseJson(columnData)) {
    const isAllJson = columnDataAcrossRows.every((item) => tryParseJson(item))
    if (isAllJson) {
      return 'jsonb'
    }
  }

  // Infer datetime type
  const parsedDate = Date.parse(String(columnData))
  if (!Number.isNaN(parsedDate)) {
    const isAllTimestamptz = columnDataAcrossRows.every((item) =>
      parsedDate === 0
        ? isValidEpochColumnDate(item)
        : dayjs(String(item), 'YYYY-MM-DD hh:mm:ss').isValid()
    )

    if (isAllTimestamptz) {
      return 'timestamptz'
    }
  }

  return 'text'
}

export const acceptedFileExtension = (file: any) => {
  const ext = file?.name.split('.').pop().toLowerCase()
  return UPLOAD_FILE_EXTENSIONS.includes(ext)
}

export function flagInvalidFileImport(file: File): boolean {
  if (!file || !UPLOAD_FILE_TYPES.includes(file.type) || !acceptedFileExtension(file)) {
    toast.error("Couldn't import file: only CSV files are accepted")
    return true
  } else if (file.size > MAX_TABLE_EDITOR_IMPORT_CSV_SIZE) {
    toast.error(
      <div className="space-y-1">
        <p>The dashboard currently only supports importing of CSVs below 100MB.</p>
        <p>For bulk data loading, we recommend doing so directly through the database.</p>
        <Button asChild icon={<ExternalLinkIcon />} className="mt-2!">
          <a
            href={`${DOCS_URL}/guides/database/tables#bulk-data-loading`}
            target="_blank"
            rel="noreferrer"
          >
            Learn more
          </a>
        </Button>
      </div>,
      { duration: Infinity }
    )
    return true
  }

  return false
}
