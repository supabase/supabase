import type { PGColumn, PGTable, PGTableRelationship } from '@supabase/pg-meta'
import { MAX_ARRAY_SIZE, MAX_CHARACTERS } from '@supabase/pg-meta/src/query/table-row-query'
import dayjs from 'dayjs'
import { compact, isEqual, isString, isUndefined, omitBy } from 'lodash'

import { ForeignKey } from '../ForeignKeySelector/ForeignKeySelector.types'
import {
  DATETIME_TYPES,
  JSON_TYPES,
  TEXT_TYPES,
  TIME_TYPES,
  TIMESTAMP_TYPES,
} from '../SidePanelEditor.constants'
import type { RowField } from './RowEditor.types'
import type { SupaRow } from '@/components/grid/types'
import { minifyJSON, tryParseJson } from '@/lib/helpers'

const getRowValue = ({ column, row }: { column: PGColumn; row?: SupaRow }) => {
  const isNewRow = row === undefined

  if (isNewRow) {
    if (TEXT_TYPES.includes(column.format)) {
      return undefined
    } else if (column.format === 'bool') {
      if (column.default_value) {
        return column.default_value
      } else if (column.is_nullable) {
        return 'null'
      } else return null
    } else {
      return undefined
    }
  } else {
    if (column.format === 'bool' && row[column.name] === null) {
      return 'null'
    }

    return DATETIME_TYPES.includes(column.format)
      ? convertPostgresDatetimeToInputDatetime(column.format, row[column.name])
      : parseValue(row[column.name], column.format)
  }
}

export const generateRowFields = (
  row: SupaRow | undefined,
  table: PGTable,
  foreignKeys: ForeignKey[]
): RowField[] => {
  const { primary_keys = [] } = table
  const primaryKeyColumns = primary_keys.map((key) => key.name)

  return (table.columns ?? []).map((column) => {
    const value = getRowValue({ column, row })
    const foreignKey = foreignKeys.find((fk) => {
      return fk.columns.map((x) => x.source).includes(column.name)
    })

    return {
      value,
      foreignKey:
        foreignKey !== undefined
          ? ({
              id: foreignKey.id,
              constraint_name: foreignKey.name,
              source_schema: column.schema,
              source_table_name: column.table,
              source_column_name: column.name,
              target_table_schema: foreignKey.schema,
              target_table_name: foreignKey.table,
              target_column_name:
                foreignKey.columns.find((c) => c.source === column.name)?.target ?? '',
            } as PGTableRelationship)
          : undefined,
      id: column.id,
      name: column.name,
      comment: parseDescription(column.comment),
      format: column.format,
      enums: column.enums as any,
      defaultValue: column?.default_value as string | null,
      isNullable: column.is_nullable,
      isIdentity: column.is_identity,
      isGenerated: column.is_generated,
      isPrimaryKey: primaryKeyColumns.includes(column.name),
    }
  })
}

// SQL value functions that Postgres deparses as bare keywords, without parentheses
const SQL_VALUE_FUNCTION_DEFAULT =
  /^(current_(timestamp|date|time|user|role|catalog|schema)|localtime(stamp)?|session_user|user)\b/i

/**
 * A default that calls a function (e.g. `gen_random_uuid()`, `nextval(...)`, `now()`, `CURRENT_TIMESTAMP`)
 * produces a fresh value per row. Quoted literals are stripped first so `'a(b'::text` isn't mistaken
 * for a function call.
 */
const isGeneratedDefault = (defaultValue: string | null) => {
  if (!defaultValue) return false
  if (SQL_VALUE_FUNCTION_DEFAULT.test(defaultValue.trim())) return true
  return defaultValue.replace(/'(?:[^']|'')*'/g, "''").includes('(')
}

// Values the database produces for each new row, so they are never copied
const isGeneratedOnInsert = (field: RowField) =>
  field.isPrimaryKey || field.isIdentity || isGeneratedDefault(field.defaultValue)

const shouldClearFieldOnReuse = (field: RowField) =>
  isGeneratedOnInsert(field) ||
  // Truncated values can't be copied faithfully, so don't risk saving a corrupted copy
  isValueTruncated(field.value, field.format)

/**
 * Names of the fields whose values the grid truncated and that would otherwise be copied, so their
 * full values need fetching. Fields the database generates are excluded.
 */
