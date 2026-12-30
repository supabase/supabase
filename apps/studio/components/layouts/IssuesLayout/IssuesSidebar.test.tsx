import { createRootRoute, createRoute, useMatch } from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { IssuesSidebar } from './IssuesSidebar'
import type { Lint } from '@/data/lint/lint-query'
import { Route as IssuesRoute } from '@/routes/project/$ref/issues'
import { Route as IssuesIndexRoute } from '@/routes/project/$ref/issues/index'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

function createIssuesRouteTree() {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: 'project/$ref' })
  const issuesRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'issues',
    validateSearch: IssuesRoute.options.validateSearch,
    search: IssuesRoute.options.search,
  })
  const issuesIndexRoute = createRoute({
    getParentRoute: () => issuesRoute,
    path: '/',
    validateSearch: IssuesIndexRoute.options.validateSearch,
  })
  const issueDetailRoute = createRoute({ getParentRoute: () => issuesRoute, path: '$id' })
  return rootRoute.addChildren([
    projectRoute.addChildren([issuesRoute.addChildren([issuesIndexRoute, issueDetailRoute])]),
  ])
}

const lint: Lint = {
  name: 'rls_disabled_in_public',
  title: 'RLS disabled',
  level: 'ERROR',
  facing: 'EXTERNAL',
  categories: ['SECURITY'],
  description: 'Row level security is disabled',
  detail: 'Enable row level security on public.accounts',
  remediation: 'https://supabase.com/docs/guides/database/postgres/row-level-security',
  metadata: { type: 'table', schema: 'public', name: 'accounts' },
  cache_key: 'accounts-rls',
}

describe('IssuesSidebar', () => {
  it('searches, preserves filters in links, and clears an empty filtered list', async () => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [lint] })
    const user = userEvent.setup()
    const router = createTestRouter(
      '/project/default/issues?category=security',
      createIssuesRouteTree()
    )
    customRender(<IssuesSidebar />, { router })
    const link = await screen.findByRole('link', { name: /RLS disabled/i })
    expect(link).toHaveAttribute(
      'href',
      '/project/default/issues/rls_disabled_in_public?category=security'
    )
    const search = screen.getByRole('textbox', { name: 'Search issues' })
    await user.click(search)
    await user.paste('accounts')
    await waitFor(() =>
      expect(link).toHaveAttribute(
        'href',
        '/project/default/issues/rls_disabled_in_public?category=security&q=accounts'
      )
    )
    await user.keyboard('{Escape}')
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()
    await user.paste('missing table')
    expect(await screen.findByText('No issues match these filters')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByRole('link', { name: /RLS disabled/i })).toHaveAttribute(
      'href',
      '/project/default/issues/rls_disabled_in_public'
    )
    expect(search).toHaveValue('')
  })

  it('does not leak q from Logs Explorer onto bare /issues while preserving severity/category/q between issues', async () => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [lint] })
    const user = userEvent.setup()

    const rootRoute = createRootRoute()
    const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: 'project/$ref' })
    const issuesRoute = createRoute({
      getParentRoute: () => projectRoute,
      path: 'issues',
      validateSearch: IssuesRoute.options.validateSearch,
      search: IssuesRoute.options.search,
    })
    const issuesIndexRoute = createRoute({
      getParentRoute: () => issuesRoute,
      path: '/',
      validateSearch: IssuesIndexRoute.options.validateSearch,
    })
    const issueDetailRoute = createRoute({ getParentRoute: () => issuesRoute, path: '$id' })
    const logsExplorerRoute = createRoute({
      getParentRoute: () => projectRoute,
      path: 'logs/explorer',
    })
    const router = createTestRouter(
      '/project/default/logs/explorer?q=select+1',
      rootRoute.addChildren([
        projectRoute.addChildren([
          issuesRoute.addChildren([issuesIndexRoute, issueDetailRoute]),
          logsExplorerRoute,
        ]),
      ])
    )

    function ActiveRouteView() {
      const issuesMatch = useMatch({ from: '/project/$ref/issues', shouldThrow: false })
      return issuesMatch ? <IssuesSidebar /> : <div>Logs Explorer</div>
    }

    customRender(<ActiveRouteView />, { router })
    expect(screen.getByText('Logs Explorer')).toBeInTheDocument()

    await act(async () => {
      await router.navigate({
        to: '/project/$ref/issues',
        params: { ref: 'default' },
      })
    })
    await waitFor(() => {
      expect(router.state.location.href).toBe('/project/default/issues')
    })

    await act(async () => {
      await router.navigate({
        href: '/project/default/issues?severity=critical&category=security&q=accounts&preset=security',
      })
    })
    const link = await screen.findByRole('link', { name: /RLS disabled/i })
    expect(link).toHaveAttribute(
      'href',
      '/project/default/issues/rls_disabled_in_public?severity=critical&category=security&q=accounts'
    )
    await user.click(link)
    await waitFor(() => {
      expect(router.state.location.href).toBe(
        '/project/default/issues/rls_disabled_in_public?severity=critical&category=security&q=accounts'
      )
    })
  })
})
