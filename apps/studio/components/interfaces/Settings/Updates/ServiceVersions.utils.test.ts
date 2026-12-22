import { describe, expect, it } from 'vitest'

import { getServiceVersionsPath } from './ServiceVersions.utils'

describe('getServiceVersionsPath', () => {
  it('links to Updates for a project', () => {
    expect(getServiceVersionsPath('project-ref')).toBe('/project/project-ref/settings/updates')
  })

  it('uses the project placeholder while the selected project is unavailable', () => {
    expect(getServiceVersionsPath()).toBe('/project/_/settings/updates')
  })
})
