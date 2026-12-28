'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { METRICS_ENVIRONMENT } from '@/lib/constants'
import { sendFrontendMetric } from '@/lib/frontend-metrics'

/**
 * Sends one pageview metric on hydration and on every pathname change.
 * Search-param and hash changes are not pageviews. Works in both the app and
 * pages routers.
 */
export function usePageviewMetric() {
  const pathname = usePathname()
  const lastSentPathname = useRef<string | null>(null)

  useEffect(() => {
    if (METRICS_ENVIRONMENT === undefined) return
    // In the pages router the pathname is null until the router is ready
    if (pathname === null) return
    // Guards against the StrictMode effect double-invoke
    if (lastSentPathname.current === pathname) return
    lastSentPathname.current = pathname
    sendFrontendMetric('pageview')
  }, [pathname])
}
