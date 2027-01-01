// An in-memory SNS topic that fans out to SQS queue subscriptions.

import { randomUUID } from 'node:crypto';
import type { MessageAttributeValue, Queue } from './queue.ts';

export interface Subscription {
  arn: string
  queue: Queue
  /** Raw delivery: the queue gets the message as published. Otherwise it gets the SNS JSON envelope. */
  rawMessageDelivery: boolean
}

export class Topic {
  readonly name: string
  readonly arn: string
  readonly subscriptions: Subscription[] = []

  constructor(name: string, arn: string) {
    this.name = name
    this.arn = arn
  }

  subscribe(queue: Queue, rawMessageDelivery: boolean): void {
    this.subscriptions.push({ arn: `${this.arn}:${randomUUID()}`, queue, rawMessageDelivery })
  }

  /** Delivers to every subscription; returns the SNS message id. */
  publish(message: string, messageAttributes: Record<string, MessageAttributeValue> = {}, subject?: string): string {
    const messageId = randomUUID()
    for (const subscription of this.subscriptions) {
      if (subscription.rawMessageDelivery) {
        subscription.queue.send(message, messageAttributes, 'AIDAMOCKSNS')
      } else {
        subscription.queue.send(JSON.stringify(this.envelope(messageId, message, messageAttributes, subject, subscription)), {}, 'AIDAMOCKSNS')
      }
    }
    return messageId
  }

  /** The JSON notification SNS wraps a message in when raw delivery is off. Not signed. */
  private envelope(
    messageId: string,
    message: string,
    messageAttributes: Record<string, MessageAttributeValue>,
    subject: string | undefined,
    subscription: Subscription,
  ): Record<string, unknown> {
    const envelope: Record<string, unknown> = {
      Type: 'Notification',
      MessageId: messageId,
      TopicArn: this.arn,
      Message: message,
      Timestamp: new Date().toISOString(),
      SignatureVersion: '1',
      Signature: 'MOCK',
      SigningCertURL: 'https://sns.mock.invalid/cert.pem',
      UnsubscribeURL: `https://sns.mock.invalid/?Action=Unsubscribe&SubscriptionArn=${subscription.arn}`,
    }
    if (subject !== undefined) envelope.Subject = subject
    const attributes = Object.entries(messageAttributes)
    if (attributes.length > 0) {
      envelope.MessageAttributes = Object.fromEntries(
        attributes.map(([name, v]) => [name, { Type: v.DataType, Value: v.StringValue ?? v.BinaryValue ?? '' }]),
      )
    }
    return envelope
  }
}
