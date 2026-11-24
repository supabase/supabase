import { type SupabaseContext, withSupabase } from 'npm:@supabase/server@^1'
import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { oneSignalApiClient, onesignalAppId } from '../_shared/one-signal/models.ts'

/*
push: one edge function, routed with Hono.

  POST   /push/send
  GET    /push/config
  PUT    /push/registrations/{deviceId}
  DELETE /push/registrations/{deviceId}
  PUT    /push/topics/{topic}
  DELETE /push/topics/{topic}

withSupabase checks the user JWT once for every route, then hands the request to Hono with the
Supabase context in c.env. Any route that needs stricter access (e.g. admin-only) must check it itself.
*/

type Env = { Bindings: { ctx: SupabaseContext } }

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

const getConfig = () => {
  return {
    bill: "ben",
    onesignalAppId
  }
}

// Send a notification.
app.post('/send', async (c) => {
  const body = await readJson(c.req.raw)
  // TODO: validate body, then send via OneSignal
  return c.json(notImplemented('POST /push/send', { body }), 501)
})

// Get the client-side push configuration (e.g. the OneSignal app id).
app.get('/config', (c) => {

  console.log('onesignalAppId', onesignalAppId)
  const thing = Deno.env.get('ONESIGNAL_API_APP_ID')
  console.log('thing', thing)
  // TODO: return public config only, never API keys
  return c.json(getConfig())
})

// Register (or update) a device for the signed-in user.
app.put('/registrations/:deviceId', async (c) => {
  const deviceId = c.req.param('deviceId')
  const body = await readJson(c.req.raw)
  // TODO: upsert the registration for c.env.ctx.userClaims?.id
  return c.json(notImplemented('PUT /push/registrations/{deviceId}', { deviceId, body }), 501)
})

// Remove a device registration for the signed-in user.
app.delete('/registrations/:deviceId', (c) => {
  const deviceId = c.req.param('deviceId')
  // TODO: delete the registration for c.env.ctx.userClaims?.id
  return c.json(notImplemented('DELETE /push/registrations/{deviceId}', { deviceId }), 501)
})

// Subscribe the signed-in user to a topic.
app.put('/topics/:topic', (c) => {



  const topic = c.req.param('topic')


  oneSignalApiClient.

  // TODO: subscribe c.env.ctx.userClaims?.id to the topic
  return c.json(notImplemented('PUT /push/topics/{topic}', { topic }), 501)
})

// Unsubscribe the signed-in user from a topic.
app.delete('/topics/:topic', (c) => {
  const topic = c.req.param('topic')
  // TODO: unsubscribe c.env.ctx.userClaims?.id from the topic
  return c.json(notImplemented('DELETE /push/topics/{topic}', { topic }), 501)
})

app.notFound((c) => c.json({ error: `No route for ${c.req.method} ${c.req.path}` }, 404))

app.onError((err, c) => {
  console.error('push', err)
  return c.json({ error: 'Internal error' }, 500)
})

export default {
  fetch: withSupabase({ auth: 'user' }, async (req: Request, ctx: SupabaseContext) => {
    if (!ctx.userClaims) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return await app.fetch(req, { ctx })
  }),
}
