import { isInaccessible, screen } from '@testing-library/react'
import { Position, ReactFlowProvider } from '@xyflow/react'
import type { PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import { afterEach, expect, it, vi } from 'vitest'

import { DefaultEdge } from './DefaultEdge'
import { SchemaGraphContextProvider } from './SchemaGraphContext'
import { customRender } from '@/tests/lib/custom-render'

vi.mock('@xyflow/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@xyflow/react')>()),
  EdgeLabelRenderer: ({ children }: PropsWithChildren) => createPortal(children, document.body),
}))

afterEach(() => {
  vi.restoreAllMocks()
})

function renderRelationship(labelWidth: number) {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(200 - labelWidth / 2, 20, labelWidth, 20)
  )

  customRender(
    <ReactFlowProvider
      initialNodes={[
        { id: 'orders', data: {}, position: { x: 0, y: 0 }, width: 100, height: 60 },
        { id: 'customers', data: {}, position: { x: 300, y: 0 }, width: 100, height: 60 },
      ]}
    >
      <SchemaGraphContextProvider
        value={{
          isDownloading: false,
          selectedEdge: undefined,
          onEditTable: vi.fn(),
          onEditColumn: vi.fn(),
        }}
      >
        <svg>
          <DefaultEdge
            id="orders_customer_id_fkey"
            selected
            source="orders"
            sourceX={100}
            sourceY={30}
            sourcePosition={Position.Right}
            target="customers"
            targetX={300}
            targetY={30}
            targetPosition={Position.Left}
            data={{
              sourceSchemaName: 'public',
              sourceName: 'orders',
              sourceColumnName: 'customer_id',
              targetSchemaName: 'public',
              targetName: 'customers',
              targetColumnName: 'id',
            }}
          />
        </svg>
      </SchemaGraphContextProvider>
    </ReactFlowProvider>
  )
}

it('keeps the relationship label out of the accessibility tree when it overlaps a table', () => {
  renderRelationship(240)

  expect(isInaccessible(screen.getByText('orders.customer_id'))).toBe(true)
})

it('shows the relationship label when it fits between the tables', () => {
  renderRelationship(160)

  expect(screen.getByText('orders.customer_id')).toBeVisible()
  expect(screen.getByText('customers.id')).toBeVisible()
})
