// Contract tests: the real AWS SDK v3 clients against the mock. If the SDK can't parse a response
// (wrong type, missing checksum, wrong error shape), these fail the way the app would.

import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import {
  DescribeMatchmakingCommand,
  GameLiftClient,
  paginateListLocations,
  StartMatchmakingCommand,
  StopMatchmakingCommand,
  type LocationModel,
} from '@aws-sdk/client-gamelift';
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import {
  DeleteMessageBatchCommand,
  GetQueueAttributesCommand,
  GetQueueUrlCommand,
  type Message,
  ReceiveMessageCommand,
  SendMessageCommand,
  SQSClient,
} from '@aws-sdk/client-sqs';
import { GetCallerIdentityCommand, STSClient } from '@aws-sdk/client-sts';
import type { Scenario } from '../src/config.ts';
import { type RunningMock, startMock } from './helpers.ts';

const TOPIC_ARN = 'arn:aws:sns:us-east-1:000000000000:eventbridge-gamelift-events-topic'
const QUEUE = 'eventbridge-gamelift-events-queue'
const DLQ = 'eventbridge-gamelift-events-dlq'

let mock: RunningMock | undefined
afterEach(async () => {
  await mock?.close()
  mock = undefined
})

async function setup(scenario: Partial<Scenario> = {}) {
  mock = await startMock(scenario)
  const gamelift = new GameLiftClient(mock.clientConfig)
  const sqs = new SQSClient(mock.clientConfig)
  const { QueueUrl } = await sqs.send(new GetQueueUrlCommand({ QueueName: QUEUE }))
  return { mock, gamelift, sqs, queueUrl: QueueUrl! }
}

const player = (id: string, latency: Record<string, number> = { 'eu-west-1': 40 }) => ({
  PlayerId: id,
  PlayerAttributes: { skill: { N: 1450 }, role: { S: 'support' } },
  LatencyInMs: latency,
})

/** Receives (and deletes) messages until `count` events have arrived. */
async function receiveEvents(sqs: SQSClient, queueUrl: string, count: number): Promise<Record<string, any>[]> {
  const events: Record<string, any>[] = []
  const deadline = Date.now() + 5000
  while (events.length < count && Date.now() < deadline) {
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl, MaxNumberOfMessages: 10, WaitTimeSeconds: 1 }))
    if (Messages.length > 0) {
      await sqs.send(new DeleteMessageBatchCommand({
        QueueUrl: queueUrl,
        Entries: Messages.map((m, i) => ({ Id: String(i), ReceiptHandle: m.ReceiptHandle! })),
      }))
    }
    events.push(...Messages.map((m) => JSON.parse(m.Body!)))
  }
  return events
}

