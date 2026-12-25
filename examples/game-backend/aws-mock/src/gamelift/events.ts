// GameLift FlexMatch events, as EventBridge delivers them ("GameLift Matchmaking Event").
// The shape ../gamelift-flexmatch/lambda/lib/models.ts reads. Built from the engine's ticket
// state, so the events and DescribeMatchmaking always agree (same match id, teams, game session and
// player session ids).

import { randomUUID } from 'node:crypto';
import type { Ticket } from './tickets.ts';

export type EventType =
  | 'MatchmakingSearching'
  | 'PotentialMatchCreated'
  | 'AcceptMatch'
  | 'AcceptMatchCompleted'
  | 'MatchmakingSucceeded'
  | 'MatchmakingTimedOut'
  | 'MatchmakingCancelled'
  | 'MatchmakingFailed'

export interface EventContext {
  account: string
  region: string
  matchId?: string
  acceptanceRequired?: boolean
}

export function buildEvent(type: EventType, tickets: Ticket[], context: EventContext): Record<string, unknown> {
  const eventTickets = tickets.map((ticket) => ({
    ticketId: ticket.ticketId,
    startTime: isoSeconds(ticket.startTime),
    players: ticket.players.map((p) => {
      const player: Record<string, unknown> = { playerId: p.PlayerId }
      const team = ticket.teams[p.PlayerId]
      if (type !== 'MatchmakingSearching' && team) player.team = team
      if (type === 'MatchmakingSucceeded' && ticket.gameSession) {
        player.playerSessionId = ticket.gameSession.playerSessions[p.PlayerId]
      }
      if (type === 'AcceptMatch') player.accepted = true
      return player
    }),
  }))
  const gameSessionInfo: Record<string, unknown> = { players: eventTickets.flatMap((t) => t.players) }
  const detail: Record<string, unknown> = { type, tickets: eventTickets, gameSessionInfo }
  const matchId = context.matchId

  switch (type) {
    case 'MatchmakingSearching':
      detail.estimatedWaitTimeSeconds = tickets[0]?.estimatedWaitTime ?? 30
      break
    case 'PotentialMatchCreated':
      Object.assign(detail, {
        matchId,
        acceptanceRequired: context.acceptanceRequired ?? false,
        ...(context.acceptanceRequired ? { acceptanceTimeout: 60 } : {}),
        ruleEvaluationMetrics: [{ ruleName: 'mock', passedCount: 1, failedCount: 0 }],
      })
      break
    case 'AcceptMatch':
      detail.matchId = matchId
      break
    case 'AcceptMatchCompleted':
      Object.assign(detail, { matchId, acceptance: 'Accepted' })
      break
    case 'MatchmakingSucceeded': {
      detail.matchId = matchId
      const session = tickets[0]?.gameSession
      if (session) {
        Object.assign(gameSessionInfo, {
          gameSessionArn: session.arn,
          ipAddress: session.ipAddress,
          dnsName: session.dnsName,
          port: session.port,
        })
      }
      break
    }
    default: {
      const ticket = tickets[0]
      if (ticket?.statusReason) detail.reason = ticket.statusReason
      detail.message = ticket?.statusMessage ?? ''
      if (matchId) detail.matchId = matchId
    }
  }

  const configurationArn = tickets[0]?.configurationArn
  return {
    version: '0',
    id: randomUUID(),
    'detail-type': 'GameLift Matchmaking Event',
    source: 'aws.gamelift',
    account: context.account,
    time: isoSeconds(Date.now()),
    region: context.region,
    resources: configurationArn ? [configurationArn] : [],
    detail,
  }
}

/** EventBridge's time format: ISO 8601 without milliseconds. */
function isoSeconds(ms: number): string {
  return new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z')
}
