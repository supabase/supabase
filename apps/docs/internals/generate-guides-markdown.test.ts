import { DOCS_FEEDBACK_URL } from 'common/markdown-affordance'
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
  it('opens a guide with a note that asks agents to report a wrong page', async () => {
    const markdown = await transformBody('Content.', {}, 'guide')
    const note = markdown.slice(0, markdown.indexOf('\n\n'))

    expect(note).toContain('If this page was wrong')
    expect(note).toContain(`(${DOCS_FEEDBACK_URL})`)
    expect(note).toContain('Send it only after the user says yes')
  })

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
