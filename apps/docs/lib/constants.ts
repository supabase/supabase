export const API_URL = (
  process.env.NODE_ENV === 'development'
    ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
    : process.env.NEXT_PUBLIC_API_URL!
)?.replace(/\/platform$/, '')
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '/docs'
export const IS_CI = process.env.CI === 'true'
export const IS_DEV = process.env.NODE_ENV === 'development'
export const IS_PLATFORM = process.env.NEXT_PUBLIC_IS_PLATFORM === 'true'
export const IS_PRODUCTION = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production'
/**
 * Environment label attached to frontend metrics. Undefined (metrics disabled)
 * for local dev, self-hosted, and the Nimbus flavor.
 */
export const METRICS_ENVIRONMENT: 'production' | 'staging' | undefined = (() => {
  if (!IS_PLATFORM || process.env.NEXT_PUBLIC_IS_NIMBUS !== undefined) return undefined
  if (IS_PRODUCTION) return 'production'
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview') return 'staging'
  return undefined
})()
export const LOGFLARE_INGESTION_API_KEY = process.env.LOGFLARE_INGESTION_API_KEY
export const LOGFLARE_SOURCE_TOKEN = process.env.LOGFLARE_SOURCE_TOKEN
export const MISC_URL = process.env.NEXT_PUBLIC_MISC_URL ?? ''
export const PROD_URL = `https://supabase.com${BASE_PATH}`