describe('GameLift', () => {
  test('StartMatchmaking echoes the request and generates a TicketId when none is given', async () => {
    const { gamelift } = await setup({ autoProgress: false })
    const { MatchmakingTicket: t } = await gamelift.send(new StartMatchmakingCommand({
      ConfigurationName: 'fakegame',
      Players: [player('p1')],
    }))
    assert.match(t!.TicketId!, /^[0-9a-f-]{36}$/)
    assert.equal(t!.Status, 'QUEUED')
    assert.equal(t!.ConfigurationName, 'fakegame')
    assert.equal(t!.ConfigurationArn, 'arn:aws:gamelift:us-east-1:000000000000:matchmakingconfiguration/fakegame')
    assert.ok(t!.StartTime instanceof Date)
    assert.equal(t!.Players?.[0].PlayerId, 'p1')
    assert.deepEqual(t!.Players?.[0].PlayerAttributes, { skill: { N: 1450 }, role: { S: 'support' } })
  })

  test('StartMatchmaking keeps a given TicketId and rejects reusing an active one', async () => {
    const { gamelift } = await setup({ autoProgress: false })
    const input = { TicketId: 'my-ticket-1', ConfigurationName: 'fakegame', Players: [player('p1')] }
    const { MatchmakingTicket } = await gamelift.send(new StartMatchmakingCommand(input))
    assert.equal(MatchmakingTicket?.TicketId, 'my-ticket-1')
    await assert.rejects(gamelift.send(new StartMatchmakingCommand(input)), { name: 'InvalidRequestException' })
  })

  test('unknown configuration is NotFoundException', async () => {
    const { gamelift } = await setup()
    await assert.rejects(
      gamelift.send(new StartMatchmakingCommand({ ConfigurationName: 'nope', Players: [player('p1')] })),
      { name: 'NotFoundException' },
    )
  })

  test('error rules fail calls with latency to their regions', async () => {
    const { gamelift } = await setup()
    const start = (region: string) =>
      gamelift.send(new StartMatchmakingCommand({ ConfigurationName: 'fakegame', Players: [player('p1', { [region]: 50 })] }))
    await assert.rejects(start('af-south-1'), { name: 'ThrottlingException', message: 'Mock: rate exceeded' })
    await assert.rejects(start('me-south-1'), { name: 'InvalidRequestException' })
    await assert.rejects(start('il-central-1'), { name: 'InternalServiceException' })
  })

  test('ListLocations pages with NextToken', async () => {
    const { gamelift } = await setup()
    const locations: LocationModel[] = []
    let pages = 0
    for await (const page of paginateListLocations({ client: gamelift }, { Filters: ['AWS'], Limit: 2 })) {
      pages++
      locations.push(...(page.Locations ?? []))
    }
    assert.equal(pages, 3)
    assert.deepEqual(locations.map((l) => l.LocationName), ['us-east-1', 'us-west-2', 'eu-west-1', 'eu-west-2', 'ap-southeast-2'])
    assert.deepEqual(locations[0].PingBeacon, { UDPEndpoint: { Domain: 'gamelift-ping.us-east-1.api.aws', Port: 7770 } })
  })

  test('two tickets are matched: events and DescribeMatchmaking agree', async () => {
    const { gamelift, sqs, queueUrl } = await setup()
    for (const [ticket, playerId] of [['t1', 'p1'], ['t2', 'p2']]) {
      await gamelift.send(new StartMatchmakingCommand({ TicketId: ticket, ConfigurationName: 'fakegame', Players: [player(playerId)] }))
    }
    // 2 x MatchmakingSearching, PotentialMatchCreated, MatchmakingSucceeded
    const events = await receiveEvents(sqs, queueUrl, 4)
    assert.deepEqual(events.map((e) => e.detail.type), ['MatchmakingSearching', 'MatchmakingSearching', 'PotentialMatchCreated', 'MatchmakingSucceeded'])
    const created = events[2].detail
    assert.equal(created.acceptanceRequired, false)
    assert.deepEqual(created.tickets.map((t: any) => t.ticketId).sort(), ['t1', 't2'])
    assert.deepEqual(created.gameSessionInfo.players.map((p: any) => p.team), ['red', 'blue'])

    const succeeded = events[3]
    assert.equal(succeeded['detail-type'], 'GameLift Matchmaking Event')
    assert.equal(succeeded.source, 'aws.gamelift')
    assert.equal(succeeded.detail.matchId, created.matchId)

    const { TicketList = [] } = await gamelift.send(new DescribeMatchmakingCommand({ TicketIds: ['t1', 't2', 'unknown'] }))
    assert.equal(TicketList.length, 2)
    for (const ticket of TicketList) {
      assert.equal(ticket.Status, 'COMPLETED')
      assert.ok(ticket.EndTime instanceof Date)
      const info = ticket.GameSessionConnectionInfo!
      assert.equal(info.GameSessionArn, succeeded.detail.gameSessionInfo.gameSessionArn)
      assert.equal(info.Port, 37016)
      const eventPlayer = succeeded.detail.gameSessionInfo.players.find((p: any) => p.playerId === ticket.Players![0].PlayerId)
      assert.equal(info.MatchedPlayerSessions![0].PlayerSessionId, eventPlayer.playerSessionId)
    }
  })

  test('a lone ticket is matched on its own after relaxAfterMs', async () => {
    const { gamelift, sqs, queueUrl } = await setup({ relaxAfterMs: 100 })
    await gamelift.send(new StartMatchmakingCommand({ TicketId: 'solo', ConfigurationName: 'fakegame', Players: [player('p1')] }))
    const events = await receiveEvents(sqs, queueUrl, 3)
    assert.deepEqual(events.map((e) => e.detail.type), ['MatchmakingSearching', 'PotentialMatchCreated', 'MatchmakingSucceeded'])
  })

  test('player IDs "__proto__" and "constructor" keep their supplied or assigned team', async () => {
    const queued = await setup({ autoProgress: false })
    await queued.gamelift.send(new StartMatchmakingCommand({ TicketId: 'q1', ConfigurationName: 'fakegame', Players: [{ ...player('__proto__'), Team: 'red' }] }))
    const before = await queued.gamelift.send(new DescribeMatchmakingCommand({ TicketIds: ['q1'] }))
    assert.equal(before.TicketList?.[0].Players?.[0].Team, 'red')
    await mock?.close()

    const { gamelift, sqs, queueUrl } = await setup()
    await gamelift.send(new StartMatchmakingCommand({ TicketId: 't1', ConfigurationName: 'fakegame', Players: [{ ...player('__proto__'), Team: 'red' }] }))
    await gamelift.send(new StartMatchmakingCommand({ TicketId: 't2', ConfigurationName: 'fakegame', Players: [player('constructor')] }))
    const events = await receiveEvents(sqs, queueUrl, 4)
    const teams = Object.fromEntries(events[3].detail.gameSessionInfo.players.map((p: any) => [p.playerId, p.team]))
    assert.equal(teams['__proto__'], 'red')
    assert.equal(typeof teams.constructor, 'string')

    const { TicketList = [] } = await gamelift.send(new DescribeMatchmakingCommand({ TicketIds: ['t1', 't2'] }))
    const described = Object.fromEntries(TicketList.map((t) => [t.Players![0].PlayerId, t.Players![0].Team]))
    assert.equal(described['__proto__'], 'red')
    assert.equal(described.constructor, teams.constructor)
  })

  test('TIMED_OUT outcome: event and Describe carry the reason', async () => {
    const { gamelift, sqs, queueUrl } = await setup({ outcomes: { COMPLETED: 0, TIMED_OUT: 1, FAILED: 0, CANCELLED: 0 } })
    await gamelift.send(new StartMatchmakingCommand({ TicketId: 't1', ConfigurationName: 'fakegame', Players: [player('p1')] }))
    const events = await receiveEvents(sqs, queueUrl, 2)
    assert.equal(events[1].detail.type, 'MatchmakingTimedOut')
    assert.equal(events[1].detail.reason, 'TimedOut')
    const { TicketList } = await gamelift.send(new DescribeMatchmakingCommand({ TicketIds: ['t1'] }))
    assert.equal(TicketList?.[0].Status, 'TIMED_OUT')
    assert.equal(TicketList?.[0].StatusReason, 'TimedOut')
  })

  test('acceptance required adds AcceptMatch and AcceptMatchCompleted', async () => {
    mock = await startMock({}, (config) => { config.gamelift.matchmakingConfigurations[0].acceptanceRequired = true })
    const gamelift = new GameLiftClient(mock.clientConfig)
    const sqs = new SQSClient(mock.clientConfig)
    const { QueueUrl } = await sqs.send(new GetQueueUrlCommand({ QueueName: QUEUE }))
    for (const t of ['t1', 't2']) {
      await gamelift.send(new StartMatchmakingCommand({ TicketId: t, ConfigurationName: 'fakegame', Players: [player(`p-${t}`)] }))
    }
    const events = await receiveEvents(sqs, QueueUrl!, 6)
    assert.deepEqual(events.slice(2).map((e) => e.detail.type), ['PotentialMatchCreated', 'AcceptMatch', 'AcceptMatchCompleted', 'MatchmakingSucceeded'])
    assert.equal(events[2].detail.acceptanceRequired, true)
  })

  test('StopMatchmaking cancels the ticket and publishes MatchmakingCancelled', async () => {
    const { gamelift, sqs, queueUrl } = await setup({ autoProgress: false })
    await gamelift.send(new StartMatchmakingCommand({ TicketId: 't1', ConfigurationName: 'fakegame', Players: [player('p1')] }))
    await gamelift.send(new StopMatchmakingCommand({ TicketId: 't1' }))
    const [event] = await receiveEvents(sqs, queueUrl, 1)
    assert.equal(event.detail.type, 'MatchmakingCancelled')
    const { TicketList } = await gamelift.send(new DescribeMatchmakingCommand({ TicketIds: ['t1'] }))
    assert.equal(TicketList?.[0].Status, 'CANCELLED')
  })

  test('control API forces a status, with or without the event', async () => {
    const { mock, gamelift, sqs, queueUrl } = await setup({ autoProgress: false })
    await gamelift.send(new StartMatchmakingCommand({ TicketId: 't1', ConfigurationName: 'fakegame', Players: [player('p1')] }))

    const silent = await fetch(`${mock.url}/_mock/tickets/t1/status`, {
      method: 'POST',
      body: JSON.stringify({ status: 'COMPLETED', publishEvent: false }),
    })
    assert.equal(silent.status, 200)
    const { TicketList } = await gamelift.send(new DescribeMatchmakingCommand({ TicketIds: ['t1'] }))
    assert.equal(TicketList?.[0].Status, 'COMPLETED')
    assert.ok(TicketList?.[0].GameSessionConnectionInfo?.IpAddress)
    const { Messages } = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl }))
    assert.equal(Messages, undefined)

    await fetch(`${mock.url}/_mock/tickets/t1/status`, { method: 'POST', body: JSON.stringify({ status: 'FAILED' }) })
    const [event] = await receiveEvents(sqs, queueUrl, 1)
    assert.equal(event.detail.type, 'MatchmakingFailed')

    const bad = await fetch(`${mock.url}/_mock/tickets/t1/status`, { method: 'POST', body: JSON.stringify({ status: 'NOPE' }) })
    assert.equal(bad.status, 400)
  })
})

