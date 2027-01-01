// Edge cases at the mock's boundaries: control API input, dispatch, attribute names and the
// long-poll clock. Requests are sent with fetch where the AWS SDK can't express the input.

import assert from 'node:assert/strict';
import { afterEach, describe, mock as nodeMock, test } from 'node:test';
import type { Scenario } from '../src/config.ts';
import { Queue } from '../src/messaging/queue.ts';
import { type RunningMock, startMock } from './helpers.ts';

const TOPIC_ARN = 'arn:aws:sns:us-east-1:000000000000:eventbridge-gamelift-events-topic'
const QUEUE = 'eventbridge-gamelift-events-queue'

let mock: RunningMock | undefined
afterEach(async () => {
  await mock?.close()
  mock = undefined
  nodeMock.restoreAll()
})

describe('PUT /_mock/scenario', () => {
  const put = (url: string, body: string) => fetch(`${url}/_mock/scenario`, { method: 'PUT', body })

  test('rejects non-numbers, non-finite numbers and non-booleans, and keeps the scenario', async () => {
    mock = await startMock()
    const before = await (await fetch(`${mock.url}/_mock/scenario`)).json()
    // 1e999 parses to Infinity.
    for (const body of [
      '{"outcomes":{"COMPLETED":"5"}}',
      '{"outcomes":{"FAILED":true}}',
      '{"stepDelayMs":{"min":"1","max":10}}',
      '{"stepDelayMs":{"min":0,"max":1e999}}',
      '{"relaxAfterMs":"100"}',
      '{"relaxAfterMs":1e999}',
      '{"autoProgress":"yes"}',
      '{"publishEvents":1}',
    ]) {
      const response = await put(mock.url, body)
      assert.equal(response.status, 400, body)
    }
    assert.deepEqual(await (await fetch(`${mock.url}/_mock/scenario`)).json(), before)
  })

  test('accepts a valid numeric update', async () => {
    mock = await startMock()
    const response = await put(mock.url, '{"stepDelayMs":{"min":1,"max":2},"relaxAfterMs":50,"autoProgress":false}')
    assert.equal(response.status, 200)
    const scenario = (await response.json()) as Scenario
    assert.deepEqual(scenario.stepDelayMs, { min: 1, max: 2 })
    assert.equal(scenario.relaxAfterMs, 50)
    assert.equal(scenario.autoProgress, false)
  })
})

describe('operation dispatch', () => {
  for (const [target, contentType] of [
    ['GameLift.toString', 'application/x-amz-json-1.1'],
    ['AmazonSQS.toString', 'application/x-amz-json-1.0'],
    ['GameLift.constructor', 'application/x-amz-json-1.1'],
  ]) {
    test(`${target} is an unknown operation, not an Object.prototype property`, async () => {
      mock = await startMock()
      const response = await fetch(mock.url, { method: 'POST', headers: { 'x-amz-target': target, 'content-type': contentType }, body: '{}' })
      assert.equal(response.status, 400)
      assert.match(await response.text(), /isn't mocked/)
    })
  }
})

describe('attribute named __proto__', () => {
  const stored = (m: RunningMock) => m.state.queues.get(QUEUE)!.peek()[0].messageAttributes

  test('SQS SendMessage keeps it', async () => {
    mock = await startMock()
    const queueUrl = `${mock.url}/000000000000/${QUEUE}`
    const response = await fetch(mock.url, {
      method: 'POST',
      headers: { 'x-amz-target': 'AmazonSQS.SendMessage', 'content-type': 'application/x-amz-json-1.0' },
      body: `{"QueueUrl":"${queueUrl}","MessageBody":"m","MessageAttributes":{"__proto__":{"DataType":"String","StringValue":"x"}}}`,
    })
    assert.equal(response.status, 200)
    assert.deepEqual(Object.keys(stored(mock)), ['__proto__'])
  })

  test('SNS Publish keeps it in raw delivery', async () => {
    mock = await startMock()
    const form = new URLSearchParams({
      Action: 'Publish',
      TopicArn: TOPIC_ARN,
      Message: 'm',
      'MessageAttributes.entry.1.Name': '__proto__',
      'MessageAttributes.entry.1.Value.DataType': 'String',
      'MessageAttributes.entry.1.Value.StringValue': 'x',
    })
    const response = await fetch(mock.url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: form })
    assert.equal(response.status, 200)
    assert.deepEqual(Object.keys(stored(mock)), ['__proto__'])
  })

  test('SNS Publish keeps it in the envelope when raw delivery is off', async () => {
    mock = await startMock({}, (config) => {
      for (const sub of config.topics[0].subscriptions ?? []) sub.rawMessageDelivery = false
    })
    const form = new URLSearchParams({
      Action: 'Publish',
      TopicArn: TOPIC_ARN,
      Message: 'm',
      'MessageAttributes.entry.1.Name': '__proto__',
      'MessageAttributes.entry.1.Value.DataType': 'String',
      'MessageAttributes.entry.1.Value.StringValue': 'x',
    })
    const response = await fetch(mock.url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: form })
    assert.equal(response.status, 200)
    const envelope = JSON.parse(mock.state.queues.get(QUEUE)!.peek()[0].body)
    assert.deepEqual(Object.keys(envelope.MessageAttributes), ['__proto__'])
    assert.deepEqual(envelope.MessageAttributes.__proto__, { Type: 'String', Value: 'x' })
  })
})

describe('Queue', () => {
  const newQueue = () => new Queue({ name: 'q', arn: 'arn:aws:sqs:us-east-1:000000000000:q', visibilityTimeout: 30, messageRetentionPeriod: 345600 })

  test('a received message keeps its receipt handle and count after a later receive', () => {
    const queue = newQueue()
    queue.send('m')
    const [first] = queue.receive(1, 0)
    const [second] = queue.receive(1, 0)
    assert.equal(first.receiveCount, 1)
    assert.equal(second.receiveCount, 2)
    assert.notEqual(first.receiptHandle, second.receiptHandle)
  })

  test('long poll receives at once a message whose visibility ended after the receive check', async () => {
    const queue = newQueue()
    queue.send('m')
    queue.receive(1, 30)
    // A clock that moves 15 ms per call: the receive check sees the message hidden, and the next
    // reading is already past its visibleAt.
    const start = Date.now()
    queue.peek()[0].visibleAt = start + 20
    let calls = 0
    nodeMock.method(Date, 'now', () => start + 15 * calls++)
    const started = performance.now()
    const received = await queue.receiveWait(1, 2)
    assert.equal(received.length, 1)
    assert.ok(performance.now() - started < 500, 'received without waiting for the deadline')
  })
})
