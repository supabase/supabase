import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { fetchWithTimeout, readJson } from '../_shared/helper.ts'
import { createBaseApp, installGlobalErrorHandlers, safeFetch } from '../_shared/http.ts'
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

// How long a database call (via PostgREST) may take before it fails with an error instead of hanging.
const DB_TIMEOUT_MS = Number(Deno.env.get('DB_TIMEOUT_MS') ?? 120_000)

installGlobalErrorHandlers('leaderboard')

// The path the function sees starts with its name ("/leaderboard/..."), on both self-hosted and Supabase Cloud.
// createBaseApp adds CORS, request id, access log, JSON 404 and the error handler.
const app = createBaseApp('leaderboard')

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
  const deviceId = c.req.param('deviceId')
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

export default {
  fetch: safeFetch(
    'leaderboard',
    withSupabase(
      {
        auth: 'user',
        supabaseOptions: { global: { fetch: fetchWithTimeout(DB_TIMEOUT_MS) } },
      },
      async (req: Request, ctx: SupabaseContext) => {
        if (!ctx.userClaims) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }
        return await app.fetch(req, { ctx })
      }
    )
  ),
}
