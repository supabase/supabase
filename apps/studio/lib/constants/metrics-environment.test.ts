import { afterEach, describe, expect, it, vi } from 'vitest'

const load = async (env: Record<string, string | undefined>) => {
  vi.resetModules()
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  return (await import('./index')).METRICS_ENVIRONMENT
}

describe('METRICS_ENVIRONMENT', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  const platform = { NEXT_PUBLIC_IS_PLATFORM: 'true', NEXT_PUBLIC_IS_NIMBUS: undefined }

  it('is production on the hosted production environment', async () => {
    expect(await load({ ...platform, NEXT_PUBLIC_ENVIRONMENT: 'prod' })).toBe('production')
  })

  it('is production even when the Vercel env is preview', async () => {
    expect(
      await load({
        ...platform,
        NEXT_PUBLIC_ENVIRONMENT: 'prod',
        NEXT_PUBLIC_VERCEL_ENV: 'preview',
      })
    ).toBe('production')
  })

  it('is staging on hosted staging', async () => {
    expect(await load({ ...platform, NEXT_PUBLIC_ENVIRONMENT: 'staging' })).toBe('staging')
  })

  it('is staging on Vercel previews', async () => {
    expect(
      await load({
        ...platform,
        NEXT_PUBLIC_ENVIRONMENT: undefined,
        NEXT_PUBLIC_VERCEL_ENV: 'preview',
      })
    ).toBe('staging')
  })

  it('is undefined locally', async () => {
    expect(
      await load({
        ...platform,
        NEXT_PUBLIC_ENVIRONMENT: 'local',
        NEXT_PUBLIC_VERCEL_ENV: undefined,
      })
    ).toBeUndefined()
  })

  it('is undefined when not on the platform', async () => {
    expect(
      await load({ ...platform, NEXT_PUBLIC_IS_PLATFORM: 'false', NEXT_PUBLIC_ENVIRONMENT: 'prod' })
    ).toBeUndefined()
  })

  it('is undefined for the Nimbus flavor', async () => {
    expect(
      await load({ ...platform, NEXT_PUBLIC_IS_NIMBUS: 'true', NEXT_PUBLIC_ENVIRONMENT: 'prod' })
    ).toBeUndefined()
  })
})
