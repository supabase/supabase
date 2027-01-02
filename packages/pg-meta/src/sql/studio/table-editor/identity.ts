import { ident, literal, safeSql, type SafeSqlFragment } from '../../../pg-format'

export const getUpdateIdentitySequenceSQL = ({
  schema,
  table,
  column,
}: {
  schema: string
  table: string
  column: string
}): SafeSqlFragment => {
  return safeSql`WITH sequence_reference AS (
  SELECT pg_get_serial_sequence(${literal(`${schema}.${table}`)}, ${literal(column)}) AS sequence_name
)
SELECT setval(
  sequence_reference.sequence_name,
  COALESCE((SELECT MAX(${ident(column)}) FROM ${ident(schema)}.${ident(table)}), 1)
)
FROM sequence_reference
WHERE sequence_reference.sequence_name IS NOT NULL`
}

export const getDuplicateIdentitySequenceSQL = ({
  columnName,
  duplicatedTableName,
  sourceTableSchema,
}: {
  columnName: string
  duplicatedTableName: string
  sourceTableSchema: string
}): SafeSqlFragment => {
  // PostgreSQL can truncate or disambiguate the generated sequence name.
  const target = safeSql`${ident(sourceTableSchema)}.${ident(duplicatedTableName)}`
  // Use the copied sequence's direction. With no rows the aggregate is NULL,
  // so setval leaves the configured start value untouched.
  return safeSql`SELECT pg_catalog.setval(seqrelid,
    CASE WHEN seqincrement < 0
      THEN (SELECT MIN(${ident(columnName)}) FROM ${target})
      ELSE (SELECT MAX(${ident(columnName)}) FROM ${target})
    END)
  FROM pg_catalog.pg_sequence
  WHERE seqrelid = pg_catalog.pg_get_serial_sequence(${literal(target)}, ${literal(columnName)})::regclass;`
}
