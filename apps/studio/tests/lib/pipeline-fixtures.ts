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

export const createPipelineProjectFixture = (
  region: string
): components['schemas']['ProjectDetailResponse_Output'] => ({
  cloud_provider: 'AWS',
  id: 1,
  inserted_at: '2026-01-01T00:00:00.000Z',
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Project',
  organization_id: 1,
  ref: 'default',
  region,
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  connectionString: null,
  db_host: 'db.default.supabase.co',
  high_availability: false,
  integration_source: null,
  restUrl: 'https://default.supabase.co',
  updated_at: '2026-01-01T00:00:00.000Z',
})
