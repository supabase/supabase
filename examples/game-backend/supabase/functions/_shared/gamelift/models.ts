import { type MatchmakingTicket } from 'npm:@aws-sdk/client-gamelift'
import { type UserClaims } from 'npm:@supabase/server@^1'

export interface MatchConnectionPlayer {
  playerId: string
  team?: string
  /** Only for the ticket's own players: a game server that validates player sessions admits whoever presents it. */
  playerSessionId?: string
  accepted?: boolean
}

/** gamelift.match.game_session_connection_info. The gamelift-events Lambda writes the same shape. */
export interface MatchConnectionInfo {
  gameSessionArn?: string
  ipAddress?: string
  dnsName?: string
  port?: number
  players: MatchConnectionPlayer[]
}

export type Match = {
  id: number
  ticket_id: string
  status: string
  status_message?: string
  status_reason?: string
  game_session_connection_info?: MatchConnectionInfo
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
    game_session_connection_info: MatchConnectionInfo | undefined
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
