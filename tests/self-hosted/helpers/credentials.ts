import { dashboardAuthHeaders } from './clients.ts'
import { keys } from './env.ts'
import { mintHs256 } from './jwt.ts'
import { sessionToken } from './users.ts'

// Has the form of an `sb_` key and is not one of the stack's.
const UNKNOWN_SB_KEY = `sb_publishable_${'0'.repeat(22)}_00000000`
// Neither an `sb_` key nor a token.
const NOT_A_KEY = 'invalid-key'

type Headers = Record<string, string>

const apikey = (key: string): Headers => ({ apikey: key })
const bearer = (token: string): Headers => ({ Authorization: `Bearer ${token}` })
const both = (key: string, token: string): Headers => ({ ...apikey(key), ...bearer(token) })

// What a request can carry to say who it is from. A `+` in a name means two
// headers: the first part is in `apikey`, the second in `Authorization`.
const CREDENTIALS = {
  none: () => ({}),

  // The dashboard's basic auth, for Studio's routes.
  dashboard: () => dashboardAuthHeaders(),

  // The `sb_` keys.
  publishable: () => apikey(keys.publishable),
  secret: () => apikey(keys.secret),
  // supabase-js puts its key into both headers.
  'publishable + bearer': () => both(keys.publishable, keys.publishable),
  'secret + bearer': () => both(keys.secret, keys.secret),
  'publishable as bearer only': () => bearer(keys.publishable),
  'secret + publishable bearer': () => both(keys.secret, keys.publishable),
  'unknown sb_ key': () => apikey(UNKNOWN_SB_KEY),
  'not a key': () => apikey(NOT_A_KEY),

  // A signed-in user of an app: the app's key, and the user's token from Auth.
  'publishable + user': async () => both(keys.publishable, await sessionToken()),
  'secret + user': async () => both(keys.secret, await sessionToken()),

  // The legacy JWT keys, for the compatibility cases. A legacy key is a token,
  // and clients send it in both headers.
  'legacy anon': () => both(keys.legacy.anon, keys.legacy.anon),
  'legacy service_role': () => both(keys.legacy.serviceRole, keys.legacy.serviceRole),
  'legacy anon, apikey only': () => apikey(keys.legacy.anon),
  'legacy service_role, apikey only': () => apikey(keys.legacy.serviceRole),
  'legacy anon + user': async () => both(keys.legacy.anon, await sessionToken()),
  'legacy service_role + user': async () => both(keys.legacy.serviceRole, await sessionToken()),
  // HTTP reads the name of an auth scheme without regard to case.
  'legacy anon + user, lower-case scheme': async () => ({
    ...apikey(keys.legacy.anon),
    Authorization: `bearer ${await sessionToken()}`,
  }),

  // HS256 tokens minted by the test, signed with the legacy JWT secret.
  'legacy anon + HS256 anon': () => both(keys.legacy.anon, mintHs256('anon')),
  'legacy service_role + HS256 anon': () => both(keys.legacy.serviceRole, mintHs256('anon')),
  'publishable + HS256 authenticated': () => both(keys.publishable, mintHs256('authenticated')),
  'publishable + HS256 service_role': () => both(keys.publishable, mintHs256('service_role')),
  'secret + HS256 expired': () =>
    both(keys.secret, mintHs256('service_role', { expiresInSeconds: -3600 })),
  'secret + HS256 wrong secret': () =>
    both(keys.secret, mintHs256('service_role', { secret: 'not-the-jwt-secret-of-this-stack' })),
} satisfies Record<string, () => Headers | Promise<Headers>>

/** The name of something a request can carry to say who it is from. */
export type Credential = keyof typeof CREDENTIALS

/** The headers of a named credential. */
export async function credentialHeaders(name: Credential): Promise<Headers> {
  return CREDENTIALS[name]()
}
