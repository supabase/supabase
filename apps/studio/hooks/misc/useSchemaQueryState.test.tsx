import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'

import { SchemaFallbackProvider, useQuerySchemaState } from './useSchemaQueryState'
import { searchString } from '@/lib/search-params'
import { createTestRouter, customRender, customRenderHook } from '@/tests/lib/custom-render'

const SCHEMA_SEARCH = z.object({
  schema: searchString(),
})

const createProjectEditorRouter = (initialUrl: string) => {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
  })
  const editorRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'editor',
    validateSearch: SCHEMA_SEARCH,
  })
  const tableRoute = createRoute({
    getParentRoute: () => editorRoute,
    path: '$id',
  })
  return createTestRouter(
    initialUrl,
    rootRoute.addChildren([projectRoute.addChildren([editorRoute.addChildren([tableRoute])])])
  )
}

afterEach(() => {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'))
  localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-2'))
})

describe('useQuerySchemaState', () => {
  it('writes ?schema=public explicitly with replace semantics and preserves hash', async () => {
    const router = createProjectEditorRouter('/project/proj-1/editor/42?schema=auth#row-1')
    const initialHistoryLength = router.history.length

    const { result } = customRenderHook(() => useQuerySchemaState(), { router })

    expect(result.current.selectedSchema).toBe('auth')

    await act(async () => {
      result.current.setSelectedSchema('public')
    })

    await waitFor(() => {
      expect(result.current.selectedSchema).toBe('public')
      expect(router.state.location.href).toBe('/project/proj-1/editor/42?schema=public#row-1')
    })
    expect(router.history.length).toBe(initialHistoryLength)
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'))).toBe('public')
  })

  it('prefers explicit ?schema= URL param over localStorage and syncs localStorage', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'billing')
    const router = createProjectEditorRouter('/project/proj-1/editor?schema=auth')

    const { result } = customRenderHook(() => useQuerySchemaState(), { router })

    expect(result.current.selectedSchema).toBe('auth')
    await waitFor(() => {
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'))).toBe('auth')
    })
  })

  it('falls back to localStorage per project ref when ?schema= is absent and caches initial default', () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'billing')
    const routerWithSaved = createProjectEditorRouter('/project/proj-1/editor')
    const { result, rerender } = customRenderHook(() => useQuerySchemaState(), {
      router: routerWithSaved,
    })

    expect(result.current.selectedSchema).toBe('billing')

    // Another tab updating localStorage must not shift this tab's cached default schema.
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'other_tab')
    rerender()
    expect(result.current.selectedSchema).toBe('billing')

    // Projects with no saved schema default to `public`.
    const routerFresh = createProjectEditorRouter('/project/proj-2/editor')
    const { result: freshResult } = customRenderHook(() => useQuerySchemaState(), {
      router: routerFresh,
    })
    expect(freshResult.current.selectedSchema).toBe('public')
  })

  it('keeps the mount-time fallback when ?schema= transitions from explicit to undefined after another tab updates localStorage', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'auth')
    const router = createProjectEditorRouter('/project/proj-1/editor')
    const { result } = customRenderHook(() => useQuerySchemaState(), { router })

    expect(result.current.selectedSchema).toBe('auth')

    // Explicitly selecting `public` overrides the mount-time fallback and updates localStorage.
    await act(async () => {
      result.current.setSelectedSchema('public')
    })

    await waitFor(() => {
      expect(result.current.selectedSchema).toBe('public')
      expect(router.state.location.href).toBe('/project/proj-1/editor?schema=public')
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'))).toBe('public')
    })

    // Simulate another browser tab changing localStorage, then browser Back dropping `?schema=`.
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'other_tab')
    await act(async () => {
      await router.navigate({ href: '/project/proj-1/editor', replace: true })
    })

    await waitFor(() => {
      expect(router.state.location.search).toEqual({})
    })
    expect(result.current.selectedSchema).toBe('auth')
  })

  it('drops schema writes while a pathname redirect is in flight', async () => {
    let resolveLoader!: () => void
    const loaderGate = new Promise<void>((resolve) => {
      resolveLoader = resolve
    })

    const rootRoute = createRootRoute()
    const projectRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: 'project/$ref',
    })
    const editorRoute = createRoute({
      getParentRoute: () => projectRoute,
      path: 'editor',
      validateSearch: SCHEMA_SEARCH,
    })
    const tableRoute = createRoute({
      getParentRoute: () => editorRoute,
      path: '$id',
      loader: () => loaderGate,
    })

    const router = createTestRouter(
      '/project/proj-1/editor',
      rootRoute.addChildren([projectRoute.addChildren([editorRoute.addChildren([tableRoute])])])
    )
    const { result } = customRenderHook(() => useQuerySchemaState(), { router })

    let pendingNav!: Promise<void>
    await act(async () => {
      pendingNav = router.navigate({
        to: '/project/$ref/editor/$id',
        params: { ref: 'proj-1', id: '42' },
        search: { schema: 'public' } as never,
      })
      // Departing route attempts to write `?schema=auth` while the redirect is in flight.
      result.current.setSelectedSchema('auth')
    })

    resolveLoader()
    await act(async () => {
      await pendingNav
    })

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/proj-1/editor/42')
      expect(router.state.location.search).toEqual({ schema: 'public' })
    })
  })

  it('does not re-render consumers when unrelated search params change', async () => {
    let renderCount = 0
    const router = createProjectEditorRouter('/project/proj-1/editor/42?schema=public')

    customRenderHook(
      () => {
        renderCount++
        return useQuerySchemaState()
      },
      { router }
    )

    const rendersAfterMount = renderCount
    await act(() =>
      router.navigate({
        href: '/project/proj-1/editor/42?schema=public&view=definition',
        replace: true,
      })
    )
    expect(renderCount).toBe(rendersAfterMount)
  })

  it('shares one fallback snapshot across staggered mounts under SchemaFallbackProvider', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'public')
    const router = createProjectEditorRouter('/project/proj-1/editor')

    const SchemaReader = ({ label }: { label: string }) => {
      const { selectedSchema } = useQuerySchemaState()
      return <div data-testid={label}>{selectedSchema}</div>
    }

    let showSecondConsumer!: () => void
    const StaggeredConsumers = () => {
      const [showB, setShowB] = useState(false)
      showSecondConsumer = () => setShowB(true)
      return (
        <SchemaFallbackProvider>
          <SchemaReader label="consumer-a" />
          {showB && <SchemaReader label="consumer-b" />}
        </SchemaFallbackProvider>
      )
    }

    customRender(<StaggeredConsumers />, { router })

    expect(screen.getByTestId('consumer-a')).toHaveTextContent('public')

    // Another browser tab writes to localStorage before Consumer B mounts.
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'other_tab')

    act(() => {
      showSecondConsumer()
    })

    expect(screen.getByTestId('consumer-a')).toHaveTextContent('public')
    expect(screen.getByTestId('consumer-b')).toHaveTextContent('public')
  })

  it('updates the shared SchemaFallbackProvider snapshot when switching project refs', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-1'), 'billing')
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('proj-2'), 'analytics')
    const router = createProjectEditorRouter('/project/proj-1/editor')

    let setSchema!: (nextSchema: string | null) => void
    const SchemaProbe = () => {
      const { selectedSchema, setSelectedSchema } = useQuerySchemaState()
      setSchema = setSelectedSchema
      return <div data-testid="selected-schema">{selectedSchema}</div>
    }

    customRender(
      <SchemaFallbackProvider>
        <SchemaProbe />
      </SchemaFallbackProvider>,
      { router }
    )

    expect(screen.getByTestId('selected-schema')).toHaveTextContent('billing')

    await act(async () => {
      await router.navigate({ href: '/project/proj-2/editor' })
    })

    await waitFor(() => {
      expect(screen.getByTestId('selected-schema')).toHaveTextContent('analytics')
    })

    await act(async () => {
      setSchema('public')
    })

    await waitFor(() => {
      expect(screen.getByTestId('selected-schema')).toHaveTextContent('public')
      expect(router.state.location.href).toBe('/project/proj-2/editor?schema=public')
    })
  })
})
