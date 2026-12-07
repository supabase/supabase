import {
  type GameSessionConnectionInfo,
  type MatchmakingTicket,
} from 'npm:@aws-sdk/client-gamelift'
import { type UserClaims } from 'npm:@supabase/server@^1'

export type Match = {
  id: number
  ticket_id: string
  status: string
  status_message?: string
  status_reason?: string
  game_session_connection_info?: Record<string, unknown>
  created_date: string
  /** false when the user's existing open match was returned instead of a new one. */
  is_new: boolean
}

export interface GameLiftRepository {
  getCreateMatch(userId: string): Promise<Match>
  getMatchByTicketId(userId: string, ticketId: string): Promise<Match>
  updateMatchStatusById(
    matchId: number,
    status: string,
    status_message?: string,
    status_reason?: string
  ): Promise<Match>
  updateMatchFailureById(
    matchId: number,
    status: string,
    status_message?: string,
    status_reason?: string
  ): Promise<Match>
  updateMatchCompletedById(
    matchId: number,
    status: string,
    game_session_connection_info: GameSessionConnectionInfo | undefined
  ): Promise<Match>
}

/** GameLift's LocationModel fields are all optional, so any of these can be missing. */
export interface LocationResponseModel {
  locationName?: string
  locationArn?: string
  udpDomain?: string
  udpPort?: number
}

export interface LatencyMap {
  [awsRegion: string]: number
}

export interface GameLiftMatchRequest extends LatencyMap {}

export interface GameLiftHelper {
  startMatchMakingCommand(
    userId: string,
    ticketId: string,
    latencyInMs: LatencyMap
  ): Promise<MatchmakingTicket>
  describeMatchmakingCommand(ticketIds: string[]): Promise<MatchmakingTicket[]>
  listLocations(): Promise<LocationResponseModel[]>
}

export interface GameLiftDeps {
  gameLiftRepository: GameLiftRepository
  gameLiftHelper: GameLiftHelper
  userClaims: UserClaims
}
