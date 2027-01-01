import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { readJson } from '../_shared/helper.ts'
import { createBaseApp, installGlobalErrorHandlers, safeFetch, supabaseCors } from '../_shared/http.ts'
import { deleteProfile, getListProfile, getProfile, setProfile } from '../_shared/profile/helper.ts'

installGlobalErrorHandlers('profile')

// The path the function sees starts with its name ("/profile/..."), on both self-hosted and Supabase Cloud.
// createBaseApp adds CORS, request id, access log, JSON 404 and the error handler.
const app = createBaseApp('profile')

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

export default {
  fetch: safeFetch(
    'profile',
    withSupabase({ auth: 'user', cors: supabaseCors }, async (req: Request, ctx: SupabaseContext) => {
      if (!ctx.userClaims) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return await app.fetch(req, { ctx })
    })
  ),
}
