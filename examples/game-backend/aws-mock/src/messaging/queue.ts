// An in-memory SQS standard queue: the parts the gamelift poller depends on.
//
// - Visibility timeout: a received message is hidden for that long; delete it or it comes back.
// - Delay: a message sent with DelaySeconds is hidden until the delay ends, and counts as delayed.
// - Long polling: ReceiveMessage with WaitTimeSeconds returns as soon as a message is available.
// - Redrive: a message whose receive count has reached maxReceiveCount is moved to the
//   dead-letter queue on its next receive, as SQS does.
// - Checksums: MD5OfBody and MD5OfMessageAttributes, which the AWS SDK verifies on receive.

import { createHash, randomUUID } from 'node:crypto';

export interface MessageAttributeValue {
  DataType: string
  StringValue?: string
  /** Base64, as the JSON protocol carries it. */
  BinaryValue?: string
}

export interface StoredMessage {
  messageId: string
  body: string
  md5OfBody: string
  messageAttributes: Record<string, MessageAttributeValue>
  md5OfMessageAttributes: string | undefined
  sentTimestamp: number
  senderId: string
  receiveCount: number
  firstReceiveTimestamp: number | undefined
  visibleAt: number
  receiptHandle: string | undefined
}

export interface QueueOptions {
  name: string
  arn: string
  visibilityTimeout: number
  messageRetentionPeriod: number
}

export class Queue {
  readonly name: string
  readonly arn: string
  visibilityTimeout: number
  messageRetentionPeriod: number
  redrive: { deadLetterQueue: Queue; maxReceiveCount: number } | undefined
  private messages: StoredMessage[] = []
  private waiters = new Set<() => void>()

  constructor(options: QueueOptions) {
    this.name = options.name
    this.arn = options.arn
    this.visibilityTimeout = options.visibilityTimeout
    this.messageRetentionPeriod = options.messageRetentionPeriod
  }

  send(body: string, messageAttributes: Record<string, MessageAttributeValue> = {}, senderId = 'AIDAMOCKSENDER', delaySeconds = 0): StoredMessage {
    const now = Date.now()
    const message: StoredMessage = {
      messageId: randomUUID(),
      body,
      md5OfBody: md5(body),
      messageAttributes,
      md5OfMessageAttributes: md5OfMessageAttributes(messageAttributes),
      sentTimestamp: now,
      senderId,
      receiveCount: 0,
      firstReceiveTimestamp: undefined,
      visibleAt: delaySeconds > 0 ? now + delaySeconds * 1000 : 0,
      receiptHandle: undefined,
    }
    this.enqueue(message)
    return message
  }

  /** Receives up to max visible messages now, without waiting. */
  receive(max: number, visibilityTimeout = this.visibilityTimeout): StoredMessage[] {
    const now = Date.now()
    this.dropExpired(now)
    const received: StoredMessage[] = []
    for (const message of [...this.messages]) {
      if (received.length >= max) break
      if (message.visibleAt > now) continue
      if (this.redrive && message.receiveCount >= this.redrive.maxReceiveCount) {
        this.remove(message)
        this.redrive.deadLetterQueue.enqueue({ ...message, receiveCount: 0, visibleAt: 0, receiptHandle: undefined })
        continue
      }
      message.receiveCount += 1
      message.firstReceiveTimestamp ??= now
      message.visibleAt = now + visibilityTimeout * 1000
      message.receiptHandle = `${message.messageId}#${randomUUID()}`
      // A copy: a later receive replaces the stored receipt handle and count, and this response keeps its own.
      received.push({ ...message })
    }
    return received
  }

