import { act, StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { useInfiniteQuery } from '@/registry/default/blocks/infinite-query-hook/hooks/use-infinite-query'

const { range } = vi.hoisted(() => ({ range: vi.fn() }))

vi.mock('@/registry/default/fixtures/lib/supabase/client', () => ({
  createClient: () => ({ from: () => ({ select: () => ({ range }) }) }),
}))

const page = { data: [{ id: 1 }], count: 2, error: null }
const failure = { data: null, count: null, error: new Error('network down') }

let container: HTMLDivElement
let root: Root
let result: ReturnType<typeof useInfiniteQuery>

function Probe() {
  result = useInfiniteQuery({ tableName: 'todos' })
  return null
}

beforeEach(() => {
  vi.clearAllMocks()
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

it('fetches again after the first page fails', async () => {
  range.mockResolvedValueOnce(failure).mockResolvedValueOnce(page)
  await act(async () => root.render(<Probe />))
  expect(result.error).toBe(failure.error)

  await act(async () => result.fetchNextPage())

  expect(range).toHaveBeenCalledTimes(2)
  expect(result.data).toEqual(page.data)
  expect(result.error).toBeNull()
})

it('stays loading under StrictMode until the first page arrives', async () => {
  let resolve!: (value: typeof page) => void
  range.mockReturnValueOnce(new Promise((r) => (resolve = r)))
  await act(async () =>
    root.render(
      <StrictMode>
        <Probe />
      </StrictMode>
    )
  )
  expect(range).toHaveBeenCalledTimes(1)
  expect(result.isLoading).toBe(true)

  await act(async () => resolve(page))

  expect(result.isLoading).toBe(false)
  expect(result.data).toEqual(page.data)
})
