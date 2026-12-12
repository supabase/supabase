import { describe, expect, it } from 'vitest'

import {
  buildDeliveryFilterParams,
  DEFAULT_DELIVERY_FILTERS,
  hasActiveDeliveryFilters,
  type DeliveryFilters,
} from './PlatformWebhooksDeliveryFilters.utils'

const NOW = new Date('2026-12-02T12:00:00.000Z')

describe('buildDeliveryFilterParams', () => {
  it('sends nothing when every filter is on "all"', () => {
    expect(buildDeliveryFilterParams(DEFAULT_DELIVERY_FILTERS, NOW)).toEqual({
      status: undefined,
      response_code: undefined,
      attempt_timestamp: undefined,
      'event.type': undefined,
    })
  })

  it('turns one event type into an equality operand and several into an in() list', () => {
    const build = (eventType: DeliveryFilters['eventType']) =>
      buildDeliveryFilterParams({ ...DEFAULT_DELIVERY_FILTERS, eventType }, NOW)['event.type']

    expect(build(['v1.project.paused'])).toBe('eq(v1.project.paused)')
    expect(build(['v1.project.paused', 'v1.project.restarted'])).toBe(
      'in(v1.project.paused,v1.project.restarted)'
    )
  })

  it('turns one status into an equality operand and several into an in() list', () => {
    const build = (status: DeliveryFilters['status']) =>
      buildDeliveryFilterParams({ ...DEFAULT_DELIVERY_FILTERS, status }, NOW).status

    expect(build(['failure'])).toBe('eq(failure)')
    expect(build(['failure', 'pending'])).toBe('in(failure,pending)')
  })

  it.each([
    ['2xx', 'and(gte(200),lt(300))'],
    ['4xx', 'and(gte(400),lt(500))'],
    ['5xx', 'and(gte(500),lt(600))'],
    ['no-response', 'eq(0)'],
  ] as const)('turns the %s response filter into %s', (response, expected) => {
    expect(
      buildDeliveryFilterParams({ ...DEFAULT_DELIVERY_FILTERS, response }, NOW).response_code
    ).toBe(expected)
  })

  it.each([
    ['1h', 'gte(2026-12-02T11:00:00.000Z)'],
    ['24h', 'gte(2026-12-01T12:00:00.000Z)'],
    ['7d', 'gte(2026-11-25T12:00:00.000Z)'],
  ] as const)(
    'counts the %s time range back from the moment of the request',
    (timeRange, expected) => {
      expect(
        buildDeliveryFilterParams({ ...DEFAULT_DELIVERY_FILTERS, timeRange }, NOW).attempt_timestamp
      ).toBe(expected)
    }
  )
})

describe('hasActiveDeliveryFilters', () => {
  it('is false for the defaults and true as soon as one filter is set', () => {
    expect(hasActiveDeliveryFilters(DEFAULT_DELIVERY_FILTERS)).toBe(false)
    expect(hasActiveDeliveryFilters({ ...DEFAULT_DELIVERY_FILTERS, timeRange: '1h' })).toBe(true)
    expect(
      hasActiveDeliveryFilters({ ...DEFAULT_DELIVERY_FILTERS, eventType: ['v1.project.paused'] })
    ).toBe(true)
  })
})
