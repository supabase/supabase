import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { errorBoundaryHandler, reportGlobalCrashMetric } from './globalErrorBoundaryHandler'
import { sendFrontendMetric } from '@/lib/frontend-metrics'

const mocks = vi.hoisted(() => ({
  environment: 'production' as 'production' | 'staging' | undefined,
  basePath: '',
}))

vi.mock('@/lib/constants', () => ({
  get METRICS_ENVIRONMENT() {
    return mocks.environment
  },
  get BASE_PATH() {
    return mocks.basePath
  },
}))

vi.mock('@/lib/frontend-metrics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/frontend-metrics')>()),
  sendFrontendMetric: vi.fn(),
}))

vi.mock('@sentry/react', () => ({
  withScope: (callback: (scope: { setTag: () => void }) => void) => callback({ setTag: vi.fn() }),
  captureException: vi.fn(() => 'event-id'),
}))

const info = { componentStack: '' }

describe('errorBoundaryHandler', () => {
  const reload = vi.fn()
  const originalLocation = window.location

  beforeEach(() => {
    mocks.environment = 'production'
    mocks.basePath = ''
    window.sessionStorage.clear()
    vi.mocked(sendFrontendMetric).mockReset()
    reload.mockClear()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload },
    })
  })

  afterEach(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation })
    vi.restoreAllMocks()
  })

  it('sends one global_crash metric for a caught crash', () => {
    errorBoundaryHandler(new Error('boom'), info)

    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
    expect(sendFrontendMetric).toHaveBeenCalledWith('global_crash', undefined)
  })

  it('tags a crash on the new-project page with its flow under the base path', () => {
    mocks.basePath = '/dashboard'
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, pathname: '/dashboard/new/my-org', reload },
    })

    errorBoundaryHandler(new Error('boom'), info)

    expect(sendFrontendMetric).toHaveBeenCalledWith('global_crash', 'new_project')
  })

  it('sends a global_crash metric in staging', () => {
    mocks.environment = 'staging'

    errorBoundaryHandler(new Error('boom'), info)

    expect(sendFrontendMetric).toHaveBeenCalledWith('global_crash', undefined)
  })

  it('sends nothing when metrics are disabled', () => {
    mocks.environment = undefined

    errorBoundaryHandler(new Error('boom'), info)

    expect(sendFrontendMetric).not.toHaveBeenCalled()
  })

  it('sends nothing for a chunk load error recovered by an automatic reload', () => {
    errorBoundaryHandler(new TypeError('Importing a module script failed.'), info)

    expect(reload).toHaveBeenCalledTimes(1)
    expect(sendFrontendMetric).not.toHaveBeenCalled()
  })

  it('counts a chunk load error that recurs inside the reload guard window', () => {
    errorBoundaryHandler(new TypeError('Importing a module script failed.'), info)
    errorBoundaryHandler(new TypeError('Importing a module script failed.'), info)

    expect(reload).toHaveBeenCalledTimes(1)
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })
})

describe('reportGlobalCrashMetric', () => {
  beforeEach(() => {
    mocks.environment = 'production'
    vi.mocked(sendFrontendMetric).mockReset()
  })

  it('counts the same error object once', () => {
    const error = new Error('boom')

    reportGlobalCrashMetric(error)
    reportGlobalCrashMetric(error)

    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })

  it('does not throw when sending fails', () => {
    vi.mocked(sendFrontendMetric).mockImplementation(() => {
      throw new Error('send failed')
    })

    expect(() => reportGlobalCrashMetric(new Error('boom'))).not.toThrow()
  })
})
