import { expect, test } from 'vitest'

import { getProjectListAriaSort } from './ProjectListSort.utils'

test.each([
  ['name_asc', 'ascending', undefined],
  ['name_desc', 'descending', undefined],
  ['created_asc', undefined, 'ascending'],
  ['created_desc', undefined, 'descending'],
] as const)('only announces the active column for %s', (sort, project, created) => {
  expect(getProjectListAriaSort(sort, 'name')).toBe(project)
  expect(getProjectListAriaSort(sort, 'created')).toBe(created)
})
