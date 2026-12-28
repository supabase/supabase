import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js'
import { beforeAll, expect, test } from 'vitest'

import { publishableClient } from '../../helpers/clients.ts'
import { psql } from '../../helpers/docker.ts'
import { flags, redact } from '../../helpers/env.ts'
import { onCleanup, uniqueName, uniqueSqlName } from '../../helpers/names.ts'
import { sleep, waitFor } from '../../helpers/ready.ts'
import { disconnectOnCleanup } from '../../helpers/realtime.ts'
import { describeWhen, need, testWhen } from '../../helpers/services.ts'

// Postgres Changes: rows are written with SQL and arrive over the WebSocket
// that the gateway forwards to Realtime.
//
// Realtime looks at the tables of the publication once a minute, and two
// things follow from that:
//
// - While the publication has no table, Realtime reads no changes. Its worker
//   for Postgres Changes starts with the first subscriber and stays for some
//   minutes after the last one. A table that joins the empty publication while
//   that worker runs gets its first events after the next look, up to a minute
//   later. On a stack that had no subscriber yet, events arrive at once. So the
//   group first waits until a change of a probe row has arrived, and counts
//   events only after that.
// - When the tables changed, Realtime subscribes every client again and
//   reports the database subscription once more. A client gets the changes
//   that Realtime reads while the client is subscribed, so one that is read
//   between the two is not for it. A failure of the first case therefore says
//   how often the subscription was reported, and the soak lists every report
//   with its time.

// Until Realtime reports both database subscriptions and delivers a first
// change. Right after a start or a recreate the subscribe can take a while.
const READY_TIMEOUT_MS = 90_000
const ATTEMPT_TIMEOUT_MS = 10_000
const DELIVERY_TIMEOUT_MS = 15_000
// The statement of a case, the wait for its events, and a moment for one too many.
const CASE_TIMEOUT_MS = 60_000
const MISSING_ROWS_SHOWN = 20

// The row that is written until its changes arrive. It is inside the filter,
// so both subscriptions get them, and no case counts it.
const PROBE_ID = 0
const PROBE_INTERVAL_MS = 2000
// A first change that takes longer than this is worth a line in the output.
const PROMPT_DELIVERY_MS = 5000

const soakMinutes = flags.realtimeSoakMinutes

interface Change {
  type: string
  id: number
}

/**
 * One subscription to the changes of a table. It subscribes again with a new
 * channel until Realtime reports the database subscription, also when a later
 * error ends one that was working.
 */
class ChangesSubscription {
  readonly changes: Change[] = []
  /** The time of each report of the database subscription. The first one is the subscribe itself. */
  readonly subscribedAt: string[] = []
  lastError: string | undefined

  private channel: RealtimeChannel | undefined
  private ready = false
  private stopped = false
  private loop: Promise<void> | undefined

  constructor(
    private client: SupabaseClient,
    private table: string,
    private filter?: string
  ) {}

  get subscribed(): boolean {
    return this.ready
  }

  get sawProbe(): boolean {
    return this.changes.some((change) => change.id === PROBE_ID)
  }

  /** For a failure message: what went wrong before, and how often Realtime subscribed. */
  describe(): string {
    const error = this.lastError === undefined ? 'no error' : `the error "${this.lastError}"`
    return `${error}, database subscription reported ${this.subscribedAt.length} times`
  }

  start(): void {
    this.loop = this.keepSubscribed()
  }

  async stop(): Promise<void> {
    this.stopped = true
    await this.loop
  }

  private async keepSubscribed(): Promise<void> {
    while (!this.stopped) {
      await this.attempt()
      const deadline = Date.now() + ATTEMPT_TIMEOUT_MS
      while (!this.stopped && !this.ready && this.channel && Date.now() < deadline) {
        await sleep(200)
      }
      while (!this.stopped && this.ready) await sleep(200)
      if (this.stopped) return
      await this.drop()
      await sleep(2000)
    }
  }

  private async drop(): Promise<void> {
    const channel = this.channel
    this.channel = undefined
    this.ready = false
    if (channel) await this.client.removeChannel(channel)
  }

  private async attempt(): Promise<void> {
    const channel = this.client.channel(uniqueName('changes'))
    this.channel = channel
    // A removed channel can still report: only the current one counts.
    const fail = (message: string) => {
      if (this.channel !== channel) return
      this.lastError = redact(message)
      this.ready = false
      this.channel = undefined
      void this.client.removeChannel(channel)
    }
    channel
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: this.table, filter: this.filter },
        (payload) => {
          if (this.channel !== channel) return
          const row = (payload.eventType === 'DELETE' ? payload.old : payload.new) as { id: number }
          this.changes.push({ type: payload.eventType, id: Number(row.id) })
        }
      )
      .on('system', {}, (message: { status?: string; message?: string }) => {
        if (message.status !== 'ok') fail(String(message.message))
        else if (String(message.message).includes('Subscribed to PostgreSQL')) {
          if (this.channel !== channel) return
          this.ready = true
          this.subscribedAt.push(new Date().toISOString())
        }
      })
      .subscribe((status, error) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          fail(error?.message ?? status)
        }
      })
  }
}

/** The changes of the rows a case wrote, in a fixed order. */
const labels = (changes: Change[]) =>
  changes
    .filter((change) => change.id !== PROBE_ID)
    .map((change) => `${change.type} ${change.id}`)
    .sort()

