import { describe, expect, it } from 'vitest'

import {
  getAssistantScopeStorageKey,
  isOrgAssistantRoute,
  resolveAssistantScope,
} from './assistant-scope'

const ORG_BASE = {
  projectRef: undefined,
  orgSlug: 'acme',
  pathname: '/org/acme/usage',
  isOrgAssistantEnabled: true,
  isPlatform: true,
}

describe('isOrgAssistantRoute', () => {
  it.each(['/org/acme/usage', '/org/acme/billing', '/org/acme/usage/'])(
    'includes %s',
    (pathname) => {
      expect(isOrgAssistantRoute(pathname)).toBe(true)
    }
  )

  it.each([
    '/org/acme',
    '/org/acme/team',
    '/org/acme/general',
    '/org/acme/usage/extra',
    '/org//usage',
    '/project/abcdefghijklmnopqrst/settings/billing/usage',
    '',
  ])('excludes %s', (pathname) => {
    expect(isOrgAssistantRoute(pathname)).toBe(false)
  })
})

describe('resolveAssistantScope', () => {
  it('is the org on an org page that has the Assistant', () => {
    expect(resolveAssistantScope(ORG_BASE)).toEqual({ type: 'org', orgSlug: 'acme' })
    expect(resolveAssistantScope({ ...ORG_BASE, pathname: '/org/acme/billing' })).toEqual({
      type: 'org',
      orgSlug: 'acme',
    })
  })

  it('is the project whenever one is selected, whatever the flag or page', () => {
    for (const isOrgAssistantEnabled of [true, false]) {
      expect(
        resolveAssistantScope({
          ...ORG_BASE,
          projectRef: 'abcdefghijklmnopqrst',
          isOrgAssistantEnabled,
        })
      ).toEqual({ type: 'project', projectRef: 'abcdefghijklmnopqrst' })
    }
    expect(
      resolveAssistantScope({
        ...ORG_BASE,
        projectRef: 'abcdefghijklmnopqrst',
        pathname: '/project/abcdefghijklmnopqrst',
      })
    ).toEqual({ type: 'project', projectRef: 'abcdefghijklmnopqrst' })
  })

  it('is none with the flag off', () => {
    expect(resolveAssistantScope({ ...ORG_BASE, isOrgAssistantEnabled: false })).toEqual({
      type: 'none',
    })
  })

  it('is none off the platform', () => {
    expect(resolveAssistantScope({ ...ORG_BASE, isPlatform: false })).toEqual({ type: 'none' })
  })

  it('is none on an org page without the Assistant', () => {
    expect(resolveAssistantScope({ ...ORG_BASE, pathname: '/org/acme/team' })).toEqual({
      type: 'none',
    })
  })

  it('is none until the organization has loaded', () => {
    expect(resolveAssistantScope({ ...ORG_BASE, orgSlug: undefined })).toEqual({ type: 'none' })
  })
})

describe('getAssistantScopeStorageKey', () => {
  it('uses the project ref for a project', () => {
    expect(
      getAssistantScopeStorageKey({ type: 'project', projectRef: 'abcdefghijklmnopqrst' })
    ).toBe('abcdefghijklmnopqrst')
  })

  it('prefixes the slug for an org, so it can never equal a project ref', () => {
    expect(getAssistantScopeStorageKey({ type: 'org', orgSlug: 'acme' })).toBe('org:acme')
  })

  it('has no key when there is no scope', () => {
    expect(getAssistantScopeStorageKey({ type: 'none' })).toBeUndefined()
  })
})
