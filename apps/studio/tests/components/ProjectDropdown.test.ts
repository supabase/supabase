import { expect, test } from 'vitest'

import { sanitizeRoute } from '@/components/layouts/AppLayout/ProjectDropdown.utils'

test('Should sanitize project routes correctly when switching projects by removing project specific parameters', () => {
  expect(sanitizeRoute('/project/$ref')).toBe('/project/$ref')
  expect(sanitizeRoute('/project/$ref/editor')).toBe('/project/$ref/editor')
  expect(sanitizeRoute('/project/$ref/storage/buckets')).toBe('/project/$ref/storage/buckets')

  expect(sanitizeRoute('/project/$ref/editor/$tableId')).toBe('/project/$ref/editor')
  expect(sanitizeRoute('/project/$ref/storage/buckets/$bucketId')).toBe(
    '/project/$ref/storage/buckets'
  )
  expect(sanitizeRoute('/project/$ref/advisors/security/$preset')).toBe(
    '/project/$ref/advisors/security'
  )
})

test.each([
  ['/project/$ref/auth/templates/$templateId', '/project/$ref/auth/templates'],
  ['/project/$ref/database/pipelines/$pipelineId', '/project/$ref/database/pipelines'],
  ['/project/$ref/database/publications/$id', '/project/$ref/database/publications'],
  ['/project/$ref/database/tables/$id', '/project/$ref/database/tables'],
  [
    '/project/$ref/settings/infrastructure/replica/$replicaId',
    '/project/$ref/settings/infrastructure',
  ],
  ['/project/$ref/settings/webhooks/$endpointId', '/project/$ref/settings/webhooks'],
])('keeps the list route when switching projects from %s', (detail, list) => {
  expect(sanitizeRoute(detail)).toBe(list)
})

test.each([
  ['/project/$ref/explorer/query/$id', '/project/$ref/explorer'],
  ['/project/$ref/integrations/$id/$pageId', '/project/$ref/integrations'],
])('returns to the section root when %s has no intermediate list', (detail, section) => {
  expect(sanitizeRoute(detail)).toBe(section)
})
