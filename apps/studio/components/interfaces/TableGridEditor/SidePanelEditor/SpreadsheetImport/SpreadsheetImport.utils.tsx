import dayjs from 'dayjs'
import { has, isNil } from 'lodash'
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

        headers.forEach((header) => {
          const type = inferColumnType(header, transformedRows)
          if (!has(columnTypeMap, header)) {
            columnTypeMap[header] = type
          } else if (columnTypeMap[header] !== type) {
            columnTypeMap[header] = 'text'
          }
        })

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
  // Headers with an int8 chunk that float8 would round
  const headersPastFloat8 = new Set<string>()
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
          // A chunk without values says nothing about the type
          if (data.every((row) => isNil(getCell(row, header)))) return

          const type = inferColumnType(header, data)
          if (type === 'int8' && !data.every((row) => isNilOrFitsFloat8(row, header))) {
            headersPastFloat8.add(header)
          }

          if (!has(columnTypeMap, header)) {
            columnTypeMap[header] = type
          } else if (columnTypeMap[header] !== type) {
            // Integers in one chunk and decimals in another still make a numeric column
            const isNumeric = isNumericType(columnTypeMap[header]) && isNumericType(type)
            columnTypeMap[header] = isNumeric && !headersPastFloat8.has(header) ? 'float8' : 'text'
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
        headers.forEach((header) => {
          if (!has(columnTypeMap, header)) columnTypeMap[header] = 'text'
        })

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

const INT8_MIN = BigInt('-9223372036854775808')
const INT8_MAX = BigInt('9223372036854775807')

const INTEGER_REGEX = /^-?(?:0|[1-9]\d*)$/
// An exponent only counts with a decimal point or a sign (1.5E10, 1e-05). Without either, it's more
// likely part of a code such as 12E5.
const DECIMAL_REGEX = /^-?(?:(?:0|[1-9]\d*)?\.\d+(?:e[+-]?\d+)?|(?:0|[1-9]\d*)e[+-]\d+)$/i

/** Writes a number as its significant digits and an exponent, so that 1.50 and 15e-1 compare equal. */
const toSignificantDigits = (value: string) => {
  const [mantissa, exponent = '0'] = value.replace(/^-/, '').toLowerCase().split('e')
  const [whole, fraction = ''] = mantissa.split('.')
  const digits = (whole + fraction).replace(/^0+/, '')
  // Not a regex, as /0+$/ is slow on long runs of zeros in the middle
  let end = digits.length
  while (digits[end - 1] === '0') end -= 1
  if (end === 0) return '0'
  const significant = digits.slice(0, end)
  return `${significant}e${Number(exponent) - fraction.length + digits.length - significant.length}`
}

/** float8 rounds values with more digits than it can hold, such as 9007199254740993.0. */
const fitsFloat8 = (cell: string) => {
  const value = Number(cell)
  // String() shortens large integers: 1000000000000000100 is stored as 1000000000000000128 but
  // prints as written. BigInt() gives the stored value. Past the int8 range, an exponent means a
  // measurement such as 1.5e300 rather than an ID, so there it's enough that it prints as written.
  const isExactInteger =
    Number.isInteger(value) && (!/e/i.test(cell) || Math.abs(value) <= Number(INT8_MAX))
  const stored = isExactInteger ? BigInt(value).toString() : String(value)
  return toSignificantDigits(cell) === toSignificantDigits(stored)
}

const getCell = (row: unknown, header: string) => (isObject(row) ? row[header] : undefined)

const isNilOrFitsFloat8 = (row: unknown, header: string) => {
  const value = getCell(row, header)
  return isNil(value) || fitsFloat8(String(value).trim())
}

const isNumericType = (type: InferredColumnType) => type === 'int8' || type === 'float8'

/**
 * `Number()` also accepts text that isn't a quantity, such as the ZIP code 02134 or the phone number
 * +15551234567. A numeric column would drop the zero and the plus sign, so a single cell like that
 * makes the whole column text.
 */
const inferNumericColumnType = (values: unknown[]): 'int8' | 'float8' | 'text' => {
  const cells = values.map((value) => String(value).trim())

  const integers = cells.filter((cell) => INTEGER_REGEX.test(cell))
  const fitsInt8 = integers.every((cell) => {
    const value = BigInt(cell)
    return value >= INT8_MIN && value <= INT8_MAX
  })
  // Also next to decimals, as an integer this long is more likely an ID than a quantity
  if (!fitsInt8) return 'text'
  if (integers.length === cells.length) return 'int8'

  const isAllNumeric = cells.every((cell) => INTEGER_REGEX.test(cell) || DECIMAL_REGEX.test(cell))
  return isAllNumeric && cells.every(fitsFloat8) ? 'float8' : 'text'
}

const DATE_REGEXES = [
  // 2022-12-25
  /^\d{4}[-/]\d{1,2}[-/]\d{1,2}(?!\d)/,
  // 12/25/2022, 12-25-2022, 12.25.2022
  /^\d{1,2}([-/.])\d{1,2}\1\d{4}(?!\d)/,
  // 12/25/22
  /^\d{1,2}\/\d{1,2}\/\d{2}(?!\d)/,
  // 25 Dec 2022, 25-Dec-2022, Sun, 25 Dec 2022
  /^(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,? +)?\d{1,2}[ -](?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ -]\d{4}(?!\d)/i,
  // Dec 25 2022, December 25, 2022, Sun Dec 25 2022
  /^(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,? +)?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* +\d{1,2},? +\d{4}(?!\d)/i,
]

/**
 * `Date.parse()` and dayjs also accept text that isn't a date, such as `Item 1`, `SKU-12` or the
 * version `1.2.3`, so text has to start with a full date as well.
 */
const isTimestamp = (value: unknown) => {
  if (typeof value === 'string' && !DATE_REGEXES.some((regex) => regex.test(value.trim()))) {
    return false
  }
  return dayjs(String(value), 'YYYY-MM-DD hh:mm:ss').isValid()
}

export const inferColumnType = (column: string, rows: unknown[]): InferredColumnType => {
  // General strategy is to check the first value first, before checking across all the rows
  // to ensure uniformity in data type. Thinking we do this as an optimization instead of
  // checking all the rows up front.
  //
  // Only null cells are skipped. An empty string or a cell of spaces is inserted as it is, which
  // a numeric column would reject.
  const values = rows.map((row) => getCell(row, column)).filter((value) => !isNil(value))
  const columnData = values[0]

  // Unable to infer any type as there's no data, default to text
  if (isNil(columnData)) {
    return 'text'
  }

  // Infer numerical data type (defaults to either int8 or float8)
  if (!Number.isNaN(Number(columnData))) {
    return inferNumericColumnType(values)
  }

  // Infer boolean type
  const firstCellLowerCase = String(columnData).toLowerCase()
  if (firstCellLowerCase === 'true' || firstCellLowerCase === 'false') {
    const isAllBoolean = values.every((item) => {
      const cellLowerCase = String(item).toLowerCase()
      return cellLowerCase === 'true' || cellLowerCase === 'false'
    })
    if (isAllBoolean) {
      return 'bool'
    }
  }

  // Infer json type
  if (tryParseJson(columnData)) {
    const isAllJson = values.every((item) => tryParseJson(item))
    if (isAllJson) {
      return 'jsonb'
    }
  }

  // Infer datetime type
  if (Date.parse(String(columnData))) {
    const isAllTimestamptz = values.every(isTimestamp)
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
