import {
  VERCEL_ENV_SYNC_KEYS,
  VERCEL_PREFIXED_ENV_SYNC_KEYS,
  VERCEL_PUBLIC_ENV_KEY_ID_PREFIX,
} from './Integrations-Vercel.constants'
import type { VercelConnectionEnvVarsData } from '@/data/integrations/integrations-vercel-connection-env-vars-query'
import type { Integration, VercelEnvSyncKey } from '@/data/integrations/integrations.types'

export function isVercelUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && u.hostname === 'vercel.com'
  } catch {
    // If the URL is invalid, return false
    return false
  }
}

/** Returns `next` when it is a safe Vercel return URL; otherwise undefined. */
export function getValidVercelReturnUrl(next: string | undefined): string | undefined {
  if (typeof next === 'string' && isVercelUrl(next)) return next
  return undefined
}

export function findVercelIntegrationByConfigurationId(
  integrations: Integration[] | undefined,
  configurationId: string | undefined
): Integration | undefined {
  if (!configurationId) return undefined

  return integrations?.find(
    (integration) =>
      integration.metadata !== undefined &&
      'configuration_id' in integration.metadata &&
      integration.metadata.configuration_id === configurationId
  )
}

export type VercelManagedEnvVar = VercelConnectionEnvVarsData['env_vars'][number]

/** Resolves a sync key id to the variable name Vercel stores, e.g. `PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_` becomes `NEXT_PUBLIC_SUPABASE_URL`. */
export function resolveEnvSyncKeyName(key: VercelEnvSyncKey, publicEnvVarPrefix: string): string {
  if (!VERCEL_PREFIXED_ENV_SYNC_KEYS.includes(key)) return key
  return `${publicEnvVarPrefix}${key.slice(VERCEL_PUBLIC_ENV_KEY_ID_PREFIX.length)}`
}

/** Selecting every key is stored as `null` so keys added later are still synced. */
export function toEnvSyncKeysPayload(
  selected: readonly VercelEnvSyncKey[]
): VercelEnvSyncKey[] | null {
  const isEverythingSelected = VERCEL_ENV_SYNC_KEYS.every((key) => selected.includes(key))
  return isEverythingSelected ? null : [...selected]
}

export function fromEnvSyncKeys(stored: readonly string[] | null | undefined): VercelEnvSyncKey[] {
  if (stored === null || stored === undefined) return [...VERCEL_ENV_SYNC_KEYS]
  return VERCEL_ENV_SYNC_KEYS.filter((key) => stored.includes(key))
}

/**
 * Ids of the managed env vars whose names match the given sync keys. The server drops prefixed
 * keys when the prefix is empty, so they match nothing.
 */
export function getEnvVarIdsForKeys(
  envVars: readonly VercelManagedEnvVar[],
  keys: readonly VercelEnvSyncKey[],
  publicEnvVarPrefix: string
): string[] {
  const names = new Set(
    keys
      .filter((key) => publicEnvVarPrefix !== '' || !VERCEL_PREFIXED_ENV_SYNC_KEYS.includes(key))
      .map((key) => resolveEnvSyncKeyName(key, publicEnvVarPrefix))
  )
  return envVars.filter((envVar) => names.has(envVar.key)).map((envVar) => envVar.id)
}

export type VercelEnvVarGroup = {
  id: string
  label: string
  envVars: VercelManagedEnvVar[]
}

const TARGET_ORDER = ['production', 'preview', 'development']

function getTargetRank(target: string) {
  const index = TARGET_ORDER.indexOf(target)
  return index === -1 ? TARGET_ORDER.length : index
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/**
 * Groups env vars by environment (Production, Preview, Development, then custom environments),
 * followed by one group per preview branch. `target` stays a free-form string array because
 * Vercel allows custom environment names.
 */
export function groupEnvVarsForDisconnect(
  envVars: readonly VercelManagedEnvVar[]
): VercelEnvVarGroup[] {
  const groups = new Map<string, VercelEnvVarGroup & { rank: number }>()

  for (const envVar of envVars) {
    const targets = [...envVar.target].sort(
      (a, b) => getTargetRank(a) - getTargetRank(b) || a.localeCompare(b)
    )
    const isBranchScoped = envVar.git_branch !== null
    const id = isBranchScoped ? `branch:${envVar.git_branch}` : `target:${targets.join(',')}`

    const existing = groups.get(id)
    if (existing) {
      existing.envVars.push(envVar)
      continue
    }

    groups.set(id, {
      id,
      label: isBranchScoped
        ? `Preview branch: ${envVar.git_branch}`
        : targets.map(capitalize).join(', '),
      envVars: [envVar],
      // Environments first, then branches; each sorted alphabetically within its rank.
      rank: isBranchScoped ? TARGET_ORDER.length + 1 : getTargetRank(targets[0] ?? ''),
    })
  }

  return [...groups.values()]
    .sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label))
    .map(({ rank: _rank, ...group }) => group)
}
