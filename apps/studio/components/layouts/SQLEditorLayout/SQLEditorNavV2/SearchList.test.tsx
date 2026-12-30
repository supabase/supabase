import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { platformComponents as components } from 'api-types'
import { FeatureFlagContext } from 'common'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { SearchList } from './SearchList'
import { contentKeys } from '@/data/content/keys'
import { SqlEditorSaveCoordinatorProvider } from '@/state/sql-editor/sql-editor-save-coordinator'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type ListResponse = components['schemas']['GetUserContentResponse_Output']
type CountResponse = components['schemas']['GetContentCountV2Response_Output']

function query(name: string, type: 'sql' | 'log_sql' = 'sql'): ListResponse['data'][number] {
  return {
    id: name,
    content: { sql: 'select 1' },
    inserted_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-01T10:00:00Z',
    type,
    visibility: 'user',
    name,
    project_id: 1,
    owner_id: 1,
    favorite: false,
    owner: { id: 1, username: 'dev' },
    updated_by: null,
  }
}

function failedRequest(message = 'Request timed out') {
  return HttpResponse.json<APIErrorBody>({ message }, { status: 500 })
}

function searchList(search: string, hasLogs = false) {
  return (
    <FeatureFlagContext.Provider
      value={{ configcat: { sqlEditorLogsSource: hasLogs, otelLegacyLogs: hasLogs }, posthog: {} }}
    >
      <SqlEditorSaveCoordinatorProvider>
        <SearchList search={search} />
      </SqlEditorSaveCoordinatorProvider>
    </FeatureFlagContext.Provider>
  )
}

