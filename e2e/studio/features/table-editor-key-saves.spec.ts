import { expect, Page } from '@playwright/test'

import { dropTable, query } from '../utils/db/index.js'
import { test, withSetupCleanup } from '../utils/test.js'
import { toUrl } from '../utils/to-url.js'
import { openTableContextMenu } from '../utils/table-helpers.js'
import { waitForApiResponseWithTimeout } from '../utils/wait-for-response-with-timeout.js'

type PrimaryKey = { constraint_oid: string; column_name: string }
type ForeignKey = {
  source_column: string
  target_table: string
  target_column: string
  delete_action: string
}

const getPrimaryKeys = (table: string) =>
  query<PrimaryKey>(
    `select c.oid::text as constraint_oid, a.attname as column_name
       from pg_constraint c
       join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
      where c.conrelid = 'public.${table}'::regclass and c.contype = 'p'`
  )

// `confdeltype` is a single-character code: a = no action, c = cascade
const getForeignKeys = (table: string) =>
  query<ForeignKey>(
    `select a.attname as source_column,
            rc.relname as target_table,
            ta.attname as target_column,
            c.confdeltype::text as delete_action
       from pg_constraint c
       join pg_class rc on rc.oid = c.confrelid
       join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
       join pg_attribute ta on ta.attrelid = c.confrelid and ta.attnum = c.confkey[1]
      where c.conrelid = 'public.${table}'::regclass and c.contype = 'f'`
  )

const openEditTablePanel = async (page: Page, ref: string, table: string) => {
  await page.goto(toUrl(`/project/${ref}/editor?schema=public`))
  await page.getByRole('button', { name: `View ${table}`, exact: true }).click()
  await page.waitForURL(/\/editor\/\d+\?schema=public$/)
  await openTableContextMenu(page, table)
  await page.getByRole('menuitem', { name: 'Edit table' }).click()
  await expect(page.getByTestId('table-editor-side-panel')).toBeVisible()
}

// Edit-table rows are positional: asserting the current value first keeps the
// index honest if the column order in the fixtures ever changes.
const renameColumn = async (page: Page, index: number, from: string, to: string) => {
  const input = page.getByRole('textbox', { name: 'Column name' }).nth(index)
  await expect(input, `column ${index} should be ${from}`).toHaveValue(from)
  await input.fill(to)
}

const saveTable = async (page: Page) => {
  const savePromise = waitForApiResponseWithTimeout(
    page,
    (response) => response.url().includes('query?key=table-update'),
    30000
  )
  await page.getByRole('button', { name: 'Save' }).first().click()
  await savePromise
  await expect(
    page.getByTestId('table-editor-side-panel'),
    'the side panel closes only when the whole save succeeds'
  ).not.toBeVisible({ timeout: 30000 })
}

// Opens the existing foreign key from the table panel and switches its
// delete action to Cascade. A renamed source column is no longer a valid
// selection in the picker (it lists the pending column names), so the caller
// passes the new name to select it again; Save stays disabled otherwise.
const setForeignKeyDeleteActionToCascade = async (
  page: Page,
  renamedSource?: { table: string; column: string }
) => {
  await page.getByRole('heading', { name: 'Foreign keys' }).scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Edit', exact: true }).click()

  if (renamedSource) {
    await page.getByRole('combobox', { name: `Column from public.${renamedSource.table}` }).click()
    await page.getByRole('option', { name: new RegExp(`^${renamedSource.column} `) }).click()
  }

  await page.getByRole('combobox', { name: 'Action if referenced row is removed' }).click()
  await page.getByRole('option', { name: 'Cascade' }).click()
  await page.getByRole('button', { name: 'Save' }).last().click()
  await expect(
    page.getByRole('banner', { name: /Manage foreign key relationships for/ })
  ).not.toBeVisible()
}

test.describe('Table editor key saves', () => {
  test('renaming a primary key column keeps the existing primary key', async ({ page, ref }) => {
    const runId = `${test.info().parallelIndex}_${test.info().repeatEachIndex}`
    const parent = `pw_pk_rename_parent_${runId}`
    const child = `pw_pk_rename_child_${runId}`

    await using _ = await withSetupCleanup(
      async () => {
        await query(`
          drop table if exists public.${child} cascade;
          drop table if exists public.${parent} cascade;

          create table public.${parent} (
            id bigint primary key,
            label text
          );

          create table public.${child} (
            id bigint primary key,
            parent_id bigint references public.${parent} (id)
          );
        `)
      },
      async () => {
        await dropTable(child)
        await dropTable(parent)
      }
    )

    const [before] = await getPrimaryKeys(parent)
    expect(before.column_name).toBe('id')

    await openEditTablePanel(page, ref, parent)
    await renameColumn(page, 0, 'id', 'parent_key')
    await saveTable(page)

    // The child's foreign key depends on the parent's primary key, so dropping
    // and re-adding it would either fail or silently rebuild the constraint.
    const after = await getPrimaryKeys(parent)
    expect(after, 'the primary key should survive a rename of its column').toEqual([
      { constraint_oid: before.constraint_oid, column_name: 'parent_key' },
    ])
    expect(await getForeignKeys(child)).toEqual([
      {
        source_column: 'parent_id',
        target_table: parent,
        target_column: 'parent_key',
        delete_action: 'a',
      },
    ])
  })

  test('editing a foreign key while renaming its source column keeps it on the renamed column', async ({
    page,
    ref,
  }) => {
    const runId = `${test.info().parallelIndex}_${test.info().repeatEachIndex}`
    const orgs = `pw_fk_rename_orgs_${runId}`
    const users = `pw_fk_rename_users_${runId}`

    await using _ = await withSetupCleanup(
      async () => {
        await query(`
          drop table if exists public.${users} cascade;
          drop table if exists public.${orgs} cascade;

          create table public.${orgs} (
            id bigint primary key
          );

          create table public.${users} (
            id bigint primary key,
            org_id bigint references public.${orgs} (id)
          );
        `)
      },
      async () => {
        await dropTable(users)
        await dropTable(orgs)
      }
    )

    await openEditTablePanel(page, ref, users)
    await renameColumn(page, 1, 'org_id', 'organization_id')
    await setForeignKeyDeleteActionToCascade(page, { table: users, column: 'organization_id' })
    await saveTable(page)

    expect(await getForeignKeys(users)).toEqual([
      {
        source_column: 'organization_id',
        target_table: orgs,
        target_column: 'id',
        delete_action: 'c',
      },
    ])
  })

  test('editing a self-referencing foreign key while renaming the referenced column keeps it intact', async ({
    page,
    ref,
  }) => {
    const runId = `${test.info().parallelIndex}_${test.info().repeatEachIndex}`
    const nodes = `pw_fk_self_ref_${runId}`

    await using _ = await withSetupCleanup(
      async () => {
        await query(`
          drop table if exists public.${nodes} cascade;

          create table public.${nodes} (
            id bigint primary key,
            parent_id bigint references public.${nodes} (id)
          );
        `)
      },
      async () => {
        await dropTable(nodes)
      }
    )

    await openEditTablePanel(page, ref, nodes)
    await renameColumn(page, 0, 'id', 'node_id')
    await setForeignKeyDeleteActionToCascade(page)
    await saveTable(page)

    expect(await getPrimaryKeys(nodes)).toEqual([
      expect.objectContaining({ column_name: 'node_id' }),
    ])
    expect(await getForeignKeys(nodes)).toEqual([
      {
        source_column: 'parent_id',
        target_table: nodes,
        target_column: 'node_id',
        delete_action: 'c',
      },
    ])
  })
})
