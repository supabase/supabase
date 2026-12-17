// @vitest-environment jsdom
import type { AnyRouter } from '@tanstack/react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

const sentryMocks = vi.hoisted(() => ({
  init: vi.fn(),
  tanstackRouterBrowserTracingIntegration: vi.fn(() => ({
    name: 'TanStackRouterBrowserTracing',
  })),
}))

vi.mock('@sentry/react', () => sentryMocks)

// The integration only needs a router reference to hook navigation events, and
// it is mocked here — a stub stands in for the real router at this boundary.
const fakeRouter = { subscribe: vi.fn() } as unknown as AnyRouter

// sentry.tanstack.ts keeps a module-level `initialized` flag, so each test
// imports a fresh copy of the module.
async function loadInitializer() {
  vi.resetModules()
  const { initSentryTanStackClient } = await import('./sentry.tanstack')
  return initSentryTanStackClient
}

describe('initSentryTanStackClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('does not initialize Sentry during SSR/prerender (no window)', async () => {
    const initSentryTanStackClient = await loadInitializer()
    vi.stubGlobal('window', undefined)

    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.init).not.toHaveBeenCalled()
  })

  it('initializes Sentry in the browser with the shared client options', async () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://public@sentry.example.com/1')
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.init).toHaveBeenCalledTimes(1)
    expect(sentryMocks.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: 'https://public@sentry.example.com/1',
        tracesSampler: expect.any(Function),
      })
    )
  })

  it('removes the prerendered trace meta tags so the pageload starts a new trace', async () => {
    document.head.innerHTML = `
      <meta name="sentry-trace" content="d7246787d7246787d7246787d7246787-8dd0fadf246e9e78-0">
      <meta name="baggage" content="sentry-sample_rate=0.02,sentry-sample_rand=0.457">
      <meta name="viewport" content="width=device-width">
    `
    // Sentry reads the tags while it initializes, so they must be gone by then
    sentryMocks.init.mockImplementationOnce(() => {
      expect(document.querySelector('meta[name="sentry-trace"]')).toBeNull()
      expect(document.querySelector('meta[name="baggage"]')).toBeNull()
    })
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.init).toHaveBeenCalledTimes(1)
    expect(document.querySelector('meta[name="viewport"]')).not.toBeNull()
  })

  it('passes an undefined dsn when NEXT_PUBLIC_SENTRY_DSN is unset (disabled-client no-op)', async () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', undefined)
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)

    // `Sentry.init` without a dsn creates a disabled client, so calling init
    // unconditionally is safe for local/self-hosted builds.
    expect(sentryMocks.init).toHaveBeenCalledTimes(1)
    expect(sentryMocks.init).toHaveBeenCalledWith(expect.objectContaining({ dsn: undefined }))
  })

  it('only initializes once across repeated calls', async () => {
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)
    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.init).toHaveBeenCalledTimes(1)
  })

  it('still initializes in the browser after an earlier SSR call', async () => {
    const initSentryTanStackClient = await loadInitializer()

    // An SSR call must not trip the idempotency guard for the browser call.
    vi.stubGlobal('window', undefined)
    initSentryTanStackClient(fakeRouter)
    expect(sentryMocks.init).not.toHaveBeenCalled()

    vi.unstubAllGlobals()
    initSentryTanStackClient(fakeRouter)
    expect(sentryMocks.init).toHaveBeenCalledTimes(1)
  })

  it('wires the TanStack Router browser tracing integration for the given router', async () => {
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.tanstackRouterBrowserTracingIntegration).toHaveBeenCalledWith(
      fakeRouter,
      expect.any(Object)
    )

    const [options] = sentryMocks.init.mock.calls[0]
    // `integrations` is the function form: Sentry.init calls it with the
    // default integrations (browserSession, globalHandlers, …) and installs
    // whatever it returns, so the defaults must survive the merge.
    expect(options.integrations).toBeTypeOf('function')
    const defaultIntegrations = [{ name: 'BrowserSession' }, { name: 'GlobalHandlers' }]
    const integrations = options.integrations(defaultIntegrations)

    // Defaults passed in by Sentry.init survive the merge.
    expect(integrations).toContainEqual({ name: 'BrowserSession' })
    expect(integrations).toContainEqual({ name: 'GlobalHandlers' })
    expect(integrations).toContainEqual({ name: 'TanStackRouterBrowserTracing' })
  })

  it('opts out of per-asset resource spans', async () => {
    // The Vite build ships ~250 immutable chunks on initial load and the
    // browser tracing integration would make each one a child span of the
    // pageload transaction — over half the project's span volume, enough to
    // trip Sentry's spike protection (FE-4755). `http.client` spans are
    // unaffected: the SDK excludes fetch/xhr initiators from resource spans.
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.tanstackRouterBrowserTracingIntegration).toHaveBeenCalledWith(
      fakeRouter,
      expect.objectContaining({
        ignoreResourceSpans: ['resource.other', 'resource.link', 'resource.script'],
      })
    )
  })

  it('passes the Vercel commit SHA as the release so session envelopes are sent', async () => {
    // The SDK silently drops session envelopes when the client has no release
    // (`Client.sendSession` early-returns) — without this, Release Health
    // sends no /envelope traffic at all.
    vi.stubEnv('NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA', 'abc123commit')
    const initSentryTanStackClient = await loadInitializer()

    initSentryTanStackClient(fakeRouter)

    expect(sentryMocks.init).toHaveBeenCalledWith(
      expect.objectContaining({ release: 'abc123commit' })
    )
  })
})
