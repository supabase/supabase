import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { FooterBottomRow } from './Footer'

describe('FooterBottomRow', () => {
  it('renders the default label hidden before the country is known', () => {
    const html = renderToStaticMarkup(<FooterBottomRow />)
    expect(html).toContain('<span class="invisible">Privacy Settings</span>')
  })
})
