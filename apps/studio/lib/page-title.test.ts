import { describe, expect, it, vi } from 'vitest'

import {
  buildStudioPageTitle,
  STUDIO_PAGE_TITLE_SEPARATOR,
  toTelemetryPageTitle,
} from './page-title'

describe('toTelemetryPageTitle', () => {
  it('keeps the page names and drops what the customer named', () => {
    const pageTitle = buildStudioPageTitle({
      entity: 'users',
      section: 'Tables',
      surface: 'Database',
      project: 'Acme Project',
      org: 'Acme Org',
      brand: 'Supabase',
    })

    expect(toTelemetryPageTitle(pageTitle)).toBe(
      `Tables${STUDIO_PAGE_TITLE_SEPARATOR}Database${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it('resolves a title it did not build to the brand', () => {
    expect(toTelemetryPageTitle('users | Acme Project | Acme Org | Supabase')).toBe('Supabase')
  })
})

describe('buildStudioPageTitle', () => {
  it('builds a project-scoped title in most-specific-first order', () => {
    expect(
      buildStudioPageTitle({
        surface: 'Database',
        project: 'Acme Project',
        org: 'Acme Org',
        brand: 'Supabase',
      })
    ).toBe(
      `Database${STUDIO_PAGE_TITLE_SEPARATOR}Acme Project${STUDIO_PAGE_TITLE_SEPARATOR}Acme Org${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it('includes entity and section when provided', () => {
    expect(
      buildStudioPageTitle({
        entity: 'users',
        section: 'Tables',
        surface: 'Database',
        project: 'Acme Project',
        org: 'Acme Org',
        brand: 'Supabase',
      })
    ).toBe(
      `users${STUDIO_PAGE_TITLE_SEPARATOR}Tables${STUDIO_PAGE_TITLE_SEPARATOR}Database${STUDIO_PAGE_TITLE_SEPARATOR}Acme Project${STUDIO_PAGE_TITLE_SEPARATOR}Acme Org${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it('omits missing segments', () => {
    expect(
      buildStudioPageTitle({
        section: 'Authentication',
        project: 'Acme Project',
        brand: 'Supabase',
      })
    ).toBe(
      `Authentication${STUDIO_PAGE_TITLE_SEPARATOR}Acme Project${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it('deduplicates adjacent segments case-insensitively', () => {
    expect(
      buildStudioPageTitle({
        section: 'Database',
        surface: 'database',
        project: 'Acme Project',
        org: 'Acme Org',
        brand: 'Supabase',
      })
    ).toBe(
      `Database${STUDIO_PAGE_TITLE_SEPARATOR}Acme Project${STUDIO_PAGE_TITLE_SEPARATOR}Acme Org${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it('normalizes whitespace in each segment', () => {
    expect(
      buildStudioPageTitle({
        entity: '  hello   world  ',
        surface: '  Edge    Functions ',
        brand: ' Supabase ',
      })
    ).toBe(
      `hello world${STUDIO_PAGE_TITLE_SEPARATOR}Edge Functions${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it('truncates very long segments', () => {
    const longName = 'x'.repeat(80)

    expect(
      buildStudioPageTitle({
        entity: longName,
        surface: 'Table Editor',
        brand: 'Supabase',
      })
    ).toBe(
      `${'x'.repeat(59)}…${STUDIO_PAGE_TITLE_SEPARATOR}Table Editor${STUDIO_PAGE_TITLE_SEPARATOR}Supabase`
    )
  })

  it.each(['🚀', '👩‍💻', 'e\u0301'])('keeps %s intact before the ellipsis', (character) => {
    const prefix = 'x'.repeat(58) + character
    expect(buildStudioPageTitle({ entity: prefix + 'ab', surface: 'SQL Editor' })).toBe(
      `${prefix}…${STUDIO_PAGE_TITLE_SEPARATOR}SQL Editor`
    )
  })

  it('keeps a title segment with exactly 60 visible characters', () => {
    const entity = 'x'.repeat(59) + '👩‍💻'
    expect(buildStudioPageTitle({ entity })).toBe(entity)
  })

  it('loads and truncates emoji safely without Intl.Segmenter', async () => {
    vi.resetModules()
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined })

    try {
      const { buildStudioPageTitle } = await import('./page-title')
      const prefix = 'x'.repeat(58) + '🚀'
      expect(buildStudioPageTitle({ entity: prefix + 'ab' })).toBe(`${prefix}…`)
    } finally {
      vi.unstubAllGlobals()
      vi.resetModules()
    }
  })

  it('supports custom brand titles', () => {
    expect(
      buildStudioPageTitle({
        surface: 'Settings',
        brand: 'Supabase Studio',
      })
    ).toBe(`Settings${STUDIO_PAGE_TITLE_SEPARATOR}Supabase Studio`)
  })
})
