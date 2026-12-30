import { describe, expect, test } from 'vitest'

import pgMeta from '../src/index'

const listModules = [
  ['columnPrivileges', pgMeta.columnPrivileges.list],
  ['columns', pgMeta.columns.list],
  ['config', pgMeta.config.list],
  ['extensions', pgMeta.extensions.list],
  ['foreignTables', pgMeta.foreignTables.list],
  ['functions', pgMeta.functions.list],
  ['indexes', pgMeta.indexes.list],
  ['materializedViews', pgMeta.materializedViews.list],
  ['policies', pgMeta.policies.list],
  ['publications', pgMeta.publications.list],
  ['roles', pgMeta.roles.list],
  ['schemas', pgMeta.schemas.list],
  ['tablePrivileges', pgMeta.tablePrivileges.list],
  ['tables', pgMeta.tables.list],
  ['triggers', pgMeta.triggers.list],
  ['types', pgMeta.types.list],
  ['views', pgMeta.views.list],
] as const

describe('pg-meta list() limit handling', () => {
  test.each(listModules)('%s emits LIMIT 0 when limit is 0', (_name, list) => {
    const { sql } = list({ limit: 0 })
    expect(sql.toLowerCase()).toMatch(/\blimit\s+0\b/)
  })

  test.each(listModules)('%s omits LIMIT when limit is undefined', (_name, list) => {
    const { sql } = list({ limit: undefined })
    expect(sql.toLowerCase()).not.toMatch(/\blimit\s+\d+\b/)
  })
})
