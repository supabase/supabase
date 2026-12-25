import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { RepositoryError } from '../db-error.ts'
import { GameLiftRepository, type Match, type MatchConnectionInfo } from './models.ts'

// @supabase/server doesn't re-export SupabaseClient; take the type from the context instead.
type SupabaseClient = SupabaseContext['supabaseAdmin']

export const createSupabaseGameLiftRepository = (
  supabaseAdmin: SupabaseClient
): GameLiftRepository => {
  const db = () => supabaseAdmin.schema('gamelift')

  // Updates filter on completed_date is null: the gamelift-events Lambda can record the final
  // status between our read and our write. When it has, nothing is updated and the stored row wins.
  const getMatchById = async (matchId: number): Promise<Match> => {
    const { data, error } = await db()
      .from('match')
      .select('*')
      .eq('id', matchId)
      .single()
      .returns<Match>()

    if (error) throw new RepositoryError(error.message, error.code)

    return data as Match
  }

  return {
    async getCreateMatch(userId: string): Promise<Match> {
      console.log('getCreateMatch', userId)

      const { data, error } = await db()
        .rpc('create_or_get_match', { p_user_id: userId })
        .single()
        .returns<Match>()

      console.log('getCreateMatch', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      const match = data as Match
      if (!match) throw new RepositoryError(`no match returned for user ${userId}`, '5001')
      return match
    },

    async getMatchByTicketId(userId: string, ticketId: string): Promise<Match> {
      console.log('getMatchByTicketId', userId)

      const { data, error } = await db()
        .from('match')
        .select('*')
        .eq('user_id', userId)
        .eq('ticket_id', ticketId)
        .single()
        .returns<Match>()

      console.log('getMatchByTicketId', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      const match = data as Match
      if (!match) throw new RepositoryError(`no match returned for user ${userId}`, '5001')
      return match
    },

    async updateMatchStatusById(
      matchId: number,
      status: string,
      status_message?: string,
      status_reason?: string
    ): Promise<Match> {
      console.debug('updateMatchStatusById', matchId, status, status_message, status_reason)

      const { data, error } = await db()
        .from('match')
        .update({
          status: status,
          status_message: status_message,
          status_reason: status_reason,
        })
        .eq('id', matchId)
        .filter('completed_date', 'is', 'null')
        .select('*')
        .maybeSingle()
        .returns<Match>()

      console.log('updateMatchStatusById', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      return (data as Match | null) ?? (await getMatchById(matchId))
    },

    async updateMatchFailureById(
      matchId: number,
      status: string,
      status_message?: string,
      status_reason?: string
    ): Promise<Match> {
      console.log('updateMatchFailureById', matchId, status, status_message, status_reason)

      const { data, error } = await db()
        .from('match')
        .update({
          status: status,
          status_message: status_message,
          status_reason: status_reason,
          completed_date: new Date(),
        })
        .eq('id', matchId)
        .filter('completed_date', 'is', 'null')
        .select('*')
        .maybeSingle()
        .returns<Match>()

      console.debug('updateMatchFailureById', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      return (data as Match | null) ?? (await getMatchById(matchId))
    },

    async updateMatchCompletedById(
      matchId: number,
      status: string,
      game_session_connection_info: MatchConnectionInfo | undefined
    ): Promise<Match> {
      console.log('updateMatchCompletedById', matchId, status, game_session_connection_info)

      const { data, error } = await db()
        .from('match')
        .update({
          status: status,
          game_session_connection_info: game_session_connection_info,
          completed_date: new Date(),
        })
        .eq('id', matchId)
        .filter('completed_date', 'is', 'null')
        .select('*')
        .maybeSingle()
        .returns<Match>()

      console.debug('updateMatchCompletedById', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      return (data as Match | null) ?? (await getMatchById(matchId))
    },
  }
}
