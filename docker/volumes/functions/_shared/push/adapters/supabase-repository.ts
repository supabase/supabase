import type { SupabaseContext } from 'npm:@supabase/server@^1'
import type { FirebaseReference, UserReference } from '../logic.ts'
import { type PushRepository, RepositoryError } from '../ports.ts'

// @supabase/server doesn't re-export SupabaseClient; take the type from the context instead.
type SupabaseClient = SupabaseContext['supabaseAdmin']

/** PushRepository over the `firebase` schema. The only place push talks to Postgres. */
export const createSupabasePushRepository = (supabaseAdmin: SupabaseClient): PushRepository => {
  const db = () => supabaseAdmin.schema('firebase')

  return {
    async findActiveReferences(fids) {
      const { data, error } = await db().from('reference').select().in('fid', fids).is('stale_date', null)
      if (error) throw new RepositoryError(error.message, error.code)
      return data as FirebaseReference[]
    },

    async getUsers(ids) {
      const { data, error } = await db().rpc('get_users', { p_user_ids: ids })
      if (error) throw new RepositoryError(error.message, error.code)
      return data as UserReference[]
    },

    async markStale(fids) {
      const { error } = await db().from('reference').update({ stale_date: new Date() }).in('fid', fids)
      if (error) throw new RepositoryError(error.message, error.code)
    },
  }
}
