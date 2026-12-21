export interface match {
  id: number
  user_id: string
  ticket_id: string
  status: string
  status_message?: string
  status_reason?: string
  game_session_connection_info?: MatchConnectionInfo
  created_date: Date
  completed_date?: Date
}

export interface MatchConnectionPlayer {
  playerId: string
  team?: string | undefined
  /** Only for the ticket's own players: a game server that validates player sessions admits whoever presents it. */
  playerSessionId?: string | undefined
  accepted?: boolean | undefined
}

/** gamelift.match.game_session_connection_info. The gamelift edge function writes the same shape. */
export interface MatchConnectionInfo {
  gameSessionArn?: string | undefined
  ipAddress?: string | undefined
  dnsName?: string | undefined
  port?: number | undefined
  players: MatchConnectionPlayer[]
}
