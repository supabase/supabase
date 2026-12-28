import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItemWithColumn } from '../Storage.types'
import { MoveItemsModal } from './MoveItemsModal'
import type { components } from '@/data/api'
import { clickDropdown } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type StorageObject = components['schemas']['StorageObject_Output']

const createFolder = (name: string): StorageObject => ({
  id: null,
  name,
  created_at: null,
  updated_at: null,
  last_accessed_at: null,
  metadata: null,
})

const createFile = (name: string): StorageObject => ({
  id: `id-${name}`,
  name,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  last_accessed_at: '2024-01-01T00:00:00Z',
  metadata: { size: 1024, mimetype: 'image/png' },
})

/** list-v2's `objects` entries require the timestamp fields non-null, unlike the v1 fixture type */
const toV2Object = (file: StorageObject) => ({
  id: file.id!,
  name: file.name,
  created_at: file.created_at!,
  updated_at: file.updated_at!,
  last_accessed_at: file.last_accessed_at!,
  metadata: file.metadata,
})

/** Contents of the fake bucket the picker browses, keyed by folder path */
const BUCKET_CONTENTS: Record<string, StorageObject[]> = {
  '': [
    createFolder('photos'),
    createFolder('photos-old'),
    createFolder('invoices'),
    createFile('avatar.png'),
  ],
  photos: [createFolder('2024'), createFile('beach.png')],
  'photos/2024': [createFolder('q1')],
  'photos/2024/q1': [],
  invoices: [],
}

const mockObjectsList = () => {
  // Used by the picker's main listing and by the folder crawl behind search results
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: async ({ request }) => {
      const body = (await request.json()) as { prefix: string }
      // The real API expects a trailing slash to browse a folder's contents; strip it to match
      // the BUCKET_CONTENTS keys, which mirror path segments without one.
      const path = body.prefix.replace(/\/$/, '')
      const contents = BUCKET_CONTENTS[path] ?? []
      // The real API returns `name` as the full path from the bucket root, with a trailing
      // slash for folders — not the bare name relative to the requested prefix.
      const fullPath = (name: string) => (path ? `${path}/${name}` : name)
      return HttpResponse.json({
        folders: contents
          .filter((object) => object.id === null)
          .map((object) => ({
            name: `${fullPath(object.name)}/`,
          })),
        objects: contents
          .filter((object) => object.id !== null)
          .map((object) => toV2Object({ ...object, name: fullPath(object.name) })),
        hasNext: false,
      })
    },
  })
}

const selectedFile: StorageItemWithColumn = {
  id: 'id-avatar.png',
  name: 'avatar.png',
  type: STORAGE_ROW_TYPES.FILE,
  status: STORAGE_ROW_STATUS.READY,
  metadata: null,
  created_at: null,
  updated_at: null,
  last_accessed_at: null,
  isCorrupted: false,
  columnIndex: 0,
}

const renderModal = (props: Partial<Parameters<typeof MoveItemsModal>[0]> = {}) => {
  const onSelectMove = vi.fn()
  const onSelectCancel = vi.fn()

  customRender(
    <MoveItemsModal
      visible
      projectRef="default"
      bucketId="avatars"
      bucketName="avatars"
      selectedItemsToMove={[selectedFile]}
      openedFolders={[]}
      onSelectCancel={onSelectCancel}
      onSelectMove={onSelectMove}
      {...props}
    />
  )

  return { onSelectMove, onSelectCancel }
}

