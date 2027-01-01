import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { describe, expect, it, vi } from 'vitest'

import LogSelection from './LogSelection'
import { customRender } from '@/tests/lib/custom-render'

mockAnimationsApi()

const log = {
  id: 'event-1',
  timestamp: 1735689600000000,
  event_message: 'GET /rest/v1/orders',
  path: '/rest/v1/orders',
  status: '200',
  search: '?limit=20',
}

describe('LogSelection', () => {
  it.each(['path', 'status', 'search'])(
    'keeps text search out of the %s menu for SQL results',
    async (field) => {
      const user = userEvent.setup()
      const { router } = customRender(
        <LogSelection log={log} projectRef="default" isLoading={false} onClose={vi.fn()} />,
        { initialUrl: '/project/default/logs/explorer?s=select+path+from+edge_logs' }
      )

      await user.click(screen.getByText(field))
      expect(screen.getByRole('menuitem', { name: `Copy ${field}` })).toBeInTheDocument()
      expect(screen.queryByRole('menuitem', { name: /Search by/ })).not.toBeInTheDocument()

      await user.click(screen.getByRole('menuitem', { name: 'Expand value' }))
      expect(router.state.location.search).toEqual({ s: 'select path from edge_logs' })
    }
  )

  it('still filters service logs by path', async () => {
    const user = userEvent.setup()
    const { router } = customRender(
      <LogSelection
        queryType="storage"
        log={log}
        projectRef="default"
        isLoading={false}
        onClose={vi.fn()}
      />,
      { initialUrl: '/project/default/logs/storage-logs' }
    )

    await user.click(screen.getByText('path'))
    await user.click(screen.getByRole('menuitem', { name: 'Search by path' }))

    await waitFor(() => expect(router.state.location.search).toEqual({ s: log.path }))
  })
})
