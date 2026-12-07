import type { GameSessionConnectionInfo } from 'npm:@aws-sdk/client-gamelift'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { RepositoryError } from '../db-error.ts'
import { GameLiftRepository, type Match } from './models.ts'

// @supabase/server doesn't re-export SupabaseClient; take the type from the context instead.
type SupabaseClient = SupabaseContext['supabaseAdmin']

export const createSupabaseGameLiftRepository = (
  supabaseAdmin: SupabaseClient
): GameLiftRepository => {
  const db = () => supabaseAdmin.schema('gamelift')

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
        .select('*')
        .single()
        .returns<Match>()

      console.log('updateMatchStatusById', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      return data as Match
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
        .select('*')
        .single()
        .returns<Match>()

      console.debug('updateMatchFailureById', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      return data as Match
    },

    async updateMatchCompletedById(
      matchId: number,
      status: string,
      game_session_connection_info: GameSessionConnectionInfo | undefined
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
        .select('*')
        .single()
        .returns<Match>()

      console.debug('updateMatchCompletedById', data, error)

      if (error) throw new RepositoryError(error.message, error.code)

      return data as Match
    },
  }
}
