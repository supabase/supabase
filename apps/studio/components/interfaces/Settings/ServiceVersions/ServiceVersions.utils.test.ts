import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getServiceVersionsPath } from './ServiceVersions.utils'

const platform = vi.hoisted(() => ({ value: true }))

vi.mock('common', () => ({
  get IS_PLATFORM() {
    return platform.value
  },
}))

describe('getServiceVersionsPath', () => {
  beforeEach(() => {
    platform.value = true
  })

  it('links to Service versions for a hosted project', () => {
    expect(getServiceVersionsPath('project-ref')).toBe(
      '/project/project-ref/settings/service-versions'
    )
  })

  it('uses the project placeholder while the selected project is unavailable', () => {
    expect(getServiceVersionsPath()).toBe('/project/_/settings/service-versions')
  })

  it('links self-hosted operators to updating instructions instead of the hosted-only page', () => {
    platform.value = false
    expect(getServiceVersionsPath('default')).toBe(
      'https://supabase.com/docs/guides/self-hosting/updating'
    )
  })
})
