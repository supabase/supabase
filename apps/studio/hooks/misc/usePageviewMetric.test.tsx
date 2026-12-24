import { renderHook } from '@testing-library/react'
import { StrictMode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { usePageviewMetric } from './usePageviewMetric'
import { sendFrontendMetric } from '@/lib/frontend-metrics'

const mocks = vi.hoisted(() => ({
  environment: 'production' as 'production' | 'staging' | undefined,
  location: { pathname: '/project/abc', search: '', hash: '' },
}))

vi.mock('@/lib/constants', () => ({
  get METRICS_ENVIRONMENT() {
    return mocks.environment
  },
}))

vi.mock('@/lib/frontend-metrics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/frontend-metrics')>()),
  sendFrontendMetric: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  useLocation: ({ select }: { select: (location: typeof mocks.location) => unknown }) =>
    select(mocks.location),
}))

const setLocation = (pathname: string, search = '') => {
  mocks.location = { pathname, search, hash: '' }
}

describe('usePageviewMetric', () => {
  beforeEach(() => {
    vi.mocked(sendFrontendMetric).mockClear()
    mocks.environment = 'production'
    setLocation('/project/abc')
  })

  it('sends once on mount and once per pathname change', () => {
    const { rerender } = renderHook(() => usePageviewMetric())
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)

    setLocation('/project/abc/database')
    rerender()
    expect(sendFrontendMetric).toHaveBeenCalledTimes(2)
  })

  it('does not send again on a search-only change or a same-pathname re-render', () => {
    const { rerender } = renderHook(() => usePageviewMetric())

    setLocation('/project/abc', '?filter=a')
    rerender()
    rerender()
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['/new/my-org', 'new_project'],
    ['/integrations/vercel/my-org/deploy-button/new-project', 'new_project'],
    ['/new', undefined],
    ['/project/abc', undefined],
  ])('tags a pageview on %s with flow %s', (pathname, flow) => {
    setLocation(pathname)
    renderHook(() => usePageviewMetric())
    expect(sendFrontendMetric).toHaveBeenCalledWith('pageview', flow)
  })

  it('sends once on mount under StrictMode', () => {
    renderHook(() => usePageviewMetric(), { wrapper: StrictMode })
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })

  it('sends in staging', () => {
    mocks.environment = 'staging'
    renderHook(() => usePageviewMetric())
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })

  it('sends nothing when metrics are disabled', () => {
    mocks.environment = undefined
    const { rerender } = renderHook(() => usePageviewMetric())

    setLocation('/project/abc/database')
    rerender()
    expect(sendFrontendMetric).not.toHaveBeenCalled()
  })
})
