import type { components } from 'api-types'
import { HttpResponse } from 'msw'

export const SINGAPORE = {
  cluster_id: '1',
  region_code: 'ap-southeast-1',
  region_name: 'Singapore',
  accepts_new_pipelines: true,
}
export const FRANKFURT = {
  cluster_id: '2',
  region_code: 'eu-central-1',
  region_name: 'Frankfurt',
  accepts_new_pipelines: true,
}

export const pipelineRegionsResponse = (regions = [SINGAPORE, FRANKFURT]) =>
  HttpResponse.json<components['schemas']['PipelineRegionsResponse_Output']>({
    default_cluster_id: SINGAPORE.cluster_id,
    regions,
  })