describeWhen(need.service('realtime'), need.docker())('Postgres Changes', () => {
  const table = uniqueSqlName('changes')
  const client = publishableClient()
  const all = new ChangesSubscription(client, table)
  const filtered = new ChangesSubscription(client, table, `id=in.(${PROBE_ID},1,2,3)`)
  const state = () => `Unfiltered: ${all.describe()}. Filtered: ${filtered.describe()}`

  /** Writes the probe row again and again until both subscriptions got a change of it. */
  async function waitForFirstChange(deadline: number): Promise<void> {
    const start = Date.now()
    await psql(`insert into public.${table} values (${PROBE_ID}, 'probe')`)
    for (let n = 1; ; n++) {
      const next = Date.now() + PROBE_INTERVAL_MS
      while (Date.now() < next) {
        if (all.sawProbe && filtered.sawProbe) {
          const waited = Date.now() - start
          if (waited > PROMPT_DELIVERY_MS) {
            console.log(
              `Realtime delivered the first change ${Math.round(waited / 1000)} s after it was written. ` +
                `It looks at the publication once a minute.`
            )
          }
          return
        }
        await sleep(100)
      }
      if (all.sawProbe && filtered.sawProbe) return
      if (Date.now() >= deadline) {
        throw new Error(
          `No change of the probe row arrived within ${READY_TIMEOUT_MS / 1000} s of the subscribe. ${state()}`
        )
      }
      await psql(`update public.${table} set name = 'probe ${n}' where id = ${PROBE_ID}`)
    }
  }

  beforeAll(async () => {
    disconnectOnCleanup('the subscriber', client)
    onCleanup(`table ${table}`, () => psql(`drop table if exists public.${table}`))
    // The stack gives the API roles nothing on a new table in `public` (see
    // volumes/db/privileges.sql), and a subscription with a filter needs the
    // role of the subscriber to read the column it names. The table leaves the
    // publication when it is dropped.
    await psql(`
      create table public.${table} (id bigint primary key, name text);
      grant select on public.${table} to anon, authenticated, service_role;
      alter table public.${table} replica identity full;
      alter publication supabase_realtime add table public.${table};
    `)

    // Registered last, so it runs first: nothing subscribes again while the
    // table and the connection go away.
    onCleanup('the subscriptions', async () => {
      await Promise.all([all.stop(), filtered.stop()])
    })
    const deadline = Date.now() + READY_TIMEOUT_MS
    all.start()
    filtered.start()
    await waitFor(
      'Realtime to report both database subscriptions',
      async () => (all.subscribed && filtered.subscribed ? true : undefined),
      { timeoutMs: READY_TIMEOUT_MS, intervalMs: 200 }
    ).catch((error: Error) => {
      throw new Error(`${error.message}. ${state()}`)
    })
    await waitForFirstChange(deadline)
  }, READY_TIMEOUT_MS + 60_000)

  test(
    'inserts, an update and a delete arrive, and a filter limits them',
    async () => {
      await psql(`
      insert into public.${table} values
        (1, 'first'), (2, 'second'), (3, 'third'), (4, 'not in the filter');
      update public.${table} set name = 'first, changed' where id = 1;
      delete from public.${table} where id = 4;
    `)

      const deadline = Date.now() + DELIVERY_TIMEOUT_MS
      while (
        (labels(all.changes).length < 6 || labels(filtered.changes).length < 4) &&
        Date.now() < deadline
      ) {
        await sleep(200)
      }
      // Time for an event too many to arrive.
      await sleep(1000)

      expect(labels(all.changes), `unfiltered: ${all.describe()}`).toEqual([
        'DELETE 4',
        'INSERT 1',
        'INSERT 2',
        'INSERT 3',
        'INSERT 4',
        'UPDATE 1',
      ])
      expect(labels(filtered.changes), `filtered: ${filtered.describe()}`).toEqual([
        'INSERT 1',
        'INSERT 2',
        'INSERT 3',
        'UPDATE 1',
      ])
    },
    CASE_TIMEOUT_MS
  )

  testWhen(soakMinutes > 0 ? null : 'soak, set SELF_HOSTED_REALTIME_SOAK_MINUTES to run it')(
    'a row per second keeps arriving for the whole soak',
    async () => {
      const inserted = new Map<number, string>()
      const end = Date.now() + soakMinutes * 60_000
      // Ids of their own, above the ones of the case before.
      for (let id = 101; Date.now() < end; id++) {
        const next = Date.now() + 1000
        inserted.set(id, new Date().toISOString())
        await psql(`insert into public.${table} values (${id}, 'one of many')`)
        await sleep(Math.max(0, next - Date.now()))
      }
      // Time for the last rows to arrive.
      await sleep(5000)

      const received = new Set(all.changes.map((change) => change.id))
      const missing = [...inserted].filter(([id]) => !received.has(id))
      const shown = missing
        .slice(0, MISSING_ROWS_SHOWN)
        .map(([id, at]) => `  id ${id}, inserted ${at}`)
      if (missing.length > shown.length) shown.push(`  and ${missing.length - shown.length} more`)
      console.log(
        [
          `Realtime soak of ${soakMinutes} min: ${inserted.size - missing.length} of ${inserted.size} rows received`,
          `Database subscription reported ${all.subscribedAt.length} times, the first one at the subscribe:`,
          ...all.subscribedAt.map((at) => `  ${at}`),
          `Rows that did not arrive: ${missing.length}`,
          ...shown,
        ].join('\n')
      )
      expect(missing.length, 'rows that did not arrive, listed in the output').toBe(0)
    },
    soakMinutes * 60_000 + 60_000
  )
})
