import { describe, expect, it, vi } from 'vitest'

vi.mock('~/features/docs/Reference.generated.singleton', () => ({
  getFlattenedSections: vi.fn(),
}))

import { parseReferencePath } from './Reference.utils'

describe('reference path handling', () => {
  it('does not throw for an empty slug', () => {
    expect(parseReferencePath([])).toEqual({ __type: 'UNIMPLEMENTED' })
  })

  it.each([
    {
      slug: ['javascript'],
      expected: { sdkId: 'javascript', maybeVersion: null, maybeCrawlers: null, path: [] },
    },
    {
      slug: ['javascript', 'select', 'nested'],
      expected: {
        sdkId: 'javascript',
        maybeVersion: null,
        maybeCrawlers: null,
        path: ['select', 'nested'],
      },
    },
    {
      slug: ['javascript', 'crawlers', 'select', 'nested'],
      expected: {
        sdkId: 'javascript',
        maybeVersion: null,
        maybeCrawlers: 'crawlers',
        path: ['select', 'nested'],
      },
    },
    {
      slug: ['javascript', 'v2', 'select', 'nested'],
      expected: {
        sdkId: 'javascript',
        maybeVersion: 'v2',
        maybeCrawlers: null,
        path: ['select', 'nested'],
      },
    },
    {
      slug: ['javascript', 'v2', 'crawlers', 'select', 'nested'],
      expected: {
        sdkId: 'javascript',
        maybeVersion: 'v2',
        maybeCrawlers: 'crawlers',
        path: ['select', 'nested'],
      },
    },
  ])('parses SDK paths with or without versions, crawlers, and sections', ({ slug, expected }) => {
    expect(parseReferencePath(slug)).toEqual({ __type: 'clientSdk', ...expected })
  })
})