describe('MoveItemsModal', () => {
  beforeAll(() => {
    // The picker virtualizes its rows, and jsdom reports every element as zero-sized, which
    // would leave the list empty. Give the scroll container a viewport to render into.
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 400 })
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 640 })
  })

  afterAll(() => {
    // @ts-expect-error -- restoring jsdom's own zero-size getters
    delete HTMLElement.prototype.offsetHeight
    // @ts-expect-error -- restoring jsdom's own zero-size getters
    delete HTMLElement.prototype.offsetWidth
  })

  beforeEach(() => {
    mockObjectsList()
  })

  it('names the item, lists folders only, and blocks moving into the current folder', async () => {
    renderModal()

    expect(await screen.findByText('Move avatar.png')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'photos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'invoices' })).toBeInTheDocument()
    expect(screen.queryByText('avatar.png')).not.toBeInTheDocument()
    // Destination defaults to the bucket root, which is where the item already lives
    expect(screen.getByText('avatars', { selector: 'span.font-mono' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Move to avatars' })).toBeAriaDisabled()
  })

  it('marks the destination folder in the search results', async () => {
    const user = userEvent.setup()
    renderModal()

    await user.click(await screen.findByRole('button', { name: 'photos' }))
    await screen.findByRole('button', { name: 'Move to photos' })

    await user.click(screen.getByPlaceholderText('Search folders in avatars...'))
    await user.paste('photos')

    expect(await screen.findByRole('button', { name: 'photos in avatars' })).toHaveAttribute(
      'aria-current',
      'true'
    )
    expect(screen.getByRole('button', { name: 'photos-old in avatars' })).not.toHaveAttribute(
      'aria-current'
    )
  })

  it('keeps paging until it finds folders hidden behind a page of files', async () => {
    const files = Array.from({ length: 200 }, (_, index) => createFile(`file-${index}.png`))
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const body = (await request.json()) as { cursor?: string }
        const isFirstPage = !body.cursor
        return HttpResponse.json(
          isFirstPage
            ? { folders: [], objects: files.map(toV2Object), hasNext: true, nextCursor: 'page-2' }
            : { folders: [{ name: 'buried/' }], objects: [], hasNext: false }
        )
      },
    })

    renderModal()

    expect(await screen.findByRole('button', { name: 'buried' })).toBeInTheDocument()
  })

  it('collapses the middle of a deep path into a dropdown', async () => {
    const user = userEvent.setup()
    renderModal()

    await user.click(await screen.findByRole('button', { name: 'photos' }))
    await user.click(await screen.findByRole('button', { name: '2024' }))
    await user.click(await screen.findByRole('button', { name: 'q1' }))
    await screen.findByRole('button', { name: 'Move to q1' })

    // The bucket and the last two folders stay visible, so only "photos" collapses
    const breadcrumb = screen.getByRole('navigation', { name: 'breadcrumb' })
    expect(within(breadcrumb).getByText('avatars')).toBeInTheDocument()
    expect(within(breadcrumb).getByText('2024')).toBeInTheDocument()
    expect(within(breadcrumb).getByText('q1')).toBeInTheDocument()
    expect(within(breadcrumb).queryByText('photos')).not.toBeInTheDocument()

    clickDropdown(within(breadcrumb).getByLabelText('Show the folders in between'))

    const collapsedItem = await screen.findByRole('menuitem', { name: 'photos' })
    await user.click(collapsedItem)

    expect(await screen.findByRole('button', { name: 'Move to photos' })).toBeInTheDocument()
  })

  it('opens a folder on click and moves items into it', async () => {
    const user = userEvent.setup()
    const { onSelectMove } = renderModal()

    await user.click(await screen.findByRole('button', { name: 'photos' }))

    expect(await screen.findByRole('button', { name: '2024' })).toBeInTheDocument()
    const moveButton = await screen.findByRole('button', { name: 'Move to photos' })
    expect(moveButton).toBeEnabled()

    await user.click(moveButton)
    expect(onSelectMove).toHaveBeenCalledWith('photos')
  })

  it('keeps a shallow path fully visible and navigates back up through the breadcrumb', async () => {
    const user = userEvent.setup()
    renderModal()

    await user.click(await screen.findByRole('button', { name: 'photos' }))
    await screen.findByRole('button', { name: 'Move to photos' })

    // A shallow path stays fully visible, with nothing collapsed
    const breadcrumb = screen.getByRole('navigation', { name: 'breadcrumb' })
    expect(within(breadcrumb).getByText('photos')).toBeInTheDocument()
    expect(
      within(breadcrumb).queryByLabelText('Show the folders in between')
    ).not.toBeInTheDocument()

    await user.click(within(breadcrumb).getByRole('button', { name: 'avatars' }))

    expect(await screen.findByRole('button', { name: 'Move to avatars' })).toBeInTheDocument()
  })

  it('swaps the listing for matching folders while searching and selects one as the destination', async () => {
    const user = userEvent.setup()
    const { onSelectMove } = renderModal()

    await screen.findByRole('button', { name: 'photos' })
    await user.click(screen.getByPlaceholderText('Search folders in avatars...'))
    await user.paste('2024')

    const result = await screen.findByRole('button', { name: '2024 in photos' })
    await waitFor(() => expect(screen.queryByText('invoices')).not.toBeInTheDocument())

    await user.click(result)
    await user.click(await screen.findByRole('button', { name: 'Move to 2024' }))

    expect(onSelectMove).toHaveBeenCalledWith('photos/2024')
  })

  it('follows the cursor while searching to find folders on later pages', async () => {
    const user = userEvent.setup()
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const body = (await request.json()) as { prefix: string; cursor?: string }
        if (body.prefix === '') {
          return HttpResponse.json(
            body.cursor === 'page-2'
              ? { folders: [{ name: 'archive/' }], objects: [], hasNext: false }
              : { folders: [{ name: 'photos/' }], objects: [], hasNext: true, nextCursor: 'page-2' }
          )
        }
        if (body.prefix === 'archive/') {
          return HttpResponse.json({
            folders: [{ name: 'archive/2019/' }],
            objects: [],
            hasNext: false,
          })
        }
        return HttpResponse.json({ folders: [], objects: [], hasNext: false })
      },
    })

    renderModal()

    await screen.findByRole('button', { name: 'photos' })
    await user.click(screen.getByPlaceholderText('Search folders in avatars...'))
    await user.paste('2019')

    expect(await screen.findByRole('button', { name: '2019 in archive' })).toBeInTheDocument()
  })
})
