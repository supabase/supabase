import { describe, expect, test } from 'vitest'

import { getUsersCountSQL } from '../../../src/sql/studio/auth/get-users-count'
import { getCronJobsMinimalSql, getCronJobsSql } from '../../../src/sql/studio/database/cron-jobs'
import {
  getExposedFunctionsSql,
  getExposedTablesSql,
} from '../../../src/sql/studio/database/privileges'

// LIKE wildcards in user search input must be matched literally. literal()
// doubles the backslash of the escape, so an escaped % shows up in the SQL
// text as \\% inside an E'' string.
describe('ILIKE search input is escaped', () => {
  test('cron job search treats % as a literal character', () => {
    const sql = getCronJobsMinimalSql({ searchTerm: '%', page: 0, limit: 10 })
    expect(sql).toContain(String.raw`\\%`)
    expect(sql).not.toContain(`'%%%'`)
  })

  test('cron job search treats _ as a literal character', () => {
    const sql = getCronJobsSql({ searchTerm: 'my_job', page: 0, limit: 10 })
    expect(sql).toContain(String.raw`my\\_job`)
  })

  test('cron job search treats a backslash as a literal character', () => {
    const sql = getCronJobsMinimalSql({ searchTerm: 'a\\b', page: 0, limit: 10 })
    expect(sql).toContain(String.raw`a\\\\b`)
  })

  test('cron job search without a term has no ILIKE clause', () => {
    expect(getCronJobsMinimalSql({ page: 0, limit: 10 })).not.toContain('ILIKE')
    expect(getCronJobsSql({ page: 0, limit: 10 })).not.toContain('ILIKE')
  })

  test('privileges table search treats % as a literal character', () => {
    const sql = getExposedTablesSql({ search: '%', offset: 0, limit: 10 })
    expect(sql).toContain(String.raw`\\%`)
    expect(sql).not.toContain(`'%%%'`)
  })

  test('privileges function search treats % as a literal character', () => {
    const sql = getExposedFunctionsSql({ search: '%', offset: 0, limit: 10 })
    expect(sql).toContain(String.raw`\\%`)
    expect(sql).not.toContain(`'%%%'`)
  })

  test('auth users count search treats % as a literal character', () => {
    const sql = getUsersCountSQL({ keywords: '%' })
    expect(sql).toContain(String.raw`\\%`)
    expect(sql).not.toContain(`'%%%'`)
  })

  test('plain search terms are unchanged', () => {
    expect(getCronJobsMinimalSql({ searchTerm: 'nightly', page: 0, limit: 10 })).toContain(
      `'%nightly%'`
    )
  })
})
