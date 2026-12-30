import { describe, expect, it } from 'vitest'

import { isSqlStatement } from './ExplorerHomeTab.utils'

describe('isSqlStatement', () => {
  it.each([
    'select * from profiles',
    'SELECT id FROM profiles WHERE id = 1;',
    "insert into logs (msg) values ('hi')",
    'update profiles set name = null',
    'delete from profiles where id = 1',
    'with recent as (select 1) select * from recent',
    'WITH totals (city, amount) AS (VALUES (1, 2)) SELECT * FROM totals',
    'WITH t (x) AS MATERIALIZED (SELECT 1) SELECT * FROM t',
    'with totals(city, amount) as not materialized (values (1, 2)) select * from totals',
    'with recursive numbers(n) as (values (1) union all select n + 1 from numbers where n < 3) select * from numbers',
    '  \n  select 1',
    '-- get everyone\nselect * from profiles',
    'create table users (id serial primary key)',
    'CREATE OR REPLACE FUNCTION foo() RETURNS void AS $$ BEGIN END; $$ LANGUAGE plpgsql',
    'create policy my_policy on profiles for select using (true)',
    'show search_path',
    'SHOW ALL;',
    'set search_path to public',
    "SET TIME ZONE 'UTC'",
    'select * from a;\n\nselect * from b;',
  ])('returns true for %s', (message) => {
    expect(isSqlStatement(message)).toBe(true)
  })

  it.each([
    '',
    '   ',
    'How do I add a new column to my table?',
    'What indexes exist on my users table?',
    'Explain how RLS works',
    'Can you help me select the right plan for my project?',
    'Create a new table for storing user profiles',
    'Show me my tables',
    'Set up RLS on my users table',
    'With my current schema, what tables should I add?',
    'With totals (city, amount) as materialized values, how can I group these rows?',
    'With totals (city, amount) as context, how do I group these rows?',
    'select * from colors;\n\nhelp me figure out what is wrong with this',
  ])('returns false for %s', (message) => {
    expect(isSqlStatement(message)).toBe(false)
  })
})
