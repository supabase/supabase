import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager'

export interface SupabaseConfig {
  url: string
  serviceRoleKey: string
}

interface SupabaseSecret {
  SUPABASE_URL?: string | undefined
  SUPABASE_SERVICE_ROLE_KEY?: string | undefined
}

/**
 * Resolves the Supabase connection settings.
 *
 * - In Lambda, SUPABASE_SECRET_ID (set by the gamelift-events-lambda stack) names a Secrets Manager
 *   secret holding a JSON object with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * - Locally (npm run debug), SUPABASE_SECRET_ID is unset and both values come from .env.
 */
export async function loadSupabaseConfig(): Promise<SupabaseConfig> {
  const secretId = process.env.SUPABASE_SECRET_ID

  const values: SupabaseSecret = secretId
    ? await readSecret(secretId)
    : {
        SUPABASE_URL: process.env.SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      }

  const source = secretId ? `secret ${secretId}` : 'environment variables'
  if (!values.SUPABASE_URL || !values.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(`SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be set in ${source}`)
  }

  // never log the key itself, only what kind of key it is
  console.info(
    `Supabase config loaded from ${source}: url=${values.SUPABASE_URL}, key=${describeKey(values.SUPABASE_SERVICE_ROLE_KEY)}`
  )

  return { url: values.SUPABASE_URL, serviceRoleKey: values.SUPABASE_SERVICE_ROLE_KEY }
}

/**
 * Describes a key without revealing it: "secret key" for sb_secret_..., the role claim for a
 * legacy JWT key (should be service_role; anon is denied by the gamelift schema grants).
 */
function describeKey(key: string): string {
  if (key.startsWith('sb_secret_')) return 'secret key'
  if (key.startsWith('sb_publishable_'))
    return 'publishable key (wrong key: needs service_role or secret)'

  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1] ?? '', 'base64url').toString()) as {
      role?: string
    }
    const role = payload.role ?? 'unknown'
    return role === 'service_role'
      ? 'JWT role=service_role'
      : `JWT role=${role} (wrong key: needs service_role or secret)`
  } catch {
    return 'unrecognized format'
  }
}

async function readSecret(secretId: string): Promise<SupabaseSecret> {
  const client = new SecretsManagerClient({})
  const result = await client.send(new GetSecretValueCommand({ SecretId: secretId }))

  if (!result.SecretString) {
    throw new Error(`Secret ${secretId} has no SecretString`)
  }

  return JSON.parse(result.SecretString) as SupabaseSecret
}