describe('SNS -> SQS', () => {
  test('raw delivery passes the message and attributes through; the SDK verifies both MD5s', async () => {
    const { mock, sqs, queueUrl } = await setup()
    const sns = new SNSClient(mock.clientConfig)
    const { MessageId } = await sns.send(new PublishCommand({
      TopicArn: TOPIC_ARN,
      Message: '{"hello":"world"}',
      MessageAttributes: { kind: { DataType: 'String', StringValue: 'test' }, n: { DataType: 'Number', StringValue: '3' } },
    }))
    assert.ok(MessageId)
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({
      QueueUrl: queueUrl,
      MessageAttributeNames: ['All'],
      MessageSystemAttributeNames: ['All'],
    }))
    assert.equal(Messages.length, 1)
    assert.equal(Messages[0].Body, '{"hello":"world"}')
    assert.equal(Messages[0].MessageAttributes?.kind.StringValue, 'test')
    assert.equal(Messages[0].Attributes?.ApproximateReceiveCount, '1')
    assert.ok(Messages[0].MD5OfMessageAttributes)
  })

  test('publishing to an unknown topic is NotFound', async () => {
    const { mock } = await setup()
    const sns = new SNSClient(mock.clientConfig)
    await assert.rejects(sns.send(new PublishCommand({ TopicArn: `${TOPIC_ARN}-nope`, Message: 'x' })), { name: 'NotFoundException' })
  })

  test('long poll returns as soon as a message arrives', async () => {
    const { mock, sqs, queueUrl } = await setup()
    const sns = new SNSClient(mock.clientConfig)
    const started = Date.now()
    const poll = sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl, WaitTimeSeconds: 10 }))
    setTimeout(() => void sns.send(new PublishCommand({ TopicArn: TOPIC_ARN, Message: 'late' })), 200)
    const { Messages = [] } = await poll
    assert.equal(Messages[0]?.Body, 'late')
    assert.ok(Date.now() - started < 3000, 'returned well before WaitTimeSeconds')
  })
})

