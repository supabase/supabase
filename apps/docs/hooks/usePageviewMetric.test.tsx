// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { StrictMode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { usePageviewMetric } from './usePageviewMetric'
import { sendFrontendMetric } from '@/lib/frontend-metrics'

const mocks = vi.hoisted(() => ({
  isEnabled: true,
  pathname: '/docs/guides/auth',
}))

vi.mock('@/lib/constants', () => ({
  get IS_PREVIEW() {
    return mocks.isEnabled
  },
}))

vi.mock('@/lib/frontend-metrics', () => ({ sendFrontendMetric: vi.fn() }))

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
}))

describe('usePageviewMetric', () => {
  beforeEach(() => {
    vi.mocked(sendFrontendMetric).mockClear()
    mocks.isEnabled = true
    mocks.pathname = '/docs/guides/auth'
  })

  it('sends once on mount and once per pathname change', () => {
    const { rerender } = renderHook(() => usePageviewMetric())
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
    expect(sendFrontendMetric).toHaveBeenCalledWith('pageview')

    mocks.pathname = '/docs/guides/database'
    rerender()
    expect(sendFrontendMetric).toHaveBeenCalledTimes(2)
  })

  it('does not send again on a same-pathname re-render', () => {
    const { rerender } = renderHook(() => usePageviewMetric())

    rerender()
    rerender()
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })

  it('sends once on mount under StrictMode', () => {
    renderHook(() => usePageviewMetric(), { wrapper: StrictMode })
    expect(sendFrontendMetric).toHaveBeenCalledTimes(1)
  })

  it('sends nothing when the gate is off', () => {
    mocks.isEnabled = false
    const { rerender } = renderHook(() => usePageviewMetric())

    mocks.pathname = '/docs/guides/database'
    rerender()
    expect(sendFrontendMetric).not.toHaveBeenCalled()
  })
})
