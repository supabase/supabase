import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { z } from 'zod'

import { ReadReplicasSection } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/ReadReplicasSection'
import type { components } from '@/data/api'
import { searchBoolean } from '@/lib/search-params'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const addReplicaSearchSchema = z.object({
  addReplica: searchBoolean(),
})

type DatabaseDetailResponse = components['schemas']['DatabaseDetailResponse_Output']
type DatabaseStatusResponse = components['schemas']['DatabaseStatusResponse_Output']
type LoadBalancerDetailResponse = components['schemas']['LoadBalancerDetailResponse_Output']

const { mockUseIsFeatureEnabled } = vi.hoisted(() => ({
  mockUseIsFeatureEnabled: vi.fn(() => ({ infrastructureReadReplicas: true })),
}))

vi.mock('@/hooks/misc/useIsFeatureEnabled', () => ({
  useIsFeatureEnabled: mockUseIsFeatureEnabled,
}))
vi.mock(
  '@/components/interfaces/Settings/Infrastructure/ReadReplicas/AddReadReplicaDialog',
  () => ({
    AddReadReplicaDialog: ({
      open,
      onOpenChange,
    }: {
      open: boolean
      onOpenChange: (open: boolean) => void
    }) =>
      open ? (
        <div role="dialog" aria-label="Add read replica">
          <button type="button" tabIndex={0} onClick={() => onOpenChange(false)}>
            Close dialog
          </button>
        </div>
      ) : null,
  })
)

const addReplicaListMocks = () => {
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/databases',
    response: () =>
      HttpResponse.json<DatabaseDetailResponse[]>([
        {
          cloud_provider: 'AWS',
          connectionString: 'postgresql://postgres:password@db.default.supabase.co:5432/postgres',
          connection_string_read_only:
            'postgresql://postgres:password@db.default.supabase.co:5432/postgres',
          db_host: 'db.default.supabase.co',
          db_name: 'postgres',
          db_port: 5432,
          db_user: 'postgres',
          identifier: 'default',
          inserted_at: '2026-01-01T00:00:00.000Z',
          region: 'us-east-1',
          restUrl: 'https://default.supabase.co',
          size: 't4g.small',
          status: 'ACTIVE_HEALTHY',
        },
      ]),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/databases-statuses',
    response: () => HttpResponse.json<DatabaseStatusResponse[]>([]),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/load-balancers',
    response: () => HttpResponse.json<LoadBalancerDetailResponse[]>([]),
  })
}

describe('ReadReplicasSection', () => {
  beforeEach(() => {
    mockUseIsFeatureEnabled.mockReturnValue({ infrastructureReadReplicas: true })
  })

  test('renders the read replicas section with add CTA and empty state', async () => {
    addReplicaListMocks()

    customRender(<ReadReplicasSection onRecommendCompute={vi.fn()} />, {
      routeId: '/project/$ref/settings/infrastructure/',
      initialUrl: '/project/default/settings/infrastructure',
      searchValidator: addReplicaSearchSchema,
    })

    expect(await screen.findByText('Read replicas')).toBeInTheDocument()
    expect(await screen.findByText('No read replicas')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Add read replica/i }).length).toBeGreaterThan(0)
  })

  test('does not fetch replicas when the feature is disabled', async () => {
    mockUseIsFeatureEnabled.mockReturnValue({ infrastructureReadReplicas: false })

    let fetchedReplicas = false
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/databases',
      response: () => {
        fetchedReplicas = true
        return HttpResponse.json<DatabaseDetailResponse[]>([])
      },
    })

    customRender(<ReadReplicasSection onRecommendCompute={vi.fn()} />, {
      routeId: '/project/$ref/settings/infrastructure/',
      initialUrl: '/project/default/settings/infrastructure',
      searchValidator: addReplicaSearchSchema,
    })

    expect(screen.queryByText('Read replicas')).not.toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(fetchedReplicas).toBe(false)
  })

  test('pushes ?addReplica=true while preserving the #read-replicas hash and clears it on close', async () => {
    addReplicaListMocks()

    const { router } = customRender(<ReadReplicasSection onRecommendCompute={vi.fn()} />, {
      routeId: '/project/$ref/settings/infrastructure/',
      initialUrl: '/project/default/settings/infrastructure#read-replicas',
      searchValidator: addReplicaSearchSchema,
    })
    const initialHistoryLength = router.history.length

    await userEvent.click((await screen.findAllByRole('button', { name: /Add read replica/i }))[0])

    expect(await screen.findByRole('dialog', { name: 'Add read replica' })).toBeInTheDocument()
    await waitFor(() => {
      expect(router.state.location.href).toBe(
        '/project/default/settings/infrastructure?addReplica=true#read-replicas'
      )
    })
    expect(router.history.length).toBe(initialHistoryLength + 1)

    await userEvent.click(screen.getByRole('button', { name: 'Close dialog' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Add read replica' })).not.toBeInTheDocument()
      expect(router.state.location.href).toBe(
        '/project/default/settings/infrastructure#read-replicas'
      )
    })
  })
})
