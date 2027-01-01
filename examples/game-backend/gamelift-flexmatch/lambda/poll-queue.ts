// Local stand-in for the Lambda event source mapping: long-polls the gamelift events SQS queue and
// hands each batch to the real handler, running on this machine. The handler reaches Supabase at
// SUPABASE_URL with SUPABASE_SERVICE_ROLE_KEY from .env, as `npm run debug` does.
//
//   npm run poll                       # Ctrl+C stops after the current batch
//
// The queue is the AWS SDK's default: the real queue in your AWS account (credentials and region
// from your AWS profile or environment), or a local SQS-compatible mock when AWS_ENDPOINT_URL is set
// (see .env.example). Against the real queue, disable the gamelift-events Lambda's event source
// mapping first, or the Lambda and this script take turns receiving the messages (see ../README.md).
//
// Mirrors the event source mapping in cloudformation/gamelift-events-lambda.json:
// - batches of up to BATCH_SIZE (default 10) messages, 20 s long polls;
// - ReportBatchItemFailures: records the handler reports as failed are left on the queue and become
//   visible again after the queue's visibility timeout; the rest are deleted;
// - if the handler throws, or reports an id that isn't in the batch, the whole batch is left on the
//   queue, as Lambda does.
// - if deleting the processed messages fails, they are left on the queue too and handled again
//   after the visibility timeout; polling continues.
// The queue's redrive policy (maxReceiveCount, 3) then moves repeated failures to the dead-letter
// queue; that part is done by SQS, not by this script.

import {
  DeleteMessageBatchCommand,
  GetQueueAttributesCommand,
  GetQueueUrlCommand,
  ReceiveMessageCommand,
  SQSClient,
  type Message,
  type MessageAttributeValue,
} from '@aws-sdk/client-sqs'
import type {
  SQSBatchResponse,
  SQSEvent,
  SQSMessageAttribute,
  SQSMessageAttributes,
  SQSRecord,
} from 'aws-lambda'

const region = process.env.AWS_REGION ?? 'us-east-1'
const queueName = process.env.QUEUE_NAME ?? 'eventbridge-gamelift-events-queue'
const batchSize = Number(process.env.BATCH_SIZE ?? 10)
const waitTimeSeconds = 20

// The handler reads its config at import time; with SUPABASE_SECRET_ID set it would fetch it from
// Secrets Manager; the poller passes the values from .env instead.
if (process.env.SUPABASE_SECRET_ID) {
  console.error(
    'Unset SUPABASE_SECRET_ID: the poller passes SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.'
  )
  process.exit(1)
}
if (!(batchSize >= 1 && batchSize <= 10)) {
  console.error(
    `BATCH_SIZE must be 1-10 (an SQS ReceiveMessage limit), not ${process.env.BATCH_SIZE}`
  )
  process.exit(1)
}

const sqs = new SQSClient({})

