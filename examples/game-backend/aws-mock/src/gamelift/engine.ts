// The matchmaking engine: owns ticket state and moves tickets through the FlexMatch flow.
//
// Every status change updates the ticket (what DescribeMatchmaking returns) and publishes the
// matching event to the events topic, so the polling path and the event path see the same story.
//
//   StartMatchmaking -> QUEUED
//     -> SEARCHING                      MatchmakingSearching          (outcome drawn here)
//        TIMED_OUT / CANCELLED outcome: -> TIMED_OUT / CANCELLED      MatchmakingTimedOut / Cancelled
//        otherwise wait in the pool until matchSize tickets are searching (or relaxAfterMs passes):
//     -> REQUIRES_ACCEPTANCE or PLACING PotentialMatchCreated
//       (acceptance required:           AcceptMatch, then -> PLACING  AcceptMatchCompleted)
//     -> COMPLETED                      MatchmakingSucceeded          (game session assigned)
//        or FAILED                      MatchmakingFailed
//
// A ticket still searching after the configuration's requestTimeoutSeconds times out.

import { randomUUID } from 'node:crypto';
import type { MatchmakingConfig, MockConfig, Outcome, Scenario } from '../config.ts';
import { OUTCOMES } from '../config.ts';
import { AwsError } from '../protocol.ts';
import { buildEvent, type EventType } from './events.ts';
import { TERMINAL, type Player, type Ticket, type TicketStatus } from './tickets.ts';

const ENDED: Record<'TIMED_OUT' | 'CANCELLED' | 'FAILED', { event: EventType; reason: string; message: string }> = {
  TIMED_OUT: { event: 'MatchmakingTimedOut', reason: 'TimedOut', message: 'Removed from matchmaking due to timing out.' },
  CANCELLED: { event: 'MatchmakingCancelled', reason: 'Cancelled', message: 'Cancelled by request.' },
  FAILED: { event: 'MatchmakingFailed', reason: 'UNEXPECTED_ERROR', message: 'Mock: matchmaking failed.' },
}

export interface StartInput {
  ticketId: string | undefined
  configurationName: string
  players: Player[]
}

export class MatchmakingEngine {
  scenario: Scenario
  private readonly config: MockConfig
  private readonly publish: (event: Record<string, unknown>) => void
  private readonly tickets = new Map<string, Ticket>()
  private readonly timers = new Set<NodeJS.Timeout>()
  private readonly random: () => number

  constructor(config: MockConfig, publish: (event: Record<string, unknown>) => void, random: () => number = Math.random) {
    this.config = config
    this.scenario = structuredClone(config.scenario)
    this.publish = publish
    this.random = random
  }

  get(ticketId: string): Ticket | undefined {
    return this.tickets.get(ticketId)
  }

  list(): Ticket[] {
    return [...this.tickets.values()]
  }

  configuration(name: string): MatchmakingConfig | undefined {
    return this.config.gamelift.matchmakingConfigurations.find((c) => c.name === name)
  }

  start(input: StartInput): Ticket {
    const configuration = this.configuration(input.configurationName)
    if (!configuration) {
      throw new AwsError('NotFoundException', `Matchmaking configuration ${input.configurationName} not found`)
    }
    const ticketId = input.ticketId ?? randomUUID()
    const existing = this.tickets.get(ticketId)
    if (existing && !TERMINAL.has(existing.status)) {
      throw new AwsError('InvalidRequestException', `Ticket ${ticketId} is already being processed`)
    }
    const ticket: Ticket = {
      ticketId,
      configurationName: configuration.name,
      configurationArn: `arn:aws:gamelift:${this.config.region}:${this.config.account}:matchmakingconfiguration/${configuration.name}`,
      status: 'QUEUED',
      statusReason: undefined,
      statusMessage: undefined,
      startTime: Date.now(),
      endTime: undefined,
      players: input.players,
      estimatedWaitTime: 30,
      outcome: undefined,
      searchStartedAt: undefined,
      matchId: undefined,
      // Null prototype: player IDs such as "__proto__" or "constructor" must not read inherited values.
      teams: Object.create(null),
      gameSession: undefined,
      manual: false,
    }
    this.tickets.set(ticketId, ticket)
    if (this.scenario.autoProgress) this.later(this.stepDelay(), () => this.search(ticket))
    return ticket
  }

