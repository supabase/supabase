import '../../../../packages/ui/src/lib/testing/popover-polyfill'

import { ReadableStream, TransformStream } from 'node:stream/web'
import { TextDecoder, TextEncoder } from 'node:util'
import { act } from '@testing-library/react'
import { configMocks } from 'jsdom-testing-mocks'
import { MotionGlobalConfig } from 'motion/react'
import { vi } from 'vitest'

// jsdom never runs animation frames, so animated elements would stay at their starting opacity.
// Popups now render inside them rather than in a portal, so they'd look hidden to tests too.
MotionGlobalConfig.skipAnimations = true

configMocks({ act })

// Warning: `restoreMocks: true` in vitest.config.ts will
// cause this global mockImplementation to be **reset**
// before any tests are run!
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

Object.defineProperties(globalThis, {
  TextDecoder: { value: TextDecoder },
  TextEncoder: { value: TextEncoder },
  CSS: {
    value: {
      supports: (_k: any, _v: any) => false,
      escape: (v: any) => v,
    },
  },
  ReadableStream: { value: ReadableStream },
  TransformStream: { value: TransformStream },
})

if (typeof window.localStorage?.getItem !== 'function') {
  const storage = new Map<string, string>()
  const localStoragePolyfill = {
    getItem: vi.fn((key: string) => storage.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      storage.set(key, value)
    }),
    removeItem: vi.fn((key: string) => {
      storage.delete(key)
    }),
    clear: vi.fn(() => {
      storage.clear()
    }),
    key: vi.fn((index: number) => Array.from(storage.keys())[index] ?? null),
    get length() {
      return storage.size
    },
  }

  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: localStoragePolyfill,
  })

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: localStoragePolyfill,
  })
}

window.HTMLElement.prototype.hasPointerCapture = vi.fn()
window.HTMLElement.prototype.scrollIntoView = () => {}

window.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// base ui scroll area calls getAnimations, which jsdom does not have
window.Element.prototype.getAnimations ??= () => []
