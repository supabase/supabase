// SQS (AWS JSON 1.0, "awsQueryCompatible"): the queue operations the poller and tests use.
// Errors carry both the JSON __type and the legacy Query code (x-amzn-query-error), which is how
// the SDK names SQS errors.

import type { MessageAttributeValue, Queue, StoredMessage } from '../messaging/queue.ts';
import { md5OfMessageAttributes } from '../messaging/queue.ts';
import { AwsError, jsonResponse, optionalInt, optionalStringArray, requireString } from '../protocol.ts';
import type { MockState } from '../state.ts';

const SYSTEM_ATTRIBUTES = ['ApproximateReceiveCount', 'SentTimestamp', 'SenderId', 'ApproximateFirstReceiveTimestamp']

export const SQS_ERROR_PREFIX = 'com.amazonaws.sqs#'

interface Context {
  state: MockState
  input: Record<string, unknown>
  /** Scheme, host and port the client used, for QueueUrls it can call back on. */
  origin: string
  signal: AbortSignal
}

type Handler = (ctx: Context) => Response | Promise<Response>

const handlers: Record<string, Handler> = {
  GetQueueUrl({ state, input, origin }) {
    const queue = queueByName(state, requireParam(input, 'QueueName'))
    return jsonResponse('1.0', { QueueUrl: queueUrl(state, origin, queue) })
  },

  ListQueues({ state, input, origin }) {
    const prefix = typeof input.QueueNamePrefix === 'string' ? input.QueueNamePrefix : ''
    const urls = [...state.queues.values()].filter((q) => q.name.startsWith(prefix)).map((q) => queueUrl(state, origin, q))
    return jsonResponse('1.0', { QueueUrls: urls })
  },

  GetQueueAttributes({ state, input }) {
    const queue = queueByUrl(state, input)
    const names = optionalStringArray(input, 'AttributeNames') ?? []
    const { visible, inFlight } = queue.counts()
    const all: Record<string, string> = {
      QueueArn: queue.arn,
      VisibilityTimeout: String(queue.visibilityTimeout),
      MessageRetentionPeriod: String(queue.messageRetentionPeriod),
      ApproximateNumberOfMessages: String(visible),
      ApproximateNumberOfMessagesNotVisible: String(inFlight),
      ApproximateNumberOfMessagesDelayed: '0',
      DelaySeconds: '0',
      MaximumMessageSize: '262144',
      ReceiveMessageWaitTimeSeconds: '0',
    }
    if (queue.redrive) {
      all.RedrivePolicy = JSON.stringify({
        deadLetterTargetArn: queue.redrive.deadLetterQueue.arn,
        maxReceiveCount: queue.redrive.maxReceiveCount,
      })
    }
    const attributes = names.includes('All') ? all : Object.fromEntries(Object.entries(all).filter(([k]) => names.includes(k)))
    return jsonResponse('1.0', { Attributes: attributes })
  },

  async ReceiveMessage({ state, input, signal }) {
    const queue = queueByUrl(state, input)
    const max = optionalInt(input, 'MaxNumberOfMessages', 1, 10) ?? 1
    const wait = optionalInt(input, 'WaitTimeSeconds', 0, 20) ?? 0
    const visibility = optionalInt(input, 'VisibilityTimeout', 0, 43200)
    const systemNames = [
      ...(optionalStringArray(input, 'MessageSystemAttributeNames') ?? []),
      ...(optionalStringArray(input, 'AttributeNames') ?? []),
    ]
    const attributeNames = optionalStringArray(input, 'MessageAttributeNames') ?? []

    const messages = await queue.receiveWait(max, wait, visibility, signal)
    if (messages.length === 0) return jsonResponse('1.0', {})
    return jsonResponse('1.0', { Messages: messages.map((m) => toApiMessage(m, systemNames, attributeNames)) })
  },

  SendMessage({ state, input }) {
    const queue = queueByUrl(state, input)
    const body = requireParam(input, 'MessageBody')
    const attributes = parseMessageAttributes(input.MessageAttributes)
    const delay = optionalInt(input, 'DelaySeconds', 0, 900) ?? 0
    const message = queue.send(body, attributes)
    if (delay > 0) message.visibleAt = Date.now() + delay * 1000
    const result: Record<string, unknown> = { MessageId: message.messageId, MD5OfMessageBody: message.md5OfBody }
    if (message.md5OfMessageAttributes) result.MD5OfMessageAttributes = message.md5OfMessageAttributes
    return jsonResponse('1.0', result)
  },

  DeleteMessage({ state, input }) {
    const queue = queueByUrl(state, input)
    if (!queue.delete(requireParam(input, 'ReceiptHandle'))) throw invalidReceiptHandle()
    return jsonResponse('1.0', {})
  },

  DeleteMessageBatch({ state, input }) {
    const queue = queueByUrl(state, input)
    const entries = batchEntries(input)
    const successful: { Id: string }[] = []
    const failed: Record<string, unknown>[] = []
    for (const entry of entries) {
      if (queue.delete(entry.ReceiptHandle)) successful.push({ Id: entry.Id })
      else failed.push({ Id: entry.Id, SenderFault: true, Code: 'ReceiptHandleIsInvalid', Message: 'The receipt handle is not valid' })
    }
    return jsonResponse('1.0', { Successful: successful, Failed: failed })
  },

  ChangeMessageVisibility({ state, input }) {
    const queue = queueByUrl(state, input)
    const seconds = optionalInt(input, 'VisibilityTimeout', 0, 43200)
    if (seconds === undefined) throw invalidParameter('VisibilityTimeout is required')
    if (!queue.changeVisibility(requireParam(input, 'ReceiptHandle'), seconds)) throw invalidReceiptHandle()
    return jsonResponse('1.0', {})
  },

  PurgeQueue({ state, input }) {
    queueByUrl(state, input).purge()
    return jsonResponse('1.0', {})
  },
}

