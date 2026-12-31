import { screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { Migrations } from './Migrations'
import type { DatabaseMigration } from '@/data/database/migrations-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

test('offers migration SQL only for versions with recorded statements', async () => {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: () =>
      HttpResponse.json<DatabaseMigration[]>([
        { version: '20240101000000' },
        { version: '20240201000000', statements: [] },
        { version: '20240301000000', statements: ['select 1'] },
      ]),
  })

  customRender(<Migrations />)

  const viewSql = async (version: RegExp) => {
    const row = await screen.findByRole('row', { name: version })
    return within(row).getByRole('button', { name: 'View migration SQL' })
  }

  expect(await viewSql(/20240101000000/)).toBeAriaDisabled()
  expect(await viewSql(/20240201000000/)).toBeAriaDisabled()
  const available = await viewSql(/20240301000000/)
  expect(available).toBeEnabled()
  expect(available).not.toBeAriaDisabled()
})
