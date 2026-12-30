import { faker } from '@faker-js/faker'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { fireEvent, screen, waitFor } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DeleteBucketModal } from './DeleteBucketModal'
import { ProjectContextProvider } from '@/components/layouts/ProjectLayout/ProjectContext'
import type { DatabasePoliciesData } from '@/data/database-policies/database-policies-query'
import { Bucket } from '@/data/storage/buckets-query'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

// Use the real `useParams` (backed by the TanStack test router) instead of the global stub, so the
// modal sees the `bucketId` of the current URL.
vi.mock('common', async (importOriginal) => importOriginal<typeof import('common')>())

const createStorageRouter = (initialUrl: string) => {
  const rootRoute = createRootRoute()
  const filesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/project/$ref/storage/files',
  })
  const bucketRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/project/$ref/storage/files/buckets/$bucketId',
  })
  return createTestRouter(initialUrl, rootRoute.addChildren([filesRoute, bucketRoute]))
}

const bucket: Bucket = {
  id: 'test',
  name: 'test',
  owner: faker.string.uuid(),
  public: faker.datatype.boolean(),
  allowed_mime_types: faker.helpers.multiple(() => faker.system.mimeType(), {
    count: { min: 1, max: 5 },
  }),
  file_size_limit: faker.number.int({ min: 0, max: 25165824 }),
  type: 'STANDARD',
  created_at: faker.date.recent().toISOString(),
  updated_at: faker.date.recent().toISOString(),
}

const Page = ({ onClose }: { onClose: () => void }) => {
  const [open, setOpen] = useState(false)
  return (
    <ProjectContextProvider projectRef="default">
      <button tabIndex={0} onClick={() => setOpen(true)}>
        Open
      </button>

      <DeleteBucketModal
        visible={open}
        bucket={bucket}
        onClose={() => {
          setOpen(false)
          onClose()
        }}
      />
    </ProjectContextProvider>
  )
}

describe(`DeleteBucketModal`, () => {
  beforeEach(() => {
    // useProjectContext
    addAPIMock({
      method: `get`,
      path: `/platform/projects/:ref`,
      // @ts-expect-error
      response: {
        cloud_provider: 'localhost',
        id: 1,
        inserted_at: '2021-08-02T06:40:40.646Z',
        name: 'Default Project',
        organization_id: 1,
        ref: 'default',
        region: 'local',
        status: 'ACTIVE_HEALTHY',
      },
    })
    // usePaginatedBucketsQuery
    addAPIMock({
      method: `get`,
      path: `/platform/storage/:ref/buckets`,
      response: [bucket],
    })
    // useDatabasePoliciesQuery
    addAPIMock({
      method: `get`,
      path: `/platform/pg-meta/:ref/policies`,
      response: [
        {
          id: faker.number.int({ min: 1 }),
          name: faker.word.noun(),
          action: faker.helpers.arrayElement(['PERMISSIVE', 'RESTRICTIVE']),
          command: faker.helpers.arrayElement(['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'ALL']),
          table: faker.word.noun(),
          table_id: faker.number.int({ min: 1 }),
          check: null,
          definition: null,
          schema: faker.lorem.sentence(),
          roles: faker.helpers.multiple(() => faker.word.noun(), {
            count: { min: 1, max: 5 },
          }),
        },
      ],
    })
    // useBucketDeleteMutation - empty bucket
    addAPIMock({
      method: `post`,
      path: `/platform/storage/:ref/buckets/:id/empty`,
    })
    // useBucketDeleteMutation - poll for empty bucket
    addAPIMock({
      method: `post`,
      path: `/platform/storage/:ref/buckets/:id/objects/list`,
      response: [], // Return empty array to indicate bucket is empty
    })
    // useBucketDeleteMutation - delete bucket
    addAPIMock({
      method: `delete`,
      path: `/platform/storage/:ref/buckets/:id`,
    })
  })

  it(`renders a confirmation dialog`, async () => {
    const onClose = vi.fn()
    const { router } = customRender(<Page onClose={onClose} />, {
      router: createStorageRouter(`/project/default/storage/files`),
    })

    const openButton = screen.getByRole(`button`, { name: `Open` })
    await userEvent.click(openButton)
    await screen.findByRole(`dialog`)

    const input = screen.getByPlaceholderText(`Type bucket name`)
    await userEvent.type(input, `test`)

    const confirmButton = screen.getByRole(`button`, { name: `Delete bucket` })
    fireEvent.click(confirmButton)

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
    expect(router.state.location.href).toStrictEqual(`/project/default/storage/files`)
  })

  it(`navigates from the deleted bucket's page to the buckets list`, async () => {
    const bucketUrl = `/project/default/storage/files/buckets/${bucket.id}?action=delete`
    const onClose = vi.fn()
    const { router } = customRender(<Page onClose={onClose} />, {
      router: createStorageRouter(bucketUrl),
    })

    await userEvent.click(screen.getByRole(`button`, { name: `Open` }))
    await screen.findByRole(`dialog`)

    await userEvent.type(screen.getByPlaceholderText(`Type bucket name`), bucket.id)
    fireEvent.click(screen.getByRole(`button`, { name: `Delete bucket` }))

    await waitFor(() =>
      expect(router.state.location.href).toStrictEqual(`/project/default/storage/files`)
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it(`keeps a policy that was extended to another bucket after it was cached`, async () => {
    const policy = {
      action: `PERMISSIVE` as const,
      command: `SELECT` as const,
      schema: `storage`,
      table: `objects`,
      table_id: 1,
      roles: [`public`],
      definition: `(bucket_id = 'test'::text)`,
      check: null,
    }
    let extendedDefinition = policy.definition
    let policyReads = 0
    const drops: string[] = []

    addAPIMock({
      method: `post`,
      path: `/platform/pg-meta/:ref/query`,
      response: async ({ request }) => {
        const { query } = (await request.json()) as { query: string }
        if (/drop policy/i.test(query)) {
          drops.push(query)
          return HttpResponse.json<DatabasePoliciesData>([])
        }
        policyReads++
        return HttpResponse.json<DatabasePoliciesData>([
          { ...policy, id: 1, name: `shared read`, definition: extendedDefinition },
          { ...policy, id: 2, name: `own read` },
        ])
      },
    })

    customRender(<Page onClose={vi.fn()} />, {
      router: createStorageRouter(`/project/default/storage/files`),
    })

    await userEvent.click(screen.getByRole(`button`, { name: `Open` }))
    await screen.findByRole(`dialog`)
    await waitFor(() => expect(policyReads).toBe(1))
    extendedDefinition = `(bucket_id = ANY (ARRAY['test'::text, 'other'::text]))`

    await userEvent.type(screen.getByPlaceholderText(`Type bucket name`), bucket.id)
    fireEvent.click(screen.getByRole(`button`, { name: `Delete bucket` }))

    await waitFor(() => expect(drops).not.toHaveLength(0))
    expect(drops).toHaveLength(1)
    expect(drops[0]).toContain(`own read`)
  })
})
