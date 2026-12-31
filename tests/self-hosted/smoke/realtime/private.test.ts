import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js'
import { beforeAll, expect, test } from 'vitest'

import { publishableClient } from '../../helpers/clients.ts'
import { psql } from '../../helpers/docker.ts'
import { redact } from '../../helpers/env.ts'
import { onCleanup, uniqueName, uniqueSqlName } from '../../helpers/names.ts'
import { waitFor } from '../../helpers/ready.ts'
import { disconnectOnCleanup, join, type JoinResult } from '../../helpers/realtime.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import { createTestUser, signedInClient } from '../../helpers/users.ts'

// Private channels: who may join is decided by the policies on
// realtime.messages. The clients are users of an app with a session from Auth.

const REFUSAL = /Unauthorized|permissions/
const DELIVERY_TIMEOUT_MS = 10_000
// Two statements, two users and two joins, each with its own limit.
const SETUP_TIMEOUT_MS = 120_000

interface Received {
  event: string
  replayed: boolean
}

interface Member {
  client: SupabaseClient
  channel: RealtimeChannel
  broadcasts: Received[]
  presence: Set<string>
  joined: JoinResult
}

async function joinPrivate(
  client: SupabaseClient,
  topic: string,
  key: string,
  replaySince?: number
): Promise<Member> {
  const channel = client.channel(topic, {
    config: {
      private: true,
      presence: { key },
      broadcast: {
        self: false,
        ack: true,
        ...(replaySince === undefined ? {} : { replay: { since: replaySince, limit: 25 } }),
      },
    },
  })
  const broadcasts: Received[] = []
  const presence = new Set<string>()
  channel
    .on(
      'broadcast',
      { event: '*' },
      (message: { event: string; meta?: { replayed?: boolean } }) => {
        broadcasts.push({ event: message.event, replayed: message.meta?.replayed === true })
      }
    )
    .on('presence', { event: 'sync' }, () => {
      for (const name of Object.keys(channel.presenceState())) presence.add(name)
    })
  return { client, channel, broadcasts, presence, joined: await join(channel) }
}

/** Waits until a member got a broadcast with this event name. */
function received(member: Member, event: string): Promise<true> {
  return waitFor(
    `the broadcast ${event}`,
    async () => (member.broadcasts.some((message) => message.event === event) ? true : undefined),
    { timeoutMs: DELIVERY_TIMEOUT_MS, intervalMs: 100 }
  )
}

describeWhen(need.service('realtime'), need.docker())('private channels', () => {
  const topic = uniqueName('room')
  const closedTopic = uniqueName('closed')
  const readPolicy = uniqueSqlName('read')
  const writePolicy = uniqueSqlName('write')

  let sender: Member
  let receiver: Member
  let startedAt: number

  async function userClient(label: string): Promise<SupabaseClient> {
    const client = await signedInClient(await createTestUser(label))
    disconnectOnCleanup(label, client)
    return client
  }

  beforeAll(async () => {
    onCleanup(`policies and messages of ${topic}`, () =>
      psql(
        `
        drop policy if exists ${readPolicy} on realtime.messages;
        drop policy if exists ${writePolicy} on realtime.messages;
        delete from realtime.messages where topic = '${topic}';
      `,
        { user: 'supabase_admin' }
      )
    )
    await psql(
      `
      create policy ${readPolicy} on realtime.messages for select to authenticated
        using ((select realtime.topic()) = '${topic}' and extension in ('broadcast', 'presence'));
      create policy ${writePolicy} on realtime.messages for insert to authenticated
        with check ((select realtime.topic()) = '${topic}'
          and extension in ('broadcast', 'presence', 'persistence'));
    `,
      { user: 'supabase_admin' }
    )
    // The database's clock, for the replay: it can differ from this host's.
    startedAt = Number(await psql(`select (extract(epoch from now()) * 1000)::bigint`)) - 5000

    sender = await joinPrivate(await userClient('sender'), topic, 'sender')
    receiver = await joinPrivate(await userClient('receiver'), topic, 'receiver')
  }, SETUP_TIMEOUT_MS)

  test('signed-in users join a topic that the policies open to them', () => {
    expect(sender.joined).toEqual({ status: 'SUBSCRIBED', error: '' })
    expect(receiver.joined).toEqual({ status: 'SUBSCRIBED', error: '' })
  })

  test('a signed-in user is refused on a topic without a policy', async () => {
    const refused = await joinPrivate(sender.client, closedTopic, 'sender')
    await sender.client.removeChannel(refused.channel)
    expect(refused.joined.status).toBe('CHANNEL_ERROR')
    expect(refused.joined.error).toMatch(REFUSAL)
  })

  test('a client without a user is refused', async () => {
    const anonymous = publishableClient()
    disconnectOnCleanup('the client without a user', anonymous)
    const refused = await joinPrivate(anonymous, topic, 'anonymous')
    await anonymous.removeChannel(refused.channel)
    expect(refused.joined.status).toBe('CHANNEL_ERROR')
    expect(refused.joined.error).toMatch(REFUSAL)
  })

  test('a broadcast is acknowledged and reaches the other client', async () => {
    // A channel that is not joined sends over HTTP, which acknowledges nothing.
    expect(sender.channel.state).toBe('joined')
    const answer = await sender.channel.send({
      type: 'broadcast',
      event: 'greeting',
      payload: { text: 'hello' },
    })
    expect(answer).toBe('ok')
    await received(receiver, 'greeting')
  })

  test('a client sees that another one is present', async () => {
    expect(await sender.channel.track({ status: 'online' })).toBe('ok')
    await waitFor(
      'the presence of the sender',
      async () => (receiver.presence.has('sender') ? true : undefined),
      { timeoutMs: DELIVERY_TIMEOUT_MS, intervalMs: 100 }
    )
  })

  test(
    'database and persisted client broadcasts arrive and replay on a later join',
    { timeout: 60_000 },
    async () => {
      await psql(
        `select realtime.send('{"text": "hello"}'::jsonb, 'from-database', '${topic}', true)`
      )
      await received(receiver, 'from-database')

      expect(sender.channel.state).toBe('joined')
      const answer = await sender.channel.send({
        type: 'broadcast',
        event: 'stored',
        payload: { text: 'hello again' },
        persist: true,
      })
      // A refusal comes back as the server's own text.
      expect(redact(String(answer))).toBe('ok')
      await received(receiver, 'stored')

      // Stored messages: the persisted one and the one the database sent. The
      // plain broadcast is not among them.
      await waitFor(
        'the two stored messages',
        async () => {
          const events = await psql(
            `select string_agg(event, ',' order by event) from realtime.messages
             where topic = '${topic}' and extension = 'broadcast'`,
            { user: 'supabase_admin' }
          )
          return events === 'from-database,stored' ? true : undefined
        },
        { timeoutMs: DELIVERY_TIMEOUT_MS, intervalMs: 500 }
      )

      const late = await joinPrivate(await userClient('late'), topic, 'late', startedAt)
      expect(late.joined).toEqual({ status: 'SUBSCRIBED', error: '' })
      await received(late, 'stored')
      await received(late, 'from-database')
      expect(
        late.broadcasts.map((message) => `${message.event} ${message.replayed}`).sort()
      ).toEqual(['from-database true', 'stored true'])
    }
  )
})
