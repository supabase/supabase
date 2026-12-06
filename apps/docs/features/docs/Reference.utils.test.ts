import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getFlattenedSections, notFound } = vi.hoisted(() => ({
  getFlattenedSections: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
}))

vi.mock('~/features/docs/Reference.generated.singleton', () => ({ getFlattenedSections }))
vi.mock('next/navigation', () => ({ notFound }))

import { notFoundForNonexistentReferenceSection, parseReferencePath } from './Reference.utils'

describe('reference path handling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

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

  it('allows a known SDK section', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'select', type: 'function' }])

    await notFoundForNonexistentReferenceSection('javascript', 'v2', ['select'])

    expect(notFound).not.toHaveBeenCalled()
  })

  it('throws Next not-found for an unknown SDK version before loading sections', async () => {
    await expect(
      notFoundForNonexistentReferenceSection('javascript', 'v99', ['select'])
    ).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalledOnce()
    expect(getFlattenedSections).not.toHaveBeenCalled()
  })

  it('throws Next not-found for an unknown SDK section', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'select', type: 'function' }])

    await expect(
      notFoundForNonexistentReferenceSection('javascript', 'v2', ['does-not-exist'])
    ).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalledOnce()
  })

  it('uses the first section from a versionless parsed path for not-found validation', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'select', type: 'function' }])
    const parsedPath = parseReferencePath(['python', 'does-not-exist-xyz'])

    if (parsedPath.__type !== 'clientSdk') throw new Error('expected a client SDK path')

    await expect(
      notFoundForNonexistentReferenceSection(
        parsedPath.sdkId,
        parsedPath.maybeVersion ?? 'latest',
        parsedPath.path
      )
    ).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalledOnce()
  })

  it('allows a known self-hosting section', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'introduction', type: 'markdown' }])

    await notFoundForNonexistentReferenceSection('self-hosting-auth', 'latest', ['introduction'])

    expect(notFound).not.toHaveBeenCalled()
  })

  it('throws Next not-found for an unknown self-hosting section', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'introduction', type: 'markdown' }])

    await expect(
      notFoundForNonexistentReferenceSection('self-hosting-auth', 'latest', ['does-not-exist-xyz'])
    ).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalledOnce()
  })
})
