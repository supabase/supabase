import { act, cleanup, screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, test } from 'vitest'

import { AdvisorPanel } from './AdvisorPanel'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import type { Lint } from '@/data/lint/lint-query'
import type { ProjectsInfiniteData } from '@/data/projects/projects-infinite-query'
import { advisorState } from '@/state/advisor-state'
import { sidebarManagerState } from '@/state/sidebar-manager-state'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const unavailable = () =>
  HttpResponse.json<APIErrorBody>({ message: 'Service unavailable' }, { status: 503 })

beforeEach(() => {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'get',
    path: '/platform/projects',
    response: () =>
      HttpResponse.json<ProjectsInfiniteData>({
        projects: [],
        pagination: { count: 0, limit: 100, offset: 0 },
      }),
  })
  sidebarManagerState.registerSidebar(SIDEBAR_KEYS.ADVISOR_PANEL, () => null)
  sidebarManagerState.openSidebar(SIDEBAR_KEYS.ADVISOR_PANEL)
  advisorState.setCategoryFilters(['performance'])
})

afterEach(() => {
  cleanup()
  sidebarManagerState.unregisterSidebar(SIDEBAR_KEYS.ADVISOR_PANEL)
  advisorState.reset()
})

test('keeps Performance visible while hidden Messages load or fail', async () => {
  const notifications = Promise.withResolvers<void>()
  addAPIMock({
    method: 'get',
    path: '/platform/notifications',
    response: async () => {
      await notifications.promise
      return unavailable()
    },
  })
  const finding: Lint = {
    name: 'unindexed_foreign_keys',
    title: 'Unindexed foreign keys',
    level: 'WARN',
    facing: 'EXTERNAL',
    categories: ['PERFORMANCE'],
    description: 'A foreign key has no covering index.',
    detail: 'The orders table has an unindexed foreign key.',
    remediation: 'https://example.com/fix',
    metadata: { type: 'table', schema: 'public', name: 'orders' },
    cache_key: 'orders-foreign-key',
  }
  addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [finding] })

  customRender(<AdvisorPanel />, { authContext: createMockAuthContext() })

  try {
    expect(await screen.findByText('Unindexed foreign keys')).toBeVisible()
  } finally {
    notifications.resolve()
  }

  act(() => advisorState.setCategoryFilters(['messages']))
  expect(await screen.findByText('Error loading advisories')).toBeVisible()
  act(() => advisorState.setCategoryFilters(['performance']))
  expect(await screen.findByText('Unindexed foreign keys')).toBeVisible()
})

test('clears a Performance error when switching to Messages', async () => {
  advisorState.setSeverityFilters([])
  addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: unavailable })
  addAPIMock({ method: 'get', path: '/platform/notifications', response: [] })

  customRender(<AdvisorPanel />, { authContext: createMockAuthContext() })

  expect(await screen.findByText('Error loading advisories')).toBeVisible()
  act(() => advisorState.setCategoryFilters(['messages']))
  expect(await screen.findByText('No messages')).toBeVisible()
})
