import { describe, expect, it, vi } from 'vitest'

import { transformBody } from './generate-guides-markdown'

// these handlers load shared-data with createRequire. vitest cannot follow its extensionless .ts imports
vi.mock('./markdown-schema/ComputeDiskLimitsTable', () => ({ ComputeDiskLimitsTable: vi.fn() }))
vi.mock('./markdown-schema/RegionsList', () => ({
  RegionsList: vi.fn(),
  SmartRegionsList: vi.fn(),
}))
vi.mock('./markdown-schema/SharedData', () => ({ SharedData: vi.fn() }))

describe('transformBody', () => {
  it('writes a $CodeSample as a fenced code block', async () => {
    const markdown = await transformBody(
      '<$CodeSample path="/_internal/fixtures/javascript.js" lines={[[1, 2]]} />',
      {},
      'guide'
    )

    expect(markdown).toContain("```javascript\nconst A = 'A'\nconst B = 3\n\n// ...\n```")
  })

  it('keeps a $CodeSample with no language in a fenced code block', async () => {
    const markdown = await transformBody('<$CodeSample path="/_internal/README.md" />', {}, 'guide')

    expect(markdown).toMatch(/^```\n/m)
  })
})
