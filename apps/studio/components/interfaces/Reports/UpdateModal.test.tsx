import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { expect, test, vi } from 'vitest'

import { UpdateCustomReportModal } from './UpdateModal'
import type { ContentOfType } from '@/data/content/content-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

mockAnimationsApi()

const report: ContentOfType<'report'> = {
  id: 'first',
  name: 'API requests',
  description: 'Requests by service',
  type: 'report',
  content: { schema_version: 1, period_start: {}, period_end: {}, interval: '1h', layout: [] },
  visibility: 'project',
  project_id: 1,
  owner_id: 1,
  owner: { id: 1, username: 'owner' },
  favorite: false,
  inserted_at: '2026-08-01T00:00:00Z',
  updated_at: '2026-08-01T00:00:00Z',
  updated_by: null,
}

test('opens the next report with its own values after saving a rename', async () => {
  const user = userEvent.setup()
  const onCancel = vi.fn()
  addAPIMock({
    method: 'put',
    path: '/platform/projects/:ref/content',
  })

  const modal = (selectedReport?: ContentOfType<'report'>) => (
    <UpdateCustomReportModal
      selectedReport={selectedReport}
      initialValues={{
        name: selectedReport?.name ?? '',
        description: selectedReport?.description ?? '',
      }}
      onCancel={onCancel}
    />
  )

  const { rerender } = customRender(modal(report))
  await user.clear(screen.getByRole('textbox', { name: 'Name' }))
  await user.paste('API traffic')
  await user.click(screen.getByRole('button', { name: 'Save custom report' }))
  await waitFor(() => expect(onCancel).toHaveBeenCalledOnce())

  rerender(modal())
  rerender(modal({ ...report, id: 'second', name: 'Database health', description: 'Disk usage' }))

  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Database health')
  expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue('Disk usage')
  expect(screen.getByRole('button', { name: 'Save custom report' })).toBeDisabled()
})