export const getTruncatedFieldNames = (fields: RowField[]) =>
  fields
    .filter(
      (field) =>
        !field.isGenerated &&
        !isGeneratedOnInsert(field) &&
        isValueTruncated(field.value, field.format)
    )
    .map((field) => field.name)

const isSerializedBuffer = (value: unknown): value is { type: 'Buffer'; data: number[] } =>
  typeof value === 'object' && value !== null && 'data' in value && Array.isArray(value.data)

/**
 * The primary key columns of a row, as the values to match it by. Bytea values are converted to the
 * hex form that SQL expects.
 */
export const getPrimaryKeyMatch = ({
  row,
  table,
}: {
  row: SupaRow
  table: PGTable
}): Record<string, unknown> | undefined => {
  const primaryKeyNames = (table.primary_keys ?? []).map((key) => key.name)
  if (primaryKeyNames.length === 0) return undefined

  const match: Record<string, unknown> = {}
  for (const name of primaryKeyNames) {
    const value = row[name]
    if (value === undefined || value === null) return undefined
    const column = table.columns?.find((x) => x.name === name)
    match[name] =
      column?.format === 'bytea' && isSerializedBuffer(value) ? convertByteaToHex(value) : value
  }
  return match
}

/**
 * Fills in fetched full values. A `null` value means the database withheld it (too large) or it
 * changed since the grid loaded, so that field is left as is and reported in `unavailable`.
 */
export const mergeLargeValues = ({
  fields,
  values,
}: {
  fields: RowField[]
  values: Record<string, unknown>
}): { fields: RowField[]; unavailable: string[] } => {
  const unavailable: string[] = []
  const merged = fields.map((field) => {
    if (!(field.name in values)) return field
    const value = values[field.name]
    if (value === null || value === undefined) {
      unavailable.push(field.name)
      return field
    }
    return { ...field, value: parseValue(value, field.format) }
  })
  return { fields: merged, unavailable }
}

/**
 * Prepares fields to seed a new row from existing values (duplicating a row, or keeping values
 * between inserts). Primary key, identity, function-defaulted, and truncated fields are reset to
 * their blank state so the database generates fresh values.
 */
export const generateReusedRowFields = ({
  fields,
  blankFields,
  duplicateFrom,
}: {
  duplicateFrom?: SupaRow
  fields: RowField[]
  blankFields: RowField[]
}): RowField[] =>
  fields.map((field) => {
    if (!shouldClearFieldOnReuse(field)) {
      // HTML date/time inputs cannot represent Postgres microseconds or UTC offsets.
      if (duplicateFrom && DATETIME_TYPES.includes(field.format)) {
        const copiedDateTime = duplicateFrom[field.name]
        // A timestamp without a time zone is already in wall time. Parsing it as a JS Date
        // can turn years 0001–0099 into 1901–1999.
        const value =
          field.format === 'timestamp' && typeof copiedDateTime === 'string'
            ? copiedDateTime.slice(0, 19).replace(' ', 'T')
            : field.value
        if (copiedDateTime !== undefined) {
          return { ...field, value, dateTimeCopy: { original: copiedDateTime, edited: false } }
        }
      }
      return field
    }
    // A blank boolean holds its default expression as a string, which would be saved as `false`
    // instead of letting the database evaluate the default, so leave the value unset
    if (field.format === 'bool' && isGeneratedDefault(field.defaultValue)) {
      return { ...field, value: undefined }
    }
    const blankField = blankFields.find((x) => x.name === field.name)
    return { ...field, value: blankField?.value }
  })

export const validateFields = (fields: RowField[]) => {
  const errors = {} as any
  fields.forEach((field) => {
    // Generated columns are not shown in the form, so any error on them would not be fixable
    if (field.isGenerated) return

    const isArray = field.format.startsWith('_')

    if (isArray && field.value) {
      try {
        JSON.parse(field.value)
      } catch {
        errors[field.name] = 'Value is an invalid array'
      }
    }
    if (field.format.includes('json') && (field.value?.length ?? 0) > 0) {
      const isTruncated = isValueTruncated(field.value, field.format)
      // don't validate if the value is truncated
      if (isTruncated) return

      try {
        minifyJSON(field.value ?? '')
      } catch {
        errors[field.name] = 'Value is invalid JSON'
      }
    }
    if (field.isIdentity || field.defaultValue) return
  })
  return errors
}

