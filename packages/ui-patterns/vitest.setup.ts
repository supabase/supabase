/// <reference types="@testing-library/jest-dom" />
import '@testing-library/jest-dom/vitest'

import { cleanup, configure } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import { afterEach, vi } from 'vitest'

import '../ui/src/lib/testing/popover-polyfill'

// jsdom never runs animation frames, so animated elements would stay at their starting opacity.
// Popups now render inside them rather than in a portal, so they'd look hidden to tests too.
MotionGlobalConfig.skipAnimations = true

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(function () {
  return {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }
})

// Mock scrollIntoView
Element.prototype.scrollIntoView = vi.fn()

// base ui scroll area calls getAnimations, which jsdom does not have
Element.prototype.getAnimations ??= () => []

// ui-sdk ignores events the browser didn't generate, which includes every Testing Library event.
// Treat all events as trusted so tests can click and type into ui-sdk components.
vi.mock(import('ui-sdk-trusted-events' as string), () => ({
  trusted: () => true,
  trustSent: () => {},
}))

// Text queries skip ui-sdk's hidden live region, which repeats messages for screen readers, and
// closed Select lists, which stay in the page where Radix unmounted them.
configure({
  defaultIgnore: 'script, style, [data-ui-sdk-announcer], [data-slot="select-content"][hidden] *',
})

afterEach(() => {
  cleanup()
})
