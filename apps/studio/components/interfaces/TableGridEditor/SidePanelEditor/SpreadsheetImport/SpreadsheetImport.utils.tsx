import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import utc from 'dayjs/plugin/utc'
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
  const errors: (Papa.ParseError & { data: unknown })[] = []

  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      // No `worker: true`: papaparse builds its worker from the bundled
      // factory's source and runs it as a sloppy-mode classic script, which
      // breaks once the minifier reuses names that block-level function
      // declarations then shadow (every parse throws).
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
          const type = inferColumnType(header, data)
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

export type InferredColumnType = 'int8' | 'float8' | 'bool' | 'jsonb' | 'timestamptz' | 'text'

// Column type inference must not depend on which dayjs plugins happen to be loaded: the dashboard
// extends customParseFormat at boot, unit tests do not. Parsing against explicit formats, with a
// strict round-trip, keeps both on the same answer and stops Date.parse (which accepts strings
// such as "Room 1") from turning a text column into a timestamp. Everything is parsed in UTC so a
// browser's timezone and DST changes cannot change the inferred type.
dayjs.extend(customParseFormat)
dayjs.extend(utc)

// Check ISO-style dates and timestamps by their components to avoid local-time round-trips.
const ISO_TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(?:Z|\s*(?:[+-](\d{2})(?::?(\d{2}))?|UTC|GMT))?)?$/i

// Month names are matched independently of Day.js's active locale.
const MONTH_NAMES = [
  ['january', 'jan'],
  ['february', 'feb'],
  ['march', 'mar'],
  ['april', 'apr'],
  ['may', 'may'],
  ['june', 'jun'],
  ['july', 'jul'],
  ['august', 'aug'],
  ['september', 'sep'],
  ['october', 'oct'],
  ['november', 'nov'],
  ['december', 'dec'],
]

const daysInMonth = (year: number, month: number) =>
  [
    31,
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1]

const isNamedMonthDate = (value: string): boolean => {
  const match =
    value.match(
      /^(?:(\d{1,2}) ([A-Za-z]{3,9})[ ,]+(\d{4})|([A-Za-z]{3,9}) (\d{1,2})(?:, *| +|-)(\d{4}))$/
    ) ?? value.match(/^(?:(\d{1,2})-([A-Za-z]{3,9})-(\d{4})|([A-Za-z]{3,9})-(\d{1,2})-(\d{4}))$/)
  if (!match) return false
  const day = Number(match[1] ?? match[5])
  const name = (match[2] ?? match[4]).toLowerCase()
  const year = Number(match[3] ?? match[6])
  const monthIndex = MONTH_NAMES.findIndex(([full, short]) => name === full || name === short)
  if (monthIndex === -1) return false
  return year >= 1 && day >= 1 && day <= daysInMonth(year, monthIndex + 1)
}

const isValidIsoTimestamp = (value: string): boolean => {
  const match = value.match(ISO_TIMESTAMP_PATTERN)
  if (!match) return false
  const [, year, month, day, hour, minute, second, fraction, offsetHour, offsetMinute] = match
  const yearNumber = Number(year)
  const monthNumber = Number(month)
  const dayNumber = Number(day)
  if (yearNumber < 1) return false
  if (monthNumber < 1 || monthNumber > 12) return false
  if (dayNumber < 1 || dayNumber > daysInMonth(yearNumber, monthNumber)) return false
  if (hour === undefined) return true
  const hourNumber = Number(hour)
  const minuteNumber = Number(minute)
  const secondNumber = Number(second ?? 0)
  if (hourNumber > 24 || minuteNumber > 59 || secondNumber > 59) return false
  if (hourNumber === 24) {
    // PostgreSQL rounds to microseconds, with an exact half microsecond rounding to zero.
    const fractionalMicroseconds = Number('0.' + (fraction ?? '0')) * 1_000_000
    if (minuteNumber !== 0 || secondNumber !== 0 || fractionalMicroseconds > 0.5) return false
  }
  if (offsetHour !== undefined && Number(offsetHour) > 15) return false
  if (offsetMinute !== undefined && Number(offsetMinute) > 59) return false
  return true
}

const isTimestampValue = (value: unknown): boolean => {
  if (value instanceof Date) return !Number.isNaN(value.getTime())
  if (typeof value === 'number') return Number.isFinite(value)
  const input = String(value)
  // PostgreSQL does not treat Unicode spaces as timestamp delimiters.
  if (/[^\t\n\v\f\r -~]/.test(input)) return false
  const valueAsString = input.trim()
  // Leave room for field separators in PostgreSQL's timestamp parsing buffer.
  if (valueAsString.length > 128) return false
  if (ISO_TIMESTAMP_PATTERN.test(valueAsString)) return isValidIsoTimestamp(valueAsString)
  if (isNamedMonthDate(valueAsString)) return true
  // PostgreSQL interprets year-last numeric dates according to the session's DateStyle.
  return dayjs.utc(valueAsString, 'YYYY/MM/DD', true).isValid()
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
  if (isTimestampValue(columnData) && columnDataAcrossRows.every(isTimestampValue)) {
    return 'timestamptz'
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
