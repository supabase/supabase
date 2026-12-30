/**
 * Parses a compose `.env` file the way Docker Compose reads it, so the suite
 * sees the values the containers got, with one exception: `$` is never
 * expanded. A quoted value is the text between the quotes. An unquoted value
 * ends at a ` #` comment and loses trailing whitespace. A later line wins
 * over an earlier one with the same name.
 */
export function parseDotenv(text: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line)
    if (!match) continue
    const raw = match[2]
    const quote = raw[0]
    const closing = quote === '"' || quote === "'" ? raw.indexOf(quote, 1) : -1
    vars[match[1]] = closing > 0 ? raw.slice(1, closing) : raw.replace(/\s+#.*$/, '').trimEnd()
  }
  return vars
}
