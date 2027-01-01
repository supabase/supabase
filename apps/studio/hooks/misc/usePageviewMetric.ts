import { useLocation } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { METRICS_ENVIRONMENT } from '@/lib/constants'
import { getMetricFlow, sendFrontendMetric } from '@/lib/frontend-metrics'

/**
 * Sends one pageview metric on hydration and on every pathname change.
 * Search-param and hash changes are not pageviews.
 */
export function usePageviewMetric() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const lastSentPathname = useRef<string | null>(null)

  useEffect(() => {
    if (METRICS_ENVIRONMENT === undefined) return
    // Guards against the StrictMode effect double-invoke
    if (lastSentPathname.current === pathname) return
    lastSentPathname.current = pathname
    sendFrontendMetric('pageview', getMetricFlow(pathname))
  }, [pathname])
}
