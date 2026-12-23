// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { InlineLogo } from './InlineLogo'

const getCopies = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(':scope > span'))

describe('InlineLogo', () => {
  afterEach(cleanup)

  it('has both variants in the markup and lets the theme classes show one', () => {
    const { container } = render(<InlineLogo />)
    const [light, dark] = getCopies(container)

    expect(light.className).toContain('dark:hidden')
    expect(light.innerHTML).toContain('fill="#1F1F1F"')
    expect(light.innerHTML).not.toContain('fill="white"')
    expect(dark.className).toContain('dark:block')
    expect(dark.className).toContain('hidden')
    expect(dark.innerHTML).toContain('fill="white"')
    expect(dark.innerHTML).not.toContain('fill="#1F1F1F"')
  })

  it('labels both copies, since the theme class hides the other from the accessibility tree', () => {
    const { container } = render(<InlineLogo />)

    for (const copy of getCopies(container)) {
      expect(copy.getAttribute('role')).toBe('img')
      expect(copy.getAttribute('aria-label')).toBe('Supabase wordmark')
      expect(copy.hasAttribute('aria-hidden')).toBe(false)
    }
  })

  it('gives every copy its own gradient ids, so a hidden copy cannot take them', () => {
    const { container } = render(
      <>
        <InlineLogo />
        <InlineLogo />
      </>
    )

    const ids = Array.from(container.querySelectorAll('linearGradient')).map(
      (gradient) => gradient.id
    )
    expect(ids).toHaveLength(8)
    expect(new Set(ids).size).toBe(8)
    // every paint reference points at a gradient of its own copy
    for (const copy of Array.from(container.querySelectorAll('svg'))) {
      const own = new Set(Array.from(copy.querySelectorAll('linearGradient')).map((g) => g.id))
      const refs = Array.from(copy.querySelectorAll('path'))
        .map((path) => path.getAttribute('fill') ?? '')
        .filter((fill) => fill.startsWith('url(#'))
        .map((fill) => fill.slice(5, -1))
      expect(refs.length).toBeGreaterThan(0)
      for (const ref of refs) expect(own.has(ref)).toBe(true)
    }
  })

  it('applies the class to both copies', () => {
    const { container } = render(<InlineLogo className="h-9" />)

    for (const copy of getCopies(container)) expect(copy.className).toContain('h-9')
  })
})
