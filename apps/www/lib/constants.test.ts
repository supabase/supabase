import { afterEach, describe, expect, it, vi } from 'vitest'

const load = async (vercelEnv: string | undefined) => {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_VERCEL_ENV', vercelEnv)
  return (await import('./constants')).METRICS_ENVIRONMENT
}

describe('METRICS_ENVIRONMENT', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is production on Vercel production', async () => {
    expect(await load('production')).toBe('production')
  })

  it('is staging on Vercel previews', async () => {
    expect(await load('preview')).toBe('staging')
  })

  it('is undefined locally', async () => {
    expect(await load('development')).toBeUndefined()
  })
})
