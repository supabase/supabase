import pgMeta from '@supabase/pg-meta'

import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'

export type ColumnPrivilegesGrant = {
  column_id: string
  grantee: string
  privilege_type: 'ALL' | 'SELECT' | 'INSERT' | 'UPDATE' | 'REFERENCES'
  is_grantable?: boolean
}

export type ColumnPrivilegesGrantVariables = {
  projectRef: string
  connectionString?: string | null
  grants: ColumnPrivilegesGrant[]
}

export async function grantColumnPrivileges({
  projectRef,
  connectionString,
  grants,
}: ColumnPrivilegesGrantVariables) {
  const { sql } = pgMeta.columnPrivileges.grant(
    grants.map((g) => ({
      columnId: g.column_id,
      grantee: g.grantee,
      privilegeType: g.privilege_type,
      isGrantable: g.is_grantable,
    }))
  )

  const { result } = await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'column-privileges-grant',
    sql,
    queryKey: ['column-privileges', 'grant'],
    grant: unguarded.migrating,
  })

  return result
}
