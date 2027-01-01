/**
 * Finds the index of the `}}` closing a template expression, scanning from
 * `start` (just after `{{`). A `}}` inside a quoted string is part of the
 * expression, not its end — e.g. `{{ printf "}}\n%s" .Code }}` — so quote
 * state is tracked while scanning, including backslash escapes inside
 * double-quoted and single-quoted strings (backtick strings are raw in Go
 * templates and have no escapes). A Go template comment (the slash-star
 * form, including trim markers) is skipped whole before quote handling, so
 * an apostrophe inside it — e.g. in "user's note" — cannot open quote state
 * that never closes. Returns -1 when the expression is never closed outside
 * a quote or comment.
 */
const findExpressionEnd = (value: string, start: number): number => {
  const commentOpen = /^-?\s*\/\*/.exec(value.slice(start))
  if (commentOpen !== null) {
    const commentClose = value.indexOf('*/', start + commentOpen[0].length)
    if (commentClose === -1) return -1
    const closing = /^\s*-?\}\}/.exec(value.slice(commentClose + 2))
    return closing === null ? -1 : commentClose + 2 + closing[0].length - 2
  }
  let quote: string | null = null
  for (let i = start; i < value.length; i++) {
    const char = value[i]
    if (quote !== null) {
      if (char === '\\' && quote !== '`') {
        i++ // skip the escaped character
      } else if (char === quote) {
        quote = null
      }
    } else if (char === '"' || char === '`' || char === "'") {
      quote = char
    } else if (char === '}' && value[i + 1] === '}') {
      return i
    }
  }
  return -1
}

/**
 * Converts literal `\n` escape sequences in a stored multiline value to real
 * newlines, so a textarea displays them correctly.
 *
 * Multiline auth config values (e.g. the SMS template) can be stored with
 * literal `\n` sequences — for example when they were saved from a single-line
 * input, or by the auth service. Without this conversion the textarea shows
 * the literal text `\n` instead of a line break, and the resulting SMS
 * contains `\n` as text rather than a newline, which breaks the WebOTP API
 * format (it requires at least one newline in the message).
 *
 * Escape sequences inside Go template expressions (e.g. `{{ printf "%s\n" .Code }}`)
 * are left untouched: they are part of the expression syntax, and converting
 * them would make the template unparseable by the auth service.
 */
export const unescapeNewlines = (value: string): string => {
  let result = ''
  let rest = value
  while (rest.length > 0) {
    const openIndex = rest.indexOf('{{')
    if (openIndex === -1) {
      result += rest.replace(/\\n/g, '\n')
      break
    }
    result += rest.slice(0, openIndex).replace(/\\n/g, '\n')
    const closeIndex = findExpressionEnd(rest, openIndex + 2)
    if (closeIndex === -1) {
      // Unclosed expression: preserve the remainder unchanged rather than
      // risk corrupting template syntax.
      result += rest.slice(openIndex)
      break
    }
    result += rest.slice(openIndex, closeIndex + 2)
    rest = rest.slice(closeIndex + 2)
  }
  return result
}

/**
 * Returns the multiline-string fields whose stored value contains literal `\n`
 * escapes, mapped to their display value with real newlines.
 *
 * Used by the provider form to show the converted value while keeping the
 * stored value as the form baseline, so the field is marked dirty and the
 * conversion can be saved without another edit.
 */
export const getNormalizedMultilineValues = (
  values: { [x: string]: string | boolean },
  properties: { [x: string]: { type: string } }
): { [x: string]: string } => {
  const normalized: { [x: string]: string } = {}
  Object.entries(values).forEach(([key, value]) => {
    if (properties[key]?.type !== 'multiline-string' || typeof value !== 'string') return
    const unescaped = unescapeNewlines(value)
    if (unescaped !== value) normalized[key] = unescaped
  })
  return normalized
}
