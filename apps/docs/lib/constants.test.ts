import { afterEach, describe, expect, it, vi } from 'vitest'

const load = async (env: Record<string, string | undefined>) => {
  vi.resetModules()
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  return (await import('./constants')).METRICS_ENVIRONMENT
}

describe('METRICS_ENVIRONMENT', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  const platform = { NEXT_PUBLIC_IS_PLATFORM: 'true', NEXT_PUBLIC_IS_NIMBUS: undefined }

  it('is production on Vercel production', async () => {
    expect(await load({ ...platform, NEXT_PUBLIC_VERCEL_ENV: 'production' })).toBe('production')
  })

  it('is staging on Vercel previews', async () => {
    expect(await load({ ...platform, NEXT_PUBLIC_VERCEL_ENV: 'preview' })).toBe('staging')
  })

  it('is undefined locally', async () => {
    expect(await load({ ...platform, NEXT_PUBLIC_VERCEL_ENV: 'development' })).toBeUndefined()
  })

  it('is undefined when not on the platform', async () => {
    expect(
      await load({
        ...platform,
        NEXT_PUBLIC_IS_PLATFORM: 'false',
        NEXT_PUBLIC_VERCEL_ENV: 'production',
      })
    ).toBeUndefined()
  })

  it('is undefined for the Nimbus flavor', async () => {
    expect(
      await load({
        ...platform,
        NEXT_PUBLIC_IS_NIMBUS: 'true',
        NEXT_PUBLIC_VERCEL_ENV: 'production',
      })
    ).toBeUndefined()
  })
})
