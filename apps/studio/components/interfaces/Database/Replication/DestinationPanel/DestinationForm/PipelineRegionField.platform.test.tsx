import { screen } from '@testing-library/react'
import type { platformComponents } from 'api-types'
import { HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { PIPELINE_REGION, PipelineRegionField } from './PipelineRegionField'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

test('shows the API default region as read-only information', async () => {
  addAPIMock({
    method: 'get',
    path: '/platform/replication/regions',
    response: () =>
      HttpResponse.json<platformComponents['schemas']['PipelineRegionsResponse_Output']>({
        default_cluster_id: 'asia-cluster-a',
        regions: [
          {
            cluster_id: 'asia-cluster-a',
            region_code: 'ap-south-1',
            region_name: 'South Asia (Mumbai)',
            accepts_new_pipelines: true,
          },
        ],
      }),
  })

  customRender(<PipelineRegionField />)

  const region = screen.getByText(PIPELINE_REGION.displayName).closest('[aria-live="polite"]')
  expect(region).toHaveAttribute('aria-atomic', 'true')
  expect(region).toContainElement(await screen.findByText('South Asia (Mumbai)'))
  expect(region).toContainElement(screen.getByText('ap-south-1'))
  expect(screen.queryByRole('combobox')).toBeNull()
})
