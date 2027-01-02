import { safeSql, type SafeSqlFragment } from '@supabase/pg-meta'
import { describe, expect, it, test } from 'vitest'

import {
  applyAutoLimit,
  getSqlErrorLines,
  isNonReturningDml,
  offsetRoleImpersonationErrorLines,
  trimTrailingSemicolons,
} from '../utils'

describe('getSqlErrorLines', () => {
  it('returns formattedError lines when present', () => {
    const lines = getSqlErrorLines({
      message: 'permission denied for table users',
      formattedError:
        'ERROR:  42501: permission denied for table users\n' +
        'HINT:  To grant access to anon on a specific table:\n' +
        '  GRANT SELECT ON TABLE public.users TO anon;',
    })

    expect(lines).toEqual([
      'ERROR:  42501: permission denied for table users',
      'HINT:  To grant access to anon on a specific table:',
      '  GRANT SELECT ON TABLE public.users TO anon;',
    ])
  })

  it('strips empty lines from formattedError', () => {
    const lines = getSqlErrorLines({
      formattedError: 'ERROR: boom\n\nHINT: retry\n',
    })

    expect(lines).toEqual(['ERROR: boom', 'HINT: retry'])
  })

  it('falls back to message lines when formattedError is missing and message is multi-line', () => {
    const lines = getSqlErrorLines({
      message:
        'ERROR:  42501: permission denied for table users\n' +
        'HINT:  To grant access to anon on a specific table:\n' +
        '  GRANT SELECT ON TABLE public.users TO anon;',
    })

    expect(lines).toEqual([
      'ERROR:  42501: permission denied for table users',
      'HINT:  To grant access to anon on a specific table:',
      '  GRANT SELECT ON TABLE public.users TO anon;',
    ])
  })

  // A single-line (or empty) message returns no lines so callers render their fallback.
  it.each([
    ['a single-line message', { message: 'permission denied for table users' }],
    ['both fields missing', {}],
    ['an empty message', { message: '' }],
    ['a message of only newlines', { message: '\n\n' }],
  ])('returns an empty array for %s', (_, error) => {
    expect(getSqlErrorLines(error)).toEqual([])
  })

  it('prefers formattedError even when message is also multi-line', () => {
    const lines = getSqlErrorLines({
      message: 'message line 1\nmessage line 2',
      formattedError: 'formatted line 1\nformatted line 2',
    })

    expect(lines).toEqual(['formatted line 1', 'formatted line 2'])
  })

  it('falls through to message when formattedError is empty string', () => {
    const lines = getSqlErrorLines({
      message: 'ERROR: line 1\nHINT: line 2',
      formattedError: '',
    })

    expect(lines).toEqual(['ERROR: line 1', 'HINT: line 2'])
  })
})

describe('trimTrailingSemicolons', () => {
  test('removes a single trailing semicolon', () => {
    const sql = safeSql`select * from countries;`
    expect(trimTrailingSemicolons(sql)).toBe('select * from countries')
  })
  test('removes multiple trailing semicolons', () => {
    const sql = safeSql`select * from countries;;;;;;;`
    expect(trimTrailingSemicolons(sql)).toBe('select * from countries')
  })
  test('leaves a fragment with no trailing semicolon unchanged', () => {
    const sql = safeSql`select * from countries`
    expect(trimTrailingSemicolons(sql)).toBe('select * from countries')
  })
  test('does not touch semicolons that are not trailing', () => {
    const sql = safeSql`select 1; select 2`
    expect(trimTrailingSemicolons(sql)).toBe('select 1; select 2')
  })
})

