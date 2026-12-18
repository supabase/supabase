// ---------------------------------------------------------------------------
// EventBridge envelope
// ---------------------------------------------------------------------------

import type { SQSRecord } from 'aws-lambda'

import type { match } from './db-models.js'

/** Generic EventBridge event. `TDetailType` narrows `detail-type` so unions can be discriminated. */
export interface EventBridgeMessage<TDetailType extends string = string, TDetail = unknown> {
  version: string
  id: string
  'detail-type': TDetailType
  source: string
  account: string
  /** ISO 8601 */
  time: string
  region: string
  /** Matchmaking: configuration ARN. Placement: game session queue ARN. */
  resources: string[]
  detail: TDetail
}

/** Detail shared by every GameLift event: a `type` discriminator plus optional custom data. */
interface GameLiftDetailBase<TType extends string> {
  type: TType
  /** Set from the matchmaking configuration / queue `CustomEventData`, when configured. */
  customEventData?: string
}

export type PlayerGatewayStatus = 'ENABLED' | 'DISABLED'

// ---------------------------------------------------------------------------
// FlexMatch matchmaking events  (detail-type: "GameLift Matchmaking Event")
// https://docs.aws.amazon.com/gamelift/latest/flexmatchguide/match-events.html
// ---------------------------------------------------------------------------

export interface MatchmakingPlayer {
  playerId: string
  /** Assigned once a potential match exists; absent while searching. */
  team?: string
  /** Present once the game session is placed (MatchmakingSucceeded). */
  playerSessionId?: string
  /** Only on AcceptMatch events, once the player has responded. */
  accepted?: boolean
}

export interface MatchmakingTicket {
  ticketId: string
  /** ISO 8601 */
  startTime: string
  players: MatchmakingPlayer[]
}

export interface RuleEvaluationMetric {
  ruleName: string
  passedCount: number
  failedCount: number
}

/** Before placement only `players` is populated. */
export interface MatchmakingGameSessionInfo {
  players: MatchmakingPlayer[]
  gameSessionArn?: string
  ipAddress?: string
  dnsName?: string
  /** A number here, unlike the string `port` on placement events. */
  port?: number
  computeName?: string
  gameSessionLocation?: string
  playerGatewayStatus?: PlayerGatewayStatus
}

/** After placement the connection details are always present. */
export interface PlacedGameSessionInfo extends MatchmakingGameSessionInfo {
  gameSessionArn: string
  ipAddress: string
  dnsName: string
  port: number
}

/**
 * Matchmaking ticket status.
 * https://docs.aws.amazon.com/gameliftservers/latest/apireference/API_MatchmakingTicket.html
 */
export type TicketStatus =
  | 'QUEUED'
  | 'SEARCHING'
  | 'REQUIRES_ACCEPTANCE'
  | 'PLACING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'TIMED_OUT'

interface MatchmakingDetailBase<TType extends string> extends GameLiftDetailBase<TType> {
  tickets: MatchmakingTicket[]
  gameSessionInfo: MatchmakingGameSessionInfo
}

export interface MatchmakingSearchingDetail extends MatchmakingDetailBase<'MatchmakingSearching'> {
  /** Omitted when GameLift has no estimate yet. */
  estimatedWaitTimeSeconds?: number
}

export interface PotentialMatchCreatedDetail extends MatchmakingDetailBase<'PotentialMatchCreated'> {
  matchId: string
  acceptanceRequired: boolean
  /** Seconds; only when `acceptanceRequired` is true. */
  acceptanceTimeout?: number
  ruleEvaluationMetrics: RuleEvaluationMetric[]
}

export interface AcceptMatchDetail extends MatchmakingDetailBase<'AcceptMatch'> {
  matchId: string
}

export interface AcceptMatchCompletedDetail extends MatchmakingDetailBase<'AcceptMatchCompleted'> {
  matchId: string
  acceptance: 'Accepted' | 'Rejected' | 'TimedOut'
}

export interface MatchmakingSucceededDetail extends MatchmakingDetailBase<'MatchmakingSucceeded'> {
  matchId: string
  gameSessionInfo: PlacedGameSessionInfo
}

