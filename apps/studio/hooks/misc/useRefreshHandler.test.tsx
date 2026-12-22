import { renderHook, act } from '@testing-library/react'
import { test, vi, expect } from 'vitest'

import { useRefreshHandler, getDatabaseInterval } from './useReportDateRange'
import { REPORTS_DATEPICKER_HELPERS as helpers } from '@/components/interfaces/Reports/Reports.constants'
test('24h refresh', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    const h = helpers.find((x) => x.text === 'Last 24 hours')!
    for (const skew of [0, 1]) {
      vi.setSystemTime(new Date('2026-12-19T13:00Z'))
      const change = vi.fn()
      const { result } = renderHook(() =>
        useRefreshHandler(
          { from: '', to: '', isHelper: true, text: h.text },
          [
            {
              ...h,
              calcTo: () => {
                vi.setSystemTime(Date.now() + skew)
                return h.calcTo()
              },
            },
          ],
          change,
          vi.fn()
        )
      )
      await act(async () => result.current())
      const { from, to } = change.mock.calls[0][0]
      expect(Date.parse(to) - Date.parse(from)).toBe(86400000)
      expect(getDatabaseInterval(from, to)).toBe('2m')
    }
  } finally {
    vi.useRealTimers()
  }
})
