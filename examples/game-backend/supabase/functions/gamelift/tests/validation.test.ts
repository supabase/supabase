import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'

import { validateGameLiftMatchRequest } from '../../_shared/gamelift/validation.ts'

describe('validateGameLiftMatchRequest', () => {
  it('accepts a map of AWS region to whole-millisecond latency', () => {
    const body = { 'eu-west-1': 24, 'us-east-1': 81, 'ap-southeast-2': 290 }
    assertEquals(validateGameLiftMatchRequest(body), { valid: true, value: body, props: {} })
  })

  it('rejects a body that is not an object', () => {
    for (const body of [null, 'eu-west-1', 24, [24]]) {
      const result = validateGameLiftMatchRequest(body)
      assertEquals(result.valid, false)
      assertEquals(
        result.props.body,
        'must be a JSON object of AWS region to latency in milliseconds, e.g. { "eu-west-1": 24 }'
      )
    }
  })

  it('rejects an empty object', () => {
    assertEquals(validateGameLiftMatchRequest({}).props, {
      body: 'must contain at least one AWS region and latency',
    })
  })

  it('rejects more than 20 regions', () => {
    const body = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`us-east-${i + 1}`, 10]))
    assertEquals(validateGameLiftMatchRequest(body).props, {
      body: 'must contain at most 20 AWS regions',
    })
  })

  it('reports every bad entry at once', () => {
    const result = validateGameLiftMatchRequest({
      'eu-west-1': 24,
      '': 10,
      'eu-west-1-extra-long': 10,
      global: 10,
      'us-east-1': '24',
      'us-east-2': 24.5,
      'us-west-1': 0,
      'us-west-2': 1000001,
    })
    assertEquals(result.valid, false)
    assertEquals(result.props, {
      '': 'region must be 1 to 15 characters',
      'eu-west-1-extra-long': 'region must be 1 to 15 characters',
      global: 'region must be an AWS region name, e.g. us-east-1',
      'us-east-1': 'latency must be a whole number of milliseconds',
      'us-east-2': 'latency must be a whole number of milliseconds',
      'us-west-1': 'latency must be from 1 to 1,000,000 milliseconds',
      'us-west-2': 'latency must be from 1 to 1,000,000 milliseconds',
    })
  })

  it('rejects a __proto__ key and reports it', () => {
    const result = validateGameLiftMatchRequest(JSON.parse('{ "__proto__": 10 }'))

    assertEquals(result.valid, false)
    assertEquals(Object.keys(result.props), ['__proto__'])
    assertEquals(
      JSON.stringify(result.props),
      '{"__proto__":"region must be an AWS region name, e.g. us-east-1"}'
    )
  })

  it('accepts the boundary latencies 1 and 1,000,000', () => {
    assertEquals(validateGameLiftMatchRequest({ 'eu-west-1': 1, 'eu-west-2': 1000000 }).valid, true)
  })
})
