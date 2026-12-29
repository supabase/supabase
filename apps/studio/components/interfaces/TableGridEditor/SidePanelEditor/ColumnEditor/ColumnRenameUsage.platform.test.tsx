import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { platformComponents } from 'api-types'
import { FeatureFlagContext } from 'common'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { ColumnEditor } from './ColumnEditor'
import { ColumnRenameUsage } from './ColumnRenameUsage'
import type { SafePostgresTable } from '@/lib/postgres-types'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

type AnalyticsResponse = platformComponents['schemas']['AnalyticsResponse_Output']
const path = '/platform/projects/:ref/analytics/endpoints/logs.all.otel'

const table = {
  id: 1,
  name: 'tasks',
  schema: 'public',
  rls_enabled: true,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 0,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [],
  relationships: [],
  columns: [
    {
      id: '1.1',
      table_id: 1,
      name: 'status',
      table: 'tasks',
      schema: 'public',
      data_type: 'text',
      format: 'text',
      ordinal_position: 1,
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: true,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
  ],
} satisfies SafePostgresTable

function renderUsage(
  { canReadLogs = true, useOtel = true } = {},
  element = <ColumnRenameUsage projectRef="default" table="tasks" column="status" />
) {
  mockProjectGrantContext({ ref: 'default', permissions: canReadLogs ? undefined : NO_PERMISSIONS })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  customRender(
    <FeatureFlagContext.Provider
      value={{
        configcat: { otelLegacyLogs: useOtel, dashboardPreferences: false },
        posthog: {},
        hasLoaded: true,
      }}
    >
      {element}
    </FeatureFlagContext.Provider>,
    {
      initialUrl: '/project/default/editor/1',
      authContext: createMockAuthContext(),
      profileContext: createMockProfileContext(),
      queryClient,
    }
  )
  return queryClient
}

describe('REST usage before renaming a column', () => {
  it.each([{ canReadLogs: false }, { useOtel: false }])(
    'hides the check when unavailable (%j)',
    async (options) => {
      const client = renderUsage(options)
      await waitFor(() => expect(client.isFetching()).toBe(0))
      expect(
        screen.queryByRole('button', { name: 'Check recent requests' })
      ).not.toBeInTheDocument()
    }
  )

  it('checks the original name on demand without blocking Save or double-counting reads', async () => {
    const user = userEvent.setup()
    const requests: unknown[] = []
    const pending = Promise.withResolvers<void>()
    const saveChanges = vi.fn()
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json([]),
    })
    addAPIMock({
      method: 'post',
      path,
      response: async ({ request }) => {
        requests.push(await request.json())
        await pending.promise
        return HttpResponse.json<AnalyticsResponse>({
          result: [
            { usage_kind: 'both', requests_seen: '3', last_seen: 1767268800 },
            { usage_kind: 'order', requests_seen: 2, last_seen: 1767268801 },
          ],
        })
      },
    })

    renderUsage(
      {},
      <ColumnEditor
        visible
        column={table.columns[0]}
        selectedTable={table}
        closePanel={vi.fn()}
        saveChanges={saveChanges}
        updateEditorDirty={vi.fn()}
      />
    )
    const field = await screen.findByDisplayValue('status')
    const check = { name: 'Check recent requests' }
    await user.type(field, '_code')
    expect(await screen.findByRole('button', check)).toBeEnabled()
    await user.clear(field)
    await user.type(field, 'status ')
    expect(screen.queryByRole('button', check)).not.toBeInTheDocument()
    await user.type(field, '{backspace}_id')
    expect(requests).toHaveLength(0)
    await user.click(await screen.findByRole('button', check))
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(screen.getByRole('button', check)).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /Save/ }))
    expect(saveChanges).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'status_id' }),
      false,
      expect.anything(),
      expect.any(Function)
    )

    pending.resolve()
    const results = await screen.findByRole('table', { name: 'Matching REST requests' })
    expect(screen.getByText('5 REST requests used this column')).toBeInTheDocument()
    expect(within(results).getByText('Selected and sorted')).toBeInTheDocument()
    expect(within(results).getByText('3')).toBeInTheDocument()
    expect(requests).toHaveLength(1)
    const body = z
      .object({
        sql: z.string(),
        iso_timestamp_start: z.string(),
        iso_timestamp_end: z.string(),
      })
      .parse(requests[0])
    expect(body.sql).toContain("'/rest/v1/tasks'")
    expect(body.sql).toContain("'status'")
    expect(Date.parse(body.iso_timestamp_end) - Date.parse(body.iso_timestamp_start)).toBe(
      24 * 60 * 60 * 1000
    )
  })

  it.each([{ error: 'Query failed', result: [] }, {}, { result: [{ usage_kind: 'select' }] }])(
    'distinguishes unavailable history from a successful empty retry (%j)',
    async (response) => {
      const user = userEvent.setup()
      addAPIMock({ method: 'post', path, response })
      renderUsage()
      await user.click(await screen.findByRole('button', { name: 'Check recent requests' }))
      expect(await screen.findByText(/Request history is unavailable/)).toBeInTheDocument()
      expect(screen.queryByText(/No matching requests/)).not.toBeInTheDocument()

      addAPIMock({ method: 'post', path, response: { result: [] } })
      await user.click(screen.getByRole('button', { name: 'Check again' }))
      expect(await screen.findByText(/No matching requests/)).toBeInTheDocument()
      expect(screen.getByText('select=*')).toBeInTheDocument()
    }
  )
})
