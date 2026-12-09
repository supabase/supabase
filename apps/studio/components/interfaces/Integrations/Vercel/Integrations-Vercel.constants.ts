import type { VercelEnvSyncKey } from '@/data/integrations/integrations.types'

const ENV_VAR_KEYS = {
  POSTGRES_URL: {
    key: 'POSTGRES_URL',
    type: 'encrypted',
  },
  POSTGRES_PRISMA_URL: {
    key: 'POSTGRES_PRISMA_URL',
    type: 'encrypted',
  },
  POSTGRES_URL_NON_POOLING: {
    key: 'POSTGRES_URL_NON_POOLING',
    type: 'encrypted',
  },
  POSTGRES_USER: {
    key: 'POSTGRES_USER',
    type: 'encrypted',
  },
  POSTGRES_HOST: {
    key: 'POSTGRES_HOST',
    type: 'encrypted',
  },
  POSTGRES_PASSWORD: {
    key: 'POSTGRES_PASSWORD',
    type: 'encrypted',
  },
  POSTGRES_DATABASE: {
    key: 'POSTGRES_DATABASE',
    type: 'encrypted',
  },
  SUPABASE_ANON_KEY: {
    key: 'SUPABASE_ANON_KEY',
    type: 'encrypted',
  },
  SUPABASE_URL: {
    key: 'SUPABASE_URL',
    type: 'encrypted',
  },
  SUPABASE_SERVICE_ROLE_KEY: {
    key: 'SUPABASE_SERVICE_ROLE_KEY',
    type: 'encrypted',
  },
  SUPABASE_JWT_SECRET: {
    key: 'SUPABASE_JWT_SECRET',
    type: 'encrypted',
  },
  NEXT_PUBLIC_SUPABASE_ANON_KEY: {
    key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    type: 'encrypted',
  },
  NEXT_PUBLIC_SUPABASE_URL: {
    key: 'NEXT_PUBLIC_SUPABASE_URL',
    type: 'encrypted',
  },
} as const

export const ENV_VAR_RAW_KEYS = Object.values(ENV_VAR_KEYS).map((x) => x.key)

export const VERCEL_ENV_SYNC_KEY_GROUPS = [
  {
    id: 'postgres',
    label: 'Postgres',
    keys: [
      'POSTGRES_URL',
      'POSTGRES_PRISMA_URL',
      'POSTGRES_URL_NON_POOLING',
      'POSTGRES_USER',
      'POSTGRES_HOST',
      'POSTGRES_PASSWORD',
      'POSTGRES_DATABASE',
      'POSTGRES_POOLER_HOST',
    ],
  },
  {
    id: 'supabase',
    label: 'Supabase',
    keys: [
      'SUPABASE_PROJECT_REF',
      'SUPABASE_ANON_KEY',
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'SUPABASE_JWT_SECRET',
      'SUPABASE_PUBLISHABLE_KEY',
      'SUPABASE_SECRET_KEY',
    ],
  },
  {
    id: 'public',
    label: 'Public',
    keys: ['PUBLIC_SUPABASE_ANON_KEY', 'PUBLIC_SUPABASE_URL', 'PUBLIC_SUPABASE_PUBLISHABLE_KEY'],
  },
] as const satisfies readonly {
  id: string
  label: string
  keys: readonly VercelEnvSyncKey[]
}[]

export const VERCEL_ENV_SYNC_KEYS: readonly VercelEnvSyncKey[] = VERCEL_ENV_SYNC_KEY_GROUPS.flatMap(
  (group) => group.keys
)

/** Keys stored in Vercel as `<public_env_var_prefix><rest>`. */
export const VERCEL_PREFIXED_ENV_SYNC_KEYS: readonly VercelEnvSyncKey[] =
  VERCEL_ENV_SYNC_KEY_GROUPS.find((group) => group.id === 'public')?.keys ?? []

export const VERCEL_PUBLIC_ENV_KEY_ID_PREFIX = 'PUBLIC_'
