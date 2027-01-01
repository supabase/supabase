import type { CustomOAuthProvider } from '@supabase/auth-js'
import { compact, differenceBy, uniq } from 'lodash'

export const CUSTOM_PROVIDERS_SORT_VALUES = [
  'name:asc',
  'name:desc',
  'identifier:asc',
  'identifier:desc',
  'provider_type:asc',
  'provider_type:desc',
  'created_at:asc',
  'created_at:desc',
] as const

export type CustomProvidersSort = (typeof CUSTOM_PROVIDERS_SORT_VALUES)[number]
export type CustomProvidersSortColumn = CustomProvidersSort extends `${infer Column}:${string}`
  ? Column
  : unknown
export type CustomProvidersSortOrder = CustomProvidersSort extends `${string}:${infer Order}`
  ? Order
  : unknown

export const DEFAULT_CUSTOM_PROVIDERS_SORT: CustomProvidersSort = 'name:asc'

/** Next plan to upgrade to for more custom providers: Free → Pro, Pro → Team */
export function getNextPlanForCustomProviders(planId: string | undefined): 'Pro' | 'Team' | null {
  if (planId === 'free') return 'Pro'
  if (planId === 'pro') return 'Team'
  return null
}

export const CUSTOM_PROVIDER_TYPE_OPTIONS = [
  { name: 'OIDC', value: 'oidc', icon: null },
  { name: 'OAuth2', value: 'oauth2', icon: null },
]

export const CUSTOM_PROVIDER_ENABLED_OPTIONS = [
  { name: 'Enabled', value: 'true', icon: null },
  { name: 'Disabled', value: 'false', icon: null },
]

export function parseCommaList(value: string) {
  return uniq(compact(value.split(',').map((item) => item.trim())))
}

const QUOTED_CLAIM = /^"((?:[^"]|"")*)"$/

/** Splits on the commas that are not inside double quotes */
function splitClaimList(value: string) {
  return compact((value.match(/(?:"[^"]*"|[^,])+/g) ?? []).map((item) => item.trim()))
}

/**
 * Writes claim names as a comma-separated list. Auth accepts any name that isn't blank and matches it
 * exactly, so names with spaces, commas or quotes are put in double quotes, as in CSV.
 */
export function formatClaimList(claims: string[]) {
  return claims
    .map((claim) => (/[\s,"]/.test(claim) ? `"${claim.replaceAll('"', '""')}"` : claim))
    .join(', ')
}

export function parseClaimList(value: string) {
  const claims = splitClaimList(value).map(
    (item) => item.match(QUOTED_CLAIM)?.[1].replaceAll('""', '"') ?? item
  )
  return uniq(claims.filter((claim) => claim.trim() !== ''))
}

/** Which claims an edit added and removed. Text inputs drop line breaks, so those don't count as a change. */
export function getClaimListChange(before: string, after: string) {
  const claimsBefore = parseClaimList(before)
  const claimsAfter = parseClaimList(after)
  const withoutLineBreaks = (claim: string) => claim.replace(/[\r\n]/g, '')

  return {
    added: differenceBy(claimsAfter, claimsBefore, withoutLineBreaks),
    removed: differenceBy(claimsBefore, claimsAfter, withoutLineBreaks),
  }
}

export function getClaimListError(value: string) {
  const unquoted = splitClaimList(value).filter((item) => !QUOTED_CLAIM.test(item))

  const misquoted = unquoted.find((item) => item.includes('"'))
  if (misquoted) return `Check the double quotes in ${misquoted}`

  const spaced = unquoted.find((item) => /\s/.test(item))
  if (spaced) {
    return `"${spaced}" contains a space. Separate claim names with commas, or put double quotes around it if it is one name.`
  }
}

export function filterCustomProviders({
  providers,
  searchString,
  providerTypes,
  enabledStatuses,
}: {
  providers: CustomOAuthProvider[]
  searchString: string
  providerTypes: string[]
  enabledStatuses: string[]
}) {
  return providers.filter((provider) => {
    const matchesSearch =
      searchString === '' ||
      provider.name.toLowerCase().includes(searchString.toLowerCase()) ||
      provider.identifier.toLowerCase().includes(searchString.toLowerCase())

    const matchesType = providerTypes.length === 0 || providerTypes.includes(provider.provider_type)

    const matchesEnabled =
      enabledStatuses.length === 0 || enabledStatuses.includes(provider.enabled ? 'true' : 'false')

    return matchesSearch && matchesType && matchesEnabled
  })
}
