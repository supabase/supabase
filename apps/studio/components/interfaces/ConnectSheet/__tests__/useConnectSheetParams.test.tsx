import { act, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { z } from 'zod'

import {
  CONNECT_FRAMEWORK_KEYS,
  CONNECT_FRAMEWORK_VARIANT_KEYS,
  CONNECT_TABS,
  CONNECTION_STRING_METHODS,
  MCP_CLIENT_KEYS,
  WAREHOUSE_QUERY_ENGINES,
} from '../Connect.constants'
import { useConnectSheetParams } from '../useConnectSheetParams'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { searchBoolean, searchEnum, searchString } from '@/lib/search-params'
import { customRenderHook } from '@/tests/lib/custom-render'

const connectSearchSchema = z.object({
  showConnect: searchBoolean(),
  connectTab: searchEnum(CONNECT_TABS),
  framework: searchEnum(CONNECT_FRAMEWORK_KEYS),
  using: searchEnum(CONNECT_FRAMEWORK_VARIANT_KEYS),
  method: searchEnum(CONNECTION_STRING_METHODS),
  type: searchString(),
  mcpClient: searchEnum(MCP_CLIENT_KEYS),
  warehouseQueryEngine: searchEnum(WAREHOUSE_QUERY_ENGINES),
  source: searchString(),
  schema: searchString(),
})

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
        updateSearch: useUpdateSearch(),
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

    await act(() => result.current.updateSearch({ schema: 'auth' }))

    await waitFor(() => {
      expect(router.state.location.searchStr).toContain('schema=auth')
    })
    expect(result.current.connect.params).toBe(initialParams)
  })

  test('mirrors setConnectParams to URL and localStorage, while setQueryParams only touches URL', async () => {
    const { result, router } = customRenderHook(() => useConnectSheetParams(), {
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

  test('drops invalid enum params while preserving child-route type and source params', () => {
    const { result } = customRenderHook(() => useConnectSheetParams(), {
      initialUrl:
        '/project/default/integrations?connectTab=bogus&framework=unknown&using=bad&method=invalid&mcpClient=nope&warehouseQueryEngine=trino&type=oauth&source=Official',
      searchValidator: connectSearchSchema,
    })

    expect(result.current.params).toEqual({
      connectTab: null,
      framework: null,
      using: null,
      method: null,
      type: 'oauth',
      mcpClient: null,
      warehouseQueryEngine: null,
    })
  })

  test('normalizes invalid enum writes to undefined without dropping valid sibling params', async () => {
    const { result, router } = customRenderHook(() => useConnectSheetParams(), {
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
