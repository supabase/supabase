import { createHmac } from 'node:crypto'

import { addSecret, requireStackVar } from './env.ts'

export interface Hs256Options {
  /** Signs with this instead of the stack's `JWT_SECRET`. */
  secret?: string
  /** Lifetime from now. A negative value gives a token that has expired. */
  expiresInSeconds?: number
}

const base64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

/**
 * Mints a legacy HS256 token for a database role, signed the way
 * `utils/generate-keys.sh` signs the legacy API keys. Tokens signed with the
 * asymmetric keys are never minted by the suite: they come from Auth.
 */
export function mintHs256(role: string, options: Hs256Options = {}): string {
  const now = Math.floor(Date.now() / 1000)
  const expires = now + (options.expiresInSeconds ?? 3600)
  const unsigned = [
    base64url({ alg: 'HS256', typ: 'JWT' }),
    base64url({ role, iss: 'supabase', iat: Math.min(now, expires - 60), exp: expires }),
  ].join('.')
  const signature = createHmac('sha256', options.secret ?? requireStackVar('JWT_SECRET'))
    .update(unsigned)
    .digest('base64url')
  const token = `${unsigned}.${signature}`
  addSecret(token)
  return token
}

/** The `alg` in the header of a token. The signature is not verified. */
export function jwtAlgorithm(token: string): string {
  const header = Buffer.from(token.split('.')[0] ?? '', 'base64url').toString()
  return String((JSON.parse(header) as { alg?: unknown }).alg)
}
