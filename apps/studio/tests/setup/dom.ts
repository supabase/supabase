import { afterEach, vi } from 'vitest'

// ui-sdk ignores events the browser didn't generate, which includes every Testing Library event.
// Treat all events as trusted so tests can click and type into ui-sdk components.
vi.mock(import('ui-sdk-trusted-events' as string), () => ({
  trusted: () => true,
  trustSent: () => {},
}))

// Pure-logic `.test.ts` files run in the node environment, where these DOM polyfills and
// Testing Library hooks are neither needed nor valid. Files that opt into jsdom with a
// `// @vitest-environment jsdom` docblock still get the full DOM setup.
if (typeof window !== 'undefined') {
  await import('@testing-library/jest-dom/vitest')
  await import('./polyfills')

  const { cleanup, configure } = await import('@testing-library/react')
  // Text queries skip ui-sdk's hidden live region, which repeats messages for screen readers, and
  // closed Select lists, which stay in the page where Radix unmounted them.
  configure({
    defaultIgnore: 'script, style, [data-ui-sdk-announcer], [data-slot="select-content"][hidden] *',
  })
  afterEach(() => {
    cleanup()
  })
}
