import { describe, expect, test } from 'vitest'

import { VERCEL_ENV_SYNC_KEYS } from '@/components/interfaces/Integrations/Vercel/Integrations-Vercel.constants'
import {
  fromEnvSyncKeys,
  getEnvVarIdsForKeys,
  getValidVercelReturnUrl,
  groupEnvVarsForDisconnect,
  isVercelUrl,
  toEnvSyncKeysPayload,
  type VercelManagedEnvVar,
} from '@/components/interfaces/Integrations/Vercel/VercelIntegration.utils'

const envVar = (
  id: string,
  key: string,
  target: string[],
  git_branch: string | null = null
): VercelManagedEnvVar => ({ id, key, target, git_branch })

describe('isVercelUrl', () => {
  test('accepts https vercel.com urls', () => {
    expect(isVercelUrl('https://vercel.com/callback')).toBe(true)
  })

  test('rejects non-vercel and invalid urls', () => {
    expect(isVercelUrl('https://example.com')).toBe(false)
    expect(isVercelUrl('http://vercel.com')).toBe(false)
    expect(isVercelUrl('not-a-url')).toBe(false)
  })
})

describe('getValidVercelReturnUrl', () => {
  test('returns the url when it is a valid vercel return url', () => {
    expect(getValidVercelReturnUrl('https://vercel.com/callback')).toBe(
      'https://vercel.com/callback'
    )
  })

  test('returns undefined for missing or invalid next values', () => {
    expect(getValidVercelReturnUrl(undefined)).toBeUndefined()
    expect(getValidVercelReturnUrl('https://example.com')).toBeUndefined()
    expect(getValidVercelReturnUrl('not-a-url')).toBeUndefined()
  })
})

describe('getEnvVarIdsForKeys', () => {
  const envVars = [
    envVar('1', 'SUPABASE_URL', ['production']),
    envVar('2', 'SUPABASE_URL', ['preview'], 'feature'),
    envVar('3', 'NEXT_PUBLIC_SUPABASE_URL', ['production']),
    envVar('4', 'SUPABASE_ANON_KEY', ['production']),
    envVar('5', 'MY_OWN_VAR', ['production']),
  ]

  test('matches prefixed keys by their resolved Vercel name across all environments', () => {
    expect(
      getEnvVarIdsForKeys(envVars, ['SUPABASE_URL', 'PUBLIC_SUPABASE_URL'], 'NEXT_PUBLIC_')
    ).toEqual(['1', '2', '3'])
  })

  test('matches no prefixed keys when the prefix is empty', () => {
    expect(getEnvVarIdsForKeys(envVars, ['PUBLIC_SUPABASE_URL'], '')).toEqual([])
  })

  test('never matches variables the user created themselves', () => {
    expect(getEnvVarIdsForKeys(envVars, [...VERCEL_ENV_SYNC_KEYS], 'NEXT_PUBLIC_')).not.toContain(
      '5'
    )
  })
})

describe('env sync keys payload', () => {
  test('selecting every key is sent as null so new keys keep syncing', () => {
    expect(toEnvSyncKeysPayload([...VERCEL_ENV_SYNC_KEYS])).toBeNull()
  })

  test('a subset is sent as an explicit list, and none is an empty list', () => {
    expect(toEnvSyncKeysPayload(['SUPABASE_URL'])).toEqual(['SUPABASE_URL'])
    expect(toEnvSyncKeysPayload([])).toEqual([])
  })

  test('a stored null means every key is selected', () => {
    expect(fromEnvSyncKeys(null)).toEqual([...VERCEL_ENV_SYNC_KEYS])
    expect(fromEnvSyncKeys(undefined)).toEqual([...VERCEL_ENV_SYNC_KEYS])
    expect(fromEnvSyncKeys(['SUPABASE_URL', 'UNKNOWN_KEY'])).toEqual(['SUPABASE_URL'])
  })
})

describe('groupEnvVarsForDisconnect', () => {
  test('orders environments first, then custom environments, then preview branches', () => {
    const groups = groupEnvVarsForDisconnect([
      envVar('1', 'A', ['preview'], 'zeta'),
      envVar('2', 'A', ['staging']),
      envVar('3', 'A', ['development']),
      envVar('4', 'A', ['preview'], 'alpha'),
      envVar('5', 'A', ['production']),
      envVar('6', 'B', ['preview']),
    ])

    expect(groups.map((group) => group.label)).toEqual([
      'Production',
      'Preview',
      'Development',
      'Staging',
      'Preview branch: alpha',
      'Preview branch: zeta',
    ])
  })
})
