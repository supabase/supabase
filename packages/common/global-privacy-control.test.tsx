// @vitest-environment jsdom

import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { useGlobalPrivacyControl } from './global-privacy-control'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

const Probe = () => <>{String(useGlobalPrivacyControl())}</>

const setGpc = (value: unknown) =>
  Object.defineProperty(navigator, 'globalPrivacyControl', { value, configurable: true })

let container: HTMLDivElement
let root: Root

const renderProbe = () => {
  act(() => root.render(<Probe />))
  return container.textContent
}

describe('useGlobalPrivacyControl', () => {
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    Reflect.deleteProperty(navigator, 'globalPrivacyControl')
  })

  it('returns false on the server, even when the browser sends GPC', () => {
    setGpc(true)

    expect(renderToString(<Probe />)).toBe('false')
  })

  it('returns false when the navigator lacks the property', () => {
    expect(renderProbe()).toBe('false')
  })

  it('returns false when GPC is not exactly true', () => {
    setGpc('1')

    expect(renderProbe()).toBe('false')
  })

  it('returns true after mount when GPC is on', () => {
    setGpc(true)

    expect(renderProbe()).toBe('true')
  })
})
