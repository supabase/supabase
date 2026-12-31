import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { BucketFilePickerExplorer } from './BucketFilePickerExplorer'
import { BucketFilePickerStateContextProvider } from './BucketFilePickerState'
import type { components } from '@/data/api'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import {
  mockProjectConnectionDeps,
  mockProjectSettings,
} from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const timestamp = '2026-03-12T12:00:00Z'
const bucket = {
  id: 'images',
  name: 'images',
  public: true,
  owner: 'owner',
  created_at: timestamp,
  updated_at: timestamp,
}

describe('BucketFilePickerHeader', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps the selected ancestor open and dismisses the nested file preview', async () => {
    // Give the virtualized file list a viewport in jsdom.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(400)
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)

    mockProjectGrantContext({ ref: 'default' })
    mockProjectSettings()
    mockProjectConnectionDeps()
    const user = userEvent.setup()
    const folders = ['brand/', 'brand/archive/']
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const { prefix } = (await request.json()) as { prefix: string }
        const child = folders.find((name) => name.startsWith(prefix) && name !== prefix)
        return HttpResponse.json<components['schemas']['StorageListResponseV2_Output']>({
          folders: child ? [{ name: child }] : [],
          objects: child
            ? []
            : [
                {
                  id: 'logo',
                  name: 'brand/archive/logo.png',
                  created_at: timestamp,
                  updated_at: timestamp,
                  last_accessed_at: timestamp,
                  metadata: { size: 1024, mimetype: 'image/png' },
                },
              ],
          hasNext: false,
        })
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/public-url',
      response: { publicUrl: 'https://example.com/brand/archive/logo.png' },
    })

    customRender(
      <BucketFilePickerStateContextProvider bucket={bucket} maxFiles={1}>
        <BucketFilePickerExplorer onSelect={vi.fn()} />
      </BucketFilePickerStateContextProvider>,
      {
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
        routeId: '/project/$ref/auth/oauth-apps',
        initialUrl: '/project/default/auth/oauth-apps',
      }
    )

    await user.click(await screen.findByTitle('brand'))
    await user.click(await screen.findByTitle('archive'))
    await user.click(await screen.findByTitle('logo.png'))
    expect(await screen.findByRole('heading', { name: 'logo.png' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'brand' }))

    expect(screen.getByTitle('archive')).toBeInTheDocument()
    expect(screen.queryByTitle('logo.png')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'logo.png' })).not.toBeInTheDocument()
  })
})
