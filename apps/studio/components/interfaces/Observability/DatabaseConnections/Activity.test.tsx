import { QueryClient } from '@tanstack/react-query'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Activity } from './Activity'
import { databaseRoleKeys } from '@/data/database-roles/keys'
import type { DatabaseActivity } from '@/data/database/activity-query'
import { databaseKeys } from '@/data/database/keys'
import { projectKeys } from '@/data/projects/keys'
import { Route as ConnectionsRoute } from '@/routes/project/$ref/observability/connections'
import { customRender } from '@/tests/lib/custom-render'

const blocker: DatabaseActivity = {
  pid: 101,
  role_name: 'postgres',
  application_name: 'psql',
  blocked_by: [],
  query: "UPDATE orders SET status = 'paid' WHERE id = 1",
  backend_start: '2026-01-01T00:00:00Z',
  query_start: null,
  transaction_start: null,
  state_change: null,
  state: 'idle in transaction',
  wait_event_type: null,
  wait_event: null,
}

test.each([
  ['State', 'Idle in transaction', 'Active'],
  ['Roles', 'postgres', 'authenticated'],
  ['Application', 'psql', 'api'],
])('counts only root blockers in the %s menu', async (menu, root, waiting) => {
  const user = userEvent.setup()
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), { ref: 'default' })
  queryClient.setQueryData(databaseRoleKeys.databaseRoles('default'), [
    { name: 'postgres' },
    { name: 'authenticated' },
  ])
  queryClient.setQueryData<DatabaseActivity[]>(databaseKeys.databaseActivity('default'), [
    blocker,
    { ...blocker, pid: 102, query: 'SELECT 1' },
    {
      ...blocker,
      pid: 103,
      blocked_by: [blocker.pid],
      state: 'active',
      role_name: 'authenticated',
      application_name: 'api',
    },
  ])
  customRender(<Activity />, {
    queryClient,
    routeId: '/project/$ref/observability/connections',
    initialUrl: '/project/default/observability/connections?view=blockers',
    searchValidator: ConnectionsRoute.options.validateSearch,
    searchMiddlewares: ConnectionsRoute.options.search?.middlewares,
  })

  await user.click(await screen.findByRole('button', { name: new RegExp('^' + menu) }))
  const list = within(await screen.findByRole('listbox'))
  expect(list.getByRole('option', { name: `${root} 1` })).toBeVisible()
  expect(list.getByRole('option', { name: waiting })).toBeVisible()
})
