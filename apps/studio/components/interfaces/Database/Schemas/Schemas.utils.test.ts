import type { PGTable } from '@supabase/pg-meta'
import { safeLocalStorage } from 'common'
import { describe, expect, test, vi } from 'vitest'

import {
  getEnumsAsMarkdown,
  getGraphDataFromTables,
  getPoliciesAsMarkdown,
  getSchemaAsMarkdown,
} from './Schemas.utils'
import { TABLE_NODE_ROW_HEIGHT, TABLE_NODE_WIDTH } from './SchemaTableNode'

describe('getGraphDataFromTables', () => {
  const clients: PGTable = {
    id: 1,
    name: 'clients',
    schema: 'public',
    rls_enabled: true,
    rls_forced: false,
    replica_identity: 'DEFAULT',
    bytes: 0,
    size: '0 bytes',
    live_rows_estimate: 0,
    dead_rows_estimate: 0,
    comment: null,
    primary_keys: [],
    relationships: [],
  }
  const orders = { ...clients, id: 2, name: 'orders' }

  test('keeps a newly loaded table clear of a saved table', async ({ onTestFinished }) => {
    const invoices = { ...clients, id: 3, name: 'invoices' }
    const getItem = vi.spyOn(safeLocalStorage, 'getItem')
    onTestFinished(() => getItem.mockRestore())

    getItem.mockReturnValueOnce(JSON.stringify({ [clients.id]: { x: 0, y: 0 } }))
    const firstPage = await getGraphDataFromTables('ref', undefined, [clients, orders])
    const saved = Object.fromEntries(firstPage.nodes.map((node) => [node.id, node.position]))

    getItem.mockReturnValueOnce(JSON.stringify(saved))
    const { nodes } = await getGraphDataFromTables('ref', undefined, [clients, orders, invoices])

    expect(nodes[1].position).toEqual(saved[orders.id])
    expect(Math.abs(nodes[2].position.x - nodes[1].position.x)).toBeGreaterThanOrEqual(
      TABLE_NODE_WIDTH / 2
    )
  })

  test('places new tables below saved cross-schema labels of unknown width', async ({
    onTestFinished,
  }) => {
    const target = 'incoming_international_payment_reconciliation_transactions'
    const reference = `accounting.${target}.id`
    const source = {
      ...clients,
      relationships: [
        {
          id: 1,
          constraint_name: 'clients_payment_id_fkey',
          source_schema: clients.schema,
          source_table_name: clients.name,
          source_column_name: 'payment_id',
          target_table_schema: 'accounting',
          target_table_name: target,
          target_column_name: 'id',
        },
      ],
    }
    const saved = { [clients.id]: { x: 0, y: 0 }, [reference]: { x: 400, y: 0 } }
    const getItem = vi.spyOn(safeLocalStorage, 'getItem')
    onTestFinished(() => getItem.mockRestore())
    getItem.mockReturnValueOnce(JSON.stringify(saved))

    const { nodes } = await getGraphDataFromTables('ref', undefined, [source, orders])

    expect(nodes[2].position).toEqual(saved[reference])
    expect(nodes[1].position.y).toBeGreaterThanOrEqual(
      saved[reference].y + TABLE_NODE_ROW_HEIGHT / 2
    )
  })
})

