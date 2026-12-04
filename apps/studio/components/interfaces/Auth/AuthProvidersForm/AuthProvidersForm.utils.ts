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
    const closeIndex = rest.indexOf('}}', openIndex + 2)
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