describe('SQS', () => {
  test('GetQueueAttributes returns the ARN, visibility timeout and redrive policy', async () => {
    const { sqs, queueUrl } = await setup()
    const { Attributes } = await sqs.send(new GetQueueAttributesCommand({
      QueueUrl: queueUrl,
      AttributeNames: ['QueueArn', 'VisibilityTimeout', 'RedrivePolicy'],
    }))
    assert.equal(Attributes?.QueueArn, `arn:aws:sqs:us-east-1:000000000000:${QUEUE}`)
    assert.equal(Attributes?.VisibilityTimeout, '60')
    assert.deepEqual(JSON.parse(Attributes!.RedrivePolicy!), {
      deadLetterTargetArn: `arn:aws:sqs:us-east-1:000000000000:${DLQ}`,
      maxReceiveCount: 3,
    })
  })

  test('a message received maxReceiveCount times moves to the DLQ', async () => {
    const { sqs, queueUrl } = await setup()
    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: 'poison' }))
    const receive = async (url: string) =>
      (await sqs.send(new ReceiveMessageCommand({ QueueUrl: url, VisibilityTimeout: 0, MessageSystemAttributeNames: ['All'] }))).Messages ?? []
    const counts: string[] = []
    for (let i = 0; i < 3; i++) counts.push((await receive(queueUrl))[0]?.Attributes?.ApproximateReceiveCount ?? 'none')
    assert.deepEqual(counts, ['1', '2', '3'])
    assert.deepEqual(await receive(queueUrl), [])
    const { QueueUrl: dlqUrl } = await sqs.send(new GetQueueUrlCommand({ QueueName: DLQ }))
    const dead = await receive(dlqUrl!)
    assert.equal(dead[0]?.Body, 'poison')
  })

  test('visibility timeout hides a received message until it expires', async () => {
    const { sqs, queueUrl } = await setup()
    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: 'm' }))
    const first = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl, VisibilityTimeout: 1 }))
    assert.equal(first.Messages?.length, 1)
    assert.equal((await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl }))).Messages, undefined)
    const again = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl, WaitTimeSeconds: 3 }))
    assert.equal(again.Messages?.[0].Body, 'm')
  })

  test('DeleteMessageBatch reports bad receipt handles as failed entries', async () => {
    const { sqs, queueUrl } = await setup()
    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: 'm' }))
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl }))
    const result = await sqs.send(new DeleteMessageBatchCommand({
      QueueUrl: queueUrl,
      Entries: [{ Id: 'good', ReceiptHandle: (Messages[0] as Message).ReceiptHandle! }, { Id: 'bad', ReceiptHandle: 'nope' }],
    }))
    assert.deepEqual(result.Successful?.map((s) => s.Id), ['good'])
    assert.equal(result.Failed?.[0].Id, 'bad')
    assert.equal(result.Failed?.[0].Code, 'ReceiptHandleIsInvalid')
  })

  test('a delayed message counts as delayed, not in flight, until its delay ends', async () => {
    const { sqs, queueUrl } = await setup()
    const counts = async () => {
      const { Attributes = {} } = await sqs.send(new GetQueueAttributesCommand({ QueueUrl: queueUrl, AttributeNames: ['All'] }))
      return [Attributes.ApproximateNumberOfMessages, Attributes.ApproximateNumberOfMessagesNotVisible, Attributes.ApproximateNumberOfMessagesDelayed]
    }
    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: 'later', DelaySeconds: 900 }))
    assert.deepEqual(await counts(), ['0', '0', '1'])

    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: 'now' }))
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl }))
    assert.equal(Messages[0]?.Body, 'now')
    assert.deepEqual(await counts(), ['0', '1', '1'])

    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: 'soon', DelaySeconds: 1 }))
    assert.deepEqual(await counts(), ['0', '1', '2'])
    await new Promise((resolve) => setTimeout(resolve, 1100))
    assert.deepEqual(await counts(), ['1', '1', '1'])
  })

  test('an unknown queue is QueueDoesNotExist', async () => {
    const { sqs } = await setup()
    await assert.rejects(sqs.send(new GetQueueUrlCommand({ QueueName: 'nope' })), { name: 'QueueDoesNotExist' })
  })
})

describe('STS', () => {
  test("GetCallerIdentity returns the mock's account", async () => {
    const { mock } = await setup()
    const identity = await new STSClient(mock.clientConfig).send(new GetCallerIdentityCommand({}))
    assert.equal(identity.Account, '000000000000')
  })
})
