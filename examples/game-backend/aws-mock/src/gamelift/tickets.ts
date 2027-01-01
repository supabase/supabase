// Matchmaking ticket state, and its DescribeMatchmaking / StartMatchmaking API shape.

import type { Outcome } from '../config.ts';

export type TicketStatus =
  | 'QUEUED'
  | 'SEARCHING'
  | 'REQUIRES_ACCEPTANCE'
  | 'PLACING'
  | 'COMPLETED'
  | 'FAILED'
  | 'TIMED_OUT'
  | 'CANCELLED'

export const TICKET_STATUSES: readonly TicketStatus[] = [
  'QUEUED', 'SEARCHING', 'REQUIRES_ACCEPTANCE', 'PLACING', 'COMPLETED', 'FAILED', 'TIMED_OUT', 'CANCELLED',
]

export const TERMINAL: ReadonlySet<TicketStatus> = new Set(['COMPLETED', 'FAILED', 'TIMED_OUT', 'CANCELLED'])

/** A player as StartMatchmaking takes it; echoed back as given, plus the team once matched. */
export interface Player {
  PlayerId: string
  PlayerAttributes?: Record<string, unknown>
  Team?: string
  LatencyInMs?: Record<string, number>
}

export interface GameSession {
  arn: string
  ipAddress: string
  dnsName: string
  port: number
  /** playerId -> playerSessionId */
  playerSessions: Record<string, string>
}

export interface Ticket {
  ticketId: string
  configurationName: string
  configurationArn: string
  status: TicketStatus
  statusReason: string | undefined
  statusMessage: string | undefined
  /** Epoch ms */
  startTime: number
  endTime: number | undefined
  players: Player[]
  estimatedWaitTime: number
  /** How this ticket is going to end, drawn when it starts searching. */
  outcome: Outcome | undefined
  /** When it started searching (epoch ms). */
  searchStartedAt: number | undefined
  matchId: string | undefined
  /** playerId -> team, assigned when a match is found. */
  teams: Record<string, string>
  gameSession: GameSession | undefined
  /** Set by the control API: the engine no longer moves this ticket on its own. */
  manual: boolean
}

/** The ticket as GameLift returns it (MatchmakingTicket). Timestamps are epoch seconds. */
export function toApiTicket(ticket: Ticket): Record<string, unknown> {
  const api: Record<string, unknown> = {
    TicketId: ticket.ticketId,
    ConfigurationName: ticket.configurationName,
    ConfigurationArn: ticket.configurationArn,
    Status: ticket.status,
    StartTime: ticket.startTime / 1000,
    Players: ticket.players.map((p) => {
      const team = ticket.teams[p.PlayerId] ?? p.Team
      return team ? { ...p, Team: team } : { ...p }
    }),
    EstimatedWaitTime: ticket.estimatedWaitTime,
  }
  if (ticket.statusReason) api.StatusReason = ticket.statusReason
  if (ticket.statusMessage) api.StatusMessage = ticket.statusMessage
  if (ticket.endTime !== undefined) api.EndTime = ticket.endTime / 1000
  if (ticket.status === 'COMPLETED' && ticket.gameSession) {
    const session = ticket.gameSession
    api.GameSessionConnectionInfo = {
      GameSessionArn: session.arn,
      IpAddress: session.ipAddress,
      DnsName: session.dnsName,
      Port: session.port,
      MatchedPlayerSessions: ticket.players.map((p) => ({
        PlayerId: p.PlayerId,
        PlayerSessionId: session.playerSessions[p.PlayerId],
      })),
    }
  }
  return api
}
