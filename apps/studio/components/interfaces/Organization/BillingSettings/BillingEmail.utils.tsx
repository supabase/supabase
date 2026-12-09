import * as z from 'zod'

/** Max characters to show when an invalid token is long (e.g. comma-less paste of many addresses). */
const MAX_INVALID_EMAIL_SNIPPET_LENGTH = 120

function formatInvalidEmailSnippet(token: string): string {
  if (token.length <= MAX_INVALID_EMAIL_SNIPPET_LENGTH) return token
  return `${token.slice(0, MAX_INVALID_EMAIL_SNIPPET_LENGTH)}…`
}
export const emailSchema = z.string().refine(
  (val) => {
    const emails = parseEmails(val)
    if (emails.length === 0) return true
    return emails.every((e) => z.string().email().safeParse(e).success)
  },
  (val) => {
    const emails = parseEmails(val)
    const invalid = emails.filter((e) => !z.string().email().safeParse(e).success)
    return {
      message: invalid
        ? `Invalid email ${invalid.length === 1 ? 'address' : 'addresses'}: ${invalid.map((email) => `"${formatInvalidEmailSnippet(email)}"`)}`
        : 'At least one email address is required',
    }
  }
)

export function parseEmails(value: string): string[] {
  const emails = value
    .split(/[\s,]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return [...new Set(emails)]
}
