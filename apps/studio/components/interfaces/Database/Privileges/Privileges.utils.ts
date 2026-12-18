import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'

import {
  ALL_PRIVILEGE_TYPES,
  COLUMN_PRIVILEGE_TYPES,
  ColumnPrivilegeType,
} from './Privileges.constants'
import { grantColumnPrivileges } from '@/data/privileges/column-privileges-grant-mutation'
import type { ColumnPrivilege } from '@/data/privileges/column-privileges-query'
import {
  ColumnPrivilegesRevoke,
  revokeColumnPrivileges,
} from '@/data/privileges/column-privileges-revoke-mutation'
import { privilegeKeys } from '@/data/privileges/keys'
import {
  grantTablePrivileges,
  TablePrivilegesGrant,
} from '@/data/privileges/table-privileges-grant-mutation'
import type { PgTablePrivileges } from '@/data/privileges/table-privileges-query'
import {
  revokeTablePrivileges,
  TablePrivilegesRevoke,
} from '@/data/privileges/table-privileges-revoke-mutation'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export interface PrivilegeOperation {
  object: 'table' | 'column'
  type: 'grant' | 'revoke'
  id: string | number
  grantee: string
  privilege_type: string
}

export function getDefaultTableCheckedStates(tablePrivilege: PgTablePrivileges) {
  return Object.fromEntries(
    ALL_PRIVILEGE_TYPES.map((privilege) => [
      privilege,
      tablePrivilege.privileges.find((p) => p.privilege_type === privilege) !== undefined,
    ])
  )
}

export function getDefaultColumnCheckedStates(columnPrivileges: ColumnPrivilege[]) {
  return Object.fromEntries(
    columnPrivileges.map((column) => [
      column.column_id,
      Object.fromEntries(
        COLUMN_PRIVILEGE_TYPES.map((privilege) => [
          privilege,
          column.privileges.find((p) => p.privilege_type === privilege) !== undefined,
        ])
      ),
    ])
  )
}

interface UsePrivilegesStateOptions {
  tableId: number
  role: string
  defaultTableCheckedStates: ReturnType<typeof getDefaultTableCheckedStates>
  defaultColumnCheckedStates: ReturnType<typeof getDefaultColumnCheckedStates>
}

function addOrRemoveOperation(
  operations: PrivilegeOperation[],
  operation: PrivilegeOperation,
  /** removes old operations and always adds the new one */
  forceAdd = false
): PrivilegeOperation[] {
  let state = [...operations]

  const oppositeType = operation.type === 'grant' ? 'revoke' : 'grant'

  const existing = state.find((op) => {
    return (
      op.object === operation.object &&
      op.type === oppositeType &&
      op.id === operation.id &&
      op.grantee === operation.grantee &&
      op.privilege_type === operation.privilege_type
    )
  })

  if (existing !== undefined) {
    state = state.filter((op) => op !== existing)

    if (!forceAdd) {
      return state
    }
  }

  state.push(operation)

  return state
}

type TableCheckedStates = ReturnType<typeof getDefaultTableCheckedStates>
type ColumnCheckedStates = ReturnType<typeof getDefaultColumnCheckedStates>

export function getTableCheckedStates(
  operations: PrivilegeOperation[],
  defaultTableCheckedStates: TableCheckedStates,
  tableId: number,
  role: string
): TableCheckedStates {
  return operations.reduce((acc, op) => {
    if (op.object === 'table' && op.id === tableId && op.grantee === role) {
      return {
        ...acc,
        [op.privilege_type]: op.type === 'grant',
      }
    }

    return acc
  }, defaultTableCheckedStates)
}

export function getColumnCheckedStates(
  operations: PrivilegeOperation[],
  defaultColumnCheckedStates: ColumnCheckedStates,
  role: string
): ColumnCheckedStates {
  return operations.reduce((acc, op) => {
    let curr = acc

    if (op.object === 'table' && op.grantee === role) {
      curr = Object.fromEntries(
        Object.entries(curr).map(([id, column]) => [
          id,
          Object.fromEntries(
            Object.entries(column).map(([privilege, value]) => [
              privilege,
              op.privilege_type === privilege ? op.type === 'grant' : value,
            ])
          ),
        ])
      )
    }

    if (op.object === 'column' && op.grantee === role) {
      return {
        ...curr,
        [op.id]: {
          ...curr[op.id],
          [op.privilege_type]: op.type === 'grant',
        },
      }
    }

    return curr
  }, defaultColumnCheckedStates)
}

