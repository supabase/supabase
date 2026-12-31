import { act, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { useConnectSheetParams } from '../useConnectSheetParams'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { Route as ProjectRoute } from '@/routes/project/$ref'
import { customRenderHook } from '@/tests/lib/custom-render'

const { useSetQueryState } = createQueryHooks('/project/$ref')
const connectSearchSchema = ProjectRoute.options.validateSearch

describe('useConnectSheetParams', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  test('keeps a stable params reference across unrelated search updates', async () => {
    const { result, router } = customRenderHook(
      () => ({
        connect: useConnectSheetParams(),
        setSource: useSetQueryState('source'),
      }),
      {
        initialUrl:
          '/project/default?showConnect=true&connectTab=frameworks&framework=nextjs&using=pages',
        searchValidator: connectSearchSchema,
      }
    )

    const initialParams = result.current.connect.params
    expect(initialParams).toEqual({
      connectTab: 'frameworks',
      framework: 'nextjs',
      using: 'pages',
      method: null,
      type: null,
      mcpClient: null,
      warehouseQueryEngine: null,
    })

    await act(() => result.current.setSource('header'))

    await waitFor(() => {
      expect(router.state.location.searchStr).toContain('source=header')
    })
    expect(result.current.connect.params).toBe(initialParams)
  })

  test('mirrors setConnectParams to URL and localStorage, while setQueryParams only touches URL', async () => {
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl: '/project/default?showConnect=true&connectTab=framework&framework=nextjs',
      searchValidator: connectSearchSchema,
    })

    act(() => {
      result.current.setConnectParams({
        connectTab: 'orm',
        framework: undefined,
        using: undefined,
      })
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?showConnect=true&connectTab=orm')
    })
    expect(
      JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.CONNECT_SHEET_PREFS) ?? '{}')
    ).toEqual({ connectTab: 'orm' })

    act(() => {
      result.current.setQueryParams({ connectTab: undefined })
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?showConnect=true')
    })
    expect(
      JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.CONNECT_SHEET_PREFS) ?? '{}')
    ).toEqual({ connectTab: 'orm' })
  })

  test('closes the sheet in one navigation without clearing the project source or preferences', async () => {
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl: '/project/default?showConnect=true&source=replica#settings',
      searchValidator: connectSearchSchema,
    })
    act(() => result.current.setConnectParams({ connectTab: 'framework', framework: 'nextjs' }))
    await waitFor(() => expect(result.current.params.framework).toBe('nextjs'))

    const updates: string[] = []
    const unsubscribe = router.history.subscribe(() => updates.push(router.history.location.href))
    await act(() => result.current.setShowConnect(false))
    unsubscribe()

    expect(updates).toEqual(['/project/default?source=replica#settings'])
    expect(result.current.showConnect).toBe(false)
    expect(result.current.storedPrefs).toEqual({ connectTab: 'framework', framework: 'nextjs' })
  })

  test('keeps the integration type filter when closing Connect', async () => {
    const initialUrl = '/project/default/integrations?type=oauth&source=Official#marketplace'
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl,
      searchValidator: connectSearchSchema,
    })

    await act(() => result.current.setShowConnect(true))
    expect(result.current.showConnect).toBe(true)
    await act(() => result.current.setShowConnect(false))

    expect(router.history.location.href).toBe(initialUrl)
  })

  test('keeps the integration filter separate from the connection type', async () => {
    const initialUrl = '/project/default/integrations?type=wrapper'
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl,
      searchValidator: connectSearchSchema,
    })

    await act(() => result.current.setShowConnect(true))
    act(() => result.current.setConnectParams({ connectTab: 'direct', type: 'psql' }))
    await waitFor(() => expect(result.current.params.type).toBe('psql'))
    expect(router.state.location.search).toMatchObject({ type: 'wrapper', connectType: 'psql' })

    await act(() => result.current.setShowConnect(false))
    expect(router.history.location.href).toBe(initialUrl)
    expect(result.current.storedPrefs.type).toBe('psql')
  })

  test('clears the connection type if the integration filter is reset while Connect is open', async () => {
    const { result, router } = customRenderHook(
      () => ({
        connect: useConnectSheetParams(),
        setType: useSetQueryState('type'),
      }),
      {
        initialUrl: '/project/default/integrations?type=wrapper&showConnect=true&connectTab=direct',
        searchValidator: connectSearchSchema,
      }
    )

    act(() => result.current.connect.setConnectParams({ type: 'jdbc' }))
    await waitFor(() => expect(router.state.location.search.connectType).toBe('jdbc'))

    await act(() => result.current.setType(null))
    act(() => result.current.connect.setConnectParams({ type: 'psql' }))
    await waitFor(() => expect(result.current.connect.params.type).toBe('psql'))
    await act(() => result.current.connect.setShowConnect(false))

    expect(router.history.location.href).toBe('/project/default/integrations')
    expect(result.current.connect.storedPrefs.type).toBe('psql')
  })

  test('clears a connection type from an existing Connect link', async () => {
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl: '/project/default?showConnect=true&connectTab=direct&type=uri',
      searchValidator: connectSearchSchema,
    })

    expect(result.current.params.type).toBe('uri')
    await act(() => result.current.setShowConnect(false))
    expect(router.history.location.href).toBe('/project/default')
  })

  test('drops invalid enum params without treating child-route filters as Connect options', () => {
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl:
        '/project/default/integrations?connectTab=bogus&framework=unknown&using=bad&method=invalid&mcpClient=nope&warehouseQueryEngine=trino&type=oauth&source=Official',
      searchValidator: connectSearchSchema,
    })

    expect(result.current.params).toEqual({
      connectTab: null,
      framework: null,
      using: null,
      method: null,
      type: null,
      mcpClient: null,
      warehouseQueryEngine: null,
    })
    expect(router.state.location.search).toMatchObject({ type: 'oauth', source: 'Official' })
  })

  test('normalizes invalid enum writes to undefined without dropping valid sibling params', async () => {
    const { result, router } = customRenderHook(useConnectSheetParams, {
      initialUrl: '/project/default?showConnect=true',
      searchValidator: connectSearchSchema,
    })

    act(() => {
      result.current.setQueryParams({
        connectTab: 'bogus',
        framework: 'nextjs',
        using: 'app-router',
        type: 'uri',
      })
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?showConnect=true&framework=nextjs&type=uri')
    })
  })
})
