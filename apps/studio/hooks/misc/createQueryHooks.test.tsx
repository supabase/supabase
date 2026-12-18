import { act } from '@testing-library/react'
import { expect, expectTypeOf, it } from 'vitest'

import { createQueryHooks } from './createQueryHooks'
import { Route as ProjectRoute } from '@/routes/project/$ref'
import { customRenderHook } from '@/tests/lib/custom-render'

const { useQueryState, useQueryStates } = createQueryHooks('/project/$ref')

function renderProjectSearch() {
  return customRenderHook(
    () => ({
      connect: useQueryStates(['showConnect', 'connectTab'], { history: 'push' }),
      source: useQueryState('source'),
    }),
    {
      routeId: '/project/$ref',
      initialUrl: '/project/default?source=overview#section',
      searchValidator: ProjectRoute.options.validateSearch,
    }
  )
}

it('changes related keys in one navigation and clears just the selected keys', async () => {
  const { router, result } = renderProjectSearch()
  const length = router.history.length
  const [, setConnect] = result.current.connect
  const updates: string[] = []
  const unsubscribe = router.history.subscribe(() => updates.push(router.history.location.search))

  await act(() => setConnect({ showConnect: true, connectTab: 'mcp' }))
  unsubscribe()
  expect(updates).toHaveLength(1)
  expect(router.history.length).toBe(length + 1)
  expect(result.current.connect[0]).toEqual({ showConnect: true, connectTab: 'mcp' })

  await act(() =>
    setConnect(
      (prev) => {
        expectTypeOf(prev).toEqualTypeOf<(typeof result.current.connect)[0]>()
        return { showConnect: !prev.showConnect }
      },
      { history: 'replace' }
    )
  )
  expect(result.current.connect[0]).toEqual({ showConnect: false, connectTab: 'mcp' })
  expect(router.history.length).toBe(length + 1)

  await act(() => setConnect(null))
  expect(router.state.location.href).toBe('/project/default?source=overview#section')

  expectTypeOf(result.current.source[0]).toEqualTypeOf<string | undefined>()
  type ConnectUpdate = Parameters<typeof setConnect>[0]
  type SourceUpdate = Parameters<(typeof result.current.source)[1]>[0]
  expectTypeOf<{ source: string }>().not.toExtend<ConnectUpdate>()
  expectTypeOf<{ connectTab: 'invalid-tab' }>().not.toExtend<ConnectUpdate>()
  expectTypeOf<number>().not.toExtend<SourceUpdate>()
  expectTypeOf<('showConnect' | 'connectTab')[]>().not.toExtend<
    Parameters<typeof useQueryStates>[0]
  >()
})

it('applies same-tick functional writes to the latest value and keeps setters stable', async () => {
  const { result, router } = renderProjectSearch()
  const [connect, setConnect] = result.current.connect
  const [, setSource] = result.current.source
  const length = router.history.length

  await act(async () => {
    await Promise.all([setSource((prev) => prev + '-a'), setSource((prev) => prev + '-b')])
  })

  expect(result.current.source[0]).toBe('overview-a-b')
  expect(result.current.source[1]).toBe(setSource)
  expect(result.current.connect[0]).toBe(connect)
  expect(result.current.connect[1]).toBe(setConnect)
  expect(router.history.length).toBe(length)
  await act(() => setSource(null))
  expect(router.state.location.href).toBe('/project/default#section')
})
