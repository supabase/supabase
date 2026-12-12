import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@sentry/react', () => ({ captureException: vi.fn() }))
vi.mock('common', () => ({ IS_PLATFORM: false, getAccessToken: vi.fn() }))
vi.mock('@/lib/constants', () => ({ API_URL: 'http://localhost', IS_PLATFORM: false }))
vi.mock('@/lib/helpers', () => ({ uuidv4: () => 'test-uuid' }))

// Import after mocks are set up
const { get } = await import('./fetchers')
const { nameRequestSpan, shouldCreateSpanForRequest } = await import('@/lib/request-spans')

const call = get as unknown as (path: string, init: Record<string, unknown>) => Promise<any>

function fakeSpan() {
  return { updateName: vi.fn(), setAttribute: vi.fn() }
}

// Stands in for the Sentry SDK's patched `fetch`, which starts the span and calls
// `onRequestSpanStart` synchronously, before `fetch()` returns
function mockSentryFetch(span: ReturnType<typeof fakeSpan>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(((..._args: unknown[]) => {
    nameRequestSpan(span as never)
    return Promise.resolve(new Response('{}', { headers: { 'Content-Type': 'application/json' } }))
  }) as typeof fetch)
}

beforeEach(() => {
  vi.restoreAllMocks()
})

describe('http.client span naming', () => {
  it('names the span by OpenAPI path template, not the project ref in the URL', async () => {
    const span = fakeSpan()
    mockSentryFetch(span)

    await call('/platform/projects/{ref}/databases', {
      params: { path: { ref: 'abcdefghijklmnopqrst' } },
    })

    expect(span.updateName).toHaveBeenCalledWith('GET /platform/projects/{ref}/databases')
    expect(span.setAttribute).toHaveBeenCalledWith(
      'url.template',
      '/platform/projects/{ref}/databases'
    )
  })

  it('leaves spans for requests outside fetchHandler unnamed', () => {
    const span = fakeSpan()

    nameRequestSpan(span as never)

    expect(span.updateName).not.toHaveBeenCalled()
  })

  it('does not leak one request’s endpoint onto a later span', async () => {
    mockSentryFetch(fakeSpan())
    await call('/platform/projects/{ref}', { params: { path: { ref: 'abc' } } })

    const unrelated = fakeSpan()
    nameRequestSpan(unrelated as never)

    expect(unrelated.updateName).not.toHaveBeenCalled()
  })
})

describe('shouldCreateSpanForRequest', () => {
  it.each([
    ['https://api.supabase.com/platform/telemetry/event', false],
    ['https://api.supabase.com/platform/telemetry/feature-flags', false],
    ['/dashboard/api/status-page', false],
    ['https://api.supabase.com/platform/projects/abc/databases', true],
    ['https://auth.supabase.io/auth/v1/user', true],
    ['not a url', true],
  ])('%s -> %s', (url, expected) => {
    expect(shouldCreateSpanForRequest(url)).toBe(expected)
  })
})