describe('SearchList', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
  })

  it.each(['missing', 'invoice'])(
    'keeps the previous search for "%s" out of a pending retry',
    async (previousSearch) => {
      const user = userEvent.setup()
      const retry = Promise.withResolvers<void>()
      let isRetrying = false
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/content/count',
        response: ({ request }) =>
          HttpResponse.json<CountResponse>({
            private: new URL(request.url).searchParams.get('name') === 'missing' ? 0 : 1,
            shared: 0,
            favorites: 0,
          }),
      })
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/content',
        response: async ({ request }) => {
          const name = new URL(request.url).searchParams.get('name')
          if (name !== 'order') {
            return HttpResponse.json<ListResponse>({
              data: name === 'missing' ? [] : [query('Overdue invoices')],
            })
          }
          if (!isRetrying) return failedRequest()
          await retry.promise
          return HttpResponse.json<ListResponse>({ data: [query('Recent orders')] })
        },
      })

      const { container, rerender } = customRender(searchList(previousSearch), {
        initialUrl: '/project/default/sql',
      })
      const previous = previousSearch === 'missing' ? 'No queries found' : 'Overdue invoices'
      expect(await screen.findByText(previous)).toBeVisible()
      rerender(searchList('order'))
      expect(await screen.findByText('Failed to load queries')).toBeVisible()
      const status = screen.getByRole('status')
      expect(status).toBeEmptyDOMElement()
      expect(screen.queryByText('No queries found')).not.toBeInTheDocument()
      expect(container).not.toHaveTextContent(/\d+ results? found/)

      isRetrying = true
      await user.click(screen.getByRole('button', { name: 'Retry' }))
      await waitFor(() =>
        expect(screen.queryByText('Failed to load queries')).not.toBeInTheDocument()
      )
      expect(screen.queryByText(previous)).not.toBeInTheDocument()
      expect(status).toBeEmptyDOMElement()
      expect(container).not.toHaveTextContent(/\d+ results? found/)

      retry.resolve()
      expect(await screen.findByText('Recent orders')).toBeVisible()
      expect(container).toHaveTextContent('1 result found')
      expect(status).toHaveTextContent('Search results loaded')

      rerender(searchList(previousSearch))
      expect(await screen.findByText(previous)).toBeVisible()
      expect(status).toBeEmptyDOMElement()
      rerender(searchList('order'))
      expect(await screen.findByText('Recent orders')).toBeVisible()
      expect(status).toBeEmptyDOMElement()
    }
  )

  it('announces no matches after retrying a failed search by keyboard', async () => {
    const user = userEvent.setup()
    let isRetrying = false
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/count',
      response: () => HttpResponse.json<CountResponse>({ private: 0, shared: 0, favorites: 0 }),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content',
      response: () => {
        if (!isRetrying) return failedRequest()
        return HttpResponse.json<ListResponse>({ data: [] })
      },
    })
    customRender(searchList('order'), { initialUrl: '/project/default/sql' })
    const retry = await screen.findByRole('button', { name: 'Retry' })
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()

    isRetrying = true
    retry.focus()
    await user.keyboard('{Enter}')
    expect(await screen.findByText('No queries found')).toBeVisible()
    expect(status).toHaveTextContent('Search complete. No queries found.')
  })

  it.each([
    { outcome: 'fails again', isSuccessful: false, announcement: /^$/ },
    { outcome: 'succeeds', isSuccessful: true, announcement: /^Search results loaded$/ },
  ])(
    'does not announce a background refresh after Retry $outcome',
    async ({ isSuccessful, announcement }) => {
      const user = userEvent.setup()
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      let stage: 'initial' | 'retry' | 'refresh' = 'initial'
      const isEmpty = () => stage === 'refresh' && isSuccessful
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/content/count',
        response: () =>
          HttpResponse.json<CountResponse>({ private: isEmpty() ? 0 : 1, shared: 0, favorites: 0 }),
      })
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/content',
        response: () => {
          if (stage === 'initial') return failedRequest()
          if (stage === 'retry' && !isSuccessful) return failedRequest('Still offline')
          return HttpResponse.json<ListResponse>({
            data: isEmpty() ? [] : [query('Recent orders')],
          })
        },
      })
      customRender(searchList('order'), { queryClient, initialUrl: '/project/default/sql' })
      const retry = await screen.findByRole('button', { name: 'Retry' })
      const status = screen.getByRole('status')

      stage = 'retry'
      await user.click(retry)
      expect(
        await screen.findByText(isSuccessful ? 'Recent orders' : /Still offline/)
      ).toBeVisible()
      expect(status).toHaveTextContent(announcement)

      stage = 'refresh'
      await act(async () => {
        await queryClient.invalidateQueries({ queryKey: contentKeys.allContentLists('default') })
      })
      expect(
        await screen.findByText(isSuccessful ? 'No queries found' : 'Recent orders')
      ).toBeVisible()
      expect(status).toHaveTextContent(announcement)
    }
  )

  it.each([
    { change: 'appear', hasMatch: true, announcement: 'Search results loaded' },
    { change: 'disappear', hasMatch: false, announcement: 'Search complete. No queries found.' },
  ])(
    'announces the current results when logs $change during Retry',
    async ({ hasMatch, announcement }) => {
      const user = userEvent.setup()
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      const retry = Promise.withResolvers<void>()
      let isRetrying = false
      let hasLog = !hasMatch
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/content/count',
        response: () => HttpResponse.json<CountResponse>({ private: 0, shared: 0, favorites: 0 }),
      })
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/content',
        response: async ({ request }) => {
          if (new URL(request.url).searchParams.get('type') === 'log_sql') {
            return HttpResponse.json<ListResponse>({
              data: hasLog ? [query('Order logs', 'log_sql')] : [],
            })
          }
          if (!isRetrying) return failedRequest()
          await retry.promise
          return HttpResponse.json<ListResponse>({ data: [] })
        },
      })
      const { container } = customRender(searchList('order', true), {
        queryClient,
        initialUrl: '/project/default/sql',
      })
      const button = await screen.findByRole('button', { name: 'Retry' })
      const status = screen.getByRole('status')
      expect(screen.queryAllByText('Order logs')).toHaveLength(hasMatch ? 0 : 1)

      isRetrying = true
      await user.click(button)
      await waitFor(() => expect(button).not.toBeInTheDocument())
      hasLog = hasMatch
      const refresh = queryClient.invalidateQueries({
        queryKey: contentKeys.allContentLists('default'),
      })
      await waitFor(() =>
        expect(screen.queryAllByText('Order logs')).toHaveLength(hasMatch ? 1 : 0)
      )
      expect(status).toBeEmptyDOMElement()

      await act(async () => {
        retry.resolve()
        await refresh
      })
      await waitFor(() =>
        expect(container).toHaveTextContent(hasMatch ? '1 result found' : '0 results found')
      )
      expect(status).toHaveTextContent(announcement)
    }
  )

  it.each([
    { source: 'database', available: 'Order logs' },
    { source: 'logs', available: 'Recent orders' },
  ])('keeps matches visible while retrying $source queries', async ({ source, available }) => {
    const user = userEvent.setup()
    const retry = Promise.withResolvers<void>()
    let isRetrying = false
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/count',
      response: () => {
        if (source === 'logs' && !isRetrying) return failedRequest()
        return HttpResponse.json<CountResponse>({ private: 1, shared: 0, favorites: 0 })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content',
      response: async ({ request }) => {
        const isLogs = new URL(request.url).searchParams.get('type') === 'log_sql'
        if (isLogs === (source === 'logs')) {
          if (!isRetrying) return failedRequest()
          await retry.promise
        }
        return HttpResponse.json<ListResponse>({
          data: [isLogs ? query('Order logs', 'log_sql') : query('Recent orders')],
        })
      },
    })
    const { container } = customRender(searchList('order', true), {
      initialUrl: '/project/default/sql',
    })
    const message = `Failed to load ${source} queries`
    expect(await screen.findByText(message)).toBeVisible()
    expect(screen.getByText(available)).toBeVisible()

    isRetrying = true
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.queryByText(message)).not.toBeInTheDocument())
    expect(screen.getByText(available)).toBeVisible()
    expect(container).not.toHaveTextContent(/\d+ results? found/)

    retry.resolve()
    await waitFor(() => expect(container).toHaveTextContent('2 results found'))
    expect(screen.getByText('Recent orders')).toBeVisible()
    expect(screen.getByText('Order logs')).toBeVisible()
  })
})
