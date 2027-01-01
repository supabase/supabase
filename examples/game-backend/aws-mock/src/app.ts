// HTTP app: the /_mock control API, and one catch-all route that routes AWS calls by service.

import { Hono } from 'hono';
import type { Context } from 'hono';
import { type Scenario, validateScenario } from './config.ts';
import { TICKET_STATUSES, type Ticket, type TicketStatus, toApiTicket } from './gamelift/tickets.ts';
import {
  AwsError,
  detectService,
  jsonError,
  parseForm,
  parseJsonBody,
  queryError,
  type Service,
} from './protocol.ts';
import { handleGameLift } from './services/gamelift.ts';
import { handleSns, handleSts, SNS_XMLNS, STS_XMLNS } from './services/query.ts';
import { handleSqs, SQS_ERROR_PREFIX } from './services/sqs.ts';
import { type MockState, resetState } from './state.ts';

export interface AppOptions {
  /** Print one line per AWS request to stdout. */
  logRequests?: boolean
}

export function createApp(state: MockState, options: AppOptions = {}): Hono {
  const app = new Hono()
  app.route('/_mock', controlApi(state))
  app.all('*', (c) => handleAws(c, state, options))
  return app
}

// ---- AWS ---------------------------------------------------------------------------------------

async function handleAws(c: Context, state: MockState, options: AppOptions): Promise<Response> {
  const started = Date.now()
  const text = await c.req.text()
  const headers = c.req.raw.headers
  const url = new URL(c.req.url)
  const form = (headers.get('content-type') ?? '').includes('application/x-www-form-urlencoded') ? parseForm(text) : undefined
  const service = detectService(headers, form)
  const target = headers.get('x-amz-target') ?? ''
  let operation = target.includes('.') ? target.slice(target.indexOf('.') + 1) : (form?.get('Action') ?? `${c.req.method} ${url.pathname}`)

  let response: Response
  try {
    switch (service) {
      case 'gamelift':
        response = handleGameLift(state, operation, parseJsonBody(text))
        break
      case 'sqs':
        response = await handleSqs({ state, operation, input: parseJsonBody(text), origin: url.origin, signal: c.req.raw.signal })
        break
      case 'sns':
      case 'sts': {
        const action = form?.get('Action')
        if (!action) throw new AwsError('MissingAction', 'Expected a form-encoded body with an Action parameter')
        operation = action
        response = service === 'sns' ? handleSns(state, action, form!) : handleSts(state, action)
        break
      }
      default:
        response = c.json({ message: "aws-mock can't tell which AWS service this request is for (no SigV4 scope, X-Amz-Target or Action)" }, 400)
    }
  } catch (error) {
    const awsError = error instanceof AwsError ? error : new AwsError('InternalFailure', String(error), 500)
    if (!(error instanceof AwsError)) console.error(error)
    response = errorResponse(service, awsError)
  }

  const durationMs = Date.now() - started
  state.log.add({
    time: new Date(started).toISOString(),
    service: service ?? 'unknown',
    operation,
    status: response.status,
    durationMs,
    request: text,
    response: await response.clone().text(),
  })
  if (options.logRequests) console.log(`${service ?? 'unknown'}.${operation} ${response.status} ${durationMs}ms`)
  return response
}

function errorResponse(service: Service | undefined, error: AwsError): Response {
  switch (service) {
    case 'sqs':
      return jsonError('1.0', error, SQS_ERROR_PREFIX)
    case 'sns':
      return queryError(SNS_XMLNS, error)
    case 'sts':
      return queryError(STS_XMLNS, error)
    default:
      return jsonError('1.1', error)
  }
}

// ---- control API -------------------------------------------------------------------------------

function controlApi(state: MockState): Hono {
  const api = new Hono()
  const { engine } = state
  const ticketView = (t: Ticket) => ({ ...toApiTicket(t), _mock: { matchId: t.matchId, outcome: t.outcome, manual: t.manual } })

  api.get('/health', (c) => c.json({ ok: true }))

  api.get('/state', (c) => {
    const tickets: Record<string, number> = {}
    for (const t of engine.list()) tickets[t.status] = (tickets[t.status] ?? 0) + 1
    const queues = Object.fromEntries([...state.queues.values()].map((q) => [q.name, q.counts()]))
    return c.json({ tickets, queues, scenario: engine.scenario })
  })

  api.get('/tickets', (c) => c.json({ tickets: engine.list().map(ticketView) }))

  api.get('/tickets/:id', (c) => {
    const ticket = engine.get(c.req.param('id'))
    return ticket ? c.json(ticketView(ticket)) : c.json({ error: 'ticket not found' }, 404)
  })

  // Replaces Mockoon's describe-status switch, per ticket: sets the status now and publishes its
  // event. { "status": "TIMED_OUT", "publishEvent": false } tests the DescribeMatchmaking fallback.
  api.post('/tickets/:id/status', async (c) => {
    const body = await readJson(c)
    const status = body.status as TicketStatus
    if (!TICKET_STATUSES.includes(status)) {
      return c.json({ error: `status must be one of ${TICKET_STATUSES.join(', ')}` }, 400)
    }
    if (!engine.get(c.req.param('id'))) return c.json({ error: 'ticket not found' }, 404)
    return c.json(ticketView(engine.force(c.req.param('id'), status, body.publishEvent !== false)))
  })

  api.get('/scenario', (c) => c.json(engine.scenario))

  // Partial update; nested objects (outcomes, stepDelayMs) merge too.
  api.put('/scenario', async (c) => {
    const patch = (await readJson(c)) as Partial<Scenario>
    const next: Scenario = {
      ...engine.scenario,
      ...patch,
      outcomes: { ...engine.scenario.outcomes, ...patch.outcomes },
      stepDelayMs: { ...engine.scenario.stepDelayMs, ...patch.stepDelayMs },
    }
    try {
      validateScenario(next)
    } catch (error) {
      return c.json({ error: (error as Error).message }, 400)
    }
    engine.scenario = next
    return c.json(next)
  })

  api.post('/reset', (c) => {
    resetState(state)
    return c.json({ reset: true, scenario: engine.scenario })
  })

  api.get('/queues', (c) =>
    c.json({ queues: [...state.queues.values()].map((q) => ({ name: q.name, arn: q.arn, ...q.counts() })) }))

  // Peek without receiving (doesn't change visibility or receive counts), e.g. to inspect the DLQ.
  api.get('/queues/:name/messages', (c) => {
    const queue = state.queues.get(c.req.param('name'))
    if (!queue) return c.json({ error: 'queue not found' }, 404)
    const now = Date.now()
    return c.json({
      messages: queue.peek().map((m) => ({
        messageId: m.messageId,
        body: m.body,
        receiveCount: m.receiveCount,
        visible: m.visibleAt <= now,
        sentAt: new Date(m.sentTimestamp).toISOString(),
      })),
    })
  })

  api.get('/requests', (c) =>
    c.json({
      requests: state.log.list({
        service: c.req.query('service'),
        operation: c.req.query('operation'),
        limit: c.req.query('limit') ? Number(c.req.query('limit')) : undefined,
      }),
    }))

  return api
}

async function readJson(c: Context): Promise<Record<string, unknown>> {
  try {
    const body = await c.req.json()
    return typeof body === 'object' && body !== null ? body : {}
  } catch {
    return {}
  }
}
