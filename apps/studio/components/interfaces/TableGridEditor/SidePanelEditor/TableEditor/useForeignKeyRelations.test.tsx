import { FOREIGN_KEY_CASCADE_ACTION } from '@supabase/pg-meta'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useForeignKeyRelations } from './useForeignKeyRelations'
import type { ForeignKeyConstraint } from '@/data/database/foreign-key-constraints-query'

const constraint = (overrides: Partial<ForeignKeyConstraint> = {}): ForeignKeyConstraint => ({
  id: 1,
  constraint_name: 'fk_users_org_id',
  deletion_action: FOREIGN_KEY_CASCADE_ACTION.NO_ACTION,
  update_action: FOREIGN_KEY_CASCADE_ACTION.NO_ACTION,
  source_id: 10,
  source_schema: 'public',
  source_table: 'users',
  source_columns: ['org_id'],
  target_id: 20,
  target_schema: 'public',
  target_table: 'organizations',
  target_columns: ['id'],
  ...overrides,
})

describe('useForeignKeyRelations', () => {
  it('seeds the relations of the given table from the saved constraints', () => {
    // Query data keeps its identity between renders, so the input must too.
    const foreignKeyMeta = [constraint(), constraint({ id: 2, source_id: 99 })]
    const { result } = renderHook(() =>
      useForeignKeyRelations({ foreignKeyMeta, isSuccess: true, tableId: 10 })
    )

    expect(result.current.relations.map((relation) => relation.id)).toEqual([1])
  })

  it('keeps pending edits when only the table changes, as after a partly failed save', () => {
    const foreignKeyMeta = [constraint()]
    const { result, rerender } = renderHook(
      (props: { tableId: number }) =>
        useForeignKeyRelations({ foreignKeyMeta, isSuccess: true, tableId: props.tableId }),
      { initialProps: { tableId: 10 } }
    )

    act(() => {
      result.current.setRelations((relations) =>
        relations.map((relation) => ({
          ...relation,
          deletionAction: FOREIGN_KEY_CASCADE_ACTION.CASCADE,
        }))
      )
    })
    rerender({ tableId: 10 })

    expect(result.current.relations[0].deletionAction).toBe(FOREIGN_KEY_CASCADE_ACTION.CASCADE)
  })

  it('resets to the saved constraints when the constraint list is refetched', () => {
    const { result, rerender } = renderHook(
      (props: { foreignKeyMeta: ForeignKeyConstraint[] }) =>
        useForeignKeyRelations({ ...props, isSuccess: true, tableId: 10 }),
      { initialProps: { foreignKeyMeta: [constraint()] } }
    )

    act(() => {
      result.current.setRelations((relations) =>
        relations.map((relation) => ({
          ...relation,
          deletionAction: FOREIGN_KEY_CASCADE_ACTION.CASCADE,
        }))
      )
    })
    rerender({
      foreignKeyMeta: [constraint({ source_columns: ['organization_id'] })],
    })

    expect(result.current.relations[0].columns[0].source).toBe('organization_id')
    expect(result.current.relations[0].deletionAction).toBe(FOREIGN_KEY_CASCADE_ACTION.NO_ACTION)
  })
})
