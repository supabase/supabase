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

const legacyFrankfurt = { ...FRANKFURT, cluster_id: 'legacy', accepts_new_pipelines: false }

test.each([
  ['before the replacement', [legacyFrankfurt, FRANKFURT]],
  ['after the replacement', [FRANKFURT, legacyFrankfurt]],
])('skips a closed same-region cluster %s', (_name, regions) => {
  expect(getPreferredClusterId({ ...clusters, regions }, FRANKFURT.region_code)).toBe(
    FRANKFURT.cluster_id
  )
})

test('uses the default when the only matching cluster is closed', () => {
  expect(
    getPreferredClusterId(
      { ...clusters, regions: [SINGAPORE, legacyFrankfurt] },
      FRANKFURT.region_code
    )
  ).toBeUndefined()
})
