import * as Sentry from '@sentry/react'
import type { ErrorInfo } from 'react'

import { getChunkLoadReloadDecision, isChunkLoadError } from '@/lib/chunk-load-error'
import { BASE_PATH, METRICS_ENVIRONMENT } from '@/lib/constants'
import { getMetricFlow, sendFrontendMetric } from '@/lib/frontend-metrics'

const countedErrors = new WeakSet<object>()

/**
 * Counts one `global_crash` metric per caught error. Call it only for crashes
 * that reach the crash screen, not for ones recovered by an automatic reload.
 */
export function reportGlobalCrashMetric(error: unknown) {
  if (METRICS_ENVIRONMENT === undefined) return
  try {
    if (typeof error === 'object' && error !== null) {
      if (countedErrors.has(error)) return
      countedErrors.add(error)
    }
    sendFrontendMetric(
      'global_crash',
      getMetricFlow(window.location.pathname.slice(BASE_PATH.length))
    )
  } catch {
    // Never let metrics break the error handler
  }
}

export const errorBoundaryHandler = (error: Error, _info: ErrorInfo) => {
  // A chunk failure a reload recovers from isn't worth reporting; one that
  // recurs inside the reload guard window is reported below
  if (getChunkLoadReloadDecision(error)) {
    window.location.reload()
    return
  }

  Sentry.withScope(function (scope) {
    scope.setTag('globalErrorBoundary', true)
    if (isChunkLoadError(error)) scope.setTag('chunkLoadError', true)
    const eventId = Sentry.captureException(error)
    // Attach the Sentry event ID to the error object so it can be accessed by the error boundary
    if (eventId && error && typeof error === 'object') {
      ;(error as Error & { sentryId?: string }).sentryId = eventId
    }
  })

  reportGlobalCrashMetric(error)
  console.error(error.stack)
}
