import { type AuthConfig, createSupabaseContext, type SupabaseContext } from 'npm:@supabase/server@^1'
import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { createMiddleware } from '@hono/hono/factory'
import { getConfig, sendPushNotification, tagTopicSubscription } from '../_shared/one-signal/helper.ts'

/*
push: one edge function, routed with Hono.

  POST   /push/send
  GET    /push/config
  PUT    /push/registrations/{deviceId}
  DELETE /push/registrations/{deviceId}
  PUT    /push/topics/{topic}
  DELETE /push/topics/{topic}

Auth is set per route with requireAuth(mode), which builds the Supabase context and stores it in
c.var.ctx. A route without requireAuth gets no context and no auth check.
*/

type Env = { Variables: { ctx: SupabaseContext } }

/** Verifies the request for the given auth mode(s) and exposes the Supabase context as c.var.ctx. */
const requireAuth = (auth: AuthConfig) =>
  createMiddleware<Env>(async (c, next) => {
    const { data: ctx, error } = await createSupabaseContext(c.req.raw, { auth })
    if (error) {
      console.error('push auth', error.code, error.message)
      return Response.json({ error: error.message, code: error.code }, { status: error.status })
    }
    c.set('ctx', ctx)
    await next()
  })

// The path the function sees starts with its name ("/push/..."), on both self-hosted and Supabase Cloud.
const app = new Hono<Env>().basePath('/push')

// Supabase Cloud leaves CORS to the function. Locally, the self-hosted gateway (Envoy) applies its own
// CORS policy to /functions/v1 and replaces these headers, so changes here only show up in the cloud.
app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['authorization', 'x-client-info', 'apikey', 'content-type'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
)

/** Placeholder response for routes that aren't built yet. */
const notImplemented = (route: string, details: Record<string, unknown> = {}) => ({
  error: 'Not implemented',
  route,
  ...details,
})

/** Reads a JSON body, or returns undefined when the body is empty or not valid JSON. */
const readJson = async (req: Request): Promise<unknown> => {
  try {
    return await req.json()
  } catch {
    return undefined
  }
}

// Send a notification.
app.post('/send', requireAuth('secret'), async (c) => {
  const body = await readJson(c.req.raw)
  return sendPushNotification(c.var.ctx, body)
})

// Get the client-side push configuration (e.g. the OneSignal app id).
app.get('/config', requireAuth('user'), (c) => {
  return getConfig()
})

// Subscribe the signed-in user to a topic.
app.put('/topics/:topic', requireAuth('user'), (c) => {
  const topic = c.req.param('topic')
  return tagTopicSubscription(c.var.ctx, topic)
})

// Unsubscribe the signed-in user from a topic.
app.delete('/topics/:topic', requireAuth('user'), (c) => {
  const topic = c.req.param('topic')
  // TODO: unsubscribe c.var.ctx.userClaims?.id from the topic
  return c.json(notImplemented('DELETE /push/topics/{topic}', { topic }), 501)
})

app.notFound((c) => c.json({ error: `No route for ${c.req.method} ${c.req.path}` }, 404))

app.onError((err, c) => {
  console.error('push', err)
  return c.json({ error: 'Internal error' }, 500)
})

export default { fetch: app.fetch }
