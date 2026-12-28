import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useSnapshot } from 'valtio'
import { beforeEach, describe, expect, it, test, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
  STORAGE_VIEWS,
} from '../Storage.constants'
import { getColumnItems } from './columnListings.utils'
import { getColumnQueryOptions } from './columnQuery.utils'
import { FileExplorerRowEditing } from './FileExplorerRowEditing'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import { storageKeys } from '@/data/storage/keys'
import { createStorageExplorerState, type StorageExplorerState } from '@/state/storage-explorer'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const store = vi.hoisted(() => ({ current: undefined as unknown }))

vi.mock('./useStorageClientEndpoint', () => ({
  useStorageClientEndpoint: () => ({ clientEndpoint: '', isReady: true }),
}))
vi.mock('@/state/storage-explorer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/storage-explorer')>()),
  useStorageExplorerState: () => store.current as StorageExplorerState,
  useStorageExplorerStateSnapshot: () => useSnapshot(store.current as StorageExplorerState),
}))

const LISTING: StorageObjectsPage = {
  folders: [{ name: 'photos/' }, { name: 'photos.backup/' }],
  objects: [
    {
      id: 'photo',
      name: 'photo.png',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      last_accessed_at: '2024-01-01T00:00:00Z',
      metadata: null,
    },
  ],
  hasNext: false,
}

let state: StorageExplorerState
let requests: unknown[]

beforeEach(() => {
  localStorage.clear()
  getQueryClient().clear()
  requests = []
  state = createStorageExplorerState({ projectRef: 'test-ref', bucketId: 'bucket-a' })
  store.current = state
  getQueryClient().setQueryData(storageKeys.bucket('test-ref', 'bucket-a'), {
    id: 'bucket-a',
    name: 'bucket-a',
  })

  const { queryKey } = getColumnQueryOptions({
    projectRef: 'test-ref',
    bucketId: 'bucket-a',
    path: '',
    sortBy: { column: STORAGE_SORT_BY.NAME, order: STORAGE_SORT_BY_ORDER.ASC },
  })
  getQueryClient().setQueryData(queryKey, { pages: [LISTING], pageParams: [undefined] })

  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/move',
    response: async ({ request }) => {
      requests.push(await request.json())
      return HttpResponse.json({ message: 'Successfully moved' })
    },
  })
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: LISTING,
  })
})

const findRow = (name: string) => getColumnItems(state, '')?.find((item) => item.name === name)

function renderEditing(name: string) {
  const item = findRow(name)!
  customRender(
    <FileExplorerRowEditing item={item} view={STORAGE_VIEWS.COLUMNS} columnIndex={0} />,
    { queryClient: getQueryClient() }
  )
  return screen.getByRole<HTMLInputElement>('textbox')
}

const startRenaming = (name: string) => {
  state.setSelectedItemToRename({ name, columnIndex: 0 })
  return renderEditing(name)
}

const selectedText = (input: HTMLInputElement) =>
  input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)

describe('FileExplorerRowEditing', () => {
  test.each([
    {
      description: 'the entire folder name when it contains a dot',
      name: 'photos.backup',
      expectedSelection: 'photos.backup',
    },
    {
      description: 'the entire folder name when it has no extension',
      name: 'photos',
      expectedSelection: 'photos',
    },
    {
      description: 'the file name without its extension',
      name: 'photo.png',
      expectedSelection: 'photo',
    },
  ])('selects $description on entering rename mode', ({ name, expectedSelection }) => {
    const input = startRenaming(name)

    expect(input).toHaveFocus()
    expect(input.selectionStart).toBe(0)
    expect(selectedText(input)).toBe(expectedSelection)
  })

  it('submits one rename on Enter', async () => {
    const input = startRenaming('photo.png')
    fireEvent.change(input, { target: { value: 'renamed.png' } })

    await userEvent.keyboard('{Enter}')

    await waitFor(() => expect(findRow('photo.png')?.status).toBe(STORAGE_ROW_STATUS.READY))
    expect(requests).toEqual([{ from: 'photo.png', to: 'renamed.png' }])
  })

  it('reverts on Escape without a request', async () => {
    const input = startRenaming('photo.png')
    fireEvent.change(input, { target: { value: 'renamed.png' } })

    await userEvent.keyboard('{Escape}')

    expect(findRow('photo.png')?.status).toBe(STORAGE_ROW_STATUS.READY)
    expect(requests).toEqual([])
  })

  describe('invalid folder name', () => {
    it('reverts a rename on blur', async () => {
      const input = startRenaming('photos')
      fireEvent.change(input, { target: { value: 'bad#name' } })

      await userEvent.tab()

      expect(findRow('photos')?.status).toBe(STORAGE_ROW_STATUS.READY)
      expect(requests).toEqual([])
    })

    it('keeps a rename open with the name selected for correction on Enter', async () => {
      const input = startRenaming('photos')
      fireEvent.change(input, { target: { value: 'bad#name' } })

      await userEvent.keyboard('{Enter}')

      expect(findRow('photos')?.status).toBe(STORAGE_ROW_STATUS.EDITING)
      expect(selectedText(input)).toBe('bad#name')
      expect(requests).toEqual([])
    })

    it('discards a new folder on blur', async () => {
      state.addNewFolderPlaceholder(0)
      const input = renderEditing('Untitled folder')
      fireEvent.change(input, { target: { value: 'bad#name' } })

      await userEvent.tab()

      expect(findRow('Untitled folder')).toBeUndefined()
    })
  })
})
