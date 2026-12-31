import { expect } from '@playwright/test'

import { test } from '../utils/test.js'
import { toUrl } from '../utils/to-url.js'

const FUNCTION_SLUG = 'error-code-docs'

test.describe('Edge Functions', () => {
  test.beforeEach(async ({ page, ref }) => {
    await page.route(`**/api/v1/projects/${ref}/functions/${FUNCTION_SLUG}`, async (route) => {
      const timestamp = Date.now()
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          id: '00000000-0000-0000-0000-000000000000',
          slug: FUNCTION_SLUG,
          name: FUNCTION_SLUG,
          version: 1,
          status: 'ACTIVE',
          entrypoint_path: `supabase/functions/${FUNCTION_SLUG}/index.ts`,
          created_at: timestamp,
          updated_at: timestamp,
        }),
      })
    })
  })

  for (const key of ['Enter', 'Space']) {
    test(`opens the focused file with ${key}`, async ({ page, ref }) => {
      const entrypoint = "import './message.ts'"
      const message = "Deno.serve(() => new Response('Hello'))"
      await page.route(
        `**/api/v1/projects/${ref}/functions/${FUNCTION_SLUG}/body`,
        async (route) => {
          const files = new FormData()
          files.append('file', new Blob([entrypoint]), 'index.ts')
          files.append('file', new Blob([message]), 'message.ts')
          const response = new Response(files)
          await route.fulfill({
            headers: Object.fromEntries(response.headers),
            body: Buffer.from(await response.arrayBuffer()),
          })
        }
      )

      await page.goto(toUrl(`/project/${ref}/functions/${FUNCTION_SLUG}/code`))
      const editor = page.locator('.view-lines')
      const second = page.getByRole('treeitem', { name: /message\.ts/ })
      await expect(editor, 'The entrypoint should be open').toHaveText(entrypoint)

      await page.getByRole('treeitem', { name: /index\.ts/ }).click()
      await page.keyboard.press('ArrowDown')
      await expect(second).toBeFocused()
      await expect(editor, 'Moving focus should leave index.ts open').toHaveText(entrypoint)

      await page.keyboard.press(key)
      await expect(editor, `${key} should open message.ts`).toHaveText(message)
      await expect(second).toBeFocused()
    })
  }

  test('links an sb-error-code response to its documentation', async ({ page, ref }) => {
    await page.route('**/api/edge-functions/test', async (route) => {
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          status: 401,
          headers: { 'sb-error-code': 'UNAUTHORIZED_INVALID_JWT_FORMAT' },
          body: '',
        }),
      })
    })

    await page.goto(toUrl(`/project/${ref}/functions/${FUNCTION_SLUG}`))
    await page.getByRole('button', { name: 'Test', exact: true }).click()

    const testResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/edge-functions/test') &&
        response.request().method() === 'POST'
    )
    await page.getByRole('button', { name: 'Send Request' }).click()
    expect(
      (await testResponse).ok(),
      'Studio proxy should return a successful response envelope'
    ).toBeTruthy()

    await expect(
      page.getByRole('link', {
        name: 'View documentation for UNAUTHORIZED_INVALID_JWT_FORMAT (opens in new tab)',
      }),
      'Error response should link to its documentation section'
    ).toHaveAttribute(
      'href',
      'https://supabase.com/docs/guides/functions/error-codes#unauthorizedinvalidjwtformat'
    )
  })
})
