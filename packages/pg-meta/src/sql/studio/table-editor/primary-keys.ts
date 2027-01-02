import { ident, joinSqlFragments, safeSql, type SafeSqlFragment } from '../../../pg-format'

/**
 * The functions below are basically just queries but may be supported directly
 * from the pg-meta library in the future
 */
export const getAddPrimaryKeySQL = ({
  schema,
  table,
  columns,
  constraintName,
}: {
  schema: string
  table: string
  columns: Array<string>
  constraintName?: string
}): SafeSqlFragment => {
  const primaryKeyColumns = joinSqlFragments(columns.map(ident), ', ')
  const constraint = constraintName ? safeSql`CONSTRAINT ${ident(constraintName)} ` : safeSql``
  return safeSql`ALTER TABLE ${ident(schema)}.${ident(table)} ADD ${constraint}PRIMARY KEY (${primaryKeyColumns})`
}