/** Shared shape of the three terminal failure events. */
interface MatchmakingEndedDetail<TType extends string> extends MatchmakingDetailBase<TType> {
  /** e.g. "TimedOut", "Cancelled", "UNEXPECTED_ERROR" */
  reason?: string
  message: string
  /** Absent if the ticket never reached a potential match. */
  matchId?: string
  ruleEvaluationMetrics?: RuleEvaluationMetric[]
}

export type MatchmakingTimedOutDetail = MatchmakingEndedDetail<'MatchmakingTimedOut'>
export type MatchmakingCancelledDetail = MatchmakingEndedDetail<'MatchmakingCancelled'>
export type MatchmakingFailedDetail = MatchmakingEndedDetail<'MatchmakingFailed'>

export type MatchmakingDetail =
  | MatchmakingSearchingDetail
  | PotentialMatchCreatedDetail
  | AcceptMatchDetail
  | AcceptMatchCompletedDetail
  | MatchmakingSucceededDetail
  | MatchmakingTimedOutDetail
  | MatchmakingCancelledDetail
  | MatchmakingFailedDetail

export type MatchmakingEvent = EventBridgeMessage<'GameLift Matchmaking Event', MatchmakingDetail>
export type FleetStateChangeEvent = EventBridgeMessage<
  'GameLift Fleet State Change',
  MatchmakingDetail
>

// ---------------------------------------------------------------------------
// Game session placement events  (detail-type: "GameLift Queue Placement Event")
// https://docs.aws.amazon.com/gamelift/latest/developerguide/queue-events.html
// ---------------------------------------------------------------------------

interface PlacementDetailBase<TType extends string> extends GameLiftDetailBase<TType> {
  placementId: string
  /** ISO 8601 */
  startTime: string
  /** ISO 8601 */
  endTime: string
}

export interface PlacedPlayerSession {
  playerId: string
  playerSessionId: string
}

export interface PlacementFulfilledDetail extends PlacementDetailBase<'PlacementFulfilled'> {
  /** A string here, unlike the numeric `port` on matchmaking events. */
  port: string
  gameSessionArn: string
  ipAddress: string
  dnsName: string
  gameSessionRegion: string
  gameSessionLocation: string
  playerGatewayStatus?: PlayerGatewayStatus
  computeName?: string
  /** Only when the placement request listed players; absent for FlexMatch-driven placements. */
  placedPlayerSessions?: PlacedPlayerSession[]
}

export type PlacementCancelledDetail = PlacementDetailBase<'PlacementCancelled'>
export type PlacementTimedOutDetail = PlacementDetailBase<'PlacementTimedOut'>
export type PlacementFailedDetail = PlacementDetailBase<'PlacementFailed'>

export type QueuePlacementDetail =
  | PlacementFulfilledDetail
  | PlacementCancelledDetail
  | PlacementTimedOutDetail
  | PlacementFailedDetail

export type QueuePlacementEvent = EventBridgeMessage<
  'GameLift Queue Placement Event',
  QueuePlacementDetail
>

// ---------------------------------------------------------------------------

/** Every GameLift event this Lambda receives from the SQS queue. */
export type GameLiftEvent = MatchmakingEvent | QueuePlacementEvent | FleetStateChangeEvent

export interface GameLiftDataService {
  updateMatchProgress(
    matchmakingEvent:
      | MatchmakingSearchingDetail
      | PotentialMatchCreatedDetail
      | AcceptMatchDetail
      | AcceptMatchCompletedDetail
  ): Promise<match[]>
  updateMatchSucceeded(matchmakingEvent: MatchmakingSucceededDetail): Promise<match[]>
  updateMatchNotSucceeded(
    matchmakingEvent:
      | MatchmakingTimedOutDetail
      | MatchmakingCancelledDetail
      | MatchmakingFailedDetail
  ): Promise<match[]>
  lookupMatchInSupabase(ticketIds: string[]): Promise<match[]>
}

export interface MatchmakingEventProcessor {
  processMatchMakingEvent(matchmakingEvent: MatchmakingEvent): Promise<match[] | undefined>
}

export interface MessageProcessor {
  processMessage(record: SQSRecord): Promise<void>
}
