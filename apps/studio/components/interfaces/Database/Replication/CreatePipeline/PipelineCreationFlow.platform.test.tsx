import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'

import { PipelineCreationFlow } from './PipelineCreationFlow'
import type { ReplicationCostEstimateData } from '@/data/replication/cost-estimate-query'
import { PipelineRequestStatusProvider } from '@/state/replication-pipeline-request-status'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('@/components/layouts/Navigation/LayoutHeader/HomeIcon', () => ({
  HomeIcon: () => <a href="/organizations">Supabase home</a>,
}))
vi.mock('@/components/layouts/AppLayout/OrganizationDropdown', () => ({
  OrganizationDropdown: () => <span>Organization</span>,
}))
vi.mock('@/components/layouts/Navigation/NavigationBar/OrgSelector', () => ({
  OrgSelector: () => <span>Organization</span>,
}))
vi.mock('@/components/layouts/AppLayout/ProjectDropdown', () => ({
  ProjectDropdown: () => <span>Project</span>,
}))

mockAnimationsApi()

const readClusterId = (request: Request) => new URL(request.url).searchParams.get('cluster_id')

test.each([
  {
    databaseRegion: 'eu-central-1',
    requestedCluster: '1',
    expectedCluster: '2',
    expectedLocation: 'Frankfurt',
  },
  {
    databaseRegion: 'eu-west-1',
    requestedCluster: '2',
    expectedCluster: null,
    expectedLocation: 'Singapore',
  },
])(
  'uses automatic placement for database region $databaseRegion even when the URL requests a different cluster',
  async ({ databaseRegion, requestedCluster, expectedCluster, expectedLocation }) => {
    addAPIMock({
      method: 'get',
      path: '/platform/replication/regions',
      response: {
        default_cluster_id: '1',
        regions: [
          { cluster_id: '1', region_name: 'Singapore', region_code: 'ap-southeast-1' },
          { cluster_id: '2', region_name: 'Frankfurt', region_code: 'eu-central-1' },
        ],
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: {
        cloud_provider: 'AWS',
        id: 1,
        inserted_at: '2026-01-01T00:00:00.000Z',
        is_branch_enabled: false,
        is_physical_backups_enabled: false,
        name: 'Project',
        organization_id: 1,
        ref: 'default',
        region: databaseRegion,
        status: 'ACTIVE_HEALTHY',
        subscription_id: 'subscription-1',
        connectionString: null,
        db_host: 'db.default.supabase.co',
        high_availability: false,
        integration_source: null,
        restUrl: 'https://default.supabase.co',
        updated_at: '2026-01-01T00:00:00.000Z',
      },
    })
    let sourceIsReady = false
    const preparedClusters: (string | null)[] = []
    const validatedClusters: (string | null)[] = []
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: () =>
        HttpResponse.json<components['schemas']['SourcesResponse_Output']>({
          sources: sourceIsReady
            ? [
                {
                  id: 1,
                  name: 'default',
                  tenant_id: 'default',
                  config: { host: 'localhost', port: 5432, name: 'postgres', username: 'postgres' },
                },
              ]
            : [],
        }),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/replication/:ref/tenants-sources',
      response: ({ request }) => {
        preparedClusters.push(readClusterId(request))
        if (preparedClusters.length === 1 && expectedCluster !== null) {
          return HttpResponse.json<APIErrorBody>({ message: 'Source unavailable' }, { status: 503 })
        }
        sourceIsReady = preparedClusters.length > 1
        return HttpResponse.json<components['schemas']['CreateTenantSourceResponse_Output']>({
          tenant_id: 'default',
          source_id: 1,
        })
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/replication/:ref/destinations/validate',
      response: ({ request }) => {
        validatedClusters.push(readClusterId(request))
        return HttpResponse.json<components['schemas']['ValidateDestinationResponse_Output']>({
          validation_failures: [],
        })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/v2/:ref/sources/:source_id/publications',
      response: { publications: [{ name: 'analytics' }] },
    })

    addAPIMock({
      method: 'get',
      path: '/platform/replication/v2/:ref/sources/:source_id/publications/:publication_name',
      response: {
        name: 'analytics',
        config: {
          type: 'tables',
          tables: [],
          operations: ['insert'],
          publish_via_partition_root: false,
        },
        tables: [],
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources/:source_id/publications/:publication_name/cost-estimate',
      response: () =>
        HttpResponse.json<ReplicationCostEstimateData>({
          currency: 'usd',
          pipeline: { hourly_cost: 0.05, monthly_cost: 36.5 },
          streaming: { rate_per_gb: 3 },
          table_copy: { rate_per_gb: 0.6, total_bytes: 0, total_cost: 0, tables: [] },
        }),
    })

    customRender(
      <PipelineRequestStatusProvider>
        <PipelineCreationFlow availableDestinations={['BigQuery']} onClose={vi.fn()} />
      </PipelineRequestStatusProvider>,
      {
        nuqs: {
          hasMemory: true,
          rateLimitFactor: 1,
          searchParams: `?cluster_id=${requestedCluster}`,
        },
      }
    )
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText(expectedLocation)).toBeVisible()
    expect(screen.queryByRole('combobox', { name: 'Pipeline region' })).not.toBeInTheDocument()
    if (expectedCluster === null) {
      expect(
        screen.getByText(/Pipelines are not yet available in your database region/)
      ).toBeVisible()
    }
    const fields = {
      'Pipeline name': 'Warehouse',
      'Project ID': 'my-project',
      'Dataset ID': 'dataset',
      'Service account key': '{}',
    }
    for (const [name, value] of Object.entries(fields)) {
      fireEvent.change(screen.getByLabelText(name), { target: { value } })
    }
    const continueButton = screen.getByRole('button', { name: 'Continue' })
    await waitFor(() => expect(continueButton).toBeEnabled())
    fireEvent.click(continueButton)
    expect(await screen.findByText('Failed to prepare pipeline region')).toBeVisible()
    expect(validatedClusters).toEqual([])
    if (expectedCluster === null) sourceIsReady = true
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    fireEvent.click(await screen.findByText('Select publication'))
    fireEvent.click(await screen.findByText('analytics'))
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    const review = await screen.findByRole('region', { name: 'Connection review' })
    expect(within(review).getByText(expectedLocation)).toBeVisible()
    expect(
      within(review).queryByRole('combobox', { name: 'Pipeline region' })
    ).not.toBeInTheDocument()
    expect(preparedClusters).toEqual(
      expectedCluster === null ? [expectedCluster] : [expectedCluster, expectedCluster]
    )
    expect(validatedClusters).toEqual([expectedCluster])
  }
)
