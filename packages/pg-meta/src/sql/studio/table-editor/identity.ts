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
  return safeSql`SELECT setval(pg_get_serial_sequence(${literal(target)}, ${literal(columnName)}), MAX(${ident(columnName)}))
    FROM ${target} HAVING COUNT(*) > 0;`
}