  /**
   * Long poll: waits up to waitSeconds for a message (a new one, or one whose visibility timeout
   * ends). Stops waiting without receiving if the signal aborts, so a poller that disconnects
   * mid-poll doesn't make a message invisible for nothing.
   */
  async receiveWait(max: number, waitSeconds: number, visibilityTimeout?: number, signal?: AbortSignal): Promise<StoredMessage[]> {
    const deadline = Date.now() + waitSeconds * 1000
    for (;;) {
      if (signal?.aborted) return []
      const received = this.receive(max, visibilityTimeout)
      if (received.length > 0 || Date.now() >= deadline) return received
      // Not filtered by the current time: a message whose visibility ended since receive() ran gives
      // a wait <= 0, so the loop receives it at once instead of sleeping until the deadline.
      const nextVisible = Math.min(...this.messages.map((m) => m.visibleAt))
      await this.waitForChange(Math.min(deadline, nextVisible) - Date.now(), signal)
    }
  }

  /** Deletes by receipt handle; false if the handle isn't the message's current one. */
  delete(receiptHandle: string): boolean {
    const message = this.messages.find((m) => m.receiptHandle === receiptHandle)
    if (!message) return false
    this.remove(message)
    return true
  }

  changeVisibility(receiptHandle: string, seconds: number): boolean {
    const message = this.messages.find((m) => m.receiptHandle === receiptHandle)
    if (!message) return false
    message.visibleAt = Date.now() + seconds * 1000
    this.notify()
    return true
  }

  purge(): void {
    this.messages = []
  }

  /** Messages as they are now, without receiving them (for the control API). */
  peek(): readonly StoredMessage[] {
    this.dropExpired(Date.now())
    return this.messages
  }

  /**
   * Hidden messages split as SQS reports them: delayed (sent with a delay and never received yet)
   * or in flight (received, and within their visibility timeout).
   */
  counts(): { visible: number; inFlight: number; delayed: number } {
    const now = Date.now()
    let visible = 0
    let inFlight = 0
    let delayed = 0
    for (const message of this.peek()) {
      if (message.visibleAt <= now) visible++
      else if (message.receiveCount === 0) delayed++
      else inFlight++
    }
    return { visible, inFlight, delayed }
  }

  private enqueue(message: StoredMessage): void {
    this.messages.push(message)
    this.notify()
  }

  private remove(message: StoredMessage): void {
    this.messages = this.messages.filter((m) => m !== message)
  }

  private dropExpired(now: number): void {
    const oldest = now - this.messageRetentionPeriod * 1000
    if (this.messages.some((m) => m.sentTimestamp < oldest)) {
      this.messages = this.messages.filter((m) => m.sentTimestamp >= oldest)
    }
  }

  private notify(): void {
    for (const wake of [...this.waiters]) wake()
  }

  private waitForChange(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer)
        this.waiters.delete(done)
        signal?.removeEventListener('abort', done)
        resolve()
      }
      const timer = setTimeout(done, Math.max(0, ms))
      this.waiters.add(done)
      signal?.addEventListener('abort', done, { once: true })
    })
  }
}

export function md5(value: string | Buffer): string {
  return createHash('md5').update(value).digest('hex')
}

/**
 * SQS's MD5OfMessageAttributes: for each attribute, sorted by name, the name, data type and value
 * each as a 4-byte big-endian length plus bytes, with a transport byte (1 string, 2 binary) before
 * the value. Undefined when there are no attributes, as SQS omits it.
 */
export function md5OfMessageAttributes(attributes: Record<string, MessageAttributeValue>): string | undefined {
  const names = Object.keys(attributes).sort()
  if (names.length === 0) return undefined
  const lengthPrefixed = (bytes: Buffer) => {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(bytes.length)
    return Buffer.concat([length, bytes])
  }
  const parts: Buffer[] = []
  for (const name of names) {
    const { DataType, StringValue, BinaryValue } = attributes[name]
    parts.push(lengthPrefixed(Buffer.from(name, 'utf8')), lengthPrefixed(Buffer.from(DataType, 'utf8')))
    if (BinaryValue !== undefined) {
      parts.push(Buffer.from([2]), lengthPrefixed(Buffer.from(BinaryValue, 'base64')))
    } else {
      parts.push(Buffer.from([1]), lengthPrefixed(Buffer.from(StringValue ?? '', 'utf8')))
    }
  }
  return md5(Buffer.concat(parts))
}