  /** StopMatchmaking: cancels a ticket that hasn't finished. */
  stop(ticketId: string): void {
    const ticket = this.tickets.get(ticketId)
    if (!ticket) throw new AwsError('NotFoundException', `Ticket ${ticketId} not found`)
    if (TERMINAL.has(ticket.status)) return
    this.end([ticket], 'CANCELLED')
  }

  /**
   * Control API: sets a ticket's status now and publishes the event GameLift would send for it
   * (unless publishEvent is false, to test the DescribeMatchmaking fallback). The engine then
   * leaves the ticket alone.
   */
  force(ticketId: string, status: TicketStatus, publishEvent = true): Ticket {
    const ticket = this.tickets.get(ticketId)
    if (!ticket) throw new AwsError('NotFoundException', `Ticket ${ticketId} not found`)
    ticket.manual = true
    const configuration = this.configuration(ticket.configurationName)!
    const emit = publishEvent ? (type: EventType, extra = {}) => this.emit(type, [ticket], extra) : () => {}
    const previous = ticket.status
    ticket.statusReason = undefined
    ticket.statusMessage = undefined
    ticket.endTime = undefined

    switch (status) {
      case 'QUEUED':
        ticket.status = 'QUEUED'
        break
      case 'SEARCHING':
        ticket.status = 'SEARCHING'
        ticket.searchStartedAt = Date.now()
        emit('MatchmakingSearching')
        break
      case 'REQUIRES_ACCEPTANCE':
        this.assignMatch([ticket], configuration)
        ticket.status = 'REQUIRES_ACCEPTANCE'
        emit('PotentialMatchCreated', { acceptanceRequired: true })
        break
      case 'PLACING':
        this.assignMatch([ticket], configuration)
        ticket.status = 'PLACING'
        if (previous === 'REQUIRES_ACCEPTANCE') emit('AcceptMatchCompleted')
        else emit('PotentialMatchCreated', { acceptanceRequired: false })
        break
      case 'COMPLETED':
        this.assignMatch([ticket], configuration)
        this.complete([ticket], publishEvent)
        break
      default:
        this.end([ticket], status, publishEvent)
    }
    return ticket
  }

  /** Clears all tickets and pending timers, and restores the configured scenario. */
  reset(): void {
    for (const timer of this.timers) clearTimeout(timer)
    this.timers.clear()
    this.tickets.clear()
    this.scenario = structuredClone(this.config.scenario)
  }

  // ---- flow ----------------------------------------------------------------------------------

  private search(ticket: Ticket): void {
    if (ticket.status !== 'QUEUED' || ticket.manual) return
    const configuration = this.configuration(ticket.configurationName)!
    ticket.status = 'SEARCHING'
    ticket.searchStartedAt = Date.now()
    ticket.outcome = this.drawOutcome()
    this.emit('MatchmakingSearching', [ticket])

    if (ticket.outcome === 'TIMED_OUT' || ticket.outcome === 'CANCELLED') {
      const outcome = ticket.outcome
      this.later(this.stepDelay(), () => {
        if (this.isWaiting(ticket)) this.end([ticket], outcome)
      })
      return
    }
    this.later(configuration.requestTimeoutSeconds * 1000, () => {
      if (this.isWaiting(ticket)) this.end([ticket], 'TIMED_OUT')
    })
    if (this.scenario.relaxAfterMs > 0) {
      this.later(this.scenario.relaxAfterMs, () => this.match(configuration, true))
    }
    this.match(configuration, false)
  }

  /** Forms matches from the tickets waiting in this configuration's pool. */
  private match(configuration: MatchmakingConfig, relax: boolean): void {
    const pool = this.list()
      .filter((t) => t.configurationName === configuration.name && this.isWaiting(t) && (t.outcome === 'COMPLETED' || t.outcome === 'FAILED'))
      .sort((a, b) => (a.searchStartedAt ?? 0) - (b.searchStartedAt ?? 0))
    const size = this.scenario.matchSize
    while (pool.length >= size) this.runMatch(pool.splice(0, size), configuration)
    const oldest = pool[0]?.searchStartedAt
    if (relax && oldest !== undefined && Date.now() - oldest >= this.scenario.relaxAfterMs) {
      this.runMatch(pool.splice(0), configuration)
    }
  }