describe('Schemas.utils', () => {
  // getSchemaAsMarkdown composes getTableDefinitionAsMarkdown per table, so this covers both
  test('getSchemaAsMarkdown returns properly formatted markdown', () => {
    const schema = 'public'
    const tables = [
      {
        ref: 'default',
        id: 20999,
        name: 'test',
        description: 'An excellent description',
        schema: 'public',
        isForeign: false,
        columns: [
          {
            id: '20999.1',
            isPrimary: true,
            name: 'id',
            format: 'int8',
            isNullable: false,
            isUnique: false,
            isUpdateable: true,
            isIdentity: true,
            description: '',
          },
          {
            id: '20999.2',
            isPrimary: false,
            name: 'created_at',
            format: 'timestamptz',
            isNullable: false,
            isUnique: false,
            isUpdateable: true,
            isIdentity: false,
            description: '',
          },
          {
            id: '20999.3',
            isPrimary: false,
            name: 'user_id',
            format: 'uuid',
            isNullable: true,
            isUnique: false,
            isUpdateable: true,
            isIdentity: false,
            description: '',
          },
        ],
      },
      {
        ref: 'default',
        id: 21049,
        name: 'test2',
        description: '',
        schema: 'public',
        isForeign: false,
        columns: [
          {
            id: '21049.1',
            isPrimary: true,
            name: 'id',
            format: 'int8',
            isNullable: false,
            isUnique: false,
            isUpdateable: true,
            isIdentity: true,
            description: '',
          },
          {
            id: '21049.2',
            isPrimary: false,
            name: 'created_at',
            format: 'timestamptz',
            isNullable: false,
            isUnique: false,
            isUpdateable: true,
            isIdentity: false,
            description: '',
          },
        ],
      },
      {
        id: 21009,
        ref: 'default',
        schema: 'auth',
        name: 'auth.users.id',
        description: '',
        isForeign: true,
        columns: [],
      },
    ]
    const result = getSchemaAsMarkdown(schema, tables)
    expect(result).toBe(`## Table \`test\`

An excellent description

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| \`id\` | \`int8\` | Primary Identity |
| \`created_at\` | \`timestamptz\` |  |
| \`user_id\` | \`uuid\` |  Nullable |

## Table \`test2\`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| \`id\` | \`int8\` | Primary Identity |
| \`created_at\` | \`timestamptz\` |  |

`)
  })
  test('getEnumsAsMarkdown returns formatted enum section', () => {
    const enums = [
      { name: 'order_status', schema: 'public', enums: ['pending', 'processing', 'shipped'] },
      { name: 'role_type', schema: 'public', enums: ['admin', 'user'] },
      { name: 'other_enum', schema: 'auth', enums: ['a', 'b'] },
    ]
    const result = getEnumsAsMarkdown('public', enums)
    expect(result).toBe(`## Custom Types / Enums

### \`order_status\`

\`pending\` | \`processing\` | \`shipped\`

### \`role_type\`

\`admin\` | \`user\`

`)
  })

  test('getEnumsAsMarkdown returns empty string when no enums match schema', () => {
    const enums = [{ name: 'other_enum', schema: 'auth', enums: ['a', 'b'] }]
    const result = getEnumsAsMarkdown('public', enums)
    expect(result).toBe('')
  })

  test('getPoliciesAsMarkdown returns formatted policy table grouped by table', () => {
    const policies = [
      {
        name: 'users_select',
        schema: 'public',
        table: 'users',
        command: 'SELECT',
        roles: ['authenticated'],
        action: 'PERMISSIVE',
        definition: 'auth.uid() = id',
        check: null,
      },
      {
        name: 'users_insert',
        schema: 'public',
        table: 'users',
        command: 'INSERT',
        roles: ['authenticated'],
        action: 'PERMISSIVE',
        definition: null,
        check: 'auth.uid() = id',
      },
    ]
    const result = getPoliciesAsMarkdown('public', policies)
    expect(result).toContain('## RLS Policies')
    expect(result).toContain('### `users`')
    expect(result).toContain('`users_select`')
    expect(result).toContain('`users_insert`')
    expect(result).toContain('`auth.uid() = id`')
    expect(result).toContain('—')
  })

  test('getPoliciesAsMarkdown returns empty string when no policies match schema', () => {
    const policies = [
      {
        name: 'test',
        schema: 'auth',
        table: 'users',
        command: 'SELECT',
        roles: ['anon'],
        action: 'PERMISSIVE',
        definition: 'true',
        check: null,
      },
    ]
    const result = getPoliciesAsMarkdown('public', policies)
    expect(result).toBe('')
  })
})
