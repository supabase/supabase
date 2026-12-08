import { expect, test } from 'vitest'

import { getPreferredClusterId } from './PipelineClusterScope.utils'
import { FRANKFURT, SINGAPORE } from '@/tests/lib/pipeline-fixtures'

const clusters = {
  default_cluster_id: SINGAPORE.cluster_id,
  regions: [SINGAPORE, FRANKFURT],
}

test.each([
  ['uses the matching non-default cluster', FRANKFURT.region_code, FRANKFURT.cluster_id],
  ['omits the ID for a matching default cluster', SINGAPORE.region_code, undefined],
  ['omits the ID when the database region is unsupported', 'eu-west-1', undefined],
])('%s', (_name, databaseRegion, expectedClusterId) => {
  expect(getPreferredClusterId(clusters, databaseRegion)).toBe(expectedClusterId)
})
