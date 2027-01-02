// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ReferenceContentScrollHandler } from './Reference.navigation.client'

vi.mock('next/navigation', () => ({ usePathname: () => '/reference/javascript/select' }))

describe('ReferenceContentScrollHandler', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    Object.defineProperty(HTMLElement.prototype, 'offsetTop', {
      configurable: true,
      get() {
        return this.id === 'select' ? 500 : 0
      },
    })
  })

  afterEach(cleanup)

  it('scrolls to the deep link section on load', () => {
    render(
      <ReferenceContentScrollHandler libPath="javascript" version="v2" isLatestVersion>
        <section id="select" />
      </ReferenceContentScrollHandler>
    )

    expect(window.scrollTo).toHaveBeenCalledWith(0, 440)
  })
})
