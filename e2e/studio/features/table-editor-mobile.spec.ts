import { expect } from '@playwright/test'

import { createTable, dropTable } from '../utils/db/index.js'
import { test, withSetupCleanup } from '../utils/test.js'
import { toUrl } from '../utils/to-url.js'

const tableName = 'pw_mobile_table_navigation'

test.beforeEach(async () => {
  await dropTable(tableName)
})

test('can open an existing table from the mobile project menu', async ({ page, ref }) => {
  const value = 'Mobile navigation row'

  await using _ = await withSetupCleanup(
    () => createTable(tableName, 'name', [{ name: value }]),
    () => dropTable(tableName)
  )

  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto(toUrl(`/project/${ref}/editor?schema=public`))
  await page.getByRole('button', { name: 'Open menu', exact: true }).click()

  const menu = page.getByRole('dialog', { name: 'Project menu' })
  const table = menu.getByRole('button', { name: `View ${tableName}`, exact: true })
  await expect(table, 'Existing tables should be visible in the mobile menu').toBeVisible({
    timeout: 30000,
  })
  await table.click()

  await expect(menu, 'Selecting a table should close the mobile menu').not.toBeVisible({
    timeout: 30000,
  })
  await expect(
    page.getByRole('gridcell', { name: value, exact: true }),
    'The selected table should load its rows'
  ).toBeVisible({ timeout: 30000 })

  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(
    page.getByRole('button', { name: `View ${tableName}`, exact: true }),
    'The table should remain available in the desktop sidebar'
  ).toBeVisible({ timeout: 30000 })
})
