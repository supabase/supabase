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

  return { url: values.SUPABASE_URL, serviceRoleKey: values.SUPABASE_SERVICE_ROLE_KEY }
}

async function readSecret(secretId: string): Promise<SupabaseSecret> {
  const client = new SecretsManagerClient({})
  const result = await client.send(new GetSecretValueCommand({ SecretId: secretId }))

  if (!result.SecretString) {
    throw new Error(`Secret ${secretId} has no SecretString`)
  }

  return JSON.parse(result.SecretString) as SupabaseSecret
}
