import { ident, joinSqlFragments, literal, safeSql, type SafeSqlFragment } from '../../../pg-format'

export const getAddForeignKeySQL = ({
  table,
  foreignKeys,
}: {
  table: { schema: string; name: string }
  foreignKeys: Array<ForeignKey>
}): SafeSqlFragment => {
  const getOnDeleteSql = (action: string): SafeSqlFragment =>
    action === FOREIGN_KEY_CASCADE_ACTION.CASCADE
      ? safeSql`ON DELETE CASCADE`
      : action === FOREIGN_KEY_CASCADE_ACTION.RESTRICT
        ? safeSql`ON DELETE RESTRICT`
        : action === FOREIGN_KEY_CASCADE_ACTION.SET_DEFAULT
          ? safeSql`ON DELETE SET DEFAULT`
          : action === FOREIGN_KEY_CASCADE_ACTION.SET_NULL
            ? safeSql`ON DELETE SET NULL`
            : safeSql``

  const getOnUpdateSql = (action: string): SafeSqlFragment =>
    action === FOREIGN_KEY_CASCADE_ACTION.CASCADE
      ? safeSql`ON UPDATE CASCADE`
      : action === FOREIGN_KEY_CASCADE_ACTION.RESTRICT
        ? safeSql`ON UPDATE RESTRICT`
        : safeSql``

  const stmts = foreignKeys.map((relation) => {
    const { deletionAction, updateAction } = relation
    const onDeleteSql = getOnDeleteSql(deletionAction)
    const onUpdateSql = getOnUpdateSql(updateAction)
    const sourceCols = joinSqlFragments(
      relation.columns.map((column) => ident(column.source)),
      ', '
    )
    const targetCols = joinSqlFragments(
      relation.columns.map((column) => ident(column.target)),
      ', '
    )
    return safeSql`ALTER TABLE ${ident(table.schema)}.${ident(table.name)} ADD FOREIGN KEY (${sourceCols}) REFERENCES ${ident(relation.schema)}.${ident(relation.table)} (${targetCols}) ${onUpdateSql} ${onDeleteSql}`
  })

  return safeSql`${joinSqlFragments(stmts, ';\n')};`
}

export const getRemoveForeignKeySQL = ({
  table,
  foreignKeys,
}: {
  table: { id: number; schema: string; name: string }
  foreignKeys: Array<ForeignKey>
}): SafeSqlFragment => {
  if (!foreignKeys.length) return safeSql``
  const relation = safeSql`${ident(table.schema)}.${ident(table.name)}`
  // Take the lock required by DROP before checking identities. Another session
  // may have renamed or replaced the table or constraint since the editor opened.
  const statements = [safeSql`LOCK TABLE ONLY ${relation} IN ACCESS EXCLUSIVE MODE;`]
  for (const key of foreignKeys) {
    if (typeof key.id !== 'number' || !key.name) {
      throw new Error('Missing foreign key metadata. Refresh the table and try again.')
    }
    const check = safeSql`BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_catalog.pg_constraint
        WHERE conrelid = ${literal(table.id)} AND conrelid = ${literal(relation)}::regclass
          AND oid = ${literal(key.id)} AND conname = ${literal(key.name)} AND contype = 'f'
      ) THEN
        RAISE EXCEPTION 'Table or foreign key changed. Refresh the table and try again.';
      END IF;
    END`
    statements.push(safeSql`DO ${literal(check)};`)
    statements.push(safeSql`ALTER TABLE ${relation} DROP CONSTRAINT ${ident(key.name)};`)
  }
  return joinSqlFragments(statements, '\n')
}

export const getForeignKeyConstraintsSql = ({ schema }: { schema: string }): SafeSqlFragment => {
  if (!schema) throw new Error('schema is required')

  return safeSql`
SELECT
  con.oid as id,
  con.conname as constraint_name,
  con.confdeltype as deletion_action,
  con.confupdtype as update_action,
  rel.oid as source_id,
  nsp.nspname as source_schema,
  rel.relname as source_table,
  (
    SELECT
      array_agg(
        att.attname
        ORDER BY
          un.ord
      )
    FROM
      unnest(con.conkey) WITH ORDINALITY un (attnum, ord)
      INNER JOIN pg_attribute att ON att.attnum = un.attnum
    WHERE
      att.attrelid = rel.oid
  ) source_columns,
  frel.oid as target_id,
  fnsp.nspname as target_schema,
  frel.relname as target_table,
  (
    SELECT
      array_agg(
        att.attname
        ORDER BY
          un.ord
      )
    FROM
      unnest(con.confkey) WITH ORDINALITY un (attnum, ord)
      INNER JOIN pg_attribute att ON att.attnum = un.attnum
    WHERE
      att.attrelid = frel.oid
  ) target_columns
FROM
  pg_constraint con
  INNER JOIN pg_class rel ON rel.oid = con.conrelid
  INNER JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
  INNER JOIN pg_class frel ON frel.oid = con.confrelid
  INNER JOIN pg_namespace fnsp ON fnsp.oid = frel.relnamespace
WHERE
  con.contype = 'f'
  AND nsp.nspname = ${literal(schema)}
`
}

export interface ForeignKey {
  id?: number | string
  name?: string
  tableId?: number

  schema: string
  table: string
  columns: Array<{ source: string; sourceType?: string; target: string; targetType?: string }>
  deletionAction: string
  updateAction: string
  toRemove?: boolean
}

export enum FOREIGN_KEY_CASCADE_ACTION {
  NO_ACTION = 'a',
  RESTRICT = 'r',
  CASCADE = 'c',
  SET_NULL = 'n',
  SET_DEFAULT = 'd',
}
