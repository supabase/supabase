import { describe, expect, it } from 'vitest'

import { parseHookArgument } from './EditHookPanel.utils'

describe('parseHookArgument', () => {
  it('keeps quotes, backslashes and non-ASCII characters in values', () => {
    const headers = { 'If-None-Match': '"abc"', 'X-Path': 'C:\\\\temp', 'X-City': 'Kraków' }

    expect(parseHookArgument(JSON.stringify(headers))).toEqual(headers)
  })

  it('keeps a backslash followed by a quote', () => {
    const headers = { 'X-Value': 'a\\\\"b' }

    expect(parseHookArgument(JSON.stringify(headers))).toEqual(headers)
  })

  it('returns an empty object for a value that is not JSON', () => {
    expect(parseHookArgument('')).toEqual({})
  })
})
