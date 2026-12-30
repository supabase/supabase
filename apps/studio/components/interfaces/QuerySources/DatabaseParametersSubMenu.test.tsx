import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from 'ui'
import { expect, it, vi } from 'vitest'

import { DatabaseParametersSubMenu } from './DatabaseParametersSubMenu'
import type { Database } from '@/data/read-replicas/replicas-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

const database = (identifier: string, inserted_at: string): Database => ({
  identifier,
  inserted_at,
  cloud_provider: 'AWS',
  connectionString: null,
  connection_string_read_only: null,
  db_host: 'db.example.com',
  db_name: 'postgres',
  db_port: 5432,
  db_user: 'postgres',
  region: 'us-east-1',
  restUrl: 'https://example.com',
  size: null,
  status: 'ACTIVE_HEALTHY',
})

it('lists the primary first and read replicas from oldest to newest', async () => {
  mockProjectGrantContext({ ref: 'default' })
  mswServer.use(
    http.get('*/api/enabled-features-overrides', () =>
      HttpResponse.json<{ disabled_features: string[] }>({ disabled_features: [] })
    )
  )
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/databases',
    response: [
      database('replica-newer', '2026-02-01T00:00:00Z'),
      database('replica-older', '2026-01-01T00:00:00Z'),
      database('default', '2026-03-01T00:00:00Z'),
    ],
  })

  customRender(
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DatabaseParametersSubMenu onIdentifierChange={vi.fn()} />
      </DropdownMenuContent>
    </DropdownMenu>
  )

  await userEvent.hover(await screen.findByText('Database'))
  await screen.findByRole('menuitem', { name: /Read replica.*older/ })
  const choices = screen.getAllByRole('menuitem', { name: /^(Primary database|Read replica)/ })
  expect(choices[0]).toHaveAccessibleName('Primary database')
  expect(choices[1]).toHaveAccessibleName(/Read replica.*older/)
  expect(choices[2]).toHaveAccessibleName(/Read replica.*newer/)
})
