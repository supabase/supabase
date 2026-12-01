import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Table, TableBody } from 'ui'
import { expect, it } from 'vitest'

import { ReadReplicaRow } from './ReadReplicaRow'
import type { Database } from '@/data/read-replicas/replicas-query'
import { customRender } from '@/tests/lib/custom-render'

const REPLICA_ID = 'abcdefghij-rr-us-east-1-xyz12'

const replica: Database = {
  cloud_provider: 'AWS',
  connection_string_read_only: null,
  connectionString: null,
  db_host: 'db.example.com',
  db_name: 'postgres',
  db_port: 5432,
  db_user: 'postgres',
  identifier: REPLICA_ID,
  inserted_at: '2026-01-01T00:00:00Z',
  region: 'us-east-1',
  restUrl: 'https://example.supabase.co',
  size: null,
  status: 'COMING_UP',
}

const renderRow = () =>
  customRender(
    <Table>
      <TableBody>
        <ReadReplicaRow replica={replica} onUpdateReplica={() => {}} />
      </TableBody>
    </Table>
  )

it('copies the full replica ID when clicking the ID', async () => {
  const user = userEvent.setup()
  renderRow()

  await user.click(screen.getByRole('button', { name: /Read Replica \(ID: xyz12\)/ }))

  await waitFor(async () => expect(await navigator.clipboard.readText()).toBe(REPLICA_ID))
})

it('copies the full replica ID from the overflow menu', async () => {
  const user = userEvent.setup()
  renderRow()

  await user.click(screen.getByRole('button', { name: 'More actions' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Copy replica ID' }))

  await waitFor(async () => expect(await navigator.clipboard.readText()).toBe(REPLICA_ID))
})
