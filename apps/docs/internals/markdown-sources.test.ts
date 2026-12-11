import { describe, expect, it } from 'vitest'

import { guideSlug, promptSlug } from './markdown-sources'

describe('promptSlug', () => {
  it('places a prompt under ai-tools/ai-prompts by its file name', () => {
    expect(promptSlug('../../examples/prompts/use-realtime.md')).toBe(
      'ai-tools/ai-prompts/use-realtime'
    )
  })
})

describe('guideSlug', () => {
  it('strips the content/guides prefix and .mdx extension, keeping nested path', () => {
    expect(guideSlug('content/guides/ai/vector-columns.mdx')).toBe('ai/vector-columns')
  })

  it('handles a top-level guide', () => {
    expect(guideSlug('content/guides/getting-started.mdx')).toBe('getting-started')
  })
})
