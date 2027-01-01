import { safeSql } from '@supabase/pg-meta'
import { describe, expect, it } from 'vitest'

import {
  generateTriggerCreateSQL,
  getDatabaseFunctionsHref,
  type PostgresTrigger,
} from './TriggerList.utils'
import { formatSql } from '@/lib/formatSql'

const makeTrigger = (overrides: Partial<PostgresTrigger> = {}) =>
  ({
    id: 1,
    table_id: 1,
    enabled_mode: 'ORIGIN',
    name: 'on_insert',
    schema: 'public',
    table: 'orders',
    activation: 'AFTER',
    orientation: 'ROW',
    events: [safeSql`INSERT`],
    condition: null,
    function_schema: 'public',
    function_name: 'notify',
    function_args: [],
    ...overrides,
  }) as PostgresTrigger

const expectSql = (actual: string, expected: string) =>
  expect(formatSql(actual)).toBe(formatSql(expected))

describe('TriggerList.utils: generateTriggerCreateSQL', () => {
  it('quotes each saved argument as a string literal', () => {
    expectSql(
      generateTriggerCreateSQL(
        makeTrigger({ function_args: ['a b', "it's", 'https://x.io/h?a=1'] })
      ),
      `DROP TRIGGER IF EXISTS on_insert ON public.orders;
       CREATE TRIGGER on_insert AFTER INSERT ON public.orders FOR EACH ROW
       EXECUTE FUNCTION public.notify('a b', 'it''s', 'https://x.io/h?a=1');`
    )
  })

  it('keeps an argument that looks like SQL inside one literal', () => {
    expectSql(
      generateTriggerCreateSQL(makeTrigger({ function_args: ['x); drop table t; --'] })),
      `DROP TRIGGER IF EXISTS on_insert ON public.orders;
       CREATE TRIGGER on_insert AFTER INSERT ON public.orders FOR EACH ROW
       EXECUTE FUNCTION public.notify('x); drop table t; --');`
    )
  })

  it('writes non-ASCII characters and backslashes as they are', () => {
    expectSql(
      generateTriggerCreateSQL(makeTrigger({ function_args: ['café', 'a\\b'] })),
      `DROP TRIGGER IF EXISTS on_insert ON public.orders;
       CREATE TRIGGER on_insert AFTER INSERT ON public.orders FOR EACH ROW
       EXECUTE FUNCTION public.notify('café', E'a\\\\b');`
    )
  })

  it('writes empty parentheses when there are no arguments', () => {
    expectSql(
      generateTriggerCreateSQL(
        makeTrigger({
          events: [safeSql`INSERT`, safeSql`UPDATE`],
          condition: safeSql`(new.total > 0)`,
        })
      ),
      `DROP TRIGGER IF EXISTS on_insert ON public.orders;
       CREATE TRIGGER on_insert AFTER INSERT OR UPDATE ON public.orders FOR EACH ROW
       WHEN ((new.total > 0))
       EXECUTE FUNCTION public.notify();`
    )
  })
})

describe('TriggerList.utils: getDatabaseFunctionsHref', () => {
  it('builds the functions href with plain values', () => {
    expect(getDatabaseFunctionsHref('abc', 'public', 'do_thing')).toBe(
      '/project/abc/database/functions?search=do_thing&schema=public'
    )
  })

  it('encodes special characters in both name and schema', () => {
    const href = getDatabaseFunctionsHref('abc', 'a&b=c', 'd e+f')
    const parsed = new URL(href, 'http://example.com')
    expect(parsed.searchParams.get('schema')).toBe('a&b=c')
    expect(parsed.searchParams.get('search')).toBe('d e+f')
  })

  it('falls back to empty strings for undefined inputs', () => {
    expect(getDatabaseFunctionsHref(undefined, undefined, undefined)).toBe(
      '/project//database/functions?search=&schema='
    )
  })
})