export function toggleTablePrivilegeOperations(
  operations: PrivilegeOperation[],
  {
    tableId,
    role,
    privilegeType,
    tableCheckedStates,
  }: {
    tableId: number
    role: string
    privilegeType: string
    tableCheckedStates: TableCheckedStates
  }
): PrivilegeOperation[] {
  const shouldGrant = !tableCheckedStates[privilegeType]
  let state = [...operations]

  if (COLUMN_PRIVILEGE_TYPES.includes(privilegeType as ColumnPrivilegeType)) {
    if (shouldGrant) {
      // remove all operations for the columns since
      // the table privilege will take precedence
      state = state.filter(
        (op) =>
          !(op.object === 'column' && op.grantee === role && op.privilege_type === privilegeType)
      )
    }
  }

  return addOrRemoveOperation(state, {
    object: 'table',
    type: shouldGrant ? 'grant' : 'revoke',
    id: tableId,
    grantee: role,
    privilege_type: privilegeType,
  })
}

export function toggleColumnPrivilegeOperations(
  operations: PrivilegeOperation[],
  {
    tableId,
    role,
    columnId,
    privilegeType,
    tableCheckedStates,
    columnCheckedStates,
  }: {
    tableId: number
    role: string
    columnId: string
    privilegeType: string
    tableCheckedStates: TableCheckedStates
    columnCheckedStates: ColumnCheckedStates
  }
): PrivilegeOperation[] {
  const shouldGrant = !columnCheckedStates[columnId][privilegeType]
  let state = [...operations]

  // if the user is revoking a column and the table is enabled
  if (!shouldGrant && tableCheckedStates[privilegeType]) {
    // also revoke the table privilege
    state = addOrRemoveOperation(state, {
      object: 'table',
      type: 'revoke',
      id: tableId,
      grantee: role,
      privilege_type: privilegeType,
    })

    // grant all other enabled columns
    const columnOperations = Object.entries(columnCheckedStates)
      .filter(([id]) => id !== columnId)
      .map(([id, column]) => ({
        object: 'column' as const,
        type: column[privilegeType] ? ('grant' as const) : ('revoke' as const),
        id,
        grantee: role,
        privilege_type: privilegeType,
      }))
    columnOperations.forEach((op) => {
      state = addOrRemoveOperation(state, op)
    })
  }

  if (shouldGrant) {
    const areAllOtherColumnsEnabled = Object.entries(columnCheckedStates).every(
      ([id, column]) => id === columnId || column[privilegeType]
    )

    if (areAllOtherColumnsEnabled) {
      // remove all operations for the columns since
      // the table privilege will take precedence
      state = state.filter(
        (op) =>
          !(op.object === 'column' && op.grantee === role && op.privilege_type === privilegeType)
      )

      // grant the table privilege
      return addOrRemoveOperation(state, {
        object: 'table',
        type: 'grant',
        id: tableId,
        grantee: role,
        privilege_type: privilegeType,
      })
    }
  }

  return addOrRemoveOperation(state, {
    object: 'column',
    type: shouldGrant ? 'grant' : 'revoke',
    id: columnId,
    grantee: role,
    privilege_type: privilegeType,
  })
}

