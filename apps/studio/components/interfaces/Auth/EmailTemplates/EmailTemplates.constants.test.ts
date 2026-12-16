import { describe, expect, it } from 'vitest'

import { AUTH_EMAIL_TEMPLATES_TERMINOLOGY_ANCHOR } from './EmailTemplates.constants'

/**
 * Matches docs `Heading` anchor generation in
 * packages/ui/src/components/CustomHTMLElements/CustomHTMLElements.utils.ts
 */
function docsHeadingToAnchor(heading: string) {
  return heading
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9- ]/g, '')
    .replace(/[ ]/g, '-')
}

describe('EmailTemplates.constants: AUTH_EMAIL_TEMPLATES_TERMINOLOGY_ANCHOR', () => {
  it('matches auth-email-templates.mdx heading slug', () => {
    expect(AUTH_EMAIL_TEMPLATES_TERMINOLOGY_ANCHOR).toBe(docsHeadingToAnchor('Terminology'))
  })
})
