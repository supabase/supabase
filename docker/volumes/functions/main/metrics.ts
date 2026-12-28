import { logInternal } from './logging.ts'

const SCRAPE_TIMEOUT_MS = 2_000
const FAILURE_LOG_INTERVAL_MS = 30_000

type CollectionResult =
  | { metrics: RuntimeMetrics }
  | { status: 500; error: unknown }
  | { status: 503 }

let pendingCollection: Promise<CollectionResult> | undefined
let nextFailureLogAt = 0

function collectMetrics(): Promise<CollectionResult> {
  if (pendingCollection) return pendingCollection

  let timeoutId: number | undefined
  const deadline = new Promise<CollectionResult>((resolve) => {
    timeoutId = setTimeout(() => resolve({ status: 503 }), SCRAPE_TIMEOUT_MS)
  })
  const operation = Promise.resolve()
    .then(() => EdgeRuntime.getRuntimeMetrics())
    .then<CollectionResult, CollectionResult>(
      (metrics) => ({ metrics }),
      (error) => ({ status: 500, error })
    )
    .finally(() => {
      clearTimeout(timeoutId)
      pendingCollection = undefined
    })

  // Keep sharing the result after a timeout until the native operation settles.
  pendingCollection = Promise.race([operation, deadline])
  return pendingCollection
}

type HeapWorker = 'main' | 'event'
type MetricSample = { value: number; worker?: HeapWorker }

function renderFamily(
  name: string,
  type: 'counter' | 'gauge',
  help: string,
  samples: MetricSample[]
): string {
  return [
    `# HELP ${name} ${help}`,
    `# TYPE ${name} ${type}`,
    ...samples.map(({ value, worker }) =>
      worker ? `${name}{worker="${worker}"} ${value}` : `${name} ${value}`
    ),
  ].join('\n')
}

function renderMetrics(metrics: RuntimeMetrics): string {
  const heaps: { worker: HeapWorker; stats: HeapStatistics }[] = [
    { worker: 'main', stats: metrics.mainWorkerHeapStats },
  ]
  if (metrics.eventWorkerHeapStats) {
    heaps.push({ worker: 'event', stats: metrics.eventWorkerHeapStats })
  }

  const families = [
    renderFamily(
      'edge_functions_in_flight_requests',
      'gauge',
      'Approximate number of outstanding runtime HTTP requests, including scrapes.',
      [{ value: Math.max(0, metrics.receivedRequestsCount - metrics.handledRequestsCount) }]
    ),
    renderFamily(
      'edge_functions_active_workers',
      'gauge',
      'User workers registered in the pool, including idle workers.',
      [{ value: metrics.activeUserWorkersCount }]
    ),
    renderFamily(
      'edge_functions_retired_workers_total',
      'counter',
      'Total user workers retired from the pool, across all reasons.',
      [{ value: metrics.retiredUserWorkersCount }]
    ),
    renderFamily(
      'edge_functions_received_requests_total',
      'counter',
      'Total HTTP requests accepted by the runtime, including scrapes.',
      [{ value: metrics.receivedRequestsCount }]
    ),
    renderFamily(
      'edge_functions_handled_requests_total',
      'counter',
      'Total HTTP requests marked handled by the runtime, including scrapes.',
      [{ value: metrics.handledRequestsCount }]
    ),
    renderFamily(
      'edge_functions_heap_used_bytes',
      'gauge',
      'V8 heap bytes in use by the main or event worker.',
      heaps.map(({ worker, stats }) => ({ worker, value: stats.usedHeapSize }))
    ),
    renderFamily(
      'edge_functions_heap_external_bytes',
      'gauge',
      'External memory bytes tracked by V8 for the main or event worker.',
      heaps.map(({ worker, stats }) => ({ worker, value: stats.externalMemory }))
    ),
  ]
  return families.join('\n') + '\n'
}

export async function handleMetricsRequest(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET' } })
  }

  const result = await collectMetrics()
  if ('status' in result) {
    const now = performance.now()
    if (now >= nextFailureLogAt) {
      nextFailureLogAt = now + FAILURE_LOG_INTERVAL_MS
      if (result.status === 503) {
        logInternal('main', 'warning', 'Runtime metrics collection timed out')
      } else {
        logInternal('main', 'error', 'Runtime metrics collection failed', result.error)
      }
    }
    return new Response(null, { status: result.status })
  }

  return new Response(renderMetrics(result.metrics), {
    headers: { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' },
  })
}
