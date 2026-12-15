import pgMeta from '@supabase/pg-meta'

import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'

export type ColumnPrivilegesRevoke = {
  column_id: string
  grantee: string
  privilege_type: 'ALL' | 'SELECT' | 'INSERT' | 'UPDATE' | 'REFERENCES'
}

export type ColumnPrivilegesRevokeVariables = {
  projectRef: string
  connectionString?: string | null
  revokes: ColumnPrivilegesRevoke[]
}

export async function revokeColumnPrivileges({
  projectRef,
  connectionString,
  revokes,
}: ColumnPrivilegesRevokeVariables) {
  const { sql } = pgMeta.columnPrivileges.revoke(
    revokes.map((r) => ({
      columnId: r.column_id,
      grantee: r.grantee,
      privilegeType: r.privilege_type,
    }))
  )

  const { result } = await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'column-privileges-revoke',
    sql,
    queryKey: ['column-privileges', 'revoke'],
    grant: unguarded.migrating,
  })

  return result
}
