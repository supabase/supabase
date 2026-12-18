import { describe, expect, it } from 'vitest'

import {
  getDefaultHeadersByType,
  getHeadersSectionDescription,
  HEADER_VALIDATION_ERRORS,
  headerRecordToRows,
  headerRowsToRecord,
  logDrainHeaderEntriesSchema,
  pickEditedConfig,
} from './LogDrains.utils'

describe('getHeadersSectionDescription', () => {
  it.each(['webhook', 'loki', 'otlp'] as const)('returns a description for %s', (type) => {
    expect(getHeadersSectionDescription(type)).not.toBe('')
  })

  it.each(['datadog', 's3', 'sentry'] as const)('returns an empty string for %s', (type) => {
    expect(getHeadersSectionDescription(type)).toBe('')
  })
})

describe('getDefaultHeadersByType', () => {
  it('returns the protobuf content type header for OTLP destinations', () => {
    expect(getDefaultHeadersByType('otlp')).toEqual({
      'Content-Type': 'application/x-protobuf',
    })
  })

  it.each(['webhook', 'loki', 'datadog'] as const)(
    'returns no default headers (incl. Content-Type) for %s',
    (type) => {
      expect(getDefaultHeadersByType(type)).toEqual({})
    }
  )
})

describe('headerRecordToRows', () => {
  it('converts a header record into key/value rows', () => {
    expect(
      headerRecordToRows({
        Authorization: 'Bearer token',
        'Content-Type': 'application/json',
      })
    ).toEqual([
      { key: 'Authorization', value: 'Bearer token' },
      { key: 'Content-Type', value: 'application/json' },
    ])
  })

  it('returns an empty array for empty header records', () => {
    expect(headerRecordToRows({})).toEqual([])
  })
})

describe('headerRowsToRecord', () => {
  it('converts key/value rows back into a header record', () => {
    expect(
      headerRowsToRecord([
        { key: 'Authorization', value: 'Bearer token' },
        { key: 'Content-Type', value: 'application/json' },
      ])
    ).toEqual({
      Authorization: 'Bearer token',
      'Content-Type': 'application/json',
    })
  })

  it('trims row values and skips incomplete rows', () => {
    expect(
      headerRowsToRecord([
        { key: ' Authorization ', value: ' Bearer token ' },
        { key: '', value: 'missing-key' },
        { key: 'X-Skip', value: '' },
      ])
    ).toEqual({
      Authorization: 'Bearer token',
    })
  })
})

describe('logDrainHeaderEntriesSchema', () => {
  it('accepts fully empty draft rows', () => {
    const result = logDrainHeaderEntriesSchema.safeParse([
      { key: 'Content-Type', value: 'application/json' },
      { key: '', value: '' },
    ])

    expect(result.success).toBe(true)
  })

  it('rejects rows with a key but no value', () => {
    const result = logDrainHeaderEntriesSchema.safeParse([{ key: 'X-Draft-Only', value: '' }])

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            message: HEADER_VALIDATION_ERRORS.VALUE_REQUIRED,
            path: [0, 'value'],
          }),
        ])
      )
    }
  })

  it('rejects rows with a value but no key', () => {
    const result = logDrainHeaderEntriesSchema.safeParse([{ key: '', value: 'draft-value' }])

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            message: HEADER_VALIDATION_ERRORS.KEY_REQUIRED,
            path: [0, 'key'],
          }),
        ])
      )
    }
  })

  it('still rejects duplicate completed header names', () => {
    const result = logDrainHeaderEntriesSchema.safeParse([
      { key: 'Content-Type', value: 'application/json' },
      { key: 'Content-Type', value: 'application/custom' },
    ])

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            message: 'Header name already exists',
            path: [0, 'key'],
          }),
          expect.objectContaining({
            message: 'Header name already exists',
            path: [1, 'key'],
          }),
        ])
      )
    }
  })
})

describe('pickEditedConfig', () => {
  it('leaves out fields that match the saved config, including redacted secrets', () => {
    expect(
      pickEditedConfig(
        { api_key: 'REDACTED', region: 'EU' },
        { api_key: 'REDACTED', region: 'US1' }
      )
    ).toEqual({ region: 'EU' })
  })

  it('keeps a retyped secret', () => {
    expect(pickEditedConfig({ api_key: 'new-key' }, { api_key: 'REDACTED' })).toEqual({
      api_key: 'new-key',
    })
  })

  it('sends an edited headers map whole, with unchanged secret values still redacted', () => {
    expect(
      pickEditedConfig(
        { url: 'https://example.com', headers: { authorization: 'REDACTED', 'x-new': '1' } },
        { url: 'https://example.com', headers: { authorization: 'REDACTED' } }
      )
    ).toEqual({ headers: { authorization: 'REDACTED', 'x-new': '1' } })
  })

  it('leaves out an unchanged headers map', () => {
    expect(
      pickEditedConfig(
        { headers: { authorization: 'REDACTED' } },
        { headers: { authorization: 'REDACTED' } }
      )
    ).toEqual({})
  })
})
