import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'

import { createGameliftHelper } from '../_shared/gamelift/gamelift-helper.ts'
import { createSupabaseGameLiftRepository } from '../_shared/gamelift/gamelift-repository.ts'
import { GameLiftDeps } from '../_shared/gamelift/models.ts'
import { installGlobalErrorHandlers, safeFetch, supabaseCors } from '../_shared/http.ts'
import { createApp } from './app.ts'

installGlobalErrorHandlers('gamelift')

const app = createApp(async (ctx: SupabaseContext): Promise<GameLiftDeps> => {
  console.debug('createApp from ctx')

  const { userClaims } = ctx
  // fetch below returns 401 before routing when userClaims is null, so this can't happen.
  if (!userClaims) throw new Error('createApp called without userClaims')

  return {
    gameLiftRepository: createSupabaseGameLiftRepository(ctx.supabaseAdmin),
    gameLiftHelper: createGameliftHelper(),
    userClaims,
  }
})

// withSupabase verifies the user JWT and builds the SupabaseContext. Passing { ctx } as the
// second argument to app.fetch is what makes it available to routes as c.env.ctx.
export default {
  fetch: safeFetch(
    'gamelift',
    withSupabase({ auth: 'user', cors: supabaseCors }, async (req: Request, ctx: SupabaseContext) => {
      if (!ctx.userClaims) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return await app.fetch(req, { ctx })
    })
  ),
}
