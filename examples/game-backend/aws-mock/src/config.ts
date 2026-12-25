import { readFileSync } from 'node:fs';

export type Outcome = 'COMPLETED' | 'TIMED_OUT' | 'FAILED' | 'CANCELLED'
export const OUTCOMES: readonly Outcome[] = ['COMPLETED', 'TIMED_OUT', 'FAILED', 'CANCELLED']

export interface QueueConfig {
  name: string
  visibilityTimeout?: number
  messageRetentionPeriod?: number
  redrive?: { deadLetterQueue: string; maxReceiveCount: number }
}

export interface TopicConfig {
  name: string
  subscriptions?: { queue: string; rawMessageDelivery?: boolean }[]
}

export interface MatchmakingConfig {
  name: string
  requestTimeoutSeconds: number
  acceptanceRequired: boolean
  teams: string[]
}

export interface LocationConfig {
  name: string
  udpDomain: string
  udpPort: number
}

export interface ErrorRule {
  operation: string
  /** Matches when any player's LatencyInMs has this region. */
  whenLatencyRegion: string
  status: number
  type: string
  message: string
}

export interface Scenario {
  /** Move tickets through the matchmaking flow on timers. Off: tickets stay QUEUED until forced. */
  autoProgress: boolean
  /** Publish a matchmaking event to the events topic on each status change. */
  publishEvents: boolean
  /** Relative weights for how a ticket ends. */
  outcomes: Record<Outcome, number>
  stepDelayMs: { min: number; max: number }
  /** Tickets per match. */
  matchSize: number
  /** Match a smaller group once its oldest ticket has searched this long (0: never). */
  relaxAfterMs: number
}

export interface MockConfig {
  account: string
  region: string
  queues: QueueConfig[]
  topics: TopicConfig[]
  gamelift: {
    eventsTopic: string
    matchmakingConfigurations: MatchmakingConfig[]
    gameSession: { fleetId: string; ipAddress: string; dnsName: string; port: number }
    locations: LocationConfig[]
    errorRules: ErrorRule[]
  }
  scenario: Scenario
}

export function loadConfig(path: string | URL): MockConfig {
  const config = JSON.parse(readFileSync(path, 'utf8')) as MockConfig
  validateConfig(config)
  return config
}

/** Throws on references that don't resolve, so a typo fails at startup rather than on first use. */
export function validateConfig(config: MockConfig): void {
  const queues = new Set(config.queues.map((q) => q.name))
  const topics = new Set(config.topics.map((t) => t.name))
  for (const queue of config.queues) {
    if (queue.redrive && !queues.has(queue.redrive.deadLetterQueue)) {
      throw new Error(`Queue ${queue.name}: dead-letter queue ${queue.redrive.deadLetterQueue} isn't defined`)
    }
  }
  for (const topic of config.topics) {
    for (const sub of topic.subscriptions ?? []) {
      if (!queues.has(sub.queue)) throw new Error(`Topic ${topic.name}: subscribed queue ${sub.queue} isn't defined`)
    }
  }
  if (!topics.has(config.gamelift.eventsTopic)) {
    throw new Error(`gamelift.eventsTopic ${config.gamelift.eventsTopic} isn't defined`)
  }
  validateScenario(config.scenario)
}

// The scenario can come from a PUT /_mock/scenario body, so check types as well as ranges:
// `>=` alone would accept "5", true or Infinity.
const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

export function validateScenario(scenario: Scenario): void {
  const { autoProgress, publishEvents, outcomes, stepDelayMs, matchSize, relaxAfterMs } = scenario
  if (typeof autoProgress !== 'boolean') throw new Error('scenario.autoProgress must be true or false')
  if (typeof publishEvents !== 'boolean') throw new Error('scenario.publishEvents must be true or false')
  for (const outcome of OUTCOMES) {
    const weight = outcomes[outcome]
    if (!(isFiniteNumber(weight) && weight >= 0)) throw new Error(`scenario.outcomes.${outcome} must be a number >= 0`)
  }
  if (OUTCOMES.every((o) => outcomes[o] === 0)) throw new Error('scenario.outcomes needs at least one weight above 0')
  if (!(isFiniteNumber(stepDelayMs.min) && isFiniteNumber(stepDelayMs.max) && stepDelayMs.min >= 0 && stepDelayMs.max >= stepDelayMs.min)) {
    throw new Error('scenario.stepDelayMs needs numbers with 0 <= min <= max')
  }
  if (!(Number.isInteger(matchSize) && matchSize >= 1)) throw new Error('scenario.matchSize must be an integer >= 1')
  if (!(isFiniteNumber(relaxAfterMs) && relaxAfterMs >= 0)) throw new Error('scenario.relaxAfterMs must be a number >= 0')
}