  private runMatch(group: Ticket[], configuration: MatchmakingConfig): void {
    this.assignMatch(group, configuration)
    const matchId = group[0].matchId
    const outcome: Outcome = group.some((t) => t.outcome === 'FAILED') ? 'FAILED' : 'COMPLETED'
    const active = () => group.filter((t) => !TERMINAL.has(t.status) && !t.manual && t.matchId === matchId)

    const steps: (() => void)[] = []
    steps.push(() => {
      const tickets = active()
      for (const t of tickets) t.status = configuration.acceptanceRequired ? 'REQUIRES_ACCEPTANCE' : 'PLACING'
      this.emit('PotentialMatchCreated', tickets, { acceptanceRequired: configuration.acceptanceRequired })
    })
    if (configuration.acceptanceRequired) {
      steps.push(() => this.emit('AcceptMatch', active()))
      steps.push(() => {
        const tickets = active()
        for (const t of tickets) t.status = 'PLACING'
        this.emit('AcceptMatchCompleted', tickets)
      })
    }
    steps.push(() => (outcome === 'COMPLETED' ? this.complete(active()) : this.end(active(), 'FAILED')))

    const next = (i: number) => {
      if (i >= steps.length || active().length === 0) return
      steps[i]()
      this.later(this.stepDelay(), () => next(i + 1))
    }
    // The first step runs now: the match was found as these tickets became available.
    next(0)
  }

  private complete(tickets: Ticket[], publishEvent = true): void {
    if (tickets.length === 0) return
    const { fleetId, ipAddress, dnsName, port } = this.config.gamelift.gameSession
    const session = {
      arn: `arn:aws:gamelift:${this.config.region}::gamesession/${fleetId}/gsess-${randomUUID()}`,
      ipAddress,
      dnsName,
      port,
      playerSessions: Object.fromEntries(tickets.flatMap((t) => t.players.map((p) => [p.PlayerId, `psess-${randomUUID()}`]))),
    }
    const now = Date.now()
    for (const t of tickets) {
      t.status = 'COMPLETED'
      t.gameSession = session
      t.endTime = now
      t.estimatedWaitTime = 0
    }
    if (publishEvent) this.emit('MatchmakingSucceeded', tickets)
  }

  private end(tickets: Ticket[], outcome: 'TIMED_OUT' | 'CANCELLED' | 'FAILED', publishEvent = true): void {
    if (tickets.length === 0) return
    const ended = ENDED[outcome]
    const now = Date.now()
    for (const t of tickets) {
      t.status = outcome
      t.statusReason = ended.reason
      t.statusMessage = ended.message
      t.endTime = now
    }
    if (publishEvent) this.emit(ended.event, tickets)
  }

  /** Gives the tickets a shared match id and spreads their players over the teams. */
  private assignMatch(tickets: Ticket[], configuration: MatchmakingConfig): void {
    const matchId = tickets.find((t) => t.matchId)?.matchId ?? randomUUID()
    const teams = configuration.teams.length > 0 ? configuration.teams : ['default']
    let i = 0
    for (const ticket of tickets) {
      ticket.matchId = matchId
      for (const player of ticket.players) ticket.teams[player.PlayerId] ??= player.Team ?? teams[i++ % teams.length]
    }
  }

  private emit(type: EventType, tickets: Ticket[], extra: { acceptanceRequired?: boolean } = {}): void {
    if (tickets.length === 0 || !this.scenario.publishEvents) return
    this.publish(
      buildEvent(type, tickets, {
        account: this.config.account,
        region: this.config.region,
        matchId: tickets[0].matchId,
        ...extra,
      }),
    )
  }

  // ---- helpers -------------------------------------------------------------------------------

  /** Searching, not yet in a match, and still run by the engine. */
  private isWaiting(ticket: Ticket): boolean {
    return ticket.status === 'SEARCHING' && ticket.matchId === undefined && !ticket.manual
  }

  private drawOutcome(): Outcome {
    const weights = this.scenario.outcomes
    const total = OUTCOMES.reduce((sum, o) => sum + weights[o], 0)
    let pick = this.random() * total
    for (const outcome of OUTCOMES) {
      pick -= weights[outcome]
      if (pick < 0) return outcome
    }
    return 'COMPLETED'
  }

  private stepDelay(): number {
    const { min, max } = this.scenario.stepDelayMs
    return min + Math.floor(this.random() * (max - min + 1))
  }

  private later(ms: number, fn: () => void): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer)
      fn()
    }, ms)
    this.timers.add(timer)
  }
}
