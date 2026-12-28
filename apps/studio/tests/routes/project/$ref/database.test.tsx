import { createRootRoute, createRoute, RouterProvider } from '@tanstack/react-router'
import { act, render, screen, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import type { PropsWithChildren } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { Route as DatabaseRoute } from '@/routes/project/$ref/database'
import { createTestRouter, CustomWrapper } from '@/tests/lib/custom-render'

vi.mock('@/components/layouts/DatabaseLayout/DatabaseLayout', () => ({
  DatabaseLayout: ({ children }: PropsWithChildren) => <>{children}</>,
}))

afterEach(() => {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))
})

describe('/project/$ref/database layout schema persistence', () => {
  it('preserves the selected schema when navigating between sibling database routes without ?schema=', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'public')

    let setTablesSchema!: (nextSchema: string | null) => void
    const TablesView = () => {
      const { selectedSchema, setSelectedSchema } = useQuerySchemaState()
      setTablesSchema = setSelectedSchema
      return <div data-testid="tables-schema">{selectedSchema}</div>
    }
    const FunctionsView = () => {
      const { selectedSchema } = useQuerySchemaState()
      return <div data-testid="functions-schema">{selectedSchema}</div>
    }

    const rootRoute = createRootRoute()
    const projectRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: 'project/$ref',
    })
    Object.assign(DatabaseRoute.options, {
      getParentRoute: () => projectRoute,
      path: 'database',
    })
    const tablesRoute = createRoute({
      getParentRoute: () => DatabaseRoute,
      path: 'tables',
      component: TablesView,
    })
    const functionsRoute = createRoute({
      getParentRoute: () => DatabaseRoute,
      path: 'functions',
      component: FunctionsView,
    })
    DatabaseRoute.addChildren([tablesRoute, functionsRoute])

    const router = createTestRouter(
      '/project/default/database/tables',
      rootRoute.addChildren([projectRoute.addChildren([DatabaseRoute])])
    )
    await act(() => router.load())

    render(<RouterProvider router={router} />, {
      wrapper: ({ children }) => (
        <CustomWrapper router={router} renderRouter={false}>
          {children}
        </CustomWrapper>
      ),
    })

    expect(await screen.findByTestId('tables-schema')).toHaveTextContent('public')

    await act(async () => {
      setTablesSchema('billing')
    })

    await waitFor(() => {
      expect(screen.getByTestId('tables-schema')).toHaveTextContent('billing')
      expect(router.state.location.href).toBe('/project/default/database/tables?schema=billing')
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))).toBe(
        'billing'
      )
    })

    await act(async () => {
      await router.navigate({ href: '/project/default/database/functions' })
    })

    await waitFor(() => {
      expect(screen.queryByTestId('tables-schema')).not.toBeInTheDocument()
      expect(screen.getByTestId('functions-schema')).toHaveTextContent('billing')
      expect(router.state.location.href).toBe('/project/default/database/functions')
    })
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))).toBe('billing')
  })
})
