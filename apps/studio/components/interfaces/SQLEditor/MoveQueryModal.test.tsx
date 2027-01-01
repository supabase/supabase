import { untrustedSql } from '@supabase/pg-meta'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { describe, expect, test, vi } from 'vitest'

import { MoveQueryModal } from './MoveQueryModal'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'
import { customRender } from '@/tests/lib/custom-render'
import { mswServer } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

const createSnippet = (id: string, name: string): SnippetWithContent => ({
  id,
  name,
  description: undefined,
  status: 'saved',
  visibility: 'user',
  owner_id: 1,
  project_id: 1,
  favorite: false,
  inserted_at: '2026-08-07T14:19:25.711Z',
  updated_at: '2026-08-07T14:19:25.711Z',
  folder_id: null,
  type: 'sql',
  content: {
    content_id: id,
    schema_version: '1',
    unchecked_sql: untrustedSql('select 1;'),
  },
})

const revenue = createSnippet('revenue', 'Weekly revenue')
const expenses = createSnippet('expenses', 'Expenses')

const moveToNewFolder = async (snippets: SnippetWithContent[], failOnce?: string) => {
  mockProjectGrantContext({ ref: 'default' })
  const user = userEvent.setup()
  const onClose = vi.fn()
  const success = vi.spyOn(toast, 'success')
  const createFolder = vi.fn(() =>
    HttpResponse.json({ id: 'finance-id', name: 'Finance' }, { status: 201 })
  )
  const moves: { id: string; folder_id: string }[] = []
  mswServer.use(
    http.post('*/platform/projects/default/content/folders', createFolder),
    http.put('*/platform/projects/default/content', async ({ request }) => {
      const body = (await request.json()) as { id: string; folder_id: string }
      moves.push({ id: body.id, folder_id: body.folder_id })
      if (body.id === failOnce) {
        failOnce = undefined
        return HttpResponse.json({ message: 'Move failed' }, { status: 500 })
      }
      return HttpResponse.json({ ...revenue, ...body })
    })
  )

  customRender(<MoveQueryModal visible snippets={snippets} onClose={onClose} />)
  await user.click(await screen.findByRole('button', { name: /Root of the editor/ }))
  await user.click(await screen.findByText('New folder'))
  await user.type(await screen.findByLabelText(/Provide a name/), 'Finance')
  await user.click(screen.getByRole('button', { name: 'Move file' }))

  return { user, onClose, success, createFolder, moves }
}

describe('MoveQueryModal', () => {
  test('confirms the destination by name when creating a folder', async () => {
    const { onClose, success } = await moveToNewFolder([revenue])

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
    expect(success).toHaveBeenCalledWith('Successfully moved "Weekly revenue" to Finance')
  })

  test('reuses the created folder when retrying a failed move', async () => {
    const { user, onClose, success, createFolder, moves } = await moveToNewFolder(
      [revenue],
      revenue.id
    )

    expect(await screen.findByRole('button', { name: 'Finance' })).toBeVisible()
    expect(onClose).not.toHaveBeenCalled()
    expect(success).not.toHaveBeenCalled()
    await user.click(await screen.findByRole('button', { name: 'Retry move' }))

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
    expect(createFolder).toHaveBeenCalledOnce()
    expect(moves).toEqual([
      { id: revenue.id, folder_id: 'finance-id' },
      { id: revenue.id, folder_id: 'finance-id' },
    ])
    expect(success).toHaveBeenCalledWith('Successfully moved "Weekly revenue" to Finance')
  })

  test('only retries the snippets that failed to move', async () => {
    const { user, onClose, createFolder, moves } = await moveToNewFolder(
      [revenue, expenses],
      expenses.id
    )

    await user.click(await screen.findByRole('button', { name: 'Retry move' }))

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
    expect(createFolder).toHaveBeenCalledOnce()
    expect(moves.map((move) => move.id).sort()).toEqual([expenses.id, expenses.id, revenue.id])
  })
})