export const parseValue = (originalValue: any, format: string) => {
  try {
    if (
      originalValue === null ||
      (typeof originalValue === 'string' && originalValue.length === 0)
    ) {
      return originalValue
    } else if (typeof originalValue === 'number' || !format) {
      return originalValue
    } else if (format === 'bytea') {
      return convertByteaToHex(originalValue)
    } else if (typeof originalValue === 'object') {
      return JSON.stringify(originalValue)
    } else if (typeof originalValue === 'boolean') {
      return originalValue.toString()
    } else {
      return originalValue
    }
  } catch (error) {
    return originalValue
  }
}

const parseDescription = (description: string | null) => {
  // [Joshen] Definitely can find a better way to parse the description, but this suffices for now
  if (!description) return ''
  const commentLines = compact(description.split('\n'))
  if (commentLines.length == 1) {
    // Only user comment
    return description
  } else if (commentLines.length == 2) {
    // Only swagger comment
    return `${commentLines[0]} ${commentLines[1]?.split('.<')[0]}`
  } else if (commentLines.length > 2) {
    // Both user and swagger comment
    return `${commentLines[0]} (${commentLines[1]} ${commentLines[2]?.split('.<')[0]})`
  } else {
    return ''
  }
}

const convertPostgresDatetimeToInputDatetime = (format: string, value: string) => {
  if (!value || value.length == 0) return ''
  if (TIMESTAMP_TYPES.includes(format)) {
    return dayjs(value).format('YYYY-MM-DDTHH:mm:ss')
  } else if (TIME_TYPES.includes(format)) {
    const serverTimeFormat = value && value.includes('+') ? 'HH:mm:ssZZ' : 'HH:mm:ss'
    return dayjs(value, serverTimeFormat).format('HH:mm:ss')
  } else {
    return value
  }
}

const convertInputDatetimeToPostgresDatetime = (
  format: string,
  value: string | null | undefined
) => {
  if (!value || value.length === 0) return value

  switch (format) {
    case 'timestamptz':
      return dayjs(value, 'YYYY-MM-DDTHH:mm:ss').format('YYYY-MM-DDTHH:mm:ssZ')
    case 'timestamp':
      return dayjs(value, 'YYYY-MM-DDTHH:mm:ss').format('YYYY-MM-DDTHH:mm:ss')
    case 'timetz':
      return dayjs(value, 'HH:mm:ss').format('HH:mm:ssZZ')
    case 'time':
      return dayjs(value, 'HH:mm:ss').format('HH:mm:ss')
    default:
      return value
  }
}

/**
 * Treat `undefined` as "no input" - all else values as valid inputs (e.g NULL or empty string)
 */
export const generateRowObjectFromFields = ({
  fields,
  includeUndefinedValues = false,
  useDefaultForEmptyValues = false,
}: {
  fields: RowField[]
  includeUndefinedValues?: boolean
  useDefaultForEmptyValues?: boolean
}): object => {
  const rowObject = {} as any
  fields.forEach((field) => {
    // Generated columns are always computed by the database - Postgres rejects
    // inserts and updates that provide an explicit value for them
    if (field.isGenerated) return

    const isArray = field.format.startsWith('_')
    const value = field.value
    const shouldUseDefaultValue =
      useDefaultForEmptyValues &&
      value === '' &&
      (field.isIdentity || field.defaultValue !== null) &&
      !TEXT_TYPES.includes(field.format)

    if (field.dateTimeCopy && !field.dateTimeCopy.edited) {
      rowObject[field.name] = field.dateTimeCopy.original
    } else if (shouldUseDefaultValue) {
      rowObject[field.name] = undefined
    } else if (isArray && value !== null) {
      rowObject[field.name] = tryParseJson(value)
    } else if (field.format.includes('json')) {
      if (typeof field.value === 'object') {
        rowObject[field.name] = value
      } else if (isString(value)) {
        rowObject[field.name] = tryParseJson(value)
      }
    } else if (field.format === 'bool' && value) {
      if (value === 'null') rowObject[field.name] = null
      else rowObject[field.name] = value === 'true'
    } else if (DATETIME_TYPES.includes(field.format)) {
      // Seconds are missing if they are set to 0 in the HTML input
      // Need to format that first, before passing to dayjs
      const timeSegments = (value || '').split(':')
      const formattedValue = timeSegments.length === 2 ? `${value}:00` : value
      rowObject[field.name] = convertInputDatetimeToPostgresDatetime(field.format, formattedValue)
    } else {
      rowObject[field.name] = value
    }
  })

  const results = includeUndefinedValues ? rowObject : omitBy(rowObject, isUndefined)
  return results
}

