import { Hono } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { readJson } from '../_shared/helper.ts'
import { deleteProfile, getListProfile, getProfile, setProfile } from '../_shared/profile/helper.ts'

type Env = { Bindings: { ctx: SupabaseContext } }

// The path the function sees starts with its name ("/push/..."), on both self-hosted and Supabase Cloud.
const app = new Hono<Env>().basePath('/profile')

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

// list all profiles
app.get('/', (c) => {
  return getListProfile(c.env.ctx)
})

// single profile
app.get('/:profileId', (c) => {
  return getProfile(c.env.ctx, c.req.param('profileId'))
})

app.post('/:profileId', async (c) => {
  const body = await readJson(c.req.raw)
  return setProfile(c.env.ctx, c.req.param('profileId'), body)
})

app.delete('/:profileId', (c) => {
  return deleteProfile(c.env.ctx, c.req.param('profileId'))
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
