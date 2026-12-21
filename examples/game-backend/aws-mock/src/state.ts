// Everything the mock holds in memory, built from resources.json. Restarting the mock (or
// POST /_mock/reset) is the way back to a clean state; there's no deploy step.

import type { MockConfig } from './config.ts';
import { MatchmakingEngine } from './gamelift/engine.ts';
import { Queue } from './messaging/queue.ts';
import { Topic } from './messaging/topic.ts';
import { RequestLog } from './request-log.ts';

export interface MockState {
  config: MockConfig
  queues: Map<string, Queue>
  topics: Map<string, Topic>
  engine: MatchmakingEngine
  log: RequestLog
}

export function createState(config: MockConfig, random?: () => number): MockState {
  const arn = (service: string, name: string) => `arn:aws:${service}:${config.region}:${config.account}:${name}`

  const queues = new Map<string, Queue>()
  for (const q of config.queues) {
    queues.set(q.name, new Queue({
      name: q.name,
      arn: arn('sqs', q.name),
      visibilityTimeout: q.visibilityTimeout ?? 30,
      messageRetentionPeriod: q.messageRetentionPeriod ?? 345600,
    }))
  }
  for (const q of config.queues) {
    if (q.redrive) {
      queues.get(q.name)!.redrive = {
        deadLetterQueue: queues.get(q.redrive.deadLetterQueue)!,
        maxReceiveCount: q.redrive.maxReceiveCount,
      }
    }
  }

  const topics = new Map<string, Topic>()
  for (const t of config.topics) {
    const topic = new Topic(t.name, arn('sns', t.name))
    for (const sub of t.subscriptions ?? []) topic.subscribe(queues.get(sub.queue)!, sub.rawMessageDelivery ?? false)
    topics.set(t.name, topic)
  }

  const eventsTopic = topics.get(config.gamelift.eventsTopic)!
  const engine = new MatchmakingEngine(config, (event) => eventsTopic.publish(JSON.stringify(event)), random)

  return { config, queues, topics, engine, log: new RequestLog(200) }
}

/** Empties every queue and clears all tickets. */
export function resetState(state: MockState): void {
  for (const queue of state.queues.values()) queue.purge()
  state.engine.reset()
  state.log.clear()
}