export const generateUpdateRowPayload = (originalRow: any, fields: RowField[]) => {
  const rowObject = generateRowObjectFromFields({ fields, includeUndefinedValues: true }) as any

  const payload = {} as any
  const properties = Object.keys(rowObject)
  properties.forEach((property) => {
    const field = fields.find((x) => x.name === property)
    const type = field?.format
    if (type !== undefined && DATETIME_TYPES.includes(type)) {
      // Just to ensure that the value are in the correct and consistent format for value comparison
      const originalFormatted = convertPostgresDatetimeToInputDatetime(type, originalRow[property])
      const originalFormattedOut = convertInputDatetimeToPostgresDatetime(type, originalFormatted)
      if (originalFormattedOut !== rowObject[property]) {
        payload[property] = rowObject[property]
      }
    } else if (type !== undefined && JSON_TYPES.includes(type)) {
      // don't update if the value is truncated. This is to enable the user to change cell values on rows which have
      // truncated JSON values. If the user
      const isTruncated = isValueTruncated(field?.value, field?.format)
      if (!isTruncated) {
        payload[property] = rowObject[property]
      }
    } else {
      const originalValue = originalRow[property]
      const newValue = rowObject[property]
      if (!isEqual(originalValue, newValue)) {
        payload[property] = newValue
      }
    }
  })

  return payload
}

/**
 * Truncated multi-dimensional arrays are cut to their first MAX_ARRAY_SIZE entries, with an extra last entry
 * filled with the "..." (or {"truncated":true} for json) marker, see getTableRowsSql
 */
const isTruncatedMultiDimArray = (value: string) => {
  if (!value.startsWith('[[')) return false
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed) || !Array.isArray(parsed[0])) return false

    const lastEntry: unknown = parsed[parsed.length - 1]
    if (!Array.isArray(lastEntry)) return false

    // `every` is vacuously true for empty arrays (e.g. `[[1],[]]`), so require at least one marker
    const flattened = lastEntry.flat(Infinity)
    return (
      flattened.length > 0 && flattened.every((x) => x === '...' || isEqual(x, { truncated: true }))
    )
  } catch {
    return false
  }
}

const getByteLength = (value: string) => new TextEncoder().encode(value).length

/**
 * Checks if the value is truncated. The JSON types are usually truncated if they're too big to show in the editor.
 */
export const isValueTruncated = (value: string | null | undefined, format?: string | null) => {
  const isArrayColumn = typeof format === 'string' && format.startsWith('_')

  return (
    // The query truncates when the value exceeds MAX_CHARACTERS bytes but cuts by characters, so a value of
    // multibyte characters can end up shorter than MAX_CHARACTERS characters. Measuring bytes still tells
    // truncated values from genuine ones: an untruncated value is at most MAX_CHARACTERS bytes.
    (typeof value === 'string' && value.endsWith('...') && getByteLength(value) > MAX_CHARACTERS) ||
    // if the value is an array which total representation is > MAX_CHARACTERS
    // we'll select the first MAX_ARRAY_SIZE elements and add a "..." last element at the end of it
    (typeof value === 'string' &&
      // If the string represent an array finishing with "..." element
      value.startsWith('["') &&
      value.endsWith(',"..."]') &&
      // If the array have MAX_ARRAY_SIZE elements in it
      // its a large truncated array
      (value.match(/","/g) || []).length === MAX_ARRAY_SIZE) ||
    (typeof value === 'string' && isArrayColumn && isTruncatedMultiDimArray(value)) ||
    // [Joshen] For json arrays, refer to getTableRowsSql from table-row-query
    // for array types, we're adding {"truncated": true} as the last item of the JSON to
    // maintain the JSON array structure
    (typeof value === 'string' && value.endsWith(',{"truncated":true}]'))
  )
}

export const convertByteaToHex = (value: { type: 'Buffer'; data: number[] }) => {
  // [Alaister] this is just a safeguard to catch sneaky null values
  try {
    return `\\x${Array.from(Uint8Array.from(value.data), (byte) => byte.toString(16).padStart(2, '0')).join('')}`
  } catch {
    return value
  }
}
