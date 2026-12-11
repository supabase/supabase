import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'

import { PipelineCreationFlow } from './PipelineCreationFlow'
import { usePipelineCreationSourceAvailability } from './usePipelineCreationSourceAvailability'
import { projectKeys } from '@/data/projects/keys'
import type { Project } from '@/data/projects/project-detail-query'
import type { ReplicationCostEstimateData } from '@/data/replication/cost-estimate-query'
import { replicationKeys } from '@/data/replication/keys'
import { PipelineRequestStatusProvider } from '@/state/replication-pipeline-request-status'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import {
  createPipelineProjectFixture,
  pipelineRegionsResponse,
} from '@/tests/lib/pipeline-fixtures'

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

function SourceAvailabilityObserver() {
  usePipelineCreationSourceAvailability({ projectRef: 'default', enabled: true })
  return null
}

test.each([
  {
    databaseRegion: 'eu-central-1',
    requestedCluster: '1',
    expectedCluster: '2',
    expectedLocation: 'Frankfurt',
    existingSources: false,
  },
  {
    databaseRegion: 'eu-central-1',
    requestedCluster: '1',
    expectedCluster: '2',
    expectedLocation: 'Frankfurt',
    existingSources: true,
  },
  {
    databaseRegion: 'eu-west-1',
    requestedCluster: '2',
    expectedCluster: null,
    expectedLocation: 'Singapore',
    existingSources: false,
    initialProjectFailure: true,
  },
])(
  'uses automatic placement for database region $databaseRegion with existing sources $existingSources',
  async ({
    databaseRegion,
    requestedCluster,
    expectedCluster,
    expectedLocation,
    existingSources,
    initialProjectFailure = false,
  }) => {
    addAPIMock({
      method: 'get',
      path: '/platform/replication/regions',
      response: () => pipelineRegionsResponse(),
    })
    let projectLookupFails = initialProjectFailure
    const projectResponse = Promise.withResolvers<void>()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: async () => {
        await projectResponse.promise
        if (projectLookupFails) {
          return HttpResponse.json<APIErrorBody>(
            { message: 'Project details unavailable' },
            { status: 500 }
          )
        }
        return HttpResponse.json<components['schemas']['ProjectDetailResponse_Output']>(
          createPipelineProjectFixture(databaseRegion)
        )
      },
    })
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const defaultSourceResponse = Promise.withResolvers<void>()
    let sourceIsReady = existingSources
    const preparedClusters: (string | null)[] = []
    const validatedClusters: (string | null)[] = []
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: async ({ request }) => {
        const isDefault = readClusterId(request) === null
        if (existingSources && isDefault) await defaultSourceResponse.promise
        return HttpResponse.json<components['schemas']['SourcesResponse_Output']>({
          sources:
            sourceIsReady || (isDefault && expectedCluster !== null)
              ? [
                  {
                    id: 1,
                    name: 'default',
                    tenant_id: 'default',
                    config: {
                      host: 'localhost',
                      port: 5432,
                      name: 'postgres',
                      username: 'postgres',
                    },
                  },
                ]
              : [],
        })
      },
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
        {existingSources && <SourceAvailabilityObserver />}
        <PipelineCreationFlow availableDestinations={['BigQuery']} onClose={vi.fn()} />
      </PipelineRequestStatusProvider>,
      {
        queryClient,
        nuqs: {
          hasMemory: true,
          rateLimitFactor: 1,
          searchParams: `?cluster_id=${requestedCluster}`,
        },
      }
    )
    const retryProjectLookup = async () => {
      expect(await screen.findByText('Couldn’t load your database region')).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()
      expect(preparedClusters).toEqual([])
      expect(validatedClusters).toEqual([])
      const retry = screen.getByRole('button', { name: 'Retry' })
      await waitFor(() => expect(retry).toBeEnabled())
      projectLookupFails = false
      fireEvent.click(retry)
    }

    try {
      expect(await screen.findByLabelText('Loading destinations')).toBeVisible()
      const status = screen.getByRole('status', { name: 'Pipeline setup status' })
      expect(status).toHaveTextContent('Loading pipeline creation…')
      expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
      expect(screen.queryByText('Pipeline region', { exact: true })).not.toBeInTheDocument()
      await act(async () => projectResponse.resolve())
      if (initialProjectFailure) await retryProjectLookup()
      await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled())
      expect(screen.getByRole('status', { name: 'Pipeline setup status' })).toBe(status)
      expect(status).toHaveTextContent('Pipeline creation ready')
      fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
      expect(await screen.findByLabelText('Pipeline name')).toBeVisible()
      if (existingSources) {
        await act(async () => defaultSourceResponse.resolve())
        await waitFor(() =>
          expect(queryClient.getQueryState(replicationKeys.sources('default'))?.status).toBe(
            'success'
          )
        )
      }
    } finally {
      projectResponse.resolve()
      defaultSourceResponse.resolve()
    }
    expect(screen.queryByRole('combobox', { name: 'Pipeline region' })).not.toBeInTheDocument()
    if (expectedCluster === null) {
      expect(screen.getByText(expectedLocation)).toBeVisible()
      expect(
        screen.getByText(
          'Pipelines is not yet available in your database region (eu-west-1), so this pipeline uses Singapore.'
        )
      ).toBeVisible()
    } else {
      expect(
        screen.getByText('Selected automatically based on your database region.')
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
    if (existingSources) {
      projectLookupFails = true
      await act(async () => queryClient.resetQueries({ queryKey: projectKeys.detail('default') }))
      await retryProjectLookup()
      expect(await screen.findByLabelText('Pipeline name')).toHaveValue('Warehouse')
    }
    const continueButton = screen.getByRole('button', { name: 'Continue' })
    await waitFor(() => expect(continueButton).toBeEnabled())
    fireEvent.click(continueButton)
    if (!existingSources) {
      expect(await screen.findByText('Failed to prepare pipeline region')).toBeVisible()
      expect(screen.getByRole('status', { name: 'Pipeline setup status' })).toHaveTextContent(
        'Failed to prepare pipeline region.'
      )
      expect(continueButton).toBeDisabled()
      expect(screen.getByText(expectedLocation)).toBeVisible()
      expect(validatedClusters).toEqual([])
      if (expectedCluster === null) {
        sourceIsReady = true
      } else {
        await act(async () => {
          queryClient.setQueryData<Project>(projectKeys.detail('default'), (project) =>
            project ? { ...project, region: 'ap-southeast-1' } : project
          )
        })
        expect(screen.getByText(expectedLocation)).toBeVisible()
      }
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    }
    fireEvent.click(await screen.findByText('Select publication'))
    fireEvent.click(await screen.findByText('analytics'))
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    const review = await screen.findByRole('region', { name: 'Connection review' })
    expect(within(review).getByText(expectedLocation)).toBeVisible()
    expect(within(review).getByText('Pipeline region')).toBeVisible()
    if (expectedCluster === null) {
      expect(
        within(review).getByText(
          'Pipelines is not yet available in your database region (eu-west-1), so this pipeline uses Singapore.'
        )
      ).toBeVisible()
    } else {
      expect(
        within(review).getByText('Selected automatically based on your database region.')
      ).toBeVisible()
    }
    expect(
      within(review).queryByRole('combobox', { name: 'Pipeline region' })
    ).not.toBeInTheDocument()
    const expectedPreparations = expectedCluster === null ? [null] : ['2', '2']
    expect(preparedClusters).toEqual(existingSources ? [] : expectedPreparations)
    expect(validatedClusters).toEqual([expectedCluster])
  }
)
