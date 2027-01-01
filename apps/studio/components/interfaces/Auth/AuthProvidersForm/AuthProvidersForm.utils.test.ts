import { describe, expect, it } from 'vitest'

import { getNormalizedMultilineValues, unescapeNewlines } from './AuthProvidersForm.utils'

describe('unescapeNewlines', () => {
  it('converts a literal \\n escape sequence to a real newline', () => {
    expect(unescapeNewlines('Your code is {{ .Code }}\\n@example.com #{{ .Code }}')).toEqual(
      'Your code is {{ .Code }}\n@example.com #{{ .Code }}'
    )
  })

  it('converts multiple literal \\n escape sequences', () => {
    expect(unescapeNewlines('Line one\\nLine two\\nLine three')).toEqual(
      'Line one\nLine two\nLine three'
    )
  })

  it('leaves real newlines unchanged', () => {
    expect(unescapeNewlines('Line one\nLine two')).toEqual('Line one\nLine two')
  })

  it('leaves a string without escape sequences unchanged', () => {
    expect(unescapeNewlines('Your code is {{ .Code }}')).toEqual('Your code is {{ .Code }}')
  })

  it('returns an empty string unchanged', () => {
    expect(unescapeNewlines('')).toEqual('')
  })

  it('leaves a backslash not followed by n unchanged', () => {
    expect(unescapeNewlines('C:\\path\\to\\file')).toEqual('C:\\path\\to\\file')
  })

  it('converts a string that is only a literal \\n', () => {
    expect(unescapeNewlines('\\n')).toEqual('\n')
  })

  it('preserves a literal \\n escape inside a template expression', () => {
    expect(unescapeNewlines('{{ printf "%s\\n" .Code }}')).toEqual('{{ printf "%s\\n" .Code }}')
  })

  it('converts plain-text \\n escapes but preserves them inside template expressions', () => {
    expect(unescapeNewlines('Your code is {{ .Code }}\\n{{ printf "%s\\n" .Code }}')).toEqual(
      'Your code is {{ .Code }}\n{{ printf "%s\\n" .Code }}'
    )
  })

  it('preserves literal \\n escapes in an unclosed template expression', () => {
    expect(unescapeNewlines('Your code is {{ printf "%s\\n" .Code')).toEqual(
      'Your code is {{ printf "%s\\n" .Code'
    )
  })

  it('preserves literal \\n escapes across multiple template expressions', () => {
    expect(unescapeNewlines('{{ printf "%s\\n" .Code }}\\n{{ printf "%s\\n" .Code }}')).toEqual(
      '{{ printf "%s\\n" .Code }}\n{{ printf "%s\\n" .Code }}'
    )
  })

  it('ignores a }} inside a quoted string when finding the expression end', () => {
    expect(unescapeNewlines('{{ printf "}}\\n%s" .Code }}')).toEqual('{{ printf "}}\\n%s" .Code }}')
  })

  it('converts plain-text \\n escapes after an expression with a quoted }}', () => {
    expect(unescapeNewlines('{{ printf "}}\\n%s" .Code }}\\nThanks')).toEqual(
      '{{ printf "}}\\n%s" .Code }}\nThanks'
    )
  })

  it('ignores a }} inside a backtick string when finding the expression end', () => {
    expect(unescapeNewlines('{{ printf `}}\\n%s` .Code }}')).toEqual('{{ printf `}}\\n%s` .Code }}')
  })

  it('ignores a }} after an escaped quote inside a quoted string', () => {
    expect(unescapeNewlines('{{ printf "a\\"}}b\\n" .Code }}')).toEqual(
      '{{ printf "a\\"}}b\\n" .Code }}'
    )
  })

  it('converts plain-text \\n escapes after a template comment containing an apostrophe', () => {
    expect(unescapeNewlines("{{/* user's note */}}\\n@example.com #{{ .Code }}")).toEqual(
      "{{/* user's note */}}\n@example.com #{{ .Code }}"
    )
  })

  it('converts plain-text \\n escapes after a trim-marker template comment with an apostrophe', () => {
    expect(unescapeNewlines("{{- /* user's note */ -}}\\nThanks")).toEqual(
      "{{- /* user's note */ -}}\nThanks"
    )
  })

  it('preserves }} and \\n escapes inside a template comment', () => {
    expect(unescapeNewlines('{{/* }} \\n */}}\\nHi')).toEqual('{{/* }} \\n */}}\nHi')
  })
})

describe('getNormalizedMultilineValues', () => {
  const properties = {
    SMS_TEMPLATE: { type: 'multiline-string' },
    SMS_MESSAGE: { type: 'string' },
    SMS_AUTOCONFIRM: { type: 'boolean' },
  }

  it('returns multiline-string fields whose stored value contains literal \\n escapes', () => {
    expect(
      getNormalizedMultilineValues(
        { SMS_TEMPLATE: 'Your code is {{ .Code }}\\nThanks', SMS_MESSAGE: 'hi\\nthere' },
        properties
      )
    ).toEqual({ SMS_TEMPLATE: 'Your code is {{ .Code }}\nThanks' })
  })

  it('returns an empty object when no multiline-string value needs normalizing', () => {
    expect(
      getNormalizedMultilineValues(
        { SMS_TEMPLATE: 'Your code is {{ .Code }}\nThanks', SMS_MESSAGE: 'hi\\nthere' },
        properties
      )
    ).toEqual({})
  })

  it('ignores non-string multiline-string values', () => {
    expect(
      getNormalizedMultilineValues({ SMS_TEMPLATE: true, SMS_MESSAGE: 'hi' }, properties)
    ).toEqual({})
  })
})