try {
  const { QueueUrl: queueUrl } = await sqs.send(new GetQueueUrlCommand({ QueueName: queueName }))
  if (!queueUrl) throw new Error(`No URL for queue ${queueName}`)
  const { Attributes: queueAttributes = {} } = await sqs.send(
    new GetQueueAttributesCommand({
      QueueUrl: queueUrl,
      AttributeNames: ['QueueArn', 'VisibilityTimeout', 'RedrivePolicy'],
    })
  )
  const queueArn = queueAttributes.QueueArn
  if (!queueArn) throw new Error(`No ARN for queue ${queueName}`)

  // Imported only now, after the checks above: importing it loads the Supabase config (top-level await).
  const { handler } = await import('./handler.js')

  let stopping = false
  const abort = new AbortController()
  process.on('SIGINT', () => {
    if (stopping) process.exit(130)
    stopping = true
    abort.abort()
    console.log('Stopping after the current batch (Ctrl+C again to quit now)')
  })

  console.log(
    `Polling ${queueName} (visibility timeout ${queueAttributes.VisibilityTimeout ?? '?'}s, ` +
      `redrive ${queueAttributes.RedrivePolicy ?? 'none'}), batch size ${batchSize}. Ctrl+C to stop.`
  )

  while (!stopping) {
    let messages: Message[]
    try {
      const result = await sqs.send(
        new ReceiveMessageCommand({
          QueueUrl: queueUrl,
          MaxNumberOfMessages: batchSize,
          WaitTimeSeconds: waitTimeSeconds,
          MessageSystemAttributeNames: ['All'],
          MessageAttributeNames: ['All'],
        }),
        { abortSignal: abort.signal }
      )
      messages = result.Messages ?? []
    } catch (error) {
      if (stopping) break
      console.error('ReceiveMessage failed, retrying in 5 s:', error)
      await new Promise((resolve) => setTimeout(resolve, 5000))
      continue
    }
    if (messages.length === 0) continue

    const event: SQSEvent = { Records: messages.map((message) => toRecord(message, queueArn)) }
    const ids = new Set(event.Records.map((record) => record.messageId))

    let failed: Set<string>
    try {
      const response: SQSBatchResponse | void = await handler(event)
      failed = new Set((response?.batchItemFailures ?? []).map((failure) => failure.itemIdentifier))
      const unknown = [...failed].filter((id) => !ids.has(id))
      if (unknown.length > 0) {
        console.error(
          `Handler reported ids not in the batch (${unknown.join(', ')}); leaving the whole batch`
        )
        failed = ids
      }
    } catch (error) {
      console.error('Handler threw; leaving the whole batch on the queue:', error)
      failed = ids
    }

    const done = event.Records.filter((record) => !failed.has(record.messageId))
    let deleted = 0
    if (done.length > 0) {
      try {
        const result = await sqs.send(
          new DeleteMessageBatchCommand({
            QueueUrl: queueUrl,
            Entries: done.map((record, i) => ({ Id: String(i), ReceiptHandle: record.receiptHandle })),
          })
        )
        for (const failure of result.Failed ?? []) {
          console.error(
            `DeleteMessage failed for entry ${failure.Id}: ${failure.Code} ${failure.Message ?? ''}`
          )
        }
        deleted = done.length - (result.Failed?.length ?? 0)
      } catch (error) {
        // Supabase is already updated. The messages come back after the visibility timeout and are
        // handled again, which is harmless: the handler only updates matches that are still open.
        console.error('DeleteMessageBatch failed; the processed messages will be received again:', error)
      }
    }
    console.log(
      `Batch of ${ids.size}: ${done.length} processed, ${deleted} deleted, ${ids.size - deleted} left for retry`
    )
  }
} finally {
  sqs.destroy()
}

/** Converts an SQS message into the record shape Lambda passes to the handler. */
function toRecord(message: Message, eventSourceARN: string): SQSRecord {
  const attributes = message.Attributes ?? {}
  const record: SQSRecord = {
    messageId: message.MessageId ?? '',
    receiptHandle: message.ReceiptHandle ?? '',
    body: message.Body ?? '',
    attributes: {
      ApproximateReceiveCount: attributes.ApproximateReceiveCount ?? '1',
      SentTimestamp: attributes.SentTimestamp ?? String(Date.now()),
      SenderId: attributes.SenderId ?? '',
      ApproximateFirstReceiveTimestamp:
        attributes.ApproximateFirstReceiveTimestamp ?? String(Date.now()),
    },
    messageAttributes: toMessageAttributes(message.MessageAttributes ?? {}),
    md5OfBody: message.MD5OfBody ?? '',
    eventSource: 'aws:sqs',
    eventSourceARN,
    awsRegion: region,
  }
  if (message.MD5OfMessageAttributes) record.md5OfMessageAttributes = message.MD5OfMessageAttributes
  return record
}

function toMessageAttributes(values: Record<string, MessageAttributeValue>): SQSMessageAttributes {
  const base64 = (value: Uint8Array) => Buffer.from(value).toString('base64')
  return Object.fromEntries(
    Object.entries(values).map(([name, value]) => {
      const attribute: SQSMessageAttribute = {
        dataType: (value.DataType ?? 'String') as SQSMessageAttribute['dataType'],
        stringListValues: value.StringListValues ?? [],
        binaryListValues: (value.BinaryListValues ?? []).map(base64),
      }
      if (value.StringValue !== undefined) attribute.stringValue = value.StringValue
      if (value.BinaryValue !== undefined) attribute.binaryValue = base64(value.BinaryValue)
      return [name, attribute]
    })
  )
}
