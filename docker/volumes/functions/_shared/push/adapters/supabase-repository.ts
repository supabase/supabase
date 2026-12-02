import type { SupabaseContext } from 'npm:@supabase/server@^1'
import type { FirebaseReference, UserReference } from '../logic.ts'
import { type PushRepository, RepositoryError } from '../ports.ts'

// @supabase/server doesn't re-export SupabaseClient; take the type from the context instead.
type SupabaseClient = SupabaseContext['supabaseAdmin']

/** PushRepository over the `firebase` schema. The only place push talks to Postgres. */
export const createSupabasePushRepository = (supabaseAdmin: SupabaseClient): PushRepository => {
  const db = () => supabaseAdmin.schema('firebase')

  return {
    async findStaleReferences(fids) {
      const { data, error } = await db().from('reference').select().in('fid', fids)
      if (error) throw new RepositoryError(error.message, error.code)
      return data as FirebaseReference[]
    },

    async getUsers(ids) {
      const { data, error } = await db().rpc('get_users', { p_user_ids: ids })
      if (error) throw new RepositoryError(error.message, error.code)
      return data as UserReference[]
    },

    async storeStale(fids) {
      const { error } = await db()
        .from('reference')
        .upsert(
          fids.map(f => ({
            fid: f,
            stale_date: new Date() }
          )),
          {
            onConflict: 'fid',
            ignoreDuplicates: true
          }
        )
      if (error) throw new RepositoryError(error.message, error.code)
    },
  }
}
