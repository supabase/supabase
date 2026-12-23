import { waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useConnectionStringForReadOps, type Database } from './replicas-query'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const REF = 'project-ref'
const PRIMARY_CONNECTION_STRING = `postgresql://postgres:password@db.${REF}.supabase.co:5432/postgres`

const { mockFlags } = vi.hoisted(() => ({
  mockFlags: { hasLoaded: false, dashboardPreferences: false },
}))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: REF }),
  useFeatureFlags: () => ({ hasLoaded: mockFlags.hasLoaded }),
  useFlag: () => mockFlags.dashboardPreferences,
}))

const replica: Database = {
  identifier: 'replica-1',
  inserted_at: '2026-01-01T00:00:00.000Z',
  status: 'ACTIVE_HEALTHY',
  size: null,
  region: 'us-east-1',
  cloud_provider: 'AWS',
  db_port: 5432,
  db_name: 'postgres',
  db_user: 'postgres',
  restUrl: 'https://replica-1.supabase.co',
  db_host: 'db.replica-1.supabase.co',
  connectionString: 'postgresql://postgres:password@db.replica-1.supabase.co:5432/postgres',
  connection_string_read_only: null,
}

/** Holds `GET /platform/projects/:ref/databases` until released, to show what waits on it. */
const holdReplicaList = () => {
  let release: () => void = () => {}
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/databases',
    response: async () => {
      await gate
      return HttpResponse.json<Database[]>([replica])
    },
  })
  return release
}

const waitForProject = () =>
  new Promise<void>((resolve) => {
    const onResponse = ({ request }: { request: Request }) => {
      if (new URL(request.url).pathname.endsWith(`/platform/projects/${REF}`)) {
        mswServer.events.removeListener('response:mocked', onResponse)
        resolve()
      }
    }
    mswServer.events.on('response:mocked', onResponse)
  })

describe('useConnectionStringForReadOps', () => {
  beforeEach(() => {
    mockFlags.hasLoaded = false
    mockFlags.dashboardPreferences = false
    window.localStorage.clear()
    mockProjectGrantContext({ ref: REF })
  })

  afterEach(() => {
    window.localStorage.clear()
  })

  it('returns the primary without waiting on the replica list or flags when no default database is set', async () => {
    const release = holdReplicaList()

    const { result } = customRenderHook(() => useConnectionStringForReadOps())

    await waitFor(() =>
      expect(result.current).toEqual({
        type: 'primary',
        identifier: REF,
        connectionString: PRIMARY_CONNECTION_STRING,
      })
    )
    release()
  })

  it('waits for the replica list, then reads from the selected replica', async () => {
    window.localStorage.setItem(
      `dashboard-preferences-${REF}`,
      JSON.stringify({ defaultDatabase: 'replica-1' })
    )
    mockFlags.hasLoaded = true
    mockFlags.dashboardPreferences = true
    const release = holdReplicaList()
    const projectLoaded = waitForProject()

    const { result } = customRenderHook(() => useConnectionStringForReadOps())

    await projectLoaded
    expect(result.current.connectionString).toBeUndefined()

    release()
    await waitFor(() =>
      expect(result.current).toEqual({
        type: 'replica',
        identifier: 'replica-1',
        connectionString: replica.connectionString,
      })
    )
  })
})
