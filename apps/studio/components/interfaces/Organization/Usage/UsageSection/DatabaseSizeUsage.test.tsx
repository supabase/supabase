import { fireEvent, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import DatabaseSizeUsage from './DatabaseSizeUsage'
import { customRender } from '@/tests/lib/custom-render'

it.each([
  [256 * 1024 ** 2, '256 MB'],
  [1024 ** 3, '1 GB'],
] as const)('shows the same size and unit in the tooltip for %i bytes', async (bytes, size) => {
  customRender(
    <DatabaseSizeUsage
      slug="test-org"
      currentBillingCycleSelected
      attribute={{
        anchor: 'databaseSize',
        key: 'DATABASE_SIZE',
        attributes: [],
        name: 'Database Size',
        unit: 'bytes',
        description: 'Database size',
        chartDescription: '',
      }}
      usage={{
        usage_billing_enabled: false,
        usages: [
          {
            metric: 'DATABASE_SIZE',
            usage: (2 * 1024 ** 3) / 1e9,
            usage_original: 2 * 1024 ** 3,
            available_in_plan: true,
            capped: true,
            cost: 0,
            pricing_strategy: 'NONE',
            project_allocations: [
              { ref: 'default', name: 'Project', usage: bytes },
              { ref: 'larger', name: 'Larger project', usage: 2 * 1024 ** 3 },
            ],
            unit_price_desc: '',
            unlimited: false,
          },
        ],
      }}
    />
  )

  expect(await screen.findByText(size)).toBeVisible()
  fireEvent.focus(screen.getAllByRole('button', { name: 'More information' })[0])
  expect(await screen.findByRole('tooltip')).toHaveTextContent(`${size} database size`)
})