describe('applyAutoLimit', () => {
  test('does not append when the limit passed is <= 0', () => {
    expect(applyAutoLimit(safeSql`select * from countries;`, -1).appendAutoLimit).toBe(false)
  })

  test.each([
    ['without a semicolon', 'select * from countries'],
    ['with a semicolon', 'select * from countries;'],
    ['with multiple semicolons', 'select * from countries;;;;;;;'],
  ])('appends the limit to a query %s', (_, query) => {
    expect(applyAutoLimit(query as SafeSqlFragment, 100)).toEqual({
      sql: 'select * from countries limit 100;',
      appendAutoLimit: true,
    })
  })

  test('appends the limit to a CTE query', () => {
    const sql = safeSql`WITH numbers AS (SELECT generate_series(1, 2000) AS n) SELECT n FROM numbers;`
    const result = applyAutoLimit(sql, 100)
    expect(result.appendAutoLimit).toBe(true)
    expect(result.sql).toBe(
      'WITH numbers AS (SELECT generate_series(1, 2000) AS n) SELECT n FROM numbers limit 100;'
    )
  })

  test.each([
    [
      'a recursive CTE whose inner query has its own limit',
      'with recursive t as (select 1 as n limit 5) select * from t',
    ],
    [
      'a read-only CTE whose literals or identifiers contain write keywords',
      `with t as (select 'update' as "delete") select * from t`,
    ],
  ])('appends the limit to %s', (_, query) => {
    expect(applyAutoLimit(query as SafeSqlFragment, 100).appendAutoLimit).toBe(true)
  })

  test.each([
    // Existing limits, in any casing/whitespace/order, including LIMIT ALL / NULL
    'select * from countries limit 10;',
    'SELECT * FROM countries LIMIT 10;',
    'select * from countries limit 10 ;',
    'select * from countries limit 10 offset 0;',
    'select * from countries limit 10 offset 0 ;',
    'select * from countries offset 0 limit 1;',
    'select * from countries limit',
    'select * from countries limit all;',
    'select * from countries limit all',
    'SELECT * FROM countries LIMIT ALL ;',
    'select * from countries limit null;',
    'select * from countries limit all offset 5;',
    'select * from countries offset 5 limit null',
    'with t as (select 1) select * from t limit 10',
    // FETCH FIRST / NEXT instead of limit
    'select * from countries FETCH FIRST 5 rows only',
    'select * from countries fetch   first 5 rows only',
    'select * from countries offset 5 rows FETCH NEXT 5 rows only',
    // CTEs that write
    'with d as (delete from t returning *) select * from d',
    'with s as (select 1) insert into t select * from s',
    'with s as (select 1) update t set a = 1',
    'with t as (select 1) select * into new_t from t',
    // Non-select statements and multiple statements
    'create table test (id int8 primary key, name varchar);',
    'select * from countries;\nselect * from cities;',
    'select * from countries;\nselect * from cities',
    // [Joshen] Opting to just avoid appending with comments to keep the logic simple atm
    '-- This is a comment\nselect * from cities',
    'select * from cities\n-- This is a comment',
  ])('leaves the query unchanged: %s', (query) => {
    expect(applyAutoLimit(query as SafeSqlFragment, 100)).toEqual({
      sql: query,
      appendAutoLimit: false,
    })
  })
})

describe('offsetRoleImpersonationErrorLines', () => {
  const OFFSET = 9

  it('subtracts the offset from every error text field', () => {
    const result = offsetRoleImpersonationErrorLines(
      {
        error: 'syntax error\nLINE 12: selec 3;',
        formattedError: 'ERROR:  syntax error\nLINE 12: selec 3;\n        ^',
        message: 'Failed to run sql query: ERROR: syntax error\nLINE 12: selec 3;',
        msg: 'Failed to run sql query: ERROR: syntax error\nLINE 12: selec 3;',
        code: '42601',
      },
      OFFSET
    )

    expect(result.error).toContain('LINE 3:')
    expect(result.formattedError).toContain('LINE 3:')
    expect(result.message).toContain('LINE 3:')
    expect(result.msg).toContain('LINE 3:')
    expect(result.code).toBe('42601')
  })

  it('offsets an error that only carries a message', () => {
    const result = offsetRoleImpersonationErrorLines(
      { message: 'Failed to run sql query: ERROR: 42601\nLINE 11: selec 3;' },
      OFFSET
    )

    expect(result.message).toContain('LINE 2:')
  })

  it('does not rewrite an identifier that looks like a marker', () => {
    const result = offsetRoleImpersonationErrorLines(
      {
        formattedError:
          'ERROR:  42703: column "LINE 99:" does not exist\nLINE 10: select "LINE 99:";\n        ^',
      },
      OFFSET
    )

    expect(result.formattedError).toContain('column "LINE 99:" does not exist')
    expect(result.formattedError).toContain('\nLINE 1: select')
  })

  it('does not rewrite identifiers that contain marker-like text', () => {
    const quoteInIdentifier = offsetRoleImpersonationErrorLines(
      {
        formattedError:
          'ERROR:  42703: column "bad " LINE 99:" does not exist\nLINE 10: select "bad "" LINE 99:";\n        ^',
      },
      OFFSET
    )
    expect(quoteInIdentifier.formattedError).toContain('column "bad " LINE 99:" does not exist')
    expect(quoteInIdentifier.formattedError).toContain('\nLINE 1: select')

    const newlineInIdentifier = offsetRoleImpersonationErrorLines(
      {
        message: 'ERROR: column "a\nLINE 99:" does not exist\nLINE 10: select 1;',
      },
      OFFSET
    )
    expect(newlineInIdentifier.message).toContain('"a\nLINE 99:"')
    expect(newlineInIdentifier.message).toContain('\nLINE 1: select')
  })

  it('leaves errors without a LINE marker, and non-object errors, unchanged', () => {
    const noMarker = { message: 'permission denied' }
    expect(offsetRoleImpersonationErrorLines(noMarker, OFFSET)).toEqual(noMarker)
    expect(offsetRoleImpersonationErrorLines('boom', OFFSET)).toBe('boom')
    expect(offsetRoleImpersonationErrorLines(undefined, OFFSET)).toBeUndefined()
  })

  it('returns an Error instance as is', () => {
    const error = new Error('LINE 10: x')
    expect(offsetRoleImpersonationErrorLines(error, OFFSET)).toBe(error)
  })
})