export function usePrivilegesState({
  defaultTableCheckedStates,
  defaultColumnCheckedStates,
  tableId,
  role,
}: UsePrivilegesStateOptions) {
  const [operations, setOperations] = useState<PrivilegeOperation[]>([])

  const tableCheckedStates = getTableCheckedStates(
    operations,
    defaultTableCheckedStates,
    tableId,
    role
  )
  const columnCheckedStates = getColumnCheckedStates(operations, defaultColumnCheckedStates, role)

  function toggleTablePrivilege(privilegeType: string) {
    setOperations((prevState) =>
      toggleTablePrivilegeOperations(prevState, {
        tableId,
        role,
        privilegeType,
        tableCheckedStates,
      })
    )
  }

  function toggleColumnPrivilege(columnId: string, privilegeType: string) {
    setOperations((prevState) =>
      toggleColumnPrivilegeOperations(prevState, {
        tableId,
        role,
        columnId,
        privilegeType,
        tableCheckedStates,
        columnCheckedStates,
      })
    )
  }

  const resetOperations = useCallback(() => {
    setOperations([])
  }, [])

  return {
    tableCheckedStates,
    columnCheckedStates,
    operations,
    toggleTablePrivilege,
    toggleColumnPrivilege,
    resetOperations,
  }
}

/** Grouped in the order the mutations run: Postgres can't process them in parallel. */
export function groupPrivilegeOperations(operations: PrivilegeOperation[]) {
  const tableOperations = operations.filter((op) => op.object === 'table')
  const columnOperations = operations.filter((op) => op.object === 'column')

  const toTableGrant = (op: PrivilegeOperation): TablePrivilegesGrant => ({
    relationId: Number(op.id),
    grantee: op.grantee,
    privilegeType: op.privilege_type as TablePrivilegesGrant['privilegeType'],
  })
  const toTableRevoke = (op: PrivilegeOperation): TablePrivilegesRevoke => ({
    relationId: Number(op.id),
    grantee: op.grantee,
    privilegeType: op.privilege_type as TablePrivilegesRevoke['privilegeType'],
  })
  const toColumn = (op: PrivilegeOperation) => ({
    column_id: String(op.id),
    grantee: op.grantee,
    privilege_type: op.privilege_type as ColumnPrivilegesRevoke['privilege_type'],
  })

  return {
    revokeTable: tableOperations.filter((op) => op.type === 'revoke').map(toTableRevoke),
    grantTable: tableOperations.filter((op) => op.type === 'grant').map(toTableGrant),
    revokeColumn: columnOperations.filter((op) => op.type === 'revoke').map(toColumn),
    grantColumn: columnOperations.filter((op) => op.type === 'grant').map(toColumn),
  }
}

export function useApplyPrivilegeOperations({
  schema,
  table,
  onSuccess,
}: {
  schema: string
  table?: string
  onSuccess?: () => void
}) {
  const { data: project } = useSelectedProjectQuery()
  const queryClient = useQueryClient()

  const [isLoading, setIsLoading] = useState(false)

  const apply = useCallback(
    async (operations: PrivilegeOperation[]) => {
      if (!project) return console.error('No project selected')

      setIsLoading(true)

      const {
        revokeTable: revokeTableOperations,
        grantTable: grantTableOperations,
        revokeColumn: revokeColumnOperations,
        grantColumn: grantColumnOperations,
      } = groupPrivilegeOperations(operations)

      // annoyingly these can't be run all at once
      // as postgres can't process them in parallel

      if (revokeTableOperations.length > 0) {
        await revokeTablePrivileges({
          projectRef: project.ref,
          connectionString: project.connectionString,
          revokes: revokeTableOperations,
        })
      }
      if (grantTableOperations.length > 0) {
        await grantTablePrivileges({
          projectRef: project.ref,
          connectionString: project.connectionString,
          grants: grantTableOperations,
        })
      }
      if (revokeColumnOperations.length > 0) {
        await revokeColumnPrivileges({
          projectRef: project.ref,
          connectionString: project.connectionString,
          revokes: revokeColumnOperations,
        })
      }
      if (grantColumnOperations.length > 0) {
        await grantColumnPrivileges({
          projectRef: project.ref,
          connectionString: project.connectionString,
          grants: grantColumnOperations,
        })
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: privilegeKeys.tablePrivilegesList(project.ref, [schema]),
        }),
        queryClient.invalidateQueries({
          queryKey: privilegeKeys.columnPrivilegesList(project.ref, schema, table),
        }),
      ])

      setIsLoading(false)

      onSuccess?.()
    },
    [onSuccess, project, queryClient, schema, table]
  )

  return { apply, isLoading }
}
