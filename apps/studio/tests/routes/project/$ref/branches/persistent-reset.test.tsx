import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import type { components } from '@/data/api'
import { FGA_PERMISSIONS } from '@/hooks/misc/useCheckPermissionsV2'
import { Route } from '@/routes/project/$ref/branches/index'
import {
  BRANCH_TEST_SCOPE,
  createTestBranch,
  mockBranchProject,
  mockParentProjectPermissions,
} from '@/tests/lib/branch-test-utils'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { renderRoute } from '@/tests/lib/route-render'

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
    useIsLoggedIn: () => true,
  }
})

vi.mock('@/lib/constants', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/constants')>()
  return { ...actual, IS_PLATFORM: true }
})

const MAIN_BRANCH = createTestBranch({
  id: 'main-branch-id',
  name: 'main',
  is_default: true,
  parent_project_ref: BRANCH_TEST_SCOPE.parentRef,
  project_ref: BRANCH_TEST_SCOPE.parentRef,
})
const PERSISTENT_BRANCH = createTestBranch({
  id: 'persistent-branch-id',
  name: 'staging',
  persistent: true,
  parent_project_ref: BRANCH_TEST_SCOPE.parentRef,
  project_ref: 'persistent-branch-ref',
})
const PREVIEW_BRANCH = createTestBranch({
  id: 'preview-branch-id',
  name: 'feature-x',
  parent_project_ref: BRANCH_TEST_SCOPE.parentRef,
  project_ref: BRANCH_TEST_SCOPE.branchRef,
})

const BRANCH_DETAIL: components['schemas']['BranchDetailResponse_Output'] = {
  ref: BRANCH_TEST_SCOPE.branchRef,
  postgres_version: '15.1.0',
  postgres_engine: '15',
  release_channel: 'ga',
  status: 'ACTIVE_HEALTHY',
  db_host: `db.${BRANCH_TEST_SCOPE.branchRef}.supabase.co`,
  db_port: 5432,
}

function mockEndpoints() {
  mockBranchProject()
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/branches',
    response: [MAIN_BRANCH, PERSISTENT_BRANCH, PREVIEW_BRANCH],
  })
  addAPIMock({
    method: 'get',
    path: '/platform/integrations/github/connections',
    response: { connections: [] },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/integrations/github/authorization',
    response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
  })
  addAPIMock({
    method: 'get',
    path: '/v1/branches/:branch_id_or_ref',
    response: BRANCH_DETAIL,
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/entitlements',
    response: { entitlements: [] },
  })
}

const renderPage = () =>
  renderRoute(Route, {
    routeId: '/project/$ref/branches/',
    url: `/project/${BRANCH_TEST_SCOPE.branchRef}/branches`,
    profileContext: createMockProfileContext(),
  })

async function openMenuFor(branchName: string) {
  const row = (await screen.findByText(branchName)).closest('div[role], li, div') as HTMLElement
  const trigger = within(row.parentElement as HTMLElement).getByRole('button', {
    name: 'More branch actions',
  })
  await userEvent.click(trigger)
  return screen.findByRole('menu')
}

describe('Reset action on branch menus', () => {
  test('persistent branch menu has no Reset item and says why', async () => {
    mockEndpoints()
    mockParentProjectPermissions([FGA_PERMISSIONS.PROJECT.BRANCHING_DEVELOPMENT_READ])

    await renderPage()
    const menu = await openMenuFor('staging')

    await waitFor(() =>
      expect(within(menu).getByText('Persistent branches cannot be reset')).toBeInTheDocument()
    )
    expect(within(menu).queryByText('Reset branch')).not.toBeInTheDocument()
  })

  test('preview branch menu still has the Reset item and no persistent label', async () => {
    mockEndpoints()
    mockParentProjectPermissions([FGA_PERMISSIONS.PROJECT.BRANCHING_DEVELOPMENT_READ])

    await renderPage()
    const menu = await openMenuFor('feature-x')

    expect(within(menu).getByText('Reset branch')).toBeInTheDocument()
    expect(within(menu).queryByText('Persistent branches cannot be reset')).not.toBeInTheDocument()
  })
})
