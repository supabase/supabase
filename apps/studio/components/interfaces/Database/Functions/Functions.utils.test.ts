import { describe, expect, it } from 'vitest'

import { convertArgumentTypes } from './Functions.utils'

describe('convertArgumentTypes', () => {
  it.each([
    'character varying',
    'double precision',
    'timestamp with time zone',
    'timestamp without time zone',
    'bit varying',
    'character varying[]',
    'public.mood',
  ])('keeps the whole argument type: %s', (type) => {
    const { value } = convertArgumentTypes({ type: 'function', value: `a ${type}, b integer` })

    expect(value.map(({ name, type }) => ({ name, type }))).toEqual([
      { name: 'a', type },
      { name: 'b', type: 'integer' },
    ])
  })

  it('keeps the default value apart from a multi-word type', () => {
    const { value } = convertArgumentTypes({
      type: 'procedure',
      value: "IN a character varying DEFAULT 'x'::character varying",
    })

    expect(value).toEqual([
      { name: 'a', type: 'character varying', defaultValue: "'x'::character varying" },
    ])
  })

  it('keeps the name and type when the default value has a line break', () => {
    const { value } = convertArgumentTypes({
      type: 'function',
      value: "a text DEFAULT 'hello\nworld'::text",
    })

    expect(value).toEqual([{ name: 'a', type: 'text', defaultValue: "'hello\nworld'::text" }])
  })
})
