import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { type SupabaseContext } from 'npm:@supabase/server@^1'

import { createHandlerService } from '../_shared/gamelift/handler-service.ts'
import type { GameLiftDeps } from '../_shared/gamelift/models.ts'
import { readJson } from '../_shared/helper.ts'

export const createApp = (
  makeDeps: (ctx: SupabaseContext) => GameLiftDeps | Promise<GameLiftDeps>
) => {
  const handlerService = async (ctx: SupabaseContext) => createHandlerService(await makeDeps(ctx))

  type Env = { Bindings: { ctx: SupabaseContext } }

  const app = new Hono<Env>().basePath('/gamelift')

  app.use(
    '*',
    cors({
      origin: '*',
      allowHeaders: ['authorization', 'x-client-info', 'apikey', 'content-type'],
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  )

  // list udp ping locations
  app.get('/locations', async (c) => {
    console.debug('locations')
    return (await handlerService(c.env.ctx)).listLocationsHandler()
  })

  app.post('/match', async (c) => {
    console.debug('match')
    const body = await readJson(c.req.raw)
    return (await handlerService(c.env.ctx)).startMatchMakingHandler(body)
  })

  app.get('/match/:matchId', async (c) => {
    console.debug('/match/:matchId')
    return (await handlerService(c.env.ctx)).getUserMatchByTicketHandler(c.req.param('matchId'))
  })

  app.notFound((c) => c.json({ error: `No route for ${c.req.method} ${c.req.path}` }, 404))

  app.onError((err, c) => {
    console.error('gamelift', err)
    return c.json({ error: 'Internal error' }, 500)
  })

  return app
}
