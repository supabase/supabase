import {
  asWriteSql,
  getImpersonationSQL,
  joinSqlFragments,
  safeSql,
  type SafeSqlFragment,
  type WriteSqlFragment,
} from '@supabase/pg-meta'
import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'

import {
  executeSql,
  invalidateProjectQueriesAfterSql,
  useExecuteSqlMutation,
} from './execute-sql-mutation'
import { unguarded } from '@/data/guarded-fetch'
import { testGrant } from '@/tests/lib/test-grant'

const PG_META_QUERY = 'POST /platform/pg-meta/{ref}/query'
const readGrant = testGrant(PG_META_QUERY, { variant: 'read' })
const writeGrant = testGrant(PG_META_QUERY, { variant: 'write' })
const base = { projectRef: 'proj', sqlOrigin: 'user' } as const

describe('executeSql types', () => {
  const plain = safeSql`select 1`
  const write = asWriteSql(safeSql`drop table t`)
  const plainGrant = testGrant(PG_META_QUERY)
  type Foo = { id: number }[]

  it('accepts read SQL with a read grant, a write grant, or unguarded', () => {
    void (() => executeSql({ ...base, sql: plain, grant: readGrant }))
    void (() => executeSql({ ...base, sql: plain, grant: writeGrant }))
    void (() => executeSql({ ...base, sql: plain, grant: unguarded.byDesign('test') }))
  })

  it('accepts write SQL with a write grant or unguarded', () => {
    void (() => executeSql({ ...base, sql: write, grant: writeGrant }))
    void (() => executeSql({ ...base, sql: write, grant: unguarded.byDesign('test') }))
  })

  it('rejects write SQL with a read grant or a variant-less grant', () => {
    // @ts-expect-error write SQL with a read grant
    void (() => executeSql({ ...base, sql: write, grant: readGrant }))
    // @ts-expect-error write SQL with a plain grant
    void (() => executeSql({ ...base, sql: write, grant: plainGrant }))
  })

  it('rejects a plain grant and a missing grant for read SQL', () => {
    // @ts-expect-error plain grant where a variant is required
    void (() => executeSql({ ...base, sql: plain, grant: plainGrant }))
    // @ts-expect-error grant is required
    void (() => executeSql({ ...base, sql: plain }))
  })

  it('keeps an explicit result type working', () => {
    void (() => executeSql<Foo>({ ...base, sql: plain, grant: readGrant }))
    void (() => executeSql<Foo>({ ...base, sql: write, grant: writeGrant }))
    // @ts-expect-error write SQL with a read grant
    void (() => executeSql<Foo>({ ...base, sql: write, grant: readGrant }))
  })

  it('applies the same rules to mutation variables', () => {
    const useMutate = () => useExecuteSqlMutation().mutate
    void (() => useMutate()({ ...base, sql: plain, grant: readGrant }))
    void (() => useMutate()({ ...base, sql: write, grant: writeGrant }))
    // @ts-expect-error write SQL with a read grant
    void (() => useMutate()({ ...base, sql: write, grant: readGrant }))
  })
})

type IsWrite<T> = [T] extends [WriteSqlFragment] ? true : false
const assertType = <_T extends true>() => {}

describe('SQL composition keeps the write brand', () => {
  const plain = safeSql`select 1`
  const write = asWriteSql(safeSql`drop table t`)

  it('safeSql with a write interpolation is a WriteSqlFragment', () => {
    const sql = safeSql`begin; ${write}; commit;`
    assertType<IsWrite<typeof sql>>()
    // @ts-expect-error write SQL with a read grant
    void (() => executeSql({ ...base, sql, grant: readGrant }))
    void (() => executeSql({ ...base, sql, grant: writeGrant }))
  })

  it('safeSql with a mix of plain and write interpolations is a WriteSqlFragment', () => {
    const sql = safeSql`${plain}; ${write}`
    assertType<IsWrite<typeof sql>>()
  })

  it('safeSql with only plain fragments stays plain', () => {
    const sql = safeSql`select ${plain}`
    assertType<IsWrite<typeof sql> extends false ? true : false>()
    const asPlain: SafeSqlFragment = sql
    void asPlain
    void (() => executeSql({ ...base, sql, grant: readGrant }))
  })

  it('safeSql without interpolation is plain', () => {
    const sql = safeSql`select 1`
    assertType<IsWrite<typeof sql> extends false ? true : false>()
    void (() => executeSql({ ...base, sql, grant: readGrant }))
  })

  it('joinSqlFragments is write if any fragment writes', () => {
    const joined = joinSqlFragments([plain, write], ',')
    assertType<IsWrite<typeof joined>>()
    // @ts-expect-error write SQL with a read grant
    void (() => executeSql({ ...base, sql: joined, grant: readGrant }))
  })

  it('joinSqlFragments of plain fragments is plain', () => {
    const joined = joinSqlFragments([plain, plain], ',')
    assertType<IsWrite<typeof joined> extends false ? true : false>()
    void (() => executeSql({ ...base, sql: joined, grant: readGrant }))
  })

  it('joinSqlFragments of Array<SafeSqlFragment> is plain', () => {
    const list: Array<SafeSqlFragment> = [plain]
    const joined = joinSqlFragments(list, ',')
    assertType<IsWrite<typeof joined> extends false ? true : false>()
  })

  it('preserves the brand at runtime', () => {
    expect(safeSql`a ${write} b`).toBe('a drop table t b')
    expect(joinSqlFragments([plain, write], ',')).toBe('select 1,drop table t')
  })
})

describe('executeSql error lines with role impersonation', () => {
  const runWrapped = async (role: { type: 'postgrest' | 'custom'; role: string }) => {
    const wrapped = getImpersonationSQL({
      role,
      unexpiredClaims: role.type === 'postgrest' ? { sub: 'user-id' } : undefined,
      sql: safeSql`selec 1;`,
    })
    const wrapperLines = wrapped.split('\n').findIndex((line) => line.includes('selec 1;')) + 1

    let message: string | undefined
    await executeSql(
      {
        ...base,
        sql: wrapped,
        grant: unguarded.migrating,
        // Mirrors `isRoleImpersonationEnabled()`, which is true only for postgrest roles
        isRoleImpersonationEnabled: role.type === 'postgrest',
        handleError: (error) => {
          message = error.message
          return { result: [] }
        },
      },
      undefined,
      undefined,
      async () => ({ error: { message: `ERROR: 42601\nLINE ${wrapperLines}: selec 1;` } as never })
    )
    return message
  }

  it.each([
    { type: 'postgrest' as const, role: 'authenticated' },
    { type: 'custom' as const, role: 'my_role' },
  ])('reports the line in the user SQL for a $type role', async (role) => {
    expect(await runWrapped(role)).toContain('LINE 1:')
  })
})

describe('invalidateProjectQueriesAfterSql', () => {
  it.each([
    ['alter table t add column c int', true],
    ['CREATE\nTABLE t ()', true],
    ["comment on table t is 'x'", true],
    ['select created_at from t', false],
  ])('refetches cached data for %j: %s', async (sql, expected) => {
    const queryClient = new QueryClient()
    const queryKey = ['projects', 'proj', 'schemas']
    queryClient.setQueryData(queryKey, [])

    await invalidateProjectQueriesAfterSql(queryClient, 'proj', sql)

    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(expected)
  })
})
