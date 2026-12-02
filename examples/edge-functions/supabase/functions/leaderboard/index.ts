import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { readJson } from '../_shared/helper.ts'
import {
  createLeaderboardConfig,
  getLeaderboardConfig,
  getLeaderboardConfigs,
  getLeaderboardPage,
  getUserLeaderboard,
  readJsonObject,
  submitScore,
  updateLeaderboardConfig,
} from '../_shared/leaderboards/helper.ts'

type Env = { Bindings: { ctx: SupabaseContext } }

// The path the function sees starts with its name ("/push/..."), on both self-hosted and Supabase Cloud.
const app = new Hono<Env>().basePath('/leaderboard')

// Supabase Cloud leaves CORS to the function. Locally, the self-hosted gateway (Envoy) applies its own
// CORS policy to /functions/v1 and replaces these headers, so changes here only show up in the cloud.

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['authorization', 'x-client-info', 'apikey', 'content-type'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
)

// list all leaderboard-configs
app.get('/config', (c) => {
  return getLeaderboardConfigs(c.env.ctx)
})

// single leaderboard-config
app.get('/config/:configId', (c) => {
  return getLeaderboardConfig(c.env.ctx, c.req.param('configId'))
})

// create a leaderboard-config (the id is assigned by the database, so it isn't in the URL)
app.post('/config', async (c) => {
  const body = await readJsonObject(c.req.raw)
  if (body instanceof Response) return body
  return createLeaderboardConfig(c.env.ctx, body)
})

// update a leaderboard-config
app.patch('/config/:configId', async (c) => {
  const body = await readJsonObject(c.req.raw)
  if (body instanceof Response) return body
  return updateLeaderboardConfig(c.env.ctx, c.req.param('configId'), body)
})

// submit scores to multiple leaderboards
app.post('/submit', async (c) => {
  const body = await readJson(c.req.raw)
  return submitScore(c.env.ctx, body)
})

app.get('/:leaderboardId', async (c) => {
  const leaderboardId = c.req.param('leaderboardId')
  return getUserLeaderboard(c.env.ctx, leaderboardId)
})

app.post('/:leaderboardId', async (c) => {
  const leaderboardId = c.req.param('leaderboardId')
  const body = await readJson(c.req.raw)
  return getLeaderboardPage(c.env.ctx, leaderboardId, body)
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
