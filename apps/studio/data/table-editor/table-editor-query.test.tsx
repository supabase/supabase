import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import type { PropsWithChildren } from 'react'
import { describe, expect, it } from 'vitest'

import { tableEditorKeys } from './keys'
import { useTableEditorQuery } from './table-editor-query'
import { addAPIMock } from '@/tests/lib/msw'

describe('useTableEditorQuery', () => {
  it('refetches on mount only when the cached table was invalidated', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () =>
        HttpResponse.json<{ entity: { id: number; name: string } }[]>([
          { entity: { id: 1, name: 'fresh' } },
        ]),
    })
    const queryClient = new QueryClient()
    const queryKey = tableEditorKeys.tableEditor('default', 1)
    // Older than the hook's stale time, so that only invalidation should cause a refetch
    const updatedAt = Date.now() - 6 * 60 * 1000
    queryClient.setQueryData(queryKey, { id: 1, name: 'cached' }, { updatedAt })
    const wrapper = ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const mount = () =>
      renderHook(() => useTableEditorQuery({ projectRef: 'default', id: 1 }), { wrapper })

    const first = mount()
    expect(first.result.current.isFetching).toBe(false)
    first.unmount()

    await queryClient.invalidateQueries({ queryKey })

    const second = mount()
    await waitFor(() => expect(second.result.current.data?.name).toBe('fresh'))
  })
})