describe('isNonReturningDml', () => {
  describe('returns true for DML statements without RETURNING', () => {
    it('detects a plain UPDATE', () => {
      expect(isNonReturningDml('update users set name = $1 where id = $2')).toBe(true)
    })

    it('detects a plain DELETE', () => {
      expect(isNonReturningDml('delete from users where id = 1')).toBe(true)
    })

    it('detects a plain INSERT', () => {
      expect(isNonReturningDml("insert into users (name) values ('Alice')")).toBe(true)
    })

    it('detects MERGE', () => {
      expect(isNonReturningDml('merge into target using source on target.id = source.id')).toBe(
        true
      )
    })

    it('detects CALL', () => {
      expect(isNonReturningDml('call my_procedure(1, 2, 3)')).toBe(true)
    })

    it('detects DO (anonymous block)', () => {
      expect(isNonReturningDml("do $$ begin raise notice 'hi'; end $$")).toBe(true)
    })

    it('handles leading whitespace and mixed case', () => {
      expect(isNonReturningDml('  UPDATE users SET active = false ')).toBe(true)
    })

    it('handles multi-line SQL', () => {
      expect(
        isNonReturningDml(`
          update
            position_log
          set notes = notes
          where id = (select id from position_log limit 1)
        `)
      ).toBe(true)
    })

    it('strips line comments before checking keyword', () => {
      expect(
        isNonReturningDml(`-- delete old rows
update users set deleted = true where id = 1`)
      ).toBe(true)
    })
  })

  describe('returns false when a RETURNING clause is present', () => {
    it('UPDATE … RETURNING', () => {
      expect(isNonReturningDml('update users set name = $1 where id = $2 returning id, name')).toBe(
        false
      )
    })

    it('DELETE … RETURNING', () => {
      expect(isNonReturningDml('delete from users where id = 1 returning *')).toBe(false)
    })

    it('INSERT … RETURNING', () => {
      expect(isNonReturningDml("insert into users (name) values ('Alice') returning id")).toBe(
        false
      )
    })
  })

  describe('handles CTEs (WITH clauses)', () => {
    it('classifies WITH ... UPDATE without RETURNING as non-returning DML', () => {
      expect(
        isNonReturningDml(`
          WITH regional_sales AS (
            SELECT region, SUM(amount) AS total_sales
            FROM orders
            GROUP BY region
          )
          UPDATE orders
          SET discount = 0.1
          WHERE region IN (SELECT region FROM regional_sales WHERE total_sales > 1000)
        `)
      ).toBe(true)
    })

    it('classifies WITH ... UPDATE with RETURNING as returning', () => {
      expect(
        isNonReturningDml(`
          WITH cte AS (SELECT id FROM users)
          UPDATE profile SET active = true WHERE user_id IN (SELECT id FROM cte)
          RETURNING user_id
        `)
      ).toBe(false)
    })

    it('classifies WITH ... DELETE without RETURNING as non-returning DML', () => {
      expect(
        isNonReturningDml(`
          WITH old_records AS (
            SELECT id FROM logs WHERE created_at < NOW() - INTERVAL '30 days'
          )
          DELETE FROM logs WHERE id IN (SELECT id FROM old_records)
        `)
      ).toBe(true)
    })

    it('classifies WITH ... DELETE with RETURNING as returning', () => {
      expect(
        isNonReturningDml(`
          WITH old_records AS (
            SELECT id FROM logs WHERE created_at < NOW() - INTERVAL '30 days'
          )
          DELETE FROM logs WHERE id IN (SELECT id FROM old_records)
          RETURNING id
        `)
      ).toBe(false)
    })

    it('classifies WITH ... INSERT without RETURNING as non-returning DML', () => {
      expect(
        isNonReturningDml(`
          WITH new_data AS (
            SELECT 1 AS a, 2 AS b
          )
          INSERT INTO target (a, b) SELECT a, b FROM new_data
        `)
      ).toBe(true)
    })

    it('classifies WITH ... INSERT with RETURNING as returning', () => {
      expect(
        isNonReturningDml(`
          WITH new_data AS (
            SELECT 1 AS a, 2 AS b
          )
          INSERT INTO target (a, b) SELECT a, b FROM new_data
          RETURNING *
        `)
      ).toBe(false)
    })

    it('classifies WITH ... SELECT as returning (not non-returning DML)', () => {
      expect(
        isNonReturningDml(`
          WITH data AS (
            SELECT id, name FROM users
          )
          SELECT * FROM data
        `)
      ).toBe(false)
    })

    it('handles WITH RECURSIVE', () => {
      expect(
        isNonReturningDml(`
          WITH RECURSIVE subordinates AS (
            SELECT employee_id, manager_id FROM employees WHERE employee_id = 1
            UNION ALL
            SELECT e.employee_id, e.manager_id FROM employees e
            JOIN subordinates s ON e.manager_id = s.employee_id
          )
          UPDATE employees SET reviewed = true WHERE employee_id IN (SELECT employee_id FROM subordinates)
        `)
      ).toBe(true)
    })

    it('classifies data-modifying CTE followed by non-returning main DML correctly', () => {
      expect(
        isNonReturningDml(`
          WITH archived AS (
            DELETE FROM logs WHERE created_at < NOW() - INTERVAL '30 days'
            RETURNING *
          )
          INSERT INTO logs_archive SELECT * FROM archived
        `)
      ).toBe(true)
    })

    it('classifies data-modifying CTE followed by SELECT as returning', () => {
      expect(
        isNonReturningDml(`
          WITH deleted AS (
            DELETE FROM logs WHERE created_at < NOW() - INTERVAL '30 days'
            RETURNING *
          )
          SELECT count(*) FROM deleted
        `)
      ).toBe(false)
    })

    it('handles CTEs with column aliases', () => {
      expect(
        isNonReturningDml(`
          WITH cte(col1, col2) AS (
            SELECT 1, 2
          )
          UPDATE target SET a = 1
        `)
      ).toBe(true)
    })
  })

  describe('handles string literals, quoted identifiers, and comments safely', () => {
    it('preserves RETURNING clause when -- is inside a string literal', () => {
      expect(isNonReturningDml("UPDATE t SET note = '--' RETURNING id")).toBe(false)
    })

    it('preserves RETURNING clause when /* */ is inside a string literal', () => {
      expect(isNonReturningDml("UPDATE t SET note = '/* comment */' RETURNING id")).toBe(false)
    })

    it('does not treat returning inside a string literal as a RETURNING clause', () => {
      expect(isNonReturningDml("UPDATE t SET note = 'returning this tomorrow'")).toBe(true)
    })

    it('does not treat returning inside a quoted identifier as a RETURNING clause', () => {
      expect(isNonReturningDml('UPDATE "returning" SET id = 1')).toBe(true)
    })

    it('does not treat returning inside a dollar-quoted body as a RETURNING clause', () => {
      expect(isNonReturningDml('UPDATE t SET note = $$ returning $$ WHERE id = 1')).toBe(true)
    })

    it('does not treat returning inside a tagged dollar-quoted body as a RETURNING clause', () => {
      expect(isNonReturningDml('UPDATE t SET note = $tag$ returning $tag$ WHERE id = 1')).toBe(true)
    })

    it('handles nested block comments', () => {
      expect(isNonReturningDml('/* outer /* inner */ */ UPDATE users SET id = 1')).toBe(true)
    })

    it('respects word boundaries so function names starting with DML keywords do not match', () => {
      expect(isNonReturningDml('update_stats()')).toBe(false)
      expect(isNonReturningDml('insert_audit_log()')).toBe(false)
      expect(isNonReturningDml('delete_old_records()')).toBe(false)
    })

    it('does not treat an identifier suffix like nonreturning as a RETURNING clause', () => {
      expect(isNonReturningDml('UPDATE jobs SET nonreturning = true')).toBe(true)
    })

    it('treats backslashes as literal in standard-conforming ordinary strings', () => {
      expect(isNonReturningDml("UPDATE files SET path = 'C:\\' RETURNING id")).toBe(false)
      expect(isNonReturningDml("UPDATE files SET path = 'C:\\'")).toBe(true)
    })

    it('handles escaped quotes in E-prefixed escape strings', () => {
      expect(isNonReturningDml("UPDATE t SET x = E'a\\'b' RETURNING id")).toBe(false)
      expect(isNonReturningDml("UPDATE t SET x = E'a\\'b'")).toBe(true)
    })
  })

  describe('returns false for non-DML statements', () => {
    it('plain SELECT', () => {
      expect(isNonReturningDml('select * from users')).toBe(false)
    })

    it('CREATE TABLE', () => {
      expect(isNonReturningDml('create table foo (id int)')).toBe(false)
    })

    it('ALTER TABLE', () => {
      expect(isNonReturningDml('alter table foo add column bar text')).toBe(false)
    })

    it('DROP TABLE', () => {
      expect(isNonReturningDml('drop table foo')).toBe(false)
    })

    it('empty string', () => {
      expect(isNonReturningDml('')).toBe(false)
    })

    it('only whitespace', () => {
      expect(isNonReturningDml('   \n\t  ')).toBe(false)
    })
  })
})
