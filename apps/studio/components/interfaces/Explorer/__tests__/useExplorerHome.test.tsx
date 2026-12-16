import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useExplorerHome } from '../useExplorerHome'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  IS_PLATFORM: false,
  useParams: () => ({ ref: 'default' }),
}))

const mockSnippetCount = ({ isPrivate = 0, shared = 0 }) =>
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/content/count',
    response: { favorites: 0, private: isPrivate, shared },
  })

afterEach(() => localStorage.clear())

describe('useExplorerHome', () => {
  // Existing SQL Editor users should land on a query, close to where they used to work
  it('opens to a SQL query when the project has snippets and no start page was chosen', async () => {
    mockSnippetCount({ isPrivate: 2 })
    const { result } = customRenderHook(useExplorerHome)

    await waitFor(() => expect(result.current.isReady).toBe(true))
    expect(result.current.home).toBe('query')
  })

  it('counts shared snippets as existing work too', async () => {
    mockSnippetCount({ shared: 1 })
    const { result } = customRenderHook(useExplorerHome)

    await waitFor(() => expect(result.current.isReady).toBe(true))
    expect(result.current.home).toBe('query')
  })

  it('opens to the start page for a project without snippets', async () => {
    mockSnippetCount({})
    const { result } = customRenderHook(useExplorerHome)

    await waitFor(() => expect(result.current.isReady).toBe(true))
    expect(result.current.home).toBe('home')
  })

  it("keeps the user's choice over the snippet-based default", async () => {
    mockSnippetCount({ isPrivate: 3 })
    const { result } = customRenderHook(useExplorerHome)
    await waitFor(() => expect(result.current.isReady).toBe(true))

    act(() => result.current.setHome('home'))
    await waitFor(() => expect(result.current.home).toBe('home'))
  })

  // A failed count must not leave Explorer stuck on its loading state
  it('falls back to the start page when snippets cannot be counted', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/count',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Failed' }, { status: 500 }),
    })
    const { result } = customRenderHook(useExplorerHome)

    await waitFor(() => expect(result.current.isReady).toBe(true))
    expect(result.current.home).toBe('home')
  })
})
