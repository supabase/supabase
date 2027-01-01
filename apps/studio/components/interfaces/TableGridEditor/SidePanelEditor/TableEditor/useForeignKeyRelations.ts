import { useEffect, useMemo, useState } from 'react'

import type { ForeignKey } from '../ForeignKeySelector/ForeignKeySelector.types'
import { formatForeignKeys } from '../ForeignKeySelector/ForeignKeySelector.utils'
import type { ForeignKeyConstraint } from '@/data/database/foreign-key-constraints-query'

/**
 * Holds the editable foreign key relations of a table, seeded from the saved constraints.
 *
 * The relations reset only when the constraint list itself changes. Keying on the table's id
 * rather than the table object keeps a table-only refetch (for example after a save fails partway
 * and the table metadata is refreshed) from replacing the user's pending foreign key edits.
 */
export const useForeignKeyRelations = ({
  foreignKeyMeta,
  isSuccess,
  tableId,
}: {
  foreignKeyMeta: ForeignKeyConstraint[] | undefined
  isSuccess: boolean
  tableId: number | undefined
}) => {
  const foreignKeys = useMemo(
    () => (foreignKeyMeta ?? []).filter((fk) => fk.source_id === tableId),
    [foreignKeyMeta, tableId]
  )
  const [relations, setRelations] = useState<ForeignKey[]>([])

  useEffect(() => {
    if (isSuccess) setRelations(formatForeignKeys(foreignKeys))
  }, [isSuccess, foreignKeys])

  return { foreignKeys, relations, setRelations }
}
