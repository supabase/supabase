import { describe, expect, test } from 'vitest'

import { INTEGRATIONS } from './Integrations.constants'

describe('INTEGRATIONS.navigate', () => {
  test.each([
    { id: 'queues', pageId: 'overview' },
    { id: 'graphiql', pageId: 'graphiql' },
  ])(
    'returns a stable component reference across repeated calls for $id/$pageId',
    ({ id, pageId }) => {
      const integration = INTEGRATIONS.find((item) => item.id === id)
      expect(integration).toBeDefined()

      const first = integration?.navigate({ id, pageId, childId: undefined })
      const second = integration?.navigate({ id, pageId, childId: undefined })

      expect(first).toBeTruthy()
      expect(first).toBe(second)
    }
  )

  test('returns null for unexpected webhooks child routes', () => {
    const webhooks = INTEGRATIONS.find((item) => item.id === 'webhooks')
    expect(webhooks).toBeDefined()

    expect(webhooks?.navigate({ id: 'webhooks', pageId: 'webhooks', childId: '123' })).toBeNull()
    expect(webhooks?.navigate({ id: 'webhooks', pageId: 'overview', childId: '123' })).toBeNull()
    expect(
      webhooks?.navigate({ id: 'webhooks', pageId: 'webhooks', childId: undefined })
    ).toBeTruthy()
  })
})
