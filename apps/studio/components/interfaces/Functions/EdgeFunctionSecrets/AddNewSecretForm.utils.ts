export type SecretPair = {
  name: string
  value: string
}

// Same line rule as dotenv's `parse`, which `supabase secrets set --env-file` uses, so a pasted
// .env file gives the same secrets as the CLI. dotenv itself can't run in the browser. Only the
// leading whitespace differs: it stops at line breaks (which `^` already matches after), so it
// reads the same pairs but a run of blank lines is not rescanned from every line start.
const ENV_LINE =
  /^[^\S\n\u2028\u2029]*(?:export\s+)?([\w.-]+)(?:\s*=\s*?|:\s+?)(\s*'(?:\\'|[^'])*'|\s*"(?:\\"|[^"])*"|\s*`(?:\\`|[^`])*`|[^#\r\n]+)?\s*(?:#.*)?$/gm

export function parseEnvText(text: string): SecretPair[] {
  const secrets = new Map<string, string>()
  const lines = text.replace(/\r\n?/g, '\n')

  for (const [, name, rawValue = ''] of lines.matchAll(ENV_LINE)) {
    let value = rawValue.trim()
    const quote = value[0]
    value = value.replace(/^(['"`])([\s\S]*)\1$/gm, '$2')
    if (quote === '"') value = value.replace(/\\n/g, '\n').replace(/\\r/g, '\r')
    secrets.set(name, value)
  }

  return Array.from(secrets, ([name, value]) => ({ name, value }))
}
