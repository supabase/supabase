import { type SupabaseContext } from 'npm:@supabase/server@^1'

import { createHandlerService } from '../_shared/gamelift/handler-service.ts'
import type { GameLiftDeps } from '../_shared/gamelift/models.ts'
import { readJson } from '../_shared/helper.ts'
import { createBaseApp } from '../_shared/http.ts'

export const createApp = (
  makeDeps: (ctx: SupabaseContext) => GameLiftDeps | Promise<GameLiftDeps>
) => {
  const handlerService = async (ctx: SupabaseContext) => createHandlerService(await makeDeps(ctx))

  // createBaseApp adds CORS, request id, access log, JSON 404 and the error handler.
  const app = createBaseApp('gamelift')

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

  return app
}
