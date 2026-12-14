import { beforeEach, expect, test, vi } from 'vitest'

import { getDatabaseQueue } from './database-queue-messages-infinite-query'
import { formatSql } from '@/lib/formatSql'

const mockExecuteSql = vi.fn()

vi.mock('@/data/sql/execute-sql-mutation', () => ({
  executeSql: (...args: unknown[]) => mockExecuteSql(...args),
}))

beforeEach(() => {
  mockExecuteSql.mockReset()
  mockExecuteSql.mockResolvedValue({ result: [] })
})

const capturedSql = () => formatSql(String(mockExecuteSql.mock.calls[0][0].sql))

const expectedSql = (filter: string, cursor = '') =>
  formatSql(`
    SELECT *, archived_at IS NULL AND vt <= now() AS is_available
    FROM (
      SELECT msg_id, enqueued_at, read_ct, vt, message, NULL AS archived_at
      FROM pgmq.q_my_queue
      ${filter}
    ) AS combined
    ${cursor}
    ORDER BY enqueued_at, msg_id
    LIMIT 30
  `)

test('next pages use a composite (enqueued_at, msg_id) cursor, not enqueued_at alone', async () => {
  await getDatabaseQueue({
    projectRef: 'ref',
    connectionString: null,
    queueName: 'my_queue',
    status: ['available'],
    after: { enqueuedAt: '2024-01-01T00:00:00.000Z', msgId: 42 },
  })

  expect(capturedSql()).toBe(
    expectedSql(
      'WHERE vt <= now()',
      "WHERE (enqueued_at, msg_id) > ('2024-01-01T00:00:00.000Z', 42)"
    )
  )
})

test('first page omits the cursor predicate but still orders by the unique key', async () => {
  await getDatabaseQueue({
    projectRef: 'ref',
    connectionString: null,
    queueName: 'my_queue',
    status: ['available', 'scheduled'],
    after: undefined,
  })

  expect(capturedSql()).toBe(expectedSql(''))
})

test.each([
  ['available', 'vt <= now()'],
  ['scheduled', 'vt > now()'],
] as const)('filters %s messages using the database clock', async (status, predicate) => {
  await getDatabaseQueue({
    projectRef: 'ref',
    queueName: 'my_queue',
    status: [status],
    after: undefined,
  })

  expect(capturedSql()).toBe(expectedSql(`WHERE ${predicate}`))
})
