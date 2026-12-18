import { act } from '@testing-library/react'
import { expect, expectTypeOf, it } from 'vitest'

import { useIssueFilters } from './useIssueFilters'
import { Route as IssuesRoute } from '@/routes/project/$ref/issues'
import { customRenderHook } from '@/tests/lib/custom-render'

it('accepts only known issue filters and clears them together without changing the project search', async () => {
  const { result, router } = customRenderHook(useIssueFilters, {
    routeId: '/project/$ref/issues',
    initialUrl: '/project/default/issues?source=overview',
    searchValidator: IssuesRoute.options.validateSearch,
    searchMiddlewares: IssuesRoute.options.search?.middlewares,
  })

  const { setFilters } = result.current
  type Patch = Parameters<typeof setFilters>[0]
  expectTypeOf<{ severity: ['unknown'] }>().not.toExtend<Patch>()
  expectTypeOf<{ category: ['unknown'] }>().not.toExtend<Patch>()
  await act(() => setFilters({ severity: ['critical'], category: ['security'], q: 'accounts' }))
  expect(result.current.activeFilterCount).toBe(2)
  await act(() => setFilters({ severity: null }))
  expect(result.current.filters).toEqual({ severity: [], category: ['security'], q: 'accounts' })
  await act(async () => result.current.clearFilters())
  expect(router.state.location.href).toBe('/project/default/issues?source=overview')
})
