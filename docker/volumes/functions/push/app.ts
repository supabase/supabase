import { type AuthConfig, createSupabaseContext, type SupabaseContext } from 'npm:@supabase/server@^1'
import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { createMiddleware } from '@hono/hono/factory'
import { json, readJson } from '../_shared/helper.ts'
import { PushConfigError } from '../_shared/push/config.ts'
import type { PushDeps } from '../_shared/push/ports.ts'
import { createPushService } from '../_shared/push/service.ts'

/*
push: one edge function, routed with Hono.

  POST   /push/send
  GET    /push/config
  PUT    /push/topics/{topic}
  DELETE /push/topics/{topic}

Auth is set per route with requireAuth(mode), which builds the Supabase context and stores it in
c.var.ctx. A route without requireAuth gets no context and no auth check.

This file is HTTP only: auth, parsing, status codes. It reads no env and builds no clients;
dependencies come from makeDeps (real ones in index.ts, built from Vault; fakes in tests).
A PushConfigError from makeDeps (settings missing from Vault) answers 503.
*/

type Env = { Variables: { ctx: SupabaseContext } }

const ALLOWED_METHODS = 'GET, POST, OPTIONS'

/** Verifies the request for the given auth mode(s) and exposes the Supabase context as c.var.ctx. */
const requireAuth = (auth: AuthConfig) =>
  createMiddleware<Env>(async (c, next) => {
    const { data: ctx, error } = await createSupabaseContext(c.req.raw, { auth })
    if (error) {
      console.error('push auth', error.code, error.message, error.hint ?? '', JSON.stringify(error.details ?? {}))
      return Response.json({ error: error.message, code: error.code }, { status: error.status })
    }
    c.set('ctx', ctx)
    await next()
  })

/**
 * Builds the push app. makeDeps runs per request, because the repository wraps that request's
 * supabaseAdmin, and is async because the settings are read from Vault.
 */
export const createApp = (makeDeps: (ctx: SupabaseContext) => PushDeps | Promise<PushDeps>) => {
  const service = async (ctx: SupabaseContext) => createPushService(await makeDeps(ctx))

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

  // Send a notification.
  app.post('/send', requireAuth('secret'), async (c) => {
    const result = await (await service(c.var.ctx)).send(await readJson(c.req.raw))
    switch (result.kind) {
      case 'invalid':
        return json({ error: 'Invalid request', props: result.props }, 400)
      case 'lookup-failed':
        return json(result.error, 500, ALLOWED_METHODS)
      case 'sent':
        return json(result.records, 200, ALLOWED_METHODS)
    }
  })

  // Get the client-side push configuration (e.g. the OneSignal app id), so SDKs (Unity / Unreal) can use it.
  // Only the app id leaves the function; the API key and Firebase service account never do.
  app.get('/config', requireAuth('user'), async (c) =>
    json({ onesignalAppId: (await makeDeps(c.var.ctx)).oneSignalAppId }, 200, ALLOWED_METHODS)
  )

  // Subscribe / unsubscribe the signed-in user to a topic (a OneSignal data tag, usable for segments).
  const topicRoute = (subscribe: boolean) =>
    async (c: { var: Env['Variables']; req: { param: (name: 'topic') => string } }) => {
      const userId = c.var.ctx.userClaims?.id
      if (!userId) return json({ error: 'Unauthorized' }, 401)

      const topic = c.req.param('topic')
      const svc = await service(c.var.ctx)
      const result = subscribe ? await svc.subscribeTopic(userId, topic) : await svc.unsubscribeTopic(userId, topic)
      if (!result.ok) return json({ error: `Unexpected error appending tag; userId: ${userId}, tag: ${topic}` }, 500)
      return json({ tagTopicSubscription: {} }, 200, ALLOWED_METHODS)
    }

  app.put('/topics/:topic', requireAuth('user'), topicRoute(true))
  app.delete('/topics/:topic', requireAuth('user'), topicRoute(false))

  app.notFound((c) => c.json({ error: `No route for ${c.req.method} ${c.req.path}` }, 404))

  app.onError((err, c) => {
    if (err instanceof PushConfigError) {
      console.error('push config', err.message)
      return c.json({ error: err.message }, 503)
    }
    console.error('push', err)
    return c.json({ error: 'Internal error' }, 500)
  })

  return app
}
