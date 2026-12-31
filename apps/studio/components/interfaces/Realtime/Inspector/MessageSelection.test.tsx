import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import MessageSelection from './MessageSelection'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

test('exposes message actions only while a Realtime message is selected', async () => {
  const user = userEvent.setup()
  mockProjectGrantContext({ ref: 'default' })
  const onClose = vi.fn()
  const log = { id: '1', message: 'New invoice', timestamp: 1700000000000000 }
  const { rerender } = customRender(<MessageSelection log={null} onClose={onClose} />)

  expect(screen.getByRole('heading', { name: 'Select a message' })).toBeInTheDocument()
  await user.tab()
  expect(document.body).toHaveFocus()

  rerender(<MessageSelection log={log} onClose={onClose} />)
  expect(screen.queryByRole('heading', { name: 'Select a message' })).not.toBeInTheDocument()
  await user.tab()
  expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Close message details' }))
  expect(onClose).toHaveBeenCalledOnce()

  rerender(<MessageSelection log={null} onClose={onClose} />)
  expect(screen.getByRole('heading', { name: 'Select a message' })).toBeInTheDocument()
  expect(screen.queryAllByRole('button')).toHaveLength(0)
})
