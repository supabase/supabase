import { describe, expect, it, vi } from 'vitest'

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
  it('does not throw for an empty slug', () => {
    expect(parseReferencePath([])).toEqual({ __type: 'UNIMPLEMENTED' })
  })

  it('allows a known SDK section', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'select', type: 'function' }])

    await notFoundForNonexistentReferenceSection('javascript', 'v2', ['select'])

    expect(notFound).not.toHaveBeenCalled()
  })

  it('throws Next not-found for an unknown SDK section', async () => {
    getFlattenedSections.mockResolvedValue([{ slug: 'select', type: 'function' }])

    await expect(
      notFoundForNonexistentReferenceSection('javascript', 'v2', ['does-not-exist'])
    ).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalledOnce()
  })
})
