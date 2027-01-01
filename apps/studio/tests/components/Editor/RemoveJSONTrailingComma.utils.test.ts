import { describe, expect, it } from 'vitest'

import { removeJSONTrailingComma } from '@/lib/helpers'

describe('removeJSONTrailingComma', () => {
  it('should handle an empty object', () => {
    const jsonString = '{}'
    expect(removeJSONTrailingComma(jsonString)).toEqual(jsonString)
  })

  it('should handle an empty array', () => {
    const jsonString = '[]'
    expect(removeJSONTrailingComma(jsonString)).toEqual(jsonString)
  })

  it('should handle a JSON string without a trailing comma', () => {
    const jsonString = '{"name": "John", "age": 25}'
    expect(removeJSONTrailingComma(jsonString)).toEqual(jsonString)
  })

  it('should remove a trailing comma for JSON object', () => {
    const jsonString = '{"name": "John", "age": 25,}'
    const expectedOutput = '{"name": "John", "age": 25}'
    expect(removeJSONTrailingComma(jsonString)).toEqual(expectedOutput)
  })

  it('should remove a trailing commas in an array of objects', () => {
    const jsonString = '[{"fruit1": "apple","fruit2": "banana",}]'
    const expectedOutput = '[{"fruit1": "apple","fruit2": "banana"}]'
    expect(removeJSONTrailingComma(jsonString)).toEqual(expectedOutput)
  })

  it('should remove all trailing commas in an array of objects', () => {
    const jsonString = '[{"fruit1": "apple","fruit2": "banana",},]'
    const expectedOutput = '[{"fruit1": "apple","fruit2": "banana"}]'
    expect(removeJSONTrailingComma(jsonString)).toEqual(expectedOutput)
  })

  it('should keep commas inside strings while removing trailing commas', () => {
    const jsonString = '{"pattern": "[a,]", "note": "say \\"hi,}\\"",}'
    const expectedOutput = '{"pattern": "[a,]", "note": "say \\"hi,}\\""}'
    expect(removeJSONTrailingComma(jsonString)).toEqual(expectedOutput)
  })

  // Times out if the cleanup rescans the rest of the text from every escaped quote
  it('should handle a long unterminated string with many escaped quotes', () => {
    const jsonString = `{"a": "${'\\"'.repeat(100_000)},}`
    expect(removeJSONTrailingComma(jsonString) === jsonString).toBe(true)
  })
})
