import { describe, expect, test } from 'vitest'

import { fenceCodeBlock, getCodeFence } from './markdown'

describe('getCodeFence', () => {
  test.each([
    ['no backticks', 'select 1', 3],
    ['a triple-backtick run', 'before ``` after', 4],
    ['a five-backtick run', 'a ` b `````', 6],
  ])('outlasts content with %s', (_, content, length) => {
    expect(getCodeFence(content)).toBe('`'.repeat(length))
  })
})

describe('fenceCodeBlock', () => {
  test('closes the fence on its own line for content without a trailing newline', () => {
    expect(fenceCodeBlock('line 1\nline 2', 'text')).toBe('```text\nline 1\nline 2\n```')
  })

  test('does not add a blank line for content ending in a newline', () => {
    expect(fenceCodeBlock('select 1;\n', 'sql')).toBe('```sql\nselect 1;\n```')
  })

  test('keeps content containing a fence inside a longer fence', () => {
    expect(fenceCodeBlock('```\n# heading\n```')).toBe('````\n```\n# heading\n```\n````')
  })
})
