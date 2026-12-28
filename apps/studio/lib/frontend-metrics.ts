import { METRICS_ENVIRONMENT } from '@/lib/constants'

const METRICS_ENDPOINT = 'https://misc-functions.vercel.app/api/metrics'

type FrontendMetricName =
  | 'pageview'
  | 'global_crash'
  | 'project_creation_submit'
  | 'project_creation_submit_failed'

type FrontendMetricFlow = 'new_project'

export function getMetricFlow(pathname: string): FrontendMetricFlow | undefined {
  const isNewProjectPage =
    pathname.startsWith('/new/') || pathname.endsWith('/deploy-button/new-project')
  return isNewProjectPage ? 'new_project' : undefined
}

/**
 * Fire-and-forget frontend metric. Sent as text/plain so the request stays
 * CORS-simple (no preflight). Failures are intentionally swallowed.
 */
export function sendFrontendMetric(
  metricName: FrontendMetricName,
  flow?: FrontendMetricFlow
): void {
  if (METRICS_ENVIRONMENT === undefined) return
  try {
    fetch(METRICS_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        environment: METRICS_ENVIRONMENT,
        events: [
          {
            metric_name: metricName,
            value: 1,
            metadata: { app: 'studio', ...(flow !== undefined && { flow }) },
          },
        ],
      }),
    }).catch(() => {})
  } catch {
    // fetch can throw synchronously (e.g. invalid arguments); never surface it
  }
}