export async function handleSqs(ctx: Context & { operation: string }): Promise<Response> {
  // Own properties only, so an operation such as "toString" isn't found on Object.prototype.
  const handler = Object.hasOwn(handlers, ctx.operation) ? handlers[ctx.operation] : undefined
  if (!handler) {
    throw new AwsError('UnsupportedOperation', `AmazonSQS.${ctx.operation} isn't mocked`, 400, 'AWS.SimpleQueueService.UnsupportedOperation')
  }
  return handler(ctx)
}

export function queueUrl(state: MockState, origin: string, queue: Queue): string {
  return `${origin}/${state.config.account}/${queue.name}`
}

function queueByName(state: MockState, name: string): Queue {
  const queue = state.queues.get(name)
  if (!queue) {
    throw new AwsError('QueueDoesNotExist', 'The specified queue does not exist.', 400, 'AWS.SimpleQueueService.NonExistentQueue')
  }
  return queue
}

/** Resolves QueueUrl by its last path segment, so any host or port the client used works. */
function queueByUrl(state: MockState, input: Record<string, unknown>): Queue {
  const url = requireParam(input, 'QueueUrl')
  return queueByName(state, url.replace(/\/+$/, '').split('/').pop() ?? '')
}

function toApiMessage(message: StoredMessage, systemNames: string[], attributeNames: string[]): Record<string, unknown> {
  const api: Record<string, unknown> = {
    MessageId: message.messageId,
    ReceiptHandle: message.receiptHandle,
    MD5OfBody: message.md5OfBody,
    Body: message.body,
  }

  const systemValues: Record<string, string> = {
    ApproximateReceiveCount: String(message.receiveCount),
    SentTimestamp: String(message.sentTimestamp),
    SenderId: message.senderId,
    ApproximateFirstReceiveTimestamp: String(message.firstReceiveTimestamp ?? Date.now()),
  }
  const wantedSystem = systemNames.includes('All') ? SYSTEM_ATTRIBUTES : SYSTEM_ATTRIBUTES.filter((n) => systemNames.includes(n))
  if (wantedSystem.length > 0) api.Attributes = Object.fromEntries(wantedSystem.map((n) => [n, systemValues[n]]))

  // Message attributes: 'All' / '.*', exact names, or 'prefix.*'.
  const wanted = Object.entries(message.messageAttributes).filter(([name]) =>
    attributeNames.some((pattern) =>
      pattern === 'All' || pattern === '.*' || pattern === name || (pattern.endsWith('.*') && name.startsWith(pattern.slice(0, -1)))),
  )
  if (wanted.length > 0) {
    const attributes = Object.fromEntries(wanted)
    api.MessageAttributes = attributes
    api.MD5OfMessageAttributes = md5OfMessageAttributes(attributes)
  }
  return api
}

export function parseMessageAttributes(value: unknown): Record<string, MessageAttributeValue> {
  if (value === undefined || value === null) return {}
  if (typeof value !== 'object' || Array.isArray(value)) throw invalidParameter('MessageAttributes must be a map')
  // Null prototype, so an attribute named "__proto__" is kept as an own key.
  const result: Record<string, MessageAttributeValue> = Object.create(null)
  for (const [name, raw] of Object.entries(value as Record<string, unknown>)) {
    const v = raw as Partial<MessageAttributeValue>
    if (typeof v?.DataType !== 'string') throw invalidParameter(`MessageAttributes.${name}.DataType is required`)
    if (typeof v.StringValue !== 'string' && typeof v.BinaryValue !== 'string') {
      throw invalidParameter(`MessageAttributes.${name} needs a StringValue or BinaryValue`)
    }
    result[name] = v as MessageAttributeValue
  }
  return result
}

function batchEntries(input: Record<string, unknown>): { Id: string; ReceiptHandle: string }[] {
  const entries = input.Entries
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new AwsError('EmptyBatchRequest', 'The batch request doesn\'t contain any entries.', 400, 'AWS.SimpleQueueService.EmptyBatchRequest')
  }
  if (entries.length > 10) {
    throw new AwsError('TooManyEntriesInBatchRequest', 'Maximum number of entries per request are 10.', 400, 'AWS.SimpleQueueService.TooManyEntriesInBatchRequest')
  }
  return entries.map((e, i) => {
    const entry = e as { Id?: unknown; ReceiptHandle?: unknown }
    if (typeof entry.Id !== 'string' || typeof entry.ReceiptHandle !== 'string') {
      throw invalidParameter(`Entries[${i}] needs Id and ReceiptHandle`)
    }
    return { Id: entry.Id, ReceiptHandle: entry.ReceiptHandle }
  })
}

function requireParam(input: Record<string, unknown>, name: string): string {
  try {
    return requireString(input, name)
  } catch {
    throw new AwsError('MissingParameter', `The request must contain the parameter ${name}.`, 400, 'MissingParameter')
  }
}

function invalidParameter(message: string): AwsError {
  return new AwsError('InvalidParameterValueException', message, 400, 'InvalidParameterValue')
}

function invalidReceiptHandle(): AwsError {
  return new AwsError('ReceiptHandleIsInvalid', 'The receipt handle is not valid', 400, 'ReceiptHandleIsInvalid')
}
